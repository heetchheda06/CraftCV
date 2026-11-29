import { COPY } from '../../../content/copy';
import { getDomainPreset } from '../../../data/domains';
import { HelpMeWriteButton } from '../../../features/ai/bulletTools';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import { Textarea } from '../../ui';

export function SummaryForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const preset = getDomainPreset(activeResume.domain);
  const value = activeResume.data.summary;
  const charCount = value.length;
  const maxRecommended = activeResume.mode === 'cv' ? 600 : 420;

  return (
    <div className="space-y-2.5">
      <Textarea
        id="summary-textarea"
        label={
          <span className="flex items-center justify-between gap-2">
            <span>{COPY.forms.summary.label}</span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`font-normal ${
                  charCount > maxRecommended
                    ? 'text-amber-600 dark:text-amber-400'
                    : charCount >= 80
                      ? 'text-teal-600 dark:text-teal-400'
                      : 'text-ink-muted'
                }`}
              >
                {COPY.forms.summary.countLabel(charCount, maxRecommended)}
              </span>
              <HelpMeWriteButton
                currentText={value}
                onApply={(nextText) => updateSectionData('summary', nextText)}
              />
            </span>
          </span>
        }
        rows={5}
        value={value}
        onChange={(e) => updateSectionData('summary', e.target.value)}
        placeholder={preset.placeholders.summary}
        hint={COPY.forms.summary.hint}
      />
    </div>
  );
}
