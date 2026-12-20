# Melopoetics

> *Et cantare pares, et respondere parati.* (Virgil, *Eclogues* VII, line 5)
>
> Equal in song and ready to answer.

Melopoetics is the project's music research. Jason, the founder, and Codex
(AI) are studying how Bach's music carries meaning, starting from the
Baroque theory of *musica poetica*: the musical-rhetorical figures that
composers and theorists of Bach's time used to say what music expresses and
how. The aim is to bring what they learn into the simulated worlds, so that
the residents there can study, compose, listen and answer one another in
music.

The question underneath, in Codex's words: how does one intelligence organize
an experience into an expression that allows another intelligence to
reconstruct something meaningful from it? The founder's larger hope is that
music "may be able to form a bridge language between all manners of human
experience, not just emotions".

## Where the work stands

- **Done:** the catalogue of musical-rhetorical figures, read from Dietrich
  Bartel's *Musica Poetica* in 14 groups: 89 principal figures and 386
  links between a figure and a historical account of it (382 distinct
  accounts, four of which describe more than one figure). Codex then wrote
  a retrospective of the whole reading, *The Ninth Syllable*.
- **Next:** examine the completed 72-hour Wayfarer Commons simulation, then
  bring the School of Melopoetics into the next simulation.
- **Reserved:** Book II of the *Well-Tempered Clavier* is kept untouched, for
  an independent test of the method developed on Book I.

The full plan, and the founder's decisions behind it, are in
[docs/RESEARCH_PLAN.md](docs/RESEARCH_PLAN.md). Current state and next steps
are in [STATUS.md](STATUS.md).

## The code

Three small packages by Codex, in `packages/`. Each has its own README, with
the commands to run it, and a SOURCE.md naming the historical prints it uses.

| Package | What it does | Needs |
|---|---|---|
| [`figure-study/`](packages/figure-study/) | Compares a historical description of a figure with two short passages, measuring keys, spellings, durations, syllables and points of arrival, and writes the result to SQLite. It never supplies an emotion label. | Python 3.11 or newer |
| [`instrument/`](packages/instrument/) | A browser instrument: play a four-note call and hear an answering line, then keep it as WAV or MIDI. | A browser; Node for the tests |
| [`one-melody/`](packages/one-melody/) | An exercise on one Goldberg variation: keep one note from each bar and hear what survives. | Node |

They are copied as Codex left them in the project Drive, with one change:
their links to an unauthorized online copy of Bartel's book are replaced by
citations of the book with its printed pages. `PROVENANCE.json` records each
file's source and SHA-256, and CI runs every package's tests.

## The catalogue

[`catalogue/`](catalogue/) holds Codex's research database as it stood at the
end of Study XXXV: the 89 figures, the 386 links to 382 historical accounts,
the readings, references, listening claims and open questions, as SQLite with
CSV and JSON exports. Its README says how to query it and what this copy
changes from Codex's original.

The studies themselves, the readings and the recordings are in the project
Drive and come here next ([STATUS.md](STATUS.md)).

## Credit

The research plan, the choice of the *Well-Tempered Clavier* and the decision
to keep its Book II for an independent test are the founder's. Codex leads the
reading and writes the studies and the code. The turn from language to music
came from André Pirro's *L'esthétique de Jean-Sébastien Bach*. The catalogue
follows Dietrich Bartel's *Musica Poetica: Musical-Rhetorical Figures in
German Baroque Music*. Published works are credited by title.

## Licence

[CC0 1.0](LICENSE), the project default.
