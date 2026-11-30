import { useEffect, useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import {
  Award,
  BookOpen,
  Briefcase,
  Check,
  Eye,
  EyeOff,
  FileEdit,
  FileText,
  FolderOpen,
  Globe,
  GraduationCap,
  HeartHandshake,
  Layers,
  LayoutTemplate,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  User,
  Users,
  Wand2,
  Wrench,
  X,
  type LucideIcon,
} from 'lucide-react';
import { COPY } from '../../content/copy';
import { PAGE_DIMENSIONS } from '../../data/customizationOptions';
import { DOMAIN_PRESETS } from '../../data/domains';
import { AtsPanel } from '../../features/ats/AtsPanel';
import { ExportSafeguardModal } from '../../features/ats/ExportSafeguardModal';
import { useAtsAnalysis } from '../../features/ats/useAtsAnalysis';
import { LinkedInImportModal } from '../../features/import/LinkedInImportModal';
import { ResumeImportModal } from '../../features/import/ResumeImportModal';
import { useAuthStore } from '../../store/useAuthStore';
import { useActiveResume, useMaybeActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { OrderableSectionKey, SectionKey } from '../../types/resume';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import { AccordionItem, Badge, Button } from '../ui';
import { AiAnalyzerPanel } from './AiAnalyzerPanel';
import { BUILDER_TOKENS, SECTION_ICON_GRADIENTS } from './builderTokens';
import { CustomizePanel } from './CustomizePanel';
import { FieldPickerModal } from './FieldPickerModal';
import { MobileDock } from './MobileDock';
import { PreviewPane } from './PreviewPane';
import { ResumeManagerModal } from './ResumeManagerModal';
import { ResumeStrengthMeter } from './ResumeStrengthMeter';
import { GlassCard, GradientIconTile } from './SharedPrimitives';
import { TemplateGalleryModal } from './TemplateGalleryBar';
import { TopToolbar } from './TopToolbar';
import { hasSectionContent, STEP_METADATA, WizardStepper } from './WizardStepper';
import { AwardsForm } from './forms/AwardsForm';
import { CertificationsForm } from './forms/CertificationsForm';
import { CustomSectionsForm } from './forms/CustomSectionsForm';
import { EducationForm } from './forms/EducationForm';
import { ExperienceForm } from './forms/ExperienceForm';
import { HobbiesForm } from './forms/HobbiesForm';
import { LanguagesForm } from './forms/LanguagesForm';
import { PersonalInfoForm } from './forms/PersonalInfoForm';
import { ProjectsForm } from './forms/ProjectsForm';
import { PublicationsForm } from './forms/PublicationsForm';
import { ReferencesForm } from './forms/ReferencesForm';
import { SectionFormWrapper } from './forms/SectionFormWrapper';
import { SkillsForm } from './forms/SkillsForm';
import { SummaryForm } from './forms/SummaryForm';
import { VolunteeringForm } from './forms/VolunteeringForm';

const SECTION_ICONS: Record<SectionKey, LucideIcon> = {
  personalInfo: User,
  summary: Sparkles,
  experience: Briefcase,
  education: GraduationCap,
  skills: Wrench,
  projects: Layers,
  certifications: ShieldCheck,
  languages: Globe,
  awards: Award,
  publications: BookOpen,
  volunteering: HeartHandshake,
  references: Users,
  hobbies: Sparkles,
  customSections: FileText,
};

interface BuilderPageProps {
  onSaveNow: () => void;
}

export function BuilderPage({ onSaveNow }: BuilderPageProps) {
  const maybeActiveResume = useMaybeActiveResume();
  const activeResume = useActiveResume();
  const isHydratingAccount = useResumeStore((s) => s.isHydratingAccount);
  const routeNotFoundId = useResumeStore((s) => s.routeNotFoundId);
  const setRouteNotFoundId = useResumeStore((s) => s.setRouteNotFoundId);
  const createResume = useResumeStore((s) => s.createResume);
  const setView = useResumeStore((s) => s.setView);
  const activeStep = useResumeStore((s) => s.activeStep);
  const setActiveStep = useResumeStore((s) => s.setActiveStep);
  const clearActiveResumeData = useResumeStore((s) => s.clearActiveResumeData);
  const atsPageCount = useResumeStore((s) => s.atsPageCount);
  const exampleResumeIds = useResumeStore((s) => s.exampleResumeIds);
  const clearExampleContent = useResumeStore((s) => s.clearExampleContent);
  const deleteAllUserData = useResumeStore((s) => s.deleteAllUserData);
  const lastDeletedToast = useResumeStore((s) => s.lastDeletedToast);
  const restoreDeletedResume = useResumeStore((s) => s.restoreDeletedResume);
  const dismissDeletedToast = useResumeStore((s) => s.dismissDeletedToast);

  useEffect(() => {
    if (!lastDeletedToast) return;
    const t = window.setTimeout(() => dismissDeletedToast(), 8000);
    return () => window.clearTimeout(t);
  }, [lastDeletedToast, dismissDeletedToast]);

  const [mobileTab, setMobileTab] = useState<'edit' | 'preview' | 'ats'>('edit');
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [atsOpen, setAtsOpen] = useState(false);
  const [managerOpen, setManagerOpen] = useState(false);
  const [fieldPickerOpen, setFieldPickerOpen] = useState(false);
  const [resumeImportOpen, setResumeImportOpen] = useState(false);
  const [linkedinImportOpen, setLinkedinImportOpen] = useState(false);
  const [printViewOpen, setPrintViewOpen] = useState(false);
  const [exportSafeguardOpen, setExportSafeguardOpen] = useState(false);
  const [isStepCollapsed, setIsStepCollapsed] = useState(false);

  useEffect(() => {
    setIsStepCollapsed(false);
    const el = document.getElementById(`section-accordion-${activeStep}`);
    if (el) {
      window.setTimeout(() => {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 60);
    }
  }, [activeStep]);

  const isShowingExamples = exampleResumeIds.includes(activeResume.id);

  const { report, history, isEvaluating } = useAtsAnalysis();
  const printRef = useRef<HTMLDivElement>(null);

  const baseTitle =
    activeResume.data.personalInfo.fullName?.trim() ||
    activeResume.name ||
    COPY.brand;

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: COPY.builder.documentTitle(baseTitle, activeResume.mode === 'cv'),
  });

  const proceedWithPdfExport = () => {
    if (report.overallScore < 60) {
      setExportSafeguardOpen(true);
      return;
    }
    handlePrint();
  };

  const requestPdfDownload = () => {
    const { user, openAuthModal } = useAuthStore.getState();
    if (!user) {
      openAuthModal({
        message: COPY.builder.signInToDownload,
        onAfterAuth: () => proceedWithPdfExport(),
      });
      return;
    }
    proceedWithPdfExport();
  };

  const stepsOrder: SectionKey[] = [
    'personalInfo',
    ...activeResume.customization.sectionOrder,
  ];

  const renderFormForSection = (key: SectionKey) => {
    switch (key) {
      case 'personalInfo':
        return <PersonalInfoForm />;
      case 'summary':
        return <SummaryForm />;
      case 'experience':
        return <ExperienceForm />;
      case 'education':
        return <EducationForm />;
      case 'skills':
        return <SkillsForm />;
      case 'projects':
        return <ProjectsForm />;
      case 'certifications':
        return <CertificationsForm />;
      case 'awards':
        return <AwardsForm />;
      case 'languages':
        return <LanguagesForm />;
      case 'volunteering':
        return <VolunteeringForm />;
      case 'publications':
        return <PublicationsForm />;
      case 'references':
        return <ReferencesForm />;
      case 'hobbies':
        return <HobbiesForm />;
      case 'customSections':
        return <CustomSectionsForm />;
      default:
        return <PersonalInfoForm />;
    }
  };

  const pageDims = PAGE_DIMENSIONS[activeResume.customization?.pageSize] ?? PAGE_DIMENSIONS.letter;

  if (isHydratingAccount) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas-page px-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-tint text-accent animate-pulse">
          <FileText size={22} strokeWidth={1.75} />
        </div>
        <p className="mt-4 font-display text-[17px] font-semibold text-ink-primary">
          Getting your resume...
        </p>
        <p className="mt-1 text-[13px] text-ink-muted">
          Opening the last resume you worked on.
        </p>
      </div>
    );
  }

  if (routeNotFoundId) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-canvas-page px-4 text-center">
        <div className="w-full max-w-md rounded-2xl border border-hairline bg-canvas-surface p-8 shadow-sm">
          <h1 className="font-display text-[20px] font-semibold text-ink-primary">
            We couldn&apos;t find that resume
          </h1>
          <p className="mt-2 text-[14px] text-ink-secondary">
            It may have been deleted or moved. Open My resumes to pick another one.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="primary"
              size="md"
              onClick={() => {
                setRouteNotFoundId(null);
                setManagerOpen(true);
              }}
            >
              <FolderOpen size={15} strokeWidth={1.75} />
              My resumes
            </Button>
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                setRouteNotFoundId(null);
                if (!maybeActiveResume) setView('landing');
              }}
            >
              {maybeActiveResume ? 'Open latest resume' : 'Back home'}
            </Button>
          </div>
        </div>
        <ResumeManagerModal open={managerOpen} onClose={() => setManagerOpen(false)} />
      </div>
    );
  }

  if (!maybeActiveResume) {
    const startFields = DOMAIN_PRESETS.filter((d) => d.id !== 'general');
    return (
      <div className="min-h-screen bg-canvas-page px-4 py-10 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-6">
            <div>
              <h1 className="font-display text-[24px] font-semibold text-ink-primary">
                Choose your field
              </h1>
              <p className="mt-1 text-[14px] text-ink-secondary">
                Pick a field to start with helpful examples, or start a blank resume.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="md" onClick={() => setView('landing')}>
                Back home
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={() => createResume({ name: 'My Resume', domain: 'general', useSampleData: false })}
              >
                <Plus size={15} strokeWidth={1.75} />
                New resume
              </Button>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {startFields.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  createResume({
                    name: `${preset.shortName} Resume`,
                    domain: preset.id,
                    useSampleData: true,
                  })
                }
                className="ui-transition flex flex-col items-start rounded-card border border-hairline bg-canvas-surface p-5 text-left hover:border-accent/50 hover:shadow-sm cursor-pointer"
              >
                <span className="font-display text-[15px] font-semibold text-ink-primary">
                  {preset.name}
                </span>
                <span className="mt-1 text-[13px] text-ink-muted">{preset.tagline}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex h-screen flex-col overflow-hidden text-slate-900 dark:text-white ${BUILDER_TOKENS.pageBg}`}
    >
      {/* Very soft indigo-to-violet mesh + 2 faint orbs */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-28 top-12 h-96 w-96 rounded-full bg-indigo-400/10 blur-3xl dark:bg-indigo-500/15" />
        <div className="absolute -right-24 bottom-8 h-96 w-96 rounded-full bg-violet-400/10 blur-3xl dark:bg-fuchsia-500/10" />
      </div>

      <TopToolbar
        printRef={printRef}
        pageCount={atsPageCount}
        onSaveNow={onSaveNow}
        onDownloadPdf={requestPdfDownload}
        onOpenPrintView={() => setPrintViewOpen(true)}
        onOpenAiAnalyzer={() => setAiOpen(true)}
        onOpenResumeManager={() => setManagerOpen(true)}
        onOpenAtsPanel={() => {
          setAtsOpen((prev) => !prev);
          setMobileTab('ats');
        }}
        onOpenFieldPicker={() => setFieldPickerOpen(true)}
        onOpenResumeImport={() => setResumeImportOpen(true)}
        onOpenLinkedInImport={() => setLinkedinImportOpen(true)}
        atsScore={report.overallScore}
      />

      {/* Tablet Edit / Preview Switcher */}
      <div className="no-print hidden border-b border-white/70 bg-white/70 px-3 py-2 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/75 md:block lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-3 gap-1 rounded-xl border border-white/80 bg-white/60 p-1 dark:border-white/10 dark:bg-white/5">
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium cursor-pointer ${
              mobileTab === 'edit'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <FileEdit size={14} strokeWidth={1.6} />
            {COPY.builder.tabs.edit}
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium cursor-pointer ${
              mobileTab === 'preview'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <Eye size={14} strokeWidth={1.6} />
            {COPY.builder.tabs.preview}
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('ats')}
            className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg text-[13px] font-medium cursor-pointer ${
              mobileTab === 'ats'
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <ShieldCheck size={14} strokeWidth={1.6} />
            {COPY.builder.tabs.jobReady(report.overallScore)}
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Left: Form Column with Glass Cards */}
        <section
          aria-label={COPY.builder.editorAria}
          className={`custom-scrollbar flex-1 overflow-y-auto border-r border-white/70 bg-transparent p-4 pb-24 md:pb-10 sm:p-5 lg:w-[430px] lg:max-w-[440px] lg:flex-none xl:w-[440px] dark:border-white/10 ${
            mobileTab === 'edit' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="space-y-4">
            {/* Mobile quick style buttons */}
            <div className="grid grid-cols-3 gap-2 lg:hidden">
              <Button variant="secondary" size="md" onClick={() => setTemplatesOpen(true)}>
                <LayoutTemplate size={15} strokeWidth={1.5} />
                <span>{COPY.builder.mobileQuick.designs}</span>
              </Button>
              <Button variant="secondary" size="md" onClick={() => setCustomizeOpen(true)}>
                <SlidersHorizontal size={15} strokeWidth={1.5} />
                <span>{COPY.builder.mobileQuick.style}</span>
              </Button>
              <Button variant="secondary" size="md" onClick={() => setAiOpen(true)}>
                <Wand2 size={15} strokeWidth={1.5} />
                <span>{COPY.builder.mobileQuick.help}</span>
              </Button>
            </div>

            <ResumeStrengthMeter />

            {isShowingExamples && (
              <div className="flex items-center justify-between gap-2 rounded-control border border-indigo-200/80 bg-accent-tint/50 px-3 py-2 text-[12px] text-ink-primary">
                <span>{COPY.fieldPicker.exampleBanner}</span>
                <button
                  type="button"
                  onClick={clearExampleContent}
                  className="shrink-0 font-medium text-accent hover:underline cursor-pointer"
                >
                  {COPY.fieldPicker.clearExamples}
                </button>
              </div>
            )}

            <GlassCard className="p-4">
              <WizardStepper stepsOrder={stepsOrder} />

              <div className="mt-4 space-y-2.5">
                {stepsOrder.map((key) => {
                  const meta = STEP_METADATA[key] ?? STEP_METADATA.personalInfo;
                  const isOpen = activeStep === key && !isStepCollapsed;
                  const isHidden =
                    key !== 'personalInfo' &&
                    activeResume.customization.hiddenSections.includes(key as OrderableSectionKey);
                  const completed = hasSectionContent(key, activeResume);
                  const SectionIcon = SECTION_ICONS[key] ?? FileText;
                  const iconTheme = SECTION_ICON_GRADIENTS[key] ?? SECTION_ICON_GRADIENTS.personalInfo;

                  return (
                    <div key={key} id={`section-accordion-${key}`}>
                      <AccordionItem
                        title={meta.label}
                      subtitle={isHidden ? COPY.builder.hiddenSubtitle : meta.description}
                      icon={
                        <GradientIconTile
                          icon={SectionIcon}
                          size="sm"
                          gradient={iconTheme.gradient}
                          glow={iconTheme.glow}
                        />
                      }
                      badge={
                        isHidden ? (
                          <Badge tone="neutral">
                            <EyeOff size={11} strokeWidth={1.5} />
                            {COPY.builder.hiddenBadge}
                          </Badge>
                        ) : completed ? (
                          <Badge tone="teal">
                            <Check size={11} strokeWidth={1.75} />
                          </Badge>
                        ) : undefined
                      }
                      isOpen={isOpen}
                      onToggle={() => {
                        if (activeStep === key) {
                          setIsStepCollapsed((prev) => !prev);
                        } else {
                          setActiveStep(key);
                          setIsStepCollapsed(false);
                        }
                      }}
                    >
                      <SectionFormWrapper
                        sectionKey={key}
                        title={meta.label}
                        description={meta.description}
                        stepsOrder={stepsOrder}
                      >
                        {renderFormForSection(key)}
                      </SectionFormWrapper>
                      </AccordionItem>
                    </div>
                  );
                })}
              </div>
            </GlassCard>

            <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[12px] text-ink-muted">
              <span>{COPY.builder.savedOnDevice}</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(COPY.privacy.deleteConfirm)) {
                      deleteAllUserData();
                    }
                  }}
                  className="ui-transition text-ink-muted hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                >
                  {COPY.privacy.deleteAll}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(COPY.builder.clearConfirm)) {
                      clearActiveResumeData();
                    }
                  }}
                  className="ui-transition inline-flex items-center gap-1 text-ink-muted hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                >
                  <RotateCcw size={13} strokeWidth={1.5} />
                  {COPY.builder.clearAll}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Center: Your Resume */}
        <section
          aria-label={COPY.builder.previewAria}
          className={`flex-1 overflow-hidden lg:block ${
            mobileTab === 'preview' ? 'block' : 'hidden'
          }`}
        >
          <PreviewPane
            printRef={printRef}
            onOpenTemplates={() => setTemplatesOpen(true)}
            onOpenCustomize={() => setCustomizeOpen(true)}
            onOpenAtsCheck={() => setAtsOpen((prev) => !prev)}
            atsScore={report.overallScore}
            highlightedTerms={report.keywordMatch.matched.map((k) => k.term)}
          />
        </section>

        {/* Right: Desktop Job-Ready Check Panel */}
        {atsOpen && (
          <aside
            aria-label={COPY.builder.jobReadyAria}
            className="hidden h-full w-[380px] shrink-0 overflow-hidden lg:block xl:w-[400px]"
          >
            <AtsPanel
              report={report}
              history={history}
              isEvaluating={isEvaluating}
              onClose={() => setAtsOpen(false)}
              onJumpToCustomize={() => setCustomizeOpen(true)}
            />
          </aside>
        )}

        {/* Mobile Job-Ready Check */}
        <section
          aria-label={COPY.builder.jobReadyAria}
          className={`flex-1 overflow-hidden lg:hidden ${
            mobileTab === 'ats' ? 'block' : 'hidden'
          }`}
        >
          <AtsPanel
            report={report}
            history={history}
            isEvaluating={isEvaluating}
            embedded
            onClose={() => setMobileTab('edit')}
            onJumpToCustomize={() => setCustomizeOpen(true)}
          />
        </section>
      </div>

      {/* Template Gallery Modal */}
      <TemplateGalleryModal open={templatesOpen} onClose={() => setTemplatesOpen(false)} />

      {/* Customize Drawer */}
      <CustomizePanel open={customizeOpen} onClose={() => setCustomizeOpen(false)} />

      {/* AI Resume Coach Drawer */}
      <AiAnalyzerPanel open={aiOpen} onClose={() => setAiOpen(false)} />

      {/* Multi-Resume Manager Modal */}
      <ResumeManagerModal open={managerOpen} onClose={() => setManagerOpen(false)} />

      {/* Choose Your Field Modal */}
      <FieldPickerModal open={fieldPickerOpen} onClose={() => setFieldPickerOpen(false)} />

      {/* Upload Old Resume Modal */}
      <ResumeImportModal open={resumeImportOpen} onClose={() => setResumeImportOpen(false)} />

      {/* LinkedIn Import Modal */}
      <LinkedInImportModal open={linkedinImportOpen} onClose={() => setLinkedinImportOpen(false)} />

      <MobileDock
        mobileTab={mobileTab}
        atsScore={report.overallScore}
        onSelectTab={setMobileTab}
        onDownload={requestPdfDownload}
      />

      {/* Undo Deleted Resume Toast (Glass Pill Top-Right) */}
      {lastDeletedToast && (
        <div
          role="status"
          className="fixed right-5 top-16 z-50 flex items-center gap-3 rounded-full border border-white/80 bg-white/85 px-4 py-2 text-[13px] text-slate-900 shadow-lg backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/90 dark:text-white"
        >
          <span>{COPY.cloud.trash.undoToast(lastDeletedToast.name)}</span>
          <button
            type="button"
            onClick={() => restoreDeletedResume(lastDeletedToast.id)}
            className="font-semibold text-accent hover:underline cursor-pointer"
          >
            {COPY.cloud.trash.undoButton}
          </button>
          <button
            type="button"
            onClick={dismissDeletedToast}
            aria-label={COPY.common.close}
            className="text-ink-muted hover:text-ink-primary cursor-pointer"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {/* ATS Export Safeguard Modal */}
      <ExportSafeguardModal
        open={exportSafeguardOpen}
        report={report}
        onClose={() => setExportSafeguardOpen(false)}
        onFixNow={() => {
          setExportSafeguardOpen(false);
          setAtsOpen(true);
          setMobileTab('ats');
        }}
        onExportAnyway={() => {
          setExportSafeguardOpen(false);
          handlePrint();
        }}
      />

      {/* Full-Screen Print View */}
      {printViewOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/70 backdrop-blur-[2px]">
          <div className="flex items-center justify-between border-b border-hairline bg-canvas-surface px-5 py-3">
            <div>
              <p className="font-display text-[15px] font-semibold text-ink-primary">
                {COPY.builder.printDialog.title(activeResume.customization.pageSize.toUpperCase())}
              </p>
              <p className="text-[12px] text-ink-muted">
                {COPY.builder.printDialog.subtitle}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="primary" size="md" onClick={requestPdfDownload}>
                <Printer size={16} strokeWidth={1.5} />
                {COPY.builder.printDialog.savePdf}
              </Button>
              <button
                type="button"
                onClick={() => setPrintViewOpen(false)}
                aria-label={COPY.builder.printDialog.closeLabel}
                className="ui-transition inline-flex h-9 w-9 items-center justify-center rounded-control border border-hairline text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="custom-scrollbar flex-1 overflow-auto bg-canvas-preview p-6 sm:p-8">
            <div
              className="mx-auto bg-white text-slate-900 shadow-sm ring-1 ring-black/5"
              style={{
                width: `${pageDims.widthPx}px`,
                minHeight: `${pageDims.heightPx}px`,
              }}
            >
              <TemplateRenderer
                data={activeResume.data}
                customization={activeResume.customization}
                mode={activeResume.mode}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
