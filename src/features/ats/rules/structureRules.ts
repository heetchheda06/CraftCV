import { COPY } from '../../../content/copy';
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
      label: COPY.jobReady.rules.structureSummary.label,
      status: hasSummary ? 'pass' : 'warning',
      weight: 20,
      earnedPoints: hasSummary ? 20 : 0,
      message: hasSummary
        ? COPY.jobReady.rules.structureSummary.pass
        : COPY.jobReady.rules.structureSummary.fail,
      fixTarget: 'summary',
    },
    {
      id: 'structure-experience',
      category: 'structure',
      label: COPY.jobReady.rules.structureExperience.label,
      status: hasExperience ? 'pass' : 'fail',
      weight: 30,
      earnedPoints: hasExperience ? 30 : 0,
      message: hasExperience
        ? COPY.jobReady.rules.structureExperience.pass
        : COPY.jobReady.rules.structureExperience.fail,
      fixTarget: 'experience',
    },
    {
      id: 'structure-education',
      category: 'structure',
      label: COPY.jobReady.rules.structureEducation.label,
      status: hasEducation ? 'pass' : 'fail',
      weight: 20,
      earnedPoints: hasEducation ? 20 : 0,
      message: hasEducation
        ? COPY.jobReady.rules.structureEducation.pass
        : COPY.jobReady.rules.structureEducation.fail,
      fixTarget: 'education',
    },
    {
      id: 'structure-skills',
      category: 'structure',
      label: COPY.jobReady.rules.structureSkills.label,
      status: hasSkills ? 'pass' : 'fail',
      weight: 20,
      earnedPoints: hasSkills ? 20 : totalSkills > 0 ? 10 : 0,
      message: hasSkills
        ? COPY.jobReady.rules.structureSkills.pass(totalSkills)
        : COPY.jobReady.rules.structureSkills.fail,
      fixTarget: 'skills',
    },
    {
      id: 'structure-domain-sections',
      category: 'structure',
      label: COPY.jobReady.rules.structureDomain.label,
      status: missingRecommended.length === 0 ? 'pass' : 'warning',
      weight: 10,
      earnedPoints: missingRecommended.length === 0 ? 10 : 4,
      message:
        missingRecommended.length === 0
          ? COPY.jobReady.rules.structureDomain.pass
          : COPY.jobReady.rules.structureDomain.fail(
              missingRecommended.map((m) => m.label).join(', ')
            ),
      fixTarget: missingRecommended[0]?.key ?? 'certifications',
    },
  ];
}
