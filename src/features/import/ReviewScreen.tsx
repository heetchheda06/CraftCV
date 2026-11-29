import { useState } from 'react';
import { AlertCircle, Check, Plus, SkipForward } from 'lucide-react';
import { COPY } from '../../content/copy';
import { createEmptyResumeData } from '../../data/sampleResumes';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { ResumeData } from '../../types/resume';
import { Badge, Button, Input, Textarea } from '../../components/ui';

interface ReviewScreenProps {
  detected: Partial<ResumeData>;
  onDone: () => void;
  onBack: () => void;
}

type ReviewSectionKey =
  | 'personalInfo'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'certifications'
  | 'languages'
  | 'projects'
  | 'awards';

export function ReviewScreen({ detected, onDone, onBack }: ReviewScreenProps) {
  const activeResume = useActiveResume();
  const updateFullData = useResumeStore((s) => s.updateFullData);
  const importResume = useResumeStore((s) => s.importResume);
  const setView = useResumeStore((s) => s.setView);

  const [draft, setDraft] = useState<ResumeData>(() => {
    const empty = createEmptyResumeData();
    return {
      ...empty,
      ...detected,
      personalInfo: {
        ...empty.personalInfo,
        ...(detected.personalInfo ?? {}),
      },
    };
  });

  const [skipped, setSkipped] = useState<Set<ReviewSectionKey>>(new Set());

  const toggleSkip = (key: ReviewSectionKey) => {
    setSkipped((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const buildChosenData = (base: ResumeData): ResumeData => {
    const next: ResumeData = { ...base };
    if (!skipped.has('personalInfo')) {
      next.personalInfo = {
        ...base.personalInfo,
        fullName: draft.personalInfo.fullName || base.personalInfo.fullName,
        headline: draft.personalInfo.headline || base.personalInfo.headline,
        email: draft.personalInfo.email || base.personalInfo.email,
        phone: draft.personalInfo.phone || base.personalInfo.phone,
        location: draft.personalInfo.location || base.personalInfo.location,
        website: draft.personalInfo.website || base.personalInfo.website,
        linkedin: draft.personalInfo.linkedin || base.personalInfo.linkedin,
        github: draft.personalInfo.github || base.personalInfo.github,
      };
    }
    if (!skipped.has('summary') && draft.summary.trim()) {
      next.summary = draft.summary.trim();
    }
    if (!skipped.has('experience') && draft.experience.length > 0) {
      next.experience = [...draft.experience, ...base.experience];
    }
    if (!skipped.has('education') && draft.education.length > 0) {
      next.education = [...draft.education, ...base.education];
    }
    if (!skipped.has('skills') && draft.skills.length > 0) {
      next.skills = [...draft.skills, ...base.skills];
    }
    if (!skipped.has('certifications') && draft.certifications.length > 0) {
      next.certifications = [...draft.certifications, ...base.certifications];
    }
    if (!skipped.has('languages') && draft.languages.length > 0) {
      next.languages = [...draft.languages, ...base.languages];
    }
    if (!skipped.has('projects') && draft.projects.length > 0) {
      next.projects = [...draft.projects, ...base.projects];
    }
    if (!skipped.has('awards') && draft.awards.length > 0) {
      next.awards = [...draft.awards, ...base.awards];
    }
    return next;
  };

  const handleAddToCurrent = () => {
    updateFullData(buildChosenData(activeResume.data));
    setView('builder');
    onDone();
  };

  const handleCreateNew = () => {
    const newData = buildChosenData(createEmptyResumeData());
    const name = newData.personalInfo.fullName
      ? `${newData.personalInfo.fullName} Resume`
      : 'Uploaded Resume';
    importResume({
      name,
      domain: activeResume.domain,
      mode: activeResume.mode,
      data: newData,
      customization: activeResume.customization,
    });
    setView('builder');
    onDone();
  };

  const hasPersonal = Boolean(
    draft.personalInfo.fullName ||
      draft.personalInfo.email ||
      draft.personalInfo.phone ||
      draft.personalInfo.location
  );
  const hasSummary = Boolean(draft.summary.trim());
  const hasExp = draft.experience.length > 0;
  const hasEdu = draft.education.length > 0;
  const hasSkills = draft.skills.some((g) => g.items.length > 0);
  const hasCerts = draft.certifications.length > 0;
  const hasLangs = draft.languages.length > 0;

  const nothingFound =
    !hasPersonal && !hasSummary && !hasExp && !hasEdu && !hasSkills && !hasCerts && !hasLangs;

  const SectionHeader = ({
    secKey,
    title,
  }: {
    secKey: ReviewSectionKey;
    title: string;
  }) => {
    const isSkipped = skipped.has(secKey);
    return (
      <div className="flex items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-semibold text-ink-primary">{title}</span>
          <Badge tone="amber">{COPY.resumeImport.review.confidenceHint}</Badge>
        </div>
        <button
          type="button"
          onClick={() => toggleSkip(secKey)}
          className={`ui-transition inline-flex items-center gap-1 rounded-control border px-2 py-1 text-[11px] font-medium cursor-pointer ${
            isSkipped
              ? 'border-hairline bg-canvas-subtle text-ink-muted'
              : 'border-teal-200 bg-teal-50 text-teal-700 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-300'
          }`}
        >
          {isSkipped ? (
            <>
              <SkipForward size={11} />
              {COPY.resumeImport.review.skipped}
            </>
          ) : (
            <>
              <Check size={11} />
              {COPY.resumeImport.review.keep}
            </>
          )}
        </button>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-hairline pb-3">
        <div>
          <h3 className="font-display text-[15px] font-semibold text-ink-primary">
            {COPY.resumeImport.review.title}
          </h3>
          <p className="text-[12px] text-ink-muted">{COPY.resumeImport.review.subtitle}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={onBack}>
          {COPY.common.back}
        </Button>
      </div>

      {nothingFound ? (
        <div className="flex items-center gap-2 rounded-card border border-amber-200 bg-amber-50/70 p-4 text-[13px] text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
          <AlertCircle size={16} className="shrink-0" />
          <span>{COPY.resumeImport.review.nothingFound}</span>
        </div>
      ) : (
        <div className="max-h-[55vh] space-y-3 overflow-y-auto pr-1 custom-scrollbar">
          {hasPersonal && (
            <div className="rounded-card border border-hairline bg-canvas-surface p-3.5">
              <SectionHeader secKey="personalInfo" title={COPY.resumeImport.review.sections.personalInfo} />
              {!skipped.has('personalInfo') && (
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Input
                    label={COPY.forms.personalInfo.fullName}
                    value={draft.personalInfo.fullName}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        personalInfo: { ...d.personalInfo, fullName: e.target.value },
                      }))
                    }
                  />
                  <Input
                    label={COPY.forms.personalInfo.headline}
                    value={draft.personalInfo.headline}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        personalInfo: { ...d.personalInfo, headline: e.target.value },
                      }))
                    }
                  />
                  <Input
                    label={COPY.forms.personalInfo.email}
                    value={draft.personalInfo.email}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        personalInfo: { ...d.personalInfo, email: e.target.value },
                      }))
                    }
                  />
                  <Input
                    label={COPY.forms.personalInfo.phone}
                    value={draft.personalInfo.phone}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        personalInfo: { ...d.personalInfo, phone: e.target.value },
                      }))
                    }
                  />
                </div>
              )}
            </div>
          )}

          {hasSummary && (
            <div className="rounded-card border border-hairline bg-canvas-surface p-3.5">
              <SectionHeader secKey="summary" title={COPY.resumeImport.review.sections.summary} />
              {!skipped.has('summary') && (
                <Textarea
                  rows={3}
                  value={draft.summary}
                  onChange={(e) => setDraft((d) => ({ ...d, summary: e.target.value }))}
                />
              )}
            </div>
          )}

          {hasExp && (
            <div className="rounded-card border border-hairline bg-canvas-surface p-3.5">
              <SectionHeader secKey="experience" title={COPY.resumeImport.review.sections.experience} />
              {!skipped.has('experience') && (
                <div className="space-y-3">
                  {draft.experience.map((exp, idx) => (
                    <div key={exp.id} className="space-y-2 rounded-control border border-hairline p-2.5">
                      <div className="grid gap-2 sm:grid-cols-2">
                        <Input
                          label={COPY.forms.experience.roleLabel}
                          value={exp.role}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              experience: d.experience.map((item, i) =>
                                i === idx ? { ...item, role: e.target.value } : item
                              ),
                            }))
                          }
                        />
                        <Input
                          label={COPY.forms.experience.orgLabel}
                          value={exp.organization}
                          onChange={(e) =>
                            setDraft((d) => ({
                              ...d,
                              experience: d.experience.map((item, i) =>
                                i === idx ? { ...item, organization: e.target.value } : item
                              ),
                            }))
                          }
                        />
                      </div>
                      <Textarea
                        label={COPY.forms.experience.bulletsTitle}
                        rows={2}
                        value={exp.bullets.join('\n')}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            experience: d.experience.map((item, i) =>
                              i === idx
                                ? { ...item, bullets: e.target.value.split('\n') }
                                : item
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {hasEdu && (
            <div className="rounded-card border border-hairline bg-canvas-surface p-3.5">
              <SectionHeader secKey="education" title={COPY.resumeImport.review.sections.education} />
              {!skipped.has('education') && (
                <div className="space-y-2">
                  {draft.education.map((edu, idx) => (
                    <div key={edu.id} className="grid gap-2 sm:grid-cols-2 rounded-control border border-hairline p-2.5">
                      <Input
                        label={COPY.forms.education.degreeLabel}
                        value={edu.degree}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            education: d.education.map((item, i) =>
                              i === idx ? { ...item, degree: e.target.value } : item
                            ),
                          }))
                        }
                      />
                      <Input
                        label={COPY.forms.education.institutionLabel}
                        value={edu.institution}
                        onChange={(e) =>
                          setDraft((d) => ({
                            ...d,
                            education: d.education.map((item, i) =>
                              i === idx ? { ...item, institution: e.target.value } : item
                            ),
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {hasSkills && (
            <div className="rounded-card border border-hairline bg-canvas-surface p-3.5">
              <SectionHeader secKey="skills" title={COPY.resumeImport.review.sections.skills} />
              {!skipped.has('skills') && (
                <Input
                  value={draft.skills.flatMap((g) => g.items).join(', ')}
                  onChange={(e) =>
                    setDraft((d) => ({
                      ...d,
                      skills: [
                        {
                          id: d.skills[0]?.id ?? 'sk-imp-0',
                          category: d.skills[0]?.category ?? 'Skills',
                          items: e.target.value
                            .split(',')
                            .map((s) => s.trim())
                            .filter(Boolean),
                        },
                      ],
                    }))
                  }
                />
              )}
            </div>
          )}

          {hasCerts && (
            <div className="rounded-card border border-hairline bg-canvas-surface p-3.5">
              <SectionHeader
                secKey="certifications"
                title={COPY.resumeImport.review.sections.certifications}
              />
              {!skipped.has('certifications') && (
                <p className="text-[12px] text-ink-secondary">
                  {draft.certifications.map((c) => c.name).join(' · ')}
                </p>
              )}
            </div>
          )}

          {hasLangs && (
            <div className="rounded-card border border-hairline bg-canvas-surface p-3.5">
              <SectionHeader secKey="languages" title={COPY.resumeImport.review.sections.languages} />
              {!skipped.has('languages') && (
                <p className="text-[12px] text-ink-secondary">
                  {draft.languages.map((l) => l.language).join(', ')}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {!nothingFound && (
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-hairline pt-3">
          <Button variant="secondary" size="md" onClick={handleAddToCurrent}>
            <Plus size={14} strokeWidth={1.5} />
            {COPY.resumeImport.review.addToCurrent}
          </Button>
          <Button variant="primary" size="md" onClick={handleCreateNew}>
            <Check size={14} strokeWidth={1.5} />
            {COPY.resumeImport.review.createNew}
          </Button>
        </div>
      )}
    </div>
  );
}
