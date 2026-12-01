"""Builds .claude-plugin/icon.png: the prompt, typed blue text, caret and ghost text.

Usage: pip install pillow && python scripts/make_icon.py .claude-plugin/icon.png
Needs DejaVu Sans Mono Bold (fonts-dejavu-core on Debian/Ubuntu).
"""
import sys
from PIL import Image, ImageDraw, ImageFont

out = sys.argv[1]
N, SS = 1024, 4
W = N * SS
BG = (13, 17, 23)
LINE = (30, 36, 46)
ORANGE = (217, 119, 87)
BLUE = (121, 192, 255)
GHOST = (92, 99, 112)
CARET = (230, 237, 243)

img = Image.new('RGB', (W, W), BG)
d = ImageDraw.Draw(img)

step, thick = 32 * SS, 3 * SS
for y in range(step // 2, W, step):
    d.rectangle([0, y, W, y + thick - 1], fill=LINE)

mono = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf', 330 * SS)
adv = mono.getlength('C')
_, top, _, bot = mono.getbbox('C')
cap = bot - top

chev_w = cap * 0.42      # chevron cell
gap1 = adv * 0.30        # after the prompt
gap2 = adv * 0.34        # around the caret
caret_w = 12 * SS
total = chev_w + gap1 + adv * 2 + gap2 + adv
x = (W - total) / 2
y_cap = (W - cap) / 2     # top of the capitals
y0 = y_cap - top          # text origin

# prompt chevron, as tall as the capitals
stroke = cap * 0.17
pts = [(x, y_cap), (x + chev_w, y_cap + cap / 2), (x, y_cap + cap)]
d.line(pts, fill=ORANGE, width=int(stroke), joint='curve')
x += chev_w + gap1

for ch in 'CQ':
    d.text((x, y0), ch, font=mono, fill=BLUE)
    x += adv

cx = x + (gap2 - caret_w) / 2
d.rectangle([cx, y_cap - cap * 0.12, cx + caret_w, y_cap + cap * 1.12], fill=CARET)
x += gap2
d.text((x, y0), 'C', font=mono, fill=GHOST)

img.resize((N, N), Image.LANCZOS).save(out, optimize=True)

