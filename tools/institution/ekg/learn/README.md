# The steps of "Learn" in the EKG section

One file for a group of rhythms, `=== <rhythm>` for each. The same words are used twice: in the heart simulator (EKG tab, Learn), where every step has its
own look at the cut-open heart and its own piece of the strip, and as pages in the rhythm lesson. `node tools/institution/build.mjs` checks them and writes
`heart/ekgsteps.js` (raise its stamp). A rhythm without an entry gets simple steps from the words of the library (`heart/ekglearn.js`, `auto`).

```
=== svt
## An early beat falls into the gap | node | fast!=Closed: still asleep ; slow=Open        title | view of the heart | names on it
strip: avnrt early:p-.02 early:q 11                                                       what the strip plays
mark: n4:p n4:q ; early:p early:q                                                         what is pointed out on the strip
Now a spot in the atrium fires too early ...                                              words, a new line = a new paragraph, "- " = a list
ekg: Compare the two yellow brackets ...                                                  what to see on the strip
why: Two things have now come together ...                                                the reason behind it
```

- **View**: `front` (closed heart), `four` (four chambers), `right` (right heart opened), `node` (AV node from close by), `sa` (sinus node from close by: it
  fills with light as it charges up, fires, and the wave leaves through its bridges), `left`, `ring` (both atria from below), `path` (four chambers, cut along an
  extra pathway), `back` (closed heart from behind: both atria and the lung veins), `pouch` (left atrium without its roof, with the appendage). Defined in `heart/ekgstage.js`.
- **Names**: `place=Text`, `place*=Text` a beat starts here, `place!=Text` the way is closed here. Places: sa node fast slow his cs ra la rv lv hira low
  lefta rvot wall apex tv mv ap svc sept rbb lbb vein (mouth of the upper left lung vein) isth (the narrow bridge of flutter) pouch clot (these two only in the view `pouch`).
  The sinus node (`sa`) can only be seen in the views right, front and sa; the build stops when a step names it in another one. In the view `sa` also exit (the bridges; `exit!=` shows a cross while a wave is stuck there) vagus symp (the two
  nerves, drawn only when the step names them; `*=` hard at work, `!=` switched off, without a sign as the rate tells) artery coat (the sleeve), and the tips of the pacing wires: wa (right atrium) wv (right ventricle) wi wl (the two wires of a
  pacemaker for both ventricles). On a phone only the words before ":" are shown, so put the short name first.
- **strip**: `<rhythm or story> <from> <to> <seconds>`, or `<rhythm> live [real|half|slow]` for a strip that runs. Times are marks of a beat: `p` start of
  the P wave, `q` start and `e` end of the QRS, `t` peak of the T wave, `n` the next QRS, plus or minus seconds. In a story (`heart/ekgstory.js`) the beat
  comes first: `early:p`. In a normal rhythm a letter in front picks the beat: `p` one with P wave and QRS, `q` one with QRS, `P` a P wave without QRS,
  `odd` the beat that makes the rhythm, `p1` `p2` `p3` a beat that starts low, on the left or high in the atria (wap, mat). A beat without a QRS has no `n`: use `p` plus seconds.
  `s` is a spike of a pacer, or the shock itself (`z:s`).
  Stories: avnrt faint speedup breath rescue saweck endings (one early beat, three endings) afstart (a burst from a lung vein, atrial fibrillation, and its end)
  deficit (fast atrial fibrillation with beats that make no pulse) uncover (flutter, then adenosine) oneone (every wave of a flutter gets through);
  shocks: syncvt (ventricular tachycardia v1 v2 …, the shock z, beats with a pulse r1 r2 …) nopulse (the same, but the beats e1 e2 … make no pulse) syncaf (c1 …, z, r1 …) slowaf (c1 …, z, slow beats b1 b2 b3, then the pads: s1 k1 k2 …);
  pads: capture (own beats o1 …, spikes without an answer s1 to s6, then k1 to k8 with an answer) falsecap (o1 …, spikes s1 … whose trace looks like a beat) nomech (k1 … electrical capture without a pulse).
  Behind it: `pulse`, `cell` (the charge of the sinus node as a curve under the strip), `meas`, `lad`, `v1`, `near` (large paper, for one beat).
- **mark**: `from to Words` draws a bracket with the time (`from to =Words` only the words), `at > Words` an arrow. Several marks in one line, with `;` between them.
  `strip:`, `mark:`, `ekg:`, `why:` and `go:` stand only once in a step.
- **go**: `rhythm | words`: a button to the steps of another rhythm.
- **Sources**: `[code]` right behind a number or a claim; the codes are in `../../notes/sources.txt`. Open the source before you use it.

How to write: for somebody who has never seen an EKG. Whole sentences, one idea in each. Every sign on the strip gets its reason in the heart. No "he" or
"she" (there is no patient here), no "doctors call this", no word that was not explained before.
