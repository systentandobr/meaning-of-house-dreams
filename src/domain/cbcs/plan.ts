import archive from './archive.json';
import type { Project } from '../project';

export { archive };
export type Stage = (typeof archive.stages)[number];
export type Card = (typeof archive.cards)[number];
export const titles: Record<string, string> = archive.videos;
export const localGuide = 'http://127.0.0.1:8765/';
export const research = (term: string) => localGuide + '#pesquisa?q=' + encodeURIComponent(term);
export const watch = (id: string, start: number) => `https://www.youtube.com/watch?v=${id}&t=${start}s`;

interface Scope {
  title: string;
  team: string;
  outputs: string[];
  resources: string[];
  groups: string[];
  phases: string[];
  categories: string[];
}

// The teaching order and the API schedule are independent. Each priced group
// has one owner. Reuse and landscaping also have work outside the API model.
export const scopes: Record<string, Scope> = {
  E01: {
    title: 'Terreno e viabilidade',
    team: 'Arquitetura, topografia e consultoria local',
    outputs: [
      'Registrar programa, área, orçamento e prazo desejados',
      'Conferir documentação, acessos, redes e restrições do lote',
      'Reunir levantamento topográfico, investigação do solo e custos de implantação',
    ],
    resources: [
      'Levantamento topográfico',
      'Sondagem do terreno',
      'Taxas e aprovações',
      'Ligação às redes públicas',
    ],
    groups: [],
    phases: ['sondagem'],
    categories: [],
  },
  E02: {
    title: 'Projeto e modulação',
    team: 'Arquitetura e coordenação dos projetos complementares',
    outputs: [
      'Medir e inspecionar peças disponíveis para reúso',
      'Revisar plantas por pavimento, aberturas e circulação',
      'Compatibilizar arquitetura, estrutura e instalações e registrar aprovações',
    ],
    resources: [
      'Projeto arquitetônico',
      'Projetos complementares',
      'Portas e janelas',
      'Recuperação e transporte de peças',
    ],
    groups: ['esquadrias'],
    phases: [],
    categories: ['esquadria'],
  },
  E03: {
    title: 'Canteiro e implantação',
    team: 'Responsável pela execução, segurança e logística',
    outputs: [
      'Definir acesso, armazenamento, proteção e descarte',
      'Orçar instalações provisórias e mobilização de equipe',
      'Conferir implantação, cotas e autorização de início',
    ],
    resources: [
      'Mobilização da equipe',
      'Água e energia provisórias',
      'Tapumes e depósito',
      'Locação da obra',
      'Gestão de resíduos',
    ],
    groups: [],
    phases: [],
    categories: [],
  },
  E04: {
    title: 'Fundações e estrutura',
    team: 'Geotecnia, projeto estrutural e controle tecnológico',
    outputs: [
      'Reunir sondagem e projetos de fundação e estrutura',
      'Compatibilizar cargas, níveis e passagens previstas',
      'Conferir quantitativos e registrar inspeções e ensaios',
    ],
    resources: [
      'Escavação e transporte',
      'Formas e escoramento',
      'Concreto',
      'Armadura',
      'Impermeabilização',
      'Controle tecnológico',
    ],
    groups: ['fundacao', 'estrutura'],
    phases: ['fundacao', 'estrutura'],
    categories: ['fundacao-estrutura', 'agregados'],
  },
  E05: {
    title: 'Paredes e instalações',
    team: 'Alvenaria, instalações elétricas e hidrossanitárias',
    outputs: [
      'Conferir modulação, vãos e interfaces estruturais',
      'Coordenar redes, pontos e acessos de manutenção',
      'Registrar testes das instalações antes do fechamento',
    ],
    resources: [
      'Blocos e argamassa',
      'Reforços e complementos',
      'Redes hidrossanitárias',
      'Instalações elétricas',
      'Mão de obra e testes',
    ],
    groups: ['vedacao', 'instalacoes'],
    phases: ['instalacoes'],
    categories: ['alvenaria', 'argamassa'],
  },
  E06: {
    title: 'Cobertura e conforto',
    team: 'Projeto de cobertura, montagem e conforto ambiental',
    outputs: [
      'Comparar estrutura, telha, forro e montagem sob o mesmo escopo',
      'Revisar drenagem, sombreamento e exposição ao vento',
      'Registrar verificações de estanqueidade e acesso para manutenção',
    ],
    resources: [
      'Estrutura de cobertura',
      'Sistema de telhas',
      'Rufos, calhas e fixadores',
      'Montagem',
      'Sombreamento',
    ],
    groups: ['cobertura'],
    phases: ['cobertura'],
    categories: ['cobertura-revestimento'],
  },
  E07: {
    title: 'Acabamentos e áreas externas',
    team: 'Acabamentos, marcenaria, paisagismo e compras',
    outputs: [
      'Validar amostras, limpeza e durabilidade por ambiente',
      'Conferir quantitativos de revestimentos e equipamentos',
      'Inspecionar instalações finais, paisagismo e acessibilidade',
    ],
    resources: ['Pisos e revestimentos', 'Pintura', 'Louças e metais', 'Marcenaria e mobiliário', 'Paisagismo'],
    groups: ['revestimentos'],
    phases: ['acabamentos', 'paisagismo'],
    categories: ['revestimento'],
  },
  E08: {
    title: 'Entrega e manutenção',
    team: 'Coordenação de obra, responsáveis técnicos e operação',
    outputs: [
      'Registrar vistorias, testes finais e correção de pendências',
      'Reunir documentação de entrega, projetos atualizados e garantias',
      'Conferir custos realizados e programar a manutenção',
    ],
    resources: [
      'Comissionamento e inspeções',
      'Limpeza de entrega',
      'Documentação final',
      'Manutenção preventiva',
    ],
    groups: [],
    phases: [],
    categories: [],
  },
};

export const stages = archive.stages.map((s) => ({ ...s, ...scopes[s.id], original: s.title }));
export type Step = (typeof stages)[number];

export function stageData(p: Project | null, s: Step) {
  const studies = p?.studies;
  const groups = studies?.budget?.groups?.filter((g) => s.groups.includes(g.id)) ?? [];
  const schedule = studies?.schedule?.phases?.filter((f) => s.phases.includes(f.phase_id)) ?? [];
  const phases = p?.phases?.filter((f) => schedule.some((a) => a.name === f.name || a.phase_id === f.id)) ?? [];
  const quantities =
    studies?.quantitatives?.filter((q) => {
      if (q.scope === 'foundation' || q.scope === 'structure') return s.id === 'E04';
      if (q.scope !== 'envelope') return false;
      if (q.item.startsWith('Cobertura')) return s.id === 'E06';
      if (q.item.startsWith('Esquadrias')) return s.id === 'E02';
      return q.item.startsWith('Alvenaria') && s.id === 'E05';
    }) ?? [];
  const notes: Record<string, ({ message: string }[] | undefined)[]> = {
    E01: [studies?.site?.findings, studies?.viability?.findings, studies?.budget?.findings],
    E02: [p?.room_schedule?.issues],
    E03: [studies?.schedule?.findings],
    E04: [studies?.foundation?.findings, studies?.structure?.findings],
    E05: [p?.room_schedule?.issues],
    E06: [studies?.structure?.findings],
    E07: [studies?.budget?.findings],
    E08: [studies?.quality?.findings, studies?.schedule?.findings],
  };
  return {
    groups,
    schedule,
    phases,
    quantities,
    findings: notes[s.id].flatMap((rows) => rows?.map((row) => row.message) ?? []),
  };
}

export type Resource = {
  id: string;
  name: string;
  kind: string;
  quantity: string;
  unit: string;
  price: string;
  supplier: string;
  date: string;
  freight: string;
  note: string;
  materialId?: string;
};
export type Log = {
  owner: string;
  deadline: string;
  note: string;
  outputs: string[];
  resources: Resource[];
  sources: string[];
};
export type Folder = Record<string, Log>;
export const emptyLog = (): Log => ({
  owner: '',
  deadline: '',
  note: '',
  outputs: [],
  resources: [],
  sources: [],
});
export function quoteTotal(row: Resource) {
  if (
    !row.price ||
    !row.quantity ||
    Number(row.quantity) <= 0 ||
    Number(row.price) < 0 ||
    Number(row.freight) < 0
  )
    return null;
  const value = Number(row.quantity) * Number(row.price) + Number(row.freight);
  return Number.isFinite(value) ? Math.round(value * 100) / 100 : null;
}
export const progress = (s: Step, log?: Log) => s.outputs.filter((o) => log?.outputs.includes(o)).length;
export const fold = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
export const contains = (text: string, q: string) =>
  fold(q)
    .trim()
    .split(/\s+/)
    .every((w) => fold(text).includes(w));

export function sourceInfo(key: string) {
  const [type, id, second, extra] = key.split('/');
  if (extra !== undefined || !id) return null;
  if (
    type === 'video' &&
    Object.hasOwn(titles, id) &&
    /^[\w-]{11}$/.test(id) &&
    /^\d{1,6}$/.test(second ?? '0')
  ) {
    const start = Number(second || 0);
    const suggested = stages.find((s) =>
      archive.cards.some((c) => s.cards.includes(c.id) && c.sources.some((r) => r.video === id)),
    );
    return {
      name: titles[id] + ' · ' + Math.floor(start / 60) + 'min ' + (start % 60) + 's',
      url: watch(id, start),
      stage: suggested?.id,
    };
  }
  if (second !== undefined) return null;
  const stage = stages.find(
    (s) =>
      (type === 'etapa' && s.id === id) ||
      (type === 'tecnica' && s.techniques.includes(id)) ||
      (type === 'ficha' && s.cards.includes(id)),
  );
  const name =
    type === 'etapa'
      ? stage?.title
      : type === 'tecnica'
        ? archive.techniques.find((t) => t.id === id)?.title
        : archive.cards.find((c) => c.id === id)?.title;
  return stage && name ? { name: id + ' · ' + name, url: localGuide + '#' + key, stage: stage.id } : null;
}

// A draft can seed blank stages, without overriding a project's reviews or quotations.
export function draftStages(draft: Folder, saved: Folder): Folder {
  return Object.fromEntries(stages.filter((s) => !saved[s.id] && draft[s.id]).map((s) => [s.id, draft[s.id]]));
}

export function dossier(p: Project | null, folder: Folder) {
  return {
    version: 1,
    generatedAt: new Date().toISOString(),
    project: p
      ? {
          id: p.id,
          name: p.name,
          city: p.city,
          state: p.state_code,
          region: p.region,
          updated: p.updated_at,
        }
      : null,
    mode: p ? 'project' : 'draft',
    purpose:
      'Planejamento preliminar. Recursos pesquisados e estimativas do sistema têm escopos separados. Conferir sobreposições antes de contratar.',
    archive: { author: archive.author, reviewed: archive.reviewed },
    studies: p?.studies ?? null,
    rooms: p?.room_schedule?.rooms ?? [],
    phases: p?.phases ?? [],
    stages: stages.map((s) => {
      const log = folder[s.id] ?? emptyLog();
      return {
        id: s.id,
        title: s.title,
        team: s.team,
        scope: s.groups,
        phases: s.phases,
        techniques: s.techniques,
        deliverables: s.outputs.map((item) => ({ item, reviewed: log.outputs.includes(item) })),
        owner: log.owner,
        deadline: log.deadline,
        note: log.note,
        resources: log.resources.map((r) => ({ ...r, estimatedWithFreight: quoteTotal(r) })),
        references: log.sources.map((key) => {
          const [kind, id] = key.split('/');
          const clips =
            kind === 'ficha'
              ? archive.cards.find((c) => c.id === id)?.sources
              : kind === 'tecnica'
                ? archive.techniques.find((t) => t.id === id)?.evidence
                : undefined;
          return { key, ...sourceInfo(key), videos: clips?.map((c) => watch(c.video, c.start)) };
        }),
      };
    }),
  };
}
