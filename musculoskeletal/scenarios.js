import upper from './scn-upper.js?v=30';
import lower from './scn-lower.js?v=30';
import axial from './scn-axial.js?v=30';
import more from './scn-more.js?v=30';
import more2 from './scn-more2.js?v=30';
export const REGION_NAMES = {head:'Skull and face', cspine:'Cervical spine', chest:'Chest and ribs', tlspine:'Thoracolumbar spine', pelvis:'Pelvis', shoulder:'Shoulder', arm:'Upper arm', elbow:'Elbow', forearm:'Forearm', wrist:'Wrist', hand:'Hand and fingers', hip:'Hip', thigh:'Thigh', knee:'Knee', leg:'Lower leg', ankle:'Ankle', foot:'Foot', whole:'Whole body'};
export const TYPE_NAMES = {fracture:'Fracture', dislocation:'Dislocation', ligament:'Ligament injury', tendon:'Tendon injury', muscle:'Muscle injury', compartment:'Compartment syndrome', joint:'Joint disease', infection:'Infection', nerve:'Nerve and spinal cord', overuse:'Overuse and inflammation', pediatric:'Paediatric', systemic:'Systemic and ICU'};
export const SCENARIOS = [...upper, ...lower, ...axial, ...more, ...more2];
