"""All tests run offline from the repository root using unittest."""
from copy import deepcopy
from itertools import chain
from pathlib import Path
import os
import sqlite3
import subprocess
import sys
import tempfile
import unittest

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))
from melopoetics import Event, align, profiles, realise, read_square, trace_poem
from melopoetics.__main__ import load_examples, populate

DATA = load_examples(ROOT / "examples")
SQUARE = DATA[0]


def case(key):
    pair = next(e for e in DATA[2] if e["id"] == key)
    return align(*[[Event(**e) for e in pair[v]] for v in ("first", "reply")], delay=pair["delay"])


class Voices(unittest.TestCase):
    def test_bach_relative_reply(self):
        r = case("fifth")
        self.assertEqual(r["changed_intervals"], [1, 2])
        self.assertIsNone(r["constant_transposition"])
        self.assertEqual(r["common_ratio"], "1")

    def test_same_keys_different_spelling(self):
        r = case("spelling")
        self.assertTrue(r["same_keys"])
        self.assertFalse(r["same_spelling"])
        self.assertIsNone(align([Event(60, 1)], [Event(60, 1)])["same_spelling"])

    def test_underlay(self):
        r = case("underlay")
        self.assertTrue(r["same_keys"])
        self.assertEqual(r["common_ratio"], "1")
        self.assertEqual(r["syllables"], [1, 4])

    def test_kyrie_common_attack(self):
        r = case("kyrie")
        self.assertEqual(r["duration_ratios"], ["1/2"] * 6 + ["1"])
        self.assertEqual(r["last_attacks"], [144, 144])
        self.assertEqual(r["ends"], [168, 168])
        self.assertIsNone(r["common_ratio"])

    def test_tides_only_release(self):
        r = case("tides")
        self.assertEqual(len(r["duration_ratios"]), 144)
        self.assertEqual(r["common_ratio"], "1/2")
        self.assertEqual(r["constant_transposition"], 12)
        self.assertEqual(r["last_attacks"], [1716, 1722])
        self.assertEqual(r["ends"], [1728, 1728])

    def test_bad_pairs(self):
        with self.assertRaises(ValueError):
            align([], [])
        with self.assertRaises(ValueError):
            align([Event(64, 12)], [Event(64, 12), Event(62, 12)])
        with self.assertRaises(ValueError):
            Event(64, 0)
        with self.assertRaises(ValueError):
            Event(128, 1)


class BothDirections(unittest.TestCase):
    def test_cell_cover(self):
        self.assertEqual(len(read_square(SQUARE["across"])), 43)
        paths = trace_poem(SQUARE)
        self.assertEqual([len(line) for line in paths], [12] * 12)
        self.assertEqual(sorted(chain.from_iterable(paths)), list(range(144)))

    def test_down_and_across(self):
        raw = [s.replace(" ", "") for s in SQUARE["across"]]
        self.assertEqual(len(set(raw)), 12)
        self.assertEqual(raw, list(map("".join, zip(*raw))))
        self.assertEqual(len(SQUARE["down_clues"]), 12)
        self.assertEqual(len(set(SQUARE["across_clues"] + SQUARE["down_clues"])), 24)
        read_square(["AN", "TO"], ["AT", "NO"])

    def test_bad_crossing(self):
        with self.assertRaisesRegex(ValueError, "Crossing"):
            read_square(["AN", "TO"])
        for rows in [[], ["A", "I"], ["A B", "BE!"]]:
            with self.assertRaises(ValueError):
                read_square(rows)

    def test_no_recycling_even_of_identical_words(self):
        data = deepcopy(SQUARE)
        data["walk"][0][1] = "4.1"  # also SEA
        with self.assertRaisesRegex(ValueError, "spend every cell"):
            trace_poem(data)
        data = deepcopy(SQUARE)
        data["poem"][0] = "The sky was new."
        with self.assertRaisesRegex(ValueError, "disagree"):
            trace_poem(data)


class Printz(unittest.TestCase):
    def test_printz_8_by_125(self):
        shapes = list(profiles())
        self.assertEqual(len(shapes), 1000)
        self.assertEqual(len(set(shapes)), 1000)
        self.assertEqual(shapes[0], (3, -3, 3))
        self.assertEqual(shapes[-1], (-8, -8, -8))
        self.assertEqual(len({tuple(x > 0 for x in s) for s in shapes}), 8)

    def test_range_and_tritone_are_independent(self):
        self.assertEqual(sum(not realise(s)["reasons"] for s in profiles()), 681)
        self.assertEqual(realise((8, 8, 8))["reasons"], ["register"])
        self.assertEqual(realise((4, 4, 3), start=29)["reasons"], [])
        self.assertIn("tritone", realise((4, -4, 3), start=31)["reasons"])
        self.assertEqual(realise((5, -3, -3), start=29)["names"], ["D4", "A4", "F4", "D4"])
        with self.assertRaises(ValueError):
            realise((2, 4, 5))


class Persistence(unittest.TestCase):
    def test_database(self):
        db = sqlite3.connect(":memory:")
        self.addCleanup(db.close)
        info = populate(db, DATA)
        self.assertEqual((info["figures"], info["accounts"], info["pairs"]), (8, 17, 5))
        self.assertFalse(db.execute("PRAGMA foreign_key_check").fetchall())

    def test_fresh_output_only(self):
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "study.sqlite"
            args = [sys.executable, "-m", "melopoetics", "--out", str(path)]
            env = {**os.environ, "PYTHONPATH": str(ROOT / "src")}
            subprocess.run(args, cwd=ROOT, env=env, capture_output=True, check=True)
            data = path.read_bytes()
            self.assertTrue(data.startswith(b"SQLite format 3"))
            p = subprocess.run(args, cwd=ROOT, env=env, capture_output=True)
            self.assertNotEqual(p.returncode, 0)
            self.assertEqual(data, path.read_bytes())


if __name__ == "__main__":
    unittest.main()
