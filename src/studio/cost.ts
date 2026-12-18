import { simulate, models } from './model';
import type { Sketch, Site } from './model';

export const lots = [
  { id: 'barra', place: 'Barra Grande · TE1167', width: 20, depth: 30, land: 140000 },
  { id: 'coqueiro', place: 'Coqueiro · 899', land: 150000 },
  { id: 'maceio', place: 'Camocim · 3012449487', width: 20, depth: 30, land: 450000 },
  { id: 'prea', place: 'Preá · 1005 · inteiro', land: 320000 },
];
export function compute(a: Sketch) {
  const out = simulate(a);
  const offer = a.offers[out.s.id];
  const rows = out.items.filter((x) => x.name !== 'Vedação líquida' && x.quantity !== 0);
  const priced = rows.filter((x) => x.subtotal != null);
  const known = priced.length ? priced.reduce((n, r) => n + (r.subtotal ?? 0), 0) : null;
  const labor = a.rate != null ? a.rate * out.total : null;
  const missing = rows.length - priced.length;
  const partial = known === null ? null : known + (labor ?? 0) + (offer?.freight ?? 0) + (offer?.extra ?? 0);
  const amount = partial != null && offer?.land != null ? partial + offer.land : null;
  return { ...out, known, missing, labor, partial, amount, offer, rows };
}
export function compare(a: Sketch) {
  return [
    ...models.map((s) => compute({ ...a, scenario: s.id })),
    ...(a.scenario === 'home' ? [compute(a)] : []),
  ];
}
export function fit(s: Site, lot: (typeof lots)[number]) {
  if (!lot.width || !lot.depth) return 'Perímetro pendente';
  return s.width <= lot.width && s.depth <= lot.depth ? 'Cabe no retângulo nominal' : 'Exige nova implantação';
}
