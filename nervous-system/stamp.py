#!/usr/bin/env python3
"""Add a version query to every local module import and data fetch so browsers fetch fresh files after an update.
Run before publishing: python3 stamp.py <version>. three.js and nsbin.js keep stable URLs."""
import re, sys, pathlib
v = sys.argv[1]
here = pathlib.Path(__file__).parent
KEEP = {'three.module.min.js', 'nsbin.js'}
pat = re.compile(r"(['\"])\./([\w-]+\.(?:js|json))(?:\?v=[\w.]+)?\1")
def sub(m):
    return m.group(0) if m.group(2) in KEEP else f"{m.group(1)}./{m.group(2)}?v={v}{m.group(1)}"
for f in list(here.glob('*.js')) + [here / 'index.html']:
    if f.name in KEEP: continue
    s = f.read_text(); n = pat.sub(sub, s)
    n = re.sub(r"import\('/?(?:nervous-system/)?([\w-]+\.js)\?v=[\w.]+'\)", lambda m: f"import('./{m.group(1)}?v={v}')", n)
    if f.name == 'index.html': n = re.sub(r'src="(ui|nav)\.js(?:\?v=[\w.]+)?"', lambda m: f'src="{m.group(1)}.js?v={v}"', n)
    n = re.sub(r"fetch\('(meta\.json|nerves\.json|points\.json|ns\.bin)(?:\?v=[\w.]+)?'\)", lambda m: f"fetch('{m.group(1)}?v={v}')", n)
    if n != s: f.write_text(n); print('stamped', f.name)
