import {
  ContactLine,
  getSectionHeading,
  SharedSectionBody,
  getTemplateTypographyStyles,
  getVisibleOrderedSections,
  type TemplateProps,
} from './shared/SectionRenderers';

export function ClassicTemplate({ data, customization }: TemplateProps) {
  const { personalInfo } = data;
  const { accentColor, showPhoto } = customization;
  const { headingFont, paddingPx, containerStyle } = getTemplateTypographyStyles(customization);
  const sections = getVisibleOrderedSections(data, customization);

  return (
    <div style={{ ...containerStyle, padding: `${paddingPx}px` }}>
      {/* Centered traditional header */}
      <header className="border-b-2 pb-3 text-center" style={{ borderColor: accentColor }}>
        {showPhoto && personalInfo.photoDataUrl && (
          <img
            src={personalInfo.photoDataUrl}
            alt={personalInfo.fullName}
            className="mx-auto mb-2.5 h-18 w-18 rounded-full border border-slate-300 object-cover"
          />
        )}
        <h1
          className="font-bold tracking-tight text-slate-900"
          style={{ fontFamily: headingFont, fontSize: '2.05em', lineHeight: 1.15 }}
        >
          {personalInfo.fullName || 'Your Name'}
        </h1>
        {personalInfo.headline && (
          <p className="mt-1 font-medium" style={{ color: accentColor, fontSize: '1.06em' }}>
            {personalInfo.headline}
          </p>
        )}
        <p className="mt-1.5 text-[0.9em] text-slate-600">
          <ContactLine data={data} separator="  |  " />
        </p>
      </header>

      <div className="mt-4 space-y-4">
        {sections.map((secKey) => (
          <section key={secKey}>
            {secKey !== 'customSections' && (
              <h2
                className="resume-section-heading mb-2 border-b border-slate-300 pb-0.5 text-[0.95em] font-bold uppercase tracking-wider"
                style={{ fontFamily: headingFont, color: accentColor }}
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
