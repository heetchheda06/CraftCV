import { useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { COPY } from '../../content/copy';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import { Button, Input, Modal, Skeleton, Textarea } from '../../components/ui';
import { isRemoteAiConfigured, runQuickBulletEdit, writeBulletOptions } from './aiService';
import type { BulletQuickAction, CareerLevel } from './offlineHelper';

interface HelpMeWriteButtonProps {
  currentText: string;
  onApply: (nextText: string) => void;
}

export function HelpMeWriteButton({ currentText, onApply }: HelpMeWriteButtonProps) {
  const activeResume = useActiveResume();
  const aiEnabled = useResumeStore((s) => s.aiEnabled);
  const aiConsentGiven = useResumeStore((s) => s.aiConsentGiven);
  const setAiEnabled = useResumeStore((s) => s.setAiEnabled);
  const grantAiConsent = useResumeStore((s) => s.grantAiConsent);

  const [open, setOpen] = useState(false);
  const [level, setLevel] = useState<CareerLevel>('early');
  const [draftNote, setDraftNote] = useState('');
  const [options, setOptions] = useState<string[]>([]);
  const [streamingText, setStreamingText] = useState('');
  const [loading, setLoading] = useState(false);
  const [usedOffline, setUsedOffline] = useState(false);
  const [previousText, setPreviousText] = useState<string | null>(null);
  const [askingNumbers, setAskingNumbers] = useState(false);
  const [numberAnswer, setNumberAnswer] = useState('');

  const shouldUseRemote = aiEnabled && aiConsentGiven && isRemoteAiConfigured();

  const handleOpen = () => {
    setDraftNote(currentText);
    setOptions([]);
    setStreamingText('');
    setAskingNumbers(false);
    setOpen(true);
  };

  const handleWriteOptions = async () => {
    const source = draftNote.trim() || currentText.trim();
    if (!source) return;
    setLoading(true);
    setStreamingText('');
    const res = await writeBulletOptions({
      input: source,
      domain: activeResume.domain,
      level,
      useRemote: shouldUseRemote,
      onStream: (partial) => setStreamingText(partial),
    });
    setOptions(res.options);
    setUsedOffline(res.usedOffline);
    setLoading(false);
  };

  const handleQuickAction = async (action: BulletQuickAction, numDetail?: string) => {
    const source = (options[0] ?? draftNote.trim()) || currentText.trim();
    if (!source) return;
    if (action === 'numbers' && numDetail === undefined) {
      setAskingNumbers(true);
      return;
    }
    setAskingNumbers(false);
    setLoading(true);
    const res = await runQuickBulletEdit({
      bullet: source,
      action,
      domain: activeResume.domain,
      numberAnswer: numDetail,
      useRemote: shouldUseRemote,
    });
    setOptions([res.text, ...options.filter((o) => o !== res.text).slice(0, 2)]);
    setUsedOffline(res.usedOffline);
    setLoading(false);
  };

  const handleUseOption = (text: string) => {
    setPreviousText(currentText);
    onApply(text);
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        title={COPY.aiWriter.buttonTitle}
        aria-label={COPY.aiWriter.buttonTitle}
        className="ui-transition inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-control text-accent hover:bg-accent-tint cursor-pointer"
      >
        <Sparkles size={14} strokeWidth={1.5} />
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={COPY.aiWriter.title}
        subtitle={COPY.aiWriter.subtitle}
        maxWidthClass="max-w-lg"
      >
        <div className="space-y-4">
          {/* Consent prompt when remote AI is configured and not yet consented */}
          {isRemoteAiConfigured() && aiEnabled && !aiConsentGiven && (
            <div className="space-y-2 rounded-card border border-indigo-200/80 bg-accent-tint/50 p-3.5 text-[12px]">
              <p className="font-semibold text-ink-primary">{COPY.aiWriter.consentTitle}</p>
              <p className="text-ink-secondary">{COPY.aiWriter.consentBody}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Button variant="primary" size="sm" onClick={grantAiConsent}>
                  {COPY.aiWriter.consentAllow}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setAiEnabled(false)}
                >
                  {COPY.aiWriter.consentOffline}
                </Button>
              </div>
            </div>
          )}

          {/* Level selector */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12px] font-medium text-ink-secondary">
              {COPY.aiWriter.levelLabel}
            </span>
            <div className="grid grid-cols-3 gap-1 rounded-control border border-hairline bg-canvas-subtle p-0.5">
              {(['student', 'early', 'senior'] as CareerLevel[]).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setLevel(lvl)}
                  className={`rounded-[6px] px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                    level === lvl
                      ? 'bg-canvas-surface text-ink-primary shadow-2xs'
                      : 'text-ink-muted hover:text-ink-primary'
                  }`}
                >
                  {COPY.aiWriter.levels[lvl]}
                </button>
              ))}
            </div>
          </div>

          <Textarea
            label={COPY.aiWriter.inputLabel}
            rows={3}
            value={draftNote}
            onChange={(e) => setDraftNote(e.target.value)}
            placeholder={COPY.aiWriter.inputPlaceholder}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <Button
              variant="primary"
              size="sm"
              onClick={handleWriteOptions}
              disabled={loading || (!draftNote.trim() && !currentText.trim())}
            >
              <Sparkles size={13} strokeWidth={1.5} />
              {loading ? COPY.aiWriter.writing : COPY.aiWriter.writeButton}
            </Button>

            {previousText !== null && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  onApply(previousText);
                  setPreviousText(null);
                  setOpen(false);
                }}
              >
                <RotateCcw size={13} strokeWidth={1.5} />
                {COPY.aiWriter.undo}
              </Button>
            )}
          </div>

          {/* One-tap quick edits */}
          <div className="space-y-1.5 border-t border-hairline pt-3">
            <span className="block text-[11px] font-medium text-ink-muted">
              {COPY.aiWriter.quickActionsTitle}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['shorten', COPY.aiWriter.actions.shorten],
                  ['numbers', COPY.aiWriter.actions.numbers],
                  ['stronger', COPY.aiWriter.actions.stronger],
                  ['simpler', COPY.aiWriter.actions.simpler],
                ] as const
              ).map(([act, label]) => (
                <Button
                  key={act}
                  variant="secondary"
                  size="sm"
                  disabled={loading || (!draftNote.trim() && !currentText.trim())}
                  onClick={() => void handleQuickAction(act)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </div>

          {askingNumbers && (
            <div className="flex items-end gap-2 rounded-control border border-hairline bg-canvas-subtle/60 p-3">
              <Input
                label={COPY.aiWriter.numbersPrompt}
                value={numberAnswer}
                onChange={(e) => setNumberAnswer(e.target.value)}
                placeholder={COPY.aiWriter.numbersPlaceholder}
                wrapperClassName="flex-1"
              />
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  void handleQuickAction('numbers', numberAnswer);
                  setNumberAnswer('');
                }}
              >
                {COPY.aiWriter.numbersApply}
              </Button>
            </div>
          )}

          {/* Loading shimmer */}
          {loading && (
            <div className="space-y-2">
              {streamingText ? (
                <p className="rounded-control border border-hairline bg-canvas-subtle p-3 text-[12px] text-ink-secondary">
                  {streamingText}
                </p>
              ) : (
                <>
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </>
              )}
            </div>
          )}

          {/* Compare Before / After & 3 options */}
          {!loading && options.length > 0 && (
            <div className="space-y-2.5 border-t border-hairline pt-3">
              {currentText.trim() && (
                <div className="rounded-control bg-canvas-subtle/60 px-3 py-2 text-[12px]">
                  <span className="font-medium text-ink-muted">
                    {COPY.aiWriter.compareBefore}:{' '}
                  </span>
                  <span className="text-ink-secondary line-through">{currentText}</span>
                </div>
              )}

              <div className="space-y-2">
                {options.map((opt, idx) => (
                  <div
                    key={idx}
                    className="flex items-start justify-between gap-3 rounded-card border border-hairline bg-canvas-surface p-3"
                  >
                    <p className="text-[13px] leading-relaxed text-ink-primary">{opt}</p>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleUseOption(opt)}
                    >
                      {COPY.aiWriter.useOption}
                    </Button>
                  </div>
                ))}
              </div>

              {usedOffline && (
                <p className="text-[11px] text-ink-muted">{COPY.aiWriter.offlineNote}</p>
              )}
            </div>
          )}

          {/* Turn off AI help switch */}
          <label className="flex cursor-pointer items-center justify-between border-t border-hairline pt-3 text-[12px]">
            <div>
              <p className="font-medium text-ink-primary">{COPY.aiWriter.turnOffLabel}</p>
              <p className="text-[11px] text-ink-muted">{COPY.aiWriter.turnOffDesc}</p>
            </div>
            <input
              type="checkbox"
              checked={!aiEnabled}
              onChange={(e) => setAiEnabled(!e.target.checked)}
              className="h-4 w-4 rounded border-hairline accent-indigo-600"
            />
          </label>
        </div>
      </Modal>
    </>
  );
}
