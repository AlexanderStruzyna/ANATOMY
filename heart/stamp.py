# Bump the version on every local import so browsers never mix old and new files after an update.
import re, sys, glob
v = sys.argv[1]
for f in glob.glob('*.js') + ['index.html']:
    if f in ('three.module.min.js', 'heartbin.js'): continue
    s = open(f).read()
    t = re.sub(r"""(from\s+|import\(\s*|import\s+|src=|href=)(['"])(\./)?((?!three\.module|heartbin)[\w-]+\.js)(\?v=\d+)?\2""", lambda m: f"{m.group(1)}{m.group(2)}{m.group(3) or ''}{m.group(4)}?v={v}{m.group(2)}", s)
    if t != s: open(f, 'w').write(t); print('stamped', f)
