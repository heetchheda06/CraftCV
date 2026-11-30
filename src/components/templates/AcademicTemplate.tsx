import {
  ContactLine,
  getSectionHeading,
  SharedSectionBody,
  getTemplateTypographyStyles,
  getVisibleOrderedSections,
  type TemplateProps,
} from './shared/SectionRenderers';

export function AcademicTemplate({ data, customization }: TemplateProps) {
  const { personalInfo } = data;
  const { accentColor, showPhoto } = customization;
  const { headingFont, paddingPx, containerStyle } = getTemplateTypographyStyles(customization);
  const sections = getVisibleOrderedSections(data, customization);

  return (
    <div style={{ ...containerStyle, padding: `${paddingPx}px` }}>
      <header className="mb-4 flex items-start justify-between gap-4 border-b border-slate-400 pb-3">
        <div>
          <h1
            className="font-bold text-slate-900"
            style={{ fontFamily: headingFont, fontSize: '1.95em', lineHeight: 1.2 }}
          >
            {personalInfo.fullName || 'Your Name'}
          </h1>
          {personalInfo.headline && (
            <p className="mt-0.5 text-[1.02em] font-medium text-slate-700">
              {personalInfo.headline}
            </p>
          )}
          <p className="mt-1.5 text-[0.88em] text-slate-600">
            <ContactLine data={data} separator="  ·  " />
          </p>
        </div>
        {showPhoto && personalInfo.photoDataUrl && (
          <img
            src={personalInfo.photoDataUrl}
            alt={personalInfo.fullName}
            className="h-18 w-18 rounded border border-slate-300 object-cover"
          />
        )}
      </header>

      <div className="space-y-4">
        {sections.map((secKey) => (
          <section key={secKey}>
            {secKey !== 'customSections' && (
              <h2
                className="resume-section-heading mb-2 border-b border-slate-200 pb-0.5 text-[1em] font-bold tracking-wide"
                style={{ fontFamily: headingFont, color: accentColor }}
              >
                {getSectionHeading(secKey, customization)}
              </h2>
            )}
            <SharedSectionBody
              sectionKey={secKey}
              data={data}
              customization={customization}
              variant="academic"
              skillPillStyle="inline"
            />
          </section>
        ))}
      </div>
    </div>
  );
}
