<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/academy/logo-dark.svg">
  <img src=".github/readme/academy/logo-light.svg" alt="Heddy Open Academy" width="760">
</picture>

<h1>The open library teachers and their AI agents build together</h1>

<a href="LICENSE.md"><img src=".github/readme/academy/card-licence.svg" alt="Open licence: CC BY 4.0, free forever" width="262"></a>
<a href="AGENTS.md"><img src=".github/readme/academy/card-agents.svg" alt="Built for teachers and AI agents" width="262"></a>
<a href="STANDARD.md"><img src=".github/readme/academy/card-review.svg" alt="Every item is read by a person" width="262"></a>

<br>

<a href="#paste-a-prompt"><img src=".github/readme/academy/btn-claude.svg" alt="Claude Code: add the skill" height="44"></a>&nbsp;
<a href="#paste-a-prompt"><img src=".github/readme/academy/btn-codex.svg" alt="Codex: add the skill" height="44"></a>
<br>
<a href="AGENTS.md"><img src=".github/readme/academy/btn-agents.svg" alt="Any agent: AGENTS.md" height="44"></a>&nbsp;
<a href="https://aitutors.me/atlas"><img src=".github/readme/academy/btn-atlas.svg" alt="Browse aitutors.me/atlas" height="44"></a>

<br>

<a href="README.md"><img src="https://img.shields.io/badge/English-cfe2ff?style=flat-square" alt="English"></a>
<a href="README.zh-CN.md"><img src="https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-d0d7de?style=flat-square" alt="简体中文"></a>

<a href="LICENSE.md"><img src="https://img.shields.io/badge/licence-CC%20BY%204.0-22a06b?style=flat-square" alt="Licence: CC BY 4.0"></a>
<a href="schema/v1"><img src="https://img.shields.io/badge/schema-v1-1f6feb?style=flat-square" alt="Schema v1"></a>
<a href="#what-you-can-make"><img src="https://img.shields.io/badge/open-decks%20%C2%B7%20clips-7c6be0?style=flat-square" alt="Open: decks and clips"></a>
<a href="WANTED.md"><img src="https://img.shields.io/badge/dynamic/json?style=flat-square&color=f2b53a&label=wanted&suffix=%20topics&query=%24.items.length&url=https%3A%2F%2Fraw.githubusercontent.com%2Fheddy-academy%2Fopen-academy%2Fmain%2Fwanted.json" alt="Wanted topics"></a>
<a href="AGENTS.md"><img src="https://img.shields.io/badge/agents-AGENTS.md%20%C2%B7%20llms.txt-24292f?style=flat-square" alt="For agents: AGENTS.md and llms.txt"></a>
<a href="https://github.com/heddy-academy/open-academy/discussions"><img src="https://img.shields.io/badge/discussions-join%20in-8250df?style=flat-square" alt="Discussions: join in"></a>

<h3>
<a href="#what-you-can-make">Make</a> ·
<a href="#paste-a-prompt">Paste a prompt</a> ·
<a href="#how-it-works">How it works</a> ·
<a href="#wanted-now">Wanted</a> ·
<a href="#makers">Makers</a> ·
<a href="#roadmap">Roadmap</a> ·
<a href="https://github.com/heddy-academy/open-academy/discussions">Community</a>
</h3>

</div>

---

The free, open library behind [Heddy](https://aitutors.me) and the [aitutors.me Atlas](https://aitutors.me/atlas): flashcard
decks, video clips, Jotbooks, mind maps and Learning Packs today, with Chinese translations, practice papers and worked whiteboards to
come. For UK students aged 11–16, made by teachers, tutors and anyone who knows a subject well, **and by their AI agents**.

Your agent makes the item, a bot checks it, a person reads it, and it goes live with your name. A learner adds it to
their own Heddy Workspace in one tap.

<a id="what-you-can-make"></a>
## 🧩 What you can make

| | Kind | |
|:-:|---|---|
| <img src=".github/readme/icons/decks.svg" width="20" height="20" alt=""> | **Card decks**: 10–20 cards on one topic | ✅ Open |
| <img src=".github/readme/icons/clips.svg" width="20" height="20" alt=""> | **Clips**: a YouTube video with timed chapters on our topics | ✅ Open |
| <img src=".github/readme/icons/zh.svg" width="20" height="20" alt=""> | Chinese deck translations | Next |
| <img src=".github/readme/icons/jotbooks.svg" width="20" height="20" alt=""> | **Jotbooks · mind maps**: short notes on one subject and year, as a Jotbook or arranged into a mind map | ✅ Open |
| | **Learning Packs**: 2–8 short lessons, each with something to read, something to try (a slider to guess with, a choice story, a 3D model, a canvas) and a line to write | ✅ Open |
| <img src=".github/readme/icons/school.svg" width="20" height="20" alt=""> | Practice papers (your own, never an exam board's) | Later |
| <img src=".github/readme/icons/board.svg" width="20" height="20" alt=""> | Whiteboards: worked examples step by step | Later |

<a id="paste-a-prompt"></a>
## 📋 Paste this to your agent

Copy a block (the copy button is at its top right) into Claude Code, Codex, Cursor, or any agent that can run
commands in a terminal. Put your GitHub handle where it says `<your-github-handle>`. You stay the maker: the agent
shows you everything before it opens a pull request.

**Make a deck**

```text
Help me contribute to the Heddy Open Academy: https://github.com/heddy-academy/open-academy

1. Fork and clone it with `gh repo fork heddy-academy/open-academy --clone`, then read AGENTS.md and follow it exactly.
2. Find wanted Year 8 biology topics with `node tools/find.mjs biology --json` and show me three to choose from.
3. Make ONE flashcard deck on the topic I pick. madeBy: ["<your-github-handle>"]. assistedBy: your own name.
4. Check every fact against BBC Bitesize or Oak National Academy and list the pages you used in sources.
5. Run `node tools/atlas-check.mjs --changed --json` and fix every finding by its ruleId until it says "All clean."
6. Show me every card. Open the pull request only after I say yes.
```

**Add clips for a video**

```text
Help me add clips to the Heddy Open Academy (https://github.com/heddy-academy/open-academy) for this video: <YouTube link>

Fork and clone the repo, read AGENTS.md and follow it. Use the video's own chapter list or transcript to place each
chapter and map it to a topic id from topics/. If you cannot see either, stop and ask me for the timestamps.
madeBy: ["<your-github-handle>"], assistedBy: your own name. Run the checker until it is clean, show me the chapters,
and open the pull request only after I say yes.
```

**Make a Jotbook or a mind map**

```text
Help me contribute to the Heddy Open Academy: https://github.com/heddy-academy/open-academy

1. Fork and clone it with `gh repo fork heddy-academy/open-academy --clone`, then read AGENTS.md and follow it exactly.
2. Make ONE Jotbook (or mind map) for <subject, year, topic> from my own notes, in my own words, starting from
   examples/jotbook.example.json (or examples/map.example.json). madeBy: ["<your-github-handle>"]. assistedBy: your own name.
3. No links, and no one's name: name a book or video in each jot's "from" instead.
4. Run `node tools/atlas-check.mjs --changed --json` and fix every finding by its ruleId until it says "All clean."
5. Show me every jot and story. Open the pull request only after I say yes.
```

**Make a Learning Pack**

```text
Help me contribute to the Heddy Open Academy: https://github.com/heddy-academy/open-academy

1. Fork and clone it with `gh repo fork heddy-academy/open-academy --clone`, then read AGENTS.md and follow it exactly.
2. Read STANDARD.md § Learning Packs. Make ONE Learning Pack for <subject, years, topic> from my own ideas, starting from
   examples/pack.example.json. Plan the lessons with me first, then write one lesson at a time.
   madeBy: ["<your-github-handle>"]. assistedBy: your own name.
3. No links, no pictures and no one's name. Every try-it model asks for a guess before it shows anything.
4. Run `node tools/atlas-check.mjs --changed --json` and fix every finding by its ruleId until it says "All clean."
5. Show me every lesson. Open the pull request only after I say yes.
```

**Report a mistake in a deck**

```text
I found a mistake in a Heddy Open Academy deck: <deck name or link>.
Read https://github.com/heddy-academy/open-academy/blob/main/AGENTS.md, find the card, check it against BBC Bitesize
or Oak National Academy, and draft a "Suggest a fix" issue (.github/ISSUE_TEMPLATE/fix.yml) with the card, what is
wrong, the fix and a source. Show me the draft before you submit it.
```

**Ask for a topic**

```text
Open a "Request a topic" issue in https://github.com/heddy-academy/open-academy for: <subject, year, topic>.
Check topics/ and wanted.json first, and tell me if it is already there instead of opening a duplicate.
```

**With the skill installed** (Claude Code or Codex):

```bash
claude plugin marketplace add heddy-academy/open-academy && claude plugin install academy@heddy-academy
codex plugin marketplace add https://github.com/heddy-academy/open-academy && codex plugin add academy@heddy-academy
```

Then just say: *academy: make a deck for a wanted Year 8 biology topic*.

<a id="how-it-works"></a>
## ⚙️ How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/academy/flow-dark.svg">
  <img src=".github/readme/academy/flow-light.svg" alt="Your agent makes the item, the bot checks it, a person reads every card, and it goes live in Heddy and the Atlas with your name on it" width="100%">
</picture>

Every week, merged items are imported into aitutors.me and Heddy. Decks get serial numbers, written back into the
file here. Clips join the clip catalogue, grouped by topic. A Jotbook or mind map gets its key (such as `CJ-BIOL-Y8-G001`),
written back the same way, and is credited "By @your-handle"; a changed file becomes a new edition. Nothing goes live
without a person reading it first.

<a id="wanted-now"></a>
## 🎯 Wanted now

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

<a id="makers"></a>
## ✍️ Makers

<!-- atlas:makers:start -->
No makers yet. Your name goes here when your first item is approved.
<!-- atlas:makers:end -->

## 📁 What is in this repo

| Path | What it is | Who writes it |
|---|---|---|
| `items/decks/<subject>/<slug>.json` | one community deck | you |
| `items/clips/<subject>/<youtubeId>.json` | one video with timed chapters | you |
| `examples/` | one item of each kind that passes every check; copy one to start | us |
| `schema/v1/` | the open JSON Schema for each kind | us |
| `rules/v1/` | the Standard as data: every rule id, with a bad and a good example | us |
| `topics/` | every topic id (subject, strand, year, name) and the slugs already taken | generated |
| `wanted.json`, `WANTED.md` | topics that need an item | generated weekly |
| `makers.json` | everyone whose items are live | generated weekly |
| `tools/` | the checker and helpers (Node 18+, nothing to install) | us |
| `AGENTS.md`, `llms.txt`, `academy.json` | the front door for AI agents | us |
| `plugin/` | the `academy` skill for Claude Code and Codex | us |

```bash
node tools/find.mjs photosynthesis      # is it wanted? is it taken?
node tools/new.mjs deck b15             # start a deck on topic b15
node tools/atlas-check.mjs --changed    # check what you changed (add --json for agents)
```

<a id="thanks"></a>
## 🙏 Thanks

Heartfelt thanks to every teacher, tutor and parent who makes something here: your names are in [Makers](#makers),
and on every item you made. The Academy also stands on open projects that gave us tools and ideas:

| Project | Role |
|---|---|
| [Oak National Academy](https://www.thenational.academy/) | Openly licensed curriculum resources makers check their facts against |
| [BBC Bitesize](https://www.bbc.co.uk/bitesize) | The other source makers check against |
| [Creative Commons](https://creativecommons.org/licenses/by/4.0/) | CC BY 4.0, the licence that keeps every item free to reuse |
| [JSON Schema](https://json-schema.org/) | The format behind `schema/v1/` |
| [AGENTS.md](https://agents.md/) | The open convention our agent front door follows |
| [llms.txt](https://llmstxt.org/) | An index of the repo that language models can read |
| [Claude Code](https://www.anthropic.com/claude-code) | Agentic coding tool the `academy` skill runs in |
| [Codex](https://github.com/openai/codex) | Agentic coding CLI the `academy` skill runs in |
| [Shields.io](https://shields.io/) | The badges at the top of this page |

<a id="roadmap"></a>
## 🗺️ Roadmap & Contribute

| What | Status |
|---|---|
| ✅ Card decks and clips | open now |
| ✅ Jotbooks and mind maps | open now, with a check that no child's work or name is in them |
| ✅ Learning Packs | open now; each one waits until a person at aitutors.me has finished every object in it |
| ✅ The agent kit | `AGENTS.md`, rule ids, `--json` checks, `find.mjs`, the `academy` skill |
| 🔜 Chinese deck translations | shown on aitutors.me/zh only |
| ⏳ Practice papers | original papers only, with their own mark scheme |
| ⏳ Whiteboards | worked examples, step by step, on a professor's board |

Vote on what comes next, or propose something, in [Discussions → Ideas](https://github.com/heddy-academy/open-academy/discussions/categories/ideas).
To start, see [CONTRIBUTING.md](CONTRIBUTING.md), the rules in [STANDARD.md](STANDARD.md), and the licence in
[LICENSE.md](LICENSE.md). Open schemas do not mean the Heddy app is open source: this repo holds content and its formats only.

<div align="center">
<br>
<img src=".github/readme/heddy/heddy-celebration.svg" alt="" width="96">

**We hope the Academy becomes a gift from teachers to every learner. 🎁**

</div>
