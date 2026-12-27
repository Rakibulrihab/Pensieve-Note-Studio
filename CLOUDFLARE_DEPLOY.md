# Pensieve Note Studio — Cloudflare Pages deployment

This project is already a static React + Vite app. It does **not** need an Express server,
Cloudflare Worker, Netlify Function, or server-side Gemini API key.

## Cloudflare Pages settings

Create a Pages project and connect the Git repository containing this folder.

Use these build settings:

- Framework preset: **Vite**
- Build command: `npm run build`
- Build output directory: `dist`
- Root directory: `/` (or the folder containing this `package.json`)
- Environment variable: `NODE_VERSION` = `22.16.0`

The repository already contains:
- `public/_redirects` for SPA route fallback.
- `public/_headers` for sensible static asset caching.
- `.node-version` specifying Node 22.16.0.

Cloudflare Pages copies files from `public/` into the build output, so `_redirects` and
`_headers` should appear at the root of `dist/` after a successful build.

## Gemini API keys and usage

Each user enters their own Gemini API key in the app. Gemini requests and resumable media
uploads go directly from that user's browser to Google's Gemini API. The key is stored in
that browser's local storage; it is not embedded in the deployed bundle or sent to a Pensieve
backend. Users should not enter their key on shared/public devices.

This means:
- Your Cloudflare Pages hosting does not pay the users' Gemini API charges.
- Each user is responsible for their own Google AI Studio/Gemini quota and billing terms.
- Pages serves the app; Google handles the AI requests and uploaded media.
- Static hosting traffic is separate from Gemini API traffic.

## Keep Netlify as rollback

Do not delete the current Netlify site. Deploy this copy as a separate Cloudflare Pages
project first. Test key verification, model loading, audio upload, PDF/slide upload,
note generation, Viva generation, history, PWA installation, and PDF export. Only switch
your public link after those tests pass.

## Local verification

Requires Node 22.16.0 or later.

```bash
npm install
npm run check
npm run build
```

After build, verify that `dist/_redirects` and `dist/_headers` exist.

## Important upload note

Large media files use Google's resumable Gemini Files API directly from the browser. They do
not pass through Cloudflare Pages, so Cloudflare's Worker request-body limits do not apply.
Actual upload limits remain subject to Google's current Gemini Files API limits, the selected
model, browser memory/network conditions, and the app's own UI validation.
