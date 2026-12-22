# Site Build Spec — Ross Widenor for Mayor

Build spec for the campaign website. Hand it to a developer or a coding agent as-is. The brand kit in `/brand` is the source of truth for colors, type, logos, copy and links. Read `/brand/README.md` and `/brand/brand.json` before writing any UI.

## 1. Goal

A fast, simple, mobile-first site that does four jobs, in this order:

1. Tell voters who Ross is and that he's running for **Mayor of Munroe Falls**.
2. Raise money through ActBlue, using the four donor circles.
3. Collect volunteers and yard sign requests.
4. Host the brand kit at `/brand` so anyone, people or AI tools, can find and download campaign assets.

## 2. Stack

| Choice | Value |
|---|---|
| Framework | Next.js (latest stable), App Router, TypeScript |
| Styling | Tailwind CSS, with the brand tokens below as theme values |
| Font | Outfit through `next/font/google`, weights 400/500/700, `variable: '--font-outfit'` |
| Hosting | Vercel, with production on the `main` branch and preview deploys on PRs |
| Analytics | Vercel Web Analytics, no cookies |
| Forms | A Next.js Route Handler (`app/api/signup/route.ts`) that posts to the provider set in env vars (see section 8) |
| Content | Plain TypeScript/MDX files in the repo; no CMS for v1 |

Replace the current static `index.html`, `styles.css` and `assets/` with the Next.js app. Keep `brand/` at the repo root.

## 3. Repo layout

```
/
├─ brand/                    # brand kit (source of truth, do not edit by hand)
├─ docs/SITE-BUILD.md        # this file
├─ app/
│  ├─ layout.tsx             # font, metadata, header, footer with disclaimer
│  ├─ page.tsx               # Home
│  ├─ about/page.tsx
│  ├─ values/page.tsx
│  ├─ donate/page.tsx
│  ├─ get-involved/page.tsx  # volunteer + yard sign request
│  ├─ brand/page.tsx         # brand kit page
│  ├─ privacy/page.tsx
│  ├─ api/signup/route.ts
│  ├─ opengraph-image.png    # made by brand/source/og-vote.js
│  ├─ icon.svg               # favicon (see 5.4)
│  ├─ sitemap.ts
│  └─ robots.ts
├─ components/
│  ├─ Logo.tsx               # renders brand SVGs, variants: primary | reverse | sign
│  ├─ RiverBand.tsx          # the three-line river base band (SVG, full width)
│  ├─ DonorCircles.tsx
│  ├─ ValuesRow.tsx
│  ├─ SignupForm.tsx
│  └─ Disclaimer.tsx
├─ content/site.ts           # all copy in one place, imports brand/brand.json
├─ scripts/sync-brand.mjs    # copies brand/ to public/brand/ before build
└─ public/brand/             # generated, git-ignored
```

`package.json` scripts: `"prebuild": "node scripts/sync-brand.mjs"` and `"predev": "node scripts/sync-brand.mjs"`. The sync script copies `brand/**` to `public/brand/**` so every asset is served at `/brand/...`.

## 4. Design tokens

Import from `brand/brand.json`. Don't hard-code new colors.

```ts
// tailwind theme extension
colors: {
  teal:  '#1E9E99', // Falls Teal: main background, rules
  navy:  '#0F3554', // Deep Water: text, dark sections, river base
  river: '#1E6FAE', // River Blue: accent
  foam:  '#BFE6E2', // Seafoam: light accent on teal/navy
  paper: '#F8F6F1', // Paper: light sections
  sun:   '#F4B63F', // Sun: donate buttons ONLY
  slate: '#4A6072', // secondary body text on light
},
fontFamily: { sans: ['var(--font-outfit)', 'system-ui', 'sans-serif'] },
```

Type scale (mobile → desktop):

| Role | Style |
|---|---|
| Hero name "WIDENOR" | Outfit 700, `clamp(4rem, 14vw, 11rem)`, line-height 1, tracking -0.006em |
| "ROSS" above it | Outfit 500, 0.274 × hero size, tracking 0.48em, color foam |
| "FOR MAYOR" | Outfit 500, 0.25 × hero size, tracking 0.38em, right-aligned to WIDENOR |
| Section labels | Outfit 500, 0.875rem, uppercase, tracking 0.24em, teal |
| H2 | Outfit 700, `clamp(2rem, 5vw, 3.5rem)`, navy |
| Body | Outfit 400, 1.125rem, line-height 1.6, navy or slate |

Contrast rule: body text never sits in white on teal. Use navy on Paper/white, or white on navy. White on teal is fine for headlines of 24 px and up.

## 5. Components

### 5.1 Header
- White or Paper background, sticky, 64 px tall.
- Left: `logo-primary-color.svg` at 160–200 px wide. Right: nav (About, Values, Get Involved) plus a Sun **Donate** pill button.
- Mobile: logo + Donate button + menu button, which opens a full-screen navy menu.

### 5.2 Hero (home)
Recreate the yard sign as live HTML, not an image:
- A Paper top strip with "MUNROE FALLS" in tracked caps.
- Teal field with the sign lockup (ROSS / WIDENOR / FOR MAYOR) in live text.
- `<RiverBand />` at the bottom: three strokes (white, foam, river) over a navy fill. Use the path shape in `brand/source/kit.py` (`waves()`), scaled to width with `preserveAspectRatio="none"` and `vector-effect="non-scaling-stroke"`.
- In the navy band: the values line "EQUALITY · TRANSPARENCY · SUSTAINABILITY" and two buttons, **Donate** (Sun) and **Volunteer** (white outline).
- A headshot slot to the right on desktop and below on mobile. Hide it until a photo is added to `brand/photos/`.

### 5.3 RiverBand
Props: `height`, `amp`, `stroke`, `fill` (default navy). It must render full-bleed and never as an icon.

### 5.4 Favicon
Use a simple "RW" monogram in Outfit Bold, white on teal, rounded square. It's the only place a monogram is allowed. Add it as `app/icon.svg`.

### 5.5 DonorCircles
Four cards from `brand.json.donorCircles`. Each card links to ActBlue with the amount preset:
`https://secure.actblue.com/donate/elect-ross-widenor-1?amount={amount}&refcode=site-{slug}`
(Check that ActBlue honors `amount` and `refcode` on this form. If it doesn't, link to the plain form.) Mark $100 "Max level". Add a fifth "Other amount" link to the plain form.

### 5.6 Disclaimer
Footer on every page: "Paid for by Elect Ross Widenor" in a thin bordered box. Read it from `brand.json.disclaimer`. Don't launch until `disclaimerConfirmed` is `true`.

## 6. Pages and content

Put all copy in `content/site.ts`. Where the copy isn't written yet, use the marker `TODO(ross):` so it's easy to find. Never invent policy positions, endorsements, dates or biography facts.

| Route | Sections |
|---|---|
| `/` | Hero → "Why I'm running" (TODO(ross)) → ValuesRow (3 cards) → Meet Ross teaser → DonorCircles → Get involved strip (volunteer + yard sign) → Footer |
| `/about` | Headshot, bio (TODO(ross)), current role (Munroe Falls City Council, Ward 1, stated as his current role only), contact |
| `/values` | Equality, Transparency, Sustainability: one section each with a TODO(ross) paragraph and an optional "What this means for Munroe Falls" list |
| `/donate` | Short pitch, DonorCircles, the QR code (`/brand/qr/actblue-donate-qr.svg`), legal fine print |
| `/get-involved` | SignupForm with a choice of: Volunteer / Yard sign / Host a meet-and-greet / Stay updated. Yard sign requests also ask for the street address, which must be in Munroe Falls. |
| `/brand` | See section 7 |
| `/privacy` | What the forms collect, who sees it, how to opt out. Plain language. |

## 7. `/brand` page

The public home of the kit. It must work for people and machines.

- Top: logo, a one-line description and a **Download full kit (.zip)** button → `/brand/ross-widenor-brand-kit.zip`.
- Sections generated from the files in `public/brand/` at build time (read the directory in a server component):
  - Logos: preview tiles on the right background, with SVG and PNG download links.
  - Colors: swatches with name, hex and RGB from `brand.json`, plus click-to-copy.
  - Type: Outfit specimen with weights and usage.
  - Print: thumbnail, trim size, PDF download.
  - Social and web: thumbnail, pixel size, PNG download.
  - QR code.
  - Links to the Adobe Express masters (`brand.json.express`).
- Machine-readable: serve `/brand/brand.json` and `/brand/README.md` as-is and link them in the page `<head>` with `<link rel="alternate" type="application/json" href="/brand/brand.json">`. Also add `/llms.txt` at the site root that points to `/brand/README.md` and `/brand/brand.json`.

## 8. Forms

`POST /api/signup` with body `{ type, firstName, lastName, email, phone?, address?, zip, message?, consent }`.

- Validate with Zod. Require `email` or `phone`, plus `consent: true`.
- Honeypot field plus a simple per-IP rate limit to block spam.
- Send the data on to the provider named in `SIGNUP_PROVIDER`. Build it so the provider can be swapped:
  - `resend`: emails the campaign inbox (`SIGNUP_NOTIFY_EMAIL`), using `RESEND_API_KEY`
  - `webhook`: POSTs JSON to `SIGNUP_WEBHOOK_URL` (Zapier, Make, Google Apps Script → Sheet)
- Show an inline thank-you. Don't redirect.
- Store nothing in the repo or in logs beyond the request ID.

Environment variables (set them in Vercel → Project → Settings → Environment Variables; never commit them):

| Name | Example |
|---|---|
| `SIGNUP_PROVIDER` | `webhook` |
| `SIGNUP_WEBHOOK_URL` | `https://…` |
| `SIGNUP_NOTIFY_EMAIL` | campaign inbox |
| `RESEND_API_KEY` | only if the provider is `resend` |
| `NEXT_PUBLIC_SITE_URL` | `https://<domain>` |

## 9. SEO and sharing

- `metadata` in `app/layout.tsx`:
  - title template "%s | Ross Widenor for Mayor"
  - default title "Ross Widenor for Mayor of Munroe Falls"
  - description built from the values line
  - `metadataBase` from `NEXT_PUBLIC_SITE_URL`
- Open Graph and Twitter image: `app/opengraph-image.png` (made by `brand/source/og-vote.js`; matches the home page hero).
- JSON-LD on the home page: `Person` (Ross Widenor) with `jobTitle: "Candidate for Mayor"` and `address.addressLocality: "Munroe Falls"`.
- `sitemap.ts` and `robots.ts`.

## 10. Quality bar

- Lighthouse 95+ on mobile for Performance, Accessibility, Best Practices and SEO.
- WCAG 2.1 AA: focus states, alt text, labels on every form field, contrast per section 4, `prefers-reduced-motion` respected.
- No layout shift from fonts (next/font handles this) or images (set width and height).
- Works without JavaScript for reading content and for the ActBlue links.
- Every page shows the disclaimer.

## 11. Deploy on Vercel

1. Import `zachJCG/DaddyRoss` in Vercel. Framework preset: Next.js. Root directory: `/`.
2. Add the environment variables from section 8.
3. The production branch is `main`; each PR gets a preview URL.
4. Add the campaign domain when it's chosen, with Vercel DNS or a CNAME at the registrar.
5. Turn on Web Analytics.

## 12. Definition of done

- [ ] All routes in section 6 build and render on mobile and desktop.
- [ ] Hero matches `brand/preview/brand-preview.png` and the yard sign in `brand/print/`.
- [ ] Donor circle links open ActBlue with the right amount.
- [ ] The signup form delivers to the provider and shows the thank-you.
- [ ] `/brand` lists every file in the kit, the zip downloads, and `/brand/brand.json` loads.
- [ ] Disclaimer confirmed (`disclaimerConfirmed: true`) and shown site-wide.
- [ ] No `TODO(ross)` left on any page linked from the nav.
- [ ] Lighthouse and accessibility checks pass.

## 13. Open items (need answers from the campaign)

- Headshot and other photos → `brand/photos/`
- Bio, "Why I'm running", and a paragraph for each value
- Exact committee name for the disclaimer
- Domain name
- Signup destination: email inbox, spreadsheet, or CRM
- Election date to show on the site

## 14. Addendum — Substack newsletter ("Across from Ross")

Ross publishes a newsletter at `https://rossmunroefalls.substack.com` ("Across from Ross" monthly letters and "Ross's Round-Up" council meeting recaps).

- `lib/substack.ts` reads the RSS feed (`/feed`) at build time and revalidates hourly (ISR). If the feed can't be reached, the site falls back to the posts pinned in `content/site.ts` and never breaks the build.
- `/news` lists recent posts; the home page shows the latest three; `/about` features Ross's "A year (and term) in review" letter (Dec 30, 2025).
- Posts link out to Substack; nothing is copied into the repo. A Subscribe button links to `/subscribe` on Substack.
