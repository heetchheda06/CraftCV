import { COPY } from '../../content/copy';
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
    name: COPY.designs.items.modern.name,
    badge: COPY.designs.items.modern.badge,
    description: COPY.designs.items.modern.description,
    bestFor: 'All fields, Tech, Product, Operations',
    component: ModernTemplate,
  },
  {
    id: 'classic',
    name: COPY.designs.items.classic.name,
    badge: COPY.designs.items.classic.badge,
    description: COPY.designs.items.classic.description,
    bestFor: 'Healthcare, Law, Education, Finance',
    component: ClassicTemplate,
  },
  {
    id: 'minimal',
    name: COPY.designs.items.minimal.name,
    badge: COPY.designs.items.minimal.badge,
    description: COPY.designs.items.minimal.description,
    bestFor: 'Consulting, Writing, Freelance, Design',
    component: MinimalTemplate,
  },
  {
    id: 'executive',
    name: COPY.designs.items.executive.name,
    badge: COPY.designs.items.executive.badge,
    description: COPY.designs.items.executive.description,
    bestFor: 'Business, Management, HR, Directors',
    component: ExecutiveTemplate,
  },
  {
    id: 'creative',
    name: COPY.designs.items.creative.name,
    badge: COPY.designs.items.creative.badge,
    description: COPY.designs.items.creative.description,
    bestFor: 'Design, Marketing, Creative Arts, Media',
    component: CreativeTemplate,
  },
  {
    id: 'academic',
    name: COPY.designs.items.academic.name,
    badge: COPY.designs.items.academic.badge,
    description: COPY.designs.items.academic.description,
    bestFor: 'Academia, Professors, Researchers, Medicine',
    component: AcademicTemplate,
  },
  {
    id: 'fresher',
    name: COPY.designs.items.fresher.name,
    badge: COPY.designs.items.fresher.badge,
    description: COPY.designs.items.fresher.description,
    bestFor: 'Students, Graduates, Interns, Apprentices',
    component: FresherTemplate,
  },
  {
    id: 'ats-plain',
    name: COPY.designs.items['ats-plain'].name,
    badge: COPY.designs.items['ats-plain'].badge,
    description: COPY.designs.items['ats-plain'].description,
    bestFor: 'Government, Trades, Corporate Portals',
    component: AtsPlainTemplate,
  },
];

export function getTemplateDefinition(id: TemplateId): TemplateDefinition {
  return TEMPLATE_REGISTRY.find((t) => t.id === id) ?? TEMPLATE_REGISTRY[0];
}
