import {
  ContactLine,
  getSectionHeading,
  SharedSectionBody,
  getTemplateTypographyStyles,
  getVisibleOrderedSections,
  type TemplateProps,
} from './shared/SectionRenderers';

export function MinimalTemplate({ data, customization }: TemplateProps) {
  const { personalInfo } = data;
  const { accentColor, showPhoto } = customization;
  const { headingFont, paddingPx, containerStyle } = getTemplateTypographyStyles(customization);
  const sections = getVisibleOrderedSections(data, customization);

  return (
    <div style={{ ...containerStyle, padding: `${paddingPx}px` }}>
      <header className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h1
            className="font-semibold tracking-tight text-slate-900"
            style={{ fontFamily: headingFont, fontSize: '2em', lineHeight: 1.15 }}
          >
            {personalInfo.fullName || 'Your Name'}
          </h1>
          {personalInfo.headline && (
            <p className="mt-0.5 text-slate-600" style={{ fontSize: '1.05em' }}>
              {personalInfo.headline}
            </p>
          )}
          <p className="mt-1.5 text-[0.88em] text-slate-500">
            <ContactLine data={data} separator="  ·  " />
          </p>
        </div>
        {showPhoto && personalInfo.photoDataUrl && (
          <img
            src={personalInfo.photoDataUrl}
            alt={personalInfo.fullName}
            className="h-16 w-16 rounded-full object-cover grayscale-[15%]"
          />
        )}
      </header>

      <div className="space-y-4">
        {sections.map((secKey) => (
          <section key={secKey} className="grid grid-cols-1 gap-1.5 sm:grid-cols-[135px_1fr] sm:gap-4">
            <div className="resume-section-heading pt-0.5">
              {secKey !== 'customSections' && (
                <h2
                  className="text-[0.84em] font-semibold uppercase tracking-widest"
                  style={{ fontFamily: headingFont, color: accentColor }}
                >
                  {getSectionHeading(secKey, customization)}
                </h2>
              )}
            </div>
            <div className="border-l border-slate-200 pl-3.5">
              <SharedSectionBody
                sectionKey={secKey}
                data={data}
                customization={customization}
                skillPillStyle="inline"
              />
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
