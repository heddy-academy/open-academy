# Contributing to the Atlas

**English** · [简体中文](CONTRIBUTING.zh-CN.md)

The Atlas is the free library of flashcard decks, video clips, Jotbooks, mind maps and Learning Packs at
[aitutors.me/atlas](https://aitutors.me/atlas). You can add to it with your own AI agent.
Your agent makes the file, a bot checks it, a person reads it, and it goes live with your name.

- [Before you start](#before-you-start)
- [With Claude Code](#with-claude-code)
- [With Codex](#with-codex)
- [By hand](#by-hand)
- [After you open the pull request](#after-you-open-the-pull-request)
- [Fixing a card](#fixing-a-card)
- [Anything else](#anything-else)

## Before you start

- **Adults only.** Teachers, tutors, parents and anyone who knows a subject well. Children make
  cards in their own aitutors.me account, where nobody else sees them, and never need GitHub.
- **What is open:** card decks, clips, Jotbooks, mind maps and Learning Packs. Chinese translations come later.
- **Jotbooks and mind maps are your own work.** Your own notes in your own words, written for anyone.
  Never a child's notes and never anyone's name; the checker refuses names after words like "my pupil".
- **Learning Packs are your own work too,** and they wait after the merge: a person at aitutors.me
  finishes every object in the pack before it goes live (below).
- **Pick a topic** from [WANTED.md](WANTED.md). Its link opens an issue that claims the
  topic, so two people do not make the same thing.
- **Read the rules once:** [STANDARD.md](STANDARD.md). It is short, with an example of
  each rule.
- **You need** a GitHub account, [git](https://git-scm.com), [Node 18 or later](https://nodejs.org)
  and the [GitHub CLI](https://cli.github.com) (`gh`).

## With Claude Code

```bash
claude plugin marketplace add heddy-academy/open-academy
claude plugin install academy@heddy-academy
gh repo fork heddy-academy/open-academy --clone
cd open-academy && claude
```

Then ask, for example:

> make an Atlas deck: Year 8 biology, photosynthesis

The `atlas` skill picks the topic with you, writes the deck, runs the checker until it is clean,
shows you the cards, and opens the pull request when you say so. Read every card before you agree:
your name goes on it.

## With Codex

```bash
codex plugin marketplace add https://github.com/heddy-academy/open-academy
codex plugin add academy@heddy-academy
gh repo fork heddy-academy/open-academy --clone
cd open-academy && codex
```

Then ask: *use the atlas skill to make an Atlas deck: Year 8 biology, photosynthesis*.

## By hand

1. Fork the repo and clone your fork: `gh repo fork heddy-academy/open-academy --clone`.
2. Make a branch: `git switch -c atlas/my-deck`.
3. Find a topic, then start a file. Either copy one from [`examples/`](examples/) or scaffold it:
   ```bash
   node tools/find.mjs photosynthesis year 8         # wanted? already made? slug free?
   node tools/new.mjs deck b15 --by your-github-handle
   node tools/new.mjs clip hkBrw2fG75U --topic c1 --by your-github-handle
   ```
   Decks go in `items/decks/<subject>/<slug>.json`, clips in `items/clips/<subject>/<youtubeId>.json`.
   For a Jotbook or a mind map, copy [`examples/jotbook.example.json`](examples/jotbook.example.json) or
   [`examples/map.example.json`](examples/map.example.json) to `items/jotbooks/<subject>/<slug>.json` or
   `items/maps/<subject>/<slug>.json`. It holds no links, so it needs no `sources`: name a book or video in
   each jot's `from` ([Jotbooks and Mind maps](STANDARD.md#jotbooks-and-mind-maps)).
   For a Learning Pack, copy [`examples/pack.example.json`](examples/pack.example.json) to
   `items/packs/<subject>/<slug>.json`. It holds no links and no pictures: a clip is an idea in words, and
   each lesson names its sources in words ([Learning Packs](STANDARD.md#learning-packs)).
   If an AI agent helped, add `--assisted-by claude-code` (or `codex`): it fills in `assistedBy`, and you
   then list the pages you checked in `sources` ([Made with an AI agent](STANDARD.md#assisted-by)).
4. Fill it in, then check it until the last line says **All clean.**:
   ```bash
   node tools/atlas-check.mjs --changed
   ```
   `✓` passed, `!` a warning that does not block, `✗` must be fixed. Each line ends with its rule id,
   such as `[DECK-HINT-LEAK]`; add `--json` for the same findings with a one-sentence fix each.
5. Commit, push, and open a pull request. The template asks for a few lines and a short checklist.

One item per pull request, and at most three open pull requests at a time.

## After you open the pull request

1. **A bot checks it.** The *Atlas check* runs within a minute or two. If it fails, the log says
   what to fix. Push the fix to the same branch.
2. **A person reads it.** Every card and jot is read and every chapter watched. This takes up to five
   school days. You may be asked for changes in the pull request.
3. **It is merged**, and goes into the next weekly import to aitutors.me.
4. **It goes live with your name.** Decks get their serial numbers, written back into your file.
   Clips join the clip catalogue, grouped by topic. A Jotbook or mind map gets its key (such as
   `CJ-BIOL-Y8-G001`), written back into your file, and a changed file later becomes a new edition. Your
   GitHub handle appears on the item ("By @your-handle") and in the README's Makers list.

**A Learning Pack waits one step more.** After the weekly import it sits on our review desk, where a
person opens and finishes every object in it once (a try-it model, a story, a 3D model, a canvas). Only
then does it go live, with its key (such as `CP-MATH-0001`) and "By @your-handle". The key is not written
back into your file. If something needs changing, we say what in your pull request or a new issue, and you
send the change as a new pull request; a changed pack waits on the desk again.

Everything in this repository is published under [CC BY 4.0](LICENSE.md). By opening the pull
request you agree to that, and confirm the work is your own.

## Fixing a card

Spotted a mistake in a live Atlas card? Use the
[Fix a card](https://github.com/heddy-academy/open-academy/issues/new?template=fix.yml) form,
or the **Suggest a fix** link on the card at aitutors.me. If you want your agent to make the fix,
give it the issue number: the `atlas` skill knows what to do.

## Anything else

A pull request from a fork may only change `items/decks/`, `items/clips/`, `items/jotbooks/`,
`items/maps/` and `items/packs/`; the check fails
anything else. For the tools, the Standard, the README or the plugins, please
[open an issue](https://github.com/heddy-academy/open-academy/issues/new/choose) first.

Questions: [hello@aitutors.me](mailto:hello@aitutors.me).
