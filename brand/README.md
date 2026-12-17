---
title: Ross Widenor for Mayor — Brand Kit
version: 1.0 (2026-12-17)
candidate: Ross Widenor
office: Mayor, City of Munroe Falls, Ohio
---

# Ross Widenor for Mayor — Brand Kit

This folder is the single source of truth for the campaign's look. People and AI tools should read this file first, then pull assets from the folders listed below. Do not redraw the logo; use the files in `logos/`.

## Editable masters (Adobe Express)

- Print kit (yard signs, banner, door hanger, flyer, postcard, button): https://new.express.adobe.com/id/urn:aaid:sc:US:b89e9468-91f3-4261-b1ca-c1b13b6943a1
- Digital kit (social, web, email, video call, logos): https://new.express.adobe.com/id/urn:aaid:sc:US:bfd54588-ed2a-4700-b14c-1888b4497d88
- Brand preview: https://new.express.adobe.com/id/urn:aaid:sc:US:b3d1ce79-23fb-480f-a599-4a2e7cc67ee7

In the Express files, the white squares marked "QR CODE" are placeholders. Drop in `qr/actblue-donate-qr.png` (or use Express's QR code tool with the donate link). The PDFs and PNGs in this folder already have the real QR code.

## Name and message

| Item | Use |
|---|---|
| Name | Ross Widenor |
| Office line | FOR MAYOR (always; never "Ward 1") |
| Place | MUNROE FALLS (spelled with a U) |
| Values | Equality · Transparency · Sustainability (always in this order) |
| Donate | https://secure.actblue.com/donate/elect-ross-widenor-1 |
| Disclaimer | Paid for by Elect Ross Widenor (confirm the exact committee name before printing) |

### Donor circles

| Amount | Circle | Note |
|---|---|---|
| $100 | Pink Pony Club | Max level |
| $50 | Squirtle Squad | |
| $25 | Breakfast Club | |
| $10 | Little Help From My Friends | |

## Logo

The logo is a wordmark, set in Outfit. There is no icon or symbol.

- **Primary lockup**: ROSS (tracked caps) over WIDENOR (bold), a teal rule, then FOR MAYOR · MUNROE FALLS. Use it on the website header, letterhead, email, and anywhere it sits on white or navy.
- **Sign lockup**: ROSS / WIDENOR / FOR MAYOR (right-aligned under WIDENOR). Use it on yard signs, banners, social, and anything with the teal river background.

| File | When |
|---|---|
| `logos/svg/logo-primary-color.svg` | Default, on white or Paper |
| `logos/svg/logo-primary-reverse.svg` | On Deep Water navy or photos (transparent background) |
| `logos/svg/logo-primary-reverse-on-navy.svg` | Same, with the navy box baked in |
| `logos/svg/logo-primary-navy-1color.svg` | One-color print, embroidery, stamps |
| `logos/svg/logo-primary-white-1color.svg` | One-color reverse |
| `logos/svg/logo-sign-lockup-white.svg` | Sign lockup on teal or navy (transparent background) |
| `logos/svg/logo-sign-lockup-on-teal.svg` | Sign lockup with the teal box baked in |
| `logos/svg/logo-sign-lockup-navy-1color.svg` | Sign lockup, one color |

The SVG logos have the letters converted to outlines, so they work without the font installed.

**Rules**
- Clear space on every side equals the height of the "W" in WIDENOR divided by 2.
- Minimum width: 1.25 in in print, 160 px on screen. Below that, set "Ross Widenor for Mayor" in Outfit Bold instead.
- Don't stretch, outline, add shadows, change colors outside the palette, or put the logo on busy photos without a navy overlay.
- Don't add an icon, wave or symbol next to the name.

## Color

| Name | Hex | RGB | Role |
|---|---|---|---|
| Falls Teal | #1E9E99 | 30 158 153 | Main brand color, backgrounds, rules |
| Deep Water | #0F3554 | 15 53 84 | Text, dark backgrounds, base band |
| River Blue | #1E6FAE | 30 111 174 | Accent, the river line, "ROSS" on white |
| Seafoam | #BFE6E2 | 191 230 226 | Light accent on teal and navy |
| Paper | #F8F6F1 | 248 246 241 | Light backgrounds, top cap on signs |
| White | #FFFFFF | 255 255 255 | Type on teal and navy |
| Sun | #F4B63F | 244 182 63 | Donate buttons only |
| Slate | #4A6072 | 74 96 114 | Secondary body text on light backgrounds |

For print, ask the printer to match these hex values. Spot-color matches have not been chosen yet.

Contrast: white on Falls Teal is fine for large type (signs, headlines) but not for small body text. Use Deep Water or white-on-navy for body copy.

## Type

- **Outfit** for everything. It's free (SIL Open Font License) on Google Fonts and in Adobe Fonts.
  - Bold (700): names and headlines
  - Medium (500): tracked caps labels such as ROSS, FOR MAYOR, MUNROE FALLS and the values line (letter-spacing about 0.25–0.48 em)
  - Regular (400): body text, disclaimers
- Adobe Fonts web kit used for the Express files: `https://use.typekit.net/byf0shu.css` (family name `outfit`).

## The river

The three flowing lines (white, Seafoam, River Blue) over a navy base stand for the Cuyahoga River running through Munroe Falls. Use them only as the base band of a layout, running full width. Don't use them as a logo or icon.

## Files

| Folder | Contents |
|---|---|
| `print/` | Print-ready PDF (vector, real size) plus a 150 dpi PNG preview of each piece |
| `social/` | Instagram/Facebook posts and story, Facebook cover, X/LinkedIn header, profile photo |
| `web/` | Open Graph share image, email header, video call background |
| `logos/` | SVG (outlined) and PNG logos |
| `qr/` | Donate QR code (SVG and PNG) |
| `preview/` | The one-page brand preview |
| `source/` | Generator scripts and the HTML that the Express files were built from |
| `brand.json`, `tokens.css` | Machine-readable colors, type, copy and links for the website and AI tools |

### Print specs

| Piece | Trim size | Notes |
|---|---|---|
| Yard sign (teal, navy) | 24 × 18 in | Ask the printer for their bleed; the PDF is trim size |
| Banner | 6 × 3 ft | Add grommet margins per printer |
| Door hanger | 4.25 × 11 in | The Paper circle marks the die cut |
| Flyer | 8.5 × 11 in | Replace the three "Add a short line…" placeholders with Ross's own words |
| Postcard | 6 × 4 in | Back has a USPS address area on the right half |
| Button | 2.25 in face | Art is 3 in to cover the wrap |

## Before anything prints

1. Confirm the exact "Paid for by" committee name and add the treasurer if Ohio rules require it for that piece.
2. Proofread "Munroe" on every piece.
3. Scan the QR code on a printed proof.
