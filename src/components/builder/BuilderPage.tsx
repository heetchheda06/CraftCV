import { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import {
  Check,
  Eye,
  EyeOff,
  FileEdit,
  LayoutTemplate,
  Printer,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Wand2,
  X,
} from 'lucide-react';
import { PAGE_DIMENSIONS } from '../../data/customizationOptions';
import { AtsPanel } from '../../features/ats/AtsPanel';
import { ExportSafeguardModal } from '../../features/ats/ExportSafeguardModal';
import { useAtsAnalysis } from '../../features/ats/useAtsAnalysis';
import { useAuthStore } from '../../store/useAuthStore';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { OrderableSectionKey, SectionKey } from '../../types/resume';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import { AccordionItem, Badge, Button } from '../ui';
import { AiAnalyzerPanel } from './AiAnalyzerPanel';
import { CustomizePanel } from './CustomizePanel';
import { PreviewPane } from './PreviewPane';
import { ResumeManagerModal } from './ResumeManagerModal';
import { ResumeStrengthMeter } from './ResumeStrengthMeter';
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

export function BuilderPage() {
  const activeResume = useActiveResume();
  const activeStep = useResumeStore((s) => s.activeStep);
  const setActiveStep = useResumeStore((s) => s.setActiveStep);
  const clearActiveResumeData = useResumeStore((s) => s.clearActiveResumeData);

  const [mobileTab, setMobileTab] = useState<'edit' | 'preview' | 'ats'>('edit');
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [atsOpen, setAtsOpen] = useState(false);
  const [managerOpen, setManagerOpen] = useState(false);
  const [printViewOpen, setPrintViewOpen] = useState(false);
  const [exportSafeguardOpen, setExportSafeguardOpen] = useState(false);

  const { report, history, isEvaluating } = useAtsAnalysis();
  const printRef = useRef<HTMLDivElement>(null);

  const baseTitle =
    activeResume.data.personalInfo.fullName?.trim() ||
    activeResume.name ||
    'CraftCV';

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `${baseTitle} - ${activeResume.mode === 'cv' ? 'CV' : 'Resume'}`,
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
        message: 'Please sign in or create an account to download your resume as a PDF.',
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

  const pageDims = PAGE_DIMENSIONS[activeResume.customization.pageSize];

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-canvas-page text-ink-primary">
      <TopToolbar
        onDownloadPdf={requestPdfDownload}
        onOpenPrintView={() => setPrintViewOpen(true)}
        onOpenAiAnalyzer={() => setAiOpen(true)}
        onOpenResumeManager={() => setManagerOpen(true)}
        onOpenAtsPanel={() => {
          setAtsOpen((prev) => !prev);
          setMobileTab('ats');
        }}
        atsScore={report.overallScore}
      />

      {/* Mobile Edit / Preview / ATS Switcher (min 40px tap targets) */}
      <div className="no-print border-b border-hairline bg-canvas-surface px-3 py-2 lg:hidden">
        <div className="grid w-full grid-cols-3 gap-1 rounded-control bg-canvas-subtle p-1 border border-hairline">
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`ui-transition inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-[6px] text-[13px] font-medium cursor-pointer ${
              mobileTab === 'edit'
                ? 'bg-canvas-surface text-ink-primary shadow-2xs'
                : 'text-ink-muted hover:text-ink-primary'
            }`}
          >
            <FileEdit size={15} strokeWidth={1.5} />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`ui-transition inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-[6px] text-[13px] font-medium cursor-pointer ${
              mobileTab === 'preview'
                ? 'bg-canvas-surface text-ink-primary shadow-2xs'
                : 'text-ink-muted hover:text-ink-primary'
            }`}
          >
            <Eye size={15} strokeWidth={1.5} />
            Preview
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('ats')}
            className={`ui-transition inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-[6px] text-[13px] font-medium cursor-pointer ${
              mobileTab === 'ats'
                ? 'bg-canvas-surface text-ink-primary shadow-2xs'
                : 'text-ink-muted hover:text-ink-primary'
            }`}
          >
            <ShieldCheck size={15} strokeWidth={1.5} />
            ATS ({report.overallScore})
          </button>
        </div>
      </div>

      {/* Main Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Calm 380-420px Form Column with Accordion Sections */}
        <section
          aria-label="Resume Editor"
          className={`custom-scrollbar flex-1 overflow-y-auto border-r border-hairline bg-canvas-page p-4 pb-10 sm:p-5 lg:w-[410px] lg:max-w-[420px] lg:flex-none xl:w-[420px] ${
            mobileTab === 'edit' ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="space-y-4">
            {/* Mobile quick style buttons */}
            <div className="grid grid-cols-3 gap-2 lg:hidden">
              <Button variant="secondary" size="md" onClick={() => setTemplatesOpen(true)}>
                <LayoutTemplate size={15} strokeWidth={1.5} />
                <span>Templates</span>
              </Button>
              <Button variant="secondary" size="md" onClick={() => setCustomizeOpen(true)}>
                <SlidersHorizontal size={15} strokeWidth={1.5} />
                <span>Customize</span>
              </Button>
              <Button variant="secondary" size="md" onClick={() => setAiOpen(true)}>
                <Wand2 size={15} strokeWidth={1.5} />
                <span>AI Coach</span>
              </Button>
            </div>

            <ResumeStrengthMeter />

            <div className="rounded-card border border-hairline bg-canvas-surface p-4">
              <WizardStepper stepsOrder={stepsOrder} />

              <div className="mt-3 border-t border-hairline pt-1">
                {stepsOrder.map((key) => {
                  const meta = STEP_METADATA[key] ?? STEP_METADATA.personalInfo;
                  const isOpen = activeStep === key;
                  const isHidden =
                    key !== 'personalInfo' &&
                    activeResume.customization.hiddenSections.includes(key as OrderableSectionKey);
                  const completed = hasSectionContent(key, activeResume);

                  return (
                    <AccordionItem
                      key={key}
                      title={meta.label}
                      subtitle={isHidden ? 'Hidden from document' : meta.description}
                      badge={
                        isHidden ? (
                          <Badge tone="neutral">
                            <EyeOff size={11} strokeWidth={1.5} />
                            Hidden
                          </Badge>
                        ) : completed ? (
                          <Badge tone="teal">
                            <Check size={11} strokeWidth={1.75} />
                          </Badge>
                        ) : undefined
                      }
                      isOpen={isOpen}
                      onToggle={() => setActiveStep(key)}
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
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between px-1 text-[12px] text-ink-muted">
              <span>Saved locally in this browser.</span>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      'Clear all fields in this resume? You can still undo by loading an example or creating a new resume.',
                    )
                  ) {
                    clearActiveResumeData();
                  }
                }}
                className="ui-transition inline-flex items-center gap-1 text-ink-muted hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
              >
                <RotateCcw size={13} strokeWidth={1.5} />
                Clear fields
              </button>
            </div>
          </div>
        </section>

        {/* Center: Live Preview Canvas (#F5F5F4 light / #090D16 dark) */}
        <section
          aria-label="Live Resume Preview"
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

        {/* Right: Desktop Side ATS Panel */}
        {atsOpen && (
          <aside
            aria-label="CraftCV ATS Check"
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

        {/* Mobile ATS Tab */}
        <section
          aria-label="CraftCV ATS Check Mobile"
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

      {/* Full-Screen Print View Modal */}
      {printViewOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/70 backdrop-blur-[2px]">
          <div className="flex items-center justify-between border-b border-hairline bg-canvas-surface px-5 py-3">
            <div>
              <p className="font-display text-[15px] font-semibold text-ink-primary">
                Print &amp; PDF Preview ({activeResume.customization.pageSize.toUpperCase()})
              </p>
              <p className="text-[12px] text-ink-muted">
                Selectable text export — choose “Save as PDF” in the print dialog.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="primary" size="md" onClick={requestPdfDownload}>
                <Printer size={16} strokeWidth={1.5} />
                Save / Print PDF
              </Button>
              <button
                type="button"
                onClick={() => setPrintViewOpen(false)}
                aria-label="Close print view"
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
