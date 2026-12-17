# Ross Widenor for Mayor — Campaign Site

Next.js (App Router) one-page site built from the campaign brand kit. Fully static — deploys to Vercel with zero config.

## Edit the words

All copy lives in `content/site.ts`. Colors, donor circles, values, donate link and disclaimer come from `content/brand.json` (copied from the brand kit).

**Before launch:** replace the DRAFT value descriptions and the "Meet Ross" bio in `content/site.ts`, and confirm the exact "Paid for by" committee name.

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
```

## Deploy on Vercel

1. Import this GitHub repo at vercel.com/new — the Next.js preset is detected automatically.
2. Optional: set `NEXT_PUBLIC_SITE_URL` (e.g. `https://rosswidenor.com`) once a custom domain is attached, so share previews use it.

## Assets

- `public/brand/` — outlined SVG logos and donate QR code (do not redraw)
- `public/share/` — downloadable social graphics and video call background
- `app/opengraph-image.png`, `app/icon.png` — link preview image and favicon
