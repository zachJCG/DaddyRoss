# Ross for Mayor — Brand Guide

Ross Widenor for Mayor of Munroe Falls, Ohio. The brand leads with his first name. The approved master is the 24×18 yard sign (`print/yard-sign-24x18`): white **ROSS** on Falls Teal, a white wave stripe over a navy base, and **MAYOR | MUNROE FALLS** on the navy.

Machine-readable values are in `brand.json` and `tokens.css`. Editable masters are in Adobe Express (links at the end).

## 1. The Lockup

```
ROSS
MAYOR | MUNROE FALLS
```

- **ROSS** is Montserrat Black (900), all caps, tracking −0.01em. It is the biggest thing on every piece.
- **MAYOR | MUNROE FALLS** is Montserrat Black, all caps, tracking +0.06em, about 20% of the ROSS size. It sets to the same width as ROSS when stacked.
- The pipe is colored: Mist `#5EADB5` on teal or navy, Falls Teal `#00A8BA` on white.
- Never add "Widenor", "for" or "Elect" to the lockup. The only place the last name appears is the disclaimer.

| Version | File | Use on |
|---|---|---|
| White | `logos/svg/logo-lockup-white.svg` | Teal, navy, photos with a dark area |
| Navy | `logos/svg/logo-lockup-navy.svg` | White, paper |
| Teal | `logos/svg/logo-lockup-teal.svg` | White, paper (color version) |
| Wordmark | `logos/svg/wordmark-ross-{white,navy,teal}.svg` | When the office is said nearby |
| Badge | `logos/svg/logo-badge.svg` | Avatars, stickers, small square spaces |

All logo SVGs are outlined (no font needed) with transparent backgrounds. `logos/preview/` shows each one on its intended background.

**Clear space.** Keep empty space on all sides equal to the cap height of the MAYOR | MUNROE FALLS line.

**Minimum size.** Lockup 1.5 in wide in print or 160 px on screen. Wordmark 1 in or 96 px. Below that, use the badge.

**Don't** stretch, outline, add shadows, recolor outside the palette, retype the logo in another font, or put it on busy photos without a solid area.

## 2. Color

| Name | Hex | RGB | Role |
|---|---|---|---|
| Falls Teal | `#00A8BA` | 0 168 186 | Hero field. Signs, social, web headers. |
| Deep Water | `#001842` | 0 24 66 | Navy base under the wave, text, dark sections. |
| White | `#FFFFFF` | 255 255 255 | ROSS on teal, the wave stripe, text on navy. |
| Mist | `#5EADB5` | 94 173 181 | The pipe on teal or navy. Light accent on navy. |

Web support colors (site only, never on signs):

| Name | Hex | Role |
|---|---|---|
| Teal Ink | `#007885` | Teal for links and small text on white or paper (4.8:1, passes AA). |
| Paper | `#F8F6F1` | Page background. |
| Slate | `#47566E` | Secondary text on light (6.9:1). |
| Sun | `#F4B63F` | Donate buttons and nothing else. |

**Contrast.** White on Falls Teal is 2.9:1. That's fine for ROSS and big display type, but put body copy on navy (17:1) or paper, not on teal. Navy on teal is 6.0:1.

**Print.** Ask the printer to match the hex values against a proof. Don't trust automatic CMYK conversion for Falls Teal. It tends to print duller.

## 3. Type

- **Montserrat** only. Black (900) for the name, subheads and headlines. Regular (400) for body copy and the disclaimer. Bold (700) is fine for web buttons and small headings.
- Adobe Fonts kit `tue7jxo` (Express and CC apps). On the web, load it from Google Fonts with `next/font/google`. It is the same typeface.
- Headlines and the lockup are all caps. Body copy is sentence case.

## 4. The Wave

The wave is the High Water band: one white stripe over a navy base, cut into the teal. It is a layout base that sits at the bottom of a teal area. It is never a logo, an icon or a bullet.

- Two layers only (white, navy). No extra lines or colors.
- Proportions (as a share of the piece's width): amplitude 1.8%, wavelength 75%, stripe 2.8%, navy offset by 1.3 rad. `source/kit.py` `band()` draws it; `WaveBand.tsx` in the site drop-in does the same for the web.
- `web/wave-divider-1440x120` is a ready-made strip for sections and emails.

## 5. Signs and Print Rules

- Yard signs carry only the lockup and the disclaimer. No website, no small text, no Munroe Falls tagline beyond the lockup.
- Disclaimer: `PAID FOR BY ELECT ROSS WIDENOR`, Montserrat Regular, white, centered at the bottom of the navy. On the yard sign the type size is 19/1200 of the width (0.38 in on a 24 in sign).
- The committee name is still a placeholder. Confirm it before anything goes to print.
- The print PDFs are at final trim size with no bleed. Ask the printer for their bleed spec and extend the teal and navy past the trim. The edit masters in Express make this easy.

## 6. Files

| Folder | What's in it |
|---|---|
| `logos/` | `svg/` outlined, `png/` transparent at 2×, `preview/` on background |
| `print/` | Yard sign 24×18, palm card 6×4 front, banner 6×3 ft, button 2.25 in. Each as PDF (trim size), PNG (300 dpi or capped at 6×) and SVG. |
| `social/` | Profile avatar, X header, Facebook cover, Instagram post and story |
| `web/` | Open Graph image, email header, Zoom background, app icon, wave divider |
| `preview/all-assets.png` | Contact sheet of everything |
| `source/` | The generator (`kit.py`, `render.js`), Montserrat static TTFs (SIL OFL), Express import HTML, `manifest.json` |

Button: circle trim, so keep the text inside the center 1.75 in. Avatar: crops to a circle on most platforms.

## 7. Editable Masters (Adobe Express)

- Logos: https://new.express.adobe.com/id/urn:aaid:sc:US:5de5867e-c67b-4b92-8c50-51f435761e9c
- Print: https://new.express.adobe.com/id/urn:aaid:sc:US:00a48716-955c-43f9-9cf1-2ca93d21ace3
- Digital: https://new.express.adobe.com/id/urn:aaid:sc:US:8c780a31-9000-44ca-b264-957309b94371
- Approved yard sign (High Water v2, page 7 = final): https://new.express.adobe.com/id/urn:aaid:sc:US:0fdfae95-14a8-4003-83a9-8ebde7b6ba27

Text in Express is live, so it can be edited. The wave is a native shape.
