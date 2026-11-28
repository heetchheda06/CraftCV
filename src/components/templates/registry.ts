import type { TemplateId } from '../../types/resume';
import { AcademicTemplate } from './AcademicTemplate';
import { AtsPlainTemplate } from './AtsPlainTemplate';
import { ClassicTemplate } from './ClassicTemplate';
import { CreativeTemplate } from './CreativeTemplate';
import { ExecutiveTemplate } from './ExecutiveTemplate';
import { FresherTemplate } from './FresherTemplate';
import { MinimalTemplate } from './MinimalTemplate';
import { ModernTemplate } from './ModernTemplate';
import type { TemplateDefinition } from './shared/SectionRenderers';

/**
 * Pluggable Template Registry.
 * To add a new template:
 * 1. Add its ID to TemplateId in src/types/resume.ts and src/schemas/resumeSchema.ts.
 * 2. Create a component accepting TemplateProps (data, customization, mode).
 * 3. Register it in TEMPLATE_REGISTRY below.
 */
export const TEMPLATE_REGISTRY: TemplateDefinition[] = [
  {
    id: 'modern',
    name: 'Modern',
    badge: 'Popular',
    description: 'Clean top accent bar, sharp section markers, and crisp skill tags.',
    bestFor: 'All fields, Tech, Product, Operations',
    component: ModernTemplate,
  },
  {
    id: 'classic',
    name: 'Classic',
    badge: 'Traditional',
    description: 'Centered formal header and horizontal rules with timeless authority.',
    bestFor: 'Healthcare, Law, Education, Finance',
    component: ClassicTemplate,
  },
  {
    id: 'minimal',
    name: 'Minimal',
    badge: 'Editorial',
    description: 'Two-column label rail with generous whitespace and subtle dividers.',
    bestFor: 'Consulting, Writing, Freelance, Design',
    component: MinimalTemplate,
  },
  {
    id: 'executive',
    name: 'Executive',
    badge: 'Leadership',
    description: 'Bold full-width header banner built for senior roles and directors.',
    bestFor: 'Business, Management, HR, Directors',
    component: ExecutiveTemplate,
  },
  {
    id: 'creative',
    name: 'Creative',
    badge: '2-Column',
    description: 'Tinted left sidebar for contact, skills, and licenses alongside main work history.',
    bestFor: 'Design, Marketing, Creative Arts, Media',
    component: CreativeTemplate,
  },
  {
    id: 'academic',
    name: 'Academic CV',
    badge: 'Multi-Page',
    description: 'Scholarly layout tailored for research, publications, teaching, and grants.',
    bestFor: 'Academia, Professors, Researchers, Medicine',
    component: AcademicTemplate,
  },
  {
    id: 'fresher',
    name: 'Fresher / Student',
    badge: 'Entry-Level',
    description: 'Approachable header callout emphasizing education, projects, and potential.',
    bestFor: 'Students, Graduates, Interns, Apprentices',
    component: FresherTemplate,
  },
  {
    id: 'ats-plain',
    name: 'ATS-Plain',
    badge: '100% ATS',
    description: 'Pure single-column semantic layout engineered for strict applicant portals.',
    bestFor: 'Government, Trades, Corporate Portals',
    component: AtsPlainTemplate,
  },
];

export function getTemplateDefinition(id: TemplateId): TemplateDefinition {
  return TEMPLATE_REGISTRY.find((t) => t.id === id) ?? TEMPLATE_REGISTRY[0];
}
