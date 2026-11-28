import { Check, LayoutTemplate, Lock, X } from 'lucide-react';
import { TEMPLATE_REGISTRY } from '../templates/registry';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import { useAuthStore } from '../../store/useAuthStore';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';

interface TemplateGalleryModalProps {
  open: boolean;
  onClose: () => void;
}

export function TemplateGalleryModal({ open, onClose }: TemplateGalleryModalProps) {
  const activeResume = useActiveResume();
  const setTemplateId = useResumeStore((s) => s.setTemplateId);
  const authUser = useAuthStore((s) => s.user);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);

  if (!open) return null;

  const handleSelectTemplate = (tplId: typeof activeResume.customization.templateId, tplName: string) => {
    if (!authUser) {
      openAuthModal({
        message: `Please log in first to use the ${tplName} template.`,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-label="Choose a resume or CV template"
        className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <LayoutTemplate className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Choose Your Template
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch freely with 1 click — your content and sections stay intact.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close template gallery"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!authUser && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-6 py-2.5 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
            <span className="inline-flex items-center gap-1.5 font-medium">
              <Lock className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
              Please sign in first to select and apply any template.
            </span>
            <button
              type="button"
              onClick={() =>
                openAuthModal({
                  message: 'Sign in or create an account to unlock all 8 templates.',
                })
              }
              className="rounded-lg bg-amber-600 px-3 py-1 text-[11px] font-semibold text-white hover:bg-amber-700"
            >
              Sign In Now
            </button>
          </div>
        )}

        <div className="custom-scrollbar grid gap-5 overflow-y-auto p-6 sm:grid-cols-2 lg:grid-cols-4">
          {TEMPLATE_REGISTRY.map((tpl) => {
            const isSelected = activeResume.customization.templateId === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleSelectTemplate(tpl.id, tpl.name)}
                className={`group flex flex-col overflow-hidden rounded-xl border text-left transition ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-600/30 dark:bg-indigo-950/30'
                    : 'border-slate-200 bg-white hover:border-indigo-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                {/* Live miniature preview */}
                <div className="relative h-56 w-full overflow-hidden border-b border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
                  <div
                    className="pointer-events-none origin-top-left bg-white shadow-xs"
                    style={{
                      width: '794px',
                      height: '1123px',
                      transform: 'scale(0.28)',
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
                    <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
                      <Check className="h-3 w-3" />
                      Active
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                      {tpl.name}
                    </span>
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {tpl.badge}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-snug text-slate-500 dark:text-slate-400">
                    {tpl.description}
                  </p>
                  <p className="mt-auto pt-2 text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                    Best for: {tpl.bestFor}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
