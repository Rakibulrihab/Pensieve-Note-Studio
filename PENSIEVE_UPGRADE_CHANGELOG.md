# Pensieve Note Studio — Upgrade Changelog

## Implemented in this update

- Preserved the existing React/Vite frontend, Gemini BYOK flow, IndexedDB/localStorage persistence, PWA configuration, note history, Viva generator, color studio, HTML/PDF export paths, and Snake game implementation.
- Strengthened the built-in note prompt with explicit complete-sentence rules, source-fidelity safeguards, and a no-silent-correction/no-hallucination policy. Rapid recap mode now requests compact presentation without a page cap or intentional omission of source facts.
- Added the Visual Elements control panel. SVGs, comparison tables, flowcharts, and warning/highlight boxes default to enabled. Disabled formats are instructed to retain their information in ordinary text, bullets, or numbered steps; a renderer-side conversion is also applied to common generated structures.
- Added Pensieve Standard, Custom Prompt, and Pensieve Standard + My Instructions modes. Custom mode has the requested confirmation step. Prompt settings are persisted locally and can be cleared or reset to Standard.
- Added Medical Wordle beside the existing Snake game, with Daily and Practice modes, six attempts, duplicate-letter scoring, on-screen and physical keyboards, a 500-entry six-letter word bank, local statistics, daily streak tracking, and statistics reset.
- Removed the countdown-based fake progress display. The generation modal now shows actual source-transfer percentage and an indeterminate generation state because Gemini's current non-streaming request does not expose a reliable generation percentage.
- Improved PDF export CSS for image/diagram width containment, table wrapping, text widows/orphans, and removal of unintended page background imagery. The PDF page-break strategy no longer uses legacy break mode or forces headings to be treated as atomic page-break items.
- Updated the visual labels for Hogwarts Castle Entrance, the Pensieve Chamber, and Restricted Library.

## Not implemented in this pass

- Flashcard generation and saved flashcard decks.
- Exam Mode for MCQs, SBAs, short questions, and viva sets beyond the existing Viva generator.
- Source Coverage Check with verified omission analysis.
- Full personal study library fields (instructor filters, bookmarks, and advanced organization).
- A dedicated Headmaster's Office settings area, ambient audio controls, and a full cinematic section-by-section environment redesign.

## Validation

- 22 Node-based unit tests passed after transpiling the TypeScript utility/test files with the globally installed TypeScript compiler.
- 31 TypeScript/TSX files passed a syntax transpilation check.
- The 500-word bank passed programmatic checks for exactly six lowercase English letters per entry and zero duplicates. These checks do not establish medical-dictionary authority for every entry.
- Full `npm run check` and `npm run build` could not be completed in this environment because project dependencies were not installed; npm registry requests failed with DNS `EAI_AGAIN`. A subsequent install/build is required before deployment.
- Gemini API calls, live file uploads, PDF generation in a browser, PWA installation, and mobile interaction were not end-to-end tested in this environment.
