import { extractAtsPlainText } from '../ats/atsEngine';
import type { ResumeDocument } from '../../types/resume';

export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function sanitizeFileName(raw: string, fallback = 'CraftCV-Resume'): string {
  const cleaned = raw.trim().replace(/[<>:"/\\|?*]+/g, '');
  return cleaned || fallback;
}

export function downloadPlainText(resume: ResumeDocument, fileName: string): void {
  const raw = extractAtsPlainText(resume);
  // Keep clean reading order without decorative symbols
  const clean = raw
    .replace(/^[•·▪▸–—-]\s*/gm, '')
    .replace(/\s*\|\s*/g, '  ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  const blob = new Blob([clean], { type: 'text/plain;charset=utf-8' });
  triggerBlobDownload(blob, `${sanitizeFileName(fileName)}.txt`);
}
