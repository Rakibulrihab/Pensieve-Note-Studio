import type { DetailDensity, NoteColors, NoteMetadata, RefinementChips, SourceMode, VivaQAItem } from '../types/note';
import { GENERATED_NOTE_PROMPT_TEMPLATE, REFINEMENT_CHIP_META } from './constants';

export const ZERO_GAP_OVERRIDE_STYLE_ID = 'pensieve-zero-gap-overrides';
export const DYNAMIC_THEME_STYLE_ID = 'pensieve-dynamic-theme-vars';

export function formatDateDDMMYYYY(date: Date = new Date()): string {
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
}

export function sanitizeFilename(raw: string): string {
  const cleaned = raw
    .trim()
    .replace(/[<>:"/\\|?*\x00-\x1f]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 80);
  return cleaned || 'Ward_Note';
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildGeneratedNotePrompt(params: {
  mode: SourceMode;
  density: DetailDensity;
  metadata: NoteMetadata;
  colors: NoteColors;
  bodySizePt: number;
  pageMarginMm: number;
  chips: RefinementChips;
  hasAudio: boolean;
  hasSlides: boolean;
  promptMode?: 'standard' | 'custom' | 'standard-plus';
  customPrompt?: string;
  additionalInstructions?: string;
  visualElements?: { svg: boolean; tables: boolean; flowcharts: boolean; warnings: boolean };
}): string {
  const { mode, density, metadata, colors, bodySizePt, pageMarginMm, chips } = params;
  const topicText = metadata.topic.trim()
    ? metadata.topic.trim()
    : metadata.autoTopic
      ? '[Auto-generate concise academic topic title from the source]'
      : 'Ward Note';

  const builtInPrompt = GENERATED_NOTE_PROMPT_TEMPLATE
    .replace('{{PRIMARY}}', colors.primary)
    .replace('{{SECONDARY}}', colors.secondary)
    .replace('{{ACCENT}}', colors.accent)
    .replace('{{SUBHEAD}}', colors.subhead)
    .replace('{{BODY_SIZE}}', String(bodySizePt))
    .replace('{{PAGE_MARGIN}}', String(pageMarginMm))
    .replace('{{TOPIC}}', topicText)
    .replace('{{SUBJECT}}', metadata.subject.trim() || '(Omit if blank)')
    .replace('{{TEACHER}}', metadata.teacher.trim() || '(Omit if blank)')
    .replace('{{DATE}}', metadata.date.trim() || formatDateDDMMYYYY())
    .replace('{{GROUP}}', metadata.group.trim() || '(Omit if blank)')
    .replace('{{RECORDED_BY}}', metadata.recordedBy.trim() || '(Omit if blank)')
    .replace('{{ARRANGED_BY}}', metadata.arrangedBy.trim() || '(Omit if blank)');

  const promptMode = params.promptMode || 'standard';
  let prompt = promptMode === 'custom' ? (params.customPrompt || '').trim() : builtInPrompt;
  if (promptMode === 'custom' && !prompt) prompt = 'Create a clear, source-faithful academic note in standalone HTML. Preserve source details and use complete explanatory sentences.';

  const densityInstruction =
    density === 'rapid'
      ? '\n\n### Detail Density: Rapid Ward Recap\nUse concise wording and a compact layout for rapid revision, but do not impose a page limit or omit any source fact, qualification, classification, finding, number, or instructor emphasis. Preserve the full source content; achieve brevity through clear sentence construction and formatting only.'
      : '\n\n### Detail Density: Full Textbook (100% Details)\nCapture 100% of every clinical, academic, and practical detail thoroughly without truncating explanations, sub-classifications, or instructor remarks.';

  if (promptMode !== 'custom') prompt += densityInstruction;

  if (mode === 'refine' && promptMode !== 'custom') {
    const activeChips = REFINEMENT_CHIP_META.filter((chip) => chips[chip.key]).map(
      (chip, idx) => `${idx + 1}. ${chip.label}: ${chip.instruction}`
    );
    prompt += `\n\n### Refinement Priority Mode (Existing Note — No Audio Required)\nReformat and elevate the provided existing note into the exact standalone HTML clinical textbook design above.\n${activeChips.join('\n')}`;
  }

  if (metadata.extraInstructions.trim().length > 0 && promptMode !== 'custom') {
    prompt += `\n\n### Extra Focus / Refinement Instructions\n${metadata.extraInstructions.trim()}`;
  }
  if (promptMode === 'standard-plus' && params.additionalInstructions?.trim()) {
    prompt += `\n\n### Additional User Preferences (Non-Overriding)\n${params.additionalInstructions.trim()}\nThese preferences are subordinate to source-fidelity, clinical accuracy, and complete-sentence requirements. Do not omit or alter source information to satisfy them.`;
  }

  const visuals = params.visualElements || { svg: true, tables: true, flowcharts: true, warnings: true };
  prompt += `\n\n### Visual Element Controls (Mandatory)\n- SVG illustrations: ${visuals.svg ? 'ENABLED; use when useful.' : 'DISABLED; use complete text instead.'}\n- Comparison tables: ${visuals.tables ? 'ENABLED; use when useful.' : 'DISABLED; express comparisons as complete-sentence bullets.'}\n- Flowcharts: ${visuals.flowcharts ? 'ENABLED; use for sequential pathways.' : 'DISABLED; express processes as numbered steps.'}\n- Clinical warning/highlight boxes: ${visuals.warnings ? 'ENABLED; use contextual callouts.' : 'DISABLED; preserve warnings in ordinary text.'}\nDisabling a visual format NEVER authorizes deleting or weakening the underlying information.`;

  prompt += `\n\n### Non-Negotiable Sentence Completeness & Source Fidelity\n1. Every explanatory bullet, numbered point, table cell, callout sentence, and caption must be a grammatically and semantically complete sentence unless it is a short label, heading, or terminology entry.\n2. Never convert prose into sentence fragments. Write “Ganglion cells are absent in both Meissner's and Auerbach's plexuses,” not “Ganglion cells absent in Meissner's and Auerbach's plexuses.”\n3. Break long paragraphs into shorter bullets without deleting causal links, qualifiers, exceptions, or context.\n4. Preserve all source-provided numbers, units, thresholds, drug names, doses, mechanisms, classifications, findings, procedures, instructor emphasis, and uncertainty. Do not silently correct the source.\n5. Do not invent missing facts or imply complete coverage unless every source segment has actually been checked. Mark unclear source content as unclear rather than guessing.\n6. Never change clinical meaning to make wording shorter. Never sacrifice clarity or sentence completeness for visual compactness.\n7. Never include app branding, Harry Potter styling, or creator credit text inside the academic note HTML.`;

  return prompt;
}

/**
 * Enforces disabled visual formats after generation as a renderer-side safeguard.
 * Text content is retained and converted to ordinary readable structures.
 */
export function enforceVisualElementPreferences(
  html: string,
  enabled: { svg: boolean; tables: boolean; flowcharts: boolean; warnings: boolean }
): string {
  if (typeof DOMParser === 'undefined' || typeof XMLSerializer === 'undefined') return html;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  if (!enabled.svg) {
    doc.querySelectorAll('svg').forEach((svg) => {
      const fallback = doc.createElement('p');
      fallback.className = 'visual-fallback';
      const description = svg.getAttribute('aria-label') || svg.querySelector('title, desc')?.textContent || svg.textContent || 'Illustration omitted by visual settings.';
      fallback.textContent = description.trim();
      svg.replaceWith(fallback);
    });
    doc.querySelectorAll('img[data-generated-diagram], .svg-box').forEach((el) => {
      if (el.tagName.toLowerCase() === 'img') {
        const p = doc.createElement('p'); p.textContent = (el as HTMLImageElement).alt || 'Diagram omitted by visual settings.'; el.replaceWith(p);
      }
    });
  }
  if (!enabled.tables) {
    doc.querySelectorAll('table').forEach((table) => {
      const list = doc.createElement('div'); list.className = 'table-as-text';
      table.querySelectorAll('tr').forEach((tr) => {
        const cells = Array.from(tr.querySelectorAll('th,td')).map((cell) => (cell.textContent || '').trim()).filter(Boolean);
        if (!cells.length) return;
        const item = doc.createElement('p');
        item.textContent = cells.length > 1 ? `${cells[0]}: ${cells.slice(1).join('; ')}` : cells[0];
        list.appendChild(item);
      });
      table.replaceWith(list);
    });
  }
  if (!enabled.flowcharts) {
    doc.querySelectorAll('.flowchart-wrap, .flowchart, [data-flowchart="true"]').forEach((flow) => {
      const list = doc.createElement('ol'); list.className = 'flowchart-as-steps';
      const candidates = Array.from(flow.querySelectorAll('.step, .flow-step, li, [data-step]'));
      const source = candidates.length ? candidates : Array.from(flow.children);
      source.forEach((node) => {
        const value = (node.textContent || '').replace(/\s+/g, ' ').trim();
        if (value) { const li = doc.createElement('li'); li.textContent = value; list.appendChild(li); }
      });
      if (!list.children.length) { const li = doc.createElement('li'); li.textContent = (flow.textContent || '').replace(/\s+/g, ' ').trim(); list.appendChild(li); }
      flow.replaceWith(list);
    });
  }
  if (!enabled.warnings) {
    doc.querySelectorAll('.warning, .clinical-warning, .alert, .callout, .warning-box, .exam-alert, .high-yield, .viva-alert, .viva-box, .clinical-alert, [data-callout], [role="alert"], [class*="warning"], [class*="alert"]').forEach((box) => {
      const plain = doc.createElement('div');
      plain.className = 'warning-as-text';
      plain.textContent = (box.textContent || '').replace(/\s+/g, ' ').trim();
      box.replaceWith(plain);
    });
  }
  return `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`;
}

/**
 * Strips thinking blocks from raw Gemini generateContent candidate parts.
 */
export function filterThoughtParts<T extends { thought?: boolean; text?: string }>(parts: T[] | undefined): T[] {
  if (!Array.isArray(parts)) return [];
  return parts.filter((part) => part && part.thought !== true);
}

/**
 * Removes markdown code fences around returned HTML.
 */
export function stripMarkdownFences(raw: string): string {
  let text = raw.trim();
  if (/^```(?:html|HTML|xml)?\s*\n?/.test(text)) {
    text = text.replace(/^```(?:html|HTML|xml)?\s*\n?/, '');
  }
  if (/```\s*$/.test(text)) {
    text = text.replace(/```\s*$/, '');
  }
  const idx = text.search(/<!doctype\s+html/i);
  if (idx > 0 && idx < 350) {
    text = text.slice(idx);
  }
  return text.trim();
}

/**
 * Normalizes hardcoded classic Ward Note hex colors returned by AI into
 * dynamic CSS variables so live Color Studio switching updates 100% reliably.
 */
export function normalizeNoteHtmlColors(html: string): string {
  if (!html) return html;

  const replaceHexInStyleAndInline = (segment: string): string => {
    return segment
      .replace(/#0b5394\b/gi, 'var(--primary)')
      .replace(/#2b78be\b/gi, 'var(--secondary)')
      .replace(/#f59e0b\b/gi, 'var(--accent)')
      .replace(/#0f766e\b/gi, 'var(--subhead)');
  };

  // Replace inside <style>...</style> blocks, avoiding :root variable declarations themselves
  let out = html.replace(/<style\b([^>]*)>([\s\S]*?)<\/style>/gi, (_match, attrs: string, css: string) => {
    const updatedCss = css.replace(/(:root\s*\{[\s\S]*?\})|([^}]+)(?=$|\})/gi, (chunk, rootBlock: string | undefined) => {
      if (rootBlock) return rootBlock;
      return chunk
        .replace(/(:\s*[^;]*?)#0b5394\b/gi, '$1var(--primary)')
        .replace(/(:\s*[^;]*?)#2b78be\b/gi, '$1var(--secondary)')
        .replace(/(:\s*[^;]*?)#f59e0b\b/gi, '$1var(--accent)')
        .replace(/(:\s*[^;]*?)#0f766e\b/gi, '$1var(--subhead)')
        .replace(/(border[^;]*?)#0b5394\b/gi, '$1var(--primary)')
        .replace(/(border[^;]*?)#2b78be\b/gi, '$1var(--secondary)')
        .replace(/(border[^;]*?)#f59e0b\b/gi, '$1var(--accent)')
        .replace(/(border[^;]*?)#0f766e\b/gi, '$1var(--subhead)');
    });
    return `<style${attrs}>${updatedCss}</style>`;
  });

  // Replace inside inline style="..." attributes (keeping SVG attributes clean unless in style="")
  out = out.replace(/style="([^"]*)"/gi, (_m, styleContent: string) => {
    return `style="${replaceHexInStyleAndInline(styleContent)}"`;
  });
  out = out.replace(/style='([^']*)'/gi, (_m, styleContent: string) => {
    return `style='${replaceHexInStyleAndInline(styleContent)}'`;
  });

  return out;
}

/**
 * Generates the CSS string for live theme variables + zero-gap page break rules.
 */
export function buildInjectedNoteCss(colors: NoteColors, bodySizePt: number, pageMarginMm: number): string {
  return `
:root {
  --primary: ${colors.primary} !important;
  --secondary: ${colors.secondary} !important;
  --accent: ${colors.accent} !important;
  --subhead: ${colors.subhead} !important;
  --body-size: ${bodySizePt}pt !important;
  --page-margin: ${pageMarginMm}mm !important;
}
html, body {
  background-image: none !important;
}
body {
  font-size: var(--body-size, ${bodySizePt}pt) !important;
  color: #1f2937;
  background: #ffffff;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}
@page {
  size: A4;
  margin: ${pageMarginMm}mm;
}
thead {
  display: table-header-group;
}
table { width: 100%; max-width: 100%; border-collapse: collapse; }
th, td { overflow-wrap: anywhere; vertical-align: top; }
img, svg, canvas { max-width: 100% !important; height: auto; }
p, li { orphans: 2; widows: 2; }
.flowchart-wrap, .svg-box { max-width: 100%; overflow-wrap: anywhere; }
section, ul, ol, table, .grid, .two-col, .card {
  break-inside: auto !important;
  page-break-inside: auto !important;
}
tr, svg, .svg-box, .flowchart-wrap {
  break-inside: avoid !important;
  page-break-inside: avoid !important;
}
h1, h2, h3, h4 {
  break-after: avoid !important;
  page-break-after: avoid !important;
}
@media print {
  .no-print {
    display: none !important;
  }
  body {
    padding: 0 !important;
    margin: 0 !important;
    max-width: none !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
}
`.trim();
}

/**
 * Removes contentEditable attributes cleanly before exporting or printing.
 */
export function stripContentEditable(html: string): string {
  return html
    .replace(/\s+contenteditable\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s+contenteditable(?=[\s>])/gi, '');
}

/**
 * Injects normalized theme variables, zero-gap rules, and optional dynamic <title>
 * into a standalone HTML document string.
 */
export function applyThemeAndLayoutToHtml(
  rawHtml: string,
  colors: NoteColors,
  bodySizePt: number,
  pageMarginMm: number,
  customTitle?: string,
  opts?: { forPreview?: boolean }
): string {
  let html = stripContentEditable(normalizeNoteHtmlColors(rawHtml));
  if (opts?.forPreview) {
    html = html
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
  }
  const themeStyleTag = `<style id="${DYNAMIC_THEME_STYLE_ID}">\n${buildInjectedNoteCss(colors, bodySizePt, pageMarginMm)}\n</style>`;

  // Remove any previously injected Pensieve override style tag
  html = html.replace(new RegExp(`<style[^>]*id=["']${DYNAMIC_THEME_STYLE_ID}["'][^>]*>[\\s\\S]*?<\\/style>`, 'gi'), '');

  if (customTitle && customTitle.trim().length > 0) {
    const safeTitle = escapeHtml(customTitle.trim());
    if (/<title[^>]*>[\s\S]*?<\/title>/i.test(html)) {
      html = html.replace(/<title[^>]*>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);
    } else if (/<head[^>]*>/i.test(html)) {
      html = html.replace(/<head[^>]*>/i, (m) => `${m}\n<title>${safeTitle}</title>`);
    }
  }

  if (/<\/head\s*>/i.test(html)) {
    html = html.replace(/<\/head\s*>/i, `${themeStyleTag}\n</head>`);
  } else if (/<body[^>]*>/i.test(html)) {
    html = html.replace(/<body[^>]*>/i, (m) => `${themeStyleTag}\n${m}`);
  } else {
    html = `${themeStyleTag}\n${html}`;
  }

  return html;
}

export function isHtmlComplete(html: string): boolean {
  if (!html || !html.trim()) return true;
  return /<\/html\s*>/i.test(html);
}

export function decodeHtmlEntities(raw: string): string {
  return raw
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ');
}

export function extractTitleFromHtml(html: string): string {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  if (titleMatch && titleMatch[1].trim()) {
    return decodeHtmlEntities(titleMatch[1].replace(/<[^>]+>/g, '').trim());
  }
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1Match && h1Match[1].trim()) {
    return decodeHtmlEntities(h1Match[1].replace(/<[^>]+>/g, '').trim());
  }
  return 'Ward Note';
}

export function extractPlainTextFromHtml(html: string): string {
  return html
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(?:p|div|li|tr|h[1-6]|section)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

/**
 * Time-Turner Reverse Countdown Estimate:
 * base 60s + ~4s/MB + ~3s/min of audio + 12s/slide, capped at 420s.
 */
export function estimateGenerationSeconds(params: {
  totalBytes: number;
  totalAudioSeconds: number;
  slideCount: number;
  mode: SourceMode;
}): number {
  const totalMb = Math.max(0, params.totalBytes) / (1024 * 1024);
  const audioMinutes = Math.max(0, params.totalAudioSeconds) / 60;
  const base = params.mode === 'refine' ? 45 : 60;
  const estimate = Math.round(base + totalMb * 4 + audioMinutes * 3 + Math.max(0, params.slideCount) * 12);
  return Math.max(30, Math.min(420, estimate));
}

export function formatCountdownMMSS(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatDurationCompact(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '--:--';
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

/**
 * Appends 5 high-yield Viva Q&A items cleanly inside a clinical Ward Note section.
 */
export function appendVivaToNoteHtml(html: string, items: VivaQAItem[]): string {
  if (!items || items.length === 0) return html;
  const rows = items
    .map(
      (item, idx) => `
      <div style="background:#fef2f2;border-left:4px solid #dc2626;border-radius:4px;padding:7px 10px;margin:7px 0;break-inside:avoid;page-break-inside:avoid;">
        <div style="font-weight:700;color:#b91c1c;font-size:9.5pt;margin-bottom:3px;">
          Q${idx + 1}. ${escapeHtml(item.question)}
          <span style="display:inline-block;background:#fecaca;color:#991b1b;padding:1px 5px;border-radius:3px;font-size:8pt;margin-left:6px;">${escapeHtml(item.yieldTag)}</span>
        </div>
        <div style="font-size:9.2pt;color:#1f2937;line-height:1.42;">
          <strong>Ans:</strong> ${escapeHtml(item.answer)}
        </div>
      </div>`
    )
    .join('\n');

  const sectionHtml = `
<section style="margin-top:14px;">
  <h2 style="font-size:13pt;color:var(--primary);border-bottom:1.5px solid #cbd5e1;padding-bottom:4px;margin:12px 0 8px 0;break-after:avoid;page-break-after:avoid;">
    <span style="background:var(--primary);color:#ffffff;padding:2px 8px;border-radius:3px;font-weight:700;margin-right:6px;">V</span>
    High-Yield Viva &amp; Oral Exam Q&amp;A
  </h2>
  ${rows}
</section>
`;

  if (/<\/body\s*>/i.test(html)) {
    return html.replace(/<\/body\s*>/i, `${sectionHtml}\n</body>`);
  }
  return `${html}\n${sectionHtml}`;
}

/**
 * Extracts body inner HTML + head styles for synchronous #print-portal rendering.
 */
export function buildPrintPortalMarkup(fullHtml: string): string {
  const cleaned = stripContentEditable(fullHtml);
  const styleBlocks = Array.from(cleaned.matchAll(/<style\b[^>]*>[\s\S]*?<\/style>/gi)).map((m) => m[0]).join('\n');
  const bodyMatch = cleaned.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const bodyInner = bodyMatch ? bodyMatch[1] : cleaned;
  // Scope body rules inside #print-portal so studio shell isn't disturbed before/after print
  const scopedStyles = styleBlocks.replace(/(^|\})\s*body\s*\{/gi, '$1 #print-portal-doc {');
  return `${scopedStyles}\n<div id="print-portal-doc">${bodyInner}</div>`;
}
