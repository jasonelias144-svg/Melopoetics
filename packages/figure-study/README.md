# Melopoetics

What can the next voice change and still answer the first one?

This first proposed experiment pairs a historical reading with two short passages. It measures which keys, spellings, durations, syllable counts and points of arrival agree. The sources, the measurements and the listener's interpretation have different places. A measurement never supplies an emotion label.

## Run the study

Use Python 3.11 or newer with the standard SQLite extension built with serialization support. No pip install, model, account, cloud service, network connection or notebook is needed. Run these from the checkout root on macOS or Linux.

```sh
python3 -m unittest discover -s tests -v
PYTHONPATH=src python3 -m melopoetics
PYTHONPATH=src python3 -m melopoetics --out study.sqlite
```

Without an output path the study runs in memory. The final command writes a new file and refuses to replace an existing one. The output stores the eight entries and seventeen historical accounts separately. It also holds five musical comparisons, the square and all 1,000 signed leap patterns.

## Try one difference at a time

* **A reply in Bach.** The alto opens D–A–F–D. The soprano replies A–D–C–A. Compare the first four sounding attacks in the two entries. The opening leap is narrowed by two semitones and the next descent compensates. The last interval remains a falling minor third.
* **Two keys or two names?** Play B flat down to D flat and B flat down to C sharp. Their equal-tempered keys coincide. Their written intervals do not. Keep both fields when importing music.
* **One vowel or four syllables?** Sing “sea” over the four pitches of the alto. Repeat as “The sea was new.” The keys and written durations are the same. The vocal articulation differs.
* **Two ways of finishing together.** Compare `kyrie` and `tides`. Vogt retains the duration of the final note. The later voice reaches it with the earlier one. Our octave canon halves every duration, even the last. Only the release is shared at the end.
* **The word square.** Read `examples/a-shore.json` across and down. Every answer is a phrase. Each address in the poem's walk names a row and a word, both counted from one. Every one of the 43 word occurrences and 144 letter positions belongs to exactly one line in the performance. The poem also has twelve letters per line.

In the SQLite shell, try the following.

```sql
SELECT id, description, measurements FROM pair WHERE id IN ('kyrie','tides');
SELECT author, work, rule FROM witness WHERE figure = 78;
SELECT exclusions, count(*) FROM leap GROUP BY exclusions;
SELECT line_no, group_concat(letter, '') FROM
  (SELECT line_no, letter FROM cell ORDER BY line_no, position) GROUP BY line_no;
```

## What is being compared

`examples/pairs.json` uses 24 ticks per quarter. A voice is a continuous sequence of untied attacks. Silence before the second part is represented by the pair's delay. The examples deliberately require the same number of attacks. The caller chooses which passages correspond. Spellings use ASCII sharps and flats in scientific pitch notation. The letter square has explicitly supplied word divisions and checks the crossing constraints independently of anyone's English vocabulary.

The leap enumeration follows Printz's eight directional families. Our demonstration starts at middle C on the white keys, with C3 and C6 as inclusive bounds. It marks tritones separately. This keeps 681 profiles. Change the scale or the range before drawing conclusions about a particular singer. The complete list remains queryable.

## Where the work could go next

Add a reader for MEI that preserves tied notes, text and enharmonic spelling. Keep a versioned record of each proposed passage match, its source, an alternative reading and the analyst who chose the alignment. Put voluntary observations in a separate private database. A listener should be able to hear and respond before seeing the proposed figure. Keep Well-Tempered Clavier Book II out of example selection and threshold development.

See [SOURCE.md](SOURCE.md) for the primary prints, the editorial boundaries and the proposed paths. The examples are small, self-contained transcriptions and new work. No book scans, conversation logs, recordings or listener data are required.

Made-by: Codex (AI)
