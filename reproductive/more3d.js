// Extra 3D anatomy for the reproductive simulator, pelvis (drawn by anat3d.js). Units cm; -x is the patient's right, +z front.
window.MORE3D = {unit: 1, minDist: 8, ready: 'Right inguinal ligament', groups: [
 {id: 'peri', name: 'Pelvic peritoneum', when: 'Uterus \\(body', items: [
  {n: 'Rectouterine pouch (pouch of Douglas)', type: 'sheet', kind: 'sheet', color: 0xf2c9b4, rows: [
    [[-2.2, 85.4, 8.2], [0, 85.8, 7.9], [2.2, 85.4, 8.2]],
    [[-1.7, 82.0, 6.9], [0, 81.8, 6.6], [1.7, 82.0, 6.9]],
    [[-1.7, 79.9, 5.9], [0, 79.6, 5.7], [1.7, 79.9, 5.9]],
    [[-1.9, 82.4, 4.9], [0, 82.6, 5.1], [1.9, 82.4, 4.9]],
    [[-2.2, 86.4, 4.5], [0, 86.8, 4.7], [2.2, 86.4, 4.5]]],
   what: 'The lowest point of the peritoneal cavity in a woman standing or lying: a pocket of peritoneum between the back of the uterus and upper vagina (posterior fornix) and the front of the rectum.', does: 'Where free fluid, blood and pus collect by gravity.', clin: 'Free fluid here on pelvic ultrasound (FAST pelvic view): ruptured ectopic pregnancy, ruptured ovarian cyst, pelvic abscess. Can be reached through the posterior vaginal fornix (culdocentesis) and felt on rectal or vaginal exam. Endometriosis often plants here (deep dyspareunia).'},
  {n: 'Vesicouterine pouch', type: 'sheet', kind: 'sheet', color: 0xf2c9b4, rows: [
    [[-2.2, 85.2, 12.8], [0, 85.4, 13.0], [2.2, 85.2, 12.8]],
    [[-1.8, 83.3, 11.4], [0, 83.1, 11.2], [1.8, 83.3, 11.4]],
    [[-2.2, 84.4, 10.4], [0, 84.6, 10.2], [2.2, 84.4, 10.4]]],
   what: 'Shallow peritoneal pocket between the front of the uterus and the dome of the bladder.', does: 'Lets the bladder fill and the uterus tilt without tearing the peritoneum.', clin: 'Opened at caesarean section to push the bladder down before the lower segment incision. Adhesions here make repeat caesareans harder.'}]},
 {id: 'ing', name: 'Inguinal canal', items: [
  {n: '{S} inguinal canal', sides: ['R', 'L'], mirrorX: true, kind: 'sheet', r: 0.5, caps: false, pts: [[-6.6, 87.2, 14.3], [-5.2, 85.4, 14.9], [-3.9, 83.4, 15.5], [-2.8, 81.8, 16.0]],
   what: 'Oblique tunnel about 4 cm long through the lower abdominal wall, just above the medial half of the inguinal ligament, from the deep ring to the superficial ring.', does: 'Carries the spermatic cord (or the round ligament of the uterus) and the ilioinguinal nerve.', clin: 'Indirect hernia: enters through the deep ring, lateral to the inferior epigastric artery, and can reach the scrotum. Direct hernia: pushes through the back wall medial to it (Hesselbach triangle).'},
  {n: '{S} deep inguinal ring', sides: ['R', 'L'], mirrorX: true, kind: 'ligament', r: 0.09, closed: true, caps: false, pts: [[-6.6, 87.75, 14.3], [-6.15, 87.2, 14.3], [-6.6, 86.65, 14.3], [-7.05, 87.2, 14.3]],
   what: 'Opening in the transversalis fascia about 1.5 cm above the midpoint of the inguinal ligament.', does: 'Entrance of the canal; the inferior epigastric artery runs just medial to it.', clin: 'Pressure over the deep ring controls an indirect hernia when the patient coughs (deep ring occlusion test).'},
  {n: '{S} superficial inguinal ring', sides: ['R', 'L'], mirrorX: true, kind: 'ligament', r: 0.09, closed: true, caps: false, pts: [[-2.8, 82.5, 16.1], [-2.25, 81.8, 16.1], [-2.8, 81.1, 16.1], [-3.35, 81.8, 16.1]],
   what: 'Triangular split in the external oblique aponeurosis just above and lateral to the pubic tubercle.', does: 'Exit of the canal into the scrotum or labium majus.', clin: 'Hernias that come out above and medial to the pubic tubercle are inguinal; below and lateral are femoral (higher strangulation risk).'}]},
 {id: 'peri2', name: 'Perineum', when: 'External anal sphincter', items: [
  {n: '{S} ischioanal fossa fat', sides: ['R', 'L'], mirrorX: true, type: 'nodes', kind: 'fat', at: [[[-3.6, 76.4, 4.6], [1.2, 1.6, 2.0]]],
   what: 'Wedge of fat either side of the anal canal, below the levator ani and inside the ischial tuberosity.', does: 'Lets the anal canal and rectum widen during defecation; carries the pudendal nerve and vessels in its side wall (pudendal canal).', clin: 'Ischioanal abscess: deep perianal pain and swelling, needs incision and drainage. The two fossae connect behind the anus, so infection can spread round (horseshoe abscess).'},
  {n: 'Anal cushions (internal haemorrhoidal plexus)', type: 'nodes', kind: 'mucosa', color: 0x8e2a4a, at: [[[0.55, 78.4, 4.0], [0.3, 0.55, 0.3]], [[-0.42, 78.4, 4.48], [0.28, 0.5, 0.28]], [[-0.42, 78.4, 3.52], [0.28, 0.5, 0.28]]],
   what: 'Three vascular pads in the upper anal canal at 3, 7 and 11 o\'clock (lithotomy).', does: 'Help seal the canal for continence.', clin: 'Haemorrhoids in pregnancy are common because of raised pelvic venous pressure and constipation.'}]}
]};
