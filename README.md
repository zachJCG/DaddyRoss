# Ross Widenor for Mayor — Campaign Site

Next.js (App Router) + Tailwind, deployed on Vercel. The full build spec is in [`docs/SITE-BUILD.md`](docs/SITE-BUILD.md), and notes from the discovery call are in [`docs/discovery-notes.md`](docs/discovery-notes.md).

## Where things live

| What | Where |
|---|---|
| Brand kit (source of truth: colors, logos, donate link, disclaimer) | `brand/` (copied to `public/brand/` on every dev/build run) |
| Photos | `brand/photos/` |
| All site copy | `content/site.ts`. Search for `TODO(ross):` to find copy that still needs Ross's words |
| Newsletter feed | `lib/substack.ts` reads rossmunroefalls.substack.com/feed hourly |
| Signup form API | `app/api/signup/route.ts` |

## Run locally

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
```

## Deploy on Vercel

1. Import `zachJCG/DaddyRoss`. The Next.js preset is detected automatically, and the root directory is `/`.
2. Environment variables (Project → Settings → Environment Variables):

   | Name | Value |
   |---|---|
   | `SIGNUP_PROVIDER` | `resend` (set) or `webhook`. If unset, the form uses whichever of `RESEND_API_KEY` / `SIGNUP_WEBHOOK_URL` is present |
   | `SIGNUP_NOTIFY_EMAIL` | Inbox that gets each Get Involved submission (set in Vercel; kept out of this public repo) |
   | `RESEND_API_KEY` | From resend.com → API Keys. Until a campaign domain is verified in Resend, the Resend account must be registered to the `SIGNUP_NOTIFY_EMAIL` address — Resend's test sender only delivers to the account owner |
   | `SIGNUP_FROM_EMAIL` | Optional. An address on the verified campaign domain, e.g. `Ross Widenor for Mayor <forms@your-domain>` |
   | `SIGNUP_WEBHOOK_URL` | Zapier / Make / Apps Script URL (webhook provider only) |
   | `NEXT_PUBLIC_SITE_URL` | `https://<domain>` |

3. Turn on Web Analytics.
4. Domain (registered at Squarespace): add it in Vercel → Domains, then in Squarespace DNS set an `A` record on `@` to `76.76.21.21` and a `CNAME` on `www` to `cname.vercel-dns.com`. Use whatever records Vercel shows if they differ.

Until the email key is in place, the form shows a friendly "couldn't send" message with the campaign email, so volunteers aren't stuck. Env changes apply on the next deploy.
