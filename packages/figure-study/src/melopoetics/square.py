"""A filled grid and a performance are two readings of the same characters."""
from dataclasses import dataclass
import re


@dataclass(frozen=True)
class Word:
    text: str
    cells: tuple[int, ...]  # zero-based, row major


def read_square(across: list[str], down: list[str] | None = None) -> dict[str, Word]:
    """Verify each crossing independently. Omitting down requests a symmetric square.

    Each clue is a line of ASCII words. Dots in addresses separate one-based
    line and word numbers. The two readings may have different word boundaries.
    """
    if not across:
        raise ValueError("Empty grid")
    n = len(across)
    across_words = {}
    for transpose, lines in enumerate((across, across if down is None else down)):
        if len(lines) != n:
            raise ValueError("A square needs as many columns as rows")
        letters = [""] * (n * n)
        for i, row in enumerate(lines):
            if not re.fullmatch("[a-zA-Z]+( [a-zA-Z]+)*", row):
                raise ValueError(f"Expected space-separated words in {row!r}")
            if len(row.replace(" ", "")) != n:
                raise ValueError(f"Line {i + 1} must have {n} letters")
            start = 0
            for j, token in enumerate(row.upper().split()):
                stop = start + len(token)
                cells = tuple((p * n + i if transpose else i * n + p)
                              for p in range(start, stop))
                for cell, letter in zip(cells, token, strict=True):
                    letters[cell] = letter
                if not transpose:
                    across_words[f"{i + 1}.{j + 1}"] = Word(token, cells)
                start = stop
        if not transpose:
            board = letters
        elif board != letters:
            pos = next(i for i, (a, b) in enumerate(zip(board, letters)) if a != b)
            raise ValueError(f"Crossing at row {pos // n + 1}, column {pos % n + 1}")
    return across_words


def trace_poem(data: dict) -> list[list[int]]:
    """Match entire tokens and reject the reuse of even a repeated word's cells."""
    words = read_square(data["across"], data.get("down"))
    path = []
    for line, keys in zip(data["poem"], data["walk"], strict=True):
        tokens = [words[key] for key in keys]
        if not line.isascii() or re.search(r"[^a-zA-Z ,.!?'\-]", line):
            raise ValueError("Unsupported character in performance text")
        if re.findall("[A-Z]+", line.upper()) != [word.text for word in tokens]:
            raise ValueError(f"Text and word path disagree in {line!r}")
        path.append([cell for word in tokens for cell in word.cells])
    if sorted(cell for line in path for cell in line) != list(range(len(data["across"])**2)):
        raise ValueError("The poem must spend every cell exactly once")
    return path
