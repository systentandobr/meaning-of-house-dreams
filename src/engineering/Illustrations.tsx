import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { House } from './House';
import { stages } from '../domain/cbcs/plan';

const art = 'https://imoveis-bi-web-production.up.railway.app/cbcs/v1/';
export const modelUrl = '/casa/maquete?modelo=varanda';

export function Facade() {
  const [missing, setMissing] = useState(false);
  return missing ? (
    <House />
  ) : (
    <img
      className="cbcs-facade"
      src={art + 'casa.webp'}
      width="2098"
      height="750"
      alt="Casa térrea com varanda de madeira, cobogós, tijolos aparentes e coqueiros"
      referrerPolicy="no-referrer"
      onError={() => setMissing(true)}
    />
  );
}

export function HouseLink() {
  const { pathname } = useLocation();
  return (
    <Link
      className="cbcs-reference"
      to={modelUrl}
      state={{ from: pathname }}
      aria-label="Ver casa com varanda, modelo de referência"
    >
      <Facade />
      <span>
        Ver casa com varanda <ArrowUpRight />
      </span>
    </Link>
  );
}

// Each pair identifies a cell in the archive sheet, independent of UI ordering.
const cells: Record<string, [number, number]> = {
  E01: [0, 0],
  E02: [1, 0],
  E03: [0, 1],
  E04: [1, 1],
  E05: [0, 2],
  E06: [1, 2],
  E07: [0, 3],
  E08: [1, 3],
};
export function StageArt({ id }: { id: string }) {
  const [missing, setMissing] = useState(false);
  if (!cells[id] || missing) return null;
  const [column, row] = cells[id];
  return (
    <span aria-hidden="true" className="cbcs-stage" data-stage={id}>
      <img
        alt=""
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        src={art + 'etapas.webp'}
        onError={() => setMissing(true)}
        style={{ left: -100 * column + '%', top: -100 * row + '%' }}
      />
    </span>
  );
}

export function ConstructionPath() {
  return (
    <section className="cbcs-path" aria-labelledby="path-heading">
      <div className="en-line">
        <h2 id="path-heading">Etapas da construção</h2>
        <Link to="/engenharia">
          Ver plano de engenharia <ArrowUpRight />
        </Link>
      </div>
      <nav aria-label="Planejar por etapa">
        {stages.map((s) => (
          <Link key={s.id} to={'/engenharia/' + s.id + '/plano'}>
            <StageArt id={s.id} />
            <small>{s.id.slice(1)}</small>
            {s.title}
          </Link>
        ))}
      </nav>
    </section>
  );
}
