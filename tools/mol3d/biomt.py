#!/usr/bin/env python3
"""Expand a PDB entry's biological assembly (REMARK 350 BIOMT) into one file with a chain letter per copy.
usage: biomt.py in.pdb out.pdb   (first assembly; chain A becomes A, B, C, D ...)"""
import sys, numpy as np
src, out = sys.argv[1], sys.argv[2]
M, atoms, helix = {}, [], []
for l in open(src):
    if l.startswith('REMARK 350   BIOMT'):
        r, k = int(l[18]), int(l[19:23]); M.setdefault(k, np.zeros((3, 4)))[r - 1] = [float(x) for x in l[23:].split()]
    elif l.startswith(('ATOM', 'HETATM')): atoms.append(l)
    elif l.startswith('HELIX'): helix.append(l)
    elif l.startswith('ENDMDL'): break
L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'; res = []
for i, k in enumerate(sorted(M)):
    for l in helix: res.append(l[:19] + L[i] + l[20:31] + L[i] + l[32:])
for i, k in enumerate(sorted(M)):
    m = M[k]
    for l in atoms:
        p = m[:, :3] @ np.array([float(l[30:38]), float(l[38:46]), float(l[46:54])]) + m[:, 3]
        res.append(l[:21] + L[i] + l[22:30] + '%8.3f%8.3f%8.3f' % tuple(p) + l[54:])
open(out, 'w').writelines(res); print(out, len(M), 'copies')
