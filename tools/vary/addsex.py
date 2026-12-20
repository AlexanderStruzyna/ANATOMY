# Give case patients a sex where the story only says "A 62-year-old with ...".
# Matches pronouns already in the same story; otherwise uses sex-specific clues; otherwise balances the sim toward 50/50.
# Safe to run again: stories that already name a sex are left alone.  Run from the repo root: python3 tools/vary/addsex.py
import re, glob, hashlib
SIMS = ['brain-sim', 'nervous-system', 'blood', 'renal', 'lungs', 'vascular', 'digestive']
FEM = r'at \d+ weeks|\d+ weeks (?:of|pregnant|gestation)|labou?r\b|\bbirth|deliver|eclampsia|hellp|caesarean|cesarean|placent|obstetric|gravid|\bg\dp\d|pcos|mammogra|pregnan|miscarri|postpartum|post-partum|gestation|breast cancer|ovar|uter|menstr|period|vagin|cervi|endometri|lactat|her\b|she\b|herself'
MAL = r'prostat|testic|scrot|penil|erectile|haemophilia|hemophilia|duchenne|\bhis\b|\bhe\b|\bhim\b|himself'
NEXT = r'(?=,| (?:with|on|who|is|has|had|fell|from|after|in|at|and|presents|was|comes|came|returning|returned|taking|becomes|develops|collapses|collapsed|found|brought|treated|having|being|known|recently|whose|walks|wakes|woke|gets|noticed|notices|complains|attends|arrives|arrived|feels|felt|describes|reports|starts|started|says|cannot|can|needs|had)\b)'
SEXW = r'man|woman|boy|girl|male|female|mother|father|lady|gentleman'
def strings(s):
    for m in re.finditer(r"'(?:[^'\\\n]|\\.)*'|\"(?:[^\"\\\n]|\\.)*\"|`[^`]*`", s): yield m
def run():
    for d in SIMS:
        fs = sorted(f for f in glob.glob(d + '/*.js') if re.search(r'case|scn|scen', f))
        bal = [0, 0]
        for f in fs:   # existing balance in this sim
            t = open(f).read(); bal[0] += len(re.findall(r'year-old (?:woman|girl|female)', t)); bal[1] += len(re.findall(r'year-old (?:man|boy|male)', t))
        n = 0
        for f in fs:
            s = open(f).read(); out = []; last = 0
            for m in strings(s):
                lit = m.group(0)
                if 'year-old' not in lit: continue
                def fix(mm):
                    nonlocal n
                    age = int(mm.group(1)); after = lit[mm.end():mm.end() + 40]
                    if re.match(r'\s*,?\s*(?:\w+\s+){0,2}(?:' + SEXW + r')\b', after, re.I): return mm.group(0)
                    starts = [s.rfind(k, 0, m.start()) for k in ('{id:', '{id: ', '{ id:', 'C(', 'add(')]
                    ls = s.rfind('\n', 0, max(0, max(starts)))
                    ends = [s.find(k, m.end()) for k in ('{id:', '{ id:', '\nC(', '  C(', 'add(')]
                    le = min([x for x in ends if x > 0] or [len(s)])
                    body = s[ls:le].lower()   # the whole case object, so a 'she' in the management text counts too
                    f_ = re.search(FEM, body); m_ = re.search(MAL, body); fx = re.search(r"\bsex\s*:\s*'([MF])'", s[ls:le])
                    if fx: sx = fx.group(1)   # the case already says the sex (blood sim uses it for reference ranges)
                    elif f_ and not m_: sx = 'F'
                    elif m_ and not f_: sx = 'M'
                    elif f_ and m_: return mm.group(0)   # mixed (e.g. talks about a partner): leave it
                    else:
                        h = int(hashlib.md5(lit.encode()).hexdigest(), 16) % 3
                        sx = 'F' if bal[0] < bal[1] or (bal[0] == bal[1] and h) else 'M'
                    bal[0 if sx == 'F' else 1] += 1; n += 1
                    w = ('girl' if sx == 'F' else 'boy') if age < 16 else ('woman' if sx == 'F' else 'man')
                    return mm.group(0) + ' ' + w
                new = re.sub(r'\b(\d+)-year-old' + NEXT, fix, lit)
                if new != lit: out.append(s[last:m.start()]); out.append(new); last = m.end()
            if out: out.append(s[last:]); open(f, 'w').write(''.join(out))
        print(d, 'added', n, 'now F/M', bal)
run()
