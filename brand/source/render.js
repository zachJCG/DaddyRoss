const { chromium } = require('playwright'); const fs = require('fs');
const OUT = process.env.OUT || require('path').join(__dirname, 'out');
(async () => {
  const man = JSON.parse(fs.readFileSync(`${OUT}/manifest.json`));
  const b = await chromium.launch();
  for (const d of ['png', 'pdf', 'preview']) fs.mkdirSync(`${OUT}/${d}`, { recursive: true });
  for (const a of man) {
    const logo = a.group === 'logos';
    const scale = a.inches ? Math.min(6, (a.inches[0] * 300) / a.w) : (logo ? 2 : (a.name === 'icon-512' ? 1 : 1));
    const p = await b.newPage({ viewport: { width: a.w, height: a.h }, deviceScaleFactor: scale });
    const svg = fs.readFileSync(`${OUT}/svg/${a.name}.svg`, 'utf8');
    await p.setContent(`<html><body style="margin:0;background:transparent">${svg}</body></html>`);
    await p.screenshot({ path: `${OUT}/png/${a.name}.png`, omitBackground: true, clip: { x: 0, y: 0, width: a.w, height: a.h } });
    if (a.inches) {
      await p.setContent(`<html><head><style>@page{size:${a.inches[0]}in ${a.inches[1]}in;margin:0}body{margin:0}svg{width:${a.inches[0]}in;height:${a.inches[1]}in;display:block}</style></head><body>${svg}</body></html>`);
      await p.pdf({ path: `${OUT}/pdf/${a.name}.pdf`, width: `${a.inches[0]}in`, height: `${a.inches[1]}in`, printBackground: true });
    }
    if (logo) { // also a version on its backdrop, for previews
      const pv = fs.readFileSync(`${OUT}/svg/${a.name}.preview.svg`, 'utf8');
      await p.setContent(`<html><body style="margin:0">${pv}</body></html>`);
      await p.screenshot({ path: `${OUT}/preview/${a.name}.png`, clip: { x: 0, y: 0, width: a.w, height: a.h } });
    }
    await p.close();
  }
  await b.close();
})();
