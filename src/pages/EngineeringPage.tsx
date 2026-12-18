import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  House as Home,
  Layers,
  Leaf,
  MapPinned,
  PackageSearch,
  Paintbrush,
  PencilRuler,
  HardHat,
  Fence,
  Warehouse,
  Box,
  Files,
} from 'lucide-react';
import {
  draftStages,
  dossier,
  stages,
  emptyLog,
  progress,
  localGuide,
  sourceInfo,
  quoteTotal,
} from '../domain/cbcs/plan';
import type { Folder, Log } from '../domain/cbcs/plan';
import type { Project } from '../domain/project';
import { useProject } from '../hooks/useProject';
import { useCatalog } from '../hooks/useCatalog';
import { useAppStore } from '../store/appStore';
import { HouseLink, StageArt } from '../engineering/Illustrations';
import { Library } from '../engineering/Library';
import { ProjectStage } from '../engineering/ProjectStage';
import { Resources } from '../engineering/Resources';
import { brl, count } from '../engineering/format';
import '../engineering/engineering.css';
import { useSketches, folderKey } from '../studio/store';
import { label, site, type Sketch } from '../studio/model';
import { compute } from '../studio/cost';

const icons = [MapPinned, PencilRuler, HardHat, Layers, Fence, Warehouse, Paintbrush, Home];
const tabs = [
  ['plano', 'Plano da etapa', ClipboardList],
  ['recursos', 'Recursos', PackageSearch],
  ['acervo', 'Acervo CBCS', BookOpen],
] as const;
const path = (id: string, tab = 'plano') => '/engenharia/' + id + '/' + tab;
const base = '/engenharia';
const draftKey = 'casa:engenharia:rascunho:v1';
function readFolder(key: string): Folder {
  return JSON.parse(localStorage.getItem(key) || '{}') ?? {};
}
function download(project: Project | null, folder: Folder, design?: Sketch) {
  const url = URL.createObjectURL(
    new Blob(
      [
        JSON.stringify(
          {
            ...dossier(project, folder),
            ...(design ? { mode: 'local', design, calculation: compute(design) } : {}),
          },
          null,
          2,
        ),
      ],
      { type: 'application/json' },
    ),
  );
  const a = document.createElement('a');
  a.href = url;
  a.download = 'engenharia-' + (design?.id ?? project?.id ?? 'rascunho') + '.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function Overview({ project, folder }: { project: Project | null; folder: Folder }) {
  const done = stages.filter((s) => progress(s, folder[s.id]) === s.outputs.length).length;
  const next = stages.find((s) => progress(s, folder[s.id]) < s.outputs.length) ?? stages[0];
  const studies = project?.studies;
  const items = stages.flatMap((s) => (folder[s.id]?.resources ?? []).map((item) => ({ item, step: s })));
  const selected = studies?.budget?.groups?.filter((g) => !stages.some((s) => s.groups.includes(g.id))) ?? [];
  return (
    <>
      <section className="en-hero">
        <div className="en-copy">
          <small>Casa dos Sonhos · CBCS</small>
          <h1>Plano de engenharia</h1>
          <p>Do terreno à entrega, reúna projetos, materiais, equipes e referências para cada etapa da obra.</p>
          <Link className="en-btn primary" to={path(next.id)}>
            {done === stages.length
              ? 'Revisar plano'
              : Object.keys(folder).length
                ? 'Continuar planejamento'
                : 'Explorar etapas'}
            <ArrowRight />
          </Link>
        </div>
        <HouseLink />
      </section>
      {project && (
        <section className="en-stats">
          <div>
            <small>Área de piso</small>
            <strong>{count(studies?.site?.floor_area_m2 ?? project.floor_area_m2)} m²</strong>
          </div>
          <div>
            <small>Estimativa da obra</small>
            <strong>{brl(studies?.budget?.total)}</strong>
          </div>
          <div>
            <small>Prazo estimado</small>
            <strong>{studies?.schedule ? count(studies.schedule.total_months) + ' meses' : 'A definir'}</strong>
          </div>
          <div>
            <small>Recursos levantados</small>
            <strong>
              {items.length} <span>· {items.filter((x) => quoteTotal(x.item) == null).length} a cotar</span>
            </strong>
          </div>
        </section>
      )}
      <div className="en-line en-heading">
        <h2>Etapas da construção</h2>
        <span>
          {done} de 8 revisadas <progress max={8} value={done} />
        </span>
      </div>
      <section className="en-cards">
        {stages.map((s, i) => {
          const Icon = icons[i];
          const reviewed = progress(s, folder[s.id]);
          return (
            <Link className="en-card" key={s.id} to={path(s.id)}>
              <div className="en-line">
                <Icon />
                <small>{reviewed === s.outputs.length ? <CheckCircle2 /> : 'Etapa ' + s.id.slice(1)}</small>
              </div>
              <StageArt id={s.id} />
              <h3>{s.title}</h3>
              <p>{s.question}</p>
              <div className="en-line">
                <span>
                  {project || folder[s.id]
                    ? reviewed + ' de ' + s.outputs.length + ' entregas'
                    : s.techniques.length + (s.techniques.length === 1 ? ' técnica' : ' técnicas')}{' '}
                  · {s.cards.length} fichas
                </span>
                <ArrowRight />
              </div>
            </Link>
          );
        })}
      </section>
      <section className="en-box" id="levantamento">
        <div className="en-line">
          <h2>Mapa de recursos</h2>
          <Link to={path(next.id, 'recursos')}>
            Levantar recursos <ArrowRight />
          </Link>
        </div>
        <p>
          Controle os itens a cotar e as propostas recebidas. Os valores abaixo não modificam o orçamento do
          sistema.
        </p>
        {!items.length && (
          <div className="en-inset">
            Abra Recursos em uma etapa para registrar materiais, equipamentos, mão de obra ou serviços.
          </div>
        )}
        {items.map(({ item, step }) => (
          <div className="en-row" key={item.id}>
            <div>
              <Link to={path(step.id, 'recursos')}>
                {step.id} · {item.name}
              </Link>
              <p>
                {item.quantity ? count(Number(item.quantity)) : '?'} {item.unit} ·{' '}
                {item.supplier || 'Sem fornecedor'}
              </p>
            </div>
            <strong>{brl(quoteTotal(item))}</strong>
          </div>
        ))}
        {selected.map((g) => (
          <details key={g.id}>
            <summary>
              {g.label} · {brl(g.subtotal)}
            </summary>
            <p>Grupo do sistema. Confira se as seleções já aparecem em outras composições.</p>
            {g.items.map((r, i) => (
              <div className="en-line" key={i}>
                <span>
                  {r.description} · {count(r.quantity)} {r.unit}
                </span>
                <b>{brl(r.total)}</b>
              </div>
            ))}
          </details>
        ))}
      </section>
    </>
  );
}

function Workspace({
  project,
  work,
  design,
  local,
  toggle,
}: {
  project: Project | null;
  work: Project | null;
  design?: Sketch;
  local?: Sketch;
  toggle: () => void;
}) {
  const { stage, tab } = useParams();
  const { hash, pathname } = useLocation();
  const go = useNavigate();
  const { catalog, error: catalogError } = useCatalog();
  const isDraft = useAppStore((s) => s.isSimulation);
  const key = design ? folderKey(design) : project?.id ? 'casa:engenharia:v1:' + project.id : draftKey;
  const [issue, setIssue] = useState('');
  const [folder, setFolder] = useState<Folder>(() => {
    try {
      return readFolder(key);
    } catch {
      return {};
    }
  });
  const [draft, setDraft] = useState<Folder>(() => {
    try {
      return project || design ? readFolder(draftKey) : {};
    } catch {
      return {};
    }
  });
  const available = draftStages(draft, folder);
  const step = stages.find((s) => s.id === stage);
  const section = tabs.find((t) => t[0] === tab)?.[0] ?? 'plano';
  const idx = step ? stages.indexOf(step) : -1;
  const log = (step && folder[step.id]) || emptyLog();
  const incoming = hash.slice(1);
  const ref = sourceInfo(incoming);
  const [chosen, setChosen] = useState('');
  const target = stages.find((s) => s.id === chosen)?.id ?? step?.id ?? ref?.stage ?? 'E01';
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = (step?.title ?? 'Plano de engenharia') + ' · Casa dos Sonhos';
    return () => {
      document.title = 'Casa dos Sonhos';
    };
  }, [pathname, step]);
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key === key || event.key === draftKey) {
        try {
          const update = event.key === key ? setFolder : setDraft;
          update(JSON.parse(event.newValue || '{}') ?? {});
        } catch {
          setIssue('Recarregue a página para verificar os dados deste navegador.');
        }
      }
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [key]);
  function save(patch: Partial<Log>, id = step?.id) {
    if (!key || !id) return;
    const updated = { ...folder, [id]: { ...(folder[id] ?? emptyLog()), ...patch } };
    setFolder(updated);
    try {
      localStorage.setItem(key, JSON.stringify(updated));
      setIssue('');
    } catch {
      setIssue('O navegador não salvou as alterações. Exporte o dossiê antes de sair.');
    }
  }
  function copyDraft() {
    if (!project && !design) return;
    try {
      const current = { ...folder, ...readFolder(key) };
      const updated = { ...current, ...draftStages(readFolder(draftKey), current) };
      localStorage.setItem(key, JSON.stringify(updated));
      setFolder(updated);
      setIssue('');
    } catch {
      setIssue('Não foi possível copiar o rascunho. Exporte o dossiê antes de sair.');
    }
  }
  function attach() {
    if (!ref) return;
    const sources = folder[target]?.sources ?? [];
    save({ sources: [...new Set([...sources, incoming])] }, target);
    go(path(target, 'acervo'), { replace: true });
  }
  return (
    <div className="eng">
      <header className="en-header">
        <div className="en-wrap en-line">
          <Link className="en-brand" to="/">
            <Leaf />
            Casa dos Sonhos
          </Link>
          <div className="en-tools">
            <Link to="/casa">
              <Box />
              Maquete e planta
            </Link>
            <Link to="/casa/aulas">Vídeos</Link>
            <Link to="/">
              <ArrowLeft />
              {work ? 'Painel' : 'Início'}
            </Link>
            <button className="en-btn" onClick={() => download(project, folder, design)}>
              <Download />
              Exportar dossiê
            </button>
          </div>
        </div>
      </header>
      <main className="en-wrap">
        {design ? (
          <div className="en-project">
            <span>
              <Box />
              {design.name} · {label(site(design))}
            </span>
            <div className="en-tools">
              <Link to="/casa/recursos">Materiais</Link>
              <Link to="/casa/prazo">Equipe e prazo</Link>
            </div>
          </div>
        ) : project ? (
          <div className="en-project">
            <span>
              <Box />
              {project.name} ·{' '}
              {[project.city, project.state_code].filter(Boolean).join(' / ') || project.region}
            </span>
            <span>
              {isDraft ? 'Exibindo projeto salvo, sem simulação' : 'Revisões e cotações salvas neste navegador'}
            </span>
          </div>
        ) : (
          <div className="en-project">
            <span>Modo de estudo · Rascunho salvo apenas neste navegador</span>
            {work || local ? (
              <button className="en-btn" onClick={toggle}>
                Voltar à obra <ArrowRight />
              </button>
            ) : catalogError ? (
              <div className="en-tools">
                <Link className="en-btn primary" to="/casa">
                  Criar minha casa
                </Link>
                <button onClick={() => window.location.reload()}>Reconectar à obra</button>
              </div>
            ) : (
              <Link to="/casa">
                Criar projeto <ArrowRight />
              </Link>
            )}
          </div>
        )}
        {!design && !project && catalogError && (
          <p className="en-inset" role="status">
            Sem conexão com o catálogo. Você pode revisar etapas, registrar cotações e vincular fontes no
            rascunho. Os dados da obra ficam separados.
          </p>
        )}
        {(project || design) && Object.keys(draft).length > 0 && (
          <section className="en-inset en-line">
            <button onClick={toggle}>
              Ver rascunho local <ArrowRight />
            </button>
            {Object.keys(available).length > 0 && (
              <button className="en-btn" onClick={copyDraft}>
                Copiar para etapas vazias ({Object.keys(available).join(', ')})
              </button>
            )}
          </section>
        )}
        {issue && (
          <p role="alert" className="en-alert">
            {issue}
          </p>
        )}
        {ref && (
          <div className="en-box task">
            <small>Recebido do guia local</small>
            <h3>{ref.name}</h3>
            <div className="en-tools">
              <a target="_blank" rel="noreferrer" href={ref.url}>
                Ver fonte
                <ExternalLink />
              </a>
              <select value={target} aria-label="Etapa de destino" onChange={(e) => setChosen(e.target.value)}>
                {stages.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} · {s.title}
                  </option>
                ))}
              </select>
              <button className="en-btn primary" onClick={attach}>
                Vincular à etapa
              </button>
              <Link to={pathname}>Dispensar</Link>
            </div>
          </div>
        )}
        {hash && !ref && (
          <p className="en-alert">
            Referência ausente do catálogo público. Confira o endereço enviado pelo guia.
          </p>
        )}
        {!step ? (
          <Overview project={project} folder={folder} />
        ) : (
          <div className="en-layout">
            <aside className="en-steps">
              <Link to={base}>
                <ArrowLeft />
                Todas as etapas
              </Link>
              <nav aria-label="Etapas da construção">
                {stages.map((s) => (
                  <Link key={s.id} to={path(s.id, section)} aria-current={s === step ? 'step' : undefined}>
                    <span>
                      {progress(s, folder[s.id]) === s.outputs.length ? <CheckCircle2 /> : s.id.slice(1)}
                    </span>
                    {s.title}
                  </Link>
                ))}
              </nav>
              <select
                aria-label="Mudar etapa"
                value={step.id}
                onChange={(e) => go(path(e.target.value, section))}
              >
                {stages.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id.slice(1)} · {s.title}
                  </option>
                ))}
              </select>
            </aside>
            <div className="en-content">
              <div className="cbcs-chapter">
                <div>
                  <small>Etapa {step.id.slice(1)} de 08</small>
                  <h1>{step.title}</h1>
                </div>
                <StageArt key={step.id} id={step.id} />
              </div>
              <nav className="en-tabs" aria-label="Conteúdo da etapa">
                {tabs.map(([id, label, Icon]) => (
                  <Link key={id} to={path(step.id, id)} aria-current={section === id ? 'page' : undefined}>
                    <Icon />
                    {label}
                  </Link>
                ))}
              </nav>
              {section === 'acervo' ? (
                <Library key={step.id} step={step} log={log} save={save} />
              ) : section === 'recursos' ? (
                <Resources
                  key={step.id}
                  project={project}
                  step={step}
                  log={log}
                  catalog={catalog}
                  save={save}
                />
              ) : (
                <ProjectStage step={step} project={project} log={log} save={save} />
              )}
              <div className="en-line">
                <Link to={idx > 0 ? path(stages[idx - 1].id, section) : base}>
                  <ArrowLeft />
                  {idx > 0 ? 'Anterior' : 'Visão geral'}
                </Link>
                <Link to={idx < 7 ? path(stages[idx + 1].id, section) : base}>
                  {idx < 7 ? 'Próxima etapa' : 'Revisar plano'}
                  <ArrowRight />
                </Link>
              </div>
            </div>
          </div>
        )}
        <footer className="en-line">
          <p>
            Planejamento preliminar. Valide projetos, quantitativos e custos com os profissionais responsáveis.
            A trilha CBCS organiza o estudo e segue uma ordem própria, independente do cronograma.
          </p>
          <a href={localGuide} target="_blank" rel="noreferrer">
            <Files />
            Guia local
            <ExternalLink />
          </a>
        </footer>
      </main>
    </div>
  );
}
export default function EngineeringPage() {
  const { project } = useProject();
  const [draft, setDraft] = useState(false);
  const { current } = useSketches();
  const design = draft ? undefined : current;
  const active = draft || design ? null : project;
  return (
    <Workspace
      key={design ? folderKey(design) : (active?.id ?? 'study')}
      project={active}
      work={project}
      design={design}
      local={current}
      toggle={() => setDraft(!draft)}
    />
  );
}
