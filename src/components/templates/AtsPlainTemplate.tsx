import {
  ContactLine,
  getSectionHeading,
  SharedSectionBody,
  getTemplateTypographyStyles,
  getVisibleOrderedSections,
  type TemplateProps,
} from './shared/SectionRenderers';

/**
 * ATS-Plain Template: Single-column, high-contrast black/slate text, zero
 * decorative icons or sidebars, maximum compatibility with automated parsers.
 */
export function AtsPlainTemplate({ data, customization }: TemplateProps) {
  const { personalInfo } = data;
  const { headingFont, paddingPx, containerStyle } = getTemplateTypographyStyles(customization);
  const sections = getVisibleOrderedSections(data, customization);

  return (
    <div style={{ ...containerStyle, padding: `${paddingPx}px`, color: '#0f172a' }}>
      <header className="mb-3 border-b border-slate-900 pb-2.5">
        <h1
          className="font-bold text-slate-950"
          style={{ fontFamily: headingFont, fontSize: '1.9em', lineHeight: 1.15 }}
        >
          {personalInfo.fullName || 'Your Name'}
        </h1>
        {personalInfo.headline && (
          <p className="mt-0.5 text-[1em] font-medium text-slate-800">{personalInfo.headline}</p>
        )}
        <p className="mt-1 text-[0.9em] text-slate-700">
          <ContactLine data={data} separator=" | " />
        </p>
      </header>

      <div className="space-y-3.5">
        {sections.map((secKey) => (
          <section key={secKey}>
            {secKey !== 'customSections' && (
              <h2
                className="resume-section-heading mb-1.5 border-b border-slate-400 pb-0.5 text-[0.96em] font-bold uppercase tracking-wide text-slate-950"
                style={{ fontFamily: headingFont }}
              >
                {getSectionHeading(secKey, customization)}
              </h2>
            )}
            <SharedSectionBody
              sectionKey={secKey}
              data={data}
              customization={customization}
              variant="ats"
              skillPillStyle="plain"
            />
          </section>
        ))}
      </div>
    </div>
  );
}
