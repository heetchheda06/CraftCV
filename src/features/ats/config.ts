import type { AtsWeightsConfig } from './types';

/**
 * Central ATS category weight configuration.
 * Adjust weights here to tune how much each category contributes to the 0-100 score.
 * Both weight sets sum to 100.
 */
export const ATS_WEIGHTS_CONFIG: AtsWeightsConfig = {
  categories: {
    contact: {
      label: 'Contact Information',
      description: 'Reachable name, email, phone, location, and profile links',
      weightWithoutJd: 15,
      weightWithJd: 12,
    },
    structure: {
      label: 'Section Structure',
      description: 'Standard ATS-recognizable headings and logical organization',
      weightWithoutJd: 20,
      weightWithJd: 15,
    },
    keywords: {
      label: 'Job Keyword Match',
      description: 'Alignment with key skills, credentials, and phrases from the target role',
      weightWithoutJd: 0,
      weightWithJd: 25,
    },
    content: {
      label: 'Content Quality',
      description: 'Action verbs, quantified outcomes, and concise 1–2 line bullets',
      weightWithoutJd: 25,
      weightWithJd: 20,
    },
    formatting: {
      label: 'Formatting Safety',
      description: 'Single-column parseability, clean fonts, and zero image-only content',
      weightWithoutJd: 20,
      weightWithJd: 14,
    },
    length: {
      label: 'Length & Density',
      description: 'Appropriate page count and scannable whitespace without text walls',
      weightWithoutJd: 10,
      weightWithJd: 7,
    },
    consistency: {
      label: 'Spelling & Consistency',
      description: 'Consistent date formatting, tense flow, and repetition checks',
      weightWithoutJd: 10,
      weightWithJd: 7,
    },
  },
};

export const ATS_SAFE_SYSTEM_FONTS = new Set([
  'inter-inter',
  'roboto-roboto',
  'poppins-lato',
]);
