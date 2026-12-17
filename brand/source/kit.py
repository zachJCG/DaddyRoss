"""Ross Widenor for Mayor: full graphics kit as one multi-page HTML (live text, Adobe Fonts Outfit).
The same HTML is exported to Adobe Express and rendered locally to PNG/PDF."""
import json, re, sys
sys.path.insert(0, '/home/claude/kitsrc')
from textpath import measure

NAVY, TEAL, RIVER, FOAM, PAPER, WHITE, SLATE = '#0F3554', '#1E9E99', '#1E6FAE', '#BFE6E2', '#F8F6F1', '#FFFFFF', '#4A6072'
SUN = '#F4B63F'
PAID = 'Paid for by Elect Ross Widenor'
DONATE_URL = 'secure.actblue.com/donate/elect-ross-widenor-1'
QR = open('/home/claude/kit2/qr.svg').read()

def mw(text, w, size, track_em):
    return measure(text, {400: 'Outfit-400', 500: 'Outfit-500', 700: 'Outfit-700'}[w], size, track_em)

def T(x, y, text, size, w=500, color=WHITE, track=0.0, align='left', width=None, lh=1.0, extra=''):
    """Absolutely placed text. track in em. For align center/right give width (box from x)."""
    ls = f'letter-spacing:{track*size:.1f}px;' if track else ''
    box = ''
    if align != 'left':
        box = f'width:{width:.0f}px;text-align:{align};'
        if track and align == 'center':
            # CSS adds trailing tracking after last glyph; pad left to recentre
            box += f'padding-left:{track*size:.1f}px;'
    return (f'<div class="t" style="left:{x:.0f}px;top:{y:.0f}px;{box}font-size:{size:.0f}px;font-weight:{w};'
            f'line-height:{lh};{ls}color:{color};{extra}">{text}</div>')

def R(x, y, w, h, fill, r=0, extra=''):
    rr = f'border-radius:{r:.0f}px;' if r else ''
    return f'<div class="a" style="left:{x:.0f}px;top:{y:.0f}px;width:{w:.0f}px;height:{h:.0f}px;background:{fill};{rr}{extra}"></div>'

def waves(w, h, y, amp, sw, gap, colors, fill=None):
    """River band: three flowing strokes across the full width at baseline y, optional fill below."""
    def d(Y):
        return (f'M0 {Y:.1f} C {w*.283:.1f} {Y-amp:.1f} {w*.543:.1f} {Y-amp:.1f} {w*.717:.1f} {Y:.1f} '
                f'C {w*.848:.1f} {Y+amp*.74:.1f} {w*.946:.1f} {Y+amp:.1f} {w} {Y+amp*.61:.1f}')
    s = f'<svg class="a" style="left:0;top:0" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
    if fill:
        s += f'<path d="{d(y+gap*1.3)} V{h} H0 Z" fill="{fill}"/>'
    for i, c in enumerate(colors):
        s += f'<path d="{d(y - i*gap)}" fill="none" stroke="{c}" stroke-width="{sw:.1f}" stroke-linecap="round"/>'
    return s + '</svg>'

def sign_wordmark(x, y, F, ross=FOAM, wid=WHITE, mayor=WHITE):
    """Stacked sign lockup: ROSS / WIDENOR / FOR MAYOR (right aligned). Returns (html, width, height)."""
    W = mw('WIDENOR', 700, F, -0.006)
    fm = 0.25 * F
    fmw = mw('FOR MAYOR', 500, fm, 0.38)
    h = T(x + F*0.06, y, 'ROSS', 0.274*F, 500, ross, 0.48)
    h += T(x, y + 0.33*F, 'WIDENOR', F, 700, wid, -0.006)
    h += T(x + W - fmw, y + 1.40*F, 'FOR MAYOR', fm, 500, mayor, 0.38)
    return h, W, 1.40*F + fm

def logo(x, y, F, dark=False):
    """Primary horizontal logo (as approved): ROSS / WIDENOR / rule / FOR MAYOR · MUNROE FALLS. F = WIDENOR size."""
    ross, wid, tag = (FOAM, WHITE, FOAM) if dark else (RIVER, NAVY, TEAL)
    W = mw('WIDENOR', 700, F, 0)
    ts = F * 30/118
    tag_txt = 'FOR MAYOR · MUNROE FALLS'
    # tagline tracking chosen so it spans the wordmark width
    tw0 = mw(tag_txt, 500, ts, 0)
    tr = max(0.08, (W - F*0.05 - tw0) / ts / (len(tag_txt)-1))
    h = T(x + F*0.05, y, 'ROSS', F*34/118, 500, ross, 0.47)
    h += T(x, y + F*0.305, 'WIDENOR', F, 700, wid)
    h += R(x + F*0.05, y + F*1.30, W - F*0.05, max(2, F*4/118), TEAL, F*2/118)
    h += T(x + F*0.05, y + F*1.43, tag_txt, ts, 500, tag, tr)
    return h, W, F*1.43 + ts

def qr(x, y, size, pad_ratio=0.08, bg=WHITE, r=0):
    pad = size*pad_ratio
    inner = size - 2*pad
    svg = QR.replace('width="330" height="330"', f'width="{inner:.0f}" height="{inner:.0f}" viewBox="0 0 330 330"')
    svg = svg.replace('<svg ', f'<svg class="a" style="left:{pad:.0f}px;top:{pad:.0f}px" ', 1)
    return f'<div class="a" style="left:{x:.0f}px;top:{y:.0f}px;width:{size:.0f}px;height:{size:.0f}px;background:{bg};border-radius:{r:.0f}px">{svg}</div>'

def values(x, y, size, color, width, sep='  ·  '):
    return T(x, y, f'EQUALITY{sep}TRANSPARENCY{sep}SUSTAINABILITY', size, 500, color, 0.27, 'center', width)

PIECES = []
def piece(name, group, w, h, body, bg, inches=None, label=''):
    PIECES.append(dict(name=name, group=group, w=w, h=h, inches=inches, label=label,
                       html=f'<section class="slide" id="{name}" data-canvas-width="{w}" data-canvas-height="{h}" style="width:{w}px;height:{h}px;background:{bg}">{body}</section>'))

# ---------------------------------------------------------------- PRINT
def yard_sign(w, h, theme):
    k = w / 920
    teal = theme == 'teal'
    bg = TEAL if teal else NAVY
    cap = PAPER if teal else TEAL
    band = NAVY if teal else TEAL
    s = f'<svg class="a" style="left:0;top:0" width="{w}" height="{h}" viewBox="0 0 920 690" preserveAspectRatio="none">'
    s += f'<path d="M0 0 H920 V96 C 740 132 520 74 300 98 C 160 112 60 120 0 106 Z" fill="{cap}"/>'
    s += f'<path d="M0 520 C 260 474 500 474 660 520 C 780 554 870 566 920 548 V690 H0 Z" fill="{band}"/>'
    lines = [WHITE, FOAM, RIVER] if teal else [WHITE, FOAM, TEAL]
    for i, c in enumerate(lines):
        o = 20 + 16*i
        s += (f'<path d="M0 {520-o} C 260 {474-o} 500 {474-o} 660 {520-o} C 780 {554-o} 870 {566-o} 920 {548-o}" '
              f'fill="none" stroke="{c}" stroke-width="8" stroke-linecap="round"/>')
    s += '</svg>'
    s += T(60*k, 42*k, 'MUNROE FALLS', 26*k, 500, NAVY if teal else WHITE, 0.27)
    wm, W, _ = sign_wordmark(52*k, 150*k, 168*k, FOAM, WHITE, WHITE)
    s += wm
    s += values(0, 600*k, 26*k, WHITE, w)
    s += T(0, 652*k, PAID, 13*k, 400, FOAM if teal else WHITE, 0.04, 'center', w)
    return s, bg

for theme in ('teal', 'navy'):
    b, bg = yard_sign(1440, 1080, theme)
    piece(f'yard-sign-24x18-{theme}', 'print', 1440, 1080, b, bg, (24, 18), f'Yard sign 24×18 ({theme})')

# Banner 6x3 ft
def banner():
    w, h = 2880, 1440
    s = R(0, 0, w, 150, PAPER)
    s += waves(w, h, 1130, 80, 26, 46, [WHITE, FOAM, RIVER], NAVY)
    s += T(120, 50, 'MUNROE FALLS', 52, 500, NAVY, 0.27)
    wm, W, H = sign_wordmark(140, 230, 440, FOAM, WHITE, WHITE)
    s += wm
    s += values(0, 1270, 64, WHITE, w)
    s += T(0, 1370, PAID, 30, 400, FOAM, 0.04, 'center', w)
    s += qr(2400, 300, 360, r=24)
    s += T(2400, 690, 'DONATE', 46, 700, WHITE, 0.3, 'center', 360)
    return s
piece('banner-6x3ft', 'print', 2880, 1440, banner(), TEAL, (72, 36), 'Vinyl banner 6×3 ft')

# Door hanger 4.25x11
def door_hanger():
    w, h = 850, 2200
    s = R(0, 0, w, h*0.56, TEAL)
    s += f'<div class="a" style="left:{w/2-80:.0f}px;top:90px;width:160px;height:160px;border-radius:80px;background:{PAPER}"></div>'
    s += T(0, 520, 'MUNROE FALLS', 30, 500, FOAM, 0.3, 'center', w)
    wm, W, H = sign_wordmark((w - mw('WIDENOR', 700, 150, -0.006))/2, 620, 150)
    s += wm
    s += waves(w, h, 1150, 40, 12, 22, [WHITE, FOAM, RIVER], NAVY)
    s += R(0, 1232, w, h-1232, NAVY)
    vy = 1330
    for v in ('EQUALITY', 'TRANSPARENCY', 'SUSTAINABILITY'):
        s += T(0, vy, v, 56, 700, WHITE, 0.12, 'center', w)
        vy += 110
    s += R(w/2 - 60, 1680, 120, 4, TEAL, 2)
    s += qr(w/2 - 150, 1730, 300, r=18)
    s += T(0, 2060, 'SCAN TO DONATE', 30, 700, FOAM, 0.3, 'center', w)
    s += T(0, 2130, PAID, 22, 400, FOAM, 0.04, 'center', w)
    return s
piece('door-hanger-4.25x11', 'print', 850, 2200, door_hanger(), NAVY, (4.25, 11), 'Door hanger 4.25×11')

# Flyer 8.5x11
def flyer():
    w, h = 1275, 1650
    s = R(0, 0, w, 900, TEAL)
    s += T(90, 80, 'MUNROE FALLS', 30, 500, FOAM, 0.3)
    wm, W, H = sign_wordmark(84, 260, 220)
    s += wm
    s += waves(w, h, 820, 60, 14, 26, [WHITE, FOAM, RIVER], PAPER)
    cx = [90, 470, 850]
    for i, (v, c) in enumerate([('EQUALITY', TEAL), ('TRANSPARENCY', RIVER), ('SUSTAINABILITY', NAVY)]):
        s += R(cx[i], 1010, 335, 8, c, 4)
        s += T(cx[i], 1040, v, 34, 700, NAVY, 0.08)
        s += T(cx[i], 1100, 'Add a short line on<br>what this means for<br>Munroe Falls.', 28, 400, SLATE, 0, lh=1.35)
    s += R(0, 1330, w, 320, NAVY)
    s += qr(90, 1375, 230, r=14)
    s += T(370, 1395, 'Chip in to the campaign', 46, 700, WHITE)
    s += T(370, 1465, DONATE_URL, 26, 400, FOAM)
    s += T(370, 1540, PAID, 22, 400, FOAM, 0.04)
    return s
piece('flyer-8.5x11', 'print', 1275, 1650, flyer(), PAPER, (8.5, 11), 'Flyer 8.5×11')

# Postcard 6x4 (front + back)
def postcard_front():
    w, h = 1800, 1200
    s = R(0, 0, w, 120, PAPER)
    s += T(90, 38, 'MUNROE FALLS', 40, 500, NAVY, 0.27)
    wm, W, H = sign_wordmark(90, 230, 300)
    s += wm
    s += waves(w, h, 880, 70, 18, 34, [WHITE, FOAM, RIVER], NAVY)
    s += values(0, 1050, 40, WHITE, w)
    return s
piece('postcard-6x4-front', 'print', 1800, 1200, postcard_front(), TEAL, (6, 4), 'Postcard 6×4 front')

def postcard_back():
    w, h = 1800, 1200
    s = R(0, 0, 820, h, NAVY)
    lg, W, H = logo(90, 140, 120, dark=True)
    s += lg
    vy = 520
    for v in ('EQUALITY', 'TRANSPARENCY', 'SUSTAINABILITY'):
        s += R(90, vy+12, 14, 14, TEAL, 7)
        s += T(130, vy, v, 36, 700, WHITE, 0.1)
        vy += 80
    s += qr(90, 820, 240, r=14)
    s += T(360, 860, 'Scan to donate', 36, 700, WHITE)
    s += T(360, 915, 'secure.actblue.com', 26, 400, FOAM)
    s += T(90, 1110, PAID, 22, 400, FOAM, 0.04)
    s += R(1020, 200, 680, 3, '#C9D3DC')
    s += R(1020, 330, 680, 3, '#C9D3DC')
    s += R(1020, 460, 680, 3, '#C9D3DC')
    s += f'<div class="a" style="left:1500px;top:60px;width:200px;height:110px;border:3px solid #C9D3DC;border-radius:6px"></div>'
    s += T(1500, 95, 'POSTAGE', 22, 500, '#9AA9B6', 0.2, 'center', 200)
    return s
piece('postcard-6x4-back', 'print', 1800, 1200, postcard_back(), WHITE, (6, 4), 'Postcard 6×4 back (mail panel)')

# Button 2.25in round (art with bleed)
def button():
    w = h = 900
    s = f'<div class="a" style="left:0;top:0;width:{w}px;height:{h}px;border-radius:450px;background:{TEAL};overflow:hidden">'
    s += waves(w, h, 650, 40, 14, 24, [WHITE, FOAM, RIVER], NAVY)
    s += '</div>'
    wm, W, H = sign_wordmark((w - mw('WIDENOR', 700, 130, -0.006))/2, 300, 130)
    s += wm
    s += T(0, 220, 'MUNROE FALLS', 28, 500, FOAM, 0.3, 'center', w)
    s += T(0, 730, 'EQUALITY · TRANSPARENCY', 24, 500, WHITE, 0.2, 'center', w)
    s += T(0, 770, '· SUSTAINABILITY ·', 24, 500, WHITE, 0.2, 'center', w)
    return s
piece('button-2.25in', 'print', 900, 900, button(), WHITE, (3, 3), 'Button 2.25 in (3 in art incl. wrap)')

# ---------------------------------------------------------------- SOCIAL / DIGITAL
def hero(w, h, F, wm_x, wm_y, wave_y, amp, sw, gap, val_size=None, val_y=None, cap=True, cap_h=None, town_size=None, extra=''):
    s = ''
    if cap:
        ch = cap_h or h*0.09
        s += R(0, 0, w, ch, PAPER)
        ts = town_size or ch*0.36
        s += T(wm_x, (ch-ts)/2, 'MUNROE FALLS', ts, 500, NAVY, 0.27)
    s += waves(w, h, wave_y, amp, sw, gap, [WHITE, FOAM, RIVER], NAVY)
    wm, W, H = sign_wordmark(wm_x, wm_y, F)
    s += wm
    if val_size:
        s += values(0, val_y, val_size, WHITE, w)
    return s + extra

piece('ig-post-logo-1080', 'social', 1080, 1080,
      hero(1080, 1080, 190, 80, 260, 770, 50, 14, 26, 28, 935, cap_h=110, town_size=30), TEAL, label='Instagram/Facebook post: logo')

def values_post():
    w, h = 1080, 1350
    s = T(80, 90, 'ROSS WIDENOR FOR MAYOR', 30, 500, FOAM, 0.24)
    y = 230
    for v, c in (('Equality', TEAL), ('Transparency', RIVER), ('Sustainability', FOAM)):
        s += R(80, y, 12, 230, c, 6)
        s += T(130, y + 50, v, 120, 700, WHITE)
        y += 300
    s += T(80, 1180, 'MUNROE FALLS', 30, 500, FOAM, 0.3)
    s += T(80, 1230, PAID, 20, 400, '#8FB3C9', 0.04)
    return s
piece('ig-post-values-1080x1350', 'social', 1080, 1350, values_post(), NAVY, label='Instagram post: values')

def donor_circles():
    w, h = 1080, 1350
    s = T(80, 80, 'JOIN A DONOR CIRCLE', 30, 500, TEAL, 0.24)
    s += T(80, 130, 'Chip in for Ross', 96, 700, NAVY)
    tiers = [('$100', 'Pink Pony Club', 'Max level', TEAL), ('$50', 'Squirtle Squad', '', RIVER),
             ('$25', 'Breakfast Club', '', NAVY), ('$10', 'Little Help From My Friends', '', SLATE)]
    y = 300
    for amt, name, note, c in tiers:
        s += R(80, y, 920, 180, WHITE, 24, 'box-shadow:0 2px 0 #E3E8EC;')
        s += R(80, y, 16, 180, c, 0, 'border-radius:24px 0 0 24px;')
        s += T(130, y + 50, amt, 80, 700, c)
        s += T(400, y + 52, name, 44, 700, NAVY)
        if note:
            s += T(400, y + 108, note.upper(), 22, 500, TEAL, 0.2)
        y += 205
    s += qr(80, 1135, 150, r=12, bg=WHITE)
    s += T(260, 1150, 'Scan or tap the link in bio', 34, 700, NAVY)
    s += T(260, 1200, 'secure.actblue.com', 26, 400, SLATE)
    s += T(260, 1250, PAID, 20, 400, SLATE, 0.04)
    return s
piece('ig-post-donor-circles-1080x1350', 'social', 1080, 1350, donor_circles(), PAPER, label='Instagram post: donor circles')

def story():
    w, h = 1080, 1920
    s = R(0, 0, w, 200, PAPER)
    s += T(80, 80, 'MUNROE FALLS', 40, 500, NAVY, 0.27)
    wm, W, H = sign_wordmark(80, 420, 190)
    s += wm
    s += waves(w, h, 1020, 60, 16, 30, [WHITE, FOAM, RIVER], NAVY)
    s += values(0, 1200, 26, WHITE, w)
    s += qr(w/2 - 190, 1330, 380, r=24)
    s += f'<div class="a" style="left:{w/2-260:.0f}px;top:1760px;width:520px;height:96px;border-radius:48px;background:{SUN}"></div>'
    s += T(w/2 - 260, 1786, 'DONATE', 42, 700, NAVY, 0.3, 'center', 520)
    return s
piece('ig-story-donate-1080x1920', 'social', 1080, 1920, story(), TEAL, label='Instagram/Facebook story: donate')

piece('fb-cover-1640x624', 'social', 1640, 624,
      hero(1640, 624, 150, 560, 130, 520, 40, 10, 18, cap_h=70, town_size=26), TEAL, label='Facebook cover (safe area centred)')
piece('x-header-1500x500', 'social', 1500, 500,
      hero(1500, 500, 120, 560, 100, 420, 34, 8, 15, cap_h=56, town_size=22), TEAL, label='X / LinkedIn header')

def avatar():
    w = h = 1080
    s = waves(w, h, 800, 40, 16, 28, [WHITE, FOAM, RIVER], NAVY)
    F = 150
    wm, W, H = sign_wordmark((w - mw('WIDENOR', 700, F, -0.006))/2, 360, F)
    return s + wm
piece('profile-avatar-1080', 'social', 1080, 1080, avatar(), TEAL, label='Profile photo (circle-safe)')

piece('og-image-1200x630', 'web', 1200, 630,
      hero(1200, 630, 150, 70, 120, 500, 40, 10, 18, 18, 585, cap_h=70, town_size=24), TEAL, label='Website share image (Open Graph)')

def email_header():
    w, h = 1200, 400
    s = waves(w, h, 340, 26, 7, 13, [WHITE, FOAM, RIVER], NAVY)
    lg, W, H = logo(70, 70, 120, dark=True)
    return s + lg
piece('email-header-1200x400', 'web', 1200, 400, email_header(), TEAL, label='Email header')

piece('zoom-background-1920x1080', 'web', 1920, 1080,
      hero(1920, 1080, 150, 1060, 120, 900, 50, 12, 22, cap=False), TEAL, label='Video call background')

# ---------------------------------------------------------------- LOGOS (as pages, for Express)
def logo_page(dark):
    w, h = 1600, 800
    lg, W, H = logo(0, 0, 240, dark)
    x, y = (w - W)/2, (h - H)/2
    lg, W, H = logo(x, y, 240, dark)
    return lg
piece('logo-primary-color', 'logo', 1600, 800, logo_page(False), WHITE, label='Primary logo, color')
piece('logo-primary-reverse', 'logo', 1600, 800, logo_page(True), NAVY, label='Primary logo, reverse')
def sign_logo_page():
    w, h = 1600, 900
    F = 250
    W = mw('WIDENOR', 700, F, -0.006)
    wm, W, H = sign_wordmark((w - W)/2, (h - 1.475*F)/2, F)
    return wm
piece('logo-sign-lockup', 'logo', 1600, 900, sign_logo_page(), TEAL, label='Sign lockup on teal')

HEAD = '''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="hz:slide-selector" content=".slide">
<title>Ross Widenor for Mayor Campaign Kit</title>
<link rel="stylesheet" href="https://use.typekit.net/byf0shu.css">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#ddd}
.slide{position:relative;overflow:hidden;font-family:"outfit",sans-serif;margin:0 0 40px 0}
.a{position:absolute}
.t{position:absolute;font-family:"outfit",sans-serif;white-space:nowrap}
</style></head><body>
'''

def build(selected=None, path='/home/claude/kit2/kit.html'):
    ps = [p for p in PIECES if selected is None or p['group'] in selected]
    html = HEAD + '\n'.join(p['html'] for p in ps) + '\n</body></html>'
    open(path, 'w').write(html)
    return ps, len(html)

if __name__ == '__main__':
    ps, n = build()
    json.dump([{k: v for k, v in p.items() if k != 'html'} for p in PIECES], open('/home/claude/kit2/pieces.json', 'w'), indent=1)
    print(len(ps), 'pieces', n, 'bytes')
