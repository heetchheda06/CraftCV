import {
  createContext,
  useContext,
  type CSSProperties,
  type ComponentType,
  type ReactNode,
} from 'react';

const HighlightKeywordsContext = createContext<string[]>([]);

export function HighlightKeywordsProvider({
  terms,
  children,
}: {
  terms: string[];
  children: ReactNode;
}) {
  return (
    <HighlightKeywordsContext.Provider value={terms}>
      {children}
    </HighlightKeywordsContext.Provider>
  );
}

function HighlightText({ text }: { text: string }) {
  const terms = useContext(HighlightKeywordsContext);
  if (!terms || terms.length === 0 || !text) {
    return <>{text}</>;
  }

  const escaped = terms
    .filter((t) => t.trim().length >= 2)
    .sort((a, b) => b.length - a.length)
    .slice(0, 30)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (escaped.length === 0) return <>{text}</>;

  const regex = new RegExp(`\\b(${escaped.join('|')})\\b`, 'gi');
  const parts = text.split(regex);
  if (parts.length <= 1) return <>{text}</>;

  const lowerSet = new Set(terms.map((t) => t.toLowerCase()));

  return (
    <>
      {parts.map((part, idx) =>
        lowerSet.has(part.toLowerCase()) ? (
          <mark
            key={idx}
            className="rounded bg-teal-100 px-0.5 text-slate-900 print:bg-transparent"
          >
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        )
      )}
    </>
  );
}
import {
  FONT_PAIRINGS,
  FONT_SIZE_SCALES,
  LINE_SPACING_SCALES,
  MARGIN_SCALES,
} from '../../../data/customizationOptions';
import type {
  DocumentMode,
  OrderableSectionKey,
  ResumeCustomization,
  ResumeData,
  TemplateId,
} from '../../../types/resume';
import { formatDateRange, formatResumeDate } from '../../../utils/dateFormat';

export interface TemplateProps {
  data: ResumeData;
  customization: ResumeCustomization;
  mode: DocumentMode;
}

export interface TemplateDefinition {
  id: TemplateId;
  name: string;
  badge: string;
  description: string;
  bestFor: string;
  component: ComponentType<TemplateProps>;
}

export function getTemplateTypographyStyles(customization: ResumeCustomization): {
  headingFont: string;
  bodyFont: string;
  baseFontSizePx: number;
  lineHeight: number;
  paddingPx: number;
  containerStyle: CSSProperties;
} {
  const pairing =
    FONT_PAIRINGS.find((f) => f.id === customization.fontPairing) ?? FONT_PAIRINGS[0];
  const sizeScale = FONT_SIZE_SCALES[customization.fontSize];
  const lineScale = LINE_SPACING_SCALES[customization.lineSpacing];
  const marginScale = MARGIN_SCALES[customization.margins];

  // 1pt = 1.3333px at 96dpi
  const baseFontSizePx = Math.round(sizeScale.basePt * 1.3333 * 10) / 10;

  return {
    headingFont: pairing.headingFont,
    bodyFont: pairing.bodyFont,
    baseFontSizePx,
    lineHeight: lineScale.value,
    paddingPx: marginScale.paddingPx,
    containerStyle: {
      fontFamily: pairing.bodyFont,
      fontSize: `${baseFontSizePx}px`,
      lineHeight: lineScale.value,
      color: '#1e293b',
    },
  };
}

export function getVisibleOrderedSections(
  data: ResumeData,
  customization: ResumeCustomization
): OrderableSectionKey[] {
  const hidden = new Set(customization.hiddenSections);
  return customization.sectionOrder.filter((key) => {
    if (hidden.has(key)) return false;
    return sectionHasRenderableData(key, data);
  });
}

export function sectionHasRenderableData(
  key: OrderableSectionKey,
  data: ResumeData
): boolean {
  switch (key) {
    case 'summary':
      return data.summary.trim().length > 0;
    case 'experience':
      return data.experience.length > 0;
    case 'education':
      return data.education.length > 0;
    case 'skills':
      return data.skills.some((g) => g.items.filter(Boolean).length > 0);
    case 'projects':
      return data.projects.length > 0;
    case 'certifications':
      return data.certifications.length > 0;
    case 'awards':
      return data.awards.length > 0;
    case 'languages':
      return data.languages.length > 0;
    case 'volunteering':
      return data.volunteering.length > 0;
    case 'publications':
      return data.publications.length > 0;
    case 'references':
      return data.references.length > 0 || data.referencesOnRequest;
    case 'hobbies':
      return data.hobbies.length > 0;
    case 'customSections':
      return data.customSections.some((c) => c.entries.length > 0 || c.sectionTitle.trim().length > 0);
    default:
      return false;
  }
}

export const DEFAULT_SECTION_HEADINGS: Record<OrderableSectionKey, string> = {
  summary: 'Professional Summary',
  experience: 'Work Experience',
  education: 'Education',
  skills: 'Skills & Competencies',
  projects: 'Projects & Key Initiatives',
  certifications: 'Certifications & Licenses',
  awards: 'Achievements & Awards',
  languages: 'Languages',
  volunteering: 'Volunteering & Community',
  publications: 'Publications & Research',
  references: 'References',
  hobbies: 'Interests & Hobbies',
  customSections: 'Additional Information',
};

export function getSectionHeading(
  secKey: OrderableSectionKey,
  customization?: Pick<ResumeCustomization, 'sectionHeadings'>
): string {
  const custom = customization?.sectionHeadings?.[secKey]?.trim();
  return custom || DEFAULT_SECTION_HEADINGS[secKey];
}

interface SharedSectionBodyProps {
  sectionKey: OrderableSectionKey;
  data: ResumeData;
  customization: ResumeCustomization;
  variant?: 'default' | 'compact' | 'academic' | 'ats';
  skillPillStyle?: 'pill' | 'inline' | 'plain';
}

/**
 * Shared semantic section body renderer used across templates, keeping
 * formatting consistent, ATS-readable, and print-page-break safe.
 */
export function SharedSectionBody({
  sectionKey,
  data,
  customization,
  variant = 'default',
  skillPillStyle = 'inline',
}: SharedSectionBodyProps) {
  const { dateFormat, accentColor } = customization;

  switch (sectionKey) {
    case 'summary':
      return (
        <p className="whitespace-pre-line text-slate-700">
          <HighlightText text={data.summary} />
        </p>
      );

    case 'experience':
      return (
        <div className="space-y-3">
          {data.experience.map((exp) => {
            const dates = formatDateRange(exp.startDate, exp.endDate, exp.isCurrent, dateFormat);
            return (
              <article key={exp.id} className="resume-entry-block">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h3 className="font-bold text-slate-900" style={{ fontSize: '1.04em' }}>
                    {exp.role || 'Role Title'}
                  </h3>
                  {dates && (
                    <span className="shrink-0 text-[0.9em] font-medium text-slate-600">
                      {dates}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-[0.94em] font-medium text-slate-700">
                  <span>{exp.organization}</span>
                  {exp.location && <span className="text-slate-500">{exp.location}</span>}
                </div>
                {exp.link && (
                  <a
                    href={exp.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: '0.82em', color: '#6366f1', wordBreak: 'break-all' }}
                  >
                    {exp.link}
                  </a>
                )}
                {exp.bullets.some((b) => b.trim()) && (
                  <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-slate-700">
                    {exp.bullets
                      .filter((b) => b.trim())
                      .map((bullet, idx) => (
                        <li key={idx} className="pl-0.5">
                          <HighlightText text={bullet} />
                        </li>
                      ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      );

    case 'education':
      return (
        <div className="space-y-2.5">
          {data.education.map((edu) => {
            const dates = formatDateRange(edu.startDate, edu.endDate, edu.isCurrent, dateFormat);
            return (
              <article key={edu.id} className="resume-entry-block">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h3 className="font-bold text-slate-900" style={{ fontSize: '1.02em' }}>
                    {edu.degree}
                  </h3>
                  {dates && (
                    <span className="shrink-0 text-[0.9em] font-medium text-slate-600">
                      {dates}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-baseline justify-between gap-x-2 text-[0.94em] text-slate-700">
                  <span className="font-medium">{edu.institution}</span>
                  {edu.location && <span className="text-slate-500">{edu.location}</span>}
                </div>
                {(edu.gpaOrHonors || edu.details) && (
                  <p className="mt-0.5 text-[0.92em] text-slate-600">
                    {[edu.gpaOrHonors, edu.details].filter(Boolean).join(' · ')}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      );

    case 'skills':
      if (skillPillStyle === 'pill') {
        return (
          <div className="space-y-2">
            {data.skills.map((grp) => (
              <div key={grp.id} className="resume-entry-block">
                {grp.category && (
                  <p className="mb-1 text-[0.9em] font-semibold text-slate-800">{grp.category}</p>
                )}
                <div className="flex flex-wrap gap-1.5">
                  {grp.items.filter(Boolean).map((item, i) => (
                    <span
                      key={i}
                      className="rounded px-2 py-0.5 text-[0.86em] font-medium"
                      style={{
                        backgroundColor: `${accentColor}14`,
                        color: '#0f172a',
                        border: `1px solid ${accentColor}33`,
                      }}
                    >
                      <HighlightText text={item} />
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        );
      }
      return (
        <div className="space-y-1">
          {data.skills.map((grp) => (
            <p key={grp.id} className="resume-entry-block text-slate-700">
              {grp.category && <strong className="font-semibold text-slate-900">{grp.category}: </strong>}
              <span>
                <HighlightText
                  text={grp.items.filter(Boolean).join(variant === 'ats' ? ', ' : ' · ')}
                />
              </span>
            </p>
          ))}
        </div>
      );

    case 'projects':
      return (
        <div className="space-y-2.5">
          {data.projects.map((proj) => (
            <article key={proj.id} className="resume-entry-block">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <h3 className="font-bold text-slate-900">
                  {proj.title}
                  {proj.roleOrContext ? (
                    <span className="font-normal text-slate-600"> — {proj.roleOrContext}</span>
                  ) : null}
                </h3>
                {proj.dateRange && (
                  <span className="text-[0.9em] font-medium text-slate-600">{proj.dateRange}</span>
                )}
              </div>
              {proj.link && (
                <p className="text-[0.88em]">
                  <a
                    href={
                      /^https?:\/\//i.test(proj.link.trim())
                        ? proj.link.trim()
                        : `https://${proj.link.trim()}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium underline decoration-current/40 underline-offset-2"
                    style={{ color: variant === 'ats' ? '#334155' : accentColor }}
                  >
                    Project Link
                  </a>
                </p>
              )}
              {proj.description && <p className="mt-0.5 text-slate-700">{proj.description}</p>}
              {proj.highlights.some((h) => h.trim()) && (
                <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-700">
                  {proj.highlights
                    .filter((h) => h.trim())
                    .map((hl, idx) => (
                      <li key={idx}>{hl}</li>
                    ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      );

    case 'certifications': {
      const renderCertRow = (cert: (typeof data.certifications)[number]) => {
        const issued = formatResumeDate(cert.issueDate, dateFormat);
        const expires = formatResumeDate(cert.expiryDate, dateFormat);
        const dateText = issued
          ? expires
            ? `${issued} – ${expires}`
            : issued
          : '';
        return (
          <li key={cert.id} className="resume-entry-block flex flex-wrap items-baseline justify-between gap-x-2">
            <div>
              <span className="font-semibold text-slate-900">{cert.name}</span>
              {cert.issuer && <span className="text-slate-600"> · {cert.issuer}</span>}
              {cert.credentialId && (
                <span className="text-[0.88em] text-slate-500"> ({cert.credentialId})</span>
              )}
            </div>
            {dateText && <span className="text-[0.9em] text-slate-600">{dateText}</span>}
          </li>
        );
      };

      const groups = new Map<string, typeof data.certifications>();
      for (const cert of data.certifications) {
        const groupLabel =
          cert.kind === 'certificate'
            ? 'Certificates'
            : cert.kind === 'license'
              ? 'Licenses'
              : cert.kind === 'other'
                ? cert.customKind?.trim() || 'Other Credentials'
                : 'Licenses & Certificates';
        const existing = groups.get(groupLabel);
        if (existing) {
          existing.push(cert);
        } else {
          groups.set(groupLabel, [cert]);
        }
      }

      if (groups.size <= 1) {
        return <ul className="space-y-1.5">{data.certifications.map(renderCertRow)}</ul>;
      }

      return (
        <div className="space-y-2.5">
          {Array.from(groups.entries()).map(([groupLabel, certs]) => (
            <div key={groupLabel} className="space-y-1">
              <p className="text-[0.9em] font-semibold uppercase tracking-wide text-slate-500">
                {groupLabel}
              </p>
              <ul className="space-y-1.5">{certs.map(renderCertRow)}</ul>
            </div>
          ))}
        </div>
      );
    }

    case 'awards':
      return (
        <ul className="space-y-1.5">
          {data.awards.map((aw) => (
            <li key={aw.id} className="resume-entry-block">
              <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                <div>
                  <span className="font-semibold text-slate-900">{aw.title}</span>
                  {aw.issuer && <span className="text-slate-600"> — {aw.issuer}</span>}
                </div>
                {aw.date && <span className="text-[0.9em] text-slate-600">{aw.date}</span>}
              </div>
              {aw.description && <p className="text-[0.92em] text-slate-600">{aw.description}</p>}
            </li>
          ))}
        </ul>
      );

    case 'languages':
      return (
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-slate-700">
          {data.languages.map((lang) => (
            <span key={lang.id}>
              <strong className="font-semibold text-slate-900">{lang.language}</strong>
              <span className="text-slate-600"> ({lang.proficiency})</span>
            </span>
          ))}
        </div>
      );

    case 'volunteering':
      return (
        <div className="space-y-2">
          {data.volunteering.map((vol) => (
            <article key={vol.id} className="resume-entry-block">
              <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                <h3 className="font-semibold text-slate-900">
                  {vol.role} <span className="font-normal text-slate-600">· {vol.organization}</span>
                </h3>
                {vol.dateRange && <span className="text-[0.9em] text-slate-600">{vol.dateRange}</span>}
              </div>
              {vol.description && <p className="mt-0.5 text-slate-700">{vol.description}</p>}
            </article>
          ))}
        </div>
      );

    case 'publications':
      return (
        <ol className={variant === 'academic' ? 'list-decimal space-y-2 pl-4' : 'space-y-2'}>
          {data.publications.map((pub) => (
            <li key={pub.id} className="resume-entry-block text-slate-700">
              <div>
                {pub.authors && <span className="text-slate-800">{pub.authors} </span>}
                {pub.year && <span className="text-slate-600">({pub.year}). </span>}
                <span className="font-semibold text-slate-900">{pub.title}. </span>
                {pub.venue && <em className="italic text-slate-700">{pub.venue}. </em>}
                {pub.linkOrDoi && (
                  <span className="text-[0.88em] text-slate-500">{pub.linkOrDoi}</span>
                )}
              </div>
              {pub.summary && <p className="mt-0.5 text-[0.92em] text-slate-600">{pub.summary}</p>}
            </li>
          ))}
        </ol>
      );

    case 'references':
      return (
        <div className="space-y-2">
          {data.references.length > 0 && (
            <div className="grid gap-3 sm:grid-cols-2">
              {data.references.map((ref) => (
                <div key={ref.id} className="resume-entry-block">
                  <p className="font-semibold text-slate-900">{ref.name}</p>
                  {ref.titleAndOrg && <p className="text-[0.92em] text-slate-700">{ref.titleAndOrg}</p>}
                  {ref.relationship && (
                    <p className="text-[0.88em] text-slate-500">{ref.relationship}</p>
                  )}
                  {ref.contact && <p className="text-[0.88em] text-slate-600">{ref.contact}</p>}
                </div>
              ))}
            </div>
          )}
          {data.referencesOnRequest && (
            <p className="italic text-slate-600">References available upon request.</p>
          )}
        </div>
      );

    case 'hobbies':
      return <p className="text-slate-700">{data.hobbies.join(' · ')}</p>;

    case 'customSections':
      return (
        <div className="space-y-3">
          {data.customSections.map((sec) => (
            <div key={sec.id} className="space-y-2">
              {sec.sectionTitle && (
                <h3
                  className="text-[0.96em] font-bold uppercase tracking-wide"
                  style={{ color: variant === 'ats' ? '#0f172a' : accentColor }}
                >
                  {sec.sectionTitle}
                </h3>
              )}
              {sec.entries.map((entry) => (
                <article key={entry.id} className="resume-entry-block">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <span className="font-semibold text-slate-900">
                      {entry.title}
                      {entry.subtitle ? (
                        <span className="font-normal text-slate-600"> — {entry.subtitle}</span>
                      ) : null}
                    </span>
                    {entry.dateRange && (
                      <span className="text-[0.9em] text-slate-600">{entry.dateRange}</span>
                    )}
                  </div>
                  {entry.description && <p className="mt-0.5 text-slate-700">{entry.description}</p>}
                </article>
              ))}
            </div>
          ))}
        </div>
      );

    default:
      return null;
  }
}

export function normalizeExternalUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

export function getProfileLinkLabel(
  rawUrl: string,
  fallback: 'Portfolio' | 'LinkedIn' | 'GitHub'
): string {
  const lower = rawUrl.toLowerCase();
  if (lower.includes('github.com')) return 'GitHub';
  if (lower.includes('linkedin.com')) return 'LinkedIn';
  if (lower.includes('gitlab.com')) return 'GitLab';
  if (lower.includes('behance.net')) return 'Behance';
  if (lower.includes('dribbble.com')) return 'Dribbble';
  if (lower.includes('scholar.google')) return 'Google Scholar';
  if (lower.includes('orcid.org')) return 'ORCID';
  if (lower.includes('kaggle.com')) return 'Kaggle';
  if (lower.includes('medium.com')) return 'Medium';
  return fallback;
}

export function ContactLine({
  data,
  separator = ' · ',
}: {
  data: ResumeData;
  separator?: string;
}) {
  const { personalInfo } = data;
  const items: ReactNode[] = [];

  if (personalInfo.email?.trim()) items.push(personalInfo.email.trim());
  if (personalInfo.phone?.trim()) items.push(personalInfo.phone.trim());
  if (personalInfo.location?.trim()) items.push(personalInfo.location.trim());
  if (personalInfo.website?.trim()) {
    items.push(
      <a
        key="website"
        href={normalizeExternalUrl(personalInfo.website)}
        target="_blank"
        rel="noopener noreferrer"
        className="underline decoration-current/40 underline-offset-2"
      >
        {getProfileLinkLabel(personalInfo.website, 'Portfolio')}
      </a>
    );
  }
  if (personalInfo.linkedin?.trim()) {
    items.push(
      <a
        key="linkedin"
        href={normalizeExternalUrl(personalInfo.linkedin)}
        target="_blank"
        rel="noopener noreferrer"
        className="underline decoration-current/40 underline-offset-2"
      >
        {getProfileLinkLabel(personalInfo.linkedin, 'LinkedIn')}
      </a>
    );
  }
  if (personalInfo.github?.trim()) {
    items.push(
      <a
        key="github"
        href={normalizeExternalUrl(personalInfo.github)}
        target="_blank"
        rel="noopener noreferrer"
        className="underline decoration-current/40 underline-offset-2"
      >
        {getProfileLinkLabel(personalInfo.github, 'GitHub')}
      </a>
    );
  }

  if (items.length === 0) return null;
  return (
    <span>
      {items.map((item, idx) => (
        <span key={idx}>
          {idx > 0 ? separator : null}
          {item}
        </span>
      ))}
    </span>
  );
}
