import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { createWorker } from 'tesseract.js';
import { COPY } from '../../content/copy';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export type FileReadResult =
  | { ok: true; text: string; isLikelyScan?: false }
  | { ok: true; text: ''; isLikelyScan: true; buffer: ArrayBuffer }
  | { ok: false; error: string };

async function readPdfText(buffer: ArrayBuffer, signal?: AbortSignal): Promise<string> {
  const data = new Uint8Array(buffer.slice(0));
  const loadingTask = pdfjsLib.getDocument({
    data,
    disableAutoFetch: true,
    disableStream: true,
  });

  const onAbort = () => {
    void loadingTask.destroy();
  };

  if (signal?.aborted) {
    void loadingTask.destroy();
    throw new Error('Cancelled');
  }
  signal?.addEventListener('abort', onAbort);

  try {
    const pdf = await loadingTask.promise;
    const pages: string[] = [];

    for (let i = 1; i <= pdf.numPages; i += 1) {
      if (signal?.aborted) throw new Error('Cancelled');
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      let lastY: number | null = null;
      let pageText = '';

      for (const item of content.items) {
        if (!('str' in item)) continue;
        const y = Array.isArray(item.transform) ? item.transform[5] : null;
        if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
          pageText += '\n';
        } else if (pageText && !pageText.endsWith('\n') && !pageText.endsWith(' ')) {
          pageText += ' ';
        }
        pageText += item.str;
        lastY = y;
      }
      pages.push(pageText.trim());
    }

    return pages.join('\n\n');
  } finally {
    signal?.removeEventListener('abort', onAbort);
  }
}

export async function readResumeFile(
  file: File,
  signal?: AbortSignal
): Promise<FileReadResult> {
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, error: COPY.resumeImport.tooLarge };
  }

  const name = file.name.toLowerCase();
  const isPdf = file.type === 'application/pdf' || name.endsWith('.pdf');
  const isDocx =
    file.type ===
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    name.endsWith('.docx');
  const isTxt = file.type.startsWith('text/') || name.endsWith('.txt');

  if (!isPdf && !isDocx && !isTxt) {
    return { ok: false, error: COPY.resumeImport.wrongType };
  }

  try {
    if (isTxt) {
      const text = await file.text();
      return { ok: true, text };
    }

    const buffer = await file.arrayBuffer();
    if (signal?.aborted) {
      return { ok: false, error: 'Cancelled' };
    }

    if (isDocx) {
      const res = await mammoth.extractRawText({ arrayBuffer: buffer });
      return { ok: true, text: res.value ?? '' };
    }

    // PDF
    const text = await readPdfText(buffer, signal);
    if (text.replace(/\s+/g, '').length < 40) {
      return { ok: true, text: '', isLikelyScan: true, buffer };
    }
    return { ok: true, text };
  } catch (err) {
    if ((err as Error).message === 'Cancelled') {
      return { ok: false, error: 'Cancelled' };
    }
    return { ok: false, error: COPY.resumeImport.readError };
  }
}

export async function extractTextWithOcr(
  buffer: ArrayBuffer,
  signal?: AbortSignal
): Promise<string> {
  const data = new Uint8Array(buffer.slice(0));
  const pdf = await pdfjsLib.getDocument({ data }).promise;

  const ocrWorker = await createWorker('eng');
  const pages: string[] = [];

  try {
    const maxPages = Math.min(pdf.numPages, 3);
    for (let i = 1; i <= maxPages; i += 1) {
      if (signal?.aborted) throw new Error('Cancelled');
      const page = await pdf.getPage(i);
      const viewport = page.getViewport({ scale: 1.8 });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) continue;
      await page.render({ canvasContext: ctx, viewport, canvas }).promise;
      const {
        data: { text },
      } = await ocrWorker.recognize(canvas);
      if (text.trim()) pages.push(text.trim());
    }
  } finally {
    await ocrWorker.terminate();
  }

  return pages.join('\n\n');
}
