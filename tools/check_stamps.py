#!/usr/bin/env python3
"""Find files that changed while pages still ask for them under an old ?v= stamp.

A returning visitor keeps every stamped file, so such a file stays old in their browser. For a module it is worse: the old
copy imports the old stamp of core.js, the page then runs two copies of core.js and the simulator stops with an error
(2026-12-28, heart: "Cannot read properties of null (reading 'apex')").

  python3 tools/check_stamps.py [commits back, default 40]     run before every merge; exit code 1 when something is stale
"""
import os, re, subprocess, sys

REF = re.compile(r"""['"`]((?:\./|\.\./)*[\w./-]+\.(?:js|json|mpk|bin|css))\?v=(\w+)""")
SKIP = ('xcode/', 'tools/', 'accounts/')
ROOT = subprocess.run(['git', 'rev-parse', '--show-toplevel'], capture_output=True, text=True).stdout.strip()
os.chdir(ROOT)


def git(*a, data=None):
    return subprocess.run(['git', *a], capture_output=True, input=data).stdout


def blobs(ids):
    """contents of many blobs in one git call"""
    out, res, p = git('cat-file', '--batch', data='\n'.join(ids).encode()), {}, 0
    while p < len(out):
        e = out.index(b'\n', p); h = out[p:e].split(); p = e + 1
        if len(h) < 3: continue
        n = int(h[2]); res[h[0].decode()] = out[p:p + n]; p += n + 1
    return res


def tree(commit):
    t = {}
    for l in git('ls-tree', '-r', '-z', commit).decode().split('\0'):
        if l:
            m, f = l.split('\t', 1)
            if not f.startswith(SKIP): t[f] = m.split()[2]
    return t


def main():
    back = int(sys.argv[1]) if len(sys.argv) > 1 else 40
    now = {}   # the working folder, so it can be run before committing
    files = [f for f in git('ls-files', '-co', '--exclude-standard', '-z').decode().split('\0') if f and not f.startswith(SKIP) and os.path.isfile(f)]
    for f, h in zip(files, git('hash-object', '--stdin-paths', data='\n'.join(files).encode()).decode().split()): now[f] = h
    trees = [(c, tree(c)) for c in git('log', '--first-parent', f'-{back}', '--format=%h').decode().split()]
    text = lambda t: {h for f, h in t.items() if f.endswith(('.js', '.html'))}
    known = blobs(sorted(set().union(*(text(t) for _, t in trees))))
    refs = {}

    def of(f, h, body=None):
        if (f, h) not in refs:
            s = (body if body is not None else known.get(h, b'')).decode('utf8', 'ignore')
            refs[f, h] = {(os.path.normpath(os.path.join(os.path.dirname(f), a)), v) for a, v in REF.findall(s)}
        return refs[f, h]

    cur = {}
    for f, h in now.items():
        if f.endswith(('.js', '.html')):
            for r in of(f, h, open(f, 'rb').read()):
                if r[0] in now and r[0] != f: cur.setdefault(r, set()).add(f)
    bad = {}
    for c, t in trees:
        for f, h in t.items():
            if f.endswith(('.js', '.html')):
                for r in of(f, h) & cur.keys():
                    if r[0] in t and t[r[0]] != now[r[0]]: bad.setdefault(r, c)
    for (f, v), c in sorted(bad.items()):
        print(f'{f}?v={v}  changed since {c}, still asked for by {", ".join(sorted(cur[f, v])[:4])}')
    print(f'{len(bad)} stale of {len(cur)} stamps, {len(trees)} commits checked')
    return 1 if bad else 0


sys.exit(main())
