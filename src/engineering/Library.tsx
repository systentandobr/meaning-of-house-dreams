import { useState } from 'react';
import { Bookmark, BookmarkCheck, ExternalLink, Play, Search } from 'lucide-react';
import { archive, contains, localGuide, research, sourceInfo, titles, watch } from '../domain/cbcs/plan';
import type { Log, Step } from '../domain/cbcs/plan';

export function Library({
  step,
  log,
  save,
  active,
}: {
  step: Step;
  log: Log;
  save: (patch: Partial<Log>) => void;
  active: boolean;
}) {
  const [q, set] = useState('');
  const [limit, more] = useState(10);
  const cards = archive.cards.filter((c) =>
    q ? contains(c.id + ' ' + c.title + ' ' + c.report + ' ' + c.application, q) : step.cards.includes(c.id),
  );
  const techs = archive.techniques.filter((t) =>
    q ? contains(t.title + ' ' + t.id + ' ' + t.mechanism, q) : step.techniques.includes(t.id),
  );
  const hits = q.trim() ? Object.entries(titles).filter(([id, name]) => contains(name + ' ' + id, q)) : [];
  function toggle(key: string) {
    if (!active) return null;
    const selected = log.sources.includes(key);
    return (
      <button
        className="en-save"
        aria-pressed={selected}
        onClick={() =>
          save({ sources: selected ? log.sources.filter((x) => x !== key) : [...log.sources, key] })
        }
      >
        {selected ? <BookmarkCheck /> : <Bookmark />}
        {selected ? 'Vinculada' : 'Vincular'}
      </button>
    );
  }
  return (
    <>
      <section className="en-box">
        <h2>Pesquisar no acervo</h2>
        <p>
          Estudo de conteúdos públicos de {archive.author}. Consulte as {archive.cards.length} fichas,{' '}
          {archive.techniques.length} técnicas e {Object.keys(titles).length.toLocaleString('pt-BR')} títulos.
          Vincule uma fonte para guardar sua procedência nesta etapa.
        </p>
        <div className="en-tools">
          <input
            type="search"
            aria-label="Pesquisar no acervo"
            placeholder="Técnica, material, ficha ou título"
            value={q}
            onChange={(e) => {
              set(e.target.value);
              more(10);
            }}
          />
          <a
            className="en-btn"
            href={q.trim() ? research(q) : localGuide + '#etapa/' + step.id}
            rel="noreferrer"
            target="_blank"
          >
            <ExternalLink />
            Guia local
          </a>
        </div>
        <div className="en-tags">
          {step.searches.map((s) => (
            <button
              key={s}
              onClick={() => {
                set(s);
                more(10);
              }}
            >
              <Search />
              {s}
            </button>
          ))}
        </div>
        <small>
          O guia local permite pesquisar as falas completas quando o servidor CBCS está aberto neste computador.
        </small>
        {log.sources.length > 0 && <h3>Referências desta etapa</h3>}
        {log.sources.map((k) => {
          const r = sourceInfo(k);
          return (
            r && (
              <div className="en-row" key={k}>
                <a target="_blank" href={r.url} rel="noreferrer">
                  {r.name}
                  <ExternalLink />
                </a>
                {toggle(k)}
              </div>
            )
          );
        })}
      </section>
      <section className="en-box">
        <h2>{q ? 'Resultados da pesquisa' : 'Técnicas da etapa'}</h2>
        {techs.map((t) => (
          <div className="en-row" key={t.id}>
            <div>
              <strong>
                {t.id} · {t.title}
              </strong>
              <p>{t.mechanism}</p>
              <div className="en-tools">
                {t.evidence.map((e) => (
                  <a target="_blank" rel="noreferrer" href={watch(e.video, e.start)} key={e.video + e.start}>
                    <Play />
                    {e.card} · {Math.floor(e.start / 60)}min {e.start % 60}s
                  </a>
                ))}
              </div>
            </div>
            {toggle('tecnica/' + t.id)}
          </div>
        ))}
        {!techs.length && !cards.length && !hits.length && (
          <p>Nenhuma correspondência. Tente outra palavra ou pesquise nas transcrições do guia local.</p>
        )}
        {cards.length > 0 && <h3>Fichas de estudo · {cards.length}</h3>}
        {cards.map((c) => (
          <details key={c.id}>
            <summary>
              {c.id} · {c.title}
            </summary>
            <p>
              <strong>Relato dos autores</strong> {c.report}
            </p>
            <p>
              <strong>Aplicação proposta</strong> {c.application}
            </p>
            {c.sources.map((r) => (
              <div className="en-line" key={r.video + r.start}>
                <a href={watch(r.video, r.start)} target="_blank" rel="noreferrer">
                  <Play />
                  {titles[r.video]} · {r.label}
                </a>
              </div>
            ))}
            <div className="en-tools">
              {toggle('ficha/' + c.id)}
              <a href={localGuide + '#ficha/' + c.id} target="_blank" rel="noreferrer">
                Abrir ficha local <ExternalLink />
              </a>
            </div>
          </details>
        ))}
        {hits.length > 0 && <h3>Títulos · {hits.length}</h3>}
        {hits.slice(0, limit).map(([id, name]) => (
          <div className="en-row" key={id}>
            <a target="_blank" href={watch(id, 0)} rel="noreferrer">
              <Play />
              {name}
            </a>
            {toggle('video/' + id + '/0')}
          </div>
        ))}
        {hits.length > limit && (
          <button className="en-btn" onClick={() => more((n) => n + 10)}>
            Mostrar mais títulos
          </button>
        )}
      </section>
    </>
  );
}
