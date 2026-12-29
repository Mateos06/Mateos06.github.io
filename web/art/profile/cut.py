# Crops the rendered props to their outline, writes them at page size with their measured points, and draws a contact sheet.
# Run:  python web/art/profile/cut.py <render folder> <output folder> <contact sheet.png>      (needs Pillow and numpy)
import glob, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

src, dst, sheet = sys.argv[1:4]
os.makedirs(dst, exist_ok=True)
seen = {}
for f in glob.glob(os.path.join(src, 'camera-*.json')):
    seen.update(json.load(open(f)))
LONGEST = {'pen': 900, 'cap': 600, 'bottle': 600, 'seal': 300}
points, cut = {}, {}
for f in sorted(glob.glob(os.path.join(src, '*.png'))):
    name = os.path.basename(f)[:-4]
    kind = name.split('-')[0]
    im = Image.open(f).convert('RGBA')
    a = np.asarray(im)[..., 3]
    ys, xs = np.where(a > 10)
    assert xs.min() > 0 and ys.min() > 0 and xs.max() < im.width - 1 and ys.max() < im.height - 1, name + ' is cut off by the camera'
    x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
    k = (LONGEST[kind] - 8) / max(x1 - x0, y1 - y0)
    size = (round((x1 - x0) * k), round((y1 - y0) * k))
    # resize with premultiplied colour, so the transparent surroundings never bleed into the edge
    im = im.crop((x0, y0, x1, y1)).convert('RGBa').resize(size, Image.LANCZOS).convert('RGBA')
    page = Image.new('RGBA', (size[0] + 8, size[1] + 8))
    page.paste(im, (4, 4))
    page.save(os.path.join(dst, name + '.png'), optimize=True)
    if kind != 'cap':  # the page itself loads the smaller WebP; the cap is not on the page
        page.save(os.path.join(dst, name + '.webp'), quality=90, alpha_quality=95, method=6)
    cut[name] = page
    place = lambda p: [round((p[0] - x0) * k + 4, 2), round((p[1] - y0) * k + 4, 2)]
    p = {'width': page.width, 'height': page.height}
    c = seen[kind]
    if kind == 'pen':
        p.update(nib=place(c['nib']), end=place(c['end']), angle=c['angle'])
        # independent check: the furthest solid pixel along the pen's own axis
        ys, xs = np.where(np.asarray(page)[..., 3] > 127)
        lean = math.radians(c['angle'])
        reach = -(xs + .5) * math.sin(lean) + (ys + .5) * math.cos(lean)
        i = int(reach.argmax())
        off = math.dist((xs[i] + .5, ys[i] + .5), p['nib'])
        print(f"nib from camera {p['nib']}, last solid pixel ({xs[i] + .5}, {ys[i] + .5}), {off:.2f} px apart")
        assert off < 2, 'the nib point is off'
    if kind == 'bottle':
        for part in ('mouth', 'ink'):
            p[part] = {'c': place(c[part]['c']), 'rx': round(c[part]['rx'] * k, 2), 'ry': round(c[part]['ry'] * k, 2)}
    if kind == 'bottle':
        assert points.get('bottle', p) == p, 'the four bottles must share one outline'
    points[kind] = p
json.dump(points, open(os.path.join(dst, 'points.json'), 'w'), indent=1)

# the contact sheet: a grey checkerboard shows halos and holes; crosses and ellipses show the measured points
W, H = 560, 660
names = ['pen', 'cap', 'seal', 'NIB'] + [n for n in cut if n.startswith('bottle')]
board = Image.new('RGB', (W * 4, H * 2))
d = ImageDraw.Draw(board)
for y in range(0, board.height, 20):
    for x in range(0, board.width, 20):
        d.rectangle((x, y, x + 19, y + 19), fill=(150,) * 3 if (x + y) // 20 % 2 else (122,) * 3)
font = ImageFont.load_default(24)
red = (255, 40, 40)
for i, n in enumerate(names):
    ox, oy = W * (i % 4), H * (i // 4)
    if n == 'NIB':
        x, y = points['pen']['nib']
        z, r = 8, 34
        im = cut['pen'].crop((int(x) - r, int(y) - r, int(x) + r, int(y) + r)).resize((r * 2 * z,) * 2, Image.NEAREST)
        px, py = ox + 8, oy + 20
        board.paste(im, (px, py), im)
        x, y = px + (x - int(x) + r) * z, py + (y - int(y) + r) * z
        d.line((x - 26, y, x + 26, y), fill=red, width=2)
        d.line((x, y - 26, x, y + 26), fill=red, width=2)
        d.text((ox + W / 2, oy + H - 40), 'pen.png, nib tip at 8x', font=font, anchor='mm', fill='white')
        continue
    im, p = cut[n], points[n.split('-')[0]]
    k = min((W - 40) / im.width, (H - 100) / im.height, 1)
    small = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    px, py = ox + (W - small.width) // 2, oy + (H - 60 - small.height) // 2
    board.paste(small, (px, py), small)
    if n == 'pen':
        x, y = px + p['nib'][0] * k, py + p['nib'][1] * k
        d.line((x - 12, y, x + 12, y), fill=red, width=2)
        d.line((x, y - 12, x, y + 12), fill=red, width=2)
    if n.startswith('bottle'):
        m = p['mouth']
        x, y = px + m['c'][0] * k, py + m['c'][1] * k
        d.ellipse((x - m['rx'] * k, y - m['ry'] * k, x + m['rx'] * k, y + m['ry'] * k), outline=red, width=2)
    d.text((ox + W / 2, oy + H - 40), n + f'.png  {im.width}x{im.height}', font=font, anchor='mm', fill='white')
board.save(sheet)
print(json.dumps(points))
