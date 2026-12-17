"""Convert a line of text into an SVG path (outlined type) using fontTools."""
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

FONTS = "/home/claude/fonts"
_cache = {}


def font(name):
    if name not in _cache:
        _cache[name] = TTFont(f"{FONTS}/{name}.ttf")
    return _cache[name]


def measure(text, fname, size, tracking=0.0):
    f = font(fname)
    upm = f["head"].unitsPerEm
    cmap = f.getBestCmap()
    hmtx = f["hmtx"]
    s = size / upm
    w = 0
    for i, ch in enumerate(text):
        g = cmap.get(ord(ch), ".notdef")
        w += hmtx[g][0] * s
        if i < len(text) - 1:
            w += tracking * size
    return w


def text_path(text, fname, size, x=0, y=0, tracking=0.0, anchor="start"):
    """Return (d, width). y is the baseline. tracking is in em."""
    f = font(fname)
    upm = f["head"].unitsPerEm
    cmap = f.getBestCmap()
    gs = f.getGlyphSet()
    hmtx = f["hmtx"]
    s = size / upm
    width = measure(text, fname, size, tracking)
    if anchor == "middle":
        x -= width / 2
    elif anchor == "end":
        x -= width
    pen = SVGPathPen(gs)
    cx = x
    for ch in text:
        g = cmap.get(ord(ch), ".notdef")
        tp = TransformPen(pen, (s, 0, 0, -s, cx, y))
        gs[g].draw(tp)
        cx += hmtx[g][0] * s + tracking * size
    return pen.getCommands(), width


def cap_height(fname, size):
    f = font(fname)
    return f["OS/2"].sCapHeight * size / f["head"].unitsPerEm


def fit_size(text, fname, width, tracking=0.0):
    """Font size so that text spans exactly `width`."""
    w1 = measure(text, fname, 100, tracking)
    return 100 * width / w1
