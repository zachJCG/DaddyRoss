# Source

Regenerates every asset in this kit.

```
pip install uharfbuzz fonttools
python3 kit.py            # writes out/svg, out/manifest.json, out/express-*.html
npm i playwright && node render.js   # writes out/png, out/pdf, out/preview
```

- `kit.py` holds one scene per asset (sizes, positions, colors). Text is shaped with HarfBuzz (with kerning) and outlined from `fonts/Montserrat-900.ttf` and `fonts/Montserrat-400.ttf`, so SVGs need no font.
- `express-*.html` are the same scenes with live text, used to import into Adobe Express (Adobe Fonts kit `tue7jxo`).
- Montserrat is under the SIL Open Font License 1.1 (https://openfontlicense.org). The TTFs here are static instances of the Google Fonts variable font.
- `og-vote.js` makes the site's link preview image, `app/opengraph-image.png`, to match the home page hero. Run it again if the date, headshot or hero changes.
