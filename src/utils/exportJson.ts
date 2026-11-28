import { importedResumeDocumentSchema } from '../schemas/resumeSchema';
import type { ResumeDocument } from '../types/resume';

export function exportResumeAsJson(doc: ResumeDocument): void {
  const payload = JSON.stringify(doc, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeName = (doc.name || 'craftcv-resume')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-|-$/g, '');
  a.href = url;
  a.download = `${safeName || 'craftcv-resume'}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export async function parseImportedResumeJson(
  file: File
): Promise<{ ok: true; doc: Omit<ResumeDocument, 'id' | 'createdAt' | 'updatedAt'> } | { ok: false; error: string }> {
  try {
    const text = await file.text();
    const raw = JSON.parse(text);
    const parsed = importedResumeDocumentSchema.safeParse(raw);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return {
        ok: false,
        error: `Invalid CraftCV JSON file (${firstIssue?.path.join('.') || 'schema'}: ${firstIssue?.message || 'format mismatch'}).`,
      };
    }
    return {
      ok: true,
      doc: {
        name: parsed.data.name,
        domain: parsed.data.domain,
        mode: parsed.data.mode,
        data: parsed.data.data,
        customization: parsed.data.customization,
      },
    };
  } catch {
    return {
      ok: false,
      error: 'Could not parse JSON file. Please select a valid CraftCV export.',
    };
  }
}
