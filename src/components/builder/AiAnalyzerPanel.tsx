import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Plus,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import { api, type AiAnalysisResult } from '../../services/api';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { SectionKey } from '../../types/resume';

interface AiAnalyzerPanelProps {
  open: boolean;
  onClose: () => void;
}

const VALID_SECTIONS = new Set<SectionKey>([
  'personalInfo',
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'awards',
  'languages',
  'volunteering',
  'publications',
  'references',
  'hobbies',
  'customSections',
]);

export function AiAnalyzerPanel({ open, onClose }: AiAnalyzerPanelProps) {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const setActiveStep = useResumeStore((s) => s.setActiveStep);

  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AiAnalysisResult | null>(null);
  const [providerUsed, setProviderUsed] = useState<string | null>(null);
  const [appliedSummary, setAppliedSummary] = useState(false);
  const [addedSkills, setAddedSkills] = useState<Set<string>>(new Set());
  const [appliedBullets, setAppliedBullets] = useState<Set<number>>(new Set());

  if (!open) return null;

  const handleAnalyze = async () => {
    setLoading(true);
    setError(null);
    setAppliedSummary(false);
    setAddedSkills(new Set());
    setAppliedBullets(new Set());
    try {
      const res = await api.analyzeResume({
        domain: activeResume.domain,
        mode: activeResume.mode,
        targetRole: targetRole.trim() || undefined,
        jobDescription: jobDescription.trim() || undefined,
        resumeData: activeResume.data,
      });
      setAnalysis(res.analysis);
      setProviderUsed(res.provider);
    } catch (err) {
      setError((err as Error).message || 'Could not analyze resume.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplySummary = () => {
    if (!analysis?.summaryRewrite) return;
    updateSectionData('summary', analysis.summaryRewrite);
    setAppliedSummary(true);
  };

  const handleAddSkill = (skill: string) => {
    const currentSkills = activeResume.data.skills;
    const alreadyExists = currentSkills.some((g) =>
      g.items.some((i) => i.toLowerCase() === skill.toLowerCase())
    );
    if (!alreadyExists) {
      if (currentSkills.length === 0) {
        updateSectionData('skills', [
          { id: `sk-${Date.now().toString(36)}`, category: 'Core Skills', items: [skill] },
        ]);
      } else {
        const updated = currentSkills.map((grp, idx) =>
          idx === 0 ? { ...grp, items: [...grp.items, skill] } : grp
        );
        updateSectionData('skills', updated);
      }
    }
    setAddedSkills((prev) => new Set(prev).add(skill));
  };

  const handleApplyBullet = (idx: number, original: string, improved: string) => {
    const expList = activeResume.data.experience;
    if (expList.length === 0) return;

    let replaced = false;
    const updated = expList.map((exp) => {
      const matchIdx = original
        ? exp.bullets.findIndex((b) => b.trim() === original.trim())
        : -1;
      if (matchIdx !== -1 && !replaced) {
        replaced = true;
        const copy = [...exp.bullets];
        copy[matchIdx] = improved;
        return { ...exp, bullets: copy };
      }
      return exp;
    });

    if (!replaced) {
      // Append to most recent experience entry
      updated[0] = {
        ...updated[0],
        bullets: [...updated[0].bullets.filter((b) => b.trim().length > 0), improved],
      };
    }

    updateSectionData('experience', updated);
    setAppliedBullets((prev) => new Set(prev).add(idx));
  };

  const jumpToSection = (sectionName: string) => {
    const key = VALID_SECTIONS.has(sectionName as SectionKey)
      ? (sectionName as SectionKey)
      : 'experience';
    setActiveStep(key);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs">
      <div
        role="dialog"
        aria-label="AI Resume Analyzer and Suggestions"
        className="flex h-full w-full max-w-lg flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white shadow-xs">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                AI Resume Coach
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tailored gap analysis, missing sections &amp; 1-click rewrites
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Resume Coach"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="custom-scrollbar flex-1 space-y-5 overflow-y-auto p-5">
          {/* Target Role / Job Description Context */}
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Target Role or Goal <span className="font-normal text-slate-400">(Optional)</span>
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="e.g., Charge Nurse, High School Science Teacher, Marketing Lead"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Paste Job Description <span className="font-normal text-slate-400">(Optional for keyword matching)</span>
              </label>
              <textarea
                rows={3}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste a job posting here to check for missing keywords and tailored improvements..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </div>

            <button
              type="button"
              onClick={handleAnalyze}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm ui-transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing your {activeResume.mode === 'cv' ? 'CV' : 'resume'}...
                </>
              ) : (
                <>
                  <Wand2 className="h-4 w-4" />
                  {analysis ? 'Re-Analyze Resume' : 'Analyze My Resume'}
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div className="space-y-1">
                <p className="font-semibold">AI Service Notice</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          {analysis && (
            <div className="space-y-5">
              {/* Score & Verdict */}
              <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/90 to-teal-50/60 p-4 dark:border-indigo-900 dark:from-indigo-950/40 dark:to-teal-950/20">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                      AI Readiness Score {providerUsed ? `· ${providerUsed}` : ''}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                      {analysis.verdict}
                    </p>
                  </div>
                  <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-white shadow-xs ring-2 ring-indigo-500/30 dark:bg-slate-900">
                    <span className="font-display text-xl font-bold text-indigo-600 dark:text-indigo-400">
                      {analysis.overallScore}
                    </span>
                    <span className="text-[10px] font-medium text-slate-400">/ 100</span>
                  </div>
                </div>
              </div>

              {/* Strengths */}
              {analysis.strengths.length > 0 && (
                <section className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    What’s Working Well
                  </h3>
                  <ul className="space-y-1.5">
                    {analysis.strengths.map((s, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                      >
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* What More You Can Add */}
              {analysis.missingSuggestions.length > 0 && (
                <section className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    What Else You Can Add
                  </h3>
                  <div className="space-y-2">
                    {analysis.missingSuggestions.map((item, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-xs font-semibold text-slate-900 dark:text-white">
                            {item.title}
                          </p>
                          <button
                            type="button"
                            onClick={() => jumpToSection(item.section)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-50 px-2 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-950/60 dark:text-indigo-300"
                          >
                            Edit {item.section}
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {item.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Suggested Summary Rewrite */}
              {analysis.summaryRewrite && (
                <section className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Suggested Summary Upgrade
                    </h3>
                    <button
                      type="button"
                      onClick={handleApplySummary}
                      className="inline-flex items-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-teal-700"
                    >
                      {appliedSummary ? (
                        <>
                          <Check className="h-3 w-3" />
                          Applied
                        </>
                      ) : (
                        'Apply to Summary'
                      )}
                    </button>
                  </div>
                  <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                    {analysis.summaryRewrite}
                  </p>
                </section>
              )}

              {/* Bullet Point Upgrades */}
              {analysis.bulletUpgrades.length > 0 && (
                <section className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Stronger Experience Bullets
                  </h3>
                  <div className="space-y-2.5">
                    {analysis.bulletUpgrades.map((b, i) => (
                      <div
                        key={i}
                        className="space-y-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
                      >
                        {b.original && (
                          <p className="text-[11px] text-slate-400 line-through">{b.original}</p>
                        )}
                        <p className="text-xs font-medium text-slate-900 dark:text-white">
                          {b.improved}
                        </p>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            {b.reason}
                          </span>
                          <button
                            type="button"
                            disabled={activeResume.data.experience.length === 0}
                            onClick={() => handleApplyBullet(i, b.original, b.improved)}
                            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100 disabled:opacity-40 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                          >
                            {appliedBullets.has(i) ? (
                              <>
                                <Check className="h-3 w-3" />
                                Applied
                              </>
                            ) : b.original ? (
                              'Replace Bullet'
                            ) : (
                              'Add Bullet'
                            )}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Recommended Skills & ATS Keywords */}
              {(analysis.recommendedSkills.length > 0 || analysis.atsKeywordsMissing.length > 0) && (
                <section className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Recommended Skills &amp; Keywords (Click to Add)
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      ...new Set([
                        ...analysis.recommendedSkills,
                        ...analysis.atsKeywordsMissing,
                      ]),
                    ].map((kw) => {
                      const added = addedSkills.has(kw);
                      return (
                        <button
                          key={kw}
                          type="button"
                          onClick={() => handleAddSkill(kw)}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                            added
                              ? 'border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-300'
                              : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                          }`}
                        >
                          {added ? <Check className="h-3 w-3" /> : <Plus className="h-3 w-3" />}
                          {kw}
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
