import * as pdfjsLib from 'pdfjs-dist';

self.onmessage = async (event: MessageEvent<{ buffer: ArrayBuffer }>) => {
  try {
    const data = new Uint8Array(event.data.buffer);
    const loadingTask = pdfjsLib.getDocument({
      data,
      disableAutoFetch: true,
      disableStream: true,
      useWorkerFetch: false,
      // Inside a Web Worker already; run pdf.js in-thread cleanly
      worker: null as unknown as undefined,
    });
    const pdf = await loadingTask.promise;
    const pages: string[] = [];

    for (let i = 1; i <= pdf.numPages; i += 1) {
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

    self.postMessage({ ok: true, text: pages.join('\n\n') });
  } catch (err) {
    self.postMessage({
      ok: false,
      error: (err as Error).message || 'PDF read failed',
    });
  }
};
