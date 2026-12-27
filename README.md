# Pensieve Note Studio — Four House Edition

A React academic note studio with four distinct cinematic House environments. The Netlify build is a **static frontend**: Gemini BYOK requests (model discovery, verification, generation, Viva, and resumable media uploads) are sent directly from the browser to Google's Gemini API. No Express backend, `/api/*` proxy, Render service, or Netlify Function is required for the deployed site.

## Deploy on Netlify

1. Push the **entire project folder** to GitHub, including `netlify.toml`, `src/`, and `public/house-scenes/`.
2. In Netlify, import the repository as a new site.
3. Build settings are in `netlify.toml`: build command `npm run build`, publish directory `dist`.
4. Do **not** set `VITE_API_BASE_URL`, `PENSIEVE_ALLOWED_ORIGINS`, or a server-side `GEMINI_API_KEY` for the Netlify site.
5. After deployment, open the site, enter your Gemini API key in The Wand Chamber, and choose **Verify Key & Load Models**.

The app no longer calls `/api/models`, `/api/generate`, or `/api/viva`; this removes the previous failure where Netlify served the SPA HTML instead of an Express JSON response. The app calls Google's `ListModels` and `generateContent` endpoints directly using the key entered by the user.

## API key handling

The key is saved in this browser's local storage and sent directly to Google over HTTPS when you use Gemini features. It is not embedded in the deployed JavaScript bundle and is not sent to a Pensieve server. Do not use this BYOK design on a public multi-user site where you do not trust the device/browser; clear the key from the app/browser storage on shared devices. Never commit a real key to GitHub. Create or manage keys at https://aistudio.google.com/apikey.

## Large audio / slide uploads

Files larger than 4 MB use Google's documented resumable Gemini Files API upload flow directly from the browser. This avoids Netlify Function request-size limits. The browser/network must allow requests to Google's Generative Language upload endpoint. If a managed network or browser extension blocks that cross-origin request, try another network or disable the blocking extension.

## Local development

Requirements: Node.js 20.19+ (Node 22 recommended).

```bash
npm install
npm run dev
```

Local development uses Vite directly; no backend process is needed.

## House environments

- Gryffindor: firelit crimson library
- Slytherin: emerald underwater hall
- Ravenclaw: moonlit astronomy observatory
- Hufflepuff: sunlit botanical burrow

Environment artwork is stored in `public/house-scenes/` as WebP images.


## Cloudflare Pages deployment

See [CLOUDFLARE_DEPLOY.md](./CLOUDFLARE_DEPLOY.md) for the recommended static deployment settings. No Worker or separate backend is required.


## Recent learning-studio upgrades

This source includes configurable note-generation prompts, four independently selectable visual-element controls, complete-sentence/source-fidelity prompt safeguards, and Medical Wordle in the Recreation Chamber. The Wordle vocabulary contains 500 unique six-letter entries and is checked for length and duplicates at test time.

For a detailed implementation and validation record, see [PENSIEVE_UPGRADE_CHANGELOG.md](./PENSIEVE_UPGRADE_CHANGELOG.md).

Before deploying this updated source, install dependencies and run:

```bash
npm install
npm run check
npm run build
```

The Gemini API key remains user-provided (BYOK) and is stored locally by the existing application. Do not add a personal API key to source files or deployment bundles.
