import {
  getSectionHeading,
  SharedSectionBody,
  getProfileLinkLabel,
  getTemplateTypographyStyles,
  getVisibleOrderedSections,
  normalizeExternalUrl,
  type TemplateProps,
} from './shared/SectionRenderers';

export function ExecutiveTemplate({ data, customization }: TemplateProps) {
  const { personalInfo } = data;
  const { accentColor, showPhoto } = customization;
  const { headingFont, paddingPx, containerStyle } = getTemplateTypographyStyles(customization);
  const sections = getVisibleOrderedSections(data, customization);

  const hasContact = Boolean(
    personalInfo.email ||
      personalInfo.phone ||
      personalInfo.location ||
      personalInfo.website ||
      personalInfo.linkedin ||
      personalInfo.github
  );

  return (
    <div style={containerStyle}>
      {/* Rich executive header block */}
      <header
        className="text-white"
        style={{
          backgroundColor: accentColor,
          padding: `${Math.max(24, paddingPx - 12)}px ${paddingPx}px`,
        }}
      >
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1
              className="font-bold tracking-tight"
              style={{ fontFamily: headingFont, fontSize: '2.15em', lineHeight: 1.15 }}
            >
              {personalInfo.fullName || 'Your Name'}
            </h1>
            {personalInfo.headline && (
              <p className="mt-1 text-[1.06em] font-medium text-white/90">
                {personalInfo.headline}
              </p>
            )}
          </div>
          {showPhoto && personalInfo.photoDataUrl && (
            <img
              src={personalInfo.photoDataUrl}
              alt={personalInfo.fullName}
              className="h-18 w-18 shrink-0 rounded-lg border-2 border-white/50 object-cover"
            />
          )}
        </div>

        {hasContact && (
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 border-t border-white/20 pt-2.5 text-[0.88em] text-white/90">
            {personalInfo.email && <span>{personalInfo.email}</span>}
            {personalInfo.phone && <span>{personalInfo.phone}</span>}
            {personalInfo.location && <span>{personalInfo.location}</span>}
            {personalInfo.website && (
              <a
                href={normalizeExternalUrl(personalInfo.website)}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-white/50 underline-offset-2"
              >
                {getProfileLinkLabel(personalInfo.website, 'Portfolio')}
              </a>
            )}
            {personalInfo.linkedin && (
              <a
                href={normalizeExternalUrl(personalInfo.linkedin)}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-white/50 underline-offset-2"
              >
                {getProfileLinkLabel(personalInfo.linkedin, 'LinkedIn')}
              </a>
            )}
            {personalInfo.github && (
              <a
                href={normalizeExternalUrl(personalInfo.github)}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-white/50 underline-offset-2"
              >
                {getProfileLinkLabel(personalInfo.github, 'GitHub')}
              </a>
            )}
          </div>
        )}
      </header>

      <div className="space-y-4" style={{ padding: `${paddingPx}px`, paddingTop: '22px' }}>
        {sections.map((secKey) => (
          <section key={secKey}>
            {secKey !== 'customSections' && (
              <h2
                className="resume-section-heading mb-2 border-b-2 pb-0.5 text-[0.95em] font-bold uppercase tracking-wider"
                style={{ fontFamily: headingFont, color: accentColor, borderColor: `${accentColor}40` }}
              >
                {getSectionHeading(secKey, customization)}
              </h2>
            )}
            <SharedSectionBody
              sectionKey={secKey}
              data={data}
              customization={customization}
              skillPillStyle="inline"
            />
          </section>
        ))}
      </div>
    </div>
  );
}
