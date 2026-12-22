# Jotbooks

**English** · 简体中文 below

One file per Jotbook: `items/jotbooks/<subject>/<slug>.json`, where `<subject>` is the subject code in
lower case (`biol`, `math`, …). A Jotbook is a set of short notes (jots) on one subject and year, with or
without its own Storyboard (`"kind": "jotbook"` or `"jotbook_map"`).

- Start from [`examples/jotbook.example.json`](../../examples/jotbook.example.json), a made-up Year 8
  Biology example. Copy it, change it, and give it your own file name.
- The rules: [STANDARD.md § Jotbooks and Mind maps](../../STANDARD.md#jotbooks-and-mind-maps).
- Check it before you open the pull request: `node tools/atlas-check.mjs items/jotbooks/<subject>/<slug>.json`.
- Your own work only, written for anyone. Never a child's notes, never anyone's name.

Mind maps go in [`items/maps/`](../maps/).

---

**简体中文**

一本批注本一个文件：`items/jotbooks/<科目>/<slug>.json`，`<科目>` 是科目代码的小写（`biol`、`math` 等）。批注本是一个科目、一个年级的一组简短笔记（批注），可以不带故事板，也可以带上自己的故事板（`"kind": "jotbook"` 或 `"jotbook_map"`）。

- 可以从 [`examples/jotbook.example.json`](../../examples/jotbook.example.json) 开始，这是一个虚构的 8 年级生物示例。复制一份、改成你的内容，再起一个自己的文件名。
- 规则见 [STANDARD.zh-CN.md · 批注本和思维导图](../../STANDARD.zh-CN.md#jotbooks-and-mind-maps)。
- 提交 Pull Request 前先检查：`node tools/atlas-check.mjs items/jotbooks/<科目>/<slug>.json`。
- 只放你自己的作品，写给所有人看。绝不能是孩子的笔记，也绝不能出现任何人的名字。

思维导图放在 [`items/maps/`](../maps/)。
