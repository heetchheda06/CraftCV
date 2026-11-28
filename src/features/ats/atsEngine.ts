import { DEFAULT_SECTION_HEADINGS } from '../../components/templates/shared/SectionRenderers';
import type { OrderableSectionKey, ResumeCustomization, ResumeDocument } from '../../types/resume';
import { formatDateRange, formatResumeDate } from '../../utils/dateFormat';
import {
  detectMissingMetrics,
  detectWeakVerbs,
  detectWritingStyleIssues,
} from './actionVerbs';
import { ATS_SAFE_SYSTEM_FONTS, ATS_WEIGHTS_CONFIG } from './config';
import { getDomainDictionary } from './domainDictionaries';
import { matchJobKeywords } from './keywordExtractor';
import { evaluateConsistencyRules } from './rules/consistencyRules';
import { evaluateContactRules } from './rules/contactRules';
import { evaluateContentRules } from './rules/contentRules';
import { evaluateFormattingRules } from './rules/formattingRules';
import { evaluateKeywordRules } from './rules/keywordRules';
import { evaluateLengthRules } from './rules/lengthRules';
import { evaluateStructureRules } from './rules/structureRules';
import type {
  AtsAnalysisReport,
  AtsCategoryId,
  AtsCategoryResult,
  AtsParsingWarning,
  AtsRuleResult,
  PrioritizedFix,
} from './types';

export function getParsingWarnings(
  customization: ResumeCustomization,
  hasPhoto: boolean
): AtsParsingWarning[] {
  const warnings: AtsParsingWarning[] = [];

  if (customization.templateId === 'creative') {
    warnings.push({
      id: 'warn-two-col',
      label: 'Two-column sidebar layout active',
      detail:
        'Legacy ATS parsers read left-to-right across columns and may mix sidebar skills with work history.',
    });
  }
  if (customization.showPhoto && hasPhoto) {
    warnings.push({
      id: 'warn-photo',
      label: 'Profile photo enabled',
      detail:
        'Embedded photos can increase file complexity or get flagged by strict ATS screening rules.',
    });
  }
  if (!ATS_SAFE_SYSTEM_FONTS.has(customization.fontPairing)) {
    warnings.push({
      id: 'warn-font',
      label: 'Decorative serif font pairing',
      detail:
        'Sans-serif pairings (Inter, Roboto, Lato) extract more cleanly across older PDF text parsers.',
    });
  }
  if (customization.dateFormat !== 'MM/YYYY' && customization.dateFormat !== 'MMM YYYY') {
    warnings.push({
      id: 'warn-date',
      label: `Non-standard date display (${customization.dateFormat})`,
      detail: 'MM/YYYY is the most universally parsed date format for calculating years of experience.',
    });
  }

  return warnings;
}

export function isAtsSafeConfiguration(
  customization: ResumeCustomization,
  hasPhoto: boolean
): boolean {
  return (
    customization.templateId === 'ats-plain' &&
    (!customization.showPhoto || !hasPhoto) &&
    ATS_SAFE_SYSTEM_FONTS.has(customization.fontPairing) &&
    customization.dateFormat === 'MM/YYYY'
  );
}

/**
 * Generates raw plain text in strict top-to-bottom reading order,
 * mirroring how an applicant tracking system reads the document.
 */
export function extractAtsPlainText(resume: ResumeDocument): string {
  const { data, customization } = resume;
  const { personalInfo } = data;
  const hidden = new Set(customization.hiddenSections);
  const lines: string[] = [];

  lines.push(personalInfo.fullName || '[Full Name Missing]');
  if (personalInfo.headline) lines.push(personalInfo.headline);

  const contactParts = [
    personalInfo.email,
    personalInfo.phone,
    personalInfo.location,
    personalInfo.website,
    personalInfo.linkedin,
    personalInfo.github,
  ].filter(Boolean);
  if (contactParts.length > 0) {
    lines.push(contactParts.join(' | '));
  }
  lines.push('');

  const appendSection = (key: OrderableSectionKey) => {
    if (hidden.has(key)) return;
    const heading = DEFAULT_SECTION_HEADINGS[key].toUpperCase();

    switch (key) {
      case 'summary':
        if (!data.summary.trim()) return;
        lines.push(heading);
        lines.push(data.summary.trim());
        lines.push('');
        break;

      case 'experience':
        if (data.experience.length === 0) return;
        lines.push(heading);
        for (const exp of data.experience) {
          const dates = formatDateRange(
            exp.startDate,
            exp.endDate,
            exp.isCurrent,
            customization.dateFormat
          );
          lines.push(
            [exp.role, exp.organization, exp.location, dates].filter(Boolean).join(' | ')
          );
          for (const b of exp.bullets) {
            if (b.trim()) lines.push(`- ${b.trim()}`);
          }
        }
        lines.push('');
        break;

      case 'education':
        if (data.education.length === 0) return;
        lines.push(heading);
        for (const edu of data.education) {
          const dates = formatDateRange(
            edu.startDate,
            edu.endDate,
            edu.isCurrent,
            customization.dateFormat
          );
          lines.push(
            [edu.degree, edu.institution, edu.location, dates].filter(Boolean).join(' | ')
          );
          if (edu.gpaOrHonors || edu.details) {
            lines.push([edu.gpaOrHonors, edu.details].filter(Boolean).join(' | '));
          }
        }
        lines.push('');
        break;

      case 'skills':
        if (!data.skills.some((g) => g.items.length > 0)) return;
        lines.push(heading);
        for (const grp of data.skills) {
          if (grp.items.length === 0) continue;
          lines.push(`${grp.category ? `${grp.category}: ` : ''}${grp.items.join(', ')}`);
        }
        lines.push('');
        break;

      case 'projects':
        if (data.projects.length === 0) return;
        lines.push(heading);
        for (const proj of data.projects) {
          lines.push([proj.title, proj.roleOrContext, proj.dateRange, proj.link].filter(Boolean).join(' | '));
          if (proj.description) lines.push(proj.description);
          for (const hl of proj.highlights) {
            if (hl.trim()) lines.push(`- ${hl.trim()}`);
          }
        }
        lines.push('');
        break;

      case 'certifications':
        if (data.certifications.length === 0) return;
        lines.push(heading);
        for (const cert of data.certifications) {
          const issued = formatResumeDate(cert.issueDate, customization.dateFormat);
          lines.push([cert.name, cert.issuer, cert.credentialId, issued].filter(Boolean).join(' | '));
        }
        lines.push('');
        break;

      case 'awards':
        if (data.awards.length === 0) return;
        lines.push(heading);
        for (const aw of data.awards) {
          lines.push([aw.title, aw.issuer, aw.date, aw.description].filter(Boolean).join(' | '));
        }
        lines.push('');
        break;

      case 'languages':
        if (data.languages.length === 0) return;
        lines.push(heading);
        lines.push(data.languages.map((l) => `${l.language} (${l.proficiency})`).join(', '));
        lines.push('');
        break;

      case 'volunteering':
        if (data.volunteering.length === 0) return;
        lines.push(heading);
        for (const vol of data.volunteering) {
          lines.push([vol.role, vol.organization, vol.dateRange].filter(Boolean).join(' | '));
          if (vol.description) lines.push(vol.description);
        }
        lines.push('');
        break;

      case 'publications':
        if (data.publications.length === 0) return;
        lines.push(heading);
        for (const pub of data.publications) {
          lines.push([pub.authors, pub.year, pub.title, pub.venue, pub.linkOrDoi].filter(Boolean).join(' | '));
        }
        lines.push('');
        break;

      case 'references':
        if (data.references.length === 0 && !data.referencesOnRequest) return;
        lines.push(heading);
        for (const ref of data.references) {
          lines.push([ref.name, ref.titleAndOrg, ref.relationship, ref.contact].filter(Boolean).join(' | '));
        }
        if (data.referencesOnRequest) lines.push('References available upon request.');
        lines.push('');
        break;

      case 'hobbies':
        if (data.hobbies.length === 0) return;
        lines.push(heading);
        lines.push(data.hobbies.join(', '));
        lines.push('');
        break;

      case 'customSections':
        for (const sec of data.customSections) {
          if (sec.sectionTitle) lines.push(sec.sectionTitle.toUpperCase());
          for (const entry of sec.entries) {
            lines.push([entry.title, entry.subtitle, entry.dateRange].filter(Boolean).join(' | '));
            if (entry.description) lines.push(entry.description);
          }
          lines.push('');
        }
        break;
    }
  };

  for (const secKey of customization.sectionOrder) {
    appendSection(secKey);
  }

  return lines.join('\n').trim();
}

function buildCategoryResult(
  id: AtsCategoryId,
  rules: AtsRuleResult[],
  hasJobDescription: boolean
): AtsCategoryResult {
  const cfg = ATS_WEIGHTS_CONFIG.categories[id];
  const categoryWeight = hasJobDescription ? cfg.weightWithJd : cfg.weightWithoutJd;
  const maxRuleWeight = rules.reduce((sum, r) => sum + r.weight, 0) || 100;
  const rawEarned = rules.reduce((sum, r) => sum + r.earnedPoints, 0);
  const score = Math.max(0, Math.min(100, Math.round((rawEarned / maxRuleWeight) * 100)));
  const earnedPoints = Math.round(((score / 100) * categoryWeight) * 10) / 10;

  return {
    id,
    label: cfg.label,
    description: cfg.description,
    weight: categoryWeight,
    score,
    earnedPoints,
    rules,
  };
}

/**
 * Pure, deterministic ATS scoring engine.
 * Works 100% client-side across all career domains without network calls.
 */
export function evaluateAts(
  resume: ResumeDocument,
  jobDescription = '',
  estimatedPageCount = 1
): AtsAnalysisReport {
  const keywordMatch = matchJobKeywords(resume.data, jobDescription, resume.domain);
  const hasJd = keywordMatch.hasJobDescription;

  const categories: AtsCategoryResult[] = [
    buildCategoryResult('contact', evaluateContactRules(resume), hasJd),
    buildCategoryResult('structure', evaluateStructureRules(resume), hasJd),
    buildCategoryResult('keywords', evaluateKeywordRules(keywordMatch), hasJd),
    buildCategoryResult('content', evaluateContentRules(resume), hasJd),
    buildCategoryResult('formatting', evaluateFormattingRules(resume), hasJd),
    buildCategoryResult('length', evaluateLengthRules(resume, estimatedPageCount), hasJd),
    buildCategoryResult('consistency', evaluateConsistencyRules(resume), hasJd),
  ];

  const totalEarned = categories.reduce((sum, c) => sum + c.earnedPoints, 0);
  const totalWeight = categories.reduce((sum, c) => sum + c.weight, 0) || 100;
  const overallScore = Math.max(0, Math.min(100, Math.round((totalEarned / totalWeight) * 100)));
  const scoreBand: AtsAnalysisReport['scoreBand'] =
    overallScore >= 75 ? 'strong' : overallScore >= 50 ? 'fair' : 'low';

  // Prioritized Top 5 fixes ranked by potential point gain
  const fixes: PrioritizedFix[] = [];
  for (const cat of categories) {
    if (cat.weight === 0) continue;
    const catMaxRulePts = cat.rules.reduce((s, r) => s + r.weight, 0) || 100;
    for (const rule of cat.rules) {
      if (rule.status === 'pass') continue;
      const missingFraction = (rule.weight - rule.earnedPoints) / catMaxRulePts;
      const potentialGain = Math.max(1, Math.round(missingFraction * cat.weight));
      fixes.push({
        id: rule.id,
        label: rule.label,
        potentialGain,
        message: rule.message,
        fixTarget: rule.fixTarget,
      });
    }
  }
  fixes.sort((a, b) => b.potentialGain - a.potentialGain);

  // Domain-recommended missing sections
  const dict = getDomainDictionary(resume.domain);
  const hidden = new Set(resume.customization.hiddenSections);
  const missingDomainSections = dict.recommendedSections
    .filter((rec) => {
      const k = rec.key as OrderableSectionKey;
      if (hidden.has(k)) return true;
      switch (k) {
        case 'certifications':
          return resume.data.certifications.length === 0;
        case 'publications':
          return resume.data.publications.length === 0;
        case 'projects':
          return resume.data.projects.length === 0;
        case 'awards':
          return resume.data.awards.length === 0;
        case 'volunteering':
          return resume.data.volunteering.length === 0;
        case 'references':
          return resume.data.references.length === 0 && !resume.data.referencesOnRequest;
        case 'education':
          return resume.data.education.length === 0;
        default:
          return false;
      }
    })
    .map((rec) => ({
      sectionKey: rec.key,
      label: rec.label,
      reason: rec.reason,
    }));

  const hasPhoto = Boolean(resume.data.personalInfo.photoDataUrl);
  const parsingWarnings = getParsingWarnings(resume.customization, hasPhoto);
  const isAtsSafeConfig = isAtsSafeConfiguration(resume.customization, hasPhoto);

  return {
    overallScore,
    scoreBand,
    isAtsSafeConfig,
    parsingWarnings,
    categories,
    keywordMatch,
    suggestions: {
      weakVerbs: detectWeakVerbs(resume.data, resume.domain),
      missingMetrics: detectMissingMetrics(resume.data, resume.domain),
      styleFindings: detectWritingStyleIssues(resume.data),
      missingDomainSections,
    },
    topFixes: fixes.slice(0, 5),
    plainText: extractAtsPlainText(resume),
    evaluatedAt: new Date().toISOString(),
  };
}
