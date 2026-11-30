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
import { COPY } from '../../content/copy';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { SectionKey } from '../../types/resume';
import { AtsReportPrintable } from './AtsReportPrintable';
import { JobMatcher } from './JobMatcher';
import { PlainTextView } from './PlainTextView';
import { ScoreGauge } from './ScoreGauge';
import { WEAK_VERB_PATTERNS } from './actionVerbs';
import { normalizeDateToIso } from './rules/consistencyRules';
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
    documentTitle: COPY.jobReady.report.docTitle(
      activeResume.data.personalInfo.fullName?.trim() || activeResume.name || 'Resume'
    ),
  });

  const fixConsistentDates = () => {
    const nextExperience = activeResume.data.experience.map((exp) => ({
      ...exp,
      startDate: normalizeDateToIso(exp.startDate),
      endDate: exp.isCurrent ? exp.endDate : normalizeDateToIso(exp.endDate),
    }));
    const nextEducation = activeResume.data.education.map((edu) => ({
      ...edu,
      startDate: normalizeDateToIso(edu.startDate),
      endDate: edu.isCurrent ? edu.endDate : normalizeDateToIso(edu.endDate),
    }));
    updateSectionData('experience', nextExperience);
    updateSectionData('education', nextEducation);
  };

  const handleFixRule = (
    ruleId: string,
    target?: SectionKey | 'customize' | 'ats-safe'
  ) => {
    if (ruleId === 'consistency-dates') {
      fixConsistentDates();
      return;
    }
    handleFixTarget(target);
  };

  const handleFixTarget = (target?: SectionKey | 'customize' | 'ats-safe') => {
    if (!target) return;
    if (target === 'ats-safe') {
      applyAtsSafeMode();
      return;
    }
    if (target === 'customize') {
      if (onClose) onClose();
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
      className={`flex h-full flex-col bg-canvas-subtle ${
        embedded ? '' : 'border-l border-hairline'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-hairline bg-canvas-surface px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-card bg-accent text-white">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <h2 className="font-display text-body font-semibold text-ink-primary">
              {COPY.jobReady.title}
            </h2>
            <p className="text-[11px] text-ink-muted">
              {COPY.jobReady.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handlePrintAtsReport()}
            className="ui-transition inline-flex items-center gap-1 rounded-control border border-hairline bg-canvas-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-canvas-subtle cursor-pointer"
            title={COPY.jobReady.reportTooltip}
          >
            <FileDown className="h-3.5 w-3.5 text-accent" />
            <span className="hidden sm:inline">{COPY.jobReady.reportButton}</span>
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label={COPY.jobReady.closeAria}
              className="ui-transition rounded-control p-1.5 text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="grid grid-cols-4 gap-1 border-b border-hairline bg-canvas-surface px-3 py-2">
        {(
          [
            { id: 'overview', label: COPY.jobReady.tabs.overview },
            {
              id: 'job-match',
              label: report.keywordMatch.hasJobDescription
                ? COPY.jobReady.tabs.jobMatchPct(report.keywordMatch.matchPercentage)
                : COPY.jobReady.tabs.jobMatch,
            },
            { id: 'suggestions', label: COPY.jobReady.tabs.suggestions },
            { id: 'plain-text', label: COPY.jobReady.tabs.plainText },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-control py-1.5 text-xs font-medium ui-transition cursor-pointer ${
              activeTab === tab.id
                ? 'bg-accent text-white'
                : 'text-ink-secondary hover:bg-canvas-subtle'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Body */}
      <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto p-4">
        {/* FAQ accordion */}
        <div className="rounded-card border border-hairline bg-canvas-surface">
          <button
            type="button"
            onClick={() => setFaqOpen((o) => !o)}
            aria-expanded={faqOpen}
            className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-medium text-ink-secondary cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5">
              <HelpCircle className="h-3.5 w-3.5 text-accent" />
              {COPY.jobReady.helpQuestion}
            </span>
            {faqOpen ? (
              <ChevronUp className="h-3.5 w-3.5 text-ink-muted" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
            )}
          </button>
          {faqOpen && (
            <p className="border-t border-hairline px-3.5 py-2.5 text-xs leading-relaxed text-ink-secondary">
              {COPY.jobReady.helpAnswer}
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

        {/* Safe Formatting Banner */}
        {!report.isAtsSafeConfig && (
          <div className="rounded-card border border-amber-200 bg-amber-50/80 p-3.5 dark:border-amber-900/60 dark:bg-amber-950/30">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <p className="flex items-center gap-1.5 text-xs font-medium text-amber-900 dark:text-amber-200">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                  {COPY.jobReady.safeBanner.title}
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
                className="ui-transition inline-flex items-center gap-1.5 rounded-control bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-hover cursor-pointer"
              >
                <Wrench className="h-3.5 w-3.5" />
                {COPY.jobReady.safeBanner.button}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Top 5 Fixes */}
            <section className="space-y-2">
              <h3 className="text-[12px] font-medium text-ink-muted">
                {COPY.jobReady.topFixes.title}
              </h3>
              {report.topFixes.length === 0 ? (
                <div className="rounded-card border border-teal-200 bg-teal-50/60 p-3.5 text-xs text-teal-800 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-200">
                  {COPY.jobReady.topFixes.allGood}
                </div>
              ) : (
                <div className="space-y-2">
                  {report.topFixes.map((fix) => (
                    <div
                      key={fix.id}
                      className="flex items-start justify-between gap-3 rounded-card border border-hairline bg-canvas-surface p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-ink-primary">
                            {fix.label}
                          </span>
                          <span className="rounded bg-accent-tint px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                            {COPY.jobReady.topFixes.points(fix.potentialGain)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[11px] leading-relaxed text-ink-muted">
                          {fix.message}
                        </p>
                      </div>
                      {fix.fixTarget && (
                        <button
                          type="button"
                          onClick={() => handleFixRule(fix.id, fix.fixTarget)}
                          className="ui-transition inline-flex shrink-0 items-center gap-1 rounded-control bg-accent-tint px-2.5 py-1.5 text-[11px] font-medium text-accent hover:bg-accent hover:text-white cursor-pointer"
                        >
                          {COPY.common.fixThis}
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
              <h3 className="text-[12px] font-medium text-ink-muted">
                {COPY.jobReady.breakdown.title}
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
                      className="overflow-hidden rounded-card border border-hairline bg-canvas-surface"
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedCategory(isOpen ? null : cat.id)}
                        aria-expanded={isOpen}
                        className="w-full px-3.5 py-2.5 text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-ink-primary">
                            {cat.label}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-ink-secondary">
                              {cat.weight === 0 ? COPY.jobReady.breakdown.optional : `${cat.score}%`}
                            </span>
                            {isOpen ? (
                              <ChevronUp className="h-3.5 w-3.5 text-ink-muted" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
                            )}
                          </div>
                        </div>
                        {cat.weight > 0 && (
                          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-canvas-subtle">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                              style={{ width: `${cat.score}%` }}
                            />
                          </div>
                        )}
                      </button>

                      {isOpen && (
                        <div className="space-y-2 border-t border-hairline px-3.5 py-3">
                          {cat.rules.map((rule) => (
                            <div
                              key={rule.id}
                              className="flex items-start justify-between gap-2 text-xs"
                            >
                              <div className="flex items-start gap-2">
                                {statusIcon(rule.status)}
                                <div>
                                  <p className="font-medium text-ink-primary">
                                    {rule.label}
                                  </p>
                                  <p className="text-[11px] text-ink-muted">
                                    {rule.message}
                                  </p>
                                </div>
                              </div>
                              {rule.status !== 'pass' && rule.fixTarget && (
                                <button
                                  type="button"
                                  onClick={() => handleFixRule(rule.id, rule.fixTarget)}
                                  className="shrink-0 text-[11px] font-medium text-accent hover:underline cursor-pointer"
                                >
                                  {COPY.common.fixThis}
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
              <h3 className="text-[12px] font-medium text-ink-muted">
                {COPY.jobReady.suggestions.weakTitle(report.suggestions.weakVerbs.length)}
              </h3>
              {report.suggestions.weakVerbs.length === 0 ? (
                <p className="rounded-card border border-hairline bg-canvas-surface p-3 text-xs text-teal-700 dark:text-teal-300">
                  {COPY.jobReady.suggestions.weakEmpty}
                </p>
              ) : (
                <div className="space-y-2">
                  {report.suggestions.weakVerbs.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-card border border-hairline bg-canvas-surface p-3 text-xs"
                    >
                      <p className="font-medium text-ink-primary">
                        {COPY.jobReady.suggestions.weakItemTitle(item.roleLabel, item.weakPhrase)}
                      </p>
                      <p className="mt-1 text-[11px] text-ink-muted">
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
                            className="ui-transition inline-flex items-center gap-1 rounded-control border border-hairline bg-canvas-subtle px-2 py-0.5 text-[11px] font-medium text-ink-secondary hover:border-accent hover:bg-accent hover:text-white cursor-pointer"
                          >
                            <Sparkles className="h-2.5 w-2.5" />
                            {COPY.jobReady.suggestions.useWord(verb)}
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
              <h3 className="text-[12px] font-medium text-ink-muted">
                {COPY.jobReady.suggestions.numbersTitle(report.suggestions.missingMetrics.length)}
              </h3>
              {report.suggestions.missingMetrics.length === 0 ? (
                <p className="rounded-card border border-hairline bg-canvas-surface p-3 text-xs text-teal-700 dark:text-teal-300">
                  {COPY.jobReady.suggestions.numbersEmpty}
                </p>
              ) : (
                <div className="space-y-2">
                  <div className="rounded-card border border-hairline bg-accent-tint p-3 text-[11px] text-ink-secondary">
                    <strong>{COPY.jobReady.suggestions.numbersFormula}</strong>
                    <br />
                    <em>
                      {COPY.jobReady.suggestions.numbersExamplePrefix}{' '}
                      {report.suggestions.missingMetrics[0].exampleFormat}
                    </em>
                  </div>
                  {report.suggestions.missingMetrics.slice(0, 4).map((m, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-2 rounded-card border border-hairline bg-canvas-surface p-3 text-xs"
                    >
                      <div>
                        <p className="font-medium text-ink-primary">
                          {m.roleLabel}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-muted">
                          {m.originalBullet}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleFixTarget('experience')}
                        className="shrink-0 text-[11px] font-medium text-accent hover:underline cursor-pointer"
                      >
                        {COPY.common.edit}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Writing Style */}
            {report.suggestions.styleFindings.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-[12px] font-medium text-ink-muted">
                  {COPY.jobReady.suggestions.styleTitle(report.suggestions.styleFindings.length)}
                </h3>
                <div className="space-y-2">
                  {report.suggestions.styleFindings.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-start justify-between gap-2 rounded-card border border-hairline bg-canvas-surface p-3 text-xs"
                    >
                      <div>
                        <p className="font-medium text-ink-primary">
                          {f.location} · <span className="text-amber-600">{f.matchedText}</span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-muted">
                          {f.suggestion}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleFixTarget(f.fixTarget)}
                        className="shrink-0 text-[11px] font-medium text-accent hover:underline cursor-pointer"
                      >
                        {COPY.common.fixThis}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Missing Domain-Standard Sections */}
            {report.suggestions.missingDomainSections.length > 0 && (
              <section className="space-y-2">
                <h3 className="text-[12px] font-medium text-ink-muted">
                  {COPY.jobReady.suggestions.sectionsTitle(
                    report.suggestions.missingDomainSections.length
                  )}
                </h3>
                <div className="space-y-2">
                  {report.suggestions.missingDomainSections.map((sec) => (
                    <div
                      key={sec.sectionKey}
                      className="flex items-start justify-between gap-2 rounded-card border border-hairline bg-canvas-surface p-3 text-xs"
                    >
                      <div>
                        <p className="font-medium text-ink-primary">{sec.label}</p>
                        <p className="mt-0.5 text-[11px] text-ink-muted">
                          {sec.reason}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleFixTarget(sec.sectionKey)}
                        className="ui-transition shrink-0 rounded-control bg-accent-tint px-2.5 py-1 text-[11px] font-medium text-accent hover:bg-accent hover:text-white cursor-pointer"
                      >
                        {COPY.common.add}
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
