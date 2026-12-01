// Real examples of each treatment (post-operative X-rays and clinical photos) from Wikimedia Commons, shown in the treatment guide
export const TXPIC = {
"nail": [
{
"src": "img/tx-nail-tx-nail-2.jpg",
"d": "Post-operative X-rays of the thigh (2A) and shin (2B) of a child with brittle bones: telescoping rods run down the centre of each bone.",
"a": "Prateek Behera﻿, John A. Santoshi﻿, Nikku M. Geevarughese﻿, Umesh Kumar K. Meena",
"l": "CC BY 4.0",
"u": "https://commons.wikimedia.org/wiki/File:Two_postoperative_radiographs_of_a_patient_who_underwent_rodding_surgery_for_osteogenesis_imperfecta.png",
"m": "oi|osteogenesis|brittle"
},
{
"src": "img/tx-nail-tx-nail-6.jpg",
"d": "A proximal femoral nail, used for hip fractures near the trochanter: the rod goes down the thigh bone and the large screw goes up the femoral neck into the ball.",
"a": "Bullenwächter",
"l": "CC BY 3.0",
"u": "https://commons.wikimedia.org/wiki/File:Proximal_femur_nail.jpg",
"r": [
"hip"
]
},
{
"src": "img/tx-nail-tx-nail-3.jpg",
"d": "An intramedullary nail before insertion. The holes near each end take the locking screws that stop the bone rotating or shortening.",
"a": "Hentsch",
"l": "Public domain",
"u": "https://commons.wikimedia.org/wiki/File:AntegradeFemurnagel.jpg"
}
],
"kwire": [
{
"src": "img/tx-kwire-tx-kwire-7.jpg",
"d": "X-ray of a hand fracture held with Kirschner wires (K-wires) passed through the skin.",
"a": "National Museum of  Health and Medicine",
"l": "CC BY 2.0",
"u": "https://commons.wikimedia.org/wiki/File:AP_radiograph_of_hand_fracture_stabilization_with_Kirschner_wires_(MIS_08-1948-333),_National_Museum_of_Health_and_Medicine_(3718447890).jpg",
"r": [
"hand",
"wrist"
]
}
]
};
// pick the example that fits this scenario: entries with r need the same body region, entries with m need the scenario to match
export function txPic(k, s) {
  const list = TXPIC[k] || [];
  return list.find(x => (!x.r || (s && x.r.includes(s.r))) && (!x.m || (s && new RegExp(x.m, 'i').test(s.id + ' ' + s.t)))) || null;
}
