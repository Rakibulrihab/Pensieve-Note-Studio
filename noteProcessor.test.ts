import test from 'node:test';
import assert from 'node:assert/strict';
import {
  appendVivaToNoteHtml,
  applyThemeAndLayoutToHtml,
  buildGeneratedNotePrompt,
  estimateGenerationSeconds,
  extractPlainTextFromHtml,
  extractTitleFromHtml,
  filterThoughtParts,
  formatCountdownMMSS,
  isHtmlComplete,
  normalizeNoteHtmlColors,
  sanitizeFilename,
  stripContentEditable,
  stripMarkdownFences,
} from './noteProcessor';
import { DEFAULT_REFINEMENT_CHIPS } from './constants';

test('filterThoughtParts strips thought blocks and preserves real text', () => {
  const parts = [
    { thought: true, text: 'Let me think about HTML...' },
    { thought: false, text: '<!DOCTYPE html>' },
    { text: '<html></html>' },
  ];
  const filtered = filterThoughtParts(parts);
  assert.equal(filtered.length, 2);
  assert.equal(filtered.map((p) => p.text).join(''), '<!DOCTYPE html><html></html>');
});

test('stripMarkdownFences removes html code fences cleanly', () => {
  const raw = '```html\n<!DOCTYPE html><html><body>Hi</body></html>\n```';
  assert.equal(stripMarkdownFences(raw), '<!DOCTYPE html><html><body>Hi</body></html>');
});

test('normalizeNoteHtmlColors converts hardcoded Ward Note hexes to CSS variables', () => {
  const raw = `<style>.banner{background:#0b5394;border-left:5px solid #f59e0b;}.meta{background:#2b78be;}.sub{color:#0f766e;}</style><div style="color:#0b5394;">Test</div>`;
  const normalized = normalizeNoteHtmlColors(raw);
  assert.ok(normalized.includes('var(--primary)'));
  assert.ok(normalized.includes('var(--secondary)'));
  assert.ok(normalized.includes('var(--accent)'));
  assert.ok(normalized.includes('var(--subhead)'));
  assert.equal(normalized.includes('#0b5394'), false);
});

test('applyThemeAndLayoutToHtml updates variables, strips contentEditable, and sets title', () => {
  const raw = `<!DOCTYPE html><html><head><title>Old</title></head><body contenteditable="true"><h1>Hello</h1></body></html>`;
  const out = applyThemeAndLayoutToHtml(
    raw,
    { primary: '#991b1b', secondary: '#dc2626', accent: '#facc15', subhead: '#b91c1c' },
    9.5,
    8,
    'Cardiology Shock'
  );
  assert.ok(out.includes('<title>Cardiology Shock</title>'));
  assert.ok(out.includes('--primary: #991b1b !important;'));
  assert.ok(out.includes('--body-size: 9.5pt !important;'));
  assert.ok(out.includes('--page-margin: 8mm !important;'));
  assert.equal(/contenteditable/i.test(out), false);
});

test('stripContentEditable removes boolean and valued attributes', () => {
  assert.equal(stripContentEditable('<div contenteditable="true">A</div>'), '<div>A</div>');
  assert.equal(stripContentEditable('<div contenteditable>B</div>'), '<div>B</div>');
});

test('isHtmlComplete detects truncated output missing closing html tag', () => {
  assert.equal(isHtmlComplete('<html><body>Done</body></html>'), true);
  assert.equal(isHtmlComplete('<html><body>Cut off mid-way'), false);
});

test('estimateGenerationSeconds follows formula and caps at 420s', () => {
  assert.equal(
    estimateGenerationSeconds({ totalBytes: 0, totalAudioSeconds: 0, slideCount: 0, mode: 'new' }),
    60
  );
  assert.equal(
    estimateGenerationSeconds({ totalBytes: 10 * 1024 * 1024, totalAudioSeconds: 120, slideCount: 2, mode: 'new' }),
    60 + 40 + 6 + 24
  );
  assert.equal(
    estimateGenerationSeconds({ totalBytes: 100 * 1024 * 1024, totalAudioSeconds: 3600, slideCount: 5, mode: 'new' }),
    420
  );
});

test('formatCountdownMMSS pads minutes and seconds', () => {
  assert.equal(formatCountdownMMSS(125), '02:05');
  assert.equal(formatCountdownMMSS(0), '00:00');
});

test('extractPlainTextFromHtml and extractTitleFromHtml work cleanly', () => {
  const html = '<html><head><title>Sepsis &amp; Shock Note</title><style>body{color:red}</style></head><body><h1>Sepsis</h1><p>Fluid 30 mL/kg</p></body></html>';
  assert.equal(extractTitleFromHtml(html), 'Sepsis & Shock Note');
  const txt = extractPlainTextFromHtml(html);
  assert.ok(txt.includes('Sepsis'));
  assert.ok(txt.includes('Fluid 30 mL/kg'));
  assert.equal(txt.includes('color:red'), false);
});

test('appendVivaToNoteHtml inserts Viva section before closing body tag', () => {
  const base = '<html><body><p>Main</p></body></html>';
  const out = appendVivaToNoteHtml(base, [
    { question: 'Define shock?', answer: 'Inadequate tissue perfusion.', yieldTag: 'Must Know' },
  ]);
  assert.ok(out.includes('Q1. Define shock?'));
  assert.ok(out.indexOf('High-Yield Viva') < out.indexOf('</body>'));
});

test('sanitizeFilename removes illegal characters', () => {
  assert.equal(sanitizeFilename('ACS / STEMI: Ward*Note?'), 'ACS_STEMI_WardNote');
});

test('buildGeneratedNotePrompt embeds selected palette and never includes creator credit', () => {
  const prompt = buildGeneratedNotePrompt({
    mode: 'refine',
    density: 'rapid',
    metadata: {
      topic: 'Shock',
      autoTopic: true,
      subject: 'Medicine',
      teacher: 'Dr. Khan',
      date: '26.12.2026',
      group: 'A1',
      recordedBy: '',
      arrangedBy: '',
      extraInstructions: 'Focus on sepsis',
    },
    colors: { primary: '#991b1b', secondary: '#dc2626', accent: '#facc15', subhead: '#b91c1c' },
    bodySizePt: 10,
    pageMarginMm: 10,
    chips: DEFAULT_REFINEMENT_CHIPS,
    hasAudio: false,
    hasSlides: false,
  });
  assert.ok(prompt.includes('--primary: #991b1b;'));
  assert.ok(prompt.includes('Rapid Ward Recap'));
  assert.ok(prompt.includes('Keep 100% Content'));
  assert.ok(prompt.includes('Focus on sepsis'));
});

test('buildGeneratedNotePrompt supports custom prompt replacement and mandatory visual constraints', () => {
  const base = {
    mode: 'new' as const,
    density: 'full' as const,
    metadata: { topic: 'Anatomy', autoTopic: false, subject: 'Anatomy', teacher: '', date: '27.12.2026', group: '', recordedBy: '', arrangedBy: '', extraInstructions: '' },
    colors: { primary: '#991b1b', secondary: '#dc2626', accent: '#facc15', subhead: '#b91c1c' },
    bodySizePt: 10, pageMarginMm: 10, chips: DEFAULT_REFINEMENT_CHIPS, hasAudio: false, hasSlides: false,
  };
  const custom = buildGeneratedNotePrompt({ ...base, promptMode: 'custom', customPrompt: 'Use my own HTML style.', visualElements: { svg: false, tables: false, flowcharts: false, warnings: false } });
  assert.ok(custom.includes('Use my own HTML style.'));
  assert.equal(custom.includes('Compact Two-Tier Header Banner'), false);
  assert.ok(custom.includes('SVG illustrations: DISABLED'));
  assert.ok(custom.includes('complete sentence'));
  const standardPlus = buildGeneratedNotePrompt({ ...base, promptMode: 'standard-plus', additionalInstructions: 'Explain difficult concepts simply.' });
  assert.ok(standardPlus.includes('Compact Two-Tier Header Banner'));
  assert.ok(standardPlus.includes('Explain difficult concepts simply.'));
  assert.ok(standardPlus.includes('subordinate to source-fidelity'));
});
