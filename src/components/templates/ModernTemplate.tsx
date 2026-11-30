import { Mail, MapPin, Phone, Globe, Link2 } from 'lucide-react';
import {
  getSectionHeading,
  SharedSectionBody,
  getProfileLinkLabel,
  getTemplateTypographyStyles,
  getVisibleOrderedSections,
  normalizeExternalUrl,
  type TemplateProps,
} from './shared/SectionRenderers';

export function ModernTemplate({ data, customization }: TemplateProps) {
  const { personalInfo } = data;
  const { accentColor, showPhoto } = customization;
  const { headingFont, paddingPx, containerStyle } = getTemplateTypographyStyles(customization);
  const sections = getVisibleOrderedSections(data, customization);

  return (
    <div style={containerStyle}>
      {/* Top accent strip */}
      <div className="h-2.5 w-full" style={{ backgroundColor: accentColor }} />

      <div style={{ padding: `${paddingPx}px`, paddingTop: `${Math.max(24, paddingPx - 10)}px` }}>
        <header className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="min-w-0 flex-1">
            <h1
              className="font-bold tracking-tight text-slate-900"
              style={{ fontFamily: headingFont, fontSize: '2.1em', lineHeight: 1.15 }}
            >
              {personalInfo.fullName || 'Your Name'}
            </h1>
            {personalInfo.headline && (
              <p className="mt-1 font-semibold" style={{ color: accentColor, fontSize: '1.08em' }}>
                {personalInfo.headline}
              </p>
            )}
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[0.88em] text-slate-600">
              {personalInfo.email && (
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3 w-3" style={{ color: accentColor }} />
                  {personalInfo.email}
                </span>
              )}
              {personalInfo.phone && (
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3 w-3" style={{ color: accentColor }} />
                  {personalInfo.phone}
                </span>
              )}
              {personalInfo.location && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3 w-3" style={{ color: accentColor }} />
                  {personalInfo.location}
                </span>
              )}
              {personalInfo.website && (
                <a
                  href={normalizeExternalUrl(personalInfo.website)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline decoration-current/35 underline-offset-2"
                >
                  <Globe className="h-3 w-3" style={{ color: accentColor }} />
                  {getProfileLinkLabel(personalInfo.website, 'Portfolio')}
                </a>
              )}
              {personalInfo.linkedin && (
                <a
                  href={normalizeExternalUrl(personalInfo.linkedin)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline decoration-current/35 underline-offset-2"
                >
                  <Link2 className="h-3 w-3" style={{ color: accentColor }} />
                  {getProfileLinkLabel(personalInfo.linkedin, 'LinkedIn')}
                </a>
              )}
              {personalInfo.github && (
                <a
                  href={normalizeExternalUrl(personalInfo.github)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 underline decoration-current/35 underline-offset-2"
                >
                  <Link2 className="h-3 w-3" style={{ color: accentColor }} />
                  {getProfileLinkLabel(personalInfo.github, 'GitHub')}
                </a>
              )}
            </div>
          </div>

          {showPhoto && personalInfo.photoDataUrl && (
            <img
              src={personalInfo.photoDataUrl}
              alt={personalInfo.fullName}
              className="h-20 w-20 shrink-0 rounded-xl border-2 object-cover"
              style={{ borderColor: accentColor }}
            />
          )}
        </header>

        <div className="mt-4 space-y-4">
          {sections.map((secKey) => (
            <section key={secKey}>
              {secKey !== 'customSections' && (
                <h2
                  className="resume-section-heading relative mb-2 pl-3 text-[0.98em] font-bold uppercase tracking-wider text-slate-900"
                  style={{ fontFamily: headingFont }}
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-[0.18em] h-[0.95em] w-1 rounded-full"
                    style={{ backgroundColor: accentColor }}
                  />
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
      </div>
    </div>
  );
}
