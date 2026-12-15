import { readFileSync, writeFileSync } from 'node:fs';

const input = process.argv[2];
if (!input) throw new Error('Informe o caminho de data/materials.json do Casa dos Sonhos.');
const { materials } = JSON.parse(readFileSync(input, 'utf8'));
const ids = new Set();
// Keep only the identifiers and labels needed to start a manual quotation.
const list = materials.map(({ id, name, unit, category }) => {
  if (ids.has(id) || ![id, name, unit, category].every((v) => typeof v === 'string' && v.trim())) {
    throw new Error('Verifique os dados e os identificadores dos materiais.');
  }
  ids.add(id);
  return { id, name, unit, category };
});
if (!list.length) throw new Error('O catálogo de origem está vazio.');
writeFileSync(
  new URL('../src/domain/cbcs/materials.json', import.meta.url),
  JSON.stringify(list, null, 2) + '\n',
);
