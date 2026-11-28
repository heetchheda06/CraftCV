import { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Eye, FileEdit, LayoutTemplate, Printer, RotateCcw, ShieldCheck, SlidersHorizontal, Wand2, X } from 'lucide-react';
import { PAGE_DIMENSIONS } from '../../data/customizationOptions';
import { AtsPanel } from '../../features/ats/AtsPanel';
import { ExportSafeguardModal } from '../../features/ats/ExportSafeguardModal';
import { useAtsAnalysis } from '../../features/ats/useAtsAnalysis';
import { useAuthStore } from '../../store/useAuthStore';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { SectionKey } from '../../types/resume';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import { CustomizePanel } from './CustomizePanel';
import { AiAnalyzerPanel } from './AiAnalyzerPanel';
import { PreviewPane } from './PreviewPane';
import { ResumeManagerModal } from './ResumeManagerModal';
import { ResumeStrengthMeter } from './ResumeStrengthMeter';
import { TemplateGalleryModal } from './TemplateGalleryBar';
import { TopToolbar } from './TopToolbar';
import { STEP_METADATA, WizardStepper } from './WizardStepper';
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

  const renderActiveForm = () => {
    switch (activeStep) {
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

  const currentMeta = STEP_METADATA[activeStep] ?? STEP_METADATA.personalInfo;
  const pageDims = PAGE_DIMENSIONS[activeResume.customization.pageSize];

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-[#F8FAFC] text-[#0F172A] dark:bg-slate-950 dark:text-slate-100">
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

      {/* Mobile Edit / Preview / ATS Switcher */}
      <div className="no-print flex items-center justify-between border-b border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 lg:hidden">
        <div className="grid w-full grid-cols-3 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setMobileTab('edit')}
            className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold transition ${
              mobileTab === 'edit'
                ? 'bg-white text-indigo-700 shadow-2xs dark:bg-slate-900 dark:text-indigo-300'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <FileEdit className="h-3.5 w-3.5" />
            Edit
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('preview')}
            className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold transition ${
              mobileTab === 'preview'
                ? 'bg-white text-indigo-700 shadow-2xs dark:bg-slate-900 dark:text-indigo-300'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>
          <button
            type="button"
            onClick={() => setMobileTab('ats')}
            className={`inline-flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-semibold transition ${
              mobileTab === 'ats'
                ? 'bg-white text-teal-700 shadow-2xs dark:bg-slate-900 dark:text-teal-300'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            ATS ({report.overallScore})
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left: Guided Form Wizard */}
        <section
          aria-label="Resume Editor"
          className={`custom-scrollbar flex-1 overflow-y-auto border-r border-slate-200 bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-slate-950 sm:p-6 lg:block lg:max-w-[560px] xl:max-w-[620px] ${
            mobileTab === 'edit' ? 'block' : 'hidden'
          }`}
        >
          <div className="mx-auto max-w-2xl space-y-4">
            {/* Mobile quick style buttons */}
            <div className="flex items-center justify-between gap-2 lg:hidden">
              <button
                type="button"
                onClick={() => setTemplatesOpen(true)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <LayoutTemplate className="h-3.5 w-3.5 text-indigo-600" />
                Templates
              </button>
              <button
                type="button"
                onClick={() => setCustomizeOpen(true)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-teal-600" />
                Customize
              </button>
              <button
                type="button"
                onClick={() => setAiOpen(true)}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
              >
                <Wand2 className="h-3.5 w-3.5" />
                AI Coach
              </button>
            </div>

            <ResumeStrengthMeter />

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900 sm:p-5">
              <WizardStepper stepsOrder={stepsOrder} />

              <div className="mt-5">
                <SectionFormWrapper
                  sectionKey={activeStep}
                  title={currentMeta.label}
                  description={currentMeta.description}
                  stepsOrder={stepsOrder}
                >
                  {renderActiveForm()}
                </SectionFormWrapper>
              </div>
            </div>

            <div className="flex items-center justify-between px-1 pb-4 text-xs text-slate-400">
              <span>All changes saved automatically to this browser.</span>
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      'Clear all fields in this resume? You can still undo by loading an example or creating a new resume.'
                    )
                  ) {
                    clearActiveResumeData();
                  }
                }}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-rose-600"
              >
                <RotateCcw className="h-3 w-3" />
                Clear fields
              </button>
            </div>
          </div>
        </section>

        {/* Center/Right: Paginated Live Preview */}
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

        {/* Desktop Side-by-Side ATS Check Panel */}
        {atsOpen && (
          <aside
            aria-label="CraftCV ATS Check"
            className="hidden h-full w-[390px] shrink-0 overflow-hidden lg:block xl:w-[430px]"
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
        <div className="fixed inset-0 z-50 flex flex-col bg-slate-900/80 backdrop-blur-xs">
          <div className="flex items-center justify-between border-b border-slate-700 bg-slate-900 px-6 py-3 text-white">
            <div>
              <p className="font-display text-sm font-semibold">
                Print &amp; PDF Preview ({activeResume.customization.pageSize.toUpperCase()})
              </p>
              <p className="text-xs text-slate-400">
                Outputs real selectable text — 100% ATS-readable. Choose “Save as PDF” in the print dialog.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={requestPdfDownload}
                className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                <Printer className="h-4 w-4" />
                Save / Print PDF
              </button>
              <button
                type="button"
                onClick={() => setPrintViewOpen(false)}
                className="rounded-xl border border-slate-700 p-2 text-slate-300 hover:bg-slate-800"
                aria-label="Close print view"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="custom-scrollbar flex-1 overflow-auto p-8">
            <div
              className="mx-auto bg-white text-slate-900 shadow-2xl"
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
