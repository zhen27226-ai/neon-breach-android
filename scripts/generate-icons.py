from PIL import Image
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
HTML = ROOT / 'www/index.html'
ASSETS = ROOT / 'assets'
SRC = ASSETS / 'neon-logo-source.png'
RES = ASSETS / 'android-icons'
ASSETS.mkdir(parents=True, exist_ok=True)

# The final LOGO is embedded in the game HTML as a PNG data URI.
html = HTML.read_text(encoding='utf-8')
match = re.search(r'data:image/png;base64,([A-Za-z0-9+/=]+)', html)
if not match:
    raise SystemExit('Could not find the embedded final LOGO PNG in www/index.html')
import base64
SRC.write_bytes(base64.b64decode(match.group(1)))

img = Image.open(SRC).convert('RGB').resize((1024, 1024), Image.Resampling.LANCZOS)
img.save(ASSETS / 'neon-logo-1024.png', optimize=True)
pix = img.convert('RGBA')
data = pix.load()
for y in range(1024):
    for x in range(1024):
        r, g, b, a = data[x, y]
        lum = max(r, g, b)
        alpha = int(max(0, min(255, (lum - 13) * 2.15)))
        if b > r * 1.12 and r < 48 and g < 85:
            alpha = int(alpha * 0.42)
        data[x, y] = (r, g, b, alpha)
canvas = Image.new('RGBA', (432, 432), (0, 0, 0, 0))
canvas.alpha_composite(pix.resize((370, 370), Image.Resampling.LANCZOS), (31, 31))
canvas.save(ASSETS / 'ic_launcher_foreground.png', optimize=True)
Image.new('RGB', (432, 432), (4, 10, 22)).save(ASSETS / 'ic_launcher_background.png', optimize=True)

for density, size in [('mdpi', 48), ('hdpi', 72), ('xhdpi', 96), ('xxhdpi', 144), ('xxxhdpi', 192)]:
    d = RES / f'mipmap-{density}'
    d.mkdir(parents=True, exist_ok=True)
    icon = img.resize((size, size), Image.Resampling.LANCZOS)
    icon.save(d / 'ic_launcher.png', optimize=True)
    icon.save(d / 'ic_launcher_round.png', optimize=True)

drawable = RES / 'drawable-nodpi'
drawable.mkdir(parents=True, exist_ok=True)
canvas.save(drawable / 'ic_launcher_foreground.png', optimize=True)
Image.new('RGB', (432, 432), (4, 10, 22)).save(drawable / 'ic_launcher_background.png', optimize=True)
anydpi = RES / 'mipmap-anydpi-v26'
anydpi.mkdir(parents=True, exist_ok=True)
xml = '''<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
'''
(anydpi / 'ic_launcher.xml').write_text(xml, encoding='utf-8')
(anydpi / 'ic_launcher_round.xml').write_text(xml, encoding='utf-8')
print('Extracted embedded LOGO and generated adaptive + mipmap launcher icons.')
