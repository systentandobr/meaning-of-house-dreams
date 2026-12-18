import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Film, Play, Send, BookOpen } from 'lucide-react';
import { archive, contains, fold, localGuide, research, stages, titles, watch } from '../domain/cbcs/plan';
import { StageArt } from '../engineering/Illustrations';
import { fmt, label, simulate } from './model';
import type { Sketch } from './model';

const links = Object.entries(titles);
const preset = [
  'Como comparar os terrenos?',
  'Quantos blocos?',
  'Como estudar o calor e a ventilação?',
  'Qual o prazo e a equipe?',
  'Quanto custa a obra?',
];
export function answer(a: Sketch, question: string) {
  const m = simulate(a),
    q = fold(question);
  const costs = /orcamento|preco|cust|frete/.test(q);
  const labor = /prazo|demora|tempo|pessoas|equipe|funcion|dias|pedreiro/.test(q);
  const heat = /calor|clima|ventil|quente|sol\b|sombr|praia/.test(q);
  const block = /pared|tijolo|blocos?\b|alvenaria/.test(q);
  const land = /terreno|lote|compara|implantacao/.test(q);
  const step = heat ? 5 : block ? 4 : land ? 0 : labor ? 2 : costs ? 0 : 1;
  const words = q
    .split(/[^a-z0-9]+/)
    .filter(
      (t) =>
        t.length > 3 &&
        ![
          'como',
          'onde',
          'quais',
          'qual',
          'minha',
          'mais',
          'para',
          'casa',
          'meus',
          'posso',
          'devo',
          'preciso',
          'esse',
          'sobre',
          'obra',
          'seria',
          'tenho',
          'quantos',
        ].includes(t),
    );
  const ranked = archive.cards
    .map((c) => ({
      c,
      score: words.reduce(
        (p, t) => p + (contains(c.title, t) ? 4 : contains(c.application + ' ' + c.report, t) ? 1 : 0),
        0,
      ),
    }))
    .sort((a, b) => b.score - a.score);
  const hit = heat
    ? 'F22'
    : block
      ? 'F12'
      : land
        ? 'F18'
        : labor
          ? 'F02'
          : costs
            ? 'F28'
            : ranked[0]?.score
              ? ranked[0].c.id
              : '';
  const card = archive.cards.find((c) => c.id === hit);
  const stage =
    !heat && !block && !land && !labor && !costs && card
      ? (stages.find((s) => s.cards.includes(card.id)) ?? stages[step])
      : stages[step];
  const reply = block
    ? `A simulação usa ${fmt(m.net)} m² de vedação líquida, ${fmt(a.block)} peças por m² e ${fmt(a.loss)}% de margem. Resultado de estudo de ${fmt(m.items[5].quantity!)} peças. Confirme modulação e vãos antes de cotar.`
    : labor
      ? `As hipóteses atuais dão ${m.days} dias úteis e pico de ${m.peak} pessoas, com ${fmt(m.total)} horas-pessoa. Confira produtividade e esperas com os prestadores.`
      : land
        ? `O lote de referência tem ${fmt(m.s.width * m.s.depth)} m², com ${fmt(m.s.closed)} m² de área fechada. Confira matrícula, frentes, acessos e recuos em cada endereço antes de comparar preços.`
        : heat
          ? `A simulação tem janelas principais de ${fmt(a.opening)} m de largura. Marque a orientação, os obstáculos ao vento e os horários de insolação no lote. O modelo não calcula o desempenho térmico.`
          : costs
            ? 'Confira os preços unitários, a mão de obra e as linhas a cotar. Os valores de catálogo são históricos. Compare o mesmo escopo instalado em cada endereço.'
            : card
              ? card.application
              : 'Não encontrei uma ficha específica para essa pergunta. Experimente procurar os termos centrais na transcrição.';
  return {
    reply,
    stage,
    card,
    path: block || costs ? 'recursos' : labor ? 'prazo' : land ? 'comparar' : heat ? 'maquete' : 'planta',
  };
}
export function Learn({ a, chat }: { a: Sketch; chat: boolean }) {
  const [q, query] = useState(''),
    [stage, filter] = useState(''),
    [limit, more] = useState(12);
  const [selected, pick] = useState<{ id: string; start: number } | null>(null);
  const [history, add] = useState<string[]>([]);
  const chosen = stages.find((s) => s.id === stage);
  const cards = archive.cards.filter((c) => !chosen || chosen.cards.includes(c.id));
  const curated = new Map(cards.flatMap((c) => c.sources.map((s) => [s.video, { ...s, card: c }] as const)));
  const list = [...new Set([...curated.keys(), ...(!chosen ? links.map(([id]) => id) : [])])].filter((id) => {
    const f = curated.get(id)?.card;
    return !q.trim() || contains([titles[id], f?.title, f?.id, f?.report, f?.application].join(' '), q);
  });
  const video = selected ? curated.get(selected.id) : null;
  function ask(value: string) {
    if (value.trim()) {
      add((h) => [value.trim(), ...h].slice(0, 10));
      query('');
    }
  }
  if (chat)
    return (
      <>
        <div className="en-line">
          <h2>Consulte o projeto</h2>
          <span>{label(simulate(a).s)}</span>
        </div>
        <p>
          Consulta local por assunto e cálculo. As respostas usam a simulação atual e as fichas públicas. Para
          uma análise com IA, abra o consultor opcional no computador do acervo.
        </p>
        <div className="en-tags">
          {preset.map((p) => (
            <button key={p} onClick={() => ask(p)}>
              {p}
            </button>
          ))}
        </div>
        <form
          className="en-tools"
          onSubmit={(e) => {
            e.preventDefault();
            ask(q);
          }}
        >
          <input
            aria-label="Pergunta sobre a obra"
            placeholder="Pergunte sobre materiais, terreno ou uma etapa"
            value={q}
            maxLength={500}
            onChange={(e) => query(e.target.value)}
          />
          <button className="en-btn primary" disabled={!q.trim()}>
            <Send />
            Perguntar
          </button>
        </form>
        <div aria-live="polite">
          {history.map((question, i) => {
            const { stage, card, path, reply } = answer(a, question);
            return (
              <article key={i} className="studio-answer">
                <b>{question}</b>
                <p>{reply}</p>
                {card && (
                  <>
                    <strong>
                      {card.id} · {card.title}
                    </strong>
                    <p>{card.report}</p>
                  </>
                )}
                <div className="en-tools">
                  <Link to={'/casa/' + path}>Ver simulação</Link>
                  {card && (
                    <Link to={'/engenharia/' + stage.id + '/acervo#ficha/' + card.id}>
                      Revisar ficha na etapa {stage.id}
                    </Link>
                  )}
                  <a target="_blank" rel="noreferrer" href={research(question)}>
                    Buscar nas falas <ArrowUpRight />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
        <a className="en-btn" target="_blank" rel="noreferrer" href={localGuide + '#consultor'}>
          Consultor com IA no guia local <ArrowUpRight />
        </a>
      </>
    );
  return (
    <>
      <div className="en-line">
        <h2>Biblioteca de vídeos</h2>
        <span>
          {fmt(list.length)} de {fmt(links.length)} publicações
        </span>
      </div>
      <p>
        Amanda e Fernando · Os destaques das fichas abrem no instante estudado. O filtro por etapa mostra os
        vídeos com vínculo revisado.
      </p>
      <div className="en-tools">
        <input
          type="search"
          aria-label="Procurar vídeo"
          placeholder="Título, assunto ou código da ficha"
          value={q}
          onChange={(e) => {
            query(e.target.value);
            more(12);
            pick(null);
          }}
        />
        <select
          value={stage}
          aria-label="Filtrar por etapa"
          onChange={(e) => {
            filter(e.target.value);
            more(12);
            pick(null);
          }}
        >
          <option value="">Todas as publicações</option>
          {stages.map((t) => (
            <option value={t.id} key={t.id}>
              {t.title}
            </option>
          ))}
        </select>
        <a target="_blank" rel="noreferrer" href={q ? research(q) : localGuide + '#videos'}>
          Transcrições <ArrowUpRight />
        </a>
      </div>
      {chosen && (
        <div className="en-line studio-chapter">
          <StageArt key={chosen.id} id={chosen.id} />
          <div>
            <small>
              Etapa {chosen.id.slice(1)} · {chosen.title}
            </small>
            <Link to={'/engenharia/' + chosen.id + '/acervo'}>
              Ver fichas da etapa <ArrowUpRight />
            </Link>
          </div>
        </div>
      )}
      {selected && (
        <div className="studio-player">
          <iframe
            title="Vídeo selecionado"
            src={'https://www.youtube-nocookie.com/embed/' + selected.id + '?start=' + selected.start}
            allow="fullscreen; encrypted-media; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
          />
          <div>
            <small>{video ? video.card.id + ' · ' + video.card.title : 'Publicação do canal'}</small>
            <h3>{titles[selected.id]}</h3>
            {video && <p>{video.card.application}</p>}
            <div className="en-tools">
              <Link
                className="en-btn primary"
                to={
                  '/engenharia' +
                  (stage ? '/' + stage + '/acervo' : '') +
                  '#video/' +
                  selected.id +
                  '/' +
                  selected.start
                }
              >
                <BookOpen />
                Levar à etapa
              </Link>
              <a href={watch(selected.id, selected.start)} target="_blank" rel="noreferrer">
                YouTube <ArrowUpRight />
              </a>
              <a
                href={localGuide + '#video/' + selected.id + '/' + selected.start}
                target="_blank"
                rel="noreferrer"
              >
                Guia local
              </a>
              <button onClick={() => pick(null)}>Fechar</button>
            </div>
          </div>
        </div>
      )}
      <div className="studio-grid">
        {list.slice(0, limit).map((id) => {
          const clip = curated.get(id);
          return (
            <button
              key={id}
              onClick={() => {
                pick({ id, start: clip?.start ?? 0 });
                document.querySelector('.studio-content')?.scrollIntoView();
              }}
            >
              <div className="studio-cover">
                <Film />
                <img
                  alt=""
                  loading="lazy"
                  src={'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg'}
                  onError={(e) => {
                    e.currentTarget.hidden = true;
                  }}
                />
                <span>
                  <Play />
                  {clip ? clip.label : 'Assistir'}
                </span>
              </div>
              <small>{clip ? clip.card.id + ' · ' + clip.card.title : 'Amanda e Fernando'}</small>
              <strong>{titles[id]}</strong>
            </button>
          );
        })}
      </div>
      {!list.length && <p>Nenhum título encontrado. Tente um termo mais curto ou consulte as transcrições.</p>}
      {list.length > limit && (
        <button className="en-btn" onClick={() => more(limit + 12)}>
          Mais vídeos
        </button>
      )}
    </>
  );
}
