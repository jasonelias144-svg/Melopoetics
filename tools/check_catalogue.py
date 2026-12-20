"""Check the public catalogue (catalogue/).

    python3 tools/check_catalogue.py

1. The SQLite file passes integrity and foreign-key checks.
2. The counts the README states still hold.
3. No file in the repository contains a link to the unauthorized copy of
   Bartel's book, a private app address, a Drive link, or the family name the
   founder asked us not to use.
"""

from pathlib import Path
import sqlite3
import sys

ROOT = Path(__file__).resolve().parents[1]
FORBIDDEN = [b"eclass.uoa.gr", b"chatgpt.site", b"drive.google.com", b"docs.google.com", b"Papa"]
EXPECTED = {
    "SELECT count(*) FROM figure_record": 89,
    "SELECT count(*) FROM figure_sources": 386,
    "SELECT count(DISTINCT account_id) FROM figure_sources": 382,
    "SELECT count(*) FROM account": 423,
    "SELECT count(*) FROM reading": 108,
    "SELECT count(*) FROM reference": 960,
    "SELECT count(*) FROM hearing_claim": 225,
}
SKIP = {".git"}
SELF = {Path(__file__).resolve(), (ROOT / "tools" / "clean_catalogue.py").resolve()}


def main() -> int:
    problems = []
    con = sqlite3.connect(f"file:{ROOT / 'catalogue' / 'Musica-Poetica.sqlite'}?mode=ro", uri=True)
    if con.execute("PRAGMA integrity_check").fetchone()[0] != "ok":
        problems.append("SQLite integrity check failed")
    if con.execute("PRAGMA foreign_key_check").fetchall():
        problems.append("SQLite foreign-key check failed")
    for query, want in EXPECTED.items():
        got = con.execute(query).fetchone()[0]
        if got != want:
            problems.append(f"{query}: {got}, expected {want}")
    files = 0
    for path in ROOT.rglob("*"):
        if not path.is_file() or SKIP & set(path.relative_to(ROOT).parts) or path.resolve() in SELF:
            continue
        files += 1
        data = path.read_bytes()
        for needle in FORBIDDEN:
            if needle in data:
                problems.append(f"{path.relative_to(ROOT)} contains {needle.decode()}")
    for line in problems:
        print(line)
    print(f"catalogue checks: {len(EXPECTED)} counts, {files} files scanned, {len(problems)} problems")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
