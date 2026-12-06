"""Fetch real images for a simulator's organ components from Wikimedia Commons.
Usage: python3 -I tools/partsimg/fetch.py <sim folder>   (needs node for list.mjs)
Searches Commons for each part's image query, prefers photos/micrographs (JPEG) over drawings, saves a 600px JPEG to
<sim>/img/parts/<slug>.jpg and writes <sim>/partsimg.js (window.PARTS_IMG = {slug: [file, 'File:...']}).
Existing entries are kept; delete one from partsimg.js (and its file) to refetch. skip.json in the sim folder lists
slug -> list of Commons titles to reject (wrong picture), so the next candidate is used."""
import json, os, re, subprocess, sys, time, urllib.parse, urllib.request, io
from PIL import Image
sim = sys.argv[1].rstrip('/')
here = os.path.dirname(os.path.abspath(__file__))
UA = 'AnatomySimImages/1.0 (educational anatomy viewer)'
items = json.loads(subprocess.check_output(['node', os.path.join(here, 'list.mjs'), os.path.join(sim, 'components.js')]))
mf = os.path.join(sim, 'partsimg.js'); man = {}
if os.path.exists(mf):
    m = re.search(r'=\s*(\{.*\})\s*;?\s*$', open(mf).read(), re.S); man = json.loads(m.group(1)) if m else {}
skip = json.load(open(os.path.join(sim, 'skip.json'))) if os.path.exists(os.path.join(sim, 'skip.json')) else {}
os.makedirs(os.path.join(sim, 'img/parts'), exist_ok=True)
def get(url, tries=40):
    for i in range(tries):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=40); return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 503): time.sleep(float(e.headers.get('Retry-After') or 5) + 3 + i); continue
            if e.code == 404: return None
            print('  http', e.code, url[:80], flush=True); return None
        except Exception as e: print('  err', type(e).__name__, str(e)[:80], flush=True); time.sleep(5)
    return None
def save():
    with open(mf, 'w') as f: f.write('// Real images for components.js (made by tools/partsimg/fetch.py). slug: [file in img/parts, Wikimedia Commons file page]\nwindow.PARTS_IMG = ' + json.dumps(man, indent=0, sort_keys=True) + ';\n')
bad = re.compile(r'(?i)\b(logo|icon|stamp|flag|coat of arms|map|cartoon|emoji|book|journal|textbook|lectures|treatise|manual|annals|transactions|surgery of|anatomy of the)\b|\(1[789]\d\d\)|\(\d{11}\)|\.(pdf|djvu|tif|tiff|webm|ogv|gif)$')
STOP = {'human', 'photo', 'normal', 'the', 'of', 'and', 'specimen', 'histology'}
def score(p, q):
    t = p['title'].lower(); ws = [w for w in q.lower().split() if w not in STOP]
    hit = sum(1 for w in ws if w[:5] in t)
    return (-hit, 0 if p['thumbnail']['mimetype'] == 'image/jpeg' else 1 if p['thumbnail']['mimetype'] == 'image/png' else 2)
rf = os.path.join(sim, 'partsreuse.js')
reused = set(re.findall(r'"([a-z0-9-]+)":', open(rf).read())) if os.path.exists(rf) else set()
want = [x for x in items if x[0] not in man and x[0] not in reused]
print(len(items), 'items,', len(want), 'to fetch', flush=True)
for sl, q in want:
    time.sleep(float(os.environ.get('PACE', '8')))
    qq = [w for w in q.split() if w.lower() not in ('photo', 'photograph', 'specimen', 'normal')]
    cands = []
    while qq and not cands:
        raw = get('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode({'action': 'query', 'format': 'json', 'generator': 'search',
            'gsrsearch': ' '.join(qq) + ' -intitle:book -intitle:text-book', 'gsrnamespace': 6, 'gsrlimit': 20, 'prop': 'imageinfo', 'iiprop': 'url|mime|size', 'iiurlwidth': 500}))
        pages = sorted((json.loads(raw).get('query', {}).get('pages', {}) if raw else {}).values(), key=lambda p: p.get('index', 99))
        for p in pages:
            ii = (p.get('imageinfo') or [{}])[0]
            if not ii.get('thumburl') or bad.search(p['title']) or p['title'] in skip.get(sl, []): continue
            cands.append({'title': p['title'], 'thumbnail': {'mimetype': ii.get('mime', ''), 'url': ii['thumburl']}, 'orig': ii.get('url')})
        if not cands: qq = qq[:-1] if len(qq) > 2 else []; time.sleep(3)
    cands.sort(key=lambda p: score(p, q))
    ok = False
    for p in cands[:3]:
        time.sleep(4)
        data = get(p['thumbnail']['url'].split('?')[0].replace('thumb.wikimedia.org', 'upload.wikimedia.org'))
        if not data: print('  dl fail', p['title'], flush=True)
        if not data: continue
        try:
            im = Image.open(io.BytesIO(data)); im = im.convert('RGBA') if im.mode in ('P', 'LA') else im
            if im.mode == 'RGBA': bg = Image.new('RGB', im.size, 'white'); bg.paste(im, mask=im.split()[3]); im = bg
            im = im.convert('RGB'); im.thumbnail((600, 600))
            if min(im.size) < 120: continue
            im.save(os.path.join(sim, 'img/parts', sl + '.jpg'), quality=80, optimize=True, progressive=True)
        except Exception as e:
            print('  bad image', p['title'], e); continue
        man[sl] = [sl + '.jpg', p['title']]; save(); ok = True
        print('ok ', sl, '<-', p['title'], flush=True); break
    if not ok: print('MISS', sl, q, flush=True)
save(); print('done', len(man), 'images')
