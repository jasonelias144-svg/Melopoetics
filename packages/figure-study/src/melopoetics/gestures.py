"""Describe differences without inferring intentions or predicting a listener's feelings."""
from dataclasses import dataclass
from fractions import Fraction
from itertools import product


@dataclass(frozen=True)
class Event:
    pitch: int  # MIDI number, deliberately distinct from written spelling
    ticks: int  # positive, same units in both voices
    syllable: str = ""
    spelling: str = ""

    def __post_init__(self):
        if type(self.pitch) is not int or not 0 <= self.pitch < 128:
            raise ValueError("Expected an integer MIDI key")
        if type(self.ticks) is not int or self.ticks < 1:
            raise ValueError("Expected a positive integral duration")


def align(first: list[Event], reply: list[Event], delay: int = 0) -> dict:
    """Pair two given monophonic passages by order. Include any gap in delay.

    The caller chooses the correspondence and merges ties. Agreement in
    sounding pitch does not establish identical interval spelling or meaning.
    """
    if len(first) != len(reply) or not first:
        raise ValueError("Choose two nonempty passages with the same number of tones")
    if type(delay) is not int or delay < 0:
        raise ValueError("Delay must be a nonnegative number of ticks")
    diffs = [b.pitch - a.pitch for a, b in zip(first, reply)]
    ratios = [Fraction(b.ticks, a.ticks) for a, b in zip(first, reply)]
    ends = [sum(e.ticks for e in first), delay + sum(e.ticks for e in reply)]
    first_last, reply_last = ends[0] - first[-1].ticks, ends[1] - reply[-1].ticks
    return {
        "same_keys": not any(diffs),
        "same_spelling": (all(a.spelling == b.spelling for a, b in zip(first, reply))
                          if all(e.spelling for part in (first, reply) for e in part) else None),
        "constant_transposition": diffs[0] if len(set(diffs)) == 1 else None,
        "changed_intervals": [i for i in range(1, len(diffs)) if diffs[i] != diffs[i-1]],
        "duration_ratios": list(map(str, ratios)),
        "common_ratio": str(ratios[0]) if len(set(ratios)) == 1 else None,
        "syllables": [sum(bool(e.syllable) for e in part) for part in (first, reply)],
        "last_attacks": [first_last, reply_last],
        "ends": ends,
        "end_together": ends[0] == ends[1],
    }


LEAPS = (3, 4, 5, 6, 8)


def profiles():
    """Printz, Phrynis II, p. 50 via Bartel, pp. 379–80. Eight directions in his order."""
    # See sections 8–10 of the print. Change the third leap first, then
    # the second. The range test below is ours, independent of the order.
    for direction in [(1, -1, 1), (-1, 1, -1), (1, -1, -1), (-1, 1, 1),
                      (1, 1, -1), (-1, -1, 1), (1, 1, 1), (-1, -1, -1)]:
        for size in product(LEAPS, repeat=3):
            yield tuple(d * s for d, s in zip(direction, size))


def realise(profile, start=28, low=48, high=84):
    """Try a signed profile in C major, starting by default on middle C.

    C0 is diatonic index 0. The filter is one transparent editorial choice.
    Reject a tritone or a note outside our window, without deleting the shape.
    """
    shape = tuple(profile)
    if len(shape) != 3 or any(type(s) is not int or abs(s) not in LEAPS for s in shape):
        raise ValueError("Expected three signed generic leaps")
    if type(start) is not int or not 0 <= low <= high <= 127:
        raise ValueError("Invalid start or MIDI range")
    indices = [start]
    for step in shape:
        indices.append(indices[-1] + (step - 1 if step > 0 else step + 1))
    keys = [12 * (1 + i // 7) + (0, 2, 4, 5, 7, 9, 11)[i % 7] for i in indices]
    reasons = []
    if any(not low <= k <= high for k in keys):
        reasons.append("register")
    if any(abs(a - b) == 6 for a, b in zip(keys, keys[1:])):
        reasons.append("tritone")
    return {"steps": shape, "keys": keys,
            "names": ["CDEFGAB"[i % 7] + str(i // 7) for i in indices],
            "reasons": reasons}
