import { useState, useRef, useEffect } from 'react';
import { Plus, Pencil, X, Search, Truck, ExternalLink } from 'lucide-react';
import fallback from '../domain/cbcs/materials.json';
import type { Catalog, Material } from '../domain/material';
import type { Project } from '../domain/project';
import type { Supplier } from '../domain/supplier';
import { supplierService } from '../services/supplierService';
import { HttpError } from '../services/api/httpClient';
import { contains, quoteTotal, research, stageData } from '../domain/cbcs/plan';
import type { Log, Resource, Step } from '../domain/cbcs/plan';

import { brl, count } from './format';

type Props = {
  step: Step;
  project: Project | null;
  log: Log;
  catalog: Catalog | null;
  save: (patch: Partial<Log>) => void;
};
const initial: Resource = {
  id: '',
  kind: 'Material',
  name: '',
  quantity: '',
  unit: '',
  price: '',
  freight: '',
  supplier: '',
  date: '',
  note: '',
};

function ResourceForm({
  item,
  onSave,
  onRemove,
  close,
}: {
  item: Resource;
  onSave: (item: Resource) => void;
  onRemove: () => void;
  close: () => void;
}) {
  const [form, set] = useState(item);
  const [remove, ask] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  const field = (key: keyof Resource, label: string, type = 'text', required = false) => (
    <label>
      {label}
      <input
        type={type}
        value={form[key] ?? ''}
        required={required}
        min={type === 'number' ? (key === 'quantity' ? '0.001' : '0') : undefined}
        step={key === 'quantity' ? '0.001' : type === 'number' ? '0.01' : undefined}
        maxLength={160}
        onChange={(e) => set({ ...form, [key]: e.target.value })}
      />
    </label>
  );
  return (
    <dialog className="en-dialog" ref={ref} onCancel={close} aria-label="Recurso da etapa">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (form.name.trim() && form.unit.trim())
            onSave({
              ...form,
              name: form.name.trim(),
              unit: form.unit.trim(),
              id: form.id || crypto.randomUUID(),
            });
        }}
      >
        <div className="en-line">
          <h2>{item.id ? 'Editar recurso' : 'Novo recurso'}</h2>
          <button type="button" aria-label="Fechar" onClick={close}>
            <X />
          </button>
        </div>
        <p>Registre uma necessidade agora e complete o preço ao receber a proposta.</p>
        <div className="en-fields">
          {field('name', 'Recurso', 'text', true)}
          <label>
            Tipo
            <select value={form.kind} onChange={(e) => set({ ...form, kind: e.target.value })}>
              {['Material', 'Serviço', 'Mão de obra', 'Equipamento', 'Documento', 'Outro'].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          {field('quantity', 'Quantidade', 'number')}
          {field('unit', 'Unidade', 'text', true)}
          {field('price', 'Preço unitário (R$)', 'number')}
          {field('freight', 'Frete total (R$)', 'number')}
          {field('supplier', 'Fornecedor ou equipe')}
          {field('date', 'Data da proposta', 'date')}
        </div>
        <label>
          Escopo e fonte
          <textarea
            rows={2}
            maxLength={1500}
            value={form.note}
            onChange={(e) => set({ ...form, note: e.target.value })}
          />
        </label>
        <div className="en-line">
          <strong>{brl(quoteTotal(form))}</strong>
          <span>Frete vazio fica fora do cálculo.</span>
        </div>
        <div className="en-line">
          <button className="en-btn primary" disabled={!form.name.trim() || !form.unit.trim()}>
            Salvar recurso
          </button>
          {form.id && (
            <button type="button" onClick={() => (remove ? onRemove() : ask(true))}>
              {remove ? 'Confirmar exclusão' : 'Excluir recurso'}
            </button>
          )}
        </div>
      </form>
    </dialog>
  );
}

function Suppliers({
  project,
  materialId,
  term,
  select,
}: {
  project: Project;
  materialId?: string;
  term?: string;
  select: (s: string) => void;
}) {
  const [scope, set] = useState(project.city ? 'city' : 'region');
  const [rows, found] = useState<Supplier[]>([]);
  const [message, status] = useState('Consultando referências…');
  useEffect(() => {
    let live = true;
    supplierService
      .search({
        region: project.region,
        state: scope === 'city' ? project.state_code : undefined,
        city: scope === 'city' ? project.city : undefined,
        material_id: materialId,
        query: term,
      })
      .then((res) => {
        if (live) {
          found(res.suppliers ?? []);
          status(res.suppliers?.length ? '' : 'Nenhuma referência para esse recorte.');
        }
      })
      .catch((err) => {
        if (live)
          status(
            err instanceof HttpError && err.status === 404
              ? 'Nenhum fornecedor cadastrado para este recorte.'
              : 'Consulta indisponível. Tente de novo pelo painel.',
          );
      });
    return () => {
      live = false;
    };
  }, [scope, project, materialId, term]);
  return (
    <div className="en-inset">
      <div className="en-line">
        <b>Fornecedores de referência</b>
        <select
          aria-label="Área de busca"
          value={scope}
          onChange={(e) => {
            found([]);
            status('Consultando referências…');
            set(e.target.value);
          }}
        >
          {project.city && <option value="city">{project.city}</option>}
          <option value="region">{project.region || 'Todas as regiões'}</option>
        </select>
      </div>
      <p>Catálogo experimental. Confirme disponibilidade e preço diretamente com o fornecedor.</p>
      <span role="status">{message}</span>
      {rows.map((r) => (
        <div key={r.id} className="en-line">
          <span>
            {r.name} · {r.city}, {r.state}
          </span>
          <button onClick={() => select(r.name)}>Registrar proposta</button>
        </div>
      ))}
    </div>
  );
}

export function Resources({ step, project, log, catalog, save }: Props) {
  const [draft, edit] = useState<Resource | null>(null);
  const [q, search] = useState('');
  const [lookup, find] = useState<Partial<Resource> | null>(null);
  const data = stageData(project, step);
  const materials: (Pick<Material, 'id' | 'name' | 'unit' | 'category'> &
    Partial<Pick<Material, 'prices_per_region' | 'source_note'>>)[] = catalog?.materials ?? fallback;
  const matches = materials.filter((m) =>
    q.trim() ? contains(m.name + ' ' + m.category, q) : step.categories.includes(m.category),
  );
  const show = (item: Partial<Resource>) => edit({ ...initial, ...item });
  const slot = useRef<HTMLDivElement>(null);
  function suppliers(item: Partial<Resource>) {
    find(item);
    requestAnimationFrame(() => slot.current?.scrollIntoView({ block: 'center' }));
  }
  return (
    <>
      <section className="en-box">
        <div className="en-line">
          <h2>Recursos da etapa</h2>
          <button className="en-btn primary" onClick={() => show({})}>
            <Plus />
            Novo recurso
          </button>
        </div>
        <p>
          Levantamento independente da estimativa do projeto. Compare alternativas sem somá-las ao orçamento.
        </p>
        {log.resources.map((item) => (
          <div key={item.id} className="en-row">
            <div>
              <strong>{item.name}</strong>
              <p>
                {item.kind} · {item.quantity ? count(Number(item.quantity)) : '?'} {item.unit} ·{' '}
                {item.supplier || 'Fornecedor pendente'} {item.date}{' '}
              </p>
              {item.note && <small>{item.note}</small>}
            </div>
            <b>{brl(quoteTotal(item))}</b>
            <button aria-label={'Editar ' + item.name} onClick={() => edit(item)}>
              <Pencil />
            </button>
          </div>
        ))}
        <h3>O que levantar</h3>
        <div className="en-tags">
          {step.resources.map((name) => (
            <button key={name} onClick={() => show({ name })}>
              <Plus />
              {name}
            </button>
          ))}
        </div>
      </section>
      {data.groups.map((group) => (
        <section className="en-box" key={group.id}>
          <div className="en-line">
            <h2>{group.label}</h2>
            <b>{brl(group.subtotal)}</b>
          </div>
          <p>Estimativa do sistema. Use a quantidade como ponto de partida e confirme o escopo.</p>
          {group.items.map((r, i) => (
            <div className="en-row" key={i}>
              <div>
                <strong>{r.description.replaceAll('_', ' ')}</strong>
                <p>
                  {count(r.quantity)} {r.unit} × {brl(r.unit_price)} {r.note ? ' · ' + r.note : ''}
                </p>
              </div>
              <b>{brl(r.total)}</b>
              <button
                onClick={() =>
                  show({
                    name: r.description.replaceAll('_', ' '),
                    quantity: String(r.quantity),
                    unit: r.unit,
                    materialId: r.material_id,
                    note: 'Quantidade preliminar do grupo ' + group.label,
                  })
                }
              >
                Cotar
              </button>
            </div>
          ))}
        </section>
      ))}
      <section className="en-box">
        <h2>Materiais e fornecedores</h2>
        {catalog ? (
          <p>
            Catálogo da obra {project?.region ? ' • ' + project.region : ''}
            {catalog.unit_prices_reference_date ? ' • Referência de ' + catalog.unit_prices_reference_date : ''}
            . Confirme os preços com o fornecedor.{' '}
            {!project && 'A busca de fornecedores usa a localização de uma obra cadastrada.'}
          </p>
        ) : (
          <p>
            Lista local com {fallback.length} materiais do Casa dos Sonhos. Pesquise por nome ou categoria e
            registre sua cotação. Preços regionais e fornecedores dependem da conexão com a obra.
          </p>
        )}
        <form
          className="en-tools"
          onSubmit={(e) => {
            e.preventDefault();
            if (catalog && project && q.trim()) suppliers({ name: q.trim() });
          }}
        >
          <input
            aria-label="Buscar no catálogo"
            type="search"
            placeholder="Material ou serviço"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <button className="en-btn" disabled={!catalog || !project || !q.trim()}>
            <Search />
            Fornecedores
          </button>
        </form>
        <div ref={slot}>
          {lookup && project && (
            <>
              <b>{lookup.name}</b>
              <Suppliers
                project={project}
                key={lookup.name}
                materialId={lookup.materialId}
                term={lookup.materialId ? undefined : lookup.name}
                select={(supplier) => show({ ...lookup, supplier })}
              />
            </>
          )}
        </div>
        {!matches.length && (
          <p>
            {q.trim()
              ? 'Sem correspondência. Use Novo recurso para cadastrar outro item.'
              : 'Digite um termo para pesquisar os materiais de outras etapas.'}
          </p>
        )}
        {matches.map((m) => {
          const price = m.prices_per_region?.[project?.region ?? ''];
          const item = { name: m.name, materialId: m.id, unit: m.unit };
          return (
            <div className="en-row" key={m.id}>
              <div>
                <strong>{m.name}</strong>
                <p>
                  {brl(price)} / {m.unit} {m.source_note ? ' · ' + m.source_note : ''}
                </p>
              </div>
              <div className="en-tools">
                <a
                  aria-label={'Pesquisar ' + m.name + ' no guia local'}
                  href={research(m.name)}
                  target="_blank"
                  rel="noreferrer"
                >
                  Guia local
                  <ExternalLink />
                </a>
                <button
                  disabled={!catalog || !project}
                  aria-label={'Fornecedores de ' + m.name}
                  onClick={() => suppliers(item)}
                >
                  <Truck />
                </button>
                <button onClick={() => show(item)}>Cotar</button>
              </div>
            </div>
          );
        })}
      </section>
      {draft && (
        <ResourceForm
          item={draft}
          close={() => edit(null)}
          onRemove={() => {
            save({ resources: log.resources.filter((r) => r.id !== draft.id) });
            edit(null);
          }}
          onSave={(item) => {
            save({
              resources: draft.id
                ? log.resources.map((r) => (r.id === draft.id ? item : r))
                : [...log.resources, item],
            });
            edit(null);
          }}
        />
      )}
    </>
  );
}
