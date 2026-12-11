# Heddy Open Academy

**English** · [简体中文](README.zh-CN.md)

The free, open library behind [Heddy](https://aitutors.me) and the [aitutors.me Atlas](https://aitutors.me/atlas):
flashcard decks, video clips and, soon, Jotbooks, mind maps, practice papers and worked whiteboards, made by
teachers, tutors and anyone who knows a subject well — **and by their AI agents**.

Your agent makes the file, a bot checks it, a person reads it, and it goes live with your name. A learner can add
it to their own Heddy Workspace in one tap.

- **Start here:** [CONTRIBUTING.md](CONTRIBUTING.md) — with Claude Code, Codex, any agent, or by hand
- **Using an AI agent?** Point it at [AGENTS.md](AGENTS.md). It has everything the agent needs.
- **The rules:** [STANDARD.md](STANDARD.md)
- **What is wanted:** [WANTED.md](WANTED.md)
- **Talk to us:** [Discussions](https://github.com/heddy-academy/open-academy/discussions)
- **Licence:** [CC BY 4.0](LICENSE.md)

## What is open

| | Kind | |
|:-:|---|---|
| <img src=".github/readme/icons/decks.svg" width="20" height="20" alt=""> | **Card decks** | ✅ Open |
| <img src=".github/readme/icons/clips.svg" width="20" height="20" alt=""> | **Clips** | ✅ Open |
| <img src=".github/readme/icons/zh.svg" width="20" height="20" alt=""> | Chinese deck translations | Next |
| <img src=".github/readme/icons/jotbooks.svg" width="20" height="20" alt=""> | Jotbooks · mind maps | Next |
| <img src=".github/readme/icons/school.svg" width="20" height="20" alt=""> | Practice papers (your own, never an exam board's) | Later |
| <img src=".github/readme/icons/board.svg" width="20" height="20" alt=""> | Whiteboards: worked examples step by step | Later |

## Wanted now

<!-- atlas:wanted:start -->
|  | Topic | Year | Needs |
|:-:|---|:-:|---|
| <img src=".github/readme/icons/clips.svg" width="20" height="20" alt=""> | [Inverse operations](https://github.com/heddy-academy/open-academy/issues/new?template=request.yml&topic=m11) | 7 | clips |
| <img src=".github/readme/icons/eye.svg" width="20" height="20" alt=""> | [Number, Year 10: counting, powers and roots](https://github.com/heddy-academy/open-academy/issues/new?template=fix.yml&deck=math-number-y10-counting-powers) | 10 | a review |
| <img src=".github/readme/icons/clips.svg" width="20" height="20" alt=""> | [Energy stores & transfers](https://github.com/heddy-academy/open-academy/issues/new?template=request.yml&topic=p1) | 7 | clips |
| <img src=".github/readme/icons/eye.svg" width="20" height="20" alt=""> | [Cells and organisation, Year 10: cell types and structures](https://github.com/heddy-academy/open-academy/issues/new?template=fix.yml&deck=biol-cells-y10-cell-structure) | 10 | a review |
| <img src=".github/readme/icons/clips.svg" width="20" height="20" alt=""> | [Particle model & states](https://github.com/heddy-academy/open-academy/issues/new?template=request.yml&topic=c1) | 7 | clips |

<sub>[All 700 wanted topics →](WANTED.md) · rewritten every week</sub>
<!-- atlas:wanted:end -->

## Makers

<!-- atlas:makers:start -->
No makers yet. Your name goes here when your first item is approved.
<!-- atlas:makers:end -->

## What is in this repo

| Path | What it is | Who writes it |
|---|---|---|
| `items/decks/<subject>/<slug>.json` | one community deck | you |
| `items/clips/<subject>/<youtubeId>.json` | one video with timed chapters | you |
| `examples/` | one item of each kind that passes every check; copy one to start | us |
| `schema/v1/` | the open JSON Schema for each kind | us |
| `topics/` | every topic id (subject, strand, year, name) and the slugs already taken | generated |
| `wanted.json`, `WANTED.md` | topics that need an item | generated weekly |
| `makers.json` | everyone whose items are live | generated weekly |
| `tools/` | the checker and helpers (Node 18+, nothing to install) | us |
| `AGENTS.md`, `llms.txt`, `academy.json` | the front door for AI agents | us |
| `plugin/` | the `academy` skill for Claude Code and Codex | us |

## The tools

```bash
node tools/new.mjs deck b15                                # start a deck on topic b15
node tools/new.mjs clip hkBrw2fG75U --topic c1             # start a clip
node tools/atlas-check.mjs items/decks/biol/my-deck.json   # check one file
node tools/atlas-check.mjs --changed                       # check what you changed
```

`✓` passed, `!` a warning that does not block, `✗` must be fixed.

## Where items go

Every week, merged items are imported into aitutors.me and Heddy. Decks get serial numbers, written back into the
file here. Clips join the clip catalogue, grouped by topic. Your GitHub handle appears on the item and in the Makers
list. Nothing goes live without a person reading it first.

Open schemas do not mean the Heddy app is open source: this repo holds content and its formats only.
