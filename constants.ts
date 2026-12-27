import type { HouseMood, ModelOption, NotePalette, RefinementChips } from '../types/note';

export const HOUSE_MOODS: HouseMood[] = [
  {
    id: 'gryffindor',
    name: 'Gryffindor',
    shortLabel: 'Gryff',
    swatchPrimary: '#991b1b',
    swatchAccent: '#fde047',
    bgHint: '#faf2e1',
    topbarColor: '#7f1d1d',
    tagline: 'The Lion’s Den · Firelight & Scarlet',
  },
  {
    id: 'slytherin',
    name: 'Slytherin',
    shortLabel: 'Slyth',
    swatchPrimary: '#065f46',
    swatchAccent: '#cbd5e1',
    bgHint: '#ecf5f0',
    topbarColor: '#064e3b',
    tagline: 'The Serpent’s Sanctum · Emerald Depths',
  },
  {
    id: 'ravenclaw',
    name: 'Ravenclaw',
    shortLabel: 'Raven',
    swatchPrimary: '#1e3a8a',
    swatchAccent: '#f59e0b',
    bgHint: '#edf3fb',
    topbarColor: '#172554',
    tagline: 'The Astral Observatory · Starlight & Bronze',
  },
  {
    id: 'hufflepuff',
    name: 'Hufflepuff',
    shortLabel: 'Huff',
    swatchPrimary: '#854d0e',
    swatchAccent: '#facc15',
    bgHint: '#fcf6e3',
    topbarColor: '#292524',
    tagline: 'The Golden Burrow · Sunlight & Greenery',
  },
];

export const NOTE_PALETTES: NotePalette[] = [
  {
    id: 'ravenclaw-cobalt',
    name: 'Ravenclaw Cobalt',
    primary: '#0b5394',
    secondary: '#2b78be',
    accent: '#f59e0b',
    subhead: '#0f766e',
  },
  {
    id: 'gryffindor-scarlet',
    name: 'Gryffindor Scarlet',
    primary: '#991b1b',
    secondary: '#dc2626',
    accent: '#facc15',
    subhead: '#b91c1c',
  },
  {
    id: 'slytherin-emerald',
    name: 'Slytherin Emerald',
    primary: '#065f46',
    secondary: '#059669',
    accent: '#cbd5e1',
    subhead: '#0f766e',
  },
  {
    id: 'hufflepuff-amber',
    name: 'Hufflepuff Amber',
    primary: '#854d0e',
    secondary: '#ca8a04',
    accent: '#1e293b',
    subhead: '#a16207',
  },
  {
    id: 'dumbledore-violet',
    name: 'Dumbledore Violet',
    primary: '#5b21b6',
    secondary: '#7c3aed',
    accent: '#f472b6',
    subhead: '#6d28d9',
  },
  {
    id: 'ministry-teal',
    name: 'Ministry Teal',
    primary: '#115e59',
    secondary: '#0d9488',
    accent: '#f59e0b',
    subhead: '#0369a1',
  },
  {
    id: 'hogwarts-ink',
    name: 'Hogwarts Ink',
    primary: '#1e293b',
    secondary: '#475569',
    accent: '#f59e0b',
    subhead: '#0f766e',
  },
  {
    id: 'marauder-bronze',
    name: 'Marauder Bronze',
    primary: '#9a3412',
    secondary: '#ea580c',
    accent: '#14b8a6',
    subhead: '#c2410c',
  },
];

export const DEFAULT_MODEL_ID = 'gemini-3.5-flash-lite';
export const FALLBACK_FAST_MODEL_ID = 'gemini-3.5-flash-lite';

export const CURATED_MODELS: ModelOption[] = [
  { id: 'gemini-3.5-flash-lite', label: 'Gemini 3.5 Flash-Lite · Suggested starting model' },
];

export const DEFAULT_REFINEMENT_CHIPS: RefinementChips = {
  keepContent: true,
  verticalBullets: true,
  cardsTables: true,
  svgFlowcharts: false,
  vivaBoxes: false,
  zeroGaps: false,
};

export const REFINEMENT_CHIP_META: Array<{
  key: keyof RefinementChips;
  label: string;
  defaultPlus?: boolean;
  instruction: string;
}> = [
  {
    key: 'keepContent',
    label: 'Keep 100% Content',
    instruction: 'Strictly preserve 100% of facts, numbers, definitions, classifications, tables, and Bengali/native instructor quotes without dropping any detail.',
  },
  {
    key: 'verticalBullets',
    label: 'Vertical Bullets',
    instruction: 'Convert dense prose paragraphs into vertically stacked, lead-in bold bullet points (one distinct point per line).',
  },
  {
    key: 'cardsTables',
    label: 'Cards & Tables',
    instruction: 'Add green (#ecfdf5) and rose (#fef2f2) side-by-side comparison cards and crisp textbook tables wherever comparisons exist.',
  },
  {
    key: 'svgFlowcharts',
    label: 'SVG & Flowcharts',
    defaultPlus: true,
    instruction: 'Add clean labeled inline SVG diagrams inside dashed boxes and compact horizontal arrow flowcharts for mechanisms and workflows.',
  },
  {
    key: 'vivaBoxes',
    label: 'Viva Alert Boxes',
    defaultPlus: true,
    instruction: 'Add targeted High-Yield Exam / Viva Alert callout boxes (#fef2f2 / #dc2626) and Practical SAQ boxes (#ffedd5 / #ea580c).',
  },
  {
    key: 'zeroGaps',
    label: 'Zero Page Gaps',
    defaultPlus: true,
    instruction: 'Pack sections tightly with compact padding/margins and ensure large containers never use break-inside: avoid so zero blank page bottoms occur.',
  },
];

export const MAX_HISTORY_ENTRIES = 25;
export const MAX_SLIDE_FILES = 5;

/**
 * EXACT Section D Clinical Ward Note Prompt — preserved verbatim so generated
 * standalone HTML/PDF notes strictly follow the clinical textbook design system.
 */
export const GENERATED_NOTE_PROMPT_TEMPLATE = `Convert or refine the provided source material (audio, slides, images, PDF, existing HTML note, transcript, or text) into a comprehensive, compact, visually vibrant, textbook-grade standalone HTML note.

### 1. Academic & Structural Rules (Strictly Content-Neutral)
1. Capture 100% of the substantive academic content from the source: all definitions, classifications, mechanisms, workflows, numerical values, rules, procedures, comparisons, and instructor-emphasized exam or viva points.
2. Remove casual chatter, roll calls, and irrelevant remarks without omitting any educational detail.
3. Organize content logically into numbered major sections (1, 2, 3...) and numbered subsections (1.1, 1.2, 2.1...) with clean side-by-side comparisons, structured tables, compact horizontal flowcharts, and labeled inline vector diagrams wherever helpful.
4. Use clear, concise English. Preserve native-language (e.g., Bengali) practical tips or instructor quotes wherever present in the source.
5. Remain strictly faithful to the provided source material.

### 2. Palatability & Bullet Architecture
1. Zero-Paragraph Policy: Avoid dense prose paragraphs. Break explanations into crisp, scannable bullet points or numbered items.
2. Vertical Stacking: NEVER cram multiple distinct points or sub-steps side-by-side on the same line separated by commas, semicolons, or inline bullets. Always place each distinct point and sub-point on its own separate vertical line.
3. Lead-in Labels & Scannable Bold: Start bullet points with a bold lead-in keyword followed by a colon, and bold the core phrase or takeaway inside the point for instant visual scanning.

### 3. Compact Textbook Typography & Zero-Gap Print Integrity
- Font Stack: Load Google Fonts Inter (English) and Hind Siliguri (Bengali), with clean sans-serif system fallbacks ('Inter', 'Hind Siliguri', 'Segoe UI', Arial, sans-serif).
- Compact PDF-Ready Sizing (No oversized bloat):
  * Body text: var(--body-size, 10pt) with line-height: 1.45, crisp #1f2937 text on #ffffff background, max-width: 820px; margin: 0 auto; padding: 12px 20px;.
  * Tables, cards & callout boxes: 9pt–9.5pt font size with clean padding (6px 9px) and tight vertical margins (6px–10px) so dense academic information stays compact across fewer pages with ZERO blank bottom gaps.
- Flawless Zero-Gap Page-Break Control:
  * Configure @page { size: A4; margin: var(--page-margin, 10mm); } and force exact print colors (-webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;).
  * Ensure multi-page tables repeat their headers automatically (thead { display: table-header-group; }).
  * NEVER put break-inside: avoid on large containers, sections, multi-item lists (ul/ol), large tables, or tall 2-column grids—let them flow naturally across pages so pages do NOT end with huge blank white gaps at the bottom!
  * Apply break-inside: avoid ONLY on small atomic items (tr, .svg-box, .flowchart-wrap, and compact single-topic callout boxes) and break-after: avoid on all headings (h1, h2, h3, h4).

### 4. Top "Save as PDF" Action Bar
- Place a clean action bar at the very top (above the header banner) with a prominent "Save as PDF" button triggering window.print().
- Set <title> dynamically to the note's topic so the exported PDF receives an automatic filename.
- Hide this action bar during printing/PDF export via @media print { .no-print { display: none !important; } }.

### 5. Vibrant Punchy Visual System & Dynamic Theme CSS Variables
Define these CSS variables inside :root at the top of <style> and use them for all structural colors:
  :root {
    --primary: {{PRIMARY}};
    --secondary: {{SECONDARY}};
    --accent: {{ACCENT}};
    --subhead: {{SUBHEAD}};
    --body-size: {{BODY_SIZE}}pt;
    --page-margin: {{PAGE_MARGIN}}mm;
  }
1. Compact Two-Tier Header Banner (with Golden/Accent Left Stripe):
   - Outer container MUST have a thick 5px solid var(--accent) left border.
   - Upper bar: Solid var(--primary) background with bold pure white (#ffffff) main title (15pt–16pt) auto-generated or matching the source's subject/topic.
   - Lower metadata grid: Compact 2-pair-per-row table fitting all fields tightly in minimal rows with var(--secondary) background, 1px solid var(--primary) borders, bright golden-yellow (#fde047) bold labels, and pure white (#ffffff) values.
2. Numbered Major Section Headers (1, 2, 3...):
   - Inline var(--primary) square badge (background: var(--primary); color: #ffffff; padding: 2px 8px; border-radius: 3px; font-weight: 700;) containing the section number, followed by bold var(--primary) title text (13.5pt) and a clean bottom divider (border-bottom: 1.5px solid #cbd5e1;).
3. Subsection Headings (1.1, 1.2, 2.1...):
   - Clean white background with a thick var(--subhead) left accent bar (border-left: 4px solid var(--subhead); padding-left: 8px; color: var(--subhead); font-size: 11.5pt; font-weight: 700; margin: 10px 0 5px 0;).
4. Contextual Callout Boxes & Side-by-Side Box Placement:
   - Place callout boxes directly where contextually relevant, styled with a thick 4px–5px solid left border and rich, vivid tinted fills:
     * High-Yield / Exam Alert / Critical Warning: background: #fef2f2; border-left: 4px solid #dc2626; with crimson title (#b91c1c).
     * Practical / Hands-On Instruction / SAQ: background: #ffedd5; border-left: 4px solid #ea580c; with burnt-orange title (#c2410c).
     * Terminology / Special Conceptual Note: background: #f3e8ff; border-left: 4px solid #7e22ce; with rich purple title (#6b21a8).
     * Preferred Method / Gold-Standard Protocol: background: #dcfce7; border-left: 4px solid #15803d; with forest-green title (#14532d).
   - Side-by-Side Two-Column Grids (display: grid; grid-template-columns: 1fr 1fr; gap: 12px;):
     * Use clean 2-column layouts for paired bullet lists or contrasting frameworks.
     * For contrasting two clinical/technical scenarios (such as ideal vs. complicated pathways), place them side-by-side as two shaded colored cards (left: green card #ecfdf5 with border-left: 4px solid #15803d; right: rose card #fef2f2 with border-left: 4px solid #b91c1c), OR clean neutral comparison cards (#f8fafc with border-left: 4px solid var(--secondary)).
5. Crisp Textbook Tables:
   - Full width (100%), border-collapse: collapse, var(--primary) header with bold white text (#ffffff), crisp #d1d5db cell borders, and clean white data rows (#ffffff) with compact padding.
6. High-Contrast Vibrant Highlighting Strategy (<span> Pills):
   - Apply bold, vivid, targeted highlighter pills across key phrases in bullets AND table cells (highlight key phrases/terms crisply rather than whole long sentences):
     * Vivid Yellow (background: #fef08a; color: #111827; padding: 1px 4px; border-radius: 3px; font-weight: 700;): Core definitions, key rules, must-memorize items.
     * Vivid Green (background: #bbf7d0; color: #14532d; padding: 1px 4px; border-radius: 3px; font-weight: 700;): Preferred/best methods, normal states, target landmarks.
     * Vivid Red/Rose (background: #fecaca; color: #991b1b; padding: 1px 4px; border-radius: 3px; font-weight: 700;): Pathology, risks, contraindications, complications, danger signs.
     * Vivid Blue (background: #bfdbfe; color: #1e40af; padding: 1px 4px; border-radius: 3px; font-weight: 700;): Physiological mechanisms, diagnostic signs, numerical statistics, modern terms.
     * Vivid Purple (background: #e9d5ff; color: #6b21a8; padding: 1px 4px; border-radius: 3px; font-weight: 700;): Classifications, syndromes, specific tests or periods.
7. Compact Horizontal Flowcharts & Inline SVG Diagrams:
   - Draw clean, labeled inline <svg> diagrams inside a compact light gray dashed box (background: #f9fafb; border: 1px dashed #cbd5e1; border-radius: 6px; padding: 10px; text-align: center;) with a centered figure caption whenever spatial or structural concepts are taught.
   - Build multi-step cascades and algorithms as compact horizontal flowcharts (wrapping cleanly onto a second row only if needed) using color-coded bordered cards (border: 1.5px solid ...; border-radius: 5px;) connected by clear directional arrows (→), avoiding tall full-page vertical stacks.

### 6. Output & Heading Information
- Output ONLY the complete, self-contained HTML5 code starting with <!DOCTYPE html> and ending with </html>, with zero extra commentary before or after.
- Heading Information (display ALL provided fields inside the top compact two-tier colored metadata box; omit rows for blank fields):
  Ward Note Topic: {{TOPIC}}
  Subject: {{SUBJECT}}
  Instructor: {{TEACHER}}
  Date: {{DATE}}
  Group: {{GROUP}}
  Recorded by: {{RECORDED_BY}}
  Arranged by: {{ARRANGED_BY}}`;
