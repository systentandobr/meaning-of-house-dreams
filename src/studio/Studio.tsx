import { lazy, Suspense, useEffect, useState, useRef, useMemo } from 'react';
import { Link, useParams, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  Leaf,
  Box,
  Map,
  ArrowRight,
  Copy,
  Download,
  BookOpen,
  Columns3,
  Timer,
  PackageSearch,
  Film,
  House,
  Save,
  Plus,
  MessagesSquare,
  X,
} from 'lucide-react';
import { site, sites, base, inn, models, start, circulation, fmt, label } from './model';
import type { Sketch } from './model';
import { folderKey, saveSketch, selectSketch, useSketches } from './store';
import { Drawing } from './Drawing';
import { Workbench } from './Workbench';
import { compare, compute } from './cost';
import { useProject } from '../hooks/useProject';
import { dossier } from '../domain/cbcs/plan';
import { Learn } from './Learn';
import { Facade, HouseLink, ConstructionPath, innUrl, modelUrl } from '../engineering/Illustrations';
import '../engineering/engineering.css';
import './studio.css';

const Diorama = lazy(() => import('./Diorama'));
const tabs = [
  ['maquete', 'Maquete', Box],
  ['planta', 'Planta', Map],
  ['comparar', 'Comparar', Columns3],
  ['recursos', 'Materiais', PackageSearch],
  ['prazo', 'Equipe e prazo', Timer],
  ['aulas', 'Vídeos', Film],
  ['consultar', 'Perguntar', MessagesSquare],
] as const;
const draft = 'casa:previa:v1';
function preview(): Sketch {
  try {
    return { ...start, ...JSON.parse(localStorage.getItem(draft) || 'null') };
  } catch {
    return start;
  }
}
// Opening the reference never selects a scenario or writes to an existing project.
const veranda = { ...start, scenario: 'home', name: 'Casa com varanda' };
const pousada = {
  ...start,
  scenario: inn.id,
  name: 'Pousada Brisa',
  brief:
    'Seis estúdios com banheiro e cozinha, três por andar. Recepção envidraçada na chegada, galeria central, três vagas e área técnica para lavanderia e manutenção. Estudar sombreamento, ventos e privacidade no terreno escolhido.',
};
function ModelStudy({ lodge, close, create }: { lodge: boolean; close: () => void; create: () => void }) {
  const sketch = lodge ? pousada : veranda;
  const layout = useMemo(() => site(sketch), [sketch]);
  const title = lodge ? 'Pousada Brisa' : 'Casa térrea com varanda';
  const views = lodge
    ? ['Ilustração', 'Fachada 3D', 'Conjunto', 'Térreo', 'Superior']
    : ['Ilustração', 'Fachada 3D', 'Planta'];
  const ref = useRef<HTMLDialogElement>(null);
  const [view, show] = useState('Ilustração');
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} className="studio-reference" aria-labelledby="reference-title" onCancel={close}>
      <div className="en-line">
        <div>
          {lodge && <small>Estudo de hospedagem · 12 × 30 m</small>}
          <h2 id="reference-title">{title}</h2>
        </div>
        <button className="en-btn" aria-label="Fechar modelo" onClick={close}>
          <X />
        </button>
      </div>
      <div
        className={lodge ? 'studio-pick inn-views' : 'studio-pick'}
        role="group"
        aria-label={'Vistas · ' + title}
      >
        {views.map((name) => (
          <button key={name} aria-pressed={view === name} onClick={() => show(name)}>
            {name}
          </button>
        ))}
      </div>
      <div className="atelier-figure">
        {view === 'Ilustração' ? (
          <Facade lodge={lodge} />
        ) : ['Planta', 'Térreo', 'Superior'].includes(view) ? (
          <Drawing key={view} s={layout} upper={view === 'Superior'} opening={sketch.opening} />
        ) : (
          <Suspense fallback={<p>Carregando maquete…</p>}>
            <Diorama s={layout} a={sketch} level={-1} facade={view === 'Fachada 3D'} />
          </Suspense>
        )}
      </div>
      <div className="en-line">
        <div>
          {lodge ? (
            <>
              <p>6 quartos · 3 vagas · {fmt(layout.closed)} m² fechados</p>
              <small>Três quartos por andar. Recepção e área técnica de 9 m² cada.</small>
              <small>
                Perspectiva conceitual. As plantas seguem a revisão 02, com abrigo opcional para os carros.
              </small>
            </>
          ) : (
            <>
              <p>Madeira, tijolo aparente e cobogós</p>
              <small>Estudo inspirado na ilustração. As medidas são editáveis.</small>
              <small>
                {sketch.beds} quartos · {fmt(layout.closed)} m² fechados · {fmt(circulation(layout))} m² de
                varanda
              </small>
            </>
          )}
        </div>
        <button className="en-btn primary" onClick={create}>
          <Plus />
          Criar projeto com este modelo
        </button>
      </div>
    </dialog>
  );
}

export default function Studio() {
  const { projects, current } = useSketches();
  const { project } = useProject();
  const nav = useNavigate(),
    { tab = 'maquete' } = useParams();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const innReference = params.get('modelo') === 'pousada';
  const reference = innReference || params.get('modelo') === 'varanda';
  const closeReference = () => {
    const next = new URLSearchParams(params);
    next.delete('modelo');
    setParams(next, { replace: true });
  };
  const [sample, edit] = useState(preview);
  const [err, warn] = useState('');
  const [temp, change] = useState<Sketch>(start);
  const [level, floor] = useState(-1);
  const [facade, face] = useState(true);
  const dialog = useRef<HTMLDialogElement>(null);
  const a = current ?? sample;
  const s = useMemo(
    () => site(a),
    [a.scenario, a.lot, a.depth, a.span, a.length, a.deck, a.beds, a.coveredParking],
  );
  const home = s.id === 'home';
  const lodge = s.id === inn.id;
  const featureInn = lodge || s.id === base.id;
  const handle = (fn: () => void) => {
    try {
      fn();
      warn('');
    } catch {
      warn('O navegador não conseguiu gravar. Confira o espaço disponível antes de continuar.');
    }
  };
  function set(v: Partial<Sketch>) {
    const next = { ...a, ...v };
    if (v.scenario && v.scenario !== a.scenario) floor(-1);
    if (!current) edit(next);
    handle(() => {
      if (current) saveSketch(next);
      else localStorage.setItem(draft, JSON.stringify(next));
    });
  }
  function open(id: string) {
    set({ scenario: id });
    nav('/casa/maquete');
  }
  function prepare(item: Sketch) {
    change({
      ...item,
      id: '',
      name: item.id ? item.name + ' · cópia' : item.name,
      ...(item.id ? { completion: {} } : {}),
    });
    dialog.current?.showModal();
  }
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = a.name + ' · Casa dos Sonhos';
  }, [tab, a.name]);
  function download() {
    handle(() => {
      const key = a.id ? folderKey(a) : 'casa:engenharia:rascunho:v1';
      const folder = JSON.parse(localStorage.getItem(key) || '{}');
      const notebooks = a.id
        ? Object.fromEntries(
            [...models.map((s) => s.id), 'home'].map((scenario) => [
              scenario,
              JSON.parse(localStorage.getItem(folderKey({ ...a, scenario })) || '{}'),
            ]),
          )
        : undefined;
      const file = {
        version: 1,
        notebooks,
        purpose: 'Estudo preliminar. Custos parciais e prazos hipotéticos. Validar antes de contratar.',
        inputs: a,
        scenario: compute(a),
        alternatives: compare(a),
        plan: { ...dossier(null, folder), mode: a.id ? 'local' : 'draft' },
      };
      const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }));
      const el = document.createElement('a');
      el.href = url;
      el.download = 'estudo-' + s.id + '.json';
      el.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  }
  const view = ['planta', 'maquete'].includes(tab);
  const showArt = tab === 'maquete';
  const levelValue = level === 1 && !s.upper.length ? -1 : level;
  return (
    <div className="eng atelier">
      <header className="en-header">
        <div className="en-wrap en-line">
          <Link to="/casa" className="en-brand">
            <Leaf /> Casa dos Sonhos
          </Link>
          <div className="en-tools">
            {project ? <Link to="/">Painel da obra</Link> : <Link to="/onboarding">Cadastro conectado</Link>}
            <Link to="/engenharia">
              <BookOpen />
              Plano de engenharia
            </Link>
            <button className="en-btn" onClick={download}>
              <Download />
              Exportar estudo
            </button>
          </div>
        </div>
      </header>
      <main className="en-wrap">
        <div className={showArt ? 'studio-intro' : undefined}>
          <div className="en-line studio-title">
            <div>
              <small>
                {current ? 'Meu projeto · salvo neste navegador' : 'Estudo editável · sem terreno escolhido'}
              </small>
              <h1>{a.name}</h1>
              <p>
                {a.city || 'Local em estudo'} ·{' '}
                {home
                  ? 'Casa térrea com varanda'
                  : s.n + ' estúdios · ' + (s.upper.length ? 'Dois pavimentos' : 'Térreo')}{' '}
                · {s.width} × {s.depth} m
              </p>
            </div>
            <div className="en-tools">
              {projects.length > 0 && (
                <select
                  aria-label="Meus projetos"
                  value={current?.id ?? ''}
                  onChange={(e) => {
                    const id = e.target.value;
                    handle(() => selectSketch(id));
                    floor(-1);
                  }}
                >
                  <option value="">Estudo livre</option>
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              )}
              {current && (
                <>
                  <button className="en-btn" onClick={() => prepare(a)}>
                    <Copy />
                    Duplicar
                  </button>
                  <button
                    onClick={() => {
                      change(a);
                      dialog.current?.showModal();
                    }}
                  >
                    Editar
                  </button>
                </>
              )}
              <button
                className="en-btn primary"
                onClick={() =>
                  prepare(current ? (lodge ? pousada : { ...start, name: 'Minha casa', scenario: 'home' }) : a)
                }
              >
                {current ? <Plus /> : <Save />}
                {current ? 'Novo projeto' : 'Criar meu projeto'}
              </button>
              {view && (
                <Link to={showArt && featureInn ? modelUrl : innUrl} state={{ from: location.pathname }}>
                  {showArt && featureInn ? 'Ver casa com varanda' : 'Ver pousada de seis quartos'}{' '}
                  <ArrowRight />
                </Link>
              )}
            </div>
          </div>
          {showArt && <HouseLink lodge={featureInn} />}
        </div>
        {err && (
          <p role="alert" className="en-alert">
            {err}
          </p>
        )}
        {a.brief && (
          <details>
            <summary>Objetivos do projeto</summary>
            <p>{a.brief}</p>
          </details>
        )}
        <nav className="atelier-tabs" aria-label="Estudo da casa">
          {tabs.map(([key, title, I]) => (
            <Link key={key} aria-current={key === tab ? 'page' : undefined} to={'/casa/' + key}>
              <I />
              {title}
            </Link>
          ))}
        </nav>
        {a.example && tab !== 'recursos' && (
          <p className="en-inset">
            Exemplo histórico ativo · Catálogo regional de setembro de 2024.{' '}
            <Link to="/casa/recursos">Rever preços</Link>
          </p>
        )}
        {view ? (
          <>
            <div className="atelier-layout">
              <section className="atelier-figure">
                <div className="en-line studio-switch">
                  <small>
                    {tab === 'planta' ? 'Implantação' : 'Maquete 3D'} ·{' '}
                    {home ? 'Residência' : lodge ? 'Pousada' : 'Rev. ' + s.revision}
                  </small>
                  <div>
                    {(home || lodge) && tab === 'maquete' && (
                      <button
                        aria-pressed={levelValue === -1 && facade}
                        onClick={() => {
                          floor(-1);
                          face(true);
                        }}
                      >
                        Fachada
                      </button>
                    )}
                    {(tab === 'planta' ? [0, 1] : [-1, 0, 1])
                      .filter((n) => n !== 1 || s.upper.length)
                      .map((n) => (
                        <button
                          key={n}
                          aria-pressed={
                            (tab === 'planta' ? Math.max(0, levelValue) : levelValue) === n &&
                            !((home || lodge) && n === -1 && facade)
                          }
                          onClick={() => {
                            floor(n);
                            if (n === -1) face(false);
                          }}
                        >
                          {['Conjunto', 'Térreo', 'Superior'][n + 1]}
                        </button>
                      ))}
                  </div>
                </div>
                {tab === 'planta' ? (
                  <Drawing s={s} upper={levelValue === 1} opening={a.opening} />
                ) : (
                  <Suspense fallback={<Drawing s={s} upper={false} opening={a.opening} />}>
                    <Diorama
                      a={a}
                      s={s}
                      level={levelValue}
                      facade={(home || lodge) && facade && levelValue === -1}
                    />
                  </Suspense>
                )}
                <div className="en-line studio-caption">
                  <small>
                    {tab === 'maquete'
                      ? 'Arraste para girar · Use + e − para aproximar'
                      : 'Medidas em metros · Frente à esquerda'}
                  </small>
                  <Link to={tab === 'planta' ? '/casa/maquete' : '/casa/planta'}>
                    {tab === 'planta' ? 'Ver em 3D' : 'Abrir planta'} <ArrowRight />
                  </Link>
                </div>
              </section>
              <aside className="studio-controls">
                <h2>Seu desenho</h2>
                <label>
                  Modelo de partida
                  <select
                    aria-label="Modelo de partida"
                    value={s.id}
                    onChange={(e) => set({ scenario: e.target.value })}
                  >
                    <option value="home">Casa térrea com varanda</option>
                    {models.map((t) => (
                      <option key={t.id} value={t.id}>
                        {label(t)}
                      </option>
                    ))}
                  </select>
                </label>
                {home ? (
                  <>
                    <label>
                      Quartos
                      <select
                        aria-label="Quartos"
                        value={a.beds}
                        onChange={(e) => set({ beds: +e.target.value })}
                      >
                        <option value="1">1 quarto e ateliê</option>
                        <option value="2">2 quartos</option>
                      </select>
                    </label>
                    {(
                      [
                        ['lot', 'Frente do lote', 12, 24],
                        ['depth', 'Fundo do lote', 18, 36],
                        ['span', 'Largura da casa', 8, Math.min(11, a.lot - 1)],
                        ['length', 'Profundidade', 7, 11],
                        ['deck', 'Varanda', 1.5, 3.5],
                      ] as const
                    ).map(([k, t, min, max]) => (
                      <label key={k}>
                        {t} · {fmt(a[k])} m
                        <input
                          type="range"
                          min={min}
                          max={max}
                          step=".5"
                          value={a[k]}
                          onChange={(e) => set({ [k]: +e.target.value })}
                        />
                      </label>
                    ))}
                  </>
                ) : lodge ? (
                  <div className="inn-program">
                    <h3>Seis quartos em dois pisos</h3>
                    <small>Térreo · A01 a A03 e recepção de 9 m²</small>
                    <small>Fundos · Área técnica de 9 m² para lavanderia e manutenção</small>
                    <small>Superior · A04 a A06</small>
                    <label>
                      <input
                        type="checkbox"
                        checked={!!s.carport}
                        onChange={(e) => set({ coveredParking: e.target.checked })}
                      />
                      Cobrir as três vagas
                    </label>
                    <small>
                      {s.carport
                        ? '37,5 m² de abrigo antes do acréscimo. Cotação separada em Materiais.'
                        : 'Vagas descobertas de 2,50 × 5 m.'}
                    </small>
                    <small>Validar manobra, circulação e equipamentos com a equipe técnica.</small>
                  </div>
                ) : (
                  <>
                    <div className="studio-pick">
                      {[6, 7].map((n) => {
                        const alt = sites.find(
                          (u) => u.n === n && u.width === s.width && u.revision === s.revision,
                        );
                        return (
                          <button
                            key={n}
                            aria-pressed={s.n === n}
                            disabled={!alt}
                            onClick={() => alt && set({ scenario: alt.id })}
                          >
                            {n} estúdios
                          </button>
                        );
                      })}
                    </div>
                    <small>
                      {s.revision === '00'
                        ? 'Estudo térreo original com seis unidades.'
                        : s.revision === '02'
                          ? 'Solo-cimento aparente · revisão de 18/11/2026.'
                          : 'Implantação original de 17/11/2026.'}
                    </small>
                  </>
                )}
                <label>
                  Janela principal · {fmt(a.opening)} m
                  <input
                    type="range"
                    value={a.opening}
                    min="1"
                    max="2.2"
                    step=".1"
                    onChange={(e) => set({ opening: +e.target.value })}
                  />
                </label>
                <label>
                  Fachada ilustrativa
                  <select value={a.paint} onChange={(e) => set({ paint: +e.target.value })}>
                    <option value="0">Terra aparente</option>
                    <option value="1">Areia clara</option>
                    <option value="2">Verde sálvia</option>
                  </select>
                </label>
                <div className="studio-metrics">
                  {[
                    ['Lote', s.width * s.depth],
                    ['Área fechada', s.closed],
                    [home ? 'Varanda' : 'Circulação¹', circulation(s)],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <small>{k}</small>
                      <b>{v ? fmt(Number(v)) + ' m²' : 'Externa'}</b>
                    </div>
                  ))}
                </div>
                <Link className="en-btn primary" to="/casa/comparar">
                  Comparar terrenos <ArrowRight />
                </Link>
              </aside>
            </div>
            <div className="studio-links">
              <Link to="/casa/recursos">
                <PackageSearch />
                <div>
                  Materiais e perdas<small>Quantidades e preços unitários</small>
                </div>
              </Link>
              <Link to="/casa/prazo">
                <Timer />
                <div>
                  Simular a equipe<small>Horas, duração e avanço da obra</small>
                </div>
              </Link>
              <Link to="/casa/aulas">
                <Film />
                <div>
                  Aprender com o CBCS<small>Vídeos, fichas e decisões</small>
                </div>
              </Link>
            </div>
            <p>
              {!home &&
                '¹ Circulação contabiliza galerias, patamar e projeção da escada uma vez. Caminhos descobertos ficam fora da conta. '}
              A maquete interpreta os volumes do estudo. Fachada, mobiliário, escada e aberturas são
              ilustrativos. Verifique recuos, acessibilidade, estrutura, insolação e ventilação no endereço
              escolhido.
            </p>
            {showArt && <ConstructionPath />}
          </>
        ) : (
          <section className="en-box studio-content">
            {tab === 'aulas' || tab === 'consultar' ? (
              <Learn key={tab + a.id} a={a} chat={tab === 'consultar'} />
            ) : (
              <Workbench key={tab + s.id + a.id} a={a} set={set} tab={tab} open={open} />
            )}
          </section>
        )}
        <footer className="en-line">
          <p>
            Estudo preliminar salvo neste navegador. As notas e cotações do plano ficam separadas por projeto e
            configuração. Exporte para guardar uma cópia.
          </p>
          <a href="http://127.0.0.1:8765/#modelos" target="_blank" rel="noreferrer">
            <House />
            Pranchas e modelos originais <ArrowRight />
          </a>
        </footer>
      </main>
      {reference && (
        <ModelStudy
          key={innReference ? 'pousada' : 'varanda'}
          lodge={innReference}
          close={() => (location.state?.from ? nav(-1) : closeReference())}
          create={() => {
            closeReference();
            face(true);
            prepare(innReference ? pousada : veranda);
          }}
        />
      )}
      <dialog ref={dialog} className="studio-dialog">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!temp.name.trim()) return;
            handle(() => {
              saveSketch({ ...temp, name: temp.name.trim() });
              dialog.current?.close();
              floor(-1);
              nav('/casa');
            });
          }}
        >
          <h2>{temp.id ? 'Editar projeto' : 'Criar meu projeto'}</h2>
          <label>
            Nome do projeto
            <input
              required
              maxLength={90}
              value={temp.name}
              onChange={(e) => change({ ...temp, name: e.target.value })}
            />
          </label>
          <label>
            Local em estudo
            <input
              maxLength={120}
              placeholder="Município, praia ou a definir"
              value={temp.city}
              onChange={(e) => change({ ...temp, city: e.target.value })}
            />
          </label>
          <label>
            Configuração
            <select value={temp.scenario} onChange={(e) => change({ ...temp, scenario: e.target.value })}>
              <option value="home">Casa térrea com varanda</option>
              {models.map((t) => (
                <option key={t.id} value={t.id}>
                  {label(t)}
                </option>
              ))}
            </select>
          </label>
          <label>
            O que você quer construir?
            <textarea
              maxLength={2400}
              rows={3}
              placeholder="Sombra, ventilação, materiais e prioridades"
              value={temp.brief}
              onChange={(e) => change({ ...temp, brief: e.target.value })}
            />
          </label>
          <small>
            O projeto fica neste dispositivo. As cotações e anotações de engenharia têm uma pasta própria por
            projeto. Uma cópia leva os parâmetros da simulação, sem as anotações e o avanço.
          </small>
          {err && <p role="alert">{err}</p>}
          <div className="en-line">
            <button type="button" onClick={() => dialog.current?.close()}>
              Cancelar
            </button>
            <button className="en-btn primary" disabled={!temp.name.trim()}>
              Salvar projeto
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
