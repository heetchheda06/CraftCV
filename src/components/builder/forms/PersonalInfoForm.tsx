import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, Trash2, User } from 'lucide-react';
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
      alert('Please choose an image smaller than 2 MB.');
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
      {/* Compact Photo Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-hairline bg-canvas-subtle/50 p-3">
        <div className="flex items-center gap-3">
          {photoDataUrl ? (
            <img
              src={photoDataUrl}
              alt="Profile preview"
              className="h-11 w-11 rounded-full border border-hairline object-cover"
            />
          ) : (
            <div className="flex h-11 w-11 items-center justify-center rounded-full border border-dashed border-hairline-strong bg-canvas-surface text-ink-muted">
              <User size={18} strokeWidth={1.5} />
            </div>
          )}
          <div>
            <p className="text-[13px] font-medium text-ink-primary">
              Photo <span className="text-[12px] font-normal text-ink-muted">(optional)</span>
            </p>
            <p className="text-[12px] text-ink-muted">
              Skip for strict US ATS resumes.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <label className="ui-transition inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-control border border-hairline bg-canvas-surface px-2.5 text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary">
            <Camera size={14} strokeWidth={1.5} />
            {photoDataUrl ? 'Change' : 'Upload'}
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
                {activeResume.customization.showPhoto ? 'Shown' : 'Hidden'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setValue('photoDataUrl', undefined);
                  updateCustomization({ showPhoto: false });
                }}
                aria-label="Remove photo"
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
              Full name <span className="text-red-500">*</span>
            </>
          }
          placeholder="e.g., Jordan Taylor"
          error={errors.fullName?.message}
          wrapperClassName="sm:col-span-2"
          {...register('fullName')}
        />

        <Input
          id="headline"
          label="Headline / title"
          placeholder={preset.placeholders.headline}
          error={errors.headline?.message}
          wrapperClassName="sm:col-span-2"
          {...register('headline')}
        />

        <Input
          id="email"
          type="email"
          label="Email"
          placeholder="name@example.com"
          error={errors.email?.message}
          {...register('email')}
        />

        <Input
          id="phone"
          type="tel"
          label="Phone"
          placeholder="(555) 234-5678"
          {...register('phone')}
        />

        <Input
          id="location"
          label="Location"
          placeholder="Chicago, IL"
          {...register('location')}
        />

        <Input
          id="website"
          label="Website / portfolio"
          placeholder="yourportfolio.com"
          error={errors.website?.message}
          {...register('website')}
        />

        <Input
          id="linkedin"
          label="LinkedIn"
          placeholder="linkedin.com/in/yourname"
          {...register('linkedin')}
        />

        <Input
          id="github"
          label="GitHub (optional)"
          placeholder="github.com/username"
          error={errors.github?.message}
          {...register('github')}
        />
      </div>
    </form>
  );
}
