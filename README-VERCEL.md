# Ink Penguins — Vercel main site (speed-optimized)

Static site for Ink Penguins, deployed on Vercel (no framework). This is the split, Vercel-ready version of the public site. The admin page is **not** included here.

## Files to upload / replace

```
index.html          ← home page (clean URLs, external CSS, WebP images)
whitelist.html      ← whitelist form
checker.html        ← checker page
thankyou.html       ← confirmation page
styles.css          ← shared styles (fonts now loaded via <link> in each page)
vercel.json         ← clean URLs + cache headers
app.js              ← shared helpers (unchanged; kept for compatibility)
config.js           ← X handle + Apps Script URL (unchanged)
whitelist.js        ← quests + submit (unchanged)
checker.js          ← checker (unchanged)
README-VERCEL.md    ← this file
assets/
  cover.webp         1200×800  hero cover
  cover.jpg          1200×800  social share image (og:image / twitter:image)
  logo.webp          400×400   logo / badge / footer mark
  penguin-yellow.webp   600×600
  penguin-mint.webp     600×600
  penguin-pink.webp     600×600
  penguin-orange.webp   600×600
  penguin-lavender.webp 600×600
  favicon.png        64×64     browser tab icon
  favicon.ico        32×32     legacy fallback
```

The old root-level `logo.jpg`, `cover.jpg`, `penguin-*.jpg` are no longer referenced by the pages and can stay in the repo (or be removed later — nothing on the site needs them once the new files are live).

## What changed in this pass

- All inline `data:image/jpeg;base64,...` images were extracted to optimized WebP files under `assets/` and deduplicated (previously `logo.jpg` alone was embedded 10+ times across pages).
- Inline `<style>` blocks (byte-identical to `styles.css` on all four pages) were replaced with `<link rel="stylesheet" href="/styles.css?v=2">`.
- Google Fonts (`Bricolage Grotesque`, `DM Mono`, `display=swap`) moved from an `@import` inside `styles.css` to a `<link>` in each page head, with `preconnect` to `fonts.googleapis.com` and `fonts.gstatic.com`.
- Hero/above-the-fold images are eager with `fetchpriority="high"` (plus a `<link rel="preload">` for the cover); penguin cards, footer logo and the hero badge are `loading="lazy" decoding="async"`. All `<img>` tags carry intrinsic `width`/`height` to prevent layout shift.
- Favicon is now a 6.6 KB PNG instead of a 150 KB base64 JPEG.
- `vercel.json`: `/assets/*` → 1 year immutable; `/styles.css` and root `*.js` → 7 days (`604800`); `/favicon.ico` → 1 day. `styles.css` is referenced with `?v=2`; bump that query if you edit the CSS.
- Clean URLs are preserved: `/`, `/whitelist`, `/checker`, `/thankyou` (with `cleanUrls: true`, `trailingSlash: false`).

## Deploy on Vercel — dashboard

1. Go to Vercel → **Add New → Project**.
2. Import the GitHub repo or upload this folder.
3. If the repo root contains this folder, set **Root Directory** to `vercel-main-site`.
4. Framework Preset: **Other**.
5. Build Command: leave empty.
6. Output Directory: leave empty (or `.`).
7. Click **Deploy**.

## Deploy on Vercel — CLI

```bash
cd vercel-main-site
npx vercel
```

For production:

```bash
npx vercel --prod
```

## After deploy

- Home: `https://your-project.vercel.app/`
- Whitelist: `https://your-project.vercel.app/whitelist`
- Checker: `https://your-project.vercel.app/checker`
- Thank-you: `https://your-project.vercel.app/thankyou`
- Admin stays separate: upload `admin.html` on its own; it is not linked here.

Do **not** replace this with the single-file HTML. This folder loads each page, stylesheet, script and image as separate cacheable files, which is what Vercel serves best.
