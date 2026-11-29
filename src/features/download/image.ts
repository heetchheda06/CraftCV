import { toPng } from 'html-to-image';
import { sanitizeFileName, triggerBlobDownload } from './txt';

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const res = await fetch(dataUrl);
  return res.blob();
}

export async function downloadPngPages(
  element: HTMLElement | null,
  fileName: string
): Promise<void> {
  if (!element) {
    throw new Error('Resume element not ready');
  }
  const safeName = sanitizeFileName(fileName);
  const dataUrl = await toPng(element, {
    pixelRatio: 2,
    backgroundColor: '#FFFFFF',
    cacheBust: true,
  });
  const blob = await dataUrlToBlob(dataUrl);
  triggerBlobDownload(blob, `${safeName}.png`);
}

export async function downloadShareImage(
  element: HTMLElement | null,
  fileName: string,
  title: string
): Promise<void> {
  if (!element) {
    throw new Error('Resume element not ready');
  }
  const safeName = sanitizeFileName(fileName);
  const pageDataUrl = await toPng(element, {
    pixelRatio: 2,
    backgroundColor: '#FFFFFF',
    cacheBust: true,
  });

  const img = new Image();
  img.src = pageDataUrl;
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('Image load failed'));
  });

  const width = 1200;
  const height = 630;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  // Calm off-white background with subtle indigo/teal tint
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, '#EEF2FF');
  grad.addColorStop(1, '#F0FDFA');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Left brand + title
  ctx.fillStyle = '#6366F1';
  ctx.font = '600 22px Inter, sans-serif';
  ctx.fillText('CraftCV', 64, 92);

  ctx.fillStyle = '#1C1917';
  ctx.font = '600 42px Inter, sans-serif';
  ctx.fillText(title.slice(0, 28) || 'My Resume', 64, 170);

  ctx.fillStyle = '#57534E';
  ctx.font = '400 22px Inter, sans-serif';
  ctx.fillText('Created with CraftCV', 64, 215);

  // Right resume card preview
  const cardH = 540;
  const cardW = Math.round((img.width / img.height) * cardH);
  const cardX = width - cardW - 64;
  const cardY = (height - cardH) / 2;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.14)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cardX, cardY, cardW, cardH);
  ctx.restore();

  ctx.drawImage(img, cardX, cardY, cardW, cardH);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/png')
  );
  if (!blob) throw new Error('Could not build share image');
  triggerBlobDownload(blob, `${safeName}-share.png`);
}
