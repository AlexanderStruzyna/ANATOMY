// Centre lines of the small named vessels, nerves and ligaments, and lymph node positions (cm, y up, +z anterior,
// subject's left = +x). Built as tubes in the browser. kind: a artery, v vein, n nerve, lig ligament, duct.
// sex: F, M or B (both). Female points use the same forward nudge (DZ) as the procedural female organs.
const DZ = 0.5;
const F = (x, y, z) => [x, y, z + DZ];
const LR = (fn) => [fn(1, 'L', 'Left'), fn(-1, 'R', 'Right')];
export const LINES = [
  // ---------- female vessels ----------
  ...LR((s, k, S) => ({k:'uta_' + k, n:`${S} uterine artery`, kind:'a', sex:'F', r:0.13, info:'uta',
    pts:[F(s * 3.3, 87.2, 6.6), F(s * 3.4, 84.4, 7.2), F(s * 3.0, 82.4, 7.8), F(s * 2.1, 81.7, 8.2), F(s * 1.45, 82.0, 8.6), F(s * 1.75, 82.9, 9.2), F(s * 1.95, 83.7, 9.4), F(s * 2.15, 84.4, 10.1), F(s * 2.15, 85.1, 10.6), F(s * 2.3, 85.6, 10.6), F(s * 3.3, 85.9, 9.3), F(s * 4.1, 86.0, 7.9)]})),
  ...LR((s, k, S) => ({k:'vga_' + k, n:`${S} vaginal artery`, kind:'a', sex:'F', r:0.08, info:'vga',
    pts:[F(s * 3.0, 82.4, 7.8), F(s * 2.0, 80.6, 7.4), F(s * 1.5, 78.4, 7.9), F(s * 1.2, 76.2, 9.3)]})),
  ...LR((s, k, S) => ({k:'ova_' + k, n:`${S} ovarian artery`, kind:'a', sex:'F', r:0.08, info:'ova',
    pts:[[s * 0.7, 104.5, 10.0], [s * 2.6, 101.0, 9.6], [s * 3.8, 96.5, 8.8], [s * 5.0, 92.5, 7.8], F(s * 5.6, 89.6, 6.9), F(s * 5.3, 87.8, 6.6), F(s * 4.8, 86.7, 6.8)]})),
  {k:'ovv_L', n:'Left ovarian vein (to the left renal vein)', kind:'v', sex:'F', r:0.12, info:'ovv',
    pts:[F(5.0, 86.8, 6.4), F(5.5, 88.2, 6.3), F(5.9, 90.0, 6.6), [5.3, 93, 7.6], [4.2, 97, 8.6], [3.4, 101.5, 9.0], [2.8, 105.6, 8.9], [2.0, 106.3, 9.4]]},
  {k:'ovv_R', n:'Right ovarian vein (to the IVC)', kind:'v', sex:'F', r:0.12, info:'ovv',
    pts:[F(-5.0, 86.8, 6.4), F(-5.5, 88.2, 6.3), F(-5.9, 90.0, 6.6), [-5.3, 93, 7.6], [-4.0, 97, 9.0], [-2.6, 101, 10.2], [-1.7, 103.6, 11.0]]},
  // ---------- male vessels (the cord part follows the spermatic cord, added in core.js) ----------
  ...LR((s, k, S) => ({k:'tsa_' + k, n:`${S} testicular artery`, kind:'a', sex:'M', r:0.08, info:'tsa', cord:k,
    pts:[[s * 0.7, 104.5, 10.0], [s * 2.6, 101.0, 9.8], [s * 4.0, 96.0, 9.8], [s * 5.0, 91.0, 11.0], [s * 5.7, 87.6, 12.6], [s * 5.9, 85.6, 13.8]]})),
  {k:'tsv_L', n:'Left testicular vein (to the left renal vein)', kind:'v', sex:'M', r:0.12, info:'tsv', cord:'L',
    pts:[[2.0, 106.3, 9.4], [2.8, 105.6, 8.9], [3.6, 101.0, 9.3], [4.4, 96.0, 9.6], [5.3, 91.0, 10.8], [5.9, 87.6, 12.5], [6.1, 85.7, 13.7]]},
  {k:'tsv_R', n:'Right testicular vein (to the IVC)', kind:'v', sex:'M', r:0.12, info:'tsv', cord:'R',
    pts:[[-1.7, 103.6, 11.0], [-2.8, 101.0, 10.2], [-4.2, 96.0, 9.8], [-5.3, 91.0, 10.8], [-5.9, 87.6, 12.5], [-6.1, 85.7, 13.7]]},
  {k:'ddv', n:'Deep dorsal vein of the penis', kind:'v', sex:'M', r:0.12, info:'ddv', pts:[[0, 77.6, 9.8], [0, 77.9, 12.6], [0, 77.6, 14.6], [0, 76.0, 16.6], [0, 74.6, 18.0]]},
  ...LR((s, k, S) => ({k:'dpa_' + k, n:`${S} dorsal artery of the penis`, kind:'a', sex:'M', r:0.06, info:'dpa', pts:[[s * 0.6, 77.4, 10.4], [s * 0.45, 77.7, 12.6], [s * 0.42, 77.4, 14.6], [s * 0.4, 75.9, 16.6], [s * 0.35, 74.5, 18.0]]})),
  ...LR((s, k, S) => ({k:'dpca_' + k, n:`${S} deep artery of the penis (cavernosal)`, kind:'a', sex:'M', r:0.05, info:'dpca', pts:[[s * 1.4, 75.5, 9.8], [s * 0.75, 76.3, 12.2], [s * 0.6, 76.3, 14.6], [s * 0.6, 74.6, 16.8], [s * 0.5, 73.4, 17.8]]})),
  ...LR((s, k, S) => ({k:'ejd_' + k, n:`${S} ejaculatory duct`, kind:'duct', sex:'M', r:0.07, info:'ejd', pts:[[s * 0.9, 79.6, 6.9], [s * 0.5, 79.1, 7.6], [s * 0.15, 78.4, 8.3], [0, 78.0, 8.6]]})),
  // ---------- both ----------
  ...LR((s, k, S) => ({k:'ipa_' + k, n:`${S} internal pudendal artery`, kind:'a', sex:'B', r:0.1, info:'ipa',
    pts:[[s * 2.8, 87.5, 5.0], [s * 4.4, 85.0, 3.2], [s * 5.0, 83.0, 2.6], [s * 4.5, 81.0, 3.4], [s * 4.3, 79.0, 4.6], [s * 4.1, 77.2, 6.0], [s * 3.4, 75.9, 8.2], [s * 2.2, 75.4, 10.5], [s * 1.0, 75.6, 12.2]]})),
  ...LR((s, k, S) => ({k:'pud_' + k, n:`${S} pudendal nerve (S2–S4)`, kind:'n', sex:'B', r:0.1, info:'pud',
    pts:[[s * 2.2, 88.5, 3.0], [s * 3.8, 85.6, 2.4], [s * 4.8, 83.0, 2.2], [s * 4.3, 81.0, 3.0], [s * 4.0, 79.0, 4.2], [s * 3.9, 77.2, 5.6], [s * 3.2, 75.8, 7.8], [s * 2.0, 75.2, 10.0], [s * 0.9, 75.4, 12.0]]})),
  ...LR((s, k, S) => ({k:'iea_' + k, n:`${S} inferior epigastric artery`, kind:'a', sex:'B', r:0.1, info:'iea',
    pts:[[s * 6.3, 85.0, 14.4], [s * 5.5, 86.8, 15.0], [s * 4.8, 89.5, 15.8], [s * 4.3, 93.0, 16.8], [s * 4.0, 97.0, 17.6]]})),
  ...LR((s, k, S) => ({k:'gfn_' + k, n:`${S} genitofemoral nerve (genital branch)`, kind:'n', sex:'B', r:0.06, info:'gfn',
    pts:[[s * 3.0, 100.0, 8.0], [s * 4.0, 95.5, 9.2], [s * 5.0, 90.5, 11.0], [s * 5.7, 87.4, 12.8], [s * 5.9, 85.6, 13.9]]})),
  ...LR((s, k, S) => ({k:'iin_' + k, n:`${S} ilioinguinal nerve`, kind:'n', sex:'B', r:0.06, info:'iin',
    pts:[[s * 9.5, 93.5, 13.6], [s * 8.0, 89.4, 15.4], [s * 5.6, 84.9, 15.6], [s * 3.8, 82.0, 15.8], [s * 2.6, 80.0, 16.2]]})),
  ...LR((s, k, S) => ({k:'psn_' + k, n:`${S} pelvic splanchnic nerves and inferior hypogastric plexus`, kind:'n', sex:'B', r:0.07, info:'psn',
    pts:[[s * 2.4, 87.0, 2.0], [s * 2.8, 85.0, 3.6], [s * 2.7, 83.0, 5.4], [s * 2.2, 81.5, 6.8]]})),
  {k:'shp', n:'Superior hypogastric plexus and hypogastric nerves', kind:'n', sex:'B', r:0.07, info:'shp',
    pts:[[0, 95.5, 10.4], [0, 93.2, 9.4], [0.6, 91.0, 8.0], [2.0, 88.5, 6.3], [2.6, 85.0, 4.0]]},
  {k:'shp2', n:'Superior hypogastric plexus and hypogastric nerves', kind:'n', sex:'B', r:0.07, info:'shp',
    pts:[[0.6, 91.0, 8.0], [-1.0, 89.5, 7.0], [-2.3, 88.0, 5.6], [-2.6, 85.0, 4.0]]},
  // ---------- ligaments (female) ----------
  ...LR((s, k, S) => ({k:'round_' + k, n:`${S} round ligament of the uterus`, kind:'lig', sex:'F', r:0.17, info:'round',
    pts:[F(s * 2.1, 85.0, 11.4), F(s * 3.4, 85.0, 13.0), F(s * 5.0, 85.4, 14.2), [s * 5.6, 85.6, 15.0], [s * 4.2, 83.2, 15.4], [s * 2.7, 81.0, 15.7], [s * 2.1, 78.6, 15.6]]})),
  ...LR((s, k, S) => ({k:'ovlig_' + k, n:`${S} ovarian ligament (utero-ovarian)`, kind:'lig', sex:'F', r:0.22, info:'ovlig',
    pts:[F(s * 3.6, 84.6, 7.4), F(s * 2.8, 84.6, 8.6), F(s * 2.0, 84.9, 9.7)]})),
  ...LR((s, k, S) => ({k:'ipl_' + k, n:`${S} suspensory (infundibulopelvic) ligament`, kind:'lig', sex:'F', r:0.28, info:'ipl',
    pts:[F(s * 4.9, 86.7, 6.6), F(s * 5.5, 88.2, 6.3), F(s * 5.8, 89.8, 6.6)]})),
  ...LR((s, k, S) => ({k:'usl_' + k, n:`${S} uterosacral ligament`, kind:'lig', sex:'F', r:0.28, info:'usl',
    pts:[F(s * 0.9, 81.0, 6.6), F(s * 2.2, 82.0, 5.4), F(s * 2.7, 83.6, 3.8), [s * 2.4, 85.5, 2.6]]})),
  ...LR((s, k, S) => ({k:'card_' + k, n:`${S} cardinal (transverse cervical) ligament`, kind:'lig', sex:'F', r:0.42, info:'card', flat:1,
    pts:[F(s * 1.2, 80.8, 7.4), F(s * 2.8, 80.9, 7.3), F(s * 4.6, 81.4, 6.9)]})),
];
// lymph node groups: [key, name, sex, points]
export const NODES = [
  ['ln_si', 'Superficial inguinal nodes', 'B', [[4.0, 79.6, 16.4], [5.6, 80.4, 16.2], [7.2, 81.4, 15.8], [-4.0, 79.6, 16.4], [-5.6, 80.4, 16.2], [-7.2, 81.4, 15.8], [5.2, 78.2, 16.0], [-5.2, 78.2, 16.0]]],
  ['ln_ei', 'External iliac nodes', 'B', [[4.6, 87.6, 12.0], [5.2, 85.6, 13.4], [-4.6, 87.6, 12.0], [-5.2, 85.6, 13.4]]],
  ['ln_ob', 'Obturator nodes', 'B', [[5.0, 83.4, 9.6], [-5.0, 83.4, 9.6]]],
  ['ln_ii', 'Internal iliac nodes', 'B', [[3.6, 86.6, 5.4], [3.2, 84.6, 4.6], [-3.6, 86.6, 5.4], [-3.2, 84.6, 4.6]]],
  ['ln_ci', 'Common iliac nodes', 'B', [[2.4, 93.6, 10.6], [-2.6, 93.6, 10.6]]],
  ['ln_pa', 'Para-aortic (lumbar) nodes', 'B', [[1.8, 99.5, 10.6], [2.0, 102.5, 10.4], [1.9, 105.5, 10.0], [-1.8, 100.5, 11.2], [-1.9, 104.0, 11.0]]],
  ['ln_ax', 'Axillary nodes', 'F', [[14.8, 124.5, 13.0], [15.6, 127.0, 11.8], [14.0, 129.5, 12.6], [-14.8, 124.5, 13.0], [-15.6, 127.0, 11.8], [-14.0, 129.5, 12.6]]],
];
