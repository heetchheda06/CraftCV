import { Highlighter, Search, Trash2 } from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import { KeywordChips } from './KeywordChips';
import type { KeywordMatchResult } from './types';

interface JobMatcherProps {
  keywordMatch: KeywordMatchResult;
}

export function JobMatcher({ keywordMatch }: JobMatcherProps) {
  const activeResume = useActiveResume();
  const setJobDescription = useResumeStore((s) => s.setJobDescription);
  const highlightMatchedKeywords = useResumeStore((s) => s.highlightMatchedKeywords);
  const toggleHighlightKeywords = useResumeStore((s) => s.toggleHighlightKeywords);

  const jobDescription = activeResume.jobDescription ?? '';

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label
            htmlFor="ats-job-description"
            className="text-xs font-medium text-ink-primary"
          >
            Paste the job description
          </label>
          {jobDescription.trim().length > 0 && (
            <button
              type="button"
              onClick={() => setJobDescription('')}
              className="ui-transition inline-flex items-center gap-1 text-[11px] font-medium text-ink-muted hover:text-rose-600 cursor-pointer"
            >
              <Trash2 className="h-3 w-3" />
              Clear
            </button>
          )}
        </div>

        <textarea
          id="ats-job-description"
          rows={5}
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          placeholder="Paste a target job posting from any field (healthcare, teaching, law, trades, business, etc.) to extract key skills, licenses, and phrases..."
          className="ui-transition w-full rounded-control border border-hairline bg-canvas-surface p-3 text-xs leading-relaxed text-ink-primary placeholder:text-ink-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 resize-none custom-scrollbar"
        />
      </div>

      {!keywordMatch.hasJobDescription ? (
        <div className="rounded-card border border-dashed border-hairline-strong bg-canvas-subtle p-5 text-center">
          <Search className="mx-auto h-6 w-6 text-ink-subtle" />
          <p className="mt-2 text-xs font-medium text-ink-secondary">
            Paste a job description to see how well you match
          </p>
          <p className="mt-1 text-[11px] text-ink-muted">
            Runs 100% locally in your browser — no text leaves your device.
          </p>
        </div>
      ) : (
        <div className="space-y-3 rounded-card border border-hairline bg-canvas-surface p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-3">
            <div>
              <p className="text-xs font-medium text-ink-primary">
                Keyword Match Rate
              </p>
              <p className="text-[11px] text-ink-muted">
                {keywordMatch.matched.length} of {keywordMatch.totalExtracted} top terms found
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                keywordMatch.matchPercentage >= 70
                  ? 'bg-teal-50 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300'
                  : keywordMatch.matchPercentage >= 45
                    ? 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                    : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
              }`}
            >
              {keywordMatch.matchPercentage}% Match
            </span>
          </div>

          <label className="flex cursor-pointer items-center justify-between gap-2 rounded-control bg-canvas-subtle px-3 py-2 text-xs font-medium text-ink-secondary">
            <span className="inline-flex items-center gap-1.5">
              <Highlighter className="h-3.5 w-3.5 text-accent-teal" />
              Highlight matched keywords in live preview
            </span>
            <input
              type="checkbox"
              checked={highlightMatchedKeywords}
              onChange={toggleHighlightKeywords}
              className="h-4 w-4 rounded border-hairline-strong text-accent focus:ring-accent"
            />
          </label>

          <KeywordChips
            matched={keywordMatch.matched}
            missing={keywordMatch.missing}
          />
        </div>
      )}
    </div>
  );
}
