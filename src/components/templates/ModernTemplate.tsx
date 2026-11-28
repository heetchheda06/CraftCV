import { Mail, MapPin, Phone, Globe, Link2 } from 'lucide-react';
import {
  DEFAULT_SECTION_HEADINGS,
  SharedSectionBody,
  getTemplateTypographyStyles,
  getVisibleOrderedSections,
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
                <span className="inline-flex items-center gap-1">
                  <Globe className="h-3 w-3" style={{ color: accentColor }} />
                  {personalInfo.website}
                </span>
              )}
              {personalInfo.linkedin && (
                <span className="inline-flex items-center gap-1">
                  <Link2 className="h-3 w-3" style={{ color: accentColor }} />
                  {personalInfo.linkedin}
                </span>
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
                <div className="resume-section-heading mb-2 flex items-center gap-2">
                  <span
                    className="h-3.5 w-1 rounded-full"
                    style={{ backgroundColor: accentColor }}
                  />
                  <h2
                    className="text-[0.98em] font-bold uppercase tracking-wider text-slate-900"
                    style={{ fontFamily: headingFont }}
                  >
                    {DEFAULT_SECTION_HEADINGS[secKey]}
                  </h2>
                </div>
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
