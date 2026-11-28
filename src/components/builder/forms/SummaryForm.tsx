import { getDomainPreset } from '../../../data/domains';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';

export function SummaryForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const preset = getDomainPreset(activeResume.domain);
  const value = activeResume.data.summary;
  const charCount = value.length;
  const maxRecommended = activeResume.mode === 'cv' ? 600 : 420;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label
          htmlFor="summary-textarea"
          className="text-xs font-semibold text-slate-700 dark:text-slate-300"
        >
          Professional Summary or Career Objective
        </label>
        <span
          className={`text-xs font-medium ${
            charCount > maxRecommended
              ? 'text-amber-600 dark:text-amber-400'
              : charCount >= 80
                ? 'text-teal-600 dark:text-teal-400'
                : 'text-slate-400'
          }`}
        >
          {charCount} / {maxRecommended} recommended chars
        </span>
      </div>

      <textarea
        id="summary-textarea"
        rows={5}
        value={value}
        onChange={(e) => updateSectionData('summary', e.target.value)}
        placeholder={preset.placeholders.summary}
        className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500"
      />

      <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-400">
        <strong className="font-semibold text-slate-800 dark:text-slate-200">Quick formula:</strong>{' '}
        [Your Role / Credential] + [Years of experience or academic focus] + [2–3 core strengths or measurable wins] + [Value you bring to the employer].
      </div>
    </div>
  );
}
