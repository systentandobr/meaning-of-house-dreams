import { describe, expect, it } from 'vitest';
import type { Project } from '../project';
import {
  archive,
  stages,
  stageData,
  titles,
  emptyLog,
  progress,
  sourceInfo,
  quoteTotal,
  dossier,
  draftStages,
  contains,
} from './plan';

const project = {
  id: 'qa',
  name: 'Obra A',
  phases: [{ id: 'random', name: 'Fundação' }],
  studies: {
    schedule: { phases: [{ phase_id: 'fundacao', name: 'Fundação' }] },
    budget: { total: 5000, groups: [{ id: 'fundacao' }, { id: 'materiais_projeto' }, { id: 'cobertura' }] },
    quantitatives: [
      { scope: 'foundation', item: 'Concreto' },
      { scope: 'envelope', item: 'Cobertura' },
    ],
  },
} as unknown as Project;
describe('Plano de engenharia e acervo', () => {
  it('liga técnicas, fichas e publicações às oito etapas', () => {
    expect(stages).toHaveLength(8);
    expect(new Set(stages.flatMap((s) => s.cards))).toEqual(new Set(archive.cards.map((c) => c.id)));
    for (const s of stages) {
      expect(s.outputs.length).toBeGreaterThan(0);
      expect(s.resources.length).toBeGreaterThan(0);
      for (const id of s.techniques) expect(sourceInfo('tecnica/' + id)).toBeTruthy();
      for (const id of s.cards) expect(sourceInfo('ficha/' + id)).toBeTruthy();
    }
    for (const card of archive.cards) for (const ref of card.sources) expect(titles[ref.video]).toBeTruthy();
  });
  it('não transforma referência externa em navegação arbitrária', () => {
    expect(sourceInfo('video/8vUTRPppwIw/550')?.url).toContain('8vUTRPppwIw&t=550s');
    for (const key of [
      'video/desconhecido/5',
      'video/8vUTRPppwIw/-1',
      'https://example.org',
      'video/8vUTRPppwIw/0/x',
      'ficha/F01/4',
      'ficha/F99',
      'etapa/E88',
      'video/constructor/0',
    ])
      expect(sourceInfo(key)).toBeNull();
    expect(contains('Construção ecológica', 'construcao ECO')).toBe(true);
  });
  it('não duplica grupos nem materiais de escolha geral nas etapas', () => {
    const data = stages.map((s) => stageData(project, s));
    expect(data.flatMap((r) => r.groups.map((g) => g.id))).toEqual(['fundacao', 'cobertura']);
    expect(data[3].quantities[0].item).toBe('Concreto');
    expect(data[5].quantities[0].item).toBe('Cobertura');
    expect(data[3].phases[0].id).toBe('random');
    expect(stageData(null, stages[0]).groups).toEqual([]);
  });
  it('exporta um estudo independente e copia apenas etapas sem registros da obra', () => {
    const draft = { E01: { ...emptyLog(), note: 'Ceará' }, E04: { ...emptyLog(), owner: 'Equipe A' } };
    const saved = { E01: { ...emptyLog(), note: 'Piauí' } };
    const file = dossier(null, draft);
    expect(file.mode).toBe('draft');
    expect(file.project).toBeNull();
    expect(file.studies).toBeNull();
    expect(file.stages[0].note).toBe('Ceará');
    const copy: Record<string, ReturnType<typeof emptyLog>> = { ...saved, ...draftStages(draft, saved) };
    expect(copy.E01.note).toBe('Piauí');
    expect(copy.E04.owner).toBe('Equipe A');
    expect(draftStages(draft, copy)).toEqual({});
  });
  it('mantém pendência de preço, frete e revisão separados do orçamento original', () => {
    const log = emptyLog();
    const item = {
      id: 'one',
      quantity: '2.5',
      price: '10.20',
      freight: '5',
      name: 'Entrega',
      unit: 'm²',
      supplier: '',
      note: '',
      date: '',
      kind: 'Serviço',
    };
    expect(quoteTotal({ ...item, price: '' })).toBeNull();
    expect(quoteTotal({ ...item, quantity: '' })).toBeNull();
    expect(quoteTotal({ ...item, price: '0' })).toBe(5);
    expect(quoteTotal(item)).toBe(30.5);
    log.resources.push(item);
    log.outputs.push(stages[0].outputs[0]);
    expect(progress(stages[0], log)).toBe(1);
    const result = dossier(project, { E01: log });
    expect(result.studies?.budget.total).toBe(5000);
    expect(result.stages[0].resources[0].estimatedWithFreight).toBe(30.5);
    expect(result.stages[1].resources).toEqual([]);
  });
});
