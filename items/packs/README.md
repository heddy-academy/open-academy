# Learning Packs

**English** · 简体中文 below

One file per Learning Pack: `items/packs/<subject>/<slug>.json`, where `<subject>` is the subject code in
lower case (`math`, `biol`, …). A Learning Pack is 2 to 8 short lessons on one subject, for one to three
school years in a row, each with something to read, something to do and a line the learner writes in their
own words.

- Start from [`examples/pack.example.json`](../../examples/pack.example.json), a made-up two-lesson Year 7
  Maths pack. Copy it, change it, and give it your own file name.
- The rules: [STANDARD.md § Learning Packs](../../STANDARD.md#learning-packs). The shape:
  [`schema/v1/pack.schema.json`](../../schema/v1/pack.schema.json) (format `atlas-pack/1`).
- Check it before you open the pull request: `node tools/atlas-check.mjs items/packs/<subject>/<slug>.json`.
- Your own work only, written for anyone. Never a child's work, never anyone's name, no links and no pictures.
- **After the merge it waits.** A person at aitutors.me opens and finishes every object in the pack before it
  goes live on the Atlas.

---

**简体中文**

一个学习包一个文件：`items/packs/<科目>/<slug>.json`，`<科目>` 是科目代码的小写（`math`、`biol` 等）。学习包是一个科目的 2 到 8 节短课，适合一到三个连续的学年（Year），每节课都有要读的内容、要做的事，以及学习者用自己的话写下的一句话。

- 可以从 [`examples/pack.example.json`](../../examples/pack.example.json) 开始，这是一个虚构的 Year 7（7 年级）数学学习包，有两节课。复制一份、改成你的内容，再起一个自己的文件名。
- 规则见 [STANDARD.zh-CN.md · 学习包](../../STANDARD.zh-CN.md#learning-packs)。格式见 [`schema/v1/pack.schema.json`](../../schema/v1/pack.schema.json)（格式 `atlas-pack/1`）。
- 提交 Pull Request 前先检查：`node tools/atlas-check.mjs items/packs/<科目>/<slug>.json`。
- 只放你自己的作品，写给所有人看。绝不能是孩子的作品，也绝不能出现任何人的名字；不放链接，不放图片。
- **合并之后还要等。**aitutors.me 的审核人要把学习包里每一个互动对象都做完一遍，它才会在 Atlas 上线。
