import plans from './scenarios.json';
import { stages } from '../domain/cbcs/plan';

export interface Box {
  id: string;
  kind: string;
  x: number;
  y: number;
  w: number;
  d: number;
  label?: string;
}
export interface Site {
  id: string;
  revision: string;
  width: number;
  depth: number;
  n: number;
  parking: number;
  closed: number;
  ground: Box[];
  upper: Box[];
  g0: Box[];
  g1: Box[];
  stair?: Box;
  carport?: Box;
}
export const sites: Site[] = plans;
export const base = sites.find((s) => s.width === 12 && s.revision === '02' && s.n === 6)!;
// This variant shares the measured footprints, never the quotes or notes, of R02.
export const inn: Site = {
  ...base,
  id: 'pousada-6',
  ground: base.ground.map((room) =>
    room.id === 'apoio'
      ? { ...room, label: 'Área técnica' }
      : room.id === 'recepcao'
        ? { ...room, label: 'Recepção' }
        : room,
  ),
};
export const models = [...sites, inn];
export const area = (rs: Box[]) => rs.reduce((t, r) => t + r.w * r.d, 0);
export const circulation = (s: Site) => area([...s.g0, ...s.g1, ...(s.stair ? [s.stair] : [])]);
export const fmt = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
export function label(s: Site) {
  if (s.id === inn.id) return 'Pousada · 6 quartos · 12 × 30 m';
  return s.id === 'home'
    ? 'Casa térrea com varanda'
    : s.width + ' × ' + s.depth + ' m · ' + s.n + ' estúdios · R' + s.revision;
}
export function parking(s: Site): Box[] {
  if (!s.parking) return [];
  return Array.from({ length: s.parking }, (_, i) => ({
    id: 'V' + (i + 1),
    kind: 'parking',
    x: (s.id === inn.id ? 1.5 : (s.width - 2.5 * s.parking) / 2) + 2.5 * i,
    y: s.id === '10x35-terreo' ? 0.2 : s.width === 8 ? 5 : 6,
    w: 2.5,
    d: 5,
  }));
}
export const start = {
  scenario: base.id,
  coveredParking: true,
  city: '',
  brief: '',
  name: 'Vila Brisa',
  id: '',
  paint: 0,
  lot: 14,
  depth: 20,
  span: 9,
  length: 8,
  deck: 2.5,
  beds: 2,
  opening: 1.5,
  height: 2.7,
  dividers: 3.5,
  block: 53.3,
  mortar: 0,
  loss: 8,
  roofExtra: 12,
  hours: 8,
  startDate: '',
  jobs: stages.map((s, i) => ({
    id: s.id,
    team: [1, 2, 3, 4, 4, 3, 4, 2][i],
    effort: [40, 80, 96, 480, 520, 180, 420, 64][i],
    wait: 0,
    done: 0,
  })),
  prices: {} as Record<string, number>,
  offers: {} as Record<
    string,
    {
      place: string;
      land?: number;
      freight?: number;
      extra?: number;
      source?: string;
      packages?: Record<string, number>;
    }
  >,
  rate: undefined as number | undefined,
  reference: '',
  date: '',
  example: false,
  completion: {} as Record<string, Record<string, number>>,
};
export type Sketch = typeof start;
export function site(a: Sketch): Site {
  if (a.scenario === inn.id && a.coveredParking !== false) {
    const bays = parking(inn);
    return { ...inn, carport: { ...bays[0], id: 'garagem', kind: 'carport', w: bays[0].w * bays.length } };
  }
  if (a.scenario !== 'home') return models.find((s) => s.id === a.scenario) ?? base;
  const { lot: width, depth, span: w, length: d, deck: v } = a;
  const x = (width - w) / 2,
    y = (depth - d + v) / 2,
    k = (w - 2) / 2,
    h = d / 2;
  return {
    id: 'home',
    revision: 'Estudo',
    width,
    depth,
    n: 1,
    parking: 0,
    closed: w * d,
    ground: [
      { id: 'Estar + cozinha', x, y, w, d: h, kind: 'living' },
      { id: 'Quarto', x, y: y + h, w: k, d: h, kind: 'bed' },
      { id: 'Banho', x: x + k, y: y + h, w: 2, d: h, kind: 'bath' },
      {
        id: a.beds === 2 ? 'Quarto 2' : 'Ateliê',
        x: x + k + 2,
        y: y + h,
        w: k,
        d: h,
        kind: a.beds === 2 ? 'bed' : 'office',
      },
    ],
    upper: [],
    g1: [],
    g0: [{ id: 'Varanda', x, y: y - v, w, d: v, kind: 'deck' }],
  };
}
// Merge shared and partially shared edges once per level. Geometry is in metres.
function merged(intervals: number[][]) {
  let end = -Infinity,
    n = 0;
  for (const [l, r] of intervals.sort(([a], [b]) => a - b)) {
    n += Math.max(0, r - Math.max(l, end));
    end = Math.max(end, r);
  }
  return n;
}
export function walls(rows: Box[]) {
  const edges = new Map<string, number[][]>();
  function edge(dim: string, v: number, a: number, b: number) {
    const k = dim + v.toFixed(4);
    const list = edges.get(k) ?? [];
    list.push([a, b]);
    edges.set(k, list);
  }
  for (const { x, y, w, d } of rows) {
    for (const at of [x, x + w]) edge('x', at, y, y + d);
    for (const at of [y, y + d]) edge('y', at, x, x + w);
  }
  return [...edges.values()].reduce((n, ls) => n + merged(ls), 0);
}
export function projection(rows: Box[]) {
  const cuts = [...new Set(rows.flatMap((r) => [r.x, r.x + r.w]))].sort((a, b) => a - b);
  let sum = 0;
  for (let i = 1; i < cuts.length; i++) {
    const l = cuts[i - 1],
      r = cuts[i];
    sum += (r - l) * merged(rows.filter((b) => b.x < r && b.x + b.w > l).map((b) => [b.y, b.y + b.d]));
  }
  return sum;
}
export const teamRoles = [
  'Levantamentos',
  'Coordenação e desenhos',
  'Mobilização',
  'Execução e controle',
  'Alvenaria e redes',
  'Montagem da cobertura',
  'Acabamentos',
  'Vistoria e entrega',
];
export const historic: Record<string, number> = {
  'Blocos para vedação': 2.45,
  Cobertura: 45,
  'Piso interno': 55,
};
export function simulate(a: Sketch) {
  const s = site(a),
    home = s.id === 'home',
    units = s.n,
    all = [...s.ground, ...s.upper];
  const edge = walls(s.ground) + walls(s.upper);
  const openings = home
    ? 3 * 0.8 * 2.1 + 2.4 * 2.2 + 2 * a.opening * 1.25 + 0.75 * 0.5
    : units * (2.2 + 0.8 * 2.1 + 1 * 0.35 + a.opening * 1.25 + 0.75 * 0.5);
  const lodge = s.id === inn.id;
  // Two upper front windows, glazed reception and service door, all approximate.
  const serviceOpenings = lodge ? 2 * a.opening * 1.25 + 2.4 * 2.2 + 1 * 2.2 : 0;
  const totalWall = (edge + (home ? 0 : units * a.dividers)) * a.height;
  const net = Math.max(0, totalWall - openings - serviceOpenings);
  const roof = projection([...all, ...(home ? s.g0 : [])]);
  const garage = s.carport ? area([s.carport]) : 0;
  const roofFactor = 1 + a.roofExtra / 100;
  const waste = 1 + a.loss / 100;
  const item = (stage: string, name: string, quantity: number | null, unit: string, rule: string) => {
    const fixed = quantity === null && unit !== 'kg';
    const price = fixed
      ? a.offers[s.id]?.packages?.[name]
      : (a.prices[name] ?? (a.example ? historic[name] : undefined));
    return {
      stage,
      name,
      quantity,
      unit,
      rule,
      price,
      fixed,
      subtotal: price != null && (quantity != null || fixed) ? price * (quantity ?? 1) : null,
    };
  };
  const items = [
    item('E01', 'Levantamento do terreno', s.width * s.depth, 'm²', 'Área do lote'),
    item('E02', 'Projeto e compatibilização', null, 'serviço', 'A definir com a equipe'),
    item('E03', 'Mobilização e instalações', null, 'serviço', 'Escopo de canteiro a definir'),
    item(
      'E04',
      'Concreto, aço e formas',
      null,
      'conjunto',
      'Aguardar sondagem e projetos de estrutura e fundação',
    ),
    item('E05', 'Vedação líquida', net, 'm²', 'Paredes únicas e divisórias, menos vãos estimados'),
    item(
      'E05',
      'Blocos para vedação',
      Math.ceil(net * a.block * waste),
      'un',
      'Vedação × peças/m² × margem, arredondado para cima',
    ),
    item(
      'E05',
      'Argamassa ou adesivo',
      a.mortar ? net * a.mortar * waste : null,
      'kg',
      'Confirmar consumo por m² com fornecedor',
    ),
    item(
      'E05',
      'Janela principal',
      home ? 2 : units + (lodge ? 2 : 0),
      'un',
      fmt(a.opening) + ' × 1,25 m por vão, hipótese',
    ),
    item('E05', 'Banheiro com instalações', units, 'kit', 'Um por unidade, sem dimensionar redes'),
    item('E05', 'Cozinha compacta', units, 'kit', 'Uma por unidade'),
    item(
      'E06',
      'Cobertura',
      roof * roofFactor,
      'm²',
      'Projeção sem duplicar pisos × acréscimo. Galerias e escadas externas excluídas',
    ),
    item('E07', 'Piso interno', s.closed * waste, 'm²', 'Área fechada bruta × margem, sem descontar paredes'),
    item(
      'E07',
      home ? 'Deck de varanda' : 'Piso de galerias',
      area([...s.g0, ...s.g1]) * waste,
      'm²',
      'Galerias e patamar ou varanda, com margem. Sem escada e caminhos descobertos',
    ),
    item('E08', 'Vistorias e entrega', units, 'un', 'Uma verificação por unidade, além das áreas comuns'),
  ];
  if (lodge) {
    items.push(
      item('E05', 'Fachada envidraçada da recepção', 2.4 * 2.2, 'm²', 'Vão de 2,40 × 2,20 m, incluindo acesso'),
      item(
        'E07',
        'Balcão e mobiliário da recepção',
        null,
        'conjunto',
        'Recepção de 9 m² já incluída no piso interno',
      ),
      item(
        'E05',
        'Lavanderia e área técnica',
        null,
        'conjunto',
        'Redes, porta e equipamentos do apoio de 9 m², sem repetir a construção',
      ),
      item(
        'E06',
        'Brises, cobogós e guarda-corpos',
        null,
        'conjunto',
        'Detalhamento a definir. Descontar substituições na vedação ao orçar',
      ),
    );
    if (garage)
      items.push(
        item(
          'E06',
          'Abrigo de veículos',
          garage * roofFactor,
          'm²',
          'Três vagas × 2,50 × 5 m e acréscimo de cobertura. Cotar estrutura e telhado, sem duplicar mão de obra',
        ),
      );
  }
  const coveredArea = (roof + garage) * roofFactor;
  let days = 0;
  const jobs = a.jobs.map((j, i) => {
    const scale = [
      1,
      1,
      1,
      (s.closed + circulation(s)) / 201.9,
      net / 300,
      (roof + garage) / 100,
      s.closed / 145.5,
      units / 6,
    ][i];
    const effort = Math.ceil(j.effort * scale);
    const duration = Math.ceil(effort / (j.team * a.hours));
    const from = days + 1;
    days += duration + j.wait;
    return {
      ...j,
      done: a.completion[s.id]?.[j.id] ?? 0,
      effort,
      title: stages[i].title,
      from,
      to: days,
      duration,
    };
  });
  const total = jobs.reduce((n, r) => n + r.effort, 0);
  const done = jobs.reduce((n, r) => n + r.done * r.effort, 0) / total;
  const peak = Math.max(...jobs.map((r) => r.team));
  const end = workday(a.startDate, days);
  return {
    s,
    items,
    jobs,
    days,
    done,
    peak,
    end,
    total,
    edge,
    openings: openings + serviceOpenings,
    net,
    roof,
    garage,
    coveredArea,
    totalWall,
  };
}
export function workday(start: string, days: number) {
  if (!start || days < 1) return '';
  const d = new Date(start + 'T12:00:00Z');
  if (!Number.isFinite(+d)) return '';
  while ([0, 6].includes(d.getUTCDay())) d.setUTCDate(d.getUTCDate() + 1);
  d.setUTCDate(d.getUTCDate() + 7 * Math.floor((days - 1) / 5));
  for (let i = (days - 1) % 5; i;) {
    d.setUTCDate(d.getUTCDate() + 1);
    if (![0, 6].includes(d.getUTCDay())) i--;
  }
  return d.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}
