import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, Trash2, User } from 'lucide-react';
import { COPY } from '../../../content/copy';
import { personalInfoSchema } from '../../../schemas/resumeSchema';
import { getDomainPreset } from '../../../data/domains';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { PersonalInfo } from '../../../types/resume';
import { Input } from '../../ui';

export function PersonalInfoForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const updateCustomization = useResumeStore((s) => s.updateCustomization);
  const preset = getDomainPreset(activeResume.domain);

  const {
    register,
    watch,
    reset,
    setValue,
    formState: { errors },
  } = useForm<PersonalInfo>({
    resolver: zodResolver(personalInfoSchema),
    mode: 'onChange',
    defaultValues: activeResume.data.personalInfo,
  });

  const lastSyncedJsonRef = useRef<string>(JSON.stringify(activeResume.data.personalInfo));

  useEffect(() => {
    const incomingJson = JSON.stringify(activeResume.data.personalInfo);
    if (incomingJson !== lastSyncedJsonRef.current) {
      lastSyncedJsonRef.current = incomingJson;
      reset(activeResume.data.personalInfo);
    }
  }, [activeResume.id, activeResume.data.personalInfo, reset]);

  useEffect(() => {
    const subscription = watch((values) => {
      const next: PersonalInfo = {
        fullName: values.fullName ?? '',
        headline: values.headline ?? '',
        email: values.email ?? '',
        phone: values.phone ?? '',
        location: values.location ?? '',
        website: values.website ?? '',
        linkedin: values.linkedin ?? '',
        github: values.github ?? '',
        photoDataUrl: values.photoDataUrl,
      };
      lastSyncedJsonRef.current = JSON.stringify(next);
      updateSectionData('personalInfo', next);
    });
    return () => subscription.unsubscribe();
  }, [watch, updateSectionData]);

  const photoDataUrl = watch('photoDataUrl');

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert(COPY.forms.personalInfo.photoTooLarge);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : undefined;
      setValue('photoDataUrl', result, { shouldDirty: true });
      if (result) {
        updateCustomization({ showPhoto: true });
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
      {/* Dashed Glass Photo Drop Zone */}
      <div className="group flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-slate-300/90 bg-white/60 p-3.5 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-400 hover:bg-indigo-50/40 dark:border-white/15 dark:bg-white/5 dark:hover:border-indigo-400/60">
        <div className="flex items-center gap-3">
          {photoDataUrl ? (
            <img
              src={photoDataUrl}
              alt={COPY.forms.personalInfo.photoAlt}
              className="h-11 w-11 rounded-full border border-white/80 object-cover shadow-sm"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-dashed border-indigo-300 bg-white/80 text-indigo-500 dark:border-indigo-400/40 dark:bg-white/5 dark:text-indigo-300">
              <User size={18} strokeWidth={1.6} />
            </div>
          )}
          <div>
            <p className="text-[13px] font-semibold text-slate-900 dark:text-white">
              {COPY.forms.personalInfo.photoLabel}{' '}
              <span className="text-[12px] font-normal text-slate-500 dark:text-slate-400">
                ({COPY.common.optional})
              </span>
            </p>
            <p className="text-[12px] text-slate-500 dark:text-slate-400">
              {COPY.forms.personalInfo.photoHelp}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <label className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-white/80 bg-white/85 px-3 text-[12px] font-semibold text-slate-800 shadow-2xs transition-all hover:bg-gradient-to-r hover:from-indigo-600 hover:to-violet-600 hover:text-white hover:border-transparent dark:border-white/15 dark:bg-white/10 dark:text-white">
            <Camera size={14} strokeWidth={1.6} />
            {photoDataUrl ? COPY.forms.personalInfo.changePhoto : COPY.forms.personalInfo.uploadPhoto}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handlePhotoUpload}
              className="sr-only"
            />
          </label>

          {photoDataUrl && (
            <>
              <button
                type="button"
                onClick={() => updateCustomization({ showPhoto: !activeResume.customization.showPhoto })}
                className="ui-transition h-8 rounded-control border border-hairline bg-canvas-surface px-2.5 text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle cursor-pointer"
              >
                {activeResume.customization.showPhoto
                  ? COPY.forms.personalInfo.showPhoto
                  : COPY.forms.personalInfo.hidePhoto}
              </button>
              <button
                type="button"
                onClick={() => {
                  setValue('photoDataUrl', undefined);
                  updateCustomization({ showPhoto: false });
                }}
                aria-label={COPY.forms.personalInfo.removePhotoAria}
                className="ui-transition inline-flex h-8 w-8 items-center justify-center rounded-control text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 cursor-pointer"
              >
                <Trash2 size={14} strokeWidth={1.5} />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          id="fullName"
          label={
            <>
              {COPY.forms.personalInfo.fullName} <span className="text-red-500">*</span>
            </>
          }
          placeholder={COPY.forms.personalInfo.fullNamePlaceholder}
          error={errors.fullName?.message}
          wrapperClassName="sm:col-span-2"
          {...register('fullName')}
        />

        <Input
          id="headline"
          label={COPY.forms.personalInfo.headline}
          placeholder={preset.placeholders.headline}
          error={errors.headline?.message}
          wrapperClassName="sm:col-span-2"
          {...register('headline')}
        />

        <Input
          id="email"
          type="email"
          label={COPY.forms.personalInfo.email}
          placeholder={COPY.forms.personalInfo.emailPlaceholder}
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          id="phone"
          type="tel"
          label={COPY.forms.personalInfo.phone}
          placeholder={COPY.forms.personalInfo.phonePlaceholder}
          {...register('phone')}
        />

        <Input
          id="location"
          label={COPY.forms.personalInfo.location}
          placeholder={COPY.forms.personalInfo.locationPlaceholder}
          {...register('location')}
        />

        <Input
          id="website"
          label={COPY.forms.personalInfo.website}
          placeholder={COPY.forms.personalInfo.websitePlaceholder}
          error={errors.website?.message}
          {...register('website')}
        />

        <Input
          id="linkedin"
          label={COPY.forms.personalInfo.linkedin}
          placeholder={COPY.forms.personalInfo.linkedinPlaceholder}
          {...register('linkedin')}
        />

        <Input
          id="github"
          label={`${COPY.forms.personalInfo.github} (${COPY.common.optional})`}
          placeholder={COPY.forms.personalInfo.githubPlaceholder}
          error={errors.github?.message}
          {...register('github')}
        />
      </div>
    </form>
  );
}
