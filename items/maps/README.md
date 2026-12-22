# Mind maps

**English** · 简体中文 below

One file per Mind map: `items/maps/<subject>/<slug>.json`, where `<subject>` is the subject code in lower
case (`math`, `geog`, …). A Mind map is a few short jots (at most 280 characters each) arranged into one or
more stories; each story is a tree with one root (`"kind": "map"`).

- Start from [`examples/map.example.json`](../../examples/map.example.json), a made-up Year 5 Maths example.
- The rules: [STANDARD.md § Jotbooks and Mind maps](../../STANDARD.md#jotbooks-and-mind-maps).
- Check it before you open the pull request: `node tools/atlas-check.mjs items/maps/<subject>/<slug>.json`.
- Your own work only, written for anyone. Never a child's notes, never anyone's name.

Jotbooks go in [`items/jotbooks/`](../jotbooks/).

---

**简体中文**

一张思维导图一个文件：`items/maps/<科目>/<slug>.json`，`<科目>` 是科目代码的小写（`math`、`geog` 等）。思维导图由几条简短的批注（每条最多 280 个字符）排成一个或几个故事；每个故事是一棵只有一个根节点的树（`"kind": "map"`）。

- 可以从 [`examples/map.example.json`](../../examples/map.example.json) 开始，这是一个虚构的 5 年级数学示例。
- 规则见 [STANDARD.zh-CN.md · 批注本和思维导图](../../STANDARD.zh-CN.md#jotbooks-and-mind-maps)。
- 提交 Pull Request 前先检查：`node tools/atlas-check.mjs items/maps/<科目>/<slug>.json`。
- 只放你自己的作品，写给所有人看。绝不能是孩子的笔记，也绝不能出现任何人的名字。

批注本放在 [`items/jotbooks/`](../jotbooks/)。
