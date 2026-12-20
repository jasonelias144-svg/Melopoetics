"""Build a fresh, inspectable SQLite experiment using just the standard library."""
import argparse
from collections import Counter
from contextlib import closing
import json
from pathlib import Path
import sqlite3

from . import Event, align, profiles, realise, trace_poem, read_square


SCHEMA = """
CREATE TABLE figure(number INTEGER PRIMARY KEY, name TEXT, question TEXT, source TEXT);
CREATE TABLE witness(figure INTEGER REFERENCES figure, author TEXT, work TEXT,
                     rule TEXT, caveat TEXT, PRIMARY KEY(figure,author,work));
CREATE TABLE cell(id INTEGER PRIMARY KEY, row_no INTEGER, col_no INTEGER, letter TEXT,
                  word_id TEXT, line_no INTEGER, position INTEGER, UNIQUE(line_no,position));
CREATE TABLE leap(id INTEGER PRIMARY KEY, first INTEGER, second INTEGER, third INTEGER,
                  notes TEXT, exclusions TEXT, UNIQUE(first,second,third));
CREATE TABLE pair(id TEXT PRIMARY KEY, figure INTEGER REFERENCES figure, description TEXT,
                  source TEXT, delay_ticks INTEGER, measurements TEXT);
CREATE TABLE tone(pair_id TEXT REFERENCES pair, voice INTEGER, ordinal INTEGER, midi INTEGER,
                  ticks INTEGER, syllable TEXT, spelling TEXT, PRIMARY KEY(pair_id,voice,ordinal));
"""


def load_examples(folder):
    def read(name):
        return json.loads((folder / name).read_text(encoding="utf-8"))
    return (read("a-shore.json"), read("figures-71-78.json"), read("pairs.json"))


def populate(db, data):
    square, figures, pairs = data
    path = trace_poem(square)
    words = read_square(square["across"])
    n = len(path)
    if len(square["across"]) != n or any(len(row) != n for row in path):
        raise ValueError("This score requires an n-by-n poem")
    cells = {cell: (key, char) for key, word in words.items()
             for cell, char in zip(word.cells, word.text)}
    q = db.execute
    q("PRAGMA foreign_keys=ON")
    db.executescript(SCHEMA)
    for line, row in enumerate(path, 1):
        for pos, cell in enumerate(row, 1):
            key, char = cells[cell]
            q("INSERT INTO cell VALUES (?,?,?,?,?,?,?)",
              (cell, cell // n + 1, cell % n + 1, char, key, line, pos))
    for f in figures:
        q("INSERT INTO figure VALUES (?,?,?,?)", (f["figure"], f["name"], f["question"], f["source"]))
        for w in f["writers"]:
            q("INSERT INTO witness VALUES (?,?,?,?,?)",
              (f["figure"], w["author"], w["work"], w["rule"], w["caveat"]))
    groups = Counter()
    for i, steps in enumerate(profiles(), 1):
        test = realise(steps)
        reason = " ".join(test["reasons"])
        q("INSERT INTO leap VALUES (?,?,?,?,?,?)", (i, *steps, " ".join(test["names"]), reason))
        groups[reason or "kept"] += 1
    for pair in pairs:
        voices = [[Event(**e) for e in pair[v]] for v in ("first", "reply")]
        result = align(*voices, delay=pair["delay"])
        q("INSERT INTO pair VALUES (?,?,?,?,?,?)",
          (pair["id"], pair["figure"], pair["description"], pair["source"],
           pair["delay"], json.dumps(result, separators=(",", ":"))))
        for v, part in enumerate(voices, 1):
            db.executemany("INSERT INTO tone VALUES (?,?,?,?,?,?,?)",
                           [(pair["id"], v, i, e.pitch, e.ticks, e.syllable, e.spelling)
                            for i, e in enumerate(part, 1)])
    if q("PRAGMA foreign_key_check").fetchall() or q("PRAGMA integrity_check").fetchone() != ("ok",):
        raise RuntimeError("Failed SQLite checks")
    return {"cells": len(cells), "word_tokens": len(words), "figures": len(figures),
            "accounts": q("SELECT count(*) FROM witness").fetchone()[0],
            "leaps": dict(groups), "pairs": len(pairs)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--examples", type=Path, default=Path("examples"))
    parser.add_argument("--out", type=Path, help="New SQLite file. Defaults to memory only.")
    args = parser.parse_args()
    with closing(sqlite3.connect(":memory:")) as db:
        with db:
            summary = populate(db, load_examples(args.examples))
        if args.out:
            # Create only after successful validation. Never replace a user's file.
            with args.out.open("xb") as dest:
                dest.write(db.serialize())
        print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
