import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun,
} from 'docx';
import { getSectionHeading } from '../../components/templates/shared/SectionRenderers';
import type { OrderableSectionKey, ResumeDocument } from '../../types/resume';
import { formatDateRange, formatResumeDate } from '../../utils/dateFormat';
import { sanitizeFileName, triggerBlobDownload } from './txt';

function stripHash(hex: string): string {
  return hex.replace(/^#/, '') || '4F46E5';
}

function sectionHeading(text: string, accentHex: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 100 },
    border: {
      bottom: {
        color: accentHex,
        space: 4,
        style: BorderStyle.SINGLE,
        size: 6,
      },
    },
    children: [
      new TextRun({
        text: text.toUpperCase(),
        bold: true,
        size: 20,
        color: accentHex,
      }),
    ],
  });
}

export async function downloadDocx(resume: ResumeDocument, fileName: string): Promise<void> {
  const { data, customization } = resume;
  const { personalInfo } = data;
  const accentHex = stripHash(customization.accentColor);
  const hidden = new Set(customization.hiddenSections);
  const isCentered = customization.templateId === 'classic';

  const children: Paragraph[] = [];

  // Name
  children.push(
    new Paragraph({
      heading: HeadingLevel.HEADING_1,
      alignment: isCentered ? AlignmentType.CENTER : AlignmentType.LEFT,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: personalInfo.fullName || 'Your Name',
          bold: true,
          size: 36,
          color: '1C1917',
        }),
      ],
    })
  );

  // Headline
  if (personalInfo.headline) {
    children.push(
      new Paragraph({
        alignment: isCentered ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: personalInfo.headline,
            bold: true,
            size: 22,
            color: accentHex,
          }),
        ],
      })
    );
  }

  // Contact line
  const contacts = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location,
    personalInfo.website,
    personalInfo.linkedin,
    personalInfo.github,
  ].filter(Boolean);

  if (contacts.length > 0) {
    children.push(
      new Paragraph({
        alignment: isCentered ? AlignmentType.CENTER : AlignmentType.LEFT,
        spacing: { after: 140 },
        children: [
          new TextRun({
            text: contacts.join('  •  '),
            size: 18,
            color: '57534E',
          }),
        ],
      })
    );
  }

  const addSection = (key: OrderableSectionKey) => {
    if (hidden.has(key)) return;
    const title = getSectionHeading(key, customization);

    switch (key) {
      case 'summary':
        if (!data.summary.trim()) return;
        children.push(sectionHeading(title, accentHex));
        children.push(
          new Paragraph({
            spacing: { after: 100 },
            children: [new TextRun({ text: data.summary.trim(), size: 20, color: '1C1917' })],
          })
        );
        break;

      case 'experience':
        if (data.experience.length === 0) return;
        children.push(sectionHeading(title, accentHex));
        for (const exp of data.experience) {
          const dates = formatDateRange(
            exp.startDate,
            exp.endDate,
            exp.isCurrent,
            customization.dateFormat
          );
          children.push(
            new Paragraph({
              spacing: { before: 100, after: 40 },
              children: [
                new TextRun({ text: exp.role || 'Role', bold: true, size: 21, color: '1C1917' }),
                exp.organization
                  ? new TextRun({ text: ` — ${exp.organization}`, size: 20, color: '44403C' })
                  : new TextRun(''),
                dates
                  ? new TextRun({ text: `  (${dates})`, size: 18, color: '78716C' })
                  : new TextRun(''),
              ],
            })
          );
          for (const b of exp.bullets) {
            if (!b.trim()) continue;
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { after: 40 },
                children: [new TextRun({ text: b.trim(), size: 19, color: '1C1917' })],
              })
            );
          }
        }
        break;

      case 'education':
        if (data.education.length === 0) return;
        children.push(sectionHeading(title, accentHex));
        for (const edu of data.education) {
          const dates = formatDateRange(
            edu.startDate,
            edu.endDate,
            edu.isCurrent,
            customization.dateFormat
          );
          children.push(
            new Paragraph({
              spacing: { before: 80, after: 40 },
              children: [
                new TextRun({ text: edu.degree || 'Degree', bold: true, size: 20, color: '1C1917' }),
                edu.institution
                  ? new TextRun({ text: ` — ${edu.institution}`, size: 20, color: '44403C' })
                  : new TextRun(''),
                dates
                  ? new TextRun({ text: `  (${dates})`, size: 18, color: '78716C' })
                  : new TextRun(''),
              ],
            })
          );
          if (edu.gpaOrHonors || edu.details) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                children: [
                  new TextRun({
                    text: [edu.gpaOrHonors, edu.details].filter(Boolean).join(' · '),
                    size: 18,
                    color: '57534E',
                  }),
                ],
              })
            );
          }
        }
        break;

      case 'skills':
        if (!data.skills.some((g) => g.items.length > 0)) return;
        children.push(sectionHeading(title, accentHex));
        for (const grp of data.skills) {
          if (grp.items.length === 0) continue;
          children.push(
            new Paragraph({
              spacing: { after: 50 },
              children: [
                new TextRun({ text: `${grp.category}: `, bold: true, size: 19, color: '1C1917' }),
                new TextRun({ text: grp.items.join(', '), size: 19, color: '44403C' }),
              ],
            })
          );
        }
        break;

      case 'projects':
        if (data.projects.length === 0) return;
        children.push(sectionHeading(title, accentHex));
        for (const p of data.projects) {
          children.push(
            new Paragraph({
              spacing: { before: 80, after: 40 },
              children: [
                new TextRun({ text: p.title, bold: true, size: 20, color: '1C1917' }),
                p.dateRange
                  ? new TextRun({ text: `  (${p.dateRange})`, size: 18, color: '78716C' })
                  : new TextRun(''),
              ],
            })
          );
          if (p.description) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                children: [new TextRun({ text: p.description, size: 19, color: '44403C' })],
              })
            );
          }
          for (const h of p.highlights) {
            if (!h.trim()) continue;
            children.push(
              new Paragraph({
                bullet: { level: 0 },
                spacing: { after: 30 },
                children: [new TextRun({ text: h.trim(), size: 19, color: '1C1917' })],
              })
            );
          }
        }
        break;

      case 'certifications':
        if (data.certifications.length === 0) return;
        children.push(sectionHeading(title, accentHex));
        for (const c of data.certifications) {
          const issued = c.issueDate ? formatResumeDate(c.issueDate, customization.dateFormat) : '';
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 40 },
              children: [
                new TextRun({ text: c.name, bold: true, size: 19, color: '1C1917' }),
                new TextRun({
                  text: [c.issuer, issued].filter(Boolean).length
                    ? ` — ${[c.issuer, issued].filter(Boolean).join(', ')}`
                    : '',
                  size: 19,
                  color: '57534E',
                }),
              ],
            })
          );
        }
        break;

      case 'awards':
        if (data.awards.length === 0) return;
        children.push(sectionHeading(title, accentHex));
        for (const a of data.awards) {
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 40 },
              children: [
                new TextRun({ text: a.title, bold: true, size: 19, color: '1C1917' }),
                a.issuer || a.date
                  ? new TextRun({
                      text: ` — ${[a.issuer, a.date].filter(Boolean).join(', ')}`,
                      size: 19,
                      color: '57534E',
                    })
                  : new TextRun(''),
              ],
            })
          );
        }
        break;

      case 'languages':
        if (data.languages.length === 0) return;
        children.push(sectionHeading(title, accentHex));
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({
                text: data.languages.map((l) => `${l.language} (${l.proficiency})`).join('  •  '),
                size: 19,
                color: '1C1917',
              }),
            ],
          })
        );
        break;

      case 'volunteering':
        if (data.volunteering.length === 0) return;
        children.push(sectionHeading(title, accentHex));
        for (const v of data.volunteering) {
          children.push(
            new Paragraph({
              spacing: { before: 60, after: 40 },
              children: [
                new TextRun({ text: `${v.role} — ${v.organization}`, bold: true, size: 19 }),
                v.dateRange ? new TextRun({ text: ` (${v.dateRange})`, size: 18, color: '78716C' }) : new TextRun(''),
              ],
            })
          );
          if (v.description) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                children: [new TextRun({ text: v.description, size: 19, color: '44403C' })],
              })
            );
          }
        }
        break;

      case 'publications':
        if (data.publications.length === 0) return;
        children.push(sectionHeading(title, accentHex));
        for (const pub of data.publications) {
          children.push(
            new Paragraph({
              bullet: { level: 0 },
              spacing: { after: 40 },
              children: [
                new TextRun({ text: pub.title, bold: true, size: 19 }),
                pub.venue || pub.year
                  ? new TextRun({
                      text: ` — ${[pub.venue, pub.year].filter(Boolean).join(', ')}`,
                      size: 19,
                      color: '57534E',
                    })
                  : new TextRun(''),
              ],
            })
          );
        }
        break;

      case 'references':
        if (!data.referencesOnRequest && data.references.length === 0) return;
        children.push(sectionHeading(title, accentHex));
        if (data.referencesOnRequest && data.references.length === 0) {
          children.push(
            new Paragraph({
              children: [new TextRun({ text: 'References available upon request.', size: 19 })],
            })
          );
        } else {
          for (const ref of data.references) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                children: [
                  new TextRun({ text: ref.name, bold: true, size: 19 }),
                  new TextRun({
                    text: ` — ${[ref.titleAndOrg, ref.contact].filter(Boolean).join(' · ')}`,
                    size: 19,
                    color: '57534E',
                  }),
                ],
              })
            );
          }
        }
        break;

      case 'hobbies':
        if (data.hobbies.length === 0) return;
        children.push(sectionHeading(title, accentHex));
        children.push(
          new Paragraph({
            children: [new TextRun({ text: data.hobbies.join('  •  '), size: 19 })],
          })
        );
        break;

      case 'customSections':
        for (const sec of data.customSections) {
          if (sec.entries.length === 0) continue;
          children.push(sectionHeading(sec.sectionTitle || 'Additional', accentHex));
          for (const entry of sec.entries) {
            children.push(
              new Paragraph({
                spacing: { after: 40 },
                children: [
                  new TextRun({ text: entry.title, bold: true, size: 19 }),
                  entry.subtitle ? new TextRun({ text: ` — ${entry.subtitle}`, size: 19 }) : new TextRun(''),
                ],
              })
            );
            if (entry.description) {
              children.push(
                new Paragraph({
                  spacing: { after: 40 },
                  children: [new TextRun({ text: entry.description, size: 18, color: '57534E' })],
                })
              );
            }
          }
        }
        break;
    }
  };

  for (const key of customization.sectionOrder) {
    addSection(key);
  }

  const doc = new Document({
    creator: 'CraftCV',
    title: fileName,
    sections: [
      {
        properties: {
          page: {
            size:
              customization.pageSize === 'letter'
                ? { width: 12240, height: 15840 }
                : { width: 11906, height: 16838 },
            margin: { top: 720, right: 720, bottom: 720, left: 720 },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  triggerBlobDownload(blob, `${sanitizeFileName(fileName)}.docx`);
}
