#!/usr/bin/env python3
"""Ross for Mayor rebrand kit (High Water, final). One scene description per asset, rendered two ways:
  svg  - outlined type (Montserrat shaped with HarfBuzz), for the zip / print / web
  html - live text for Adobe Express (same positions)
Usage: python3 kit.py   -> out/svg/*.svg, out/express-*.html, out/manifest.json
"""
import json, math, os
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')

# ---------- brand tokens (sampled from Zach's approved page 7)
TEAL, NAVY, WHITE, MIST = '#00A8BA', '#001842', '#FFFFFF', '#5EADB5'
DISC = 'PAID FOR BY ELECT ROSS WIDENOR'
LOCK = 'MAYOR | MUNROE FALLS'
TR_LOCK = 0.06   # lockup tracking (em)
TR_ROSS = -0.01
BASE = 0.8585    # Montserrat: baseline offset from top of a line-height:1 box, in em
CAP = 0.70

# ---------- fonts
class Face:
    def __init__(self, path):
        self.tt = TTFont(path)
        self.gs = self.tt.getGlyphSet()
        self.order = self.tt.getGlyphOrder()
        blob = hb.Blob.from_file_path(path)
        self.hbf = hb.Font(hb.Face(blob))
        self.upm = self.tt['head'].unitsPerEm
    def shape(self, text):
        buf = hb.Buffer(); buf.add_str(text); buf.guess_segment_properties()
        hb.shape(self.hbf, buf, {'kern': True, 'liga': False})
        return [(self.order[i.codepoint], p.x_advance, p.x_offset, p.y_offset) for i, p in zip(buf.glyph_infos, buf.glyph_positions)]
    def width(self, text, size, tr):
        g = self.shape(text); s = size / self.upm
        return sum(a for _, a, _, _ in g) * s + tr * size * (len(g) - 1)
F = {900: Face(os.path.join(HERE, 'fonts/Montserrat-900.ttf')), 400: Face(os.path.join(HERE, 'fonts/Montserrat-400.ttf'))}

# ---------- scene primitives
def wave(x0, x1, y, amp, wl, phase=0, step=40):
    n = max(2, math.ceil(abs(x1 - x0) / step))
    return [(x0 + (x1 - x0) * i / n, y + amp * math.sin(2 * math.pi * (x0 + (x1 - x0) * i / n) / wl + phase)) for i in range(n + 1)]
def P(pts): return ' '.join(f'{x:.0f},{y:.0f}' for x, y in pts)
def band(w, h, top, amp, wl, gap):
    """High Water: white wave over a navy base. Returns svg inner markup."""
    a = wave(-20, w + 20, top, amp, wl, 0); b = wave(-20, w + 20, top + gap, amp, wl, 1.3)
    return (f'<path d="M-20,{h} L{P(a)} L{w + 20},{h} Z" fill="{WHITE}"/>'
            f'<path d="M-20,{h} L{P(b)} L{w + 20},{h} Z" fill="{NAVY}"/>')
def T(text, wt, color, size=None, fitw=None, fith=None, cx=None, x=None, rx=None, by=None, cy=None, ty=None, tr=0.0, pipe=None):
    f = F[wt]
    if size is None:
        size = fitw / f.width(text, 1, tr)
        if fith: size = min(size, fith / CAP)
    w = f.width(text, size, tr)
    left = x if x is not None else (cx - w / 2 if cx is not None else rx - w)
    base = by if by is not None else (cy + CAP * size / 2 if cy is not None else ty + CAP * size)
    return dict(t='text', text=text, wt=wt, color=color, size=size, left=left, base=base, w=w, tr=tr, pipe=pipe)
def BG(c): return dict(t='bg', c=c)
def SV(inner): return dict(t='svg', inner=inner)

def ross(color, **k): return T('ROSS', 900, color, tr=TR_ROSS, **k)
def lock(color, pipe=MIST, **k): return T(LOCK, 900, color, tr=TR_LOCK, pipe=pipe, **k)
def disc(color, w, by, size=None): return T(DISC, 400, color, size=size or w * 0.0142, cx=w / 2, by=by, tr=0.04)

def stacked(w, cx, top, width, c1, c2, pipe=MIST, gap=0.30):
    """ROSS over MAYOR | MUNROE FALLS, both set to the same width. Returns (elems, bottom)."""
    r = ross(c1, fitw=width, cx=cx, ty=top)
    l = lock(c2, pipe, fitw=width, cx=cx, ty=r['base'] + CAP * r['size'] * gap)
    return [r, l], l['base']

# ---------- assets
A = []   # (group, name, w, h, physical(in) or None, elems, note)
def add(group, name, w, h, elems, inches=None, note=''): A.append(dict(group=group, name=name, w=w, h=h, inches=inches, elems=elems, note=note))

# Yard sign 24x18 = page 7
def sign(w=1200, h=900):
    return [BG(TEAL), ross(WHITE, fitw=1100 * w / 1200, cx=w / 2, by=438 * h / 900),
            SV(band(w, h, 560 * h / 900, 22 * h / 900, 900 * w / 1200, 34 * h / 900)),
            lock(WHITE, fitw=1110 * w / 1200, cx=w / 2, by=768 * h / 900),
            disc(WHITE, w, 878 * h / 900, 19 * w / 1200)]
add('print', 'yard-sign-24x18', 1200, 900, sign(), (24, 18), 'Approved master (page 7).')
add('print', 'palm-card-6x4-front', 1200, 800, sign(1200, 800), (6, 4))
# Banner 6x3 ft
add('print', 'banner-6x3ft', 1200, 600, [BG(TEAL), ross(WHITE, fitw=900, cx=600, by=300),
    SV(band(1200, 600, 368, 16, 900, 26)), lock(WHITE, fitw=900, cx=600, by=500), disc(WHITE, 1200, 580, 11)], (72, 36))
# Button 2.25in (circle trim, full square art for bleed)
add('print', 'button-2.25in', 1000, 1000, [BG(TEAL), ross(WHITE, fitw=700, cx=500, by=560),
    SV(band(1000, 1000, 640, 20, 760, 34)), lock(WHITE, fitw=420, cx=500, by=790)], (2.25, 2.25), 'Circle trim. Keep text inside the center 1.75 in.')

# Social / web
def centered(w, h, rw, rby, band_top, amp, wl, gap, lw, lby):
    return [BG(TEAL), ross(WHITE, fitw=rw, cx=w / 2, by=rby), SV(band(w, h, band_top, amp, wl, gap)), lock(WHITE, fitw=lw, cx=w / 2, by=lby)]
add('social', 'profile-avatar-1080', 1080, 1080, [BG(TEAL), ross(WHITE, fitw=860, cx=540, by=600),
    SV(band(1080, 1080, 820, 22, 800, 36))], note='Crops to a circle on most platforms.')
add('social', 'x-header-1500x500', 1500, 500, centered(1500, 500, 640, 250, 330, 10, 900, 22, 640, 440))
add('social', 'fb-cover-1640x624', 1640, 624, centered(1640, 624, 700, 300, 400, 12, 1000, 26, 700, 548))
add('social', 'ig-post-1080', 1080, 1080, centered(1080, 1080, 880, 500, 620, 20, 900, 32, 880, 860))
add('social', 'ig-story-1080x1920', 1080, 1920, centered(1080, 1920, 880, 900, 1080, 26, 900, 40, 880, 1440))
add('web', 'og-image-1200x630', 1200, 630, centered(1200, 630, 900, 300, 390, 14, 900, 24, 900, 545))
add('web', 'email-header-1200x400', 1200, 400, centered(1200, 400, 620, 190, 250, 10, 900, 20, 620, 350))
add('web', 'zoom-background-1920x1080', 1920, 1080, [BG(TEAL), ross(WHITE, fitw=420, x=90, by=200),
    lock(WHITE, fitw=420, x=90, by=255), SV(band(1920, 1080, 940, 16, 1400, 30))])
add('web', 'icon-512', 512, 512, [BG(TEAL), T('R', 900, WHITE, size=400, cx=256, by=330),
    SV(band(512, 512, 380, 10, 512, 20))], note='Favicon / app icon.')

# Logos (transparent in svg; Express shows them on a backdrop)
def lockup_asset(name, c1, c2, pipe, bg):
    els, bottom = stacked(1200, 600, 40, 1120, c1, c2, pipe)
    h = math.ceil(bottom + 40)
    add('logos', name, 1200, h, [dict(t='bg', c=bg, preview_only=True)] + els)
lockup_asset('logo-lockup-white', WHITE, WHITE, MIST, TEAL)
lockup_asset('logo-lockup-navy', NAVY, NAVY, TEAL, WHITE)
lockup_asset('logo-lockup-teal', TEAL, NAVY, TEAL, WHITE)
for nm, c, bg in (('wordmark-ross-white', WHITE, TEAL), ('wordmark-ross-navy', NAVY, WHITE), ('wordmark-ross-teal', TEAL, WHITE)):
    r = ross(c, fitw=1120, cx=600, ty=40)
    add('logos', nm, 1200, math.ceil(r['base'] + 40), [dict(t='bg', c=bg, preview_only=True), r])
add('logos', 'logo-badge', 1080, 1080, A[[a['name'] for a in A].index('profile-avatar-1080')]['elems'], note='The High Water badge. Same as the avatar.')
add('web', 'wave-divider-1440x120', 1440, 120, [dict(t='bg', c=TEAL), SV(band(1440, 120, 40, 12, 1100, 26))], note='Section divider: teal above, navy below.')

# ---------- render: svg (outlined)
def glyph_paths(e):
    f = F[e['wt']]; s = e['size'] / f.upm; x = e['left']; out = {}
    for i, (gn, adv, xo, yo) in enumerate(f.shape(e['text'])):
        ch = e['text'][i] if i < len(e['text']) else ''
        col = e['pipe'] if (e['pipe'] and ch == '|') else e['color']
        pen = SVGPathPen(f.gs, ntos=lambda v: f'{v:.1f}')
        f.gs[gn].draw(TransformPen(pen, (s, 0, 0, -s, x + xo * s, e['base'] - yo * s)))
        out.setdefault(col, []).append(pen.getCommands())
        x += adv * s + e['tr'] * e['size']
    return ''.join(f'<path fill="{c}" d="{" ".join(d)}"/>' for c, d in out.items())

def svg(a, transparent=True):
    w, h = a['w'], a['h']; body = []
    for e in a['elems']:
        if e['t'] == 'bg':
            if e.get('preview_only') and transparent: continue
            body.append(f'<rect width="{w}" height="{h}" fill="{e["c"]}"/>')
        elif e['t'] == 'svg': body.append(e['inner'])
        else: body.append(glyph_paths(e))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{"".join(body)}</svg>'

# ---------- render: Express html (live text)
def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;')
def html_page(a):
    w, h = a['w'], a['h']; bg = next((e['c'] for e in a['elems'] if e['t'] == 'bg'), WHITE); body = []
    for e in a['elems']:
        if e['t'] == 'svg': body.append(f'<svg width="{w}" height="{h}" viewBox="0 0 {w} {h}" style="position:absolute;left:0;top:0">{e["inner"]}</svg>')
        elif e['t'] == 'text':
            t = esc(e['text'])
            if e['pipe']: t = t.replace('|', f'<span style="color:{e["pipe"]}">|</span>')
            body.append(f'<div style="position:absolute;font-family:montserrat;font-weight:{e["wt"]};color:{e["color"]};letter-spacing:{e["tr"]}em;'
                        f'line-height:1;white-space:nowrap;left:{e["left"]:.1f}px;top:{e["base"] - BASE * e["size"]:.1f}px;font-size:{e["size"]:.1f}px">{t}</div>')
    return (f'<section class="page" id="{a["name"]}" data-canvas-width="{w}" data-canvas-height="{h}" '
            f'style="position:relative;width:{w}px;height:{h}px;overflow:hidden;background:{bg}">{"".join(body)}</section>')
def express_doc(title, assets):
    return (f'<!DOCTYPE html><html><head><meta charset="utf-8"><title>{title}</title><meta name="hz:slide-selector" content=".page">'
            f'<link rel="stylesheet" href="https://use.typekit.net/tue7jxo.css"><style>body{{margin:0}}</style></head><body>'
            + ''.join(html_page(a) for a in assets) + '</body></html>')

if __name__ == '__main__':
    os.makedirs(f'{OUT}/svg', exist_ok=True)
    man = []
    for a in A:
        open(f'{OUT}/svg/{a["name"]}.svg', 'w').write(svg(a))
        open(f'{OUT}/svg/{a["name"]}.preview.svg', 'w').write(svg(a, transparent=False))
        man.append({k: a[k] for k in ('group', 'name', 'w', 'h', 'inches', 'note')})
    json.dump(man, open(f'{OUT}/manifest.json', 'w'), indent=1)
    by = lambda g: [a for a in A if a['group'] in g]
    for nm, g in (('logos', ['logos']), ('print', ['print']), ('digital', ['social', 'web'])):
        doc = express_doc(f'Ross for Mayor - Brand Kit - {nm.title()}', by(g))
        open(f'{OUT}/express-{nm}.html', 'w').write(doc); print(nm, len(doc))
