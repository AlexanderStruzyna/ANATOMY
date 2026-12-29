# Who is the patient

One file for each simulator (`brain-sim.txt`, …). Page 1 of every guided lesson ("Meet your patient") and the line "Your patient: …" on all later pages come from here. After a change run `node tools/institution/build.mjs`; it writes `institution/patients/<simulator>.json` and stops at a mistake.

    id | who | what happened | medical history | on arrival
    = what the numbers say

- **id**: the case id in the simulator.
- **who**: starts with the age: `71-year-old woman, retired bus driver`.
- **what happened**: a clear story in full sentences. The first sentence introduces the patient with age and a noun (man, woman, boy, girl, infant), before any "he" or "she". Say when the patient was last well if it matters.
- **medical history**: illnesses and drugs, and in one sentence why they matter here.
- **on arrival**: what is found, in full sentences. Explain a score the first time ("a coma score (GCS) of 8 of 15").
- **= what the numbers say**: explains pulse, pressure, oxygen, breathing, temperature and sugar of this patient: what is off, why, and the trap or the clue. The table with the numbers itself is made from the case.

Style: short, plain, professional sentences for a reader who knows nothing yet. No dashes, no arrows, no clipped notes, no "Doctors call this …". The numbers must be the ones of the case.

The build prints which simulators still have cases without an introduction. Those lessons work without it: page 1 then shows the text of the simulator.
