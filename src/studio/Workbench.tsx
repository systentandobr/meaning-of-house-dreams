import { useState } from 'react';
import type { Folder } from '../domain/cbcs/plan';
import { useSketches, folderKey } from './store';
import { Link } from 'react-router-dom';
import { StageArt } from '../engineering/Illustrations';
import { brl } from '../engineering/format';
import { fmt, label, teamRoles, circulation } from './model';
import type { Sketch } from './model';
import { compare, compute, lots, fit } from './cost';
import { CircleHelp, ArrowUpRight } from 'lucide-react';
export interface Props {
  a: Sketch;
  set: (v: Partial<Sketch>) => void;
}
export function Num({
  value,
  label,
  change,
  min = 0,
  max = 100000000,
  optional = false,
  integer = false,
}: {
  value?: number;
  label: string;
  change: (v: number) => void;
  min?: number;
  max?: number;
  optional?: boolean;
  integer?: boolean;
}) {
  const [text, type] = useState<string | null>(null);
  return (
    <input
      aria-label={label}
      type="number"
      value={text ?? value ?? ''}
      placeholder={optional ? 'A cotar' : ''}
      min={min}
      max={max}
      step={integer ? '1' : 'any'}
      onChange={(e) => {
        const raw = e.target.value;
        type(raw);
        const n = Number(raw);
        if (raw !== '' && n >= min && n <= max && (!integer || Number.isInteger(n))) change(n);
        if (!raw && optional) change(NaN);
      }}
      onBlur={() => type(null)}
    />
  );
}
const optional = (n: number) => (Number.isFinite(n) ? n : undefined);
const money = (n?: number | null) => (n == null ? 'A cotar' : brl(n));
export function Workbench({ a, set, tab, open }: { tab: string; open: (id: string) => void } & Props) {
  const m = compute(a),
    s = m.s;
  const { projects } = useSketches();
  const [quotes] = useState(() => {
    try {
      const data: Folder = JSON.parse(
        localStorage.getItem(a.id ? folderKey(a) : 'casa:engenharia:rascunho:v1') || '{}',
      );
      return Object.values(data)
        .flatMap((d) => d.resources)
        .filter((r) => r?.price && Number.isFinite(Number(r.price)));
    } catch {
      return [];
    }
  });
  function setPrice(name: string, price: number, fixed: boolean) {
    const updated = { ...(fixed ? offer.packages : a.prices) };
    if (Number.isFinite(price)) updated[name] = price;
    else delete updated[name];
    if (fixed) set({ offers: { ...a.offers, [s.id]: { ...offer, packages: updated } } });
    else set({ prices: updated });
  }

  const offer = m.offer ?? { place: '' };
  function update(k: string, v: string | number | undefined) {
    set({ offers: { ...a.offers, [s.id]: { ...offer, [k]: v } } });
  }
  const context = (
    <div className="en-line">
      <span>{label(s)}</span>
      <button onClick={() => open(s.id)}>
        Ver maquete <ArrowUpRight />
      </button>
    </div>
  );
  const amount = (
    <div className="atelier-summary">
      {[
        ['Materiais e itens cotados', money(m.known)],
        ['Mão de obra', money(m.labor)],
        ['Frete', money(offer.freight)],
        ['Terreno', money(offer.land)],
      ].map(([k, v]) => (
        <div key={k}>
          <small>{k}</small>
          <b>{v}</b>
        </div>
      ))}
    </div>
  );
  if (tab === 'comparar')
    return (
      <>
        <div className="en-line">
          <h2>O que muda entre os terrenos?</h2>
          <Link to="/casa/recursos">
            Ajustar preços <ArrowUpRight />
          </Link>
        </div>
        <p>
          Mesmos preços unitários e produtividades para isolar o efeito do desenho. Cada alternativa tem seus
          próprios valores de terreno, frete e complementos. Clique no nome para abrir a planta.
        </p>
        <div className="atelier-scroll">
          <table>
            <thead>
              <tr>
                {[
                  'Implantação',
                  'Pisos',
                  'Fechada (m²)',
                  'Blocos',
                  'Cobertura (m²)',
                  'Dias úteis',
                  'Equipe máx.',
                  'Obra parcial',
                  'Terreno',
                  'Parcial / un.',
                  'Sem preço¹',
                ].map((v) => (
                  <th key={v}>{v}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {compare(a).map((r) => (
                <tr key={r.s.id} data-active={r.s.id === s.id}>
                  <td>
                    <button onClick={() => open(r.s.id)}>{label(r.s)}</button>
                    <small>{r.offer?.place || 'Sem endereço'}</small>
                  </td>
                  <td>{r.s.upper.length ? 2 : 1}</td>
                  <td>{fmt(r.s.closed)}</td>
                  <td>{fmt(r.items[5].quantity!)}</td>
                  <td>{fmt(r.items[10].quantity!)}</td>
                  <td>{r.days}</td>
                  <td>{r.peak}</td>
                  <td>{money(r.partial)}</td>
                  <td>{money(r.offer?.land)}</td>
                  <td>{money(r.amount === null ? null : r.amount / r.s.n)}</td>
                  <td>
                    {r.missing} de {r.rows.length}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <small>
          ¹ Linhas de materiais e serviços pendentes, incluindo itens sem quantidade. Obra parcial soma só os
          itens cotados, horas, frete e complementos preenchidos. O parcial por unidade inclui o lote. Custos
          incompletos não são comparáveis.
        </small>
        <p>
          Horas e equipes são hipóteses editáveis. A simulação de blocos considera o mesmo módulo de vedação em
          todas as opções. Os desenhos não obrigam o uso desse sistema.
        </p>
        {projects.length > 1 && (
          <>
            <h3>Projetos salvos neste navegador</h3>
            <p>
              Compare o cenário ativo de cada projeto. Confira data, fornecedores e escopo antes de interpretar
              uma diferença de valor.
            </p>
            {projects.map((p) => {
              const c = compute(p);
              return (
                <div className="en-row" key={p.id}>
                  <div>
                    <b>{p.name}</b>
                    <p>
                      {p.city} · {label(c.s)}
                      {p.example ? ' · preços de exemplo ativos' : ''}
                    </p>
                    <small>
                      {p.reference} {p.date} · {c.missing} itens pendentes
                    </small>
                  </div>
                  <span>
                    {c.days} dias · {c.peak} pessoas
                  </span>
                  <strong>Parcial com lote · {money(c.amount)}</strong>
                </div>
              );
            })}
          </>
        )}
        <h3>Conferir com a pesquisa de terrenos</h3>
        <p>
          Referências do levantamento de novembro de 2026. Valores pedidos à época. O encaixe geométrico compara
          frente e profundidade sem girar o projeto ou verificar recuos. Não há terreno escolhido.
        </p>
        {context}
        {lots.map((l) => (
          <div key={l.id} className="en-row">
            <div>
              <b>{l.place}</b>
              <small>
                {l.width ? l.width + ' × ' + l.depth + ' m' : 'Medidas a confirmar'} · {money(l.land)}
              </small>
            </div>
            <span>{fit(s, l)}</span>
          </div>
        ))}
        <a href="http://127.0.0.1:8765/#rota" target="_blank" rel="noreferrer">
          Consultar fontes e dados de hospedagem <ArrowUpRight />
        </a>
        <p>
          O anúncio de 8 × 50 m apresenta medidas divergentes no levantamento. Confirme perímetro, endereço e
          disponibilidade de todas as opções antes de comparar investimento.
        </p>
      </>
    );
  if (tab === 'prazo')
    return (
      <>
        <h2>Equipe e cronograma</h2>
        {context}
        <div className="atelier-summary">
          {[
            ['Dias úteis', m.days],
            ['Pico de pessoas', m.peak],
            ['Horas de equipe', fmt(m.total)],
            ['Progresso ponderado', fmt(m.done) + '%'],
          ].map(([k, v]) => (
            <div key={k}>
              <small>{k}</small>
              <b>{v}</b>
            </div>
          ))}
        </div>
        <div className="en-fields">
          <label>
            Início previsto
            <input type="date" value={a.startDate} onChange={(e) => set({ startDate: e.target.value })} />
          </label>
          <label>
            Horas por dia e pessoa
            <Num label="Jornada" value={a.hours} min={1} max={12} change={(hours) => set({ hours })} />
          </label>
        </div>
        <p>
          {m.end ? 'Fim simulado em ' + m.end + '. ' : ''}Etapas em sequência de segunda a sexta, sem descontar
          feriados. As horas e equipes iniciais são exemplos editáveis. Valide com cada prestador.
        </p>
        <details>
          <summary>
            <CircleHelp /> Como funciona o cálculo
          </summary>
          <p>
            Horas-base são horas-pessoa de exemplo para as três primeiras etapas. As demais usam, na ordem, uma
            base de 201,9 m² com circulação, 300 m² de paredes líquidas, 100 m² de cobertura projetada, 145,5 m²
            fechados e seis unidades. O esforço cresce na proporção da medida, arredondado para cima.
          </p>
          <p>
            Dias = horas da etapa ÷ pessoas ÷ jornada, arredondados para cima, mais espera. O pico é o maior
            grupo simultâneo nesta sequência. O avanço pondera o percentual informado pelas horas estimadas.
            Registre cura, licenciamento e entregas em espera. Este ensaio não define prazos técnicos.
          </p>
        </details>
        <div className="atelier-scroll">
          <table>
            <thead>
              <tr>
                {[
                  'Etapa',
                  'Horas-base',
                  'Pessoas',
                  'Espera (dias)',
                  'Esforço',
                  'Dias úteis',
                  'Avanço (%)',
                  'Sequência',
                ].map((k) => (
                  <th key={k}>{k}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {m.jobs.map((r, i) => (
                <tr key={r.id}>
                  <td>
                    <Link className="studio-schedule-link" to={'/engenharia/' + r.id + '/plano'}>
                      <StageArt id={r.id} />
                      {r.title}
                    </Link>
                    <small>{teamRoles[i]}</small>
                  </td>
                  {(['effort', 'team', 'wait'] as const).map((field, k) => (
                    <td key={field}>
                      {
                        <Num
                          value={a.jobs[i][field]}
                          integer
                          min={k === 2 ? 0 : 1}
                          max={k === 1 ? 100 : 10000}
                          label={r.id + ' ' + ['horas-base', 'pessoas', 'espera'][k]}
                          change={(value) =>
                            set({ jobs: a.jobs.map((job, j) => (i === j ? { ...job, [field]: value } : job)) })
                          }
                        />
                      }
                    </td>
                  ))}
                  <td>{r.effort} h</td>
                  <td>
                    {r.from} a {r.to}
                  </td>
                  <td>
                    <Num
                      label={r.id + ' avanço'}
                      value={r.done}
                      max={100}
                      change={(done) =>
                        set({
                          completion: { ...a.completion, [s.id]: { ...a.completion[s.id], [r.id]: done } },
                        })
                      }
                    />
                  </td>
                  <td>
                    <div className="atelier-bar">
                      <div
                        style={{
                          width: ((r.duration + r.wait) * 100) / m.days + '%',
                          left: ((r.from - 1) * 100) / m.days + '%',
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <small>
          O avanço desta simulação fica no navegador e é independente dos registros de execução do painel
          conectado.
        </small>
      </>
    );
  return (
    <>
      <h2>Materiais e preços</h2>
      {context}
      {amount}
      <p>
        Estimativa preliminar · {fmt(s.closed)} m² fechados e {fmt(circulation(s))} m² de circulação
        contabilizada. {m.missing} itens pendentes. Os preços de insumos são compartilhados nas oito
        alternativas deste estudo.
      </p>
      <details>
        <summary>Ajustar consumo e perdas</summary>
        <div className="atelier-fields">
          {(
            [
              ['height', 'Altura de parede (m)', 2, 5],
              ['dividers', 'Divisórias por estúdio (m)', 0, 30],
              ['block', 'Blocos por m²', 1, 500],
              ['loss', 'Margem de perdas (%)', 0, 100],
              ['roofExtra', 'Acréscimo da cobertura (%)', 0, 120],
              ['mortar', 'Adesivo ou argamassa (kg/m²)', 0, 100],
            ] as const
          ).map(([k, t, l, h]) => (
            <label key={k}>
              {t}
              <Num value={a[k]} label={t} min={l} max={h} change={(v) => set({ [k]: v })} />
            </label>
          ))}
        </div>
        <p>
          {fmt(m.edge)} m de paredes no desenho, dividindo cada limite comum uma única vez. Com divisórias, são{' '}
          {fmt(m.totalWall)} m² brutos, menos {fmt(m.openings)} m² de vãos hipotéticos. No modelo de estúdios, o
          desconto considera duas portas, janela principal, janela de banheiro e abertura alta por unidade. Não
          desconta vãos de apoio. No residencial, três portas internas, uma porta de correr, duas janelas e um
          basculante.
        </p>
        <p>
          A taxa inicial de blocos é uma hipótese geométrica. Valide com o projeto e a ficha do fabricante. O
          consumo zero de argamassa indica dado pendente.
        </p>
      </details>
      <details>
        <summary>Preços históricos · Nordeste, setembro de 2024</summary>
        <p>
          Exemplo do catálogo da aplicação. Peça de solo-cimento a R$ 2,45, telha cerâmica a R$ 45/m² e piso
          cerâmico a R$ 55/m². Confira se o produto atende ao sistema proposto. O exemplo preenche somente esses
          três itens quando estão vazios.
        </p>
        <button className="en-btn" onClick={() => set({ example: true })}>
          Testar preços históricos
        </button>
      </details>
      {a.example && (
        <p className="en-inset">
          O estudo usa preços de exemplo de 2024. Substitua pelos valores cotados.{' '}
          <button onClick={() => set({ example: false })}>Retirar exemplos</button>
        </p>
      )}
      <div className="en-fields">
        <label>
          Fonte dos preços
          <input
            value={a.reference}
            onChange={(e) => set({ reference: e.target.value })}
            placeholder="Fornecedor ou orçamento"
          />
        </label>
        <label>
          Data da proposta
          <input type="date" value={a.date} onChange={(e) => set({ date: e.target.value })} />
        </label>
      </div>
      {quotes.length > 0 && (
        <details>
          <summary>Usar cotações do plano de engenharia ({quotes.length})</summary>
          <p>
            Confira produto e unidade. O preço copiado vale para todas as alternativas deste estudo. Frete, data
            e fornecedor devem ser conferidos separadamente.
          </p>
          {quotes.map((r) => (
            <label key={r.id}>
              {r.name} · {money(Number(r.price))} / {r.unit} · {r.supplier}
              <select
                value=""
                onChange={(e) => {
                  if (e.target.value) setPrice(e.target.value, Number(r.price), false);
                }}
              >
                <option value="">Copiar preço para…</option>
                {m.rows
                  .filter(
                    (t) =>
                      !t.fixed &&
                      t.quantity != null &&
                      t.unit ===
                        r.unit
                          .trim()
                          .toLowerCase()
                          .replace(/^unidade(s)?$/, 'un'),
                  )
                  .map((t) => (
                    <option value={t.name} key={t.name}>
                      {t.name}
                    </option>
                  ))}
              </select>
            </label>
          ))}
        </details>
      )}
      <small>
        Quando a quantidade depende de projeto, lance o valor do pacote inteiro como verba específica da
        alternativa. Não repita esse serviço nos complementos ou nas horas.
      </small>
      <div className="atelier-scroll">
        <table>
          <thead>
            <tr>
              {['Item', 'Quantidade', 'Preço (R$)', 'Parcial', 'Base de cálculo'].map((k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {m.items.map((r) => (
              <tr key={r.name}>
                <td>
                  <Link to={'/engenharia/' + r.stage + '/recursos'}>{r.name}</Link>
                </td>
                <td>{r.fixed ? 'Verba' : r.quantity == null ? 'A definir' : fmt(r.quantity) + ' ' + r.unit}</td>
                <td>
                  {m.rows.includes(r) && (r.fixed || r.quantity != null) ? (
                    <Num
                      optional
                      label={'Preço de ' + r.name}
                      value={r.price}
                      change={(p) => setPrice(r.name, p, r.fixed)}
                    />
                  ) : (
                    '—'
                  )}
                </td>
                <td>{m.rows.includes(r) ? money(r.subtotal) : '—'}</td>
                <td>{r.rule}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3>Terreno e despesas da alternativa</h3>
      <p>
        Informe os preços de compra e entrega para o cenário aberto. Para testar outro município com o mesmo
        desenho, salve uma cópia. Exclua a mão de obra já contemplada nos kits e nos serviços.
      </p>
      <div className="atelier-fields">
        <label>
          Local ou anúncio
          <input
            value={offer.place}
            placeholder="Nome e referência"
            onChange={(e) => update('place', e.target.value)}
          />
        </label>
        {(
          [
            ['land', 'Preço do terreno'],
            ['freight', 'Frete e descarga'],
            ['extra', 'Complementos orçados'],
          ] as const
        ).map(([k, t]) => (
          <label key={k}>
            {t} (R$)
            <Num optional label={t} value={offer[k]} change={(v) => update(k, optional(v))} />
          </label>
        ))}
        <label>
          Hora por pessoa, todos os cenários (R$)
          <Num optional label="Custo por hora" value={a.rate} change={(v) => set({ rate: optional(v) })} />
        </label>
        <label>
          Escopo e fonte
          <input value={offer.source ?? ''} onChange={(e) => update('source', e.target.value)} />
        </label>
      </div>
      <div className="en-line en-inset">
        <b>Parcial com terreno · {money(m.amount)}</b>
        <Link to="/casa/comparar">
          Comparar alternativas <ArrowUpRight />
        </Link>
      </div>
      <p>
        Os itens sem levantamento, como fundações, estrutura, redes externas e mobiliário, não entram
        automaticamente. O parcial exige pelo menos um item com preço e o valor do terreno. Não use como
        orçamento fechado.
      </p>
    </>
  );
}
