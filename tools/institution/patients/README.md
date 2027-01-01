# Who is the patient

One file for each simulator (`brain-sim.txt`, …). Page 1 of every guided lesson ("Meet your patient") and the line "Your patient: …" on all later pages come from here. After a change run `node tools/institution/build.mjs`; it writes `institution/patients/<simulator>.json` and stops at a mistake.

    id | who | what happened | medical history | on arrival
    = what the numbers say
    @ hr 124, bp 84/52, spo2 85, rr 18, temp 99.0

- **id**: the case id in the simulator.
- **who**: starts with the age: `71-year-old woman, retired bus driver`.
- **what happened**: a clear story in full sentences. The first sentence introduces the patient with age and a noun (man, woman, boy, girl, infant), before any "he" or "she". Say when the patient was last well if it matters.
- **medical history**: illnesses and drugs, and in one sentence why they matter here.
- **on arrival** (heading on the page: "At the bedside"): what is found, in full sentences. Use the clinical name of every score and pressure, with its abbreviation and its unit, where the patient first shows it: "a Glasgow Coma Scale (GCS) score of 8 of 15", "an NIH Stroke Scale (NIHSS) score of 14 of 42", "a mean arterial pressure (MAP) of 58 mmHg", "the intracranial pressure (ICP)", "the systolic pressure (the upper number)". After that the short name is enough (GCS score, MAP, ICP). Alex, 2026-12-30: "mean or map?"
- **= what the numbers say**: explains pulse, pressure, oxygen, breathing, temperature and sugar of this patient: what is off, why, and the trap or the clue. The table with the numbers itself is made from the case.
- **@ measurements** (optional): replaces numbers of the table on page 1. Use it where the simulator starts with other numbers than the story tells, or where the story gives a temperature that the simulator does not know. Any of `hr bp spo2 rr temp glu`. `none` leaves a row out, `hr 0` shows "No heartbeat", `bp 0/0` "No pressure", `rr 0` "No breathing". The notes that depend on a measurement of the patient (`pt:`) use these numbers too.

Style: short, plain, professional sentences for a reader who knows nothing yet. No dashes, no arrows, no clipped notes, no "Doctors call this …". The numbers must be the ones of the case.

Weight and flow (Alex, 2026-12-31: "very heavy (need exact weight)", "some of these sentences are hard to read no flow"):

- Never "very heavy", "overweight" or "very thin" alone. Give the height, the weight in pounds (kg) and the body mass index (BMI), and say what is usual: "He is 5 feet 10 inches tall and weighs 231 pounds (105 kg), which gives a body mass index (BMI) of 33; obesity begins at 30."
- No rows of short sentences that hold one fact each ("He is … He has … He takes …"). Join what belongs together (because, which, although, while, so), change the length of the sentences, and let each one lead to the next.

The build prints which simulators still have cases without an introduction. Those lessons work without it: page 1 then shows the text of the simulator.
