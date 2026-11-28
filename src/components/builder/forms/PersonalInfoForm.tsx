import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Camera, Trash2, User } from 'lucide-react';
import { personalInfoSchema } from '../../../schemas/resumeSchema';
import { getDomainPreset } from '../../../data/domains';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { PersonalInfo } from '../../../types/resume';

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

  // Reset form only on resume switch or external data load (Load Example / Clear / Cloud Merge)
  useEffect(() => {
    const incomingJson = JSON.stringify(activeResume.data.personalInfo);
    if (incomingJson !== lastSyncedJsonRef.current) {
      lastSyncedJsonRef.current = incomingJson;
      reset(activeResume.data.personalInfo);
    }
  }, [activeResume.id, activeResume.data.personalInfo, reset]);

  // Live sync every keystroke to Zustand store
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

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

  return (
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
      {/* Optional Photo Upload */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="flex items-center gap-3">
          {photoDataUrl ? (
            <img
              src={photoDataUrl}
              alt="Profile preview"
              className="h-14 w-14 rounded-full border border-slate-200 object-cover dark:border-slate-700"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-slate-300 bg-white text-slate-400 dark:border-slate-700 dark:bg-slate-800">
              <User className="h-6 w-6" />
            </div>
          )}
          <div>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              Profile Photo <span className="text-xs font-normal text-slate-500">(Optional)</span>
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Recommended for international CVs or creative portfolios; omit for US/ATS-strict resumes.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700">
            <Camera className="h-3.5 w-3.5" />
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
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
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
                className="rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="fullName" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Full Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            placeholder="e.g., Jordan Taylor"
            className={inputClass}
            {...register('fullName')}
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.fullName.message}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="headline" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Professional Title / Headline
          </label>
          <input
            id="headline"
            type="text"
            placeholder={preset.placeholders.headline}
            className={inputClass}
            {...register('headline')}
          />
          {errors.headline && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.headline.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Email Address
          </label>
          <input
            id="email"
            type="email"
            placeholder="name@example.com"
            className={inputClass}
            {...register('email')}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="phone" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Phone Number
          </label>
          <input
            id="phone"
            type="tel"
            placeholder="(555) 234-5678"
            className={inputClass}
            {...register('phone')}
          />
        </div>

        <div>
          <label htmlFor="location" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            City, State / Country
          </label>
          <input
            id="location"
            type="text"
            placeholder="e.g., Chicago, IL"
            className={inputClass}
            {...register('location')}
          />
        </div>

        <div>
          <label htmlFor="website" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Website or Portfolio URL
          </label>
          <input
            id="website"
            type="text"
            placeholder="e.g., yourportfolio.com"
            className={inputClass}
            {...register('website')}
          />
          {errors.website && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.website.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="linkedin" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            LinkedIn / Professional Profile
          </label>
          <input
            id="linkedin"
            type="text"
            placeholder="e.g., linkedin.com/in/yourname"
            className={inputClass}
            {...register('linkedin')}
          />
        </div>

        <div>
          <label htmlFor="github" className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            GitHub / Secondary Profile <span className="font-normal text-slate-400">(Optional)</span>
          </label>
          <input
            id="github"
            type="text"
            placeholder="e.g., github.com/username"
            className={inputClass}
            {...register('github')}
          />
          {errors.github && (
            <p className="mt-1 text-xs text-rose-600 dark:text-rose-400">{errors.github.message}</p>
          )}
        </div>
      </div>
    </form>
  );
}
