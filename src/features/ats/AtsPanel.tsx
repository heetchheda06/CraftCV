import { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileDown,
  HelpCircle,
  ShieldCheck,
  Sparkles,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { SectionKey } from '../../types/resume';
import { AtsReportPrintable } from './AtsReportPrintable';
import { JobMatcher } from './JobMatcher';
import { PlainTextView } from './PlainTextView';
import { ScoreGauge } from './ScoreGauge';
import { WEAK_VERB_PATTERNS } from './actionVerbs';
import type { AtsAnalysisReport, AtsScoreSnapshot } from './types';

interface AtsPanelProps {
  report: AtsAnalysisReport;
  history: AtsScoreSnapshot[];
  isEvaluating: boolean;
  onClose?: () => void;
  onJumpToCustomize: () => void;
  embedded?: boolean;
}

type AtsTab = 'overview' | 'job-match' | 'suggestions' | 'plain-text';

export function AtsPanel({
  report,
  history,
  isEvaluating,
  onClose,
  onJumpToCustomize,
  embedded = false,
}: AtsPanelProps) {
  const activeResume = useActiveResume();
  const setActiveStep = useResumeStore((s) => s.setActiveStep);
  const applyAtsSafeMode = useResumeStore((s) => s.applyAtsSafeMode);
  const updateSectionData = useResumeStore((s) => s.updateSectionData);

  const [activeTab, setActiveTab] = useState<AtsTab>('overview');
  const [faqOpen, setFaqOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>('content');

  const reportPrintRef = useRef<HTMLDivElement>(null);
  const handlePrintAtsReport = useReactToPrint({
    contentRef: reportPrintRef,
    documentTitle: `${activeResume.data.personalInfo.fullName?.trim() || activeResume.name || 'Candidate'} - CraftCV ATS Report`,
  });

  const handleFixTarget = (target?: SectionKey | 'customize' | 'ats-safe') => {
    if (!target) return;
    if (target === 'ats-safe') {
      applyAtsSafeMode();
      return;
    }
    if (target === 'customize') {
      onJumpToCustomize();
      return;
    }
    setActiveStep(target);
    if (onClose) onClose();
  };

  const replaceWeakVerbInBullet = (
    experienceId: string,
    bulletIndex: number,
    newVerb: string
  ) => {
    const updated = activeResume.data.experience.map((exp) => {
      if (exp.id !== experienceId) return exp;
      const bullets = [...exp.bullets];
      let text = bullets[bulletIndex] ?? '';
      for (const { pattern } of WEAK_VERB_PATTERNS) {
        if (pattern.test(text)) {
          text = text.replace(pattern, newVerb).replace(/\s{2,}/g, ' ').trim();
          text = text.charAt(0).toUpperCase() + text.slice(1);
          break;
        }
      }
      bullets[bulletIndex] = text;
      return { ...exp, bullets };
    });
    updateSectionData('experience', updated);
  };

  const statusIcon = (status: 'pass' | 'warning' | 'fail') => {
    if (status === 'pass') {
      return <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" aria-label="Pass" />;
    }
    if (status === 'warning') {
      return <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" aria-label="Warning" />;
    }
    return <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-500" aria-label="Fail" />;
  };

  return (
    <div
      className={`flex h-full flex-col bg-[#F8FAFC] dark:bg-slate-950 ${
        embedded ? '' : 'border-l border-slate-200 dark:border-slate-800'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white shadow-xs">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              CraftCV ATS Check
            </h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              100% private client-side screening
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handlePrintAtsReport()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            title="Export a 1-page PDF summary of your ATS score and fixes"
          >
            <FileDown className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            <span className="hidden sm:inline">ATS Report</span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close ATS Check panel"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Sub-navigation tabs */}
      <div className="grid grid-cols-4 gap-1 border-b border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
        {(
          [
            { id: 'overview', label: 'Score' },
            {
              id: 'job-match',
              label: report.keywordMatch.hasJobDescription
                ? `Match ${report.keywordMatch.matchPercentage}%`
                : 'Job Match',
            },
            { id: 'suggestions', label: 'Tips' },
            { id: 'plain-text', label: 'Raw Text' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg py-1.5 text-xs font-semibold ui-transition ${
              activeTab === tab.id
                ? 'bg-indigo-600 text-white shadow-2xs'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto p-4">
        {/* Tooltip / FAQ */}
        <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setFaqOpen((o) => !o)}
            aria-expanded={faqOpen}
            className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <span className="inline-flex items-center gap-1.5">
              <HelpCircle className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              What is an ATS and why does it matter?
            </span>
            {faqOpen ? (
              <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            )}
          </button>
          {faqOpen && (
            <p className="border-t border-slate-100 px-3.5 py-2.5 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-400">
              An Applicant Tracking System (ATS) is software used by hospitals, schools, firms, government agencies, and companies to parse resumes into searchable fields and rank applicants against job criteria. Clean single-column layout, standard headings, and matching keywords ensure a human recruiter actually sees your application.
            </p>
          )}
        </div>

        {/* Score Gauge (always visible at top of Overview & Job Match) */}
        {(activeTab === 'overview' || activeTab === 'job-match') && (
          <ScoreGauge
            score={report.overallScore}
            band={report.scoreBand}
            history={history}
            isEvaluating={isEvaluating}
          />
        )}

        {/* ATS-Safe Mode Banner */}
        {!report.isAtsSafeConfig && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/30">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  Formatting can be made safer for strict ATS parsers
                </p>
                {report.parsingWarnings.length > 0 && (
                  <ul className="space-y-0.5 pl-5 text-[11px] text-amber-800 list-disc dark:text-amber-300">
                    {report.parsingWarnings.map((w) => (
                      <li key={w.id}>{w.label}</li>
                    ))}
                  </ul>
                )}
              </div>
              <button
                type="button"
                onClick={applyAtsSafeMode}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
              >
                <Wrench className="h-3.5 w-3.5" />
                Make ATS-safe
              </button>
            </div>
          </div>
        )}

        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Top 5 Fixes */}
            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Top Fixes to Gain the Most Points
              </h3>
              {report.topFixes.length === 0 ? (
                <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-3.5 text-xs text-teal-800 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-200">
                  All core ATS checks passed! Paste a job description in the <strong>Match</strong> tab to tailor keywords further.
                </div>
              ) : (
                <div className="space-y-2">
                  {report.topFixes.map((fix) => (
                    <div
                      key={fix.id}
                      className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-white p-3 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-slate-900 dark:text-white">
                            {fix.label}
                          </span>
                          <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                            +{fix.potentialGain} pts
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                          {fix.message}
                        </p>
                      </div>
                      {fix.fixTarget && (
                        <button
                          type="button"
                          onClick={() => handleFixTarget(fix.fixTarget)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-50 px-2.5 py-1.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                        >
                          Fix it
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 7 Weighted Category Breakdown */}
            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Category Breakdown
              </h3>
              <div className="space-y-2">
                {report.categories.map((cat) => {
                  const isOpen = expandedCategory === cat.id;
                  const barColor =
                    cat.score >= 75
                      ? 'bg-teal-500'
                      : cat.score >= 50
                        ? 'bg-amber-500'
                        : 'bg-rose-500';
                  return (
                    <div
                      key={cat.id}
                      className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedCategory(isOpen ? null : cat.id)}
                        aria-expanded={isOpen}
                        className="w-full px-3.5 py-2.5 text-left"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900 dark:text-white">
                            {cat.label}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                              {cat.weight === 0 ? 'Optional' : `${cat.score}%`}
                            </span>
                            {isOpen ? (
                              <ChevronUp className="h-3.5 w-3.5 text-slate-400" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                            )}
                          </div>
                        </div>
                        {cat.weight > 0 && (
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                              style={{ width: `${cat.score}%` }}
                            />
                          </div>
                        )}
                      </button>

                      {isOpen && (
                        <div className="space-y-2 border-t border-slate-100 px-3.5 py-3 dark:border-slate-800">
                          {cat.rules.map((rule) => (
                            <div
                              key={rule.id}
                              className="flex items-start justify-between gap-2 text-xs"
                            >
                              <div className="flex items-start gap-2">
                                {statusIcon(rule.status)}
                                <div>
                                  <p className="font-medium text-slate-800 dark:text-slate-100">
                                    {rule.label}
                                  </p>
                                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    {rule.message}
                                  </p>
                                </div>
                              </div>
                              {rule.status !== 'pass' && rule.fixTarget && (
                                <button
                                  type="button"
                                  onClick={() => handleFixTarget(rule.fixTarget)}
                                  className="shrink-0 text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                >
                                  Fix it
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {activeTab === 'job-match' && (
          <JobMatcher keywordMatch={report.keywordMatch} />
        )}

        {activeTab === 'suggestions' && (
          <div className="space-y-4">
            {/* Weak Verbs */}
            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Weak-Verb Detector ({report.suggestions.weakVerbs.length})
              </h3>
              {report.suggestions.weakVerbs.length === 0 ? (
                <p className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-teal-700 dark:border-slate-800 dark:bg-slate-900 dark:text-teal-300">
                  No passive phrases like “responsible for” or “worked on” detected.
                </p>
              ) : (
                <div className="space-y-2">
                  {report.suggestions.weakVerbs.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900"
                    >
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {item.roleLabel} — replace “{item.weakPhrase}”
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        {item.originalBullet}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {item.alternatives.map((verb) => (
                          <button
                            key={verb}
                            type="button"
                            onClick={() =>
                              replaceWeakVerbInBullet(item.experienceId, item.bulletIndex, verb)
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-600 hover:text-white dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                          >
                            <Sparkles className="h-2.5 w-2.5" />
                            Use “{verb}”
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Missing Numbers / Outcomes */}
            <section className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Bullets Missing Metrics ({report.suggestions.missingMetrics.length})
              </h3>
              {report.suggestions.missingMetrics.length === 0 ? (
                <p className="rounded-xl border border-slate-200 bg-white p-3 text-xs text-teal-700 dark:border-slate-800 dark:bg-slate-900 dark:text-teal-300">
                  Great job — your bullets include concrete numbers or measurable outcomes.
                </p>
              ) : (
                <div className="space-y-2">
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 text-[11px] text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
                    <strong>Formula:</strong> Action + Task + Measurable Result
                    <br />
                    <em>Example: {report.suggestions.missingMetrics[0].exampleFormat}</em>
                  </div>
                  {report.suggestions.missingMetrics.slice(0, 4).map((m, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div>
                        <p className="font-semibold text-slate-800 dark:text-slate-100">
                          {m.roleLabel}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {m.originalBullet}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleFixTarget('experience')}
                        className="shrink-0 text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        Edit
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Writing Style (First-person, Buzzwords, Long Sentences) */}
            {report.suggestions.styleFindings.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Style &amp; Clarity Checks ({report.suggestions.styleFindings.length})
                </h3>
                <div className="space-y-2">
                  {report.suggestions.styleFindings.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          {f.location} · <span className="text-amber-600">{f.matchedText}</span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {f.suggestion}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleFixTarget(f.fixTarget)}
                        className="shrink-0 text-[11px] font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        Fix it
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Missing Domain-Standard Sections */}
            {report.suggestions.missingDomainSections.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Recommended Sections for Your Profession
                </h3>
                <div className="space-y-2">
                  {report.suggestions.missingDomainSections.map((sec) => (
                    <div
                      key={sec.sectionKey}
                      className="flex items-start justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">{sec.label}</p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {sec.reason}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleFixTarget(sec.sectionKey)}
                        className="shrink-0 rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                      >
                        Add
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {activeTab === 'plain-text' && <PlainTextView plainText={report.plainText} />}
      </div>

      {/* Off-screen Printable CraftCV ATS Report */}
      <div aria-hidden="true" className="pointer-events-none fixed -left-[9999px] top-0 opacity-0">
        <div ref={reportPrintRef}>
          <AtsReportPrintable resume={activeResume} report={report} />
        </div>
      </div>
    </div>
  );
}
