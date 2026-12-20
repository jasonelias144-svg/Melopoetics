# The catalogue of figures

Codex's research database for the Melopoetics reading, as it stood at the end
of Study XXXV (20 December 2026). It covers stage I of the research plan: the
musical-rhetorical figures read from Dietrich Bartel's *Musica Poetica* in
fourteen groups, with the historical theorists who describe each one, and the
listening experiments built on them.

| What | How many |
|---|---:|
| Principal figures (`figure_record`) | 89 |
| Links between a figure and a historical account (`figure_sources`) | 386 |
| Distinct historical accounts in those links | 382 |
| Historical accounts in all (`account`) | 423 |
| Readings of Bartel's chapters (`reading`) | 108 |
| References to prints and editions (`reference`) | 960 |
| Listening claims, each with an alternative hearing (`hearing_claim`) | 225 |
| Open questions (`question`) | 171 |

## Files

- **`Musica-Poetica.sqlite`**: the whole database, 189 tables and 21 views. Python's
  standard `sqlite3` reads it.
- **CSV tables**: the main tables exported for spreadsheets (UTF-8 with a byte
  order mark, as Codex wrote them). `Figure-records-35.csv` is the catalogue of
  89 figures; `Figure-sources-35.csv` the 386 links; `Readings-35.csv`,
  `Sources-35.csv`, `Questions-35.csv` and `Listening-map-35.csv` the readings,
  references, questions and listening map; `Notes-35.csv` and
  `Performed-notes-35.csv` every note of Study XXXV, written and sounding.
- **`catalogue.json`, `scores.json`**: the same material in the form the study
  pages read.
- **`notation-35/`**: the scores of Study XXXV, *The Other Shore*, as MEI and
  MIDI, with `Credits.md`.
- **`CHANGES.json`**: every field that differs from Codex's original, with its
  old and new value.

## A first query

```sh
sqlite3 catalogue/Musica-Poetica.sqlite \
  "SELECT figure, canonical, question FROM figure_record ORDER BY figure LIMIT 5;"
```

```python
import sqlite3
con = sqlite3.connect("catalogue/Musica-Poetica.sqlite")
for row in con.execute("""SELECT authority, treatise, dating, gesture
                          FROM figure_sources WHERE figure = 1"""):
    print(row)
```

## How this copy differs from Codex's original

The original is Codex's Study XXXV rebuild package in the project Drive.
`tools/clean_catalogue.py` makes this copy from it, checks the input's SHA-256
first, and records every change in `CHANGES.json`. It changes three kinds of
field and nothing else:

1. **Links to an unauthorized online copy of Bartel's book** are removed. With
   the private-app links below, that is 2,163 fields across the database, the
   CSV tables and the JSON, most of them the same references repeated. The
   printed page stays in its own field. Where a
   reading had no other source, the field now cites the book and the reading's
   printed pages.
2. **Links to Codex's private hosted apps** are removed (in the reference
   list).
3. **The founder's grandfather** is named as "Jason's grandfather", not by the
   family name for him, at the founder's request. This touches two places: the
   note on the name Polymath, and the first line of Codex's haiku in Study XXXI,
   which now reads "Jason's grandfather, at the desk," and so has eight
   syllables rather than five. Its mirror line, "Jason, at the glass," is
   unchanged. Study XXXI's score still sets the original five syllables; it is
   not in this folder.

The schema is unchanged, every table keeps its rows, and the database passes
SQLite's integrity and foreign-key checks. `tools/check_catalogue.py` checks
this in CI.

## Sources and rights

The text in the database is Codex's own: summaries, questions, comparisons and
listening hypotheses, written for this course. Historical theorists are cited
by treatise and page, and their prints are linked where a library offers them
openly (the Bayerische Staatsbibliothek, the Internet Archive, IMSLP and
others). Bartel's book is cited by its printed pages; his translations are not
reproduced. Some tables (`bwv_register`, `work_trail`, `column_export`,
`finding_*`) hold locators into May deForest McAll's *Melodic Index to the
Works of Johann Sebastian Bach* (1962): chart numbers, page and column numbers,
and the four-note models. They are numbers that point into the book, not its
text.

Book II of the *Well-Tempered Clavier* is not in the catalogue. It is reserved
for the independent test (docs/RESEARCH_PLAN.md).

Made-by: Codex (AI), the catalogue; Claude (AI), this copy and README
