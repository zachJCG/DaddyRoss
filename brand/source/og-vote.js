/**
 * Link preview image (app/opengraph-image.png), 1200x630.
 * Same layout as the home page hero: VOTE ROSS, the date, Ross's headshot in the High Water wave.
 * Run from this folder after changing the hero, the date or the headshot:  npm i playwright && node og-vote.js
 */
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const DATE = 'NOVEMBER 2'; // keep in step with electionDate in content/site.ts
const OUT = path.join(__dirname, '../../app/opengraph-image.png');
const W = 1200, H = 630;

const data = (file, mime) => `data:${mime};base64,${fs.readFileSync(path.join(__dirname, file)).toString('base64')}`;

function wave(y, amp, wl, phase) {
  const pts = [];
  for (let x = -20; x <= W + 20; x += 10) pts.push(`${x},${(y + amp * Math.sin((2 * Math.PI * x) / wl + phase)).toFixed(1)}`);
  return `M-20,${H} L${pts.join(' ')} L${W + 20},${H} Z`;
}

// x = left edge of the letters, w = width of the letters, top = top of the capitals, all in px
const line = (html, x, top, w, tracking) => `<div class="t" data-x="${x}" data-top="${top}" data-w="${w}" data-ls="${tracking}">${html}</div>`;

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face { font-family: M; src: url(${data('fonts/Montserrat-900.ttf', 'font/ttf')}) }
* { margin: 0 }
body { width: ${W}px; height: ${H}px; background: #00A8BA; position: relative; overflow: hidden; font-family: M; color: #fff }
.arch { position: absolute; left: 742px; top: 34px; width: 392px; height: 470px; border-radius: 196px 196px 0 0; overflow: hidden }
.arch img { position: absolute; width: 476px; left: -46px; bottom: 0 }
svg { position: absolute; inset: 0 }
.t { position: absolute; white-space: nowrap; line-height: 1 }
</style>
<div class="arch"><img src="${data('../photos/headshot.jpg', 'image/jpeg')}"></div>
<svg width="${W}" height="${H}"><path fill="#fff" d="${wave(456, 16, 900, 0)}"/><path fill="#001842" d="${wave(486, 16, 900, 1.3)}"/></svg>
${line('VOTE', 66, 58, 283, 0.06)}
${line('ROSS', 66, 146, 620, -0.01)}
${line(DATE, 66, 337, 490, 0.06)}
${line('MAYOR <span style="color:#5EADB5">|</span> MUNROE FALLS', 66, 541, 1068, 0.06)}`;

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.setContent(html);
  await page.evaluate(async () => {
    await document.fonts.load('100px M');
    const c = document.createElement('canvas').getContext('2d');
    c.font = '1000px M';
    for (const el of document.querySelectorAll('.t')) {
      const { x, top, w, ls } = el.dataset;
      c.letterSpacing = `${ls * 1000}px`;
      const m = c.measureText(el.textContent);
      const size = w / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight); // px per 1/1000 em
      Object.assign(el.style, {
        fontSize: `${size * 1000}px`,
        letterSpacing: `${ls}em`,
        left: `${+x + m.actualBoundingBoxLeft * size}px`,
        top: `${top - 158.5 * size}px`, // Montserrat capitals start 0.1585em below the line box
      });
    }
    await Promise.all([...document.images].map((i) => i.decode()));
  });
  await page.screenshot({ path: OUT });
  await browser.close();
})();
