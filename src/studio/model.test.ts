import { it, describe, expect } from 'vitest';
import {
  start,
  site,
  sites,
  base,
  parking,
  inn,
  area,
  circulation,
  projection,
  simulate,
  workday,
  walls,
} from './model';
import { compute, compare, fit, lots } from './cost';
import { answer } from './Learn';
import { folderKey } from './store';
describe('Mapeamento dos estudos', () => {
  it('confere o programa e as áreas das oito variantes', () => {
    expect(sites.map((s) => s.closed)).toEqual([159.16, 138.32, 153, 168, 149.75, 171, 145.5, 166.125]);
    for (const s of sites) {
      const rooms = [...s.ground, ...s.upper];
      expect(area(rooms)).toBeCloseTo(s.closed);
      expect(rooms.filter((r) => r.id.startsWith('A'))).toHaveLength(s.n);
      for (const row of rooms) {
        expect(row.x + row.w).toBeLessThanOrEqual(s.width);
        expect(row.y + row.d).toBeLessThanOrEqual(s.depth);
      }
    }
    expect(circulation(base)).toBeCloseTo(56.4);
    expect(sites[7].closed - base.closed).toBeCloseTo(20.625);
    expect(sites[7].ground).toEqual(base.ground);
  });
  it('evita contar paredes compartilhadas e duas coberturas no mesmo lugar', () => {
    const r = { x: 0, y: 0, w: 5, d: 4, id: 'A', kind: 'unit' };
    expect(walls([r, { ...r, x: 5, d: 2 }])).toBe(30);
    expect(projection([r, r, { ...r, x: 4, d: 2 }])).toBe(28);
    expect(simulate(start).roof).toBeLessThan(base.closed);
  });
  it('não mistura preço histórico com proposta manual nem trata lacunas como zero', () => {
    expect(compute(start).known).toBeNull();
    const a = {
      ...start,
      example: true,
      prices: { 'Blocos para vedação': 2 },
      offers: { [base.id]: { place: 'Teste', land: 50000 } },
    };
    const r = compute(a);
    expect(r.items[5].price).toBe(2);
    expect(r.items[5].quantity).toBe(Math.ceil(r.net * 53.3 * 1.08));
    expect(r.missing).toBeGreaterThan(0);
    expect(r.amount).toBeCloseTo(r.known! + 50000);
    expect(compare(a)[7].amount).toBeNull();
    expect(fit(sites[0], lots[0])).toMatch(/nova/);
    expect(fit(base, lots[1])).toMatch(/pendente/);
  });
  it('separa o avanço e os cadernos por cenário e considera fins de semana', () => {
    const a = { ...start, completion: { [base.id]: { E01: 100 } } };
    expect(compute(a).done).toBeGreaterThan(0);
    expect(compare(a)[7].done).toBe(0);
    expect(workday('2027-01-01', 2)).toBe('04/01/2027');
    expect(workday('2027-01-02', 1)).toBe('04/01/2027');
    expect(folderKey(a)).not.toBe(folderKey({ ...a, scenario: sites[7].id }));
  });
  it('recalcula o programa da casa e direciona perguntas a fontes do estudo', () => {
    const s = site({ ...start, scenario: 'home', beds: 1 });
    expect(area(s.ground)).toBe(s.closed);
    expect(s.ground.filter((r) => r.kind === 'bed')).toHaveLength(1);
    expect(answer(start, 'ventilação e calor').card?.id).toBe('F22');
    expect(answer(start, 'quantos blocos').stage.id).toBe('E05');
  });
});

describe('Pousada Brisa', () => {
  const sketch = { ...start, scenario: inn.id };
  it('preserva a R02 e mantém o apoio dentro dos 145,5 m²', () => {
    const layout = site(sketch);
    expect(sites).toHaveLength(8);
    expect(compare(sketch)).toHaveLength(9);
    expect(base.ground.find((r) => r.id === 'apoio')?.label).toBe('Lavanderia / apoio');
    expect(layout.id).not.toBe(base.id);
    expect(area(layout.ground)).toBe(83.625);
    expect(area(layout.upper)).toBe(61.875);
    expect(area(layout.ground) + area(layout.upper)).toBe(layout.closed);
    expect(circulation(layout)).toBeCloseTo(56.4);
    for (const floor of [layout.ground, layout.upper])
      expect(floor.filter((r) => r.id.startsWith('A'))).toHaveLength(3);
    expect(layout.ground.filter((r) => r.kind === 'service').map((r) => r.w * r.d)).toEqual([9, 9]);
    const bays = parking(layout);
    expect(bays).toHaveLength(3);
    expect(area(bays)).toBe(37.5);
    expect(projection(bays)).toBe(area(bays));
    expect(projection([...bays, ...layout.ground])).toBe(area(bays) + area(layout.ground));
  });
  it('mantém preços e horas da garagem separados da edificação', () => {
    const priced = { ...sketch, prices: { 'Abrigo de veículos': 100 } };
    const on = compute(priced);
    const off = compute({ ...priced, coveredParking: false });
    expect(on.garage).toBe(37.5);
    expect(off.s.carport).toBeUndefined();
    expect(on.coveredArea - off.coveredArea).toBeCloseTo(42);
    expect(on.known).toBeCloseTo(4200);
    expect(off.known).toBeNull();
    expect(on.days).toBeGreaterThan(off.days);
    expect(on.s.closed).toBe(off.s.closed);
    expect(on.net).toBe(off.net);
    expect(compare(priced).find((r) => r.s.id === base.id)?.known).toBeNull();
    expect(on.items.find((r) => r.name === 'Janela principal')?.quantity).toBe(8);
  });
});
