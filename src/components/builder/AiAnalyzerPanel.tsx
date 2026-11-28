import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Loader2,
  Plus,
  Wand2,
} from 'lucide-react';
import { api, type AiAnalysisResult } from '../../services/api';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { SectionKey } from '../../types/resume';
import { Badge, Button, Drawer, Input, Textarea } from '../ui';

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
      g.items.some((i) => i.toLowerCase() === skill.toLowerCase()),
    );
    if (!alreadyExists) {
      if (currentSkills.length === 0) {
        updateSectionData('skills', [
          { id: `sk-${Date.now().toString(36)}`, category: 'Core Skills', items: [skill] },
        ]);
      } else {
        const updated = currentSkills.map((grp, idx) =>
          idx === 0 ? { ...grp, items: [...grp.items, skill] } : grp,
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
    <Drawer
      open={open}
      onClose={onClose}
      title="AI Resume Coach"
      subtitle="Gap analysis and one-click bullet improvements."
      widthClass="w-full max-w-[440px]"
    >
      <div className="space-y-5">
        <div className="space-y-3">
          <Input
            label="Target role (optional)"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g., Charge Nurse, Science Teacher"
          />

          <Textarea
            label="Job description (optional)"
            rows={3}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste a job posting to tailor keywords and rewrites..."
          />

          <Button
            variant="primary"
            size="md"
            className="w-full"
            onClick={handleAnalyze}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 size={15} strokeWidth={1.5} className="animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Wand2 size={15} strokeWidth={1.5} />
                {analysis ? 'Re-analyze resume' : 'Analyze resume'}
              </>
            )}
          </Button>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-card border border-amber-200/80 bg-amber-50/60 p-3 text-[12px] text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            <AlertCircle size={15} strokeWidth={1.5} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {analysis && (
          <div className="space-y-5 border-t border-hairline pt-4">
            <div className="flex items-start justify-between gap-3 rounded-card border border-hairline bg-canvas-subtle/60 p-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[13px] font-medium text-ink-primary">AI Readiness</span>
                  {providerUsed && <Badge tone="indigo">{providerUsed}</Badge>}
                </div>
                <p className="text-[12px] text-ink-secondary leading-relaxed">
                  {analysis.verdict}
                </p>
              </div>
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-card border border-hairline bg-canvas-surface font-display text-[16px] font-semibold text-accent">
                {analysis.overallScore}
              </div>
            </div>

            {analysis.strengths.length > 0 && (
              <section className="space-y-2 border-t border-hairline pt-4">
                <h3 className="text-[13px] font-medium text-ink-primary">Working well</h3>
                <ul className="space-y-1.5">
                  {analysis.strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-[12px] text-ink-secondary">
                      <CheckCircle2
                        size={14}
                        strokeWidth={1.5}
                        className="mt-0.5 shrink-0 text-teal-500"
                      />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {analysis.missingSuggestions.length > 0 && (
              <section className="space-y-2 border-t border-hairline pt-4">
                <h3 className="text-[13px] font-medium text-ink-primary">Suggested additions</h3>
                <div className="divide-y divide-hairline">
                  {analysis.missingSuggestions.map((item, i) => (
                    <div key={i} className="py-2.5 first:pt-0 last:pb-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-[13px] font-medium text-ink-primary">{item.title}</p>
                        <Button
                          variant="tertiary"
                          size="sm"
                          onClick={() => jumpToSection(item.section)}
                        >
                          Edit
                          <ArrowRight size={12} strokeWidth={1.5} />
                        </Button>
                      </div>
                      <p className="mt-0.5 text-[12px] text-ink-muted">{item.reason}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {analysis.summaryRewrite && (
              <section className="space-y-2 border-t border-hairline pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13px] font-medium text-ink-primary">Summary upgrade</h3>
                  <Button variant="secondary" size="sm" onClick={handleApplySummary}>
                    {appliedSummary ? (
                      <>
                        <Check size={13} strokeWidth={1.5} />
                        Applied
                      </>
                    ) : (
                      'Apply'
                    )}
                  </Button>
                </div>
                <p className="rounded-control border border-hairline bg-canvas-subtle/50 p-3 text-[12px] leading-relaxed text-ink-secondary">
                  {analysis.summaryRewrite}
                </p>
              </section>
            )}

            {analysis.bulletUpgrades.length > 0 && (
              <section className="space-y-2 border-t border-hairline pt-4">
                <h3 className="text-[13px] font-medium text-ink-primary">Bullet upgrades</h3>
                <div className="divide-y divide-hairline">
                  {analysis.bulletUpgrades.map((b, i) => (
                    <div key={i} className="space-y-1.5 py-2.5 first:pt-0 last:pb-0">
                      {b.original && (
                        <p className="text-[12px] text-ink-muted line-through">{b.original}</p>
                      )}
                      <p className="text-[13px] text-ink-primary">{b.improved}</p>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] text-ink-muted">{b.reason}</span>
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={activeResume.data.experience.length === 0}
                          onClick={() => handleApplyBullet(i, b.original, b.improved)}
                        >
                          {appliedBullets.has(i) ? (
                            <>
                              <Check size={12} strokeWidth={1.5} />
                              Applied
                            </>
                          ) : b.original ? (
                            'Replace'
                          ) : (
                            'Add'
                          )}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {(analysis.recommendedSkills.length > 0 || analysis.atsKeywordsMissing.length > 0) && (
              <section className="space-y-2 border-t border-hairline pt-4">
                <h3 className="text-[13px] font-medium text-ink-primary">Recommended skills</h3>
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
                        className={`ui-transition inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
                          added
                            ? 'border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-800/50 dark:bg-teal-950/30 dark:text-teal-300'
                            : 'border-hairline bg-canvas-surface text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary'
                        }`}
                      >
                        {added ? <Check size={12} strokeWidth={1.5} /> : <Plus size={12} strokeWidth={1.5} />}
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
    </Drawer>
  );
}
