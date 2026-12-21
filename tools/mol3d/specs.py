"""Scenes for tools/mol3d/build.py. Every site below was checked against the structure itself (atoms that grip an ion
sit about 2.2 to 2.6 Å from the site's centre; drugs listed with the residues they touch within 3.6 Å).
Sources are RCSB PDB entries (public domain)."""

GLC = ['C09', 'C10', 'C11', 'C12', 'C13', 'C15', 'O2', 'O3', 'O4', 'O5', 'O6']   # the glucose half of empagliflozin (7R3)

SPECS = {
    # SGLT2 with MAP17, outward-open, empagliflozin bound (Niu et al., Nature 2022).
    # Na2 site: carbonyls of Ala73, Ile76, Ala389 and the hydroxyls of Ser392, Ser393 (checked: 1.9 to 2.3 Å from the centre).
    # Empagliflozin touches Asn75, His80, Glu99, Ser287, Trp291 (3.6 Å+), Lys321, Asp454, Gln457.
    'sglt2': {'source': 'RCSB PDB 7VSI (human SGLT2 with MAP17 and empagliflozin)', 'parts': [
        {'pdb': '7VSI', 'name': 'SGLT2', 'outside': [('A', 21), ('A', 22), ('A', 23)],
         'chains': {'A': ['SGLT2', 0x47b3a2], 'B': ['MAP17', 0xa98be0]},
         'ligands': {'empa': ('7R3', 'A')}, 'ligsub': {'glc': ('7R3', 'A', GLC)},
         'sites': {'na2': [('A', 73, 'O'), ('A', 76, 'O'), ('A', 389, 'O'), ('A', 392, 'OG'), ('A', 393, 'OG')]},
         'keyres': {'Asn75': ('A', 75), 'His80': ('A', 80), 'Glu99': ('A', 99), 'Ser287': ('A', 287), 'Trp291': ('A', 291), 'Lys321': ('A', 321), 'Gln457': ('A', 457)}},
    ]},
    # NKCC1 (close relative of the kidney's NKCC2, same drug site) with bumetanide, outward-open (human, 7S1X).
    # Bumetanide's carboxylate is 2.7 Å from the K+ ion. Na site: carbonyls of Leu297, Trp300 (TM1), Ala610 and hydroxyls of
    # Ser613, Ser614 (TM8), found by searching the structure for an oxygen cage. K site: Tyr383, Pro496, Thr499. Cl: Tyr686, Gly500/Ile501 backbone.
    'nkcc': {'source': 'RCSB PDB 7S1X (human NKCC1 with bumetanide, K⁺ and Cl⁻)', 'parts': [
        {'pdb': '7S1X', 'name': 'NKCC1', 'axis': 'c2', 'inside': [('A', 216), ('B', 216), ('A', 1100), ('B', 1100)],
         'chains': {'A': ['NKCC subunit 1', 0x4f9be0], 'B': ['NKCC subunit 2', 0x6cc2c9]},
         'domains': [('Transport core', 'A', 216, 717, 0x4f8fe0), ('Transport core ', 'B', 216, 717, 0x58b6c0), ('Regulatory C-terminal domain', 'A', 718, 1212, 0x8ca6c8), ('Regulatory C-terminal domain ', 'B', 718, 1212, 0x84b4b0)],
         'ligands': {'bum': ('82U', 'A'), 'bum2': ('82U', 'B')}, 'ions': {'k': ('K', 'A'), 'cl': ('CL', 'A'), 'k2': ('K', 'B'), 'cl2': ('CL', 'B')},
         'sites': {'na': [('A', 297, 'O'), ('A', 300, 'O'), ('A', 610, 'O'), ('A', 613, 'OG'), ('A', 614, 'OG')]},
         'keyres': {'Tyr383': ('A', 383), 'Thr499': ('A', 499), 'Tyr686': ('A', 686), 'Arg307': ('A', 307), 'Ser613': ('A', 613), 'Ser614': ('A', 614)}},
    ]},
    # Human NCC with polythiazide, outward-open (Fan et al., Nature 2023; 8FHN). Na site and Cl site mapped from NKCC1 by sequence
    # (Leu148, Trp151, Ala464, Ser467, Ser468 and Gly353, Ile354, Tyr540; the Na cage checks out at 2.3 to 2.7 Å).
    # Polythiazide touches Asn149, Asn227, Met233, His234, Thr352, Leu355, Ala356, Asn359, Phe536.
    'ncc': {'source': 'RCSB PDB 8FHN (human NCC with polythiazide)', 'parts': [
        {'pdb': '8FHN', 'name': 'NCC', 'axis': 'c2', 'inside': [('A', 131), ('B', 131), ('A', 900), ('B', 900)],
         'chains': {'A': ['NCC subunit 1', 0x3fae8a], 'B': ['NCC subunit 2', 0x7fc36a]},
         'domains': [('Transport core', 'A', 131, 590, 0x3fa88c), ('Transport core ', 'B', 131, 590, 0x7cbf6c), ('Regulatory C-terminal domain', 'A', 591, 1021, 0x8fb7a8), ('Regulatory C-terminal domain ', 'B', 591, 1021, 0xa8c493)],
         'ligands': {'thz': ('XZF', 'A'), 'thz2': ('XZF', 'B')},
         'sites': {'na': [('A', 148, 'O'), ('A', 151, 'O'), ('A', 464, 'O'), ('A', 467, 'OG'), ('A', 468, 'OG')], 'cl': [('A', 353, 'N'), ('A', 354, 'N'), ('A', 540, 'OH')]},
         'keyres': {'Asn149': ('A', 149), 'His234': ('A', 234), 'Asn227': ('A', 227), 'Asn359': ('A', 359), 'Ser467': ('A', 467)}},
    ]},
    # ENaC αβγ (Noreng et al., eLife 2018; 6BQN). The Fab chains D to G are left out.
    'enac': {'source': 'RCSB PDB 6BQN (human ENaC α, β, γ)', 'parts': [
        {'pdb': '6BQN', 'name': 'ENaC', 'axis': 'sym', 'tm': [('A', 85, 106), ('A', 548, 572), ('B', 55, 78), ('B', 518, 542), ('C', 55, 78), ('C', 527, 551)], 'outside': [('A', 300), ('B', 300), ('C', 300)],
         'sites': {'pore': [('A', 560, 'CA'), ('B', 530, 'CA'), ('C', 539, 'CA')], 'top': [('A', 548, 'CA'), ('B', 518, 'CA'), ('C', 527, 'CA')]},
         'chains': {'A': ['α subunit', 0xe0925a], 'B': ['β subunit', 0x5aa6e0], 'C': ['γ subunit', 0x8fd06a]}},
    ]},
    # Aquaporin-2 tetramer (Frick et al., PNAS 2014; 4NEF). NPA motifs Asn68 and Asn184; ar/R filter Phe48, His172, Cys181, Arg187.
    'aqp2': {'source': 'RCSB PDB 4NEF (human aquaporin-2)', 'parts': [
        {'pdb': '4NEF', 'name': 'AQP2', 'axis': 'sym', 'inside': [('A', 2), ('B', 6), ('C', 6), ('D', 2)],
         'chains': {'A': ['AQP2 1', 0x4aa8e8], 'B': ['AQP2 2', 0x5cc0d8], 'C': ['AQP2 3', 0x4a8fe0], 'D': ['AQP2 4', 0x62b6ee]},
         'ions': {'w': ('HOH', None)},
         'keyres': {'Asn68': ('A', 68), 'Asn184': ('A', 184), 'Phe48': ('A', 48), 'His172': ('A', 172), 'Cys181': ('A', 181), 'Arg187': ('A', 187)},
         'sites': {'pore' + c: [(c, 68, 'ND2'), (c, 184, 'ND2'), (c, 48, 'CZ'), (c, 172, 'NE2'), (c, 187, 'CZ')] for c in 'ABCD'}},
    ]},
    # Vasopressin V2 receptor with vasopressin and Gs (7DW9). Nanobody 35 (N) and scFv16 (S) left out. Three parts so Gαs and Gβγ can move.
    'v2r': {'source': 'RCSB PDB 7DW9 (human V2 receptor, arginine vasopressin, Gs)', 'parts': [
        {'pdb': '7DW9', 'name': 'V2R', 'tris': 100000, 'chains_frame': ['R'], 'nosurf': ['C'], 'inside': [('A', 100), ('B', 100)],
         'chains': {'R': ['V2 receptor', 0x5b9be8], 'C': ['Vasopressin', 0xff5d8f]}, 'ligands': {'avp': ('*', 'C')},
         'keyres': {'Gln96': ('R', 96), 'Gln174': ('R', 174), 'Gln291': ('R', 291), 'Arg137': ('R', 137)}},
        {'pdb': '7DW9', 'name': 'Gas', 'tris': 90000, 'frame_of': 0, 'nofoot': True, 'chains': {'A': ['Gαs', 0xe88a5a]}, 'sites': {'ploop': [('A', r, 'CA') for r in range(47, 55)]},
         'domains': [('Gαs Ras domain', 'A', 3, 69, 0xe88a5a), ('Gαs helical domain', 'A', 70, 203, 0xd9a170), ('Gαs Ras domain', 'A', 204, 394, 0xe88a5a)]},
        {'pdb': '7DW9', 'name': 'Gbg', 'tris': 90000, 'frame_of': 0, 'nofoot': True, 'chains': {'B': ['Gβ', 0x6cc48a], 'Y': ['Gγ', 0xd8c45a]}},
    ]},
}
