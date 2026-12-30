#!/usr/bin/env python3
"""Tell the browser about every module of a page at once (2026-12-29).
A page starts with ui.js, which names core.js, which names the next file: the browser learns of each file only after the one before it has
arrived, on a phone one trip over the network after the other. This writes a <link rel="modulepreload"> for every module that ui.js needs
(static imports only) into the head, so that all of them come side by side. The insertion cutaways and the 3D molecules (cutaway.js, mol3d.js)
are left out on purpose: the model comes first.
  python3 tools/preload.py            write the lines (run it after stamp.py, the addresses carry the version)
  python3 tools/preload.py --check    only say which pages are out of date (exit 1)"""
import re, sys, pathlib
from urllib.parse import urljoin, urlsplit
ROOT = pathlib.Path(__file__).resolve().parent.parent
IMP = re.compile(r"""^\s*(?:import|export)\s*(?:[\w*${}\s,]+?\s*from\s*)?['"]([^'"]+)['"]""", re.M)
A, Z = '<!--mods-->', '<!--/mods-->'
def closure(page, html):
    base = 'http://x/' + page.parent.relative_to(ROOT).as_posix() + '/'; seen, todo = [], []
    for m in re.finditer(r'<script\b[^>]*\btype="module"[^>]*>', html):
        s = re.search(r'\bsrc="([^"]+)"', m.group(0))
        if s and s.group(1).split('?')[0] == 'ui.js': todo.append(urljoin(base, s.group(1)))
    while todo:
        u = todo.pop(0)
        if u in seen: continue
        f = ROOT / urlsplit(u).path.lstrip('/')
        if not f.is_file(): print('MISSING', page.parent.name, u); continue
        seen.append(u)
        if f.name == 'three.module.min.js': continue
        for i in IMP.findall(f.read_text(errors='ignore')):
            if i.startswith('.'): todo.append(urljoin(u, i))
            else: print('bare import', page.parent.name, f.name, i)
    return [u[len('http://x/'):] for u in seen]
bad = 0
for page in sorted(ROOT.glob('*/index.html')):
    html = page.read_text(); d = page.parent.name + '/'
    if 'rel="modulepreload"' not in html: continue
    core = re.sub(re.escape(A) + '.*?' + re.escape(Z), '', html, flags=re.S)
    have = set(re.findall(r'rel="modulepreload" href="([^"]+)"', core))
    L = [u[len(d):] if u.startswith(d) else '../' + u for u in closure(page, core)]
    # written as ./x.js so that stamp.py keeps their version up to date together with the imports
    new = A + ''.join(f'<link rel="modulepreload" href="{x if x.startswith("../") else "./" + x}">' for x in L if x not in have) + Z
    k = core.index('<link rel="modulepreload"'); k = core.index('>', k) + 1; out = core[:k] + new + core[k:]
    if out != html:
        bad += 1; print('out of date' if '--check' in sys.argv else 'written', d, len(L), 'modules')
        if '--check' not in sys.argv: page.write_text(out)
print(bad, 'pages', 'out of date' if '--check' in sys.argv else 'written'); sys.exit(1 if bad and '--check' in sys.argv else 0)
