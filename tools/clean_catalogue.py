"""Make the public copy of Codex's catalogue from Codex's original records.

    python3 tools/clean_catalogue.py Study-35-rebuild.zip catalogue/

The input is Codex's Study XXXV rebuild package as it is in the project Drive
(SHA-256 below). The script reads its records/ folder and writes the public
copy. It changes three things and nothing else:

1. Links to an unauthorized online copy of Dietrich Bartel's Musica Poetica
   are removed, leaving the field empty. Where the link was a reading's only source, it becomes a
   citation of the book with that reading's printed pages. Everywhere else
   the printed page is already in its own field.
2. Links to Codex's private hosted apps are removed (decision 0016:
   addresses that grant access stay private).
3. The founder's grandfather is named by a designator, not by his family
   name for him (the founder, 2026-12-20).

Every changed field is listed in catalogue/CHANGES.json. The SQLite file is
vacuumed afterwards, so no removed text survives in its free pages. The
script then checks that none of the removed text is left anywhere.
"""

import csv
import hashlib
import io
import json
import re
import shutil
import sqlite3
import sys
import tempfile
import zipfile
from pathlib import Path

SOURCE_SHA256 = "1f9e5c42ce987d6c5f557815f9ccd52e73b964d1fca0ccbb0aaaa0ff6ea4761c"
BARTEL = ("Dietrich Bartel, Musica Poetica: Musical-Rhetorical Figures in German "
          "Baroque Music (University of Nebraska Press, 1997)")

BARTEL_COPY = re.compile(r"eclass\.uoa\.gr")
PRIVATE_APP = re.compile(r"chatgpt\.site")
DRIVE = re.compile(r"drive\.google\.com|docs\.google\.com")
NAME = re.compile(r"\bPapa\b")
FORBIDDEN = [(BARTEL_COPY, b"eclass.uoa.gr"), (PRIVATE_APP, b"chatgpt.site"),
             (DRIVE, b"drive.google.com"), (NAME, b"Papa")]

# The only passages that name him, and what each becomes.
NAME_EDITS = {
    "Jason credits his grandfather, Papa, for teaching him how to teach himself.":
        "Jason credits his grandfather for teaching him how to teach himself.",
    "Papa, at the desk,": "Jason's grandfather, at the desk,",
}


def pages(first, last):
    first, last = str(first), str(last)
    return f"p. {first}" if first == last else f"pp. {first}–{last}"


def is_url(value):
    return isinstance(value, str) and re.fullmatch(r"https?://\S+", value.strip()) is not None


def clean_value(value, context, changes, reading_pages=None):
    """Return the cleaned value of one field; record any change."""
    if not isinstance(value, str):
        return value
    new = value
    if BARTEL_COPY.search(value) or PRIVATE_APP.search(value) or DRIVE.search(value):
        if not is_url(value):
            raise ValueError(f"{context}: a link inside running text needs a rule: {value[:80]!r}")
        if reading_pages and BARTEL_COPY.search(value):
            new = f"{BARTEL}, {pages(*reading_pages)}"
        else:
            new = ""
    elif NAME.search(value):
        for old, repl in NAME_EDITS.items():
            new = new.replace(old, repl)
        if NAME.search(new):
            raise ValueError(f"{context}: an unlisted passage names him: {value[:80]!r}")
    if new != value:
        if BARTEL_COPY.search(value):
            was = "a link to the unauthorized copy of Bartel's book"
        elif PRIVATE_APP.search(value):
            was = "a link to a private hosted app"
        elif DRIVE.search(value):
            was = "a link to a Drive file"
        else:
            was = "a passage naming him by the family name"
        changes.append({"where": context, "was": was, "now": new})
    return new


def clean_sqlite(path, changes):
    con = sqlite3.connect(path)
    tables = [r[0] for r in con.execute("SELECT name FROM sqlite_master WHERE type='table'")]
    for table in tables:
        info = list(con.execute(f'PRAGMA table_info("{table}")'))
        cols = [c[1] for c in info]
        try:
            rows = con.execute(f'SELECT rowid, * FROM "{table}"').fetchall()
            keys = ["rowid"]
        except sqlite3.OperationalError:  # a WITHOUT ROWID table: use its primary key
            keys = [c[1] for c in sorted(info, key=lambda c: c[5]) if c[5]]
            rows = con.execute(f'SELECT {", ".join(chr(34) + k + chr(34) for k in keys)}, * FROM "{table}"').fetchall()
        where_sql = " AND ".join(f'"{k}"=?' for k in keys)
        for row in rows:
            key, values = row[:len(keys)], dict(zip(cols, row[len(keys):]))
            span = (values["first_page"], values["last_page"]) if table == "reading" else None
            label = ", ".join(f"{k} {v}" for k, v in zip(keys, key))
            for col, value in values.items():
                new = clean_value(value, f"Musica-Poetica.sqlite {table}.{col} ({label})", changes, span)
                if new != value:
                    con.execute(f'UPDATE "{table}" SET "{col}"=? WHERE {where_sql}', (new, *key))
            if table == "verses_31" and values.get("line") and NAME.search(values["line"]):
                # "Jason's grandfather, at the desk," has eight syllables, not five.
                con.execute(f'UPDATE "verses_31" SET syllables=? WHERE {where_sql}', (8, *key))
                changes.append({"where": f"Musica-Poetica.sqlite verses_31.syllables ({label})",
                                "was": values["syllables"], "now": 8})
    con.commit()
    problems = con.execute("PRAGMA integrity_check").fetchone()[0]
    if problems != "ok" or con.execute("PRAGMA foreign_key_check").fetchall():
        raise RuntimeError("SQLite checks failed")
    con.execute("VACUUM")
    con.close()


def clean_csv(path, changes):
    raw = path.read_bytes()
    text = raw.decode("utf-8")
    rows = list(csv.reader(io.StringIO(text, newline="")))
    header = [h.lstrip("\ufeff") for h in rows[0]]
    for i, row in enumerate(rows[1:], 2):
        record = dict(zip(header, row))
        span = (record["first_page"], record["last_page"]) if {"first_page", "last_page"} <= set(header) else None
        for j, value in enumerate(row):
            new = clean_value(value, f"{path.name} row {i} {header[j]}", changes, span)
            row[j] = new
    out = io.StringIO()
    csv.writer(out, lineterminator="\r\n").writerows(rows)
    path.write_bytes(out.getvalue().encode("utf-8"))


def clean_json(path, changes):
    raw = path.read_bytes()
    data = json.loads(raw)

    def walk(node, where):
        if isinstance(node, dict):
            span = (node["first_page"], node["last_page"]) if {"first_page", "last_page"} <= node.keys() else None
            for key, value in node.items():
                if isinstance(value, (dict, list)):
                    walk(value, f"{where}.{key}")
                else:
                    node[key] = clean_value(value, f"{where}.{key}", changes, span)
        elif isinstance(node, list):
            for k, value in enumerate(node):
                if isinstance(value, (dict, list)):
                    walk(value, f"{where}[{k}]")
                else:
                    node[k] = clean_value(value, f"{where}[{k}]", changes)

    walk(data, path.name)
    text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    path.write_bytes(text.encode("utf-8") + (b"\n" if raw.endswith(b"\n") else b""))


def clean_markdown(path, changes):
    text = path.read_text(encoding="utf-8")
    new = re.sub(r"\[([^\]]+)\]\(https://eclass\.uoa\.gr/[^)]*\)", r"\1", text)
    if new != text:
        changes.append({"where": path.name, "was": "markdown link to the unauthorized copy",
                        "now": "the link text, without the link"})
        path.write_text(new, encoding="utf-8")


def main(package, out):
    package, out = Path(package), Path(out)
    digest = hashlib.sha256(package.read_bytes()).hexdigest()
    if digest != SOURCE_SHA256:
        raise SystemExit(f"Unexpected input {digest}; expected Codex's Study XXXV package")
    if out.exists():
        raise SystemExit(f"{out} exists; give a new folder")
    changes = []
    with tempfile.TemporaryDirectory() as tmp, zipfile.ZipFile(package) as z:
        names = [n for n in z.namelist() if n.startswith("records/") and not n.endswith("/")]
        for name in names:
            target = Path(tmp) / name
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(z.read(name))
        records = Path(tmp) / "records"
        notation = records / "Notation-35.zip"
        with zipfile.ZipFile(notation) as nz:
            for name in nz.namelist():
                if name.endswith("/"):
                    continue
                target = records / "notation-35" / name
                target.parent.mkdir(parents=True, exist_ok=True)
                target.write_bytes(nz.read(name))
        notation.unlink()
        for path in sorted(records.rglob("*")):
            if path.suffix == ".sqlite":
                clean_sqlite(path, changes)
            elif path.suffix == ".csv":
                clean_csv(path, changes)
            elif path.suffix == ".json":
                clean_json(path, changes)
            elif path.suffix == ".md":
                clean_markdown(path, changes)
        for path in sorted(records.rglob("*")):
            if path.is_file():
                data = path.read_bytes()
                for _, needle in FORBIDDEN:
                    if needle in data:
                        raise SystemExit(f"{path.name} still contains {needle.decode()}")
        shutil.copytree(records, out)
    for change in changes:
        for _, needle in FORBIDDEN:
            if needle.decode() in json.dumps(change, ensure_ascii=False):
                raise SystemExit("The change log would repeat removed text")
    (out / "CHANGES.json").write_text(
        json.dumps({"source_sha256": SOURCE_SHA256, "changes": changes}, ensure_ascii=False, indent=1) + "\n",
        encoding="utf-8")
    print(f"{len(changes)} fields changed; written to {out}")


if __name__ == "__main__":
    main(*sys.argv[1:3])
