# Give adult case patients a background (an everyday job, or "retired ..." from 67) so they read as different people.
# Only touches the patient's story/summary text, only after "N-year-old man/woman", and only when the story does not
# already say what the person does or where they live. Jobs are picked to carry no clinical clue (no exposures).
# Deterministic and safe to re-run.  Run from the repo root: python3 tools/vary/addjob.py
import re, glob, hashlib
SIMS = ['brain-sim', 'nervous-system', 'blood', 'renal', 'lungs', 'vascular', 'digestive', 'endocrine']
WORK = ['school librarian', 'accountant', 'high school teacher', 'bank teller', 'software developer', 'paralegal', 'hairdresser',
  'pharmacy technician', 'store manager', 'social worker', 'graphic designer', 'mail carrier', 'dental hygienist', 'real estate agent',
  'insurance agent', 'office manager', 'IT support technician', 'preschool teacher', 'court clerk', 'pastor', 'restaurant owner',
  'HR manager', 'college professor', 'barber', 'veterinary technician', 'police dispatcher', 'journalist', 'architect', 'call center worker',
  'cashier', 'civil engineer', 'musician', 'small business owner', 'translator', 'lab technician', 'city planner', 'bookkeeper',
  'museum guide', 'web designer', 'chef', 'photographer', 'florist', 'bus dispatcher', 'tax preparer', 'piano teacher', 'nurse']
RETIRED = ['retired ' + j for j in ['school librarian', 'accountant', 'teacher', 'bank manager', 'mail carrier', 'pastor', 'office manager',
  'engineer', 'bookkeeper', 'shop owner', 'secretary', 'professor', 'pharmacist', 'architect', 'court clerk', 'chef', 'musician',
  'bus dispatcher', 'florist', 'piano teacher', 'insurance agent', 'social worker']]
YOUNG = ['college student', 'community college student', 'graduate student', 'barista', 'retail worker']
HAS = (r'\b(work|works|worked|job|retired|student|teacher|nurse|driver|farmer|worker|engineer|officer|athlete|runner|player|soldier|'
       r'recruit|cyclist|swimmer|climber|diver|hiker|builder|miner|welder|painter|mechanic|pilot|cook|chef|doctor|physician|lawyer|'
       r'nursing home|care home|assisted living|homeless|unhoused|lives|living|prisoner|veteran|traveller|traveler|returned|came back|'
       r'from a |\(|pregnan|postpartum|weeks|labou?r|birth)\b')
KEYS = r'(?:story|sum|who)\s*:\s*$|A\(\s*$'
def pick(lit, age):
    h = int(hashlib.md5(lit.encode()).hexdigest(), 16)
    L = YOUNG if age < 23 else RETIRED if age >= 67 else WORK
    return L[h % len(L)]
def run():
    for d in SIMS:
        n = 0
        for f in sorted(x for x in glob.glob(d + '/*.js') if re.search(r'case|scen', x)):
            s = open(f).read(); out = []; last = 0
            for m in re.finditer(r"'(?:[^'\\\n]|\\.)*'|\"(?:[^\"\\\n]|\\.)*\"", s):
                lit = m.group(0)
                if 'year-old' not in lit or not re.search(KEYS, s[max(0, m.start() - 12):m.start()]): continue
                if re.search(HAS, lit, re.I): continue
                mm = re.search(r'\b(\d+)-year-old (man|woman)\b(?! \()', lit)
                if not mm or int(mm.group(1)) < 18 or lit.count('year-old') > 1: continue
                new = lit[:mm.end()] + ' (' + pick(lit, int(mm.group(1))) + ')' + lit[mm.end():]
                out += [s[last:m.start()], new]; last = m.end(); n += 1
            if out: out.append(s[last:]); open(f, 'w').write(''.join(out))
        print(d, 'backgrounds added', n)
run()
