// Components for the musculoskeletal simulator, read by ../organparts.js. Part: [name, what and where, what it does,
// clinical, Wikimedia Commons image search (used only by tools/partsimg/fetch.py)].
window.ORGAN_PARTS = {
'Long bone': {aka:['Bone', 'Bones', 'Femur', 'Tibia', 'Humerus', 'Long bone'], sum:'A living organ of mineralised collagen with marrow, vessels and nerves; remodels continuously (about 10% of the skeleton a year).',
 pics:[['Compact bone histology', 'compact bone histology osteon'], ['Bone marrow', 'bone marrow biopsy histology']],
 groups:[
 ['Gross parts', [
  ['Diaphysis', 'Shaft: a tube of thick compact bone around the medullary cavity.', 'Resists bending and torsion.', 'Femoral shaft fractures can lose 1 to 1.5 L of blood; fat embolism after long-bone fractures.'],
  ['Metaphysis', 'Flared zone between shaft and growth plate, rich in trabecular bone and vessels.', 'Growth and remodelling.', 'Commonest site of osteomyelitis in children and of primary bone tumours (osteosarcoma).'],
  ['Epiphysis', 'End of the bone under articular cartilage.', 'Forms the joint.', 'Avascular necrosis of the femoral head after intracapsular hip fracture.'],
  ['Physis (growth plate)', 'Cartilage disc between epiphysis and metaphysis until skeletal maturity.', 'Lengthens bone by endochondral ossification.', 'Salter-Harris fractures; slipped capital femoral epiphysis in adolescents.', 'growth plate histology'],
  ['Periosteum', 'Fibrous outer layer and inner cambium of bone-forming cells; richly innervated.', 'Supplies blood, forms callus, anchors tendons.', 'Very pain-sensitive: why fractures hurt; thick in children (greenstick fractures, fast healing). Subperiosteal abscess.'],
  ['Endosteum', 'Thin cell layer lining the medullary cavity.', 'Bone formation and resorption from inside.'],
  ['Medullary cavity and marrow', 'Red marrow (blood-forming) in flat bones and long-bone ends of adults; yellow (fatty) marrow in shafts.', 'Haematopoiesis.', 'Intraosseous access in the proximal tibia or humerus when IV access fails; sternal or iliac crest marrow biopsy.', 'intraosseous access'],
  ['Nutrient artery and foramen', 'Main artery entering the shaft obliquely.', 'Supplies inner two thirds of cortex and marrow.', 'Can be mistaken for a fracture line on X-ray.'],
 ]],
 ['Microscopic structure', [
  ['Compact (cortical) bone', 'Dense bone, about 80% of skeletal mass.', 'Strength.', 'Thins with age and steroids.'],
  ['Osteon (Haversian system)', 'Concentric lamellae around a central canal with a vessel and nerve.', 'Structural unit of compact bone.', 'Remodelling units replace osteons after microdamage (stress fractures when outpaced).', 'osteon'],
  ['Volkmann canals', 'Transverse channels linking Haversian canals and periosteum.', 'Carry vessels across.'],
  ['Trabecular (cancellous) bone', 'Lattice of struts aligned along stress lines (Wolff law), filled with marrow.', 'Light strength; high turnover.', 'Lost first in osteoporosis: vertebral compression and distal radius fractures.', 'trabecular bone'],
  ['Lamellae and lacunae', 'Layers of collagen and hydroxyapatite with small spaces holding osteocytes.', 'Composite strength.'],
  ['Canaliculi', 'Tiny channels joining lacunae.', 'Let osteocytes communicate and get nutrients.'],
  ['Bone matrix', 'Type I collagen (about 30%) and hydroxyapatite mineral (about 70%).', 'Collagen gives toughness, mineral gives stiffness.', 'Osteogenesis imperfecta (collagen defect): brittle bones; osteomalacia (poor mineralisation).'],
 ]],
 ['Cells', [
  ['Osteoblasts', 'Cuboidal cells on bone surfaces.', 'Lay down osteoid and mineralise it; make alkaline phosphatase.', 'Raised ALP in healing fractures, Paget disease and metastases; teriparatide stimulates them.'],
  ['Osteocytes', 'Osteoblasts trapped in lacunae; the most numerous bone cells.', 'Sense strain, control remodelling (sclerostin, RANKL), regulate phosphate (FGF23).', 'Romosozumab blocks sclerostin.'],
  ['Osteoclasts', 'Large multinucleated cells in resorption pits (Howship lacunae), from monocytes.', 'Resorb bone with acid and enzymes.', 'Bisphosphonates and denosumab (anti-RANKL) inhibit them; giant cell tumour; hypercalcaemia of malignancy.', 'osteoclast histology'],
  ['Haematopoietic stem cells', 'In red marrow.', 'Make all blood cells.', 'Marrow failure, leukaemia; G-CSF mobilises stem cells.'],
 ]],
 ['Healing', [
  ['Haematoma and inflammation', 'Days 0 to 5.', 'Clot and inflammatory cells start repair.', 'NSAIDs may slow healing slightly; smoking and diabetes delay union.'],
  ['Soft callus', 'Weeks 1 to 3: fibrocartilage bridges the gap.', 'Stabilises the fracture.'],
  ['Hard callus', 'Weeks 3 to 12: woven bone replaces cartilage.', 'Clinical union.', 'Visible on X-ray; non-union if no progress by about 6 months.'],
  ['Remodelling', 'Months to years: woven bone becomes lamellar bone.', 'Restores shape.', 'Children remodel angulation well.'],
 ]],
]},

'Synovial joint': {aka:['Joint', 'Knee', 'Hip', 'Shoulder', 'Synovial joint', 'Knee joint', 'Hip joint'], sum:'Freely moving joint with cartilage-covered ends, a fibrous capsule lined by synovium, and lubricating synovial fluid.',
 pics:[['Knee joint opened', 'knee joint anatomy dissection'], ['Articular cartilage histology', 'hyaline cartilage histology articular']],
 groups:[
 ['Parts', [
  ['Articular (hyaline) cartilage', 'Smooth, avascular, 2 to 4 mm thick, in zones from surface to calcified layer.', 'Low-friction, load-spreading surface.', 'Cannot heal well: osteoarthritis wears it away (joint-space narrowing, osteophytes).', 'articular cartilage'],
  ['Subchondral bone', 'Bone plate under the cartilage.', 'Supports cartilage.', 'Sclerosis and cysts in osteoarthritis; bone bruises on MRI after twisting injuries.'],
  ['Joint capsule', 'Fibrous sleeve thickened into capsular ligaments.', 'Stability.', 'Capsular distension with effusion causes pain; septic arthritis needs urgent washout.'],
  ['Synovial membrane', 'Inner lining with macrophage-like (type A) and fibroblast-like (type B) cells.', 'Makes synovial fluid and clears debris.', 'Inflamed pannus in rheumatoid arthritis erodes cartilage and bone.', 'synovium histology'],
  ['Synovial fluid', 'Clear viscous fluid rich in hyaluronic acid and lubricin, normally under 4 mL in the knee.', 'Lubrication and cartilage nutrition.', 'Aspirate: WBC over 50,000 suggests septic arthritis; crystals (urate needle-shaped negatively birefringent; CPPD rhomboid positively birefringent).', 'synovial fluid crystals'],
  ['Intra-articular ligaments', 'E.g. cruciate ligaments of the knee, ligamentum teres of the hip.', 'Stability.', 'ACL rupture: pop, rapid haemarthrosis, positive Lachman.'],
  ['Menisci and labra', 'Fibrocartilage C-shapes (knee) or rims (hip, shoulder).', 'Deepen the joint, spread load.', 'Meniscal tears cause locking and joint-line tenderness; labral tears in recurrent dislocation.'],
  ['Bursae', 'Synovium-lined sacs where tendons or skin glide over bone.', 'Reduce friction.', 'Septic prepatellar or olecranon bursitis; bursae are distinct from the joint.'],
  ['Fat pads', 'Intracapsular but extrasynovial fat (e.g. Hoffa pad).', 'Fill space, cushion.', 'Elevated elbow fat pads (sail sign) indicate an occult fracture.'],
 ]],
 ['Joint types', [
  ['Hinge', 'Elbow, interphalangeal joints.', 'Flexion and extension.'],
  ['Ball and socket', 'Hip and shoulder.', 'Movement in all planes.', 'Shoulder trades stability for range: most dislocated large joint (usually anterior).'],
  ['Condylar and saddle', 'Knee (modified hinge), thumb carpometacarpal (saddle).', 'Two axes of movement.', 'Thumb base osteoarthritis is common.'],
  ['Pivot and plane', 'Atlantoaxial and radioulnar (pivot); intercarpal (plane).', 'Rotation or gliding.', 'Atlantoaxial instability in rheumatoid arthritis and Down syndrome: care with neck extension at intubation.'],
 ]],
]},

'Skeletal muscle': {aka:['Muscle', 'Muscles', 'Skeletal muscle', 'Quadriceps', 'Hamstrings', 'Deltoid', 'Biceps'], sum:'About 40% of body mass: bundles of long multinucleated fibres that contract when calcium lets actin and myosin slide.',
 pics:[['Skeletal muscle histology', 'skeletal muscle histology longitudinal striations'], ['Muscle cross-section', 'skeletal muscle cross section histology fascicles']],
 groups:[
 ['Organisation', [
  ['Epimysium and deep fascia', 'Dense sheath around the whole muscle; muscles grouped in fascial compartments.', 'Transmits force; contains muscle groups.', 'Compartment syndrome: pain out of proportion and on passive stretch; pressure over 30 mmHg or within 30 of diastolic: fasciotomy.'],
  ['Perimysium and fascicles', 'Sheath around bundles of fibres.', 'Carries vessels and nerves.', 'Perifascicular atrophy in dermatomyositis.'],
  ['Endomysium', 'Fine tissue around each fibre with capillaries.', 'Exchange with each fibre.', 'Inflammatory cells here in polymyositis.'],
  ['Muscle fibre (cell)', 'Cylinder up to 10 cm long with peripheral nuclei.', 'Contracts.', 'Rhabdomyolysis releases myoglobin and potassium: CK above 5x normal, AKI risk; fluids.', 'skeletal muscle fiber'],
  ['Myotendinous junction', 'Folded interface where fibres join tendon.', 'Transmits force.', 'Commonest site of strains (hamstrings).'],
 ]],
 ['Inside a fibre', [
  ['Myofibrils and sarcomeres', 'Repeating A and I bands between Z discs.', 'Shortening by sliding filaments.', 'Duchenne muscular dystrophy lacks dystrophin, which anchors the sarcomere to the membrane.'],
  ['Actin and myosin', 'Thin and thick filaments; troponin and tropomyosin regulate binding.', 'Force generation using ATP.', 'Rigor when ATP runs out (rigor mortis).'],
  ['T tubules and sarcoplasmic reticulum', 'Membrane infoldings next to calcium stores (triads; ryanodine receptor).', 'Excitation-contraction coupling.', 'Malignant hyperthermia: volatile anaesthetics or suxamethonium open faulty ryanodine receptors (rigidity, high CO2, fever): dantrolene.'],
  ['Mitochondria and myoglobin', 'Numerous in type I fibres.', 'Aerobic energy and oxygen storage.'],
  ['Satellite cells', 'Stem cells under the basal lamina.', 'Repair and growth.', 'ICU-acquired weakness: fast muscle loss (up to 2% a day); early mobilisation helps.'],
 ]],
 ['Fibre types and control', [
  ['Type I (slow oxidative)', 'Red, fatigue-resistant fibres.', 'Posture, endurance.'],
  ['Type II (fast glycolytic)', 'White, powerful, fatigue quickly.', 'Sprint and strength.', 'Lost preferentially with steroids and ageing.'],
  ['Motor unit', 'One motor neuron and all the fibres it supplies (10 to 1000s).', 'Unit of force grading.', 'Fasciculations when motor units fire spontaneously (ALS, suxamethonium).'],
  ['Muscle spindle and Golgi tendon organ', 'Stretch receptors in muscle and tension receptors in tendon.', 'Reflexes and proprioception.', 'Reflex hammer tests the spindle loop; hyperreflexia in upper motor neuron lesions.'],
 ]],
]},

'Tendons, ligaments and cartilage': {aka:['Tendon', 'Ligament', 'Cartilage', 'Achilles tendon', 'ACL', 'Meniscus'], sum:'Dense connective tissues: tendons join muscle to bone, ligaments join bone to bone, cartilage cushions and shapes.',
 pics:[['Tendon histology', 'tendon histology dense regular connective tissue'], ['Fibrocartilage histology', 'fibrocartilage histology']],
 groups:[
 ['Tendon and ligament', [
  ['Collagen fibres and fascicles', 'Parallel type I collagen bundles with crimp.', 'Tensile strength (a tendon can carry many times body weight).', 'Fluoroquinolones increase tendon rupture risk, especially Achilles in older adults on steroids.'],
  ['Tenocytes', 'Flattened fibroblasts between fibres.', 'Maintain the matrix.', 'Poor blood supply explains slow healing.'],
  ['Enthesis', 'Fibrocartilage insertion of tendon or ligament into bone.', 'Spreads stress at the bone junction.', 'Inflamed in spondyloarthritis (Achilles enthesitis); avulsion fractures in adolescents.'],
  ['Tendon sheath', 'Synovial sleeve around tendons at the wrist, hand and ankle.', 'Gliding.', 'Flexor sheath infection (Kanavel signs) needs urgent surgery; de Quervain tenosynovitis.'],
  ['Ligament', 'Similar to tendon but more elastin and less ordered collagen.', 'Joint stability and proprioception.', 'Sprain grades I to III; Ottawa rules decide ankle X-rays.'],
 ]],
 ['Cartilage types', [
  ['Hyaline cartilage', 'Glassy matrix of type II collagen and proteoglycans; chondrocytes in lacunae.', 'Joints, airway rings, costal cartilage, growth plates.', 'Calcified costal cartilage is common on X-ray.'],
  ['Fibrocartilage', 'Type I collagen bundles with rows of chondrocytes.', 'Discs, menisci, pubic symphysis, labra.', 'Strong under compression and shear.'],
  ['Elastic cartilage', 'Elastic fibres in the matrix.', 'Ear and epiglottis keep their shape.', 'Ear haematoma (cauliflower ear) needs draining.'],
  ['Chondrocytes and perichondrium', 'Cells maintain matrix; perichondrium nourishes non-articular cartilage.', 'Maintenance.', 'Articular cartilage has no perichondrium: limited repair.'],
 ]],
]},

'Intervertebral disc and spine': {aka:['Spine', 'Vertebra', 'Vertebrae', 'Intervertebral disc', 'Disc', 'Lumbar spine', 'Cervical spine'], sum:'33 vertebrae with 23 discs form a flexible column protecting the cord; most movement and most injuries occur in the cervical and lumbar regions.',
 pics:[['Lumbar spine MRI', 'lumbar spine MRI sagittal disc'], ['Vertebra', 'lumbar vertebra superior view']],
 groups:[
 ['Vertebra', [
  ['Vertebral body', 'Weight-bearing cylinder of trabecular bone.', 'Supports load.', 'Osteoporotic wedge fractures; metastases (breast, prostate, lung, kidney, thyroid) cause pain and cord compression.'],
  ['Pedicles and laminae', 'Pedicles join body to arch; laminae roof the canal.', 'Form the vertebral canal.', 'Pedicle screws in spinal fixation; laminectomy decompresses the canal.'],
  ['Facet joints', 'Synovial joints between articular processes.', 'Guide movement, share load.', 'Facet arthritis causes back pain; jumped facets in flexion-distraction injuries.'],
  ['Spinous and transverse processes', 'Levers for muscles and ligaments.', 'Movement and attachment.', 'Clay-shoveller fracture of C7 spinous process is stable.'],
  ['Three-column concept', 'Anterior (front half of body and disc), middle (back half and posterior ligament), posterior (arch and ligaments).', 'Classifies injury stability.', 'Two or more columns injured: unstable (burst and Chance fractures).'],
 ]],
 ['Disc', [
  ['Nucleus pulposus', 'Gel core rich in water and proteoglycans (dries with age).', 'Distributes load like a water cushion.', 'Herniates usually posterolaterally at L4/L5 or L5/S1: sciatica in the root below (L5 or S1).', 'nucleus pulposus'],
  ['Annulus fibrosus', 'Concentric rings of fibrocartilage with alternating fibre angles.', 'Contains the nucleus, resists twisting.', 'Annular tears allow herniation.'],
  ['Vertebral end plates', 'Cartilage layers above and below the disc.', 'Nutrient diffusion (the adult disc is largely avascular).', 'Schmorl nodes when nucleus pushes into the end plate; discitis spreads across end plates.'],
 ]],
 ['Ligaments and canal', [
  ['Anterior and posterior longitudinal ligaments', 'Along the front and back of the bodies.', 'Limit extension (ALL) and flexion (PLL).', 'Ossified PLL narrows the cervical canal.'],
  ['Ligamentum flavum', 'Elastic yellow ligament between laminae.', 'Keeps posture, recoils.', 'Felt as loss of resistance during epidural insertion; thickening causes spinal stenosis.'],
  ['Interspinous and supraspinous ligaments', 'Between spinous processes.', 'Limit flexion.', 'Tear in flexion-distraction injuries.'],
  ['Vertebral canal and foramina', 'Canal for the cord; intervertebral foramina for roots.', 'Protection and nerve exit.', 'Cervical myelopathy; foraminal stenosis causes radiculopathy.'],
 ]],
]},

'Skin': {aka:['Skin', 'Integument', 'Epidermis', 'Dermis'], sum:'Largest organ (about 2 m², 15% of body weight): a barrier, temperature regulator and sense organ.',
 pics:[['Skin histology', 'skin histology epidermis dermis'], ['Pressure ulcer', 'pressure ulcer stage']],
 groups:[
 ['Layers', [
  ['Stratum corneum', 'Outer layer of flat dead keratin-filled cells with lipids.', 'Water and microbial barrier.', 'Lost in burns and toxic epidermal necrolysis: fluid and heat loss, infection.'],
  ['Living epidermis', 'Basal, spinous and granular layers of keratinocytes; renews in about 4 weeks.', 'Barrier formation.', 'Skin tears in frail older patients; melanoma arises from melanocytes in the basal layer.', 'epidermis histology'],
  ['Dermoepidermal junction', 'Basement membrane with rete ridges.', 'Anchors epidermis.', 'Bullous pemphigoid splits here (tense blisters); pemphigus splits within the epidermis (flaccid).'],
  ['Papillary dermis', 'Loose upper dermis with capillary loops.', 'Nourishes epidermis.', 'Capillary refill time reflects flow here.'],
  ['Reticular dermis', 'Dense collagen and elastin with glands and follicles.', 'Strength and elasticity.', 'Deep partial-thickness burns reach here (need grafting if not healed in 3 weeks).'],
  ['Hypodermis (subcutaneous fat)', 'Fat lobules and septa.', 'Insulation, energy store, cushioning.', 'Subcutaneous injections (heparin, insulin); necrotising fasciitis spreads along the fascia below.'],
 ]],
 ['Cells and appendages', [
  ['Keratinocytes', 'Main epidermal cells.', 'Make keratin.'],
  ['Melanocytes', 'In the basal layer.', 'Make melanin for UV protection.', 'Melanoma: ABCDE changes.'],
  ['Langerhans cells', 'Dendritic cells in the epidermis.', 'Present antigens.'],
  ['Merkel cells and receptors', 'Merkel discs, Meissner and Pacinian corpuscles, free endings.', 'Touch, vibration, pressure, pain.'],
  ['Hair follicles and sebaceous glands', 'Pilosebaceous units.', 'Hair, sebum.', 'Folliculitis, line-site infections around hair.'],
  ['Eccrine and apocrine sweat glands', 'Eccrine everywhere (sympathetic cholinergic); apocrine in axilla and groin.', 'Thermoregulation (eccrine).', 'Anticholinergic toxicity: hot, dry skin.'],
  ['Pressure injury anatomy', 'Deep tissue over bony prominences (sacrum, heels) loses blood flow under pressure.', 'Concept.', 'Stage 1 (non-blanching redness) to stage 4 (bone or tendon exposed); turn and offload, nutrition.'],
 ]],
]},
};
