import { Check, Lock } from 'lucide-react';
import { COPY } from '../../content/copy';
import { TEMPLATE_REGISTRY } from '../templates/registry';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import { useAuthStore } from '../../store/useAuthStore';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import { Button, Modal } from '../ui';

interface TemplateGalleryModalProps {
  open: boolean;
  onClose: () => void;
}

export function TemplateGalleryModal({ open, onClose }: TemplateGalleryModalProps) {
  const activeResume = useActiveResume();
  const setTemplateId = useResumeStore((s) => s.setTemplateId);
  const authUser = useAuthStore((s) => s.user);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);

  const handleSelectTemplate = (
    tplId: typeof activeResume.customization.templateId,
    tplName: string,
  ) => {
    if (!authUser) {
      openAuthModal({
        message: COPY.designs.signInForDesign(tplName),
        onAfterAuth: () => {
          setTemplateId(tplId);
          onClose();
        },
      });
      return;
    }
    setTemplateId(tplId);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={COPY.designs.modalTitle}
      subtitle={COPY.designs.modalSubtitle}
      maxWidthClass="max-w-4xl"
    >
      <div className="space-y-4">
        {!authUser && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-amber-200/80 bg-amber-50/60 px-3.5 py-2 text-[12px] text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Lock size={14} strokeWidth={1.5} />
              {COPY.designs.signInBanner}
            </span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() =>
                openAuthModal({
                  message: COPY.designs.signInPrompt,
                })
              }
            >
              {COPY.common.signIn}
            </Button>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4">
          {TEMPLATE_REGISTRY.map((tpl) => {
            const isSelected = activeResume.customization.templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleSelectTemplate(tpl.id, tpl.name)}
                className={`group flex flex-col overflow-hidden rounded-3xl border text-left backdrop-blur-md transition-all duration-200 hover:-translate-y-1 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 ${
                  isSelected
                    ? 'border-indigo-400 bg-indigo-50/70 ring-2 ring-indigo-500/35 shadow-[0_16px_40px_-14px_rgba(99,102,241,0.38)] dark:border-indigo-400/70 dark:bg-indigo-950/40'
                    : 'border-white/70 bg-white/70 shadow-sm hover:border-indigo-300/80 hover:shadow-[0_14px_34px_-12px_rgba(79,70,229,0.22)] dark:border-white/10 dark:bg-white/5'
                }`}
                title={`${tpl.name} — ${tpl.description}`}
              >
                <div className="relative h-44 w-full overflow-hidden border-b border-hairline bg-canvas-preview">
                  <div
                    className="pointer-events-none origin-top-left bg-white"
                    style={{
                      width: '794px',
                      height: '1123px',
                      transform: 'scale(0.24)',
                    }}
                  >
                    <TemplateRenderer
                      data={activeResume.data}
                      customization={{
                        ...activeResume.customization,
                        templateId: tpl.id,
                      }}
                      mode={activeResume.mode}
                    />
                  </div>

                  {isSelected && (
                    <span className="absolute right-2 top-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white">
                      <Check size={12} strokeWidth={2} />
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between gap-1.5 px-2.5 py-2">
                  <span className="truncate text-[13px] font-medium text-ink-primary">
                    {tpl.name}
                  </span>
                  <span className="shrink-0 text-[11px] text-ink-muted">{tpl.badge}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
