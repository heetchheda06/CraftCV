import type { DomainId, SectionKey } from '../../types/resume';

export type AtsRuleStatus = 'pass' | 'warning' | 'fail';

export type AtsCategoryId =
  | 'contact'
  | 'structure'
  | 'keywords'
  | 'content'
  | 'formatting'
  | 'length'
  | 'consistency';

export interface AtsRuleResult {
  id: string;
  category: AtsCategoryId;
  label: string;
  status: AtsRuleStatus;
  weight: number;
  earnedPoints: number;
  message: string;
  fixTarget?: SectionKey | 'customize' | 'ats-safe';
}

export interface AtsCategoryResult {
  id: AtsCategoryId;
  label: string;
  description: string;
  weight: number;
  score: number; // 0-100 normalized within this category
  earnedPoints: number;
  rules: AtsRuleResult[];
}

export interface KeywordMatchItem {
  term: string;
  weight: number;
  category: 'skill' | 'credential' | 'phrase' | 'keyword';
}

export interface KeywordMatchResult {
  hasJobDescription: boolean;
  matchPercentage: number;
  matched: KeywordMatchItem[];
  missing: KeywordMatchItem[];
  totalExtracted: number;
}

export interface WeakVerbFinding {
  experienceId: string;
  roleLabel: string;
  bulletIndex: number;
  originalBullet: string;
  weakPhrase: string;
  alternatives: string[];
}

export interface MissingMetricFinding {
  experienceId: string;
  roleLabel: string;
  bulletIndex: number;
  originalBullet: string;
  exampleFormat: string;
}

export interface WritingStyleFinding {
  id: string;
  type: 'first-person' | 'buzzword' | 'long-sentence';
  location: string;
  matchedText: string;
  suggestion: string;
  fixTarget: SectionKey;
}

export interface MissingDomainSectionSuggestion {
  sectionKey: SectionKey;
  label: string;
  reason: string;
}

export interface PrioritizedFix {
  id: string;
  label: string;
  potentialGain: number;
  message: string;
  fixTarget?: SectionKey | 'customize' | 'ats-safe';
}

export interface AtsSmartSuggestions {
  weakVerbs: WeakVerbFinding[];
  missingMetrics: MissingMetricFinding[];
  styleFindings: WritingStyleFinding[];
  missingDomainSections: MissingDomainSectionSuggestion[];
}

export interface AtsParsingWarning {
  id: string;
  label: string;
  detail: string;
}

export interface AtsAnalysisReport {
  overallScore: number; // 0-100 estimated score
  scoreBand: 'low' | 'fair' | 'strong';
  isAtsSafeConfig: boolean;
  parsingWarnings: AtsParsingWarning[];
  categories: AtsCategoryResult[];
  keywordMatch: KeywordMatchResult;
  suggestions: AtsSmartSuggestions;
  topFixes: PrioritizedFix[];
  plainText: string;
  evaluatedAt: string;
}

export interface AtsScoreSnapshot {
  timestamp: string;
  score: number;
  hasJobDescription: boolean;
}

export interface AtsWeightsConfig {
  categories: Record<
    AtsCategoryId,
    {
      label: string;
      description: string;
      weightWithoutJd: number;
      weightWithJd: number;
    }
  >;
}

export interface DomainDictionary {
  domain: DomainId;
  skills: string[];
  credentials: string[];
  recommendedSections: Array<{
    key: SectionKey;
    label: string;
    reason: string;
  }>;
}
