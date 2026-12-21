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

# ---------------------------------------------------------------------------------------------- batch 2: all simulators
def gpcr(pdb, src, rec, ga, gbg, lig, pep=None, rname='Receptor', gname='Gαs', rcol=0x5b9be8, **kw):
    """Receptor (+ peptide hormone chain), Gα and Gβγ as three parts so the G protein can leave."""
    ch = {rec: [rname, rcol]}; p0 = {'pdb': pdb, 'name': 'R', 'chains_frame': [rec], 'inside': [(ga, 100), (gbg[0], 100)], 'chains': ch, 'tris': 90000, 'nkey': 6, **kw}
    if pep: ch[pep] = ['Hormone', 0xff5d8f]; p0['nosurf'] = [pep]; p0['ligands'] = {'lig': ('*', pep)}
    else: p0['ligands'] = {'lig': (lig, rec)}
    p0['autokey'] = 'lig'
    gcols = [0x6cc48a, 0xd8c45a]
    return {'source': src, 'parts': [p0,
        {'pdb': pdb, 'name': 'Ga', 'frame_of': 0, 'nofoot': True, 'tris': 50000, 'chains': {ga: [gname, 0xe88a5a]}},
        {'pdb': pdb, 'name': 'Gbg', 'frame_of': 0, 'nofoot': True, 'tris': 50000, 'chains': {c: [n, gcols[i]] for i, (c, n) in enumerate(zip(gbg, ['Gβ', 'Gγ']))}}]}

SPECS.update({
    'b1ar': gpcr('7JJO', 'RCSB PDB 7JJO (β1-adrenergic receptor, isoproterenol, Gs)', 'R', 'A', ['B', 'G'], '5FW', rname='β1 receptor'),
    'b2ar': gpcr('7DHI', 'RCSB PDB 7DHI (human β2-adrenergic receptor, salbutamol, Gs)', 'R', 'A', ['B', 'G'], '68H', rname='β2 receptor'),
    'mor': gpcr('8EF5', 'RCSB PDB 8EF5 (μ-opioid receptor, fentanyl, Gi)', 'R', 'A', ['B', 'C'], '7V7', rname='μ-opioid receptor', gname='Gαi', rcol=0x8a7be0),
    'glp1r': gpcr('7KI0', 'RCSB PDB 7KI0 (human GLP-1 receptor, semaglutide, Gs)', 'R', 'A', ['B', 'G'], None, pep='P', rname='GLP-1 receptor', rcol=0x4fb0c0),
    'otr': gpcr('7RYC', 'RCSB PDB 7RYC (human oxytocin receptor, oxytocin, Gq-type G protein)', 'O', 'D', ['C'], None, pep='L', rname='Oxytocin receptor', gname='Gαq', rcol=0xd07ab8),
    'at1r': {'source': 'RCSB PDB 4ZUD (human angiotensin II type 1 receptor with olmesartan)', 'parts': [
        {'pdb': '4ZUD', 'name': 'AT1R', 'excl': [('A', 1000, 1200)], 'outside': [('A', 17), ('A', 18), ('A', 19), ('A', 20)], 'chains': {'A': ['AT1 receptor', 0x5b9be8]}, 'ligands': {'lig': ('OLM', 'A')}, 'autokey': 'lig', 'tris': 120000}]},
    'cav': {'source': 'RCSB PDB 6JPA (L-type calcium channel Cav1.1 with verapamil)', 'parts': [
        {'pdb': '6JPA', 'name': 'Cav', 'chains_frame': ['A'], 'chains': {'A': ['α1 subunit (the pore)', 0x4f9be0], 'F': ['α2δ subunit', 0x8fd06a], 'E': ['γ subunit', 0xd8c45a], 'B': ['β subunit', 0xe88a5a], 'C': ['β subunit ', 0xe88a5a]},
         'ligands': {'lig': ('4YH', 'A', 1915)}, 'ions': {'ca': ('CA', 'A')}, 'autokey': 'lig', 'tris': 200000}]},
    'nav15': {'source': 'RCSB PDB 6UZ0 (cardiac sodium channel Nav1.5 with flecainide)', 'parts': [
        {'pdb': '6UZ0', 'name': 'Nav', 'chains': {'A': ['Nav1.5', 0x4fb0c0]}, 'ligands': {'lig': ('K4D', 'A')}, 'autokey': 'lig', 'tris': 170000,
         'domains': [('Domain I', 'A', 119, 430, 0x4f9be0), ('Domain II', 'A', 690, 945, 0x47b3a2), ('Domain III', 'A', 1190, 1480, 0x8fd06a), ('Domain IV', 'A', 1510, 1790, 0xd8a45a)]}]},
    'gabaa': {'source': 'RCSB PDB 6HUP (human GABA-A receptor α1β3γ2 with GABA and diazepam)', 'parts': [
        {'pdb': '6HUP', 'name': 'GABAA', 'axis': 'sym', 'chains': {'A': ['α1 subunit', 0x4f9be0], 'B': ['β3 subunit', 0xe88a5a], 'C': ['γ2 subunit', 0x8fd06a], 'D': ['α1 subunit ', 0x5fa8e8], 'E': ['β3 subunit ', 0xe89a6a]},
         'ligands': {'lig': ('DZP', 'D', 2001), 'gaba': ('ABU', 'B'), 'gaba2': ('ABU', 'E')}, 'autokey': 'lig', 'tris': 190000}]},
    'nmda': {'source': 'RCSB PDB 7EU7 (human GluN1-GluN2A NMDA receptor with glutamate, glycine and S-ketamine)', 'parts': [
        {'pdb': '7EU7', 'name': 'NMDA', 'axis': 'sym', 'chains': {'A': ['GluN1', 0x4f9be0], 'B': ['GluN2A', 0xe88a5a], 'C': ['GluN1 ', 0x5fa8e8], 'D': ['GluN2A ', 0xe89a6a]},
         'tm': [(c, 560, 580) for c in 'ABCD'] + [(c, 630, 655) for c in 'ABCD'],
         'ligands': {'lig': ('JC9', 'D'), 'glu': ('GLU', 'B', 904), 'glu2': ('GLU', 'D', 904), 'gly': ('GLY', 'A', 910), 'gly2': ('GLY', 'C', 910)}, 'autokey': 'lig', 'tris': 210000}]},
    'nachr': {'source': 'RCSB PDB 6UWZ (muscle-type nicotinic acetylcholine receptor with α-bungarotoxin)', 'parts': [
        {'pdb': '6UWZ', 'name': 'nAChR', 'axis': 'sym', 'chains_frame': ['A', 'B', 'C', 'D', 'E'],
         'chains': {'A': ['α subunit', 0x4f9be0], 'B': ['δ subunit', 0x8fd06a], 'C': ['β subunit', 0xd8c45a], 'D': ['α subunit ', 0x5fa8e8], 'E': ['γ subunit', 0x47b3a2], 'F': ['α-bungarotoxin', 0xe2506a], 'G': ['α-bungarotoxin ', 0xe2506a]}, 'tris': 200000}]},
    'hkatp': {'source': 'RCSB PDB 5YLU (gastric H⁺/K⁺-ATPase with vonoprazan)', 'parts': [
        {'pdb': '5YLU', 'name': 'HK', 'chains_frame': ['A'], 'chains': {'A': ['α subunit', 0x47b3a2], 'B': ['β subunit', 0xa98be0]}, 'ligands': {'lig': ('HKT', 'A')}, 'autokey': 'lig', 'tris': 180000}]},
    # soluble enzymes and receptors (no membrane)
    'ache': {'source': 'RCSB PDB 4EY7 (human acetylcholinesterase with donepezil)', 'membrane': False, 'parts': [
        {'pdb': '4EY7', 'name': 'AChE', 'soluble': True, 'chains': {'A': ['Acetylcholinesterase', 0x47b3a2]}, 'ligands': {'lig': ('E20', 'A')}, 'autokey': 'lig', 'tris': 140000,
         'keyres': {'Ser203': ('A', 203), 'His447': ('A', 447), 'Glu334': ('A', 334)}}]},
    'hgb': {'source': 'RCSB PDB 2HHB (human deoxyhemoglobin)', 'membrane': False, 'parts': [
        {'pdb': '2HHB', 'name': 'Hb', 'soluble': True, 'chains': {'A': ['α chain', 0xd8504a], 'B': ['β chain', 0xe8905a], 'C': ['α chain ', 0xd0606a], 'D': ['β chain ', 0xe8a06a]},
         'ligands': {'heme' + c: ('HEM', c) for c in 'ABCD'}, 'keyres': {'His87': ('A', 87), 'His58': ('A', 58), 'His92': ('B', 92), 'His63': ('B', 63), 'Glu6': ('B', 6)}, 'tris': 140000}]},
    'fxa': {'source': 'RCSB PDB 2W26 (human factor Xa with rivaroxaban)', 'membrane': False, 'parts': [
        {'pdb': '2W26', 'name': 'FXa', 'soluble': True, 'chains': {'A': ['Factor Xa (protease)', 0x4f9be0], 'B': ['Light chain', 0xd8c45a]}, 'ligands': {'lig': ('RIV', 'A')}, 'autokey': 'lig', 'tris': 110000,
         'keyres': {'Ser195': ('A', 195), 'His57': ('A', 57), 'Asp102': ('A', 102)}}]},
    'thrombin': {'source': 'RCSB PDB 1KTS (human thrombin with dabigatran)', 'membrane': False, 'parts': [
        {'pdb': '1KTS', 'name': 'IIa', 'soluble': True, 'chains': {'B': ['Thrombin (heavy chain)', 0xe0705a], 'A': ['Light chain', 0xd8c45a]}, 'ligands': {'lig': ('C24', 'B')}, 'autokey': 'lig', 'tris': 110000,
         'keyres': {'Ser195': ('B', 195), 'His57': ('B', 57), 'Asp189': ('B', 189)}}]},
    'ace': {'source': 'RCSB PDB 1O86 (human angiotensin-converting enzyme with lisinopril)', 'membrane': False, 'parts': [
        {'pdb': '1O86', 'name': 'ACE', 'soluble': True, 'chains': {'A': ['ACE', 0x8a7be0]}, 'ligands': {'lig': ('LPR', 'A')}, 'ions': {'zn': ('ZN', 'A')}, 'autokey': 'lig', 'tris': 150000,
         'keyres': {'His383': ('A', 383), 'His387': ('A', 387), 'Glu411': ('A', 411)}}]},
    'hmgcr': {'source': 'RCSB PDB 1HWK (human HMG-CoA reductase with atorvastatin)', 'membrane': False, 'parts': [
        {'pdb': '1HWK', 'name': 'HMGCR', 'soluble': True, 'chains': {'A': ['HMG-CoA reductase', 0x47b3a2], 'B': ['Second copy', 0x8fd06a]}, 'ligands': {'lig': ('117', 'A'), 'lig2': ('117', 'B')}, 'autokey': 'lig', 'tris': 170000}]},
    'er': {'source': 'RCSB PDB 3ERT (human estrogen receptor α ligand-binding domain with 4-hydroxytamoxifen)', 'membrane': False, 'parts': [
        {'pdb': '3ERT', 'name': 'ER', 'soluble': True, 'chains': {'A': ['Estrogen receptor α', 0xd07ab8]}, 'ligands': {'lig': ('OHT', 'A')}, 'autokey': 'lig', 'tris': 100000,
         'domains': [('Helix 12 (the switch)', 'A', 536, 551, 0xffd166)]}]},
    'cox2': {'source': 'RCSB PDB 3LN1 (mouse COX-2 with celecoxib)', 'membrane': False, 'parts': [
        {'pdb': '3LN1', 'name': 'COX2', 'soluble': True, 'chains': {'A': ['COX-2', 0x4f9be0], 'B': ['Second copy', 0x47b3a2]}, 'ligands': {'lig': ('CEL', 'A'), 'lig2': ('CEL', 'B'), 'heme': ('HEM', 'A')}, 'autokey': 'lig', 'tris': 170000,
         'keyres': {'Ser516': ('A', 516), 'Tyr371': ('A', 371), 'Arg106': ('A', 106)}}]},
    'insr': {'source': 'RCSB PDB 6PXV (human insulin receptor with four insulins)', 'membrane': False, 'parts': [
        {'pdb': '6PXV', 'name': 'IR', 'soluble': True, 'up': [[('A', 820, 900), ('C', 820, 900)], [('D', 1, 30), ('E', 1, 30), ('F', 1, 30), ('G', 1, 30)]], 'chains': {'A': ['Insulin receptor', 0x4f9be0], 'C': ['Second half', 0x47b3a2], 'D': ['Insulin', 0xffd166], 'E': ['Insulin ', 0xffd166], 'F': ['Insulin  ', 0xffc04a], 'G': ['Insulin   ', 0xffc04a]}, 'tris': 200000}]},
})

# ---------------------------------------------------------------------------------------------- batch 3
def sol(pdb, src, chains, lig, tris=110000, **kw):
    return {'source': src, 'membrane': False, 'parts': [{'pdb': pdb, 'name': 'P', 'soluble': True, 'chains': chains, 'ligands': lig, 'autokey': 'lig', 'tris': tris, **kw}]}
def mem(pdb, src, chains, lig, tris=130000, **kw):
    return {'source': src, 'parts': [{'pdb': pdb, 'name': 'P', 'chains': chains, 'ligands': lig, 'autokey': 'lig', 'tris': tris, **kw}]}
SPECS.update({
    'p2y12': mem('4NTJ', 'RCSB PDB 4NTJ (human P2Y12 receptor with the antagonist AZD1283)', {'A': ['P2Y12 receptor', 0xd0705a]}, {'lig': ('AZJ', 'A')}, excl=[('A', 1000, 1200)], outside=[('A', 16), ('A', 17), ('A', 18), ('A', 19)]),
    'm3r': mem('4U15', 'RCSB PDB 4U15 (rat M3 muscarinic receptor with tiotropium)', {'A': ['M3 receptor', 0x47b3a2]}, {'lig': ('0HK', 'A')}, excl=[('A', 1000, 1200)], outside=[('A', 63), ('A', 64), ('A', 65), ('A', 66)]),
    'd2r': mem('6CM4', 'RCSB PDB 6CM4 (human dopamine D2 receptor with risperidone)', {'A': ['D2 receptor', 0x8a7be0]}, {'lig': ('8NU', 'A')}, excl=[('A', 1000, 1200)], outside=[('A', 35), ('A', 36), ('A', 37), ('A', 38)]),
    'h2r': mem('7UL3', 'RCSB PDB 7UL3 (human histamine H2 receptor with famotidine)', {'A': ['H2 receptor', 0xe0925a]}, {'lig': ('FO9', 'A')}, outside=[('A', 16), ('A', 17), ('A', 18), ('A', 19)]),
    'sert': mem('5I6X', 'RCSB PDB 5I6X (human serotonin transporter with paroxetine)', {'A': ['Serotonin transporter', 0x4fb0c0]}, {'lig': ('8PR', 'A')}, outside=[('A', 210), ('A', 215), ('A', 220)], tris=150000),
    'glut4': mem('7WSM', 'RCSB PDB 7WSM (human GLUT4 with cytochalasin B)', {'A': ['GLUT4', 0x5fd08a]}, {'lig': ('5RH', 'A')}, outside=[('A', 50), ('A', 55), ('A', 60)], tris=150000),
    'cftr': mem('6O2P', 'RCSB PDB 6O2P (human CFTR with ivacaftor and ATP)', {'A': ['CFTR', 0x4f9be0]}, {'lig': ('VX7', 'A'), 'atp': ('ATP', 'A', 1503), 'atp2': ('ATP', 'A', 1504)}, inside=[('A', 450), ('A', 500), ('A', 1300)], tris=200000,
                domains=[('Membrane domain 1', 'A', 1, 390, 0x4f9be0), ('ATP-binding domain 1', 'A', 391, 650, 0xe88a5a), ('Membrane domain 2', 'A', 845, 1172, 0x47b3a2), ('ATP-binding domain 2', 'A', 1173, 1451, 0xd8a45a)], keyres={'Phe508': ('A', 508)}),
    'ht3': mem('6W1M', 'RCSB PDB 6W1M (mouse 5-HT3A receptor with ondansetron)', {'A': ['5-HT3 subunit', 0x4f9be0], 'B': ['5-HT3 subunit ', 0x47b3a2], 'C': ['5-HT3 subunit  ', 0x8a7be0], 'D': ['5-HT3 subunit   ', 0xd8a45a], 'E': ['5-HT3 subunit    ', 0xd07ab8]},
               {'lig': ('S87', 'A'), 'lig2': ('S87', 'C')}, axis='sym', outside=[('A', 100), ('B', 100), ('C', 100)], tris=200000),
    'vkor': mem('6WV3', 'RCSB PDB 6WV3 (human vitamin K epoxide reductase with warfarin)', {'A': ['VKOR', 0x5fd08a]}, {'lig': ('SWF', 'A')}, excl=[('A', 1, 144), ('A', 298, 400)], seqoff={'A': -142}, outside=[('A', 45), ('A', 50), ('A', 55)],
                keyres={'Cys132': ('A', 132), 'Cys135': ('A', 135)}),
    'myosin': sol('5N69', 'RCSB PDB 5N69 (cardiac myosin motor domain with omecamtiv mecarbil)', {'A': ['Cardiac myosin head', 0xd0606a], 'G': ['Light chain', 0xd8c45a]}, {'lig': ('2OW', 'A'), 'adp': ('ADP', 'A')}, tris=170000),
    'pde5': sol('1UDT', 'RCSB PDB 1UDT (human phosphodiesterase 5 with sildenafil)', {'A': ['PDE5 (catalytic domain)', 0x5b9be8]}, {'lig': ('VIA', 'A')}, ions={'zn': ('ZN', 'A')}),
    'at3': sol('1E03', 'RCSB PDB 1E03 (human antithrombin with the heparin pentasaccharide)', {'I': ['Antithrombin', 0x8a7be0]}, {'lig': ('*', 'E')}, domains=[('Reactive loop (the bait)', 'I', 378, 396, 0xffd166)]),
    'gp2b3a': sol('2VDM', 'RCSB PDB 2VDM (integrin αIIbβ3 headpiece with tirofiban)', {'A': ['αIIb', 0x4f9be0], 'B': ['β3', 0xe0705a]}, {'lig': ('AGG', 'B')}, tris=170000),
    'renin': sol('2V0Z', 'RCSB PDB 2V0Z (human renin with aliskiren)', {'C': ['Renin', 0xe0925a]}, {'lig': ('C41', 'C')}, keyres={'Asp32': ('C', 32), 'Asp215': ('C', 215)}),
    'mr': sol('3VHU', 'RCSB PDB 3VHU (human mineralocorticoid receptor ligand-binding domain with spironolactone)', {'A': ['Mineralocorticoid receptor', 0x47b3a2]}, {'lig': ('SNL', 'A')}, tris=100000),
    'ca2': sol('3HS4', 'RCSB PDB 3HS4 (human carbonic anhydrase II with acetazolamide)', {'A': ['Carbonic anhydrase II', 0x5fa8e8]}, {'lig': ('AZM', 'A', 701)}, ions={'zn': ('ZN', 'A')}, keyres={'His94': ('A', 94), 'His96': ('A', 96), 'His119': ('A', 119)}),
    'gr': sol('1M2Z', 'RCSB PDB 1M2Z (human glucocorticoid receptor ligand-binding domain with dexamethasone)', {'A': ['Glucocorticoid receptor', 0xd8a45a], 'B': ['Coactivator peptide', 0x8a7be0]}, {'lig': ('DEX', 'A')}, tris=100000),
    'dpp4': sol('1X70', 'RCSB PDB 1X70 (human DPP-4 with sitagliptin)', {'A': ['DPP-4', 0x4fb0c0]}, {'lig': ('715', 'A')}, tris=160000, keyres={'Ser630': ('A', 630)}),
    'pparg': sol('2PRG', 'RCSB PDB 2PRG (human PPARγ ligand-binding domain with rosiglitazone)', {'A': ['PPARγ', 0x5fd08a]}, {'lig': ('BRL', 'A')}, tris=100000),
    'pr': sol('1A28', 'RCSB PDB 1A28 (human progesterone receptor ligand-binding domain with progesterone)', {'A': ['Progesterone receptor', 0xd07ab8]}, {'lig': ('STR', 'A')}, tris=100000),
    'ar': sol('2AM9', 'RCSB PDB 2AM9 (human androgen receptor ligand-binding domain with testosterone)', {'A': ['Androgen receptor', 0x5b9be8]}, {'lig': ('TES', 'A')}, tris=100000),
    'arom': sol('3EQM', 'RCSB PDB 3EQM (human aromatase with androstenedione)', {'A': ['Aromatase', 0xc0705a]}, {'lig': ('ASD', 'A'), 'heme': ('HEM', 'A')}, tris=140000),
    'fpps': sol('2F8C', 'RCSB PDB 2F8C (human farnesyl pyrophosphate synthase with zoledronate)', {'F': ['FPP synthase', 0x4f9be0]}, {'lig': ('ZOL', 'F')}, ions={'mg': ('MG', 'F')}),
    'xo': sol('1N5X', 'RCSB PDB 1N5X (bovine xanthine oxidoreductase with febuxostat)', {'A': ['Xanthine oxidase', 0x8fd06a]}, {'lig': ('TEI', 'A'), 'fad': ('FAD', 'A')}, tris=200000),
    'vdr': sol('1DB1', 'RCSB PDB 1DB1 (human vitamin D receptor ligand-binding domain with calcitriol)', {'A': ['Vitamin D receptor', 0xe0b04a]}, {'lig': ('VDX', 'A')}, tris=100000),
})

# ---------------------------------------------------------------------------------------------- batch 4 (2026-12-21)
# 3TCX is 3TCT with its crystal 2-fold applied (BIOMT 2) to make the transthyretin tetramer: chains C and D are copies of A and B.
SPECS.update({
    'kpc': sol('4ZBE', 'RCSB PDB 4ZBE (KPC-2 carbapenemase with avibactam)', {'A': ['KPC-2 β-lactamase', 0x5fa8e8]}, {'lig': ('NXL', 'A')}, tris=100000,
               keyres={'Ser70': ('A', 70), 'Lys73': ('A', 73), 'Ser130': ('A', 130), 'Glu166': ('A', 166), 'Thr237': ('A', 237)}),
    'pbp2a': sol('3ZG0', 'RCSB PDB 3ZG0 (MRSA PBP2a acylated by ceftaroline, with a second ceftaroline and muramic acid at the allosteric site)', {'A': ['PBP2a', 0x8a7be0]},
                 {'lig': ('AI8', 'A'), 'allo': ('1W8', 'A'), 'mur': ('MUR', 'A')}, tris=170000,
                 domains=[('Allosteric domain', 'A', 27, 326, 0xb59be0), ('Transpeptidase domain', 'A', 327, 668, 0x8a7be0)], keyres={'Ser403': ('A', 403), 'Lys406': ('A', 406), 'Tyr446': ('A', 446)}),
    'na': sol('2HU4', 'RCSB PDB 2HU4 (influenza A H5N1 N1 neuraminidase with oseltamivir carboxylate)', {'A': ['Neuraminidase', 0x47b3a2], 'B': ['Neuraminidase ', 0x5fc0a8], 'C': ['Neuraminidase  ', 0x3fa092], 'D': ['Neuraminidase   ', 0x6fd0b8]},
              {'lig': ('G39', 'A'), 'lig2': ('G39', 'B')}, tris=200000,
              keyres={'Arg118': ('A', 118), 'Arg292': ('A', 292), 'Arg371': ('A', 371), 'Glu276': ('A', 276), 'His274': ('A', 274), 'Tyr406': ('A', 406)}),
    'katp': mem('6BAA', 'RCSB PDB 6BAA (pancreatic beta-cell KATP channel, Kir6.2 + SUR1, with ATP and glibenclamide)',
                {'A': ['Kir6.2 (the pore)', 0x47b3a2], 'B': ['Kir6.2 ', 0x47b3a2], 'C': ['Kir6.2  ', 0x47b3a2], 'D': ['Kir6.2   ', 0x47b3a2],
                 'E': ['SUR1 (the sensor)', 0x8a7be0], 'F': ['SUR1 ', 0x8a7be0], 'G': ['SUR1  ', 0x8a7be0], 'H': ['SUR1   ', 0x8a7be0]},
                {'lig': ('GBM', 'E'), 'lig2': ('GBM', 'F'), 'atp': ('ATP', 'A'), 'atp2': ('ATP', 'B')}, axis='sym', tris=240000, inside=[('A', 300), ('B', 300), ('C', 300), ('D', 300)]),
    'ttr': sol('3TCX', 'RCSB PDB 3TCT (human transthyretin tetramer with tafamidis; tetramer built from the crystal symmetry)',
               {'A': ['Transthyretin', 0xe0925a], 'B': ['Transthyretin ', 0xd8a45a], 'C': ['Transthyretin  ', 0xe0b07a], 'D': ['Transthyretin   ', 0xc8945a]},
               {'lig': ('3MI', 'A'), 'lig2': ('3MI', 'B')}, tris=120000, keyres={'Lys15': ('A', 15), 'Ser117': ('A', 117), 'Val30': ('A', 30)}),
})

# ---------------------------------------------------------------------------------------------- batch 4: action potential + common medicines
# 5VA1T = 5VA1 expanded to its tetramer with tools/mol3d/biomt.py
SPECS.update({
    'ap': {'source': 'RCSB PDB 6UZ0 (Nav1.5), 6JPA (Cav1.1 pore subunit), 5VA1 (hERG)', 'parts': [
        {'pdb': '6UZ0', 'name': 'Nav', 'chains': {'A': ['Sodium channel (Nav1.5)', 0xe0a040]}, 'ligands': {'navp': ('K4D', 'A')}, 'tris': 110000, 'shift': [-125, 0, 0]},
        {'pdb': '6JPA', 'name': 'Cav', 'chains': {'A': ['Calcium channel (L-type)', 0x4f9be0]}, 'inside': [('A', 360), ('A', 365), ('A', 370)], 'ligands': {'cavp': ('4YH', 'A', 1915)}, 'tris': 110000},
        {'pdb': '5VA1T', 'name': 'hERG', 'axis': 'sym', 'chains': {'A': ['Potassium channel (hERG)', 0x9a7be0], 'B': ['Potassium channel (hERG) ', 0x8a6bd0], 'C': ['Potassium channel (hERG)  ', 0x9a7be0], 'D': ['Potassium channel (hERG)   ', 0x8a6bd0]},
         'inside': [('A', 800), ('B', 800), ('C', 800)], 'tris': 130000, 'shift': [140, 0, 0]}]},
    'tr': sol('1XZX', 'RCSB PDB 1XZX (human thyroid hormone receptor β with thyroid hormone)', {'X': ['Thyroid hormone receptor', 0x5fa8e8]}, {'lig': ('T3', 'X')}, tris=100000),
    'h1r': mem('3RZE', 'RCSB PDB 3RZE (human histamine H1 receptor with doxepin)', {'A': ['H1 receptor', 0xd8a45a]}, {'lig': ('5EH', 'A')}, excl=[('A', 1000, 1170)], outside=[('A', 28), ('A', 29), ('A', 30), ('A', 31)]),
    'cyslt1': mem('6RZ5', 'RCSB PDB 6RZ5 (human cysteinyl leukotriene receptor 1 with zafirlukast)', {'A': ['CysLT1 receptor', 0x4fb0c0]}, {'lig': ('ZLK', 'A', 2001)}, excl=[('A', 1000, 1200)], outside=[('A', 14), ('A', 15), ('A', 16), ('A', 17)]),
    'a2d': mem('8FD7', 'RCSB PDB 8FD7 (human Cav1.2 calcium channel with its α2δ-1 subunit and gabapentin)', {'K': ['Calcium channel pore (α1)', 0x4f9be0], 'D': ['α2δ-1 subunit', 0x8fd06a], 'C': ['β subunit', 0xe88a5a]}, {'lig': ('GBN', 'D')}, chains_frame=['K'], inside=[('C', 200), ('C', 250), ('C', 300)], tris=210000),
    'dhfr': sol('1U72', 'RCSB PDB 1U72 (human dihydrofolate reductase with methotrexate and NADPH)', {'A': ['Dihydrofolate reductase', 0x5fd08a]}, {'lig': ('MTX', 'A'), 'nadph': ('NDP', 'A')}, tris=90000),
    'txa': sol('1CEB', 'RCSB PDB 1CEB (human plasminogen kringle 1 with tranexamic acid)', {'A': ['Plasminogen kringle 1', 0xe0705a]}, {'lig': ('AMH', 'A')}, tris=60000),
    'nep': sol('5JMY', 'RCSB PDB 5JMY (human neprilysin with sacubitrilat)', {'A': ['Neprilysin', 0x8a7be0]}, {'lig': ('6LD', 'A')}, tris=160000),
    'tubulin': sol('4O2B', 'RCSB PDB 4O2B (tubulin with colchicine)', {'A': ['α-tubulin', 0x4f9be0], 'B': ['β-tubulin', 0x47b3a2]}, {'lig': ('LOC', 'B')}, tris=150000),
    'cn': sol('1TCO', 'RCSB PDB 1TCO (calcineurin with FKBP12 and tacrolimus)', {'A': ['Calcineurin A (the enzyme)', 0x4f9be0], 'B': ['Calcineurin B', 0x8fd06a], 'C': ['FKBP12', 0xe0925a]}, {'lig': ('FK5', 'C')}, tris=150000),
    'cyp3a4': sol('2V0M', 'RCSB PDB 2V0M (human cytochrome P450 3A4 with ketoconazole)', {'A': ['CYP3A4', 0xc0705a]}, {'lig': ('KLN', 'A', 1500), 'heme': ('HEM', 'A')}, tris=140000),
})
