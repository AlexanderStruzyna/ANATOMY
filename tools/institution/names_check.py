#!/usr/bin/env python3
"""Clinical names in the lesson texts.   python3 tools/institution/names_check.py [-v]

A score or a pressure carries its clinical name, its abbreviation and its unit where a page or a question first uses it:
"mean arterial pressure (MAP) 72 mmHg", "intracranial pressure (ICP) 20 mmHg", "Glasgow Coma Scale (GCS) score".
This lists the places that use vague words instead, or a short name before its full name. It must end with "0 to fix".
A unit is what a student sees together: a page or a question of a lesson, one patient, one entry of the notes or the findings.
"""
import glob, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
VAGUE = re.compile(r"pressure (?:in|inside) (?:the|his|her|their) (?:skull|head)\b|\bmean (?:blood )?pressure\b(?! gradient)|\bcoma score|\bstroke score|\bskull pressure|(?<!\(the )\b(?:upper|lower) number\b", re.I)
# the same words with another meaning: the sensitivity of a pacemaker in millivolts, the plateau on the ventilator
ALLOWED = re.compile(r"lower number (?:in millivolts|sees more)|This lower number is the <b>plateau", re.I)
FULL = {'ICP': r'intracranial pressure \(ICP', 'MAP': r'mean arterial pressure \(MAP', 'CPP': r'cerebral perfusion pressure \(CPP',
        'GCS': r'Glasgow Coma Scale[ ,(]+GCS', 'NIHSS': r'NIH Stroke Scale \(NIHSS', 'CVP': r'central venous pressure \(CVP'}
PAGE = re.compile(r'^(=== |# |## |\? |~ |> |! |@)')


def shown(kind, line):
    """The part of a line that a student reads (patterns and conditions are left out)."""
    if kind in ('findings', 'notes'):
        if line.startswith('=== '):
            return line.split('| name: ', 1)[1] if '| name: ' in line else ''
        if line.startswith('pt: '):
            return line.split(' => ', 1)[-1]
    return line


def units(kind, lines):
    out, cur = [], []
    for i, line in enumerate(lines, 1):
        if line.startswith('//'):
            continue
        if kind == 'patients':
            new = bool(re.match(r'^\S.* \| ', line)) and not line.startswith(('=', '@'))
        elif kind in ('findings', 'notes'):
            new = line.startswith(('=== ', 'ask: '))
        else:
            new = bool(PAGE.match(line))
        if new and cur:
            out.append(cur)
            cur = []
        cur.append((i, shown(kind, line)))
    return out + ([cur] if cur else [])


def main():
    found = []
    for f in sorted(glob.glob(os.path.join(HERE, '**', '*.txt'), recursive=True)):
        name = os.path.relpath(f, HERE).replace(os.sep, '/')
        kind = name.split('/')[0]
        if kind not in ('patients', 'findings', 'notes', 'skills', 'ekg', 'cases') or name.endswith(('sources.txt', '-map.txt')):
            continue
        lines = open(f, encoding='utf-8').read().split('\n')
        for unit in units(kind, lines):
            for i, text in unit:
                for m in VAGUE.finditer(text):
                    if not ALLOWED.search(text[max(0, m.start() - 5):m.end() + 40]):
                        found.append(f"{name}:{i}: vague: …{text[max(0, m.start() - 50):m.end() + 40]}…")
            if '/learn/' in name:
                continue   # the steps of the EKG tab: one rhythm is one unit there, checked for vague words only
            text = '\n'.join(t for _, t in unit)
            for short, full in FULL.items():
                a = re.search(r'\b' + short + r'\b', text)
                b = re.search(full, text, re.I)
                if a and not (b and b.start() <= a.start()):
                    line = unit[0][0] + text[:a.start()].count('\n')
                    found.append(f"{name}:{line}: {short} before its full name: …{text[max(0, a.start() - 50):a.end() + 40]}…".replace('\n', ' / '))
    for x in found if '-v' in sys.argv else found[:40]:
        print(x)
    print(len(found), 'to fix')
    return 1 if found else 0


if __name__ == '__main__':
    sys.exit(main())
