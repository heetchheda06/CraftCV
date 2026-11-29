import { COPY } from '../../content/copy';
import type { AtsWeightsConfig } from './types';

/**
 * Central ATS category weight configuration.
 * Adjust weights here to tune how much each category contributes to the 0-100 score.
 * Both weight sets sum to 100.
 */
export const ATS_WEIGHTS_CONFIG: AtsWeightsConfig = {
  categories: {
    contact: {
      label: COPY.jobReady.categories.contact.label,
      description: COPY.jobReady.categories.contact.description,
      weightWithoutJd: 15,
      weightWithJd: 12,
    },
    structure: {
      label: COPY.jobReady.categories.structure.label,
      description: COPY.jobReady.categories.structure.description,
      weightWithoutJd: 20,
      weightWithJd: 15,
    },
    keywords: {
      label: COPY.jobReady.categories.keywords.label,
      description: COPY.jobReady.categories.keywords.description,
      weightWithoutJd: 0,
      weightWithJd: 25,
    },
    content: {
      label: COPY.jobReady.categories.content.label,
      description: COPY.jobReady.categories.content.description,
      weightWithoutJd: 25,
      weightWithJd: 20,
    },
    formatting: {
      label: COPY.jobReady.categories.formatting.label,
      description: COPY.jobReady.categories.formatting.description,
      weightWithoutJd: 20,
      weightWithJd: 14,
    },
    length: {
      label: COPY.jobReady.categories.length.label,
      description: COPY.jobReady.categories.length.description,
      weightWithoutJd: 10,
      weightWithJd: 7,
    },
    consistency: {
      label: COPY.jobReady.categories.consistency.label,
      description: COPY.jobReady.categories.consistency.description,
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
