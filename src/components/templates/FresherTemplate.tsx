import {
  ContactLine,
  getSectionHeading,
  SharedSectionBody,
  getTemplateTypographyStyles,
  getVisibleOrderedSections,
  type TemplateProps,
} from './shared/SectionRenderers';

export function FresherTemplate({ data, customization }: TemplateProps) {
  const { personalInfo } = data;
  const { accentColor, showPhoto } = customization;
  const { headingFont, paddingPx, containerStyle } = getTemplateTypographyStyles(customization);
  const sections = getVisibleOrderedSections(data, customization);

  return (
    <div style={{ ...containerStyle, padding: `${paddingPx}px` }}>
      {/* Soft tinted student-friendly header card */}
      <header
        className="mb-4 flex items-center justify-between gap-4 rounded-xl p-4"
        style={{ backgroundColor: `${accentColor}10`, borderLeft: `4px solid ${accentColor}` }}
      >
        <div>
          <h1
            className="font-bold tracking-tight text-slate-900"
            style={{ fontFamily: headingFont, fontSize: '1.98em', lineHeight: 1.15 }}
          >
            {personalInfo.fullName || 'Your Name'}
          </h1>
          {personalInfo.headline && (
            <p className="mt-0.5 font-semibold" style={{ color: accentColor, fontSize: '1.02em' }}>
              {personalInfo.headline}
            </p>
          )}
          <p className="mt-1.5 text-[0.88em] text-slate-600">
            <ContactLine data={data} separator="  •  " />
          </p>
        </div>
        {showPhoto && personalInfo.photoDataUrl && (
          <img
            src={personalInfo.photoDataUrl}
            alt={personalInfo.fullName}
            className="h-18 w-18 shrink-0 rounded-full border-2 object-cover"
            style={{ borderColor: accentColor }}
          />
        )}
      </header>

      <div className="space-y-4">
        {sections.map((secKey) => (
          <section key={secKey}>
            {secKey !== 'customSections' && (
              <h2
                className="resume-section-heading mb-2 flex items-center gap-2 text-[0.96em] font-bold uppercase tracking-wider"
                style={{ fontFamily: headingFont, color: accentColor }}
              >
                <span>{getSectionHeading(secKey, customization)}</span>
                <span className="h-px flex-1 bg-slate-200" />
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
  );
}
