import { useEffect, useState } from 'react';
import { Link, useLocation as useRoute } from 'react-router-dom';
import { ArrowRight, DraftingCompass } from 'lucide-react';
import { exportMarkdownPlan } from '../lib/exportPlan';
import { TopBar } from '../components/TopBar';
import { HeroOverview } from '../components/HeroOverview';
import { MaterialCatalog } from '../components/MaterialCatalog';
import { CBSCalculator } from '../components/CBSCalculator';
import { IGOCalculator } from '../components/IGOCalculator';
import { Timeline } from '../components/Timeline';
import { RoomSchedule } from '../components/RoomSchedule';
import LotViewer from '../components/LotViewer';
import { PlanViewer } from '../components/PlanViewer';
import { RoomBudget } from '../components/RoomBudget';
import { MCPConsole } from '../components/MCPConsole';
import { ProjectWizard } from '../components/ProjectWizard';
import { SupplierSearch } from '../components/SupplierSearch';
import { ActionBar } from '../components/ActionBar';
import { useProject } from '../hooks/useProject';
import { useCatalog } from '../hooks/useCatalog';
import { useLocation } from '../hooks/useLocation';
import { useAppStore } from '../store/appStore';
import type { CreateProjectInput, Project } from '../domain/project';

export function DashboardPage() {
  const { catalog, loading: catalogLoading, error: catalogError } = useCatalog();
  const { project, loading: projectLoading, create, toggleTask } = useProject();
  const { location } = useLocation();
  const { region, setRegion, draftProject } = useAppStore();
  const [wizardOpen, setWizardOpen] = useState(false);

  const {hash} = useRoute();
  const currentProject = (draftProject?.id === project?.id ? draftProject ?? project : project)!;
  useEffect(() => {
    if (!hash || !catalog || catalogLoading || projectLoading) return;
    const frame=requestAnimationFrame(()=>{
      const node=document.getElementById(hash.slice(1));
      if(node) window.scrollTo(0, node.getBoundingClientRect().top+window.scrollY-94);
    });
    return ()=>cancelAnimationFrame(frame);
  },[hash,catalog,catalogLoading,projectLoading]);

  useEffect(() => {
    if (project) {
      setRegion(project.region);
    } else if (location?.region) {
      setRegion(location.region);
    }
  }, [project, location, setRegion]);

  if (catalogLoading || projectLoading) {
    return (
      <div
        className="min-h-screen flex items-center justify-center text-on-surface"
        style={{ fontFamily: 'Manrope, sans-serif' }}
      >
        <p>Carregando painel de planejamento...</p>
      </div>
    );
  }

  if (catalogError) {
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ color: '#ba1a1a', fontFamily: 'Manrope, sans-serif' }}
      >
        <Link to="/casa">Catálogo indisponível · Abrir maquetes e plantas locais</Link>
      </div>
    );
  }

  if (!project || !catalog) return null;

  const currentPhase = project.phases.findIndex((p) => p.status === 'in_progress');

  async function handleCreate(input: CreateProjectInput) {
    const result = await create(input);
    if (result) {
      setWizardOpen(false);
    }
    return result as Project | undefined;
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ fontFamily: 'Manrope, sans-serif' }}>
      <TopBar project={project} onNewProject={() => setWizardOpen(true)} onExport={() => exportMarkdownPlan({project:currentProject,materials:catalog.materials})} />

      <main className="flex-1 w-full max-w-content-max-width mx-auto px-gutter-desktop py-space-xl space-y-space-2xl">
        <Link to="/casa" className="flex items-center gap-4 p-4 rounded-xl bg-[#465c42] text-white"><DraftingCompass/> Maquetes, plantas e comparação de terrenos <ArrowRight/></Link>
        <Link to="/engenharia" className="flex items-center gap-4 rounded-2xl px-5 py-4 bg-[#f6eee3] border border-[#e5d8c8] text-[#803e26] hover:bg-[#f2e6d8]">
          <DraftingCompass size={28} className="shrink-0"/>
          <div className="flex-1"><strong>Plano de engenharia</strong><p className="text-sm">8 etapas da obra · Recursos, cotações e acervo CBCS</p></div>
          <ArrowRight size={20} className="shrink-0"/>
        </Link>
        <HeroOverview project={currentProject} regions={catalog.regions} />

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-space-xl items-start">
          <LotViewer project={currentProject} />
          <RoomSchedule project={currentProject} />
        </div>

        <PlanViewer project={currentProject} />

        <MaterialCatalog catalog={catalog} project={currentProject} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-xl items-start">
          <CBSCalculator project={currentProject} />
          <IGOCalculator project={currentProject} />
        </div>

        <RoomBudget />

        <Timeline
          project={currentProject}
          currentPhase={currentPhase >= 0 ? currentPhase : 1}
          onToggleTask={toggleTask}
        />

        <MCPConsole />

        <SupplierSearch project={currentProject} materials={catalog.materials} />
      </main>

      <ActionBar project={currentProject} materials={catalog.materials} />

      <ProjectWizard
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        onCreate={handleCreate}
        defaultRegion={region}
        defaultCity={location?.city}
        defaultStateCode={location?.state_code}
        defaultLat={location?.latitude}
        defaultLon={location?.longitude}
      />
    </div>
  );
}
