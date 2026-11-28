import type { OrderableSectionKey, ResumeDocument } from '../../../types/resume';
import { getDomainDictionary } from '../domainDictionaries';
import type { AtsRuleResult } from '../types';

function isSectionVisible(resume: ResumeDocument, key: OrderableSectionKey): boolean {
  return !resume.customization.hiddenSections.includes(key);
}

export function evaluateStructureRules(resume: ResumeDocument): AtsRuleResult[] {
  const { data, domain } = resume;
  const hasSummary = data.summary.trim().length >= 30 && isSectionVisible(resume, 'summary');
  const hasExperience =
    (data.experience.length > 0 && isSectionVisible(resume, 'experience')) ||
    (domain === 'student' && data.projects.length > 0 && isSectionVisible(resume, 'projects'));
  const hasEducation = data.education.length > 0 && isSectionVisible(resume, 'education');
  const totalSkills = data.skills.reduce((acc, g) => acc + g.items.filter(Boolean).length, 0);
  const hasSkills = totalSkills >= 3 && isSectionVisible(resume, 'skills');

  const dict = getDomainDictionary(domain);
  const missingRecommended = dict.recommendedSections.filter((rec) => {
    const key = rec.key as OrderableSectionKey;
    if (!isSectionVisible(resume, key)) return true;
    switch (key) {
      case 'certifications':
        return data.certifications.length === 0;
      case 'publications':
        return data.publications.length === 0;
      case 'projects':
        return data.projects.length === 0;
      case 'awards':
        return data.awards.length === 0;
      case 'volunteering':
        return data.volunteering.length === 0;
      case 'references':
        return data.references.length === 0 && !data.referencesOnRequest;
      case 'education':
        return data.education.length === 0;
      default:
        return false;
    }
  });

  return [
    {
      id: 'structure-summary',
      category: 'structure',
      label: 'Standard Summary / Objective section',
      status: hasSummary ? 'pass' : 'warning',
      weight: 20,
      earnedPoints: hasSummary ? 20 : 0,
      message: hasSummary
        ? 'Summary section is visible and populated.'
        : 'Add and enable a concise Summary / Objective section at the top.',
      fixTarget: 'summary',
    },
    {
      id: 'structure-experience',
      category: 'structure',
      label: 'Work Experience section',
      status: hasExperience ? 'pass' : 'fail',
      weight: 30,
      earnedPoints: hasExperience ? 30 : 0,
      message: hasExperience
        ? 'Experience history is structured with standard headings.'
        : 'Add at least one experience, internship, clinical placement, or project entry.',
      fixTarget: 'experience',
    },
    {
      id: 'structure-education',
      category: 'structure',
      label: 'Education section',
      status: hasEducation ? 'pass' : 'fail',
      weight: 20,
      earnedPoints: hasEducation ? 20 : 0,
      message: hasEducation
        ? 'Education credentials are present and parseable.'
        : 'Add your degree, diploma, apprenticeship, or training under Education.',
      fixTarget: 'education',
    },
    {
      id: 'structure-skills',
      category: 'structure',
      label: 'Skills & Competencies section',
      status: hasSkills ? 'pass' : 'fail',
      weight: 20,
      earnedPoints: hasSkills ? 20 : totalSkills > 0 ? 10 : 0,
      message: hasSkills
        ? `${totalSkills} skills indexed in a dedicated Skills section.`
        : 'List at least 3–6 domain skills in the Skills section for keyword matching.',
      fixTarget: 'skills',
    },
    {
      id: 'structure-domain-sections',
      category: 'structure',
      label: 'Field-recommended credentials & sections',
      status: missingRecommended.length === 0 ? 'pass' : 'warning',
      weight: 10,
      earnedPoints: missingRecommended.length === 0 ? 10 : 4,
      message:
        missingRecommended.length === 0
          ? 'All recommended sections for your profession are included.'
          : `Consider adding ${missingRecommended.map((m) => m.label).join(', ')} for your field.`,
      fixTarget: missingRecommended[0]?.key ?? 'certifications',
    },
  ];
}
