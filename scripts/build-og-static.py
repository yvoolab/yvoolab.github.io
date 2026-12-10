"""Static og:image PNGs for pages whose openGraph override drops the parent's
generated image (zhinan articles) or that never had one (peixun, fr/formation-ia).

Why static .png and not opengraph-image.tsx: under `output: export` the generated
route files have no extension, and GitHub Pages serves them as
application/octet-stream (review 2026-12-03 R7-01). A real .png in public/ is
served as image/png.

Layout mirrors app/(h-line)/_ui/og.tsx (brand v6: cream #F5EFE6, ink #2B2725,
muted #6B6560, one red #9E2B25; Noto Serif SC Bold; 1200x630).

Run: python3 scripts/build-og-static.py   (needs Pillow + Noto Serif SC VF, see FONT)
Out: public/og/<slug>.png
"""
import re
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

FONT = Path.home() / "Library/Fonts/NotoSerifSC-VF.ttf"
OUT = Path(__file__).resolve().parent.parent / "public" / "og"
W, H, PAD = 1200, 630, 72
BG, FG, MUTED, ACCENT = "#F5EFE6", "#2B2725", "#6B6560", "#9E2B25"
TITLE_MAX_W, LINE_H = 980, 1.3

# slug -> title (verbatim from each page's TITLE / PeixunCopy.title)
PAGES = {
    "zhinan-cuikuan-xin": "客户欠款不还怎么办？法语催款信的写法与节奏",
    "zhinan-shanghu-butie": "法国商户能申哪些补贴？先弄清三件事",
    "zhinan-google-chaping-huifu": "餐馆的 Google 差评怎么回复？模板与三条原则",
    "zhinan-xingzheng-xinjian": "收到法语行政信看不懂怎么办？先分轻重缓急",
    "peixun": "AI 教练 · 团队培训与陪练",
    "formation-ia": "Coach IA — formation et entraînement pour vos équipes",
}

NO_LINE_START = set("，。？！、；：）》」』,.?!;:)")


def font(size, weight="Bold"):
    f = ImageFont.truetype(str(FONT), size)
    f.set_variation_by_name(weight)
    return f


def wrap(text, f, max_w):
    # Prefer breaking after a question mark when that yields two lines that each fit
    # (a per-character CJK break can split a word, e.g. 模|板).
    head, q, tail = text.partition("？")
    if q and tail and f.getlength(text) > max_w and f.getlength(head + q) <= max_w and f.getlength(tail) <= max_w:
        return [head + q, tail]
    # Latin words stay whole; CJK breaks per character; no line starts with closing punctuation.
    tokens = re.findall(r"[A-Za-zÀ-ÿ0-9'’\-]+|\s+|.", text)
    lines, cur = [], ""
    for t in tokens:
        if f.getlength(cur + t) <= max_w or not cur.strip() or t in NO_LINE_START:
            cur += t
        else:
            lines.append(cur.rstrip())
            cur = t.lstrip()
    if cur.strip():
        lines.append(cur.rstrip())
    return lines


def render(title):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.text((PAD, PAD), "Yvoolab", font=font(28, "Regular"), fill=MUTED)
    size = 64
    f = font(size)
    lines = wrap(title, f, TITLE_MAX_W)
    while len(lines) > 3:  # ponytail: shrink until <=3 lines; titles here are 1-2 lines
        size -= 4
        f = font(size)
        lines = wrap(title, f, TITLE_MAX_W)
    step = size * LINE_H
    y = (H - step * len(lines)) / 2
    for ln in lines:
        d.text((PAD, y), ln, font=f, fill=FG)
        y += step
    r = 28
    cx, cy = W - PAD - r, H - PAD - r
    d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=ACCENT)
    return img, lines


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for slug, title in PAGES.items():
        img, lines = render(title)
        assert img.size == (W, H)
        assert all(font(64).getlength(l) <= TITLE_MAX_W or len(l) == 1 for l in lines), lines
        assert not any(l[:1] in NO_LINE_START for l in lines), lines
        img.save(OUT / f"{slug}.png", optimize=True)
        print(slug, len(lines), "lines", file=sys.stderr)
