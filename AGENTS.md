# Working in Melopoetics

This repository follows the policy handbook at
https://github.com/jasonelias144-svg/policy-handbook. Read its orientation
(README.md) before your first session here. The rules below add to the
handbook; they never loosen it.

## Every session

1. Read `STATUS.md` and the open pull requests (P1).
2. Work on a branch; never push to `main` (P3).
3. End by pushing, updating `STATUS.md` on your branch, and opening or updating
   the pull request (P1).

## This repository

- **What it is:** the project's music research, by the founder and Codex
  (README.md); the plan is in `docs/RESEARCH_PLAN.md`.
- **Test:** the jobs in `.github/workflows/test.yml`: `tools/check_provenance.py`,
  the figure study's unit tests, and the two Node packages' tests.
- **Merge method:** merge commit.

## Rules specific to this repository

- **Copied files keep their provenance.** `PROVENANCE.json` records where each
  copied file came from and its SHA-256. A deliberate change updates its entry,
  with the reason in `changed`, in the same pull request.
- **No links to unauthorized copies of books.** Cite the book, edition and
  printed pages instead.
- **The founder's grandfather is "Jason's grandfather".** Never his family
  name for him (the founder, 2026-12-20), until he chooses a name of his own.
  `tools/check_catalogue.py` scans the repository for it, and for private app
  addresses and Drive links.
- **Book II of the Well-Tempered Clavier stays out of development.** Do not use
  it to choose examples, set thresholds or tune a method. It is reserved for
  the independent test (docs/RESEARCH_PLAN.md).
- **Keep sources, measurements and interpretations apart.** A measurement
  never supplies an emotion label.
- **No book scans, commercial recordings or listener data.** Small
  transcriptions and new work only. Codex's own synthesized recordings and
  readings may come here, as release files if they are large. What must stay
  private (personal or financial data, other people's private information)
  stays in the project Drive.
- **No private links.** Codex's hosted apps and the Drive folders are private;
  do not link them from this repository.

## Always

- Say who made each change: `Made-by: <name> (AI|human)` in commits, and the
  "Made by" field in pull requests (P3).
- No secrets or personal data anywhere in the repository (P8).
- Report outcomes honestly: what you checked, and what you did not.
- An AI agent is "they", never "it".
- Credit published work by title.
