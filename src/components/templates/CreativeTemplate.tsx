import { Mail, MapPin, Phone, Globe, Link2 } from 'lucide-react';
import type { OrderableSectionKey } from '../../types/resume';
import {
  getSectionHeading,
  SharedSectionBody,
  getProfileLinkLabel,
  getTemplateTypographyStyles,
  getVisibleOrderedSections,
  normalizeExternalUrl,
  type TemplateProps,
} from './shared/SectionRenderers';

const SIDEBAR_SECTIONS = new Set<OrderableSectionKey>([
  'skills',
  'certifications',
  'languages',
  'hobbies',
  'references',
]);

export function CreativeTemplate({ data, customization }: TemplateProps) {
  const { personalInfo } = data;
  const { accentColor, showPhoto } = customization;
  const { headingFont, paddingPx, containerStyle } = getTemplateTypographyStyles(customization);
  const visibleSections = getVisibleOrderedSections(data, customization);

  const sidebarSections = visibleSections.filter((s) => SIDEBAR_SECTIONS.has(s));
  const mainSections = visibleSections.filter((s) => !SIDEBAR_SECTIONS.has(s));

  const sidebarPad = Math.max(22, paddingPx - 16);

  return (
    <div
      className="grid min-h-full grid-cols-[245px_1fr]"
      style={containerStyle}
    >
      {/* Left Tinted Sidebar */}
      <aside
        className="border-r border-slate-200/80"
        style={{
          backgroundColor: `${accentColor}0D`,
          padding: `${paddingPx}px ${sidebarPad}px`,
        }}
      >
        {showPhoto && personalInfo.photoDataUrl && (
          <img
            src={personalInfo.photoDataUrl}
            alt={personalInfo.fullName}
            className="mx-auto mb-4 h-24 w-24 rounded-2xl border-2 object-cover shadow-xs"
            style={{ borderColor: accentColor }}
          />
        )}

        <div className="mb-5 space-y-1.5 text-[0.86em] text-slate-700">
          <h2
            className="mb-2 text-[0.92em] font-bold uppercase tracking-wider"
            style={{ fontFamily: headingFont, color: accentColor }}
          >
            Contact
          </h2>
          {personalInfo.email && (
            <div className="flex items-start gap-1.5 break-all">
              <Mail className="mt-0.5 h-3 w-3 shrink-0" style={{ color: accentColor }} />
              <span>{personalInfo.email}</span>
            </div>
          )}
          {personalInfo.phone && (
            <div className="flex items-start gap-1.5">
              <Phone className="mt-0.5 h-3 w-3 shrink-0" style={{ color: accentColor }} />
              <span>{personalInfo.phone}</span>
            </div>
          )}
          {personalInfo.location && (
            <div className="flex items-start gap-1.5">
              <MapPin className="mt-0.5 h-3 w-3 shrink-0" style={{ color: accentColor }} />
              <span>{personalInfo.location}</span>
            </div>
          )}
          {personalInfo.website && (
            <div className="flex items-start gap-1.5">
              <Globe className="mt-0.5 h-3 w-3 shrink-0" style={{ color: accentColor }} />
              <a
                href={normalizeExternalUrl(personalInfo.website)}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-current/35 underline-offset-2"
              >
                {getProfileLinkLabel(personalInfo.website, 'Portfolio')}
              </a>
            </div>
          )}
          {personalInfo.linkedin && (
            <div className="flex items-start gap-1.5">
              <Link2 className="mt-0.5 h-3 w-3 shrink-0" style={{ color: accentColor }} />
              <a
                href={normalizeExternalUrl(personalInfo.linkedin)}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-current/35 underline-offset-2"
              >
                {getProfileLinkLabel(personalInfo.linkedin, 'LinkedIn')}
              </a>
            </div>
          )}
          {personalInfo.github && (
            <div className="flex items-start gap-1.5">
              <Link2 className="mt-0.5 h-3 w-3 shrink-0" style={{ color: accentColor }} />
              <a
                href={normalizeExternalUrl(personalInfo.github)}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-current/35 underline-offset-2"
              >
                {getProfileLinkLabel(personalInfo.github, 'GitHub')}
              </a>
            </div>
          )}
        </div>

        <div className="space-y-4">
          {sidebarSections.map((secKey) => (
            <section key={secKey}>
              <h2
                className="resume-section-heading mb-1.5 border-b pb-0.5 text-[0.9em] font-bold uppercase tracking-wider"
                style={{ fontFamily: headingFont, color: accentColor, borderColor: `${accentColor}30` }}
              >
                {getSectionHeading(secKey, customization)}
              </h2>
              <div className="text-[0.92em]">
                <SharedSectionBody
                  sectionKey={secKey}
                  data={data}
                  customization={customization}
                  skillPillStyle="pill"
                />
              </div>
            </section>
          ))}
        </div>
      </aside>

      {/* Right Main Column */}
      <main style={{ padding: `${paddingPx}px ${Math.max(26, paddingPx - 8)}px` }}>
        <header className="mb-5 border-b-2 pb-3" style={{ borderColor: accentColor }}>
          <h1
            className="font-bold tracking-tight text-slate-900"
            style={{ fontFamily: headingFont, fontSize: '2.05em', lineHeight: 1.15 }}
          >
            {personalInfo.fullName || 'Your Name'}
          </h1>
          {personalInfo.headline && (
            <p className="mt-1 font-semibold" style={{ color: accentColor, fontSize: '1.06em' }}>
              {personalInfo.headline}
            </p>
          )}
        </header>

        <div className="space-y-4">
          {mainSections.map((secKey) => (
            <section key={secKey}>
              {secKey !== 'customSections' && (
                <h2
                  className="resume-section-heading mb-2 text-[0.98em] font-bold uppercase tracking-wider"
                  style={{ fontFamily: headingFont, color: accentColor }}
                >
                  {getSectionHeading(secKey, customization)}
                </h2>
              )}
              <SharedSectionBody
                sectionKey={secKey}
                data={data}
                customization={customization}
                skillPillStyle="pill"
              />
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
