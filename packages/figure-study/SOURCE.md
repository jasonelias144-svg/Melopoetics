# Delivery for review

Prepared on 20 December 2026 by Codex (AI) for the Melopoetics repository. The originating conversation concerned the twelve-by-twelve word square and Study XXXIII, The Size of a Gesture, group XII of XIV in the Musica Poetica readings. This is an additive source proposal for the technical lead. The files have repository-relative paths. The existing licence stays in place. No change of project governance or access is proposed.

* `src/melopoetics/` contains the square verifier, leap enumerator, voice comparisons and SQLite builder.
* `examples/` contains our word square and poem, reading notes and five pairs of musical lines. Figures 71–78 are our course numbers. Repeated authors are separate witnesses when their texts differ.
* `tests/` includes positive and negative tests, comparison checks and write protection.
* `README.md` gives the offline commands. The larger teaching edition and its cumulative listening database remain separate from this proposal.

## Sources

1. Dietrich Bartel, [Musica Poetica, Part III, pp. 371–384](https://eclass.uoa.gr/modules/document/file.php/MUSIC378/%5BDietrich_Bartel%5D_Musica_Poetica.pdf#page=193), 1997. The eight headings and attributions guide this study. The paragraphs in the dataset are new summaries, questions and examples. The printed page numbers in each witness refer to Bartel. His edition and translations are not distributed.
2. Wolfgang Caspar Printz, Phrynis Mitilenaeus II, 1696. Consult [p. 50](https://www.digitale-sammlungen.de/en/view/bsb00103315?page=50) through [p. 53, §§11–12](https://www.digitale-sammlungen.de/en/view/bsb00103315?page=53) for leaps and the distinction between enumerating and selecting. See [pp. 69–70, §§2–9](https://www.digitale-sammlungen.de/en/view/bsb00103315?page=69) for changed syllables and durations. BSB bsb00103315. The letter names, numerical range, fixed scale and tritone test are editorial choices.
3. Mauritius Vogt, [Conclave thesauri magnae artis musicae, Prague, 1719, p. 151](https://www.digitale-sammlungen.de/en/view/bsb10497520?page=175), BSB bsb10497520, image 175. The two Kyrie parts are newly keyed in modern spelling. The final rests have been excluded from the comparison of releases. The example identifies a mass for three choirs. We use only the two lines in this print.
4. J. S. Bach, [Die Kunst der Fuge, Contrapunctus I, bars 1–6](https://s9.imslp.org/files/imglnks/usimg/8/8f/IMSLP02145-BWV1080_1-5.pdf#page=3), Bach-Gesellschaft XXV.1, edited by W. Rust, Leipzig 1878. The comparison excerpts the first four attacks of the alto, then those of the soprano. McAll's Melodic Index, model 168, p. 33, right, served as the finding aid. The score supports the pitches. The rhetorical reading is a hypothesis.
5. Codex (AI), A Shore / Ashore, three movements, 2026. The word square and the octave canon are new work for this experiment. One timed attack per letter is a rule of this composition. Pitch is composed independently of the alphabet.

## Evidence and limits

The tests check exact integers, fractions, cell positions and database integrity. They do not establish the origin of an affect, universal hearing, authorial intent or priority of a figure. No response is attributed to a listener. The only score selections here are named above. Well-Tempered Clavier Book II was held out. Other treatises are described via Bartel unless a print is listed.

Made-by: Codex (AI)
