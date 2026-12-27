import html2pdf from 'html2pdf.js';
import type { NoteColors } from '../types/note';
import {
  applyThemeAndLayoutToHtml,
  buildPrintPortalMarkup,
  sanitizeFilename,
  stripContentEditable,
} from './noteProcessor';

export function buildExportHtml(
  rawHtml: string,
  colors: NoteColors,
  bodySizePt: number,
  pageMarginMm: number,
  title: string
): string {
  return applyThemeAndLayoutToHtml(stripContentEditable(rawHtml), colors, bodySizePt, pageMarginMm, title);
}

/**
 * Synchronous native print via scoped #print-portal so mobile browsers
 * preserve the user gesture and Studio UI / Footer Credit never print.
 */
export function triggerNativePrintPortal(
  rawHtml: string,
  colors: NoteColors,
  bodySizePt: number,
  pageMarginMm: number,
  title: string
): void {
  const portal = document.getElementById('print-portal');
  if (!portal) {
    window.print();
    return;
  }

  const themed = buildExportHtml(rawHtml, colors, bodySizePt, pageMarginMm, title);
  const originalTitle = document.title;
  document.title = sanitizeFilename(title);
  portal.innerHTML = buildPrintPortalMarkup(themed);

  const cleanup = () => {
    document.title = originalTitle;
    portal.innerHTML = '';
    window.removeEventListener('afterprint', cleanup);
  };
  window.addEventListener('afterprint', cleanup);

  // Trigger print synchronously (no setTimeout!)
  window.print();
}

/**
 * Direct Zero-Gap PDF download via html2pdf.js WITHOUT 'avoid-all'.
 */
export async function downloadDirectZeroGapPdf(
  rawHtml: string,
  colors: NoteColors,
  bodySizePt: number,
  pageMarginMm: number,
  title: string
): Promise<void> {
  const themed = buildExportHtml(rawHtml, colors, bodySizePt, pageMarginMm, title);
  const filename = `${sanitizeFilename(title)}.pdf`;

  // Create off-screen sandbox container so styles stay isolated
  const sandbox = document.createElement('div');
  sandbox.style.position = 'fixed';
  sandbox.style.left = '-10000px';
  sandbox.style.top = '0';
  sandbox.style.width = '794px'; // A4 width @ ~96dpi
  sandbox.style.background = '#ffffff';
  sandbox.style.backgroundImage = 'none';
  sandbox.style.color = '#1f2937';
  sandbox.style.boxSizing = 'border-box';
  sandbox.style.overflow = 'visible';
  sandbox.innerHTML = buildPrintPortalMarkup(themed);

  // Strip .no-print elements from PDF sandbox
  sandbox.querySelectorAll('.no-print').forEach((el) => el.remove());

  document.body.appendChild(sandbox);
  try {
    const worker = html2pdf();
    await worker
      .set({
        margin: [pageMarginMm, pageMarginMm, pageMarginMm, pageMarginMm],
        filename,
        image: { type: 'jpeg', quality: 0.96 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          letterRendering: true,
          backgroundColor: '#ffffff',
          scrollY: 0,
        },
        jsPDF: {
          unit: 'mm',
          format: 'a4',
          orientation: 'portrait',
        },
        // CRITICAL ANTI-GAP RULE: NO 'avoid-all'!
        pagebreak: {
          mode: ['css'],
          avoid: ['tr', '.svg-box', '.flowchart-wrap'],
        },
      } as Record<string, unknown>)
      .from(sandbox)
      .save();
  } finally {
    sandbox.remove();
  }
}

export function downloadStandaloneHtmlFile(
  rawHtml: string,
  colors: NoteColors,
  bodySizePt: number,
  pageMarginMm: number,
  title: string
): void {
  const themed = buildExportHtml(rawHtml, colors, bodySizePt, pageMarginMm, title);
  const blob = new Blob([themed], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${sanitizeFilename(title)}.html`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function copyHtmlToClipboard(
  rawHtml: string,
  colors: NoteColors,
  bodySizePt: number,
  pageMarginMm: number,
  title: string
): Promise<boolean> {
  const themed = buildExportHtml(rawHtml, colors, bodySizePt, pageMarginMm, title);
  try {
    await navigator.clipboard.writeText(themed);
    return true;
  } catch {
    return false;
  }
}

export async function shareNoteHtml(
  rawHtml: string,
  colors: NoteColors,
  bodySizePt: number,
  pageMarginMm: number,
  title: string
): Promise<'shared' | 'copied' | 'cancelled'> {
  const themed = buildExportHtml(rawHtml, colors, bodySizePt, pageMarginMm, title);
  const filename = `${sanitizeFilename(title)}.html`;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const file = new File([themed], filename, { type: 'text/html' });
      const canShareFiles =
        typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
      if (canShareFiles) {
        await navigator.share({
          title,
          text: `Clinical Ward Note: ${title}`,
          files: [file],
        });
      } else {
        await navigator.share({
          title,
          text: `Clinical Ward Note: ${title}`,
        });
      }
      return 'shared';
    } catch (err) {
      const e = err as { name?: string };
      if (e?.name === 'AbortError') return 'cancelled';
    }
  }

  const ok = await copyHtmlToClipboard(rawHtml, colors, bodySizePt, pageMarginMm, title);
  return ok ? 'copied' : 'cancelled';
}
