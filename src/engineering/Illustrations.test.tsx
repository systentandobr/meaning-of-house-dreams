import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { expect, it } from 'vitest';
import { ConstructionPath, HouseLink, StageArt } from './Illustrations';
import { stages } from '../domain/cbcs/plan';

it('mantém um recorte exclusivo e o link da etapa em cada ilustração do CBCS', () => {
  const path = renderToStaticMarkup(
    <MemoryRouter>
      <ConstructionPath />
    </MemoryRouter>,
  );
  expect(stages).toHaveLength(8);
  for (const [i, stage] of stages.entries()) {
    const art = renderToStaticMarkup(<StageArt id={stage.id} />);
    expect(art).toContain('etapas.webp');
    expect(art).toContain('left:' + -100 * (i % 2) + '%');
    expect(art).toContain('top:' + -100 * Math.floor(i / 2) + '%');
    expect(path).toContain('href="/engenharia/' + stage.id + '/plano"');
    expect(path).toContain(stage.title);
  }
  expect(renderToStaticMarkup(<StageArt id="E99" />)).toBe('');
});

it('abre a referência em um endereço compartilhável', () => {
  const link = renderToStaticMarkup(
    <MemoryRouter>
      <HouseLink />
    </MemoryRouter>,
  );
  expect(link).toContain('href="/casa/maquete?modelo=varanda"');
  expect(link).toContain('casa.webp');
});
