import re,sys
f=sys.argv[1]; s=None
for l in open(f'/home/user/anatomy/tools/cellview/deeper/{f}.txt'):
    if l[0]=='@': s=l.strip(); print(s); continue
    for p in re.split(r' // |;;|\]\]|\[\[', l):
        if re.search(r'\d[\d.,]* ?(to [\d.,]+ )?(mg|mcg|g\b|units|mEq|mL|IU|milliunits|mmHg|%|hours|minutes)', p) and re.search(r'(mg|mcg|units|mEq|IU|g per kg|mL per kg|below|above|or more|within|goal|Goal|at most)', p): print('  ',l[:3],p.strip()[:int(sys.argv[2]) if len(sys.argv)>2 else 230])
