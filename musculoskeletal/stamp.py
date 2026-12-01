#!/usr/bin/env python3
"""Add a version query to every local module import so browsers fetch fresh files after an update.
Run before publishing: python3 stamp.py <version>. The big body.js, three.js and OrbitControls keep stable URLs."""
import re, sys, pathlib
v = sys.argv[1]
here = pathlib.Path(__file__).parent
KEEP = {'body.js', 'three.module.min.js', 'OrbitControls.js'}
pat = re.compile(r"(['\"])\./([\w-]+\.(?:js|json))(?:\?v=[\w.]+)?\1")
def sub(m):
    name = m.group(2)
    return m.group(0) if name in KEEP else f"{m.group(1)}./{name}?v={v}{m.group(1)}"
for f in list(here.glob('*.js')) + [here / 'index.html']:
    if f.name in KEEP: continue
    s = f.read_text(); n = pat.sub(sub, s)
    if f.name == 'index.html': n = re.sub(r'src="ui\.js(?:\?v=[\w.]+)?"', f'src="ui.js?v={v}"', n)
    n = re.sub(r"fetch\('(meta|zones)\.json(?:\?v=[\w.]+)?'\)", lambda m: f"fetch('{m.group(1)}.json?v={v}')", n)
    if n != s: f.write_text(n); print('stamped', f.name)
