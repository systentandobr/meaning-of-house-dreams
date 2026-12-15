export const brl = (v?: number | null) =>
  v == null || !Number.isFinite(v)
    ? 'A cotar'
    : v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const count = (v: number | undefined) =>
  v == null ? 'A definir' : v.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
