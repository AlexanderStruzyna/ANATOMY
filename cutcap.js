// cutcap.js: solid, tissue-like cut faces for the slice tools of the 3D simulators that only clipped their models
// (the organs used to look hollow when sliced). Works with a renderer-wide clipping plane or one set on the materials.
// How: while a slice is on, every solid part also draws its inside (back) faces with a shader that paints the picture
// of the cut plane there (a closed part gets a true face on the plane itself through the stencil buffer, section 4).
// Every face knows its distance to its own outline (section 3): a small picture per part, made from the triangles the
// plane crosses, so the painting follows the anatomy: bone has a cortex ring round a honeycomb of spongy bone, and the
// shaft of a long bone a cavity of yellow marrow; muscle shows fine bundles in a pale sheath; a bowel loop has a layered
// wall with folds of the lining round the lumen; a vessel a wall round blood; nerves their fascicles; a gyrus its ribbon
// of gray matter; the spinal cord its butterfly. Follows the Realistic / Simple switch (AnimLook). Needs window.__X3D.
//   window.__CUTCAP = {kind(mesh) -> [kind, mainHex, secondHex] | null | false,   optional per-sim override (false = no cap)
//                      empty: 1 no organs in the trunk, 2 no brain in the skull, 3 neither (that space is hatched gray instead of fat),
//                      skip(mesh) -> true: this part has a cut face of its own just now, so none is painted on the plane}
// Load as a classic script after the sim's module: <script src="../cutcap.js?v=N" defer></script>
(function () {
  if (window.CutCap) return;
  var X, T, U, MATS = {}, CAPS = [], SOL = [], PASS = [], sten = false, plane = null, on = true, ccPl, ccReal, ccSz, uOn = {value: 0};
  var KINDS = {organ: 0, bone: 1, muscle: 2, fat: 3, hollow: 4, lob: 5, lung: 6, cart: 7, nerve: 8, brain: 9, cord: 10, myo: 11, kidney: 12};
  var MU = ['muscle', 0x9c3f38, 0xd8b9a0], AR = ['hollow', 0xe0b0a0, 0x8a0f14], VE = ['hollow', 0x8a90c0, 0x3a1038], CA = ['cart', 0xcfd8dc, 0xaab8c0], FI = ['cart', 0xe9e4dc, 0xd3cbbe],
    BR = ['brain', 0xd9a0a4, 0xe8c4c0], NV = ['nerve', 0xf0d890, 0xc8a860], GU = ['hollow', 0xd9938c, 0x5a2326], BL = ['hollow', 0xd8b0a0, 0xd4c58a], DU = ['hollow', 0xf2d27a, 0x8a6a20], KI = ['kidney', 0x9a4a38, 0x6a2220], KO = ['organ', 0x8a3a2c, 0xc98a6a], AD = ['organ', 0xd8a24a, 0x7a4a2a];
  var BY_C = {lung: ['lung', 0xd99a96, 0x6e2a2c], bone: ['bone', 0xe9dcc0, 0x8f3f34], tooth: ['bone', 0xf2ecdc, 0xd88a80], cart: CA, cartilage: CA, cart2: CA, cart_l: CA, connective: FI, lig: FI, fascia: FI, tunalb: FI, tunica: FI, fibro: FI,
    skin: ['fat', 0xe8c77a, 0xd9a58c], scrotum: ['fat', 0xe8c77a, 0xc9927a], fat: ['fat', 0xe8c77a, 0xd9c08a],
    wall: MU, floor: MU, muscle: MU, diaph: MU, icm: MU, abd: MU, acc: MU, mouthm: ['muscle', 0xa3483f, 0xd8b9a0], heart: ['muscle', 0x8a2f2a, 0x4a0f12], uterus: ['myo', 0xc47a7e, 0x7a2a34],
    gut: GU, bowel: GU, gb: ['hollow', 0x7d9a45, 0x33501a], blad: BL, bladder: BL, uro: BL, art: AR, aorta: AR, pa: AR, vein: VE, cava: VE, pv: VE, portal: ['hollow', 0xa98ab8, 0x3a1038],
    pduct: DU, duct: DU, ureter: ['hollow', 0xe0c0a8, 0x7a6a40], urethra: ['hollow', 0xe0b0a8, 0x6a4a40], vas: ['hollow', 0xe8d8c8, 0x8a7a70], tube: ['hollow', 0xe8b8b0, 0x8a4a48], sv: ['hollow', 0xd8c0b0, 0x8a7a60],
    vagina: ['hollow', 0xd89a98, 0x6a3a3c], cyst: ['hollow', 0xe8dcc8, 0xc8d0b8], vent: ['hollow', 0xd8e4ea, 0xa0b4c0],
    liver: ['organ', 0x7c2f24, 0x4a1a16], spleen: ['organ', 0x5a2238, 0x3a1424], kid: KI, kidney: KI, adr: AD, adrenal: AD,
    panc: ['lob', 0xe0b98c, 0xb98a5a], prostate: ['lob', 0xd8b0a0, 0xb08878], breast: ['lob', 0xe8c88a, 0xd8a0a0], gland2: ['lob', 0xe8c88a, 0xd8a0a0], gland: ['lob', 0xe0b8a0, 0xb89078],
    testis: ['organ', 0xd8b89a, 0xb08a70], epid: ['organ', 0xd8b8a0, 0xa88a70], rete: ['organ', 0xd8b8a0, 0xa88a70], ovary: ['organ', 0xe8c8b8, 0xb88a80], endo: ['organ', 0xc8606a, 0x8a3040], cervix: ['organ', 0xe0b8b8, 0xb89090],
    erectile: ['organ', 0x7a2a3a, 0x4a1020], spong: ['organ', 0x8a3a4a, 0x4a1020], glans: ['organ', 0xb86a70, 0x7a3a40], vulva: ['organ', 0xd8a0a0, 0xa87070], vulva2: ['organ', 0xd8a0a0, 0xa87070], areola: ['organ', 0xc89090, 0xa07070],
    male: ['organ', 0xc8a090, 0x8a6a5a], repro: ['organ', 0xd8a8a8, 0xa07a7a], eye: ['organ', 0xf0ece0, 0xc8c0b0],
    brain: BR, gyr: BR, wm: ['organ', 0xe8c4c0, 0xd9a0a4], cbl: ['lob', 0xd49a9c, 0xb87a80], bs: ['organ', 0xe0b8b0, 0xc8989a], deep: ['organ', 0xc89094, 0xb07a80], cord: ['cord', 0xe8cfc4, 0xb8908c], nerve: NV, cn2: NV, organ: ['organ', 0xb5655c, 0x7a3a34]};
  // 1. The painting. uv: the point of the cut plane behind this pixel (cm); d: its distance to the outline of the part's face (cm);
  // ccPart: x = the half width of the face (its deepest point), y = a thickness (cortex, wall, sheath), z = a mode, w = the part's own number;
  // ccAux: the middle of the face and, for a long bone, its length direction in the plane (so the cortex thins and the marrow reddens towards the ends).
  var FN = [
        'float ccH(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }',
        'float ccN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(ccH(i), ccH(i + vec2(1.0, 0.0)), f.x), mix(ccH(i + vec2(0.0, 1.0)), ccH(i + 1.0), f.x), f.y); }',
        'float ccF(vec2 p){ return 0.5 * ccN(p) + 0.3 * ccN(p * 2.3 + 7.0) + 0.2 * ccN(p * 5.1 + 3.0); }',
        'float ccC(vec2 p){ vec2 i = floor(p), f = fract(p); float d = 1.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 o = vec2(ccH(i + g), ccH(i + g + 17.3)); d = min(d, length(g + o - f)); } return d; }',
        'vec3 ccW2(vec2 p){ vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0; vec2 id = vec2(0.0); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(float(x), float(y)); vec2 o = vec2(ccH(i + g), ccH(i + g + 17.3)); vec2 r = g + o - f; float d = dot(r, r); if (d < d1) { d2 = d1; d1 = d; id = i + g; } else if (d < d2) d2 = d; } return vec3(sqrt(d1), sqrt(d2), ccH(id + 3.1)); }',   // nearest and second nearest cell point, and the cell's own number
        'vec3 ccS(vec3 c){ return pow(c, vec3(2.2)); }'].join('\n');   // a colour written as it is seen -> the linear value the shader works in
  var BODY = [
        '  vec3 rd = normalize(ccW - cameraPosition); float den = dot(ccPl.xyz, rd);',
        '  float t = -(dot(ccPl.xyz, cameraPosition) + ccPl.w) / (abs(den) < 1e-5 ? 1e-5 : den); vec3 h = t > 0.0 ? cameraPosition + rd * t : ccW;',
        '  float th = length(ccW - h) / ccU;                       // how much tissue lies behind this point of the face (cm)',
        '  vec3 n = ccPl.xyz; vec3 a = normalize(abs(n.y) < 0.9 ? cross(n, vec3(0.0, 1.0, 0.0)) : cross(n, vec3(1.0, 0.0, 0.0))); vec3 b = cross(n, a); vec2 uv = vec2(dot(h, a), dot(h, b)) / ccU;',
        '  float px = length(fwidth(h)) / ccU, tiny = smoothstep(0.03, 0.09, px);    // one screen pixel on the face (cm); 1 when the finest pattern is smaller than a pixel',
        '  float d = ccPart.x < 0.0 ? th * 0.5 : texture2D(ccDT, clamp((uv - ccDR.xy) * ccDR.zw, 0.0, 1.0)).r * 3.0;    // distance to the outline (cm); a guess from the depth until the field is made',
        '  float R = max(ccPart.x, 0.0), tk = ccPart.y, md = ccPart.z; vec2 sv = uv + fract(ccPart.w) * 37.0;',
        '  vec3 col = ccA; float gl = 0.2;',
        '  if (ccReal < 0.5) { float rim = 1.0 - smoothstep(0.0, 0.5, th); col = ccK > 3.5 && ccK < 4.5 ? mix(ccB, ccA, rim) : ccK > 0.5 && ccK < 1.5 ? mix(ccB * 1.2, ccA, rim) : ccA; }',
        '  else if (ccK < 0.5) {    // organ: fine lobular grain, cut vessels, a thin capsule',
        '    vec3 w = ccW2(sv * 5.0); col = ccA * (0.86 + 0.22 * ccF(sv * 2.4)) * (0.95 + 0.1 * w.z) * (1.0 - 0.12 * (1.0 - tiny) * (1.0 - smoothstep(0.03, 0.1, w.y - w.x)));',
        '    float vs = smoothstep(0.86, 0.9, ccN(sv * 5.0 + 11.0)); col = mix(col, ccB * 0.75, vs * 0.7);',
        '    float cp = 1.0 - smoothstep(tk, tk + 0.02 + px, d); col = mix(col, mix(ccA, ccS(vec3(0.95, 0.92, 0.9)), 0.65), cp * 0.8); gl = 0.3; }',
        '  else if (ccK < 1.5) {    // bone: ivory cortex, honeycomb of spongy bone with red marrow, the yellow marrow cavity of a shaft',
        '    bool shaft = md > 5.0; float fl = shaft ? abs(md - 10.0 + dot(uv - ccAux.xy, ccAux.zw)) : 2.0;    // 0 at the middle of a long bone, 1 at its ends',
        '    float cx = tk * (shaft ? 1.0 - 0.7 * smoothstep(0.5, 0.88, fl) : 1.0), yel = shaft ? 1.0 - smoothstep(0.5, 0.8, fl) : 0.0;',
        '    float edge = d + 0.08 * (ccN(sv * 7.0) - 0.5) * smoothstep(0.1, 0.3, cx), cort = 1.0 - smoothstep(cx - 0.02 - px, cx + 0.02 + px, edge);',
        '    vec3 cortex = ccS(vec3(0.93, 0.88, 0.78)) * (0.96 + 0.05 * ccN(sv * 36.0)) * (0.9 + 0.1 * smoothstep(0.0, 0.04, d)) * (1.0 - 0.04 * (1.0 - tiny) * (0.5 + 0.5 * sin(d * 150.0)));',
        '    vec2 wq = sv + 0.14 * (vec2(ccN(sv * 2.3), ccN(sv * 2.3 + 5.0)) - 0.5); vec3 w = ccW2(wq * 9.0), w3 = ccW2(wq * 4.2 + 5.0);    // spongy bone: a lacy, uneven net of thin struts, some missing',
        '    float strut = max((1.0 - smoothstep(0.025, 0.08 + px * 1.5, w.y - w.x)) * smoothstep(0.3, 0.5, ccN(sv * 7.0 + w.z * 3.0)), 0.8 * (1.0 - smoothstep(0.03, 0.08 + px * 1.5, w3.y - w3.x))); strut = mix(strut, 0.3, tiny);',
        '    float deep = smoothstep(cx, cx + 0.12 + 0.12 * R, d), y = yel * deep;',
        '    vec3 redm = ccB * (0.85 + 0.3 * ccN(sv * 4.0)), yelm = ccS(vec3(0.91, 0.77, 0.42)) * (0.9 + 0.12 * ccN(sv * 6.0) + 0.08 * w.z);',
        '    vec3 spongy = mix(mix(redm, yelm, y), ccS(vec3(0.90, 0.85, 0.73)), strut * (1.0 - 0.85 * y));',
        '    col = mix(spongy, cortex, cort); gl = mix(0.3, 0.08, cort); }',
        '  else if (ccK < 2.5) {    // muscle: deep red bundles a few mm wide (irregular, a little drawn out) in faint perimysium, a few septa with fat, a thin gray-white sheath',
        '    vec2 wp = sv + 0.16 * (vec2(ccN(sv * 1.9), ccN(sv * 1.9 + 7.0)) - 0.5); vec3 w1 = ccW2(vec2(wp.x * 2.6, wp.y * 3.6)), w2 = ccW2(wp * 0.7 + 11.0);',
        '    float peri = (1.0 - smoothstep(0.012, 0.045 + px * 1.5, w1.y - w1.x)) * (1.0 - 0.8 * tiny), sept = (1.0 - smoothstep(0.012, 0.04 + px * 1.5, w2.y - w2.x)) * (1.0 - 0.5 * tiny) * smoothstep(0.56, 0.7, ccN(sv * 0.5 + 3.0));',
        '    vec3 red = ccA * (0.62 + 0.18 * w1.z) * (0.92 + 0.16 * ccN(sv * 15.0)) * (0.9 + 0.2 * ccF(sv * 0.7)) * (0.96 + 0.08 * ccN(sv * 55.0) * (1.0 - tiny));',
        '    col = mix(red, mix(red, ccB, 0.4), peri * 0.7);',
        '    col = mix(col, mix(ccB, ccS(vec3(0.93, 0.84, 0.58)), smoothstep(0.55, 0.75, ccN(sv * 1.1 + 5.0))), sept * 0.45);',
        '    float epi = 1.0 - smoothstep(tk, tk + 0.015 + px, d); col = mix(col, ccS(vec3(0.9, 0.86, 0.84)), epi * 0.6); gl = 0.32; }',
        '  else if (ccK < 3.5) {    // skin and fat: lobules of fat in thin white septa under the dermis',
        '    vec3 w = ccW2(sv * 1.7); float sep = 1.0 - smoothstep(0.03, 0.1 + px * 2.5, w.y - w.x);',
        '    col = ccA * (0.9 + 0.2 * w.z) * (0.95 + 0.1 * ccN(sv * 9.0)); col = mix(col, ccS(vec3(0.96, 0.93, 0.87)), sep * 0.8);',
        '    float derm = 1.0 - smoothstep(tk, tk + 0.05, d); col = mix(col, ccB, derm); col = mix(col, ccB * 0.75, (1.0 - smoothstep(0.02, 0.05, d)) * 0.7); gl = 0.22;',
        '    if (md > 0.5 && R > 0.0) {   // the inside of the trunk (md 1, 3) and of the skull (md 2, 3) where the simulator draws no organs: a hatched gray, never fat (positions in cm of the shared body)',
        '      vec3 q = h / ccU; float y5 = (q.y - 125.0) / 20.0, lim = mix(mix(6.0, 12.5, smoothstep(84.0, 98.0, q.y)), 17.5, smoothstep(98.0, 108.0, q.y));   // how wide the trunk is inside; behind the front of the spine there is no organ in the midline',
        '      float zs = q.y > 93.0 ? min(4.8 + 4.6 * y5 * y5, 9.4) : mix(4.0, 9.4, smoothstep(82.0, 93.0, q.y)), mid = 1.0 - (1.0 - smoothstep(3.6, 4.6, abs(q.x))) * (1.0 - smoothstep(zs, zs + 0.8, q.z));',
        '      float tr = md < 1.5 || md > 2.5 ? smoothstep(78.0, 80.0, q.y) * (1.0 - smoothstep(139.0, 141.0, q.y)) * (1.0 - smoothstep(lim, lim + 1.0, abs(q.x))) * mid * smoothstep(2.3, 2.7, d) : 0.0;',
        '      float sk = md > 1.5 ? smoothstep(150.5, 152.0, q.y) * smoothstep(1.2, 1.5, d) : 0.0, vo = max(tr, sk), ha = smoothstep(0.35, 0.5, abs(fract((uv.x + uv.y) * 0.9) - 0.5)) * (1.0 - smoothstep(0.05, 0.25, px));',
        '      col = mix(col, ccS(vec3(0.33, 0.35, 0.40) * (1.0 + 0.16 * ha)), vo); gl = mix(gl, 0.05, vo); } }',
        '  else if (ccK < 4.5) {    // hollow: a wall of layers round the lumen; bowel (md 1) with folds of the lining and dark contents, a vessel (md 0) with blood',
        '    float wall = max(tk, 0.02), bow = md, fold = bow * (0.1 + 0.25 * ccN(sv * 6.0)) * smoothstep(0.25, 0.7, R);',
        '    float inW = 1.0 - smoothstep(wall - px, wall + px, d), q = clamp(d / wall, 0.0, 1.0);',
        '    vec3 pale = mix(ccA, ccS(vec3(0.96, 0.91, 0.87)), 0.55), musc = ccA * vec3(0.8, 0.66, 0.66), muc = ccA * vec3(1.02, 0.78, 0.78); vec3 wc;',
        '    if (bow > 0.05) { wc = mix(pale, musc, smoothstep(0.06, 0.16, q)); wc = mix(wc, pale, smoothstep(0.55, 0.62, q) * (1.0 - smoothstep(0.68, 0.74, q))); wc = mix(wc, muc, smoothstep(0.72, 0.8, q)); }',
        '    else { wc = mix(pale, ccA * vec3(0.9, 0.8, 0.8), smoothstep(0.3, 0.5, q)); wc = mix(wc, ccA * 1.05, smoothstep(0.88, 0.96, q)); }',
        '    wc *= 0.93 + 0.14 * ccN(sv * 22.0);',
        '    float fm = (1.0 - smoothstep(wall + fold - px, wall + fold + px, d)) * (1.0 - inW);',
        '    vec3 lum = bow > 0.05 ? ccB * (0.8 + 0.4 * ccF(sv * 1.8)) : ccB * (0.55 + 0.3 * ccN(sv * 9.0));   // blood: dark',
        '    col = mix(mix(lum, muc * 0.95, fm), wc, inW); gl = mix(0.35, 0.3, inW); }',
        '  else if (ccK < 5.5) {    // lobulated gland: lobules in pale septa',
        '    vec3 w = ccW2(sv * 2.6), w2 = ccW2(sv * 9.0); float sep = 1.0 - smoothstep(0.03, 0.1 + px * 2.5, w.y - w.x);',
        '    col = ccA * (0.9 + 0.18 * w.z) * (1.0 - 0.08 * (1.0 - tiny) * (1.0 - smoothstep(0.1, 0.3, w2.y - w2.x)));',
        '    col = mix(col, mix(ccB, ccS(vec3(0.95, 0.9, 0.78)), 0.5), sep * 0.75);',
        '    float cp = 1.0 - smoothstep(tk, tk + 0.02 + px, d); col = mix(col, ccS(vec3(0.94, 0.9, 0.86)), cp * 0.7); gl = 0.25; }',
        '  else if (ccK < 6.5) {    // lung: a fine sponge with cut airways and vessels, the pleura at the edge',
        '    float c = ccC(sv * 5.5), g = ccC(sv * 1.15 + 3.7);',
        '    col = ccA * (0.86 + 0.26 * ccF(sv * 1.7)) * (0.94 + 0.12 * ccN(sv * 14.0)); col = mix(col, ccB, smoothstep(0.34, 0.16, c) * 0.62);',
        '    float q = ccH(floor(sv * 1.15 + 3.7)); col = mix(col, mix(ccS(vec3(0.80, 0.62, 0.56)), ccS(vec3(0.42, 0.05, 0.06)), step(0.5, q)), smoothstep(0.17, 0.14, g)); col = mix(col, ccS(vec3(0.10, 0.02, 0.03)), smoothstep(0.115, 0.085, g));',
        '    float pl = 1.0 - smoothstep(tk, tk + 0.02 + px, d); col = mix(col, ccS(vec3(0.9, 0.82, 0.8)), pl * 0.7); gl = 0.25; }',
        '  else if (ccK < 7.5) {    // cartilage, ligament, tendon: glassy and even; a disc (md 1) shows the rings of its annulus round the soft nucleus',
        '    col = ccA * (0.95 + 0.08 * ccN(sv * 12.0)) * (0.97 + 0.05 * ccF(sv * 3.0));',
        '    if (md > 0.5) { float ring = 0.5 + 0.5 * sin(d * 22.0); col = mix(col, ccB, 0.35 * ring * (1.0 - tiny) * (1.0 - smoothstep(0.35 * R, 0.5 * R, d))); col = mix(col, mix(ccA, ccS(vec3(0.93, 0.9, 0.84)), 0.5) * (0.95 + 0.1 * ccF(sv * 4.0)), smoothstep(0.4 * R, 0.55 * R, d)); }',
        '    float pc = 1.0 - smoothstep(tk, tk + 0.03 + px, d); col = mix(col, mix(ccA, ccS(vec3(0.97, 0.97, 0.96)), 0.6), pc * 0.7); gl = 0.4; }',
        '  else if (ccK < 8.5) {    // nerve: fascicles in a pale epineurium',
        '    vec3 w = ccW2(sv * 7.0); float ep = mix(1.0 - smoothstep(0.06, 0.16 + px * 3.0, w.y - w.x), 0.35, tiny);',
        '    col = mix(ccA * (0.92 + 0.12 * w.z), ccS(vec3(0.96, 0.94, 0.88)), ep); float r = 1.0 - smoothstep(tk, tk + 0.03 + px, d); col = mix(col, ccS(vec3(0.97, 0.95, 0.9)), r * 0.8); gl = 0.2; }',
        '  else if (ccK < 9.5) {    // a gyrus: the ribbon of gray matter round the white',
        '    float gray = 1.0 - smoothstep(tk - 0.05, tk + 0.08, d + 0.06 * (ccN(sv * 4.0) - 0.5)); col = mix(ccB, ccA, gray) * (0.95 + 0.08 * ccN(sv * 10.0)); gl = 0.3; }',
        '  else if (ccK < 10.5) {    // the spinal cord: white matter round the gray butterfly, the central canal, the fissure at the front',
        '    vec2 f = ccAux.zw; float fl2 = length(f); f = fl2 > 1e-3 ? f / fl2 : vec2(0.0, 1.0); vec2 q = (uv - ccAux.xy) / max(R, 0.05); q = vec2(dot(q, vec2(f.y, -f.x)), dot(q, f));',
        '    float e1 = length((q - vec2(sign(q.x) * 0.28, -0.35)) / vec2(0.13, 0.4)), e2 = length((q - vec2(sign(q.x) * 0.32, 0.3)) / vec2(0.22, 0.3));',
        '    float gm = max(max(1.0 - smoothstep(0.9, 1.1, e1), 1.0 - smoothstep(0.9, 1.1, e2)), (1.0 - smoothstep(0.12, 0.16, abs(q.x))) * (1.0 - smoothstep(0.4, 0.45, abs(q.y))));',
        '    vec3 white = ccA * (0.96 + 0.06 * ccN(sv * 12.0)), gray = ccB * (0.95 + 0.1 * ccN(sv * 8.0)); col = mix(white, gray, gm);',
        '    col = mix(col, ccB * 0.5, 1.0 - smoothstep(0.03, 0.06, length(q))); col = mix(col, ccB * 0.6, (1.0 - smoothstep(0.02, 0.05, abs(q.x))) * smoothstep(0.55, 0.65, q.y));',
        '    float pm = 1.0 - smoothstep(tk, tk + 0.03 + px, d); col = mix(col, ccS(vec3(0.95, 0.93, 0.9)), pm * 0.7); gl = 0.3; }',
        '  else if (ccK < 11.5) {    // the uterus: interlacing bundles of smooth muscle whose direction turns from place to place (whorls), pink and firm; long pale strands of fibrous tissue, cut arcuate vessels, the serosa',
        '    vec2 wp = sv + 0.25 * (vec2(ccN(sv * 1.1), ccN(sv * 1.1 + 7.0)) - 0.5); float ang = ccF(sv * 0.6 + 3.0) * 9.0; vec2 dv = vec2(cos(ang), sin(ang)), pv = vec2(-dv.y, dv.x);',
        '    float fib = 0.5 + 0.5 * sin(dot(wp, pv) * 34.0 + ccN(sv * 5.0) * 5.0), fib2 = 0.5 + 0.5 * sin(dot(wp, pv) * 110.0 + ccN(sv * 9.0) * 4.0), blotch = ccF(sv * 1.7);',
        '    col = ccA * (0.8 + 0.22 * blotch) * (0.86 + 0.12 * fib * (1.0 - tiny) + 0.05 * fib2 * (1.0 - tiny)) * (0.95 + 0.1 * ccN(sv * 18.0));',
        '    float strand = (1.0 - smoothstep(0.0, 0.03 + px * 1.5, abs(sin(dot(wp, pv) * 4.0 + ccN(sv * 2.0) * 3.0)) * 0.3)) * smoothstep(0.5, 0.65, ccN(sv * 0.9 + 5.0)) * (1.0 - tiny);',
        '    col = mix(col, ccS(vec3(0.92, 0.86, 0.84)), strand * 0.35);',
        '    float vs = smoothstep(0.9, 0.93, ccN(sv * 7.0 + 11.0)); col = mix(col, ccB * 0.6, vs * 0.8);',
        '    float cp = 1.0 - smoothstep(tk, tk + 0.02 + px, d); col = mix(col, ccS(vec3(0.95, 0.9, 0.9)), cp * 0.7); gl = 0.3; }',
        '  else {    // the kidney: capsule, a band of cortex, dark striped pyramids with columns of cortex between them, papillae, then the sinus: fat, pale calyces and cut vessels, open towards the midline (the hilum)',
        '    vec2 c0 = ccAux.xy; float cx0 = a.x * c0.x + b.x * c0.y; vec3 M = normalize(vec3(cx0 > 0.0 ? -1.0 : 1.0, 0.0, 0.45)); vec2 mv = vec2(dot(M, a), dot(M, b)); mv /= max(length(mv), 1e-3);',
        '    vec2 q = uv - c0; float len = length(q), along = dot(q, mv), ang = atan(q.y, q.x), hil = smoothstep(0.80, 0.93, along / max(len, 1e-3)) * smoothstep(0.1, 0.5, along) * step(0.3, length(vec2(M.x * a.x + M.z * a.z, M.x * b.x + M.z * b.z)));',
        '    float wob = 0.1 * (ccN(sv * 2.6) - 0.5), dd = d + wob, lob = ang * 1.35 + 0.6 * ccN(vec2(ccPart.w * 9.0, ang)), w = abs(fract(lob) - 0.5) * 2.0;    // one pyramid per 45 degrees',
        '    float cd = 0.30 * R, md2 = 0.72 * R, col0 = smoothstep(0.62, 0.74, w + 0.25 * smoothstep(cd, md2, dd));    // 1 in a column between two pyramids; the pyramids narrow towards their tips',
        '    vec3 cort = ccA * (0.9 + 0.16 * ccF(sv * 3.0)) * (0.95 + 0.1 * ccN(sv * 26.0)), med = ccB * (0.92 + 0.14 * sin(ang * 90.0) * (1.0 - tiny)) * (0.94 + 0.12 * ccN(sv * 7.0));',
        '    med = mix(med, ccS(vec3(0.62, 0.36, 0.33)), smoothstep(0.55, 0.95, (dd - cd) / max(md2 - cd, 0.05)) * 0.6);    // paler towards the papilla',
        '    float pyr = smoothstep(cd - 0.05, cd + 0.05, dd) * (1.0 - col0); col = mix(cort, med, pyr);',
        '    vec3 fw = ccW2(sv * 3.2); vec3 fat = ccS(vec3(0.93, 0.80, 0.47)) * (0.92 + 0.14 * fw.z); fat = mix(fat, ccS(vec3(0.95, 0.91, 0.82)), (1.0 - smoothstep(0.03, 0.12, fw.y - fw.x)) * 0.6);',
        '    float cy = ccN(sv * 1.5 + 3.0); fat = mix(fat, ccS(vec3(0.93, 0.80, 0.72)), smoothstep(0.60, 0.66, cy)); fat = mix(fat, ccS(vec3(0.80, 0.66, 0.34)), smoothstep(0.70, 0.75, cy));    // calyx wall, a little urine in it',
        '    float vv = ccN(sv * 2.2 + 21.0); fat = mix(fat, ccS(vec3(0.35, 0.06, 0.10)), smoothstep(0.76, 0.80, vv));',
        '    float sin0 = max(smoothstep(md2 - 0.04, md2 + 0.06, dd), hil); col = mix(col, fat, sin0);',
        '    if (ccB.b > ccB.r) { vec3 cw = ccW2(sv * 0.85), cs = ccW2(sv * 2.1 + 40.0); float e1 = cw.y - cw.x, e2 = cs.y - cs.x; vec3 f1 = mix(ccS(vec3(0.84, 0.77, 0.52)), ccS(vec3(0.42, 0.13, 0.10)), step(0.74, cw.z)), f2 = ccS(vec3(0.80, 0.70, 0.45));    // polycystic (second color bluish): packed with cysts of clear or old bloody fluid, scraps of kidney between them',
        '      col = mix(cort * 0.85, f1, smoothstep(0.10, 0.15, e1) * (0.86 + 0.14 * smoothstep(0.15, 0.4, e1))); float gap = 1.0 - smoothstep(0.02, 0.10, e1); col = mix(col, f2, gap * smoothstep(0.16, 0.24, e2)); }',
        '    float cp = (1.0 - smoothstep(tk, tk + 0.02 + px, d)) * (1.0 - hil); col = mix(col, ccS(vec3(0.88, 0.78, 0.74)), cp * 0.7); gl = 0.32; }',
        '  vec3 v = -rd; float s = sign(dot(n, v)); float ndv = abs(dot(n, v)); col *= 0.72 + 0.28 * ndv;    // wet tissue under the light',
        '  vec3 nb = normalize(n * s + 0.16 * (a * (ccN(sv * 21.0) - 0.5) + b * (ccN(sv * 21.0 + 9.0) - 0.5)));',
        '  vec3 hv = normalize(normalize(v + vec3(0.25, 0.6, 0.2)) + v); col += pow(max(dot(hv, nb), 0.0), 36.0) * gl * ccReal * (0.7 + 0.6 * ccN(sv * 5.0));'].join('\n');
  var HEAD = 'uniform vec4 ccPl; uniform vec3 ccA; uniform vec3 ccB; uniform float ccK; uniform float ccU; uniform float ccReal; uniform sampler2D ccDT; uniform vec4 ccDR; uniform vec4 ccPart; uniform vec4 ccAux; varying vec3 ccW;';
  function shader() {
    var cs = parseInt(T.REVISION, 10) >= 154 ? '#include <colorspace_fragment>' : '#include <encodings_fragment>';
    return {vs: 'varying vec3 ccW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); ccW = w.xyz; vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition; }',
      fs: [HEAD, FN, 'void main(){', '  if (dot(ccPl.xyz, ccW) + ccPl.w < 0.0) discard;', BODY, '  gl_FragColor = vec4(col, 1.0);', '  #include <tonemapping_fragment>', '  ' + cs, '}'].join('\n')};
  }
  // 2. Materials. A closed solid gets a true cut face, painted exactly on the cut plane: the stencil buffer counts the faces behind the plane
  // (inside faces minus outside faces is 1 only where the plane runs through the solid), so overlapping parts no longer show through each other.
  var DEPTH = ['  vec2 nd = gl_FragCoord.xy / ccSz * 2.0 - 1.0; vec3 dw = vec3((nd.x + projectionMatrix[2][0]) / projectionMatrix[0][0], (nd.y + projectionMatrix[2][1]) / projectionMatrix[1][1], -1.0) * mat3(viewMatrix);',
    '  float tt = -(dot(ccPl.xyz, cameraPosition) + ccPl.w) / dot(ccPl.xyz, dw); gl_FragDepth = clamp(0.5 + 0.5 * (projectionMatrix[3][2] - projectionMatrix[2][2] * tt) / tt, 0.0, 1.0);'].join('\n');
  var HL = null, SH = null;   // the per-part uniforms every shared material reads: set just before each part is drawn (hook)
  function hook(r, sc, ca, g, o) { var m = o && o.userData.cutcap ? o.parent : o, h = m && m.userData.capHole; setF(m, SH); if (h) { HL[0].value.fromArray(h, 0); HL[1].value.fromArray(h, 3); if (h.length > 6) HL[2].value.fromArray(h, 6); else HL[2].value.set(0, 0, 0, -1); } else HL[0].value.x = 1e6; }   // capHole: a box (low corner, high corner) in which this face is left out; four more numbers n, c: only where n·point > c
  function matSolid(kind, a, b) {
    var key = 'S' + kind + a + '.' + b; if (MATS[key]) return MATS[key]; var m = matFor(kind, a, b, false).clone(), un = matFor(kind, a, b, false).uniforms; HL = HL || [{value: new T.Vector3(1e6, 0, 0)}, {value: new T.Vector3()}, {value: new T.Vector4()}]; m.uniforms = Object.assign({ccSz: ccSz, ccH0: HL[0], ccH1: HL[1], ccH2: HL[2]}, un);
    m.fragmentShader = 'uniform vec2 ccSz; uniform mat4 projectionMatrix; uniform vec3 ccH0, ccH1; uniform vec4 ccH2;\n' + m.fragmentShader.replace('if (dot(ccPl.xyz, ccW) + ccPl.w < 0.0) discard;', 'if (dot(ccPl.xyz, ccW) + ccPl.w < 0.0) discard;\n' + DEPTH + '\n  if (ccH0.x < 1e5) { vec3 hp = cameraPosition + dw * tt; if (all(greaterThan(hp, ccH0)) && all(lessThan(hp, ccH1)) && dot(hp, ccH2.xyz) > ccH2.w) discard; }');
    m.stencilWrite = true; m.stencilFunc = T.NotEqualStencilFunc; m.stencilRef = 0; m.stencilZPass = m.stencilZFail = T.ZeroStencilOp; m.stencilFail = T.KeepStencilOp; m.onBeforeRender = hook; return MATS[key] = m;
  }
  function pass(side, op) { var m = new T.MeshBasicMaterial({colorWrite: false, depthWrite: false, depthTest: false, side: side}); m.stencilWrite = true; m.stencilFunc = T.AlwaysStencilFunc; m.stencilZPass = m.stencilZFail = op; return m; }
  function closed(g) {   // the area vectors of a closed skin add up to zero
    if (g.userData._closed !== undefined) return g.userData._closed; var p = g.attributes.position.array, ix = g.index && g.index.array, n = ix ? ix.length : p.length / 3, X0 = 0, Y0 = 0, Z0 = 0, W = 0;
    for (var t = 0; t < n; t += 3) { var i = (ix ? ix[t] : t) * 3, j = (ix ? ix[t + 1] : t + 1) * 3, k = (ix ? ix[t + 2] : t + 2) * 3, ax = p[j] - p[i], ay = p[j + 1] - p[i + 1], az = p[j + 2] - p[i + 2], bx = p[k] - p[i], by = p[k + 1] - p[i + 1], bz = p[k + 2] - p[i + 2], x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; X0 += x; Y0 += y; Z0 += z; W += Math.sqrt(x * x + y * y + z * z); }
    return g.userData._closed = W > 0 && Math.sqrt(X0 * X0 + Y0 * Y0 + Z0 * Z0) / W < 0.012;
  }
  var BX = null, CN = null;
  function crosses(m, pl) { var g = m.geometry; if (!g.boundingBox) g.computeBoundingBox(); BX = BX || new T.Box3(); CN = CN || new T.Vector3(); BX.copy(g.boundingBox).applyMatrix4(m.matrixWorld); BX.getCenter(CN); var d = pl.distanceToPoint(CN), e = (Math.abs(pl.normal.x) * (BX.max.x - BX.min.x) + Math.abs(pl.normal.y) * (BX.max.y - BX.min.y) + Math.abs(pl.normal.z) * (BX.max.z - BX.min.z)) / 2; return Math.abs(d) < e + 1.5 * U; }
  function passes(pl) {   // one set for the plane of the whole renderer, one for each plane that sits on the materials
    var g = pl === X.renderer.clippingPlanes[0], i = 0; for (; i < PASS.length; i++) if (PASS[i].pl === (g ? null : pl)) return PASS[i];
    var o = {pl: g ? null : pl, up: pass(T.BackSide, T.IncrementWrapStencilOp), down: pass(T.FrontSide, T.DecrementWrapStencilOp), zero: pass(T.FrontSide, T.ZeroStencilOp)}; if (!g) [o.up, o.down, o.zero].forEach(function (m) { m.clippingPlanes = [pl]; }); PASS.push(o); return o;
  }
  function size(r) { r.getDrawingBufferSize(ccSz.value); }      // asked while the picture is being drawn: it may be smaller than the screen (real3d.js, section 14)
  function trueFace(m, k, pl) {
    var P = passes(pl), L = [P.up, P.down, matSolid(k[0], k[1], k[2]), P.zero].map(function (mt) { var c = new T.Mesh(m.geometry, mt); c.userData.cutcap = true; c.raycast = function () {}; c.matrixAutoUpdate = false; c.frustumCulled = m.frustumCulled; c.onBeforeRender = size; m.add(c); return c; });
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); var b = m.geometry.boundingBox, o = {L: L, v: m.userData.capV || (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z), on: false}; SOL.push(o);
    SOL.sort(function (p, q) { return q.v - p.v; }).forEach(function (o, i) { o.L.forEach(function (c, j) { c.renderOrder = -9000 + i * 4 + j; }); });   // big parts first, small ones over them
    return o;
  }
  function matFor(kind, a, b, late) {
    var key = kind + a + '.' + b + (late ? 'L' : ''); if (MATS[key]) return MATS[key];
    var sh = shader(), m = new T.ShaderMaterial({vertexShader: sh.vs, fragmentShader: sh.fs, side: T.BackSide, transparent: !!late, depthWrite: true, polygonOffset: !!late, polygonOffsetFactor: 0, polygonOffsetUnits: -2,   // late: in the see-through pass, after its own two-sided part (which draws the same back faces), nearer by two depth steps
      uniforms: {ccPl: ccPl, ccReal: ccReal, ccU: {value: U}, ccK: {value: KINDS[kind] || 0}, ccA: {value: new T.Color(a)}, ccB: {value: new T.Color(b)}, ccDT: SH.ccDT, ccDR: SH.ccDR, ccPart: SH.ccPart, ccAux: SH.ccAux}});
    m.onBeforeRender = hook; return MATS[key] = m;
  }
  function partOf(m) { var p = m.userData.part; if (p && typeof p === 'object') return p; return m.userData.p && typeof m.userData.p === 'object' ? m.userData.p : null; }   // the reproductive simulator keeps the id in .part and the part in .p
  function classOf(m) { var p = partOf(m); var v = m.userData.ves; return (p && (p.c || p.cat || p.k)) || (v ? (v.kind === 'a' ? 'art' : v.kind === 'p' ? 'portal' : 'vein') : ''); }   // ves: a vessel of the vascular simulator
  function kindOf(m) {
    var H = window.__CUTCAP; if (H && H.kind) { var r = H.kind(m); if (r === false) return null; if (r) return r; }
    var c = classOf(m); if (c && BY_C[c]) return BY_C[c] === KI && m.material.side === T.DoubleSide ? KO : BY_C[c];      // the layers of the kidney need its true face: on a wall seen from inside everything would look like its fatty middle
    var col = m.material.color ? m.material.color.getHex() : 0xc98b80, hsl = {}; new T.Color(col).getHSL(hsl); if (hsl.l > 0.93 || (m.material.map && hsl.l > 0.8)) col = 0xc98b80;
    var d = new T.Color(col).multiplyScalar(0.6).getHex();
    if (m.userData.lesion) return ['organ', col, d];
    if (m.geometry.type === 'TubeGeometry' || m.userData.curve) return ['hollow', col, d];
    return ['organ', col, d];
  }
  function planeOf(m) { var mp = m.material.clippingPlanes; return (mp && mp.length === 1 && mp[0]) || (X.renderer.clippingPlanes.length === 1 && X.renderer.clippingPlanes[0]) || null; }
  // drawn solid now? (real3d.js shows a body solid that its simulator draws as thin glass)
  function solid(a) { return !(a.transparent && a.opacity < 0.3) || !!(window.Real3D && window.Real3D.solid && window.Real3D.solid(a)); }
  function eligible(m) {
    if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || m.userData.cutcap || m.userData.nocap || Array.isArray(m.material)) return false;   // nocap: the simulator paints this face itself (vascular/cutlook.js)
    var a = m.material; if (!a || a.visible === false || a.colorWrite === false || a.wireframe) return false;
    if (a.side === T.BackSide || (a.side === T.DoubleSide && !(partOf(m) && /muscle|bone|cart|skin|connective|lig|tooth/.test(classOf(m)) && !a.userData.noCap)) || a.isMeshBasicMaterial || a.isShaderMaterial || a.isMeshDepthMaterial || a.isLineBasicMaterial) return false;
    if (!solid(a)) return false;
    if (m.userData.x3d && (m.userData.x3d.holder || (m.userData.x3d.it && m.userData.x3d.it.type === 'sheet'))) return false;
    var g = m.geometry; if (!g || !g.attributes || !g.attributes.position || g.attributes.position.count < 24) return false;
    return true;
  }
  // Two-sided organ materials (they also move with breathing and peristalsis in their own shader) paint the cut face
  // themselves: their inside faces get the same picture, so the face always fits the moving organ.
  function wrap(mat, k) {
    if (mat.userData._capW) return; mat.userData._capW = 1;
    var prev = mat.onBeforeCompile, pk = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
    var un = {ccPl: ccPl, ccReal: ccReal, ccOn: uOn, ccU: {value: U}, ccK: {value: KINDS[k[0]] || 0}, ccA: {value: new T.Color(k[1])}, ccB: {value: new T.Color(k[2])}, ccDT: {value: BLANK}, ccDR: {value: new T.Vector4(0, 0, 1, 1)}, ccPart: {value: new T.Vector4(-1, 0, 0, 0)}, ccAux: {value: new T.Vector4()}};
    mat.onBeforeCompile = function (sh, r) {
      if (prev) prev.call(mat, sh, r);
      for (var n in un) sh.uniforms[n] = un[n];
      sh.vertexShader = 'varying vec3 ccW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n ccW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = HEAD + ' uniform float ccOn;\n' + FN + '\n' +
        sh.fragmentShader.replace('#include <tonemapping_fragment>', 'if (ccOn > 0.5 && !gl_FrontFacing) {\n' + BODY + '\n gl_FragColor = vec4(col, 1.0); }\n#include <tonemapping_fragment>')
          .replace('#include <dithering_fragment>', '#include <dithering_fragment>\n vec4 ccFin = gl_FragColor;').replace(/\}\s*$/, '\n if (ccOn > 0.5 && !gl_FrontFacing) gl_FragColor = ccFin;\n}');   // a simulator's own cut colour written after this (reproductive) must not cover the painting
    };
    mat.customProgramCacheKey = function () { return pk + '|cutcap'; };
    mat.onBeforeRender = function (r, sc, ca, g, o) { setF(o, un); };   // one material serves many parts: each part's own field goes in just before it is drawn
    mat.needsUpdate = true;
  }
  // 3. The distance to the outline. For every part the plane crosses: the crossing points of its triangles make the outline of the face,
  // drawn into a small grid (one cell = up to 1/150 of the face, at least 0.6 mm); two sweeps give every cell its distance to the
  // outline (5-7-11 chamfer, within 2 percent of the true distance); the inside of the outline is filled row by row. The grid becomes
  // a texture the painting reads (section 1). Made again when the plane rests after a move or the part has moved; stale for a moment
  // while the slider moves (the painting then shifts by what the plane moved), gone when the plane turned or moved more than 1.2 cm.
  var DMAX = 3, BLANK = null, SD = new Float32Array(0), SEG = new Float32Array(4096), DD = new Float32Array(0), II = new Uint8Array(0), FQ = [], W1, LP, V3, AX, BX2, AXV, ZV, lastPK = '', movedAt = 0, XS = [];
  function numeric(a, b) { return a - b; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 1000) / 1000; }
  function basis(n, a, b) { if (Math.abs(n.y) < 0.9) a.set(0, 1, 0); else a.set(1, 0, 0); a.crossVectors(n, a).normalize(); b.crossVectors(n, a); }
  function mwKey(e) { return (e[12] / U).toFixed(1) + ',' + (e[13] / U).toFixed(1) + ',' + (e[14] / U).toFixed(1) + ',' + e[0].toFixed(2) + ',' + e[5].toFixed(2) + ',' + e[10].toFixed(2); }
  function planeKey(pl) { return pl.normal.x.toFixed(3) + ',' + pl.normal.y.toFixed(3) + ',' + pl.normal.z.toFixed(3) + ',' + (pl.constant / U).toFixed(2); }
  function fieldKey(m, pl) { return planeKey(pl) + '|' + m.geometry.id + '|' + mwKey(m.matrixWorld.elements); }
  function want(m, pl, k) { var F = m.userData._fld; if (F && F.key === fieldKey(m, pl)) return; for (var i = 0; i < FQ.length; i++) if (FQ[i].m === m) { FQ[i].pl = pl; FQ[i].k = k; return; } FQ.push({m: m, pl: pl, k: k}); }
  function setF(o, un) {
    var F = o && o.userData._fld, pl = plane;
    if (F && F.tex && pl && F.n.dot(pl.normal) > 0.999 && Math.abs(F.c - pl.constant) < 1.2 * U) { un.ccDT.value = F.tex; un.ccDR.value.copy(F.dr); un.ccPart.value.copy(F.part); un.ccAux.value.copy(F.aux); }
    else { un.ccDT.value = BLANK; un.ccPart.value.x = -1; }
  }
  var LONG = /phalan|metacarp|metatars|femur|tibia|fibula|humerus|radius|ulna|clavic/i, FLAT = /stern|vertebra|sacrum|coccyx|hyoid|pelvi|ilium|ischium|pubis|scapula|patella|carpal|tarsal|skull|cranium|mandible|maxilla|talus|calcane|cuboid|cuneiform|navicular|lunate|scaphoid|triquetr|pisiform|trapez|capitate|hamate|rib\b|costa/i;
  function compute(q) {
    var m = q.m, pl = q.pl, g = m.geometry, pa = g.attributes.position, P = pa.array, ix = g.index ? g.index.array : null, nt = ix ? ix.length / 3 : pa.count / 3, nv = pa.count, i, j, k, t, x, y;
    W1.copy(m.matrixWorld).invert(); LP.copy(pl).applyMatrix4(W1);   // the plane in the part's own space
    var nx = LP.normal.x, ny = LP.normal.y, nz = LP.normal.z, c0 = LP.constant;
    if (SD.length < nv) SD = new Float32Array(nv); var sd = SD;
    for (i = 0, j = 0; i < nv; i++, j += 3) sd[i] = nx * P[j] + ny * P[j + 1] + nz * P[j + 2] + c0;
    var A = AX, B = BX2; basis(pl.normal, A, B); var mw = m.matrixWorld, ns = 0, u0 = 1e9, v0 = 1e9, u1 = -1e9, v1 = -1e9;
    function at(i, j, o) { var t = sd[i] / (sd[i] - sd[j]), i3 = i * 3, j3 = j * 3; V3.set(P[i3] + (P[j3] - P[i3]) * t, P[i3 + 1] + (P[j3 + 1] - P[i3 + 1]) * t, P[i3 + 2] + (P[j3 + 2] - P[i3 + 2]) * t).applyMatrix4(mw); var u = V3.dot(A) / U, v = V3.dot(B) / U; SEG[o] = u; SEG[o + 1] = v; if (u < u0) u0 = u; if (u > u1) u1 = u; if (v < v0) v0 = v; if (v > v1) v1 = v; }
    for (t = 0; t < nt; t++) {
      i = ix ? ix[t * 3] : t * 3; j = ix ? ix[t * 3 + 1] : t * 3 + 1; k = ix ? ix[t * 3 + 2] : t * 3 + 2; var si = sd[i] >= 0, sj = sd[j] >= 0, sk = sd[k] >= 0;
      if (si === sj && sj === sk) continue;
      if (ns * 4 + 4 > SEG.length) { var S2 = new Float32Array(SEG.length * 2); S2.set(SEG); SEG = S2; }
      var o = ns * 4;   // where the edge enters the kept side first, where it leaves second: the loops of the outline then all run the same way round
      if (!si && sj) at(i, j, o); else if (!sj && sk) at(j, k, o); else at(k, i, o);
      if (si && !sj) at(i, j, o + 2); else if (sj && !sk) at(j, k, o + 2); else at(k, i, o + 2);
      ns++;
    }
    var F = m.userData._fld || (m.userData._fld = {tex: null, dr: new T.Vector4(), part: new T.Vector4(), aux: new T.Vector4(), n: new T.Vector3(), c: 0});
    F.key = fieldKey(m, pl); F.n.copy(pl.normal); F.c = pl.constant;
    if (ns < 3) { if (F.tex) { F.tex.dispose(); F.tex = null; } return; }
    var ext = Math.max(u1 - u0, v1 - v0), cell = Math.max(ext / 150, 0.06), nu = Math.ceil((u1 - u0) / cell) + 6, nvv = Math.ceil((v1 - v0) / cell) + 6, ou = u0 - 3 * cell, ov = v0 - 3 * cell, N = nu * nvv;
    var D = DD.length >= N ? DD : (DD = new Float32Array(N)), IN = II.length >= N ? II : (II = new Uint8Array(N)); for (i = 0; i < N; i++) { D[i] = 1e8; IN[i] = 0; }
    for (t = 0; t < ns; t++) { var ua = SEG[t * 4], va = SEG[t * 4 + 1], ub = SEG[t * 4 + 2], vb = SEG[t * 4 + 3], st = Math.ceil(Math.max(Math.abs(ub - ua), Math.abs(vb - va)) / cell * 2) + 1;   // the outline marks the cells it runs through
      for (i = 0; i <= st; i++) { var f = i / st, cx = Math.floor((ua + (ub - ua) * f - ou) / cell), cy = Math.floor((va + (vb - va) * f - ov) / cell); if (cx >= 0 && cy >= 0 && cx < nu && cy < nvv) D[cy * nu + cx] = 0; } }
    for (y = 0; y < nvv; y++) { var vc = ov + (y + 0.5) * cell, nX = 0;   // inside: a row is inside between an odd and the next even crossing of the outline
      for (t = 0; t < ns; t++) { va = SEG[t * 4 + 1]; vb = SEG[t * 4 + 3]; if ((va <= vc) === (vb <= vc)) continue; XS[nX++] = SEG[t * 4] + (vc - va) / (vb - va) * (SEG[t * 4 + 2] - SEG[t * 4]); }
      if (nX < 2) continue; XS.length = nX; XS.sort(numeric);
      for (i = 0; i + 1 < nX; i += 2) { var x0 = Math.max(0, Math.ceil((XS[i] - ou) / cell - 0.5)), x1 = Math.min(nu - 1, Math.floor((XS[i + 1] - ou) / cell - 0.5)); for (x = x0; x <= x1; x++) IN[y * nu + x] = 1; } }
    var dd;
    for (y = 0; y < nvv; y++) for (x = 0; x < nu; x++) { i = y * nu + x; dd = D[i]; if (dd === 0) continue;
      if (x > 0) dd = Math.min(dd, D[i - 1] + 5); if (y > 0) { dd = Math.min(dd, D[i - nu] + 5); if (x > 0) dd = Math.min(dd, D[i - nu - 1] + 7); if (x < nu - 1) dd = Math.min(dd, D[i - nu + 1] + 7); if (x > 1) dd = Math.min(dd, D[i - nu - 2] + 11); if (x < nu - 2) dd = Math.min(dd, D[i - nu + 2] + 11); }
      if (y > 1) { if (x > 0) dd = Math.min(dd, D[i - 2 * nu - 1] + 11); if (x < nu - 1) dd = Math.min(dd, D[i - 2 * nu + 1] + 11); } D[i] = dd; }
    for (y = nvv - 1; y >= 0; y--) for (x = nu - 1; x >= 0; x--) { i = y * nu + x; dd = D[i]; if (dd === 0) continue;
      if (x < nu - 1) dd = Math.min(dd, D[i + 1] + 5); if (y < nvv - 1) { dd = Math.min(dd, D[i + nu] + 5); if (x < nu - 1) dd = Math.min(dd, D[i + nu + 1] + 7); if (x > 0) dd = Math.min(dd, D[i + nu - 1] + 7); if (x < nu - 2) dd = Math.min(dd, D[i + nu + 2] + 11); if (x > 1) dd = Math.min(dd, D[i + nu - 2] + 11); }
      if (y < nvv - 2) { if (x < nu - 1) dd = Math.min(dd, D[i + 2 * nu + 1] + 11); if (x > 0) dd = Math.min(dd, D[i + 2 * nu - 1] + 11); } D[i] = dd; }
    var R = 0, cnt = 0, su = 0, sv = 0, sc = cell / 5, data = F.tex && F.tex.image.width === nu && F.tex.image.height === nvv ? F.tex.image.data : new Uint8Array(N);
    for (i = 0; i < N; i++) { var dc = D[i] * sc; if (IN[i]) { cnt++; su += i % nu; sv += (i / nu) | 0; if (dc > R) R = dc; } data[i] = Math.round(Math.min(dc / DMAX, 1) * 255); }
    if (!cnt) { cnt = 1; su = nu / 2; sv = nvv / 2; R = cell / 2; }
    var tex = F.tex; if (tex && tex.image.data === data) tex.needsUpdate = true;
    else { if (tex) tex.dispose(); tex = F.tex = new T.DataTexture(data, nu, nvv, X.renderer.capabilities.isWebGL2 ? T.RedFormat : T.LuminanceFormat, T.UnsignedByteType); tex.minFilter = tex.magFilter = T.LinearFilter; tex.generateMipmaps = false; tex.unpackAlignment = 1; tex.needsUpdate = true; }
    F.dr.set(ou, ov, 1 / (nu * cell), 1 / (nvv * cell));
    var cu = ou + (su / cnt + 0.5) * cell, cv = ov + (sv / cnt + 0.5) * cell, area = cnt * cell * cell;
    // where along its length the plane crosses a long part, and the direction of that length in the plane
    if (!g.boundingBox) g.computeBoundingBox(); var bb = g.boundingBox, e = [bb.max.x - bb.min.x, bb.max.y - bb.min.y, bb.max.z - bb.min.z], ax = e[0] >= e[1] && e[0] >= e[2] ? 0 : e[1] >= e[2] ? 1 : 2, e1 = Math.max(e[(ax + 1) % 3], e[(ax + 2) % 3]), long = e[ax] > 2.2 * e1, half = e[ax] / 2;
    V3.copy(A).multiplyScalar(cu * U).addScaledVector(B, cv * U).addScaledVector(pl.normal, -pl.constant).applyMatrix4(W1);   // the middle of the face, in the part's own space
    var f0 = half > 0 ? (V3.getComponent(ax) - (bb.min.getComponent(ax) + half)) / half : 0, halfW = half * AXV.setFromMatrixColumn(mw, ax).length();
    AXV.set(0, 0, 0).setComponent(ax, 1).transformDirection(mw); var axu = halfW > 0 ? AXV.dot(A) * U / halfW : 0, axv = halfW > 0 ? AXV.dot(B) * U / halfW : 0;
    var p = partOf(m), c = classOf(m), nm = (p && (p.n || p.name)) || m.userData.label || m.name || '', seed = hash(p && p.id != null ? String(p.id) : m.uuid), tk = 0.04, md = 0;
    F.aux.set(cu, cv, 0, 0);
    switch (q.k) {
      case 'bone': var shaft = (long || LONG.test(nm)) && R < 2.6 && !FLAT.test(nm) && !/tooth/.test(c);   // a long bone: a thick cortex and the cavity; else thin cortex round spongy bone and red marrow
        tk = /tooth/.test(c) ? 0.5 * R : shaft ? 0.45 * Math.min(R, 1.5) : Math.min(0.06 + 0.03 * R, 0.16); if (shaft) { md = 10 + Math.max(-1, Math.min(1, f0)); F.aux.set(cu, cv, axu, axv); } break;
      case 'muscle': tk = 0.03 + 0.02 * Math.min(1, Math.max(0, (R - 1) / 2)); break;
      case 'fat': tk = 0.2; md = c === 'skin' && window.__CUTCAP && window.__CUTCAP.empty || 0; break;
      case 'hollow': md = 1;
        if (/^(art|aorta|pa)$/.test(c)) { tk = Math.min(0.05 + 0.11 * R, 0.25); md = 0; } else if (/^(vein|portal|cava|pv)$/.test(c)) { tk = Math.min(0.03 + 0.05 * R, 0.12); md = 0; }
        else if (/blad|bladder|uro/.test(c)) tk = 0.4; else if (/^gb$/.test(c)) tk = 0.15; else if (/duct|ureter|urethra|vas|tube|cyst|sv|vent|vagina/.test(c)) { tk = Math.min(0.05 + 0.1 * R, 0.15); md = /cyst|vent/.test(c) ? 0 : 0.5; }
        else if (/sinus|air cells|middle ear/i.test(nm)) { tk = 0.08; md = 0; } else tk = R > 1.6 ? 0.45 : 0.3;   // bowel: the colon and the stomach thicker
        tk = Math.min(tk, 0.8 * R); break;
      case 'cart': md = /disc|disk/i.test(nm) ? 1 : 0; break;
      case 'nerve': tk = 0.05; break;
      case 'brain': tk = 0.3; break;
      case 'cord': tk = 0.03; ZV.set(0, 0, 1); F.aux.set(cu, cv, ZV.dot(A), ZV.dot(B)); break;
      case 'lung': tk = 0.03; break;
    }
    F.part.set(R, tk, md, seed);
  }
  function work(ms) { var t0 = performance.now(), n = 0; while (FQ.length && performance.now() - t0 < ms) { var q = FQ.shift(); try { if (q.m.parent) compute(q); } catch (e) { console.warn('cutcap field', e); q.m.userData._fld = {key: fieldKey(q.m, q.pl), tex: null}; } n++; } if (n && X.redraw) X.redraw(); }
  var lastN = -1;
  function scan() {
    if (!X) return; var found = null, n = 0;
    X.scene.traverse(function (m) {
      if (!m.isMesh || m.userData.cutcap) return;
      var a0 = m.material, c = classOf(m);
      if (on && a0 && !Array.isArray(a0) && a0.side === T.DoubleSide && partOf(m) && !a0.userData._capW && (a0.isMeshStandardMaterial || a0.isMeshPhysicalMaterial) && solid(a0) && (!/muscle|bone|cart|skin|lung|perit|diaph|connective|lig|tooth/.test(c) || c === 'lung' && window.Real3D && window.Real3D.solid && window.Real3D.solid(a0)) && planeOf(m)) { var k0 = kindOf(m); if (k0) { wrap(a0, k0); m.userData._kind = k0[0]; } else a0.userData._capW = 1; }
      if (a0 && a0.userData && a0.userData._capW && planeOf(m)) { var pw = planeOf(m); found = found || pw; if (m.visible && m.userData._kind && crosses(m, pw)) want(m, pw, m.userData._kind); }
      var cap = m.userData._cap, pl = on && eligible(m) ? planeOf(m) : null;
      if (sten) {   // true cut face where the part is a closed solid that the plane runs through; the older way for the rest
        var H = window.__CUTCAP, so = pl && closed(m.geometry) && !(H && H.skip && H.skip(m)), S = m.userData._sol;
        if (so && S === undefined) { var ks = kindOf(m); S = m.userData._sol = ks ? trueFace(m, ks, pl) : false; if (S) { S.pl = pl; m.userData._kind = ks[0]; } }
        if (S) { if (so && S.pl !== pl) { var P = passes(pl); S.pl = pl; S.L[0].material = P.up; S.L[1].material = P.down; S.L[3].material = P.zero; } S.on = !!so && crosses(m, pl); if (S.L[0].geometry !== m.geometry) S.L.forEach(function (c) { c.geometry = m.geometry; }); if (S.on) { n++; if (m.visible) want(m, pl, m.userData._kind); } if (so) { found = found || pl; if (cap && cap.visible) { cap.visible = false; if (cap.userData.dp) cap.userData.dp.visible = false; } return; } }
      }
      if (pl) { found = found || pl; if (!cap) { var k = kindOf(m); if (!k) { m.userData._cap = cap = false; } else { var late = m.material.side === T.DoubleSide; cap = new T.Mesh(m.geometry, matFor(k[0], k[1], k[2], late)); cap.userData.cutcap = true; cap.raycast = function () {}; cap.matrixAutoUpdate = false; cap.frustumCulled = m.frustumCulled; cap.renderOrder = late ? (m.renderOrder || 0) + 0.01 : -1; m.add(cap); m.userData._cap = cap; m.userData._kind = k[0]; CAPS.push(cap);
          // a see-through part does not write depth, so its inside would show through its own front: lay the front down in depth first
          if (m.material.transparent && !m.material.depthWrite && !m.userData.lesion) { var dm = new T.MeshBasicMaterial({colorWrite: false}); dm.clippingPlanes = m.material.clippingPlanes || null; var dp = new T.Mesh(m.geometry, dm); dp.userData.cutcap = true; dp.raycast = function () {}; dp.matrixAutoUpdate = false; dp.renderOrder = -2; dp.frustumCulled = m.frustumCulled; cap.userData.dp = dp; m.add(dp); } } }
        if (cap) { if (cap.geometry !== m.geometry) cap.geometry = m.geometry; if (!cap.visible) cap.visible = true; if (cap.userData.dp) { cap.userData.dp.visible = true; if (cap.userData.dp.geometry !== m.geometry) cap.userData.dp.geometry = m.geometry; } n++; if (m.visible && crosses(m, pl)) want(m, pl, m.userData._kind); } }
      else if (cap && cap.visible) { cap.visible = false; if (cap.userData.dp) cap.userData.dp.visible = false; }
    });
    plane = found; uOn.value = found ? 1 : 0; if (n !== lastN) { lastN = n; if (X.redraw) X.redraw(); }
    if (FQ.length > 1) FQ.sort(function (p, q) { return vol(q.m) - vol(p.m); });   // the big parts first
    if (FQ.length && performance.now() - movedAt > 90) work(12);
  }
  function vol(m) { var b = m.geometry.boundingBox; return b ? (b.max.x - b.min.x) * (b.max.y - b.min.y) * (b.max.z - b.min.z) : 0; }
  function face() { if (!SOL.length) return; X.renderer.getDrawingBufferSize(ccSz.value); var c = X.camera, d = plane && c ? plane.distanceToPoint(c.position) < 0 : false; for (var i = 0; i < SOL.length; i++) { var o = SOL[i], v = d && o.on; if (o.L[0].visible !== v) for (var j = 0; j < 4; j++) o.L[j].visible = v; } }   // seen from behind there is no cut face
  function follow() {      // before every picture: the faces keep up with the slider
    if (plane) { ccPl.value.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant); var pk = planeKey(plane); if (pk !== lastPK) { lastPK = pk; movedAt = performance.now(); } if (FQ.length && performance.now() - movedAt > 90) work(9); }
    face();
  }
  function start() {
    X = window.__X3D; if (!X || !X.scene || !X.renderer) return false; T = X.THREE; U = (window.MORE3D && window.MORE3D.unit) || 1;
    ccPl = {value: new T.Vector4(0, 1, 0, 1e9)}; ccSz = {value: new T.Vector2(1, 1)}; try { var ca = X.renderer.getContext().getContextAttributes(); sten = !!(ca && ca.stencil && X.camera && X.camera.isPerspectiveCamera && X.renderer.capabilities.isWebGL2); } catch (e) { sten = false; } ccReal = {value: window.AnimLook && !window.AnimLook.real() ? 0 : 1};
    BLANK = new T.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1); BLANK.needsUpdate = true;
    SH = {ccDT: {value: BLANK}, ccDR: {value: new T.Vector4(0, 0, 1, 1)}, ccPart: {value: new T.Vector4(-1, 0, 0, 0)}, ccAux: {value: new T.Vector4()}};
    W1 = new T.Matrix4(); LP = new T.Plane(); V3 = new T.Vector3(); AX = new T.Vector3(); BX2 = new T.Vector3(); AXV = new T.Vector3(); ZV = new T.Vector3();
    if (window.AnimLook && window.AnimLook.on) window.AnimLook.on(function () { ccReal.value = window.AnimLook.real() ? 1 : 0; if (X.redraw) X.redraw(); });
    var S = X.scene, before = S.onBeforeRender; S.onBeforeRender = function () { follow(); return before && before.apply(this, arguments); };
    setInterval(function () { try { scan(); } catch (e) { console.warn('cutcap', e); } }, 220);
    return true;
  }
  // a part whose colors have changed (ischemic, inflamed) is painted anew
  function forget(m) { var S = m.userData._sol; if (S) { S.L.forEach(function (c) { m.remove(c); }); var i = SOL.indexOf(S); if (i >= 0) SOL.splice(i, 1); } m.userData._sol = undefined; }
  window.CutCap = {forget: forget, look: function (c) { return BY_C[c] || null; }, set: function (v) { on = !!v; scan(); }, scan: function () { scan(); follow(); }, count: function () { return CAPS.filter(function (c) { return c.visible; }).length; },
    fields: function () { var n = 0; X.scene.traverse(function (m) { if (m.userData._fld && m.userData._fld.tex) n++; }); return n; }, field: function (m) { return m.userData._fld; }, queue: function () { return FQ.length; }};
  if (!start()) { var t = setInterval(function () { if (start()) clearInterval(t); }, 400); }
})();
