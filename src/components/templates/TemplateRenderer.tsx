import type { DocumentMode, ResumeCustomization, ResumeData } from '../../types/resume';
import { getTemplateDefinition } from './registry';

interface TemplateRendererProps {
  data: ResumeData;
  customization: ResumeCustomization;
  mode: DocumentMode;
}

export function TemplateRenderer({ data, customization, mode }: TemplateRendererProps) {
  const definition = getTemplateDefinition(customization.templateId);
  const TemplateComponent = definition.component;
  return <TemplateComponent data={data} customization={customization} mode={mode} />;
}
