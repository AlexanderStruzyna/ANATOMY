"""Crop the first panel of musculoskeletal Open-i sprite images (img/oi/*.jpg, panels listed in oipics.js) into
img/parts/oi-<key>.jpg and write img/parts/oi-credits.json for reuse.mjs. Usage: python3 -I tools/partsimg/oicrop.py key ..."""
import json, os, re, sys
from PIL import Image
sim = 'musculoskeletal'
s = open(os.path.join(sim, 'oipics.js')).read()
d = json.loads(s[s.index('{'):s.rindex('}') + 1])
cf = os.path.join(sim, 'img/parts/oi-credits.json'); os.makedirs(os.path.dirname(cf), exist_ok=True)
cred = json.load(open(cf)) if os.path.exists(cf) else {}
for k in sys.argv[1:]:
    if k not in d: print('no', k); continue
    p = d[k][0]; im = Image.open(os.path.join(sim, p['src']))
    box = (0, p['y'], im.width, p['y'] + p['h']); c = im.crop(box).convert('RGB'); c.thumbnail((600, 600))
    c.save(os.path.join(sim, 'img/parts', 'oi-' + k + '.jpg'), quality=82, optimize=True, progressive=True)
    cred[k] = ['img/parts/oi-' + k + '.jpg', (p.get('a', '') + ', ' + p.get('j', '') + ', ' + p.get('l', '')).strip(', ')[:120], p.get('u', ''), (p.get('what', '') + ': ' + re.sub(r'\s+', ' ', p.get('d', '')))[:160]]
    print('ok', k)
json.dump(cred, open(cf, 'w'), indent=0)
