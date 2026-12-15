import { Link } from 'react-router-dom';
import { ArrowRight, CalendarDays, CheckCircle2, CircleAlert } from 'lucide-react';
import { stageData, progress } from '../domain/cbcs/plan';
import type { Step, Log } from '../domain/cbcs/plan';
import type { Project } from '../domain/project';
import { PlanViewer } from '../components/PlanViewer';
import { brl, count } from './format';

type Props = { step: Step; project: Project | null; log: Log; save: (patch: Partial<Log>) => void };

function Study({ step, project }: { step: Step; project: Project }) {
  const { groups, schedule, phases, quantities, findings } = stageData(project, step);
  const s = project.studies;
  return (
    <>
      <section className="en-box">
        <div className="en-line">
          <h2>Dados do projeto</h2>
          <Link to="/#visao-geral">
            Abrir painel <ArrowRight />
          </Link>
        </div>
        {!s && <p>Estudos indisponíveis para este projeto. Revise os dados no painel.</p>}
        {step.id === 'E01' && s?.site && (
          <>
            <div className="en-grid">
              {[
                ['Área do lote', count(s.site.lot_area_m2) + ' m²'],
                ['Área edificável', count(s.site.buildable_area_m2) + ' m²'],
                ['Orçamento declarado', project.declared_budget ? brl(project.declared_budget) : 'A definir'],
                ['Estimativa da obra', brl(s.budget?.total)],
              ].map(([label, value]) => (
                <div key={label}>
                  <small>{label}</small>
                  <b>{value}</b>
                </div>
              ))}
            </div>
            <Link to="/#lote">
              Editar terreno e implantação <ArrowRight />
            </Link>
          </>
        )}
        {step.id === 'E02' && (
          <>
            <p>
              {project.stories} pavimento(s) · {project.room_schedule?.rooms?.length || 0} ambientes
            </p>
            <Link to="/#planta">
              Revisar ambientes <ArrowRight />
            </Link>
            <PlanViewer project={project} />
          </>
        )}
        {step.id === 'E03' && (
          <>
            <p>
              Lote de {count(project.lot_width)} × {count(project.lot_depth)} m. Registre acessos, capacidade de
              armazenamento e dependências do canteiro.
            </p>
            <Link to="/#lote">
              Examinar implantação <ArrowRight />
            </Link>
          </>
        )}
        {step.id === 'E04' && s?.foundation && (
          <p>
            Hipótese paramétrica do sistema para a fundação ·{' '}
            {s.foundation.recommended_type?.replaceAll('_', ' ')}. Confirme solo, cargas e solução com o
            responsável técnico.
          </p>
        )}
        {step.id === 'E07' && (
          <Link to="/#orcamento">
            Conferir custos por ambiente <ArrowRight />
          </Link>
        )}
        {step.id === 'E08' && s?.quality && (
          <>
            <h3>Verificações do modelo</h3>
            {s.quality.checks.map((c) => (
              <div className="en-row" key={c.id}>
                <div>
                  <b>{c.label}</b>
                  <p>{c.detail}</p>
                </div>
                <span>{c.passed ? 'Atende ao modelo' : 'Revisar'}</span>
              </div>
            ))}
            <p>Registre as vistorias reais e o aceite em documentos próprios.</p>
          </>
        )}
        {quantities.length > 0 && <h3>Quantitativos preliminares</h3>}
        {quantities.map((q) => (
          <div className="en-row" key={q.item}>
            <div>
              <strong>{q.item}</strong>
              <p>{q.basis}</p>
            </div>
            <b>
              {count(q.quantity)} {q.unit}
            </b>
          </div>
        ))}
        {groups.map((g) => (
          <div key={g.id} className="en-row">
            <span>{g.label}</span>
            <b>{brl(g.subtotal)}</b>
          </div>
        ))}
        {!groups.length && (
          <p>Sem pacote próprio de custos no modelo. Levante os itens desta etapa em Recursos.</p>
        )}
        {findings.map((msg, i) => (
          <p className="en-alert" key={i}>
            <CircleAlert />
            {msg}
          </p>
        ))}
      </section>
      <section className="en-box">
        <div className="en-line">
          <h2>Cronograma da obra</h2>
          <Link to="/#cronograma">
            Gerenciar tarefas <ArrowRight />
          </Link>
        </div>
        {schedule.length === 0 && (
          <p>Etapa de planejamento sem fase independente no cronograma. Combine o prazo com a equipe.</p>
        )}
        {schedule.map((ph) => (
          <div key={ph.phase_id} className="en-inset">
            <strong>
              <CalendarDays /> {ph.name}
            </strong>
            <p>
              Início no mês {count(ph.start_month)} · duração de {count(ph.duration_months)} meses
            </p>
            <small>{ph.driver}</small>
          </div>
        ))}
        {phases.map((ph) => (
          <details key={ph.id}>
            <summary>
              {ph.tasks.filter((t) => t.completed).length} de {ph.tasks.length} tarefas registradas · {ph.name}
            </summary>
            {ph.tasks.map((t) => (
              <p key={t.id}>
                {t.completed ? 'Concluída' : 'Pendente'} · {t.name}
              </p>
            ))}
          </details>
        ))}
      </section>
    </>
  );
}

export function ProjectStage({ step, project, log, save }: Props) {
  return (
    <>
      <section className="en-box">
        <div className="en-line">
          <h2>Entregas a conferir</h2>
          <span>
            <CheckCircle2 /> {progress(step, log)} de {step.outputs.length}
          </span>
        </div>
        <p>Equipe sugerida · {step.team}</p>
        {step.outputs.map((item) => (
          <label key={item} className="en-check">
            <input
              type="checkbox"
              disabled={!project}
              checked={log.outputs.includes(item)}
              onChange={(e) =>
                save({
                  outputs: e.target.checked ? [...log.outputs, item] : log.outputs.filter((o) => o !== item),
                })
              }
            />
            {item}
          </label>
        ))}
        <small>A revisão destas entregas não altera o avanço físico do cronograma.</small>
        <div className="en-fields">
          <label>
            Responsável
            <input
              placeholder="Pessoa ou equipe"
              maxLength={120}
              disabled={!project}
              value={log.owner}
              onChange={(e) => save({ owner: e.target.value })}
            />
          </label>
          <label>
            Prazo da revisão
            <input
              type="date"
              disabled={!project}
              value={log.deadline}
              onChange={(e) => save({ deadline: e.target.value })}
            />
          </label>
        </div>
        <label>
          Decisões e pendências
          <textarea
            rows={3}
            maxLength={6000}
            disabled={!project}
            value={log.note}
            onChange={(e) => save({ note: e.target.value })}
            placeholder="Registre hipóteses, documentos, responsáveis e o que ainda precisa de validação."
          />
        </label>
      </section>
      {project && <Study step={step} project={project} />}
      <section className="en-box task">
        <small>Exercício CBCS</small>
        <h2>{step.question}</h2>
        <p>{step.exercise}</p>
        <Link to={'/engenharia/' + step.id + '/acervo'}>
          Consultar as {step.cards.length} fichas desta etapa <ArrowRight />
        </Link>
      </section>
    </>
  );
}
