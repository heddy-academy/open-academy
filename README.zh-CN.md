<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/academy/logo-dark.svg">
  <img src=".github/readme/academy/logo-light.svg" alt="Heddy Open Academy" width="760">
</picture>

<h1>老师和他们的 AI 助手一起建的开放资源库</h1>

<a href="LICENSE.md"><img src=".github/readme/academy/card-licence.svg" alt="Open licence: CC BY 4.0, free forever" width="262"></a>
<a href="AGENTS.md"><img src=".github/readme/academy/card-agents.svg" alt="Built for teachers and AI agents" width="262"></a>
<a href="STANDARD.zh-CN.md"><img src=".github/readme/academy/card-review.svg" alt="Every item is read by a person" width="262"></a>

<br>

<a href="#paste-a-prompt"><img src=".github/readme/academy/btn-claude.svg" alt="Claude Code: add the skill" height="44"></a>&nbsp;
<a href="#paste-a-prompt"><img src=".github/readme/academy/btn-codex.svg" alt="Codex: add the skill" height="44"></a>
<br>
<a href="AGENTS.md"><img src=".github/readme/academy/btn-agents.svg" alt="Any agent: AGENTS.md" height="44"></a>&nbsp;
<a href="https://aitutors.me/atlas"><img src=".github/readme/academy/btn-atlas.svg" alt="Browse aitutors.me/atlas" height="44"></a>

<br>

<a href="README.md"><img src="https://img.shields.io/badge/English-d0d7de?style=flat-square" alt="English"></a>
<a href="README.zh-CN.md"><img src="https://img.shields.io/badge/%E7%AE%80%E4%BD%93%E4%B8%AD%E6%96%87-cfe2ff?style=flat-square" alt="简体中文"></a>

<a href="LICENSE.md"><img src="https://img.shields.io/badge/licence-CC%20BY%204.0-22a06b?style=flat-square" alt="Licence: CC BY 4.0"></a>
<a href="schema/v1"><img src="https://img.shields.io/badge/schema-v1-1f6feb?style=flat-square" alt="Schema v1"></a>
<a href="#what-you-can-make"><img src="https://img.shields.io/badge/open-decks%20%C2%B7%20clips-7c6be0?style=flat-square" alt="Open: decks and clips"></a>
<a href="WANTED.md"><img src="https://img.shields.io/badge/dynamic/json?style=flat-square&color=f2b53a&label=wanted&suffix=%20topics&query=%24.items.length&url=https%3A%2F%2Fraw.githubusercontent.com%2Fheddy-academy%2Fopen-academy%2Fmain%2Fwanted.json" alt="Wanted topics"></a>
<a href="AGENTS.md"><img src="https://img.shields.io/badge/agents-AGENTS.md%20%C2%B7%20llms.txt-24292f?style=flat-square" alt="For agents: AGENTS.md and llms.txt"></a>
<a href="https://github.com/heddy-academy/open-academy/discussions"><img src="https://img.shields.io/badge/discussions-%E6%9D%A5%E8%81%8A%E8%81%8A-8250df?style=flat-square" alt="Discussions"></a>

<h3>
<a href="#what-you-can-make">能做什么</a> ·
<a href="#paste-a-prompt">复制提示词</a> ·
<a href="#how-it-works">流程</a> ·
<a href="#wanted-now">征集</a> ·
<a href="#makers">制作者</a> ·
<a href="#roadmap">路线图</a> ·
<a href="https://github.com/heddy-academy/open-academy/discussions">社区</a>
</h3>

</div>

---

[Heddy](https://aitutors.me/zh) 和 [aitutors.me Atlas](https://aitutors.me/zh/atlas) 背后的免费开放资源库：现在开放闪卡卡组、视频短片、Jotbook、思维导图和学习包，
中文翻译、练习卷和白板讲解随后开放。面向 11–16 岁的英国学生，由老师、家教和懂行的人制作，**也包括他们的 AI 助手**。

你的 AI 助手生成内容，机器人检查，真人审阅，上线时署上你的名字。学生一键就能把它加进自己的 Heddy 学习空间。

<a id="what-you-can-make"></a>
## 🧩 能做什么

| | 类型 | |
|:-:|---|---|
| <img src=".github/readme/icons/decks.svg" width="20" height="20" alt=""> | **闪卡卡组**：一个话题 10–20 张卡 | ✅ 开放 |
| <img src=".github/readme/icons/clips.svg" width="20" height="20" alt=""> | **短片**：给 YouTube 视频按我们的话题分好章节 | ✅ 开放 |
| <img src=".github/readme/icons/zh.svg" width="20" height="20" alt=""> | 卡组中文翻译 | 下一批 |
| <img src=".github/readme/icons/jotbooks.svg" width="20" height="20" alt=""> | **Jotbook · 思维导图**：一个科目、一个年级的简短笔记，做成 Jotbook，或排成思维导图 | ✅ 开放 |
| | **学习包**（Learning Pack）：2–8 节短课，每节有要读的、要动手试的（可以先猜再看的滑块、选择故事、3D 模型、画布）和一句要写的话 | ✅ 开放 |
| <img src=".github/readme/icons/school.svg" width="20" height="20" alt=""> | 练习卷（必须是你自己出的，不收考试局真题） | 稍后 |
| <img src=".github/readme/icons/board.svg" width="20" height="20" alt=""> | 白板讲解：一步一步的例题 | 稍后 |

<a id="paste-a-prompt"></a>
## 📋 复制给你的 AI 助手

复制下面任意一段（右上角有复制按钮），粘贴到 Claude Code、Codex、Cursor 或任何能在终端里运行命令的 AI 助手。
把 `<your-github-handle>` 换成你的 GitHub 用户名。你始终是制作者：助手在提交 Pull Request 之前会先给你看全部内容。

**做一组闪卡**

```text
帮我给 Heddy 开放学院贡献内容：https://github.com/heddy-academy/open-academy

1. 用 `gh repo fork heddy-academy/open-academy --clone` fork 并克隆仓库，然后阅读 AGENTS.md，严格照做。
2. 用 `node tools/find.mjs biology --json` 找出正在征集的 8 年级生物话题，给我三个选择。
3. 就我选的话题做「一组」闪卡（卡片内容用英文、英式拼写）。madeBy: ["<your-github-handle>"]，assistedBy 填你自己的名字。
4. 每个知识点都对照 BBC Bitesize 或 Oak National Academy 核实，并把用到的页面写进 sources。
5. 运行 `node tools/atlas-check.mjs --changed --json`，按 ruleId 逐条修正，直到显示 "All clean."。
6. 把每张卡都给我看。我同意之后再提交 Pull Request。
```

**给视频加短片章节**

```text
帮我给 Heddy 开放学院（https://github.com/heddy-academy/open-academy）的这个视频加短片章节：<YouTube 链接>

fork 并克隆仓库，阅读 AGENTS.md 并照做。用视频自带的章节列表或字幕来定每个章节的时间，并对应到 topics/ 里的话题 id。
如果两样都看不到，就停下来问我要时间点。madeBy: ["<your-github-handle>"]，assistedBy 填你自己的名字。
检查到全部通过，给我看章节，我同意之后再提交 Pull Request。
```

**做一个学习包**

```text
帮我给 Heddy 开放学院（https://github.com/heddy-academy/open-academy）做一个学习包。

fork 并克隆仓库，阅读 AGENTS.md 并照做，再读 STANDARD.md 的 Learning Packs 一节。从 examples/pack.example.json 开始，
用我自己的想法为 <科目、学年、话题> 做一个学习包：先和我一起定好每节课，再一节一节地写。
madeBy: ["<your-github-handle>"]，assistedBy 填你自己的名字。不放链接、不放图片，不出现任何人的名字；
每个动手试模型都要先让学习者猜，再显示结果。检查到全部通过，给我看每一节课，我同意之后再提交 Pull Request。
```

**做一本 Jotbook 或一张思维导图**

```text
帮我参与 Heddy 开放学院：https://github.com/heddy-academy/open-academy

1. 用 `gh repo fork heddy-academy/open-academy --clone` fork 并克隆仓库，阅读 AGENTS.md 并严格照做。
2. 用我自己的笔记、我自己的话，为 <科目、年级、话题> 做一本 Jotbook（或一张思维导图），从
   examples/jotbook.example.json（或 examples/map.example.json）开始。madeBy: ["<your-github-handle>"]，assistedBy 填你自己的名字。
3. 不放链接，不出现任何人的名字：书或视频的名称写在每条批注的 "from" 里。
4. 运行 `node tools/atlas-check.mjs --changed --json`，按 ruleId 逐条修改，直到显示 "All clean."。
5. 把每条批注和每个故事给我看。我同意之后再提交 Pull Request。
```

**报告卡组里的错误**

```text
我在 Heddy 开放学院的一个卡组里发现了错误：<卡组名称或链接>。
阅读 https://github.com/heddy-academy/open-academy/blob/main/AGENTS.md，找到那张卡，对照 BBC Bitesize 或 Oak National Academy 核实，
按 .github/ISSUE_TEMPLATE/fix.yml 起草一个 "Suggest a fix" issue：写明哪张卡、错在哪里、怎么改、出处。提交前先给我看草稿。
```

**请求一个话题**

```text
在 https://github.com/heddy-academy/open-academy 开一个 "Request a topic" issue：<科目、年级、话题>。
先查 topics/ 和 wanted.json，如果已经有了就告诉我，不要重复开。
```

**装了技能之后**（Claude Code 或 Codex）：

```bash
claude plugin marketplace add heddy-academy/open-academy && claude plugin install academy@heddy-academy
codex plugin marketplace add https://github.com/heddy-academy/open-academy && codex plugin add academy@heddy-academy
```

然后直接说：*academy: make a deck for a wanted Year 8 biology topic*。

<a id="how-it-works"></a>
## ⚙️ 流程

<picture>
  <source media="(prefers-color-scheme: dark)" srcset=".github/readme/academy/flow-dark.svg">
  <img src=".github/readme/academy/flow-light.svg" alt="你的 AI 助手生成内容，机器人检查，真人逐张审阅，然后带着你的名字在 Heddy 和 Atlas 上线" width="100%">
</picture>

每周，合并的内容会导入 aitutors.me 和 Heddy，并署上你的 GitHub 名字。Jotbook 和思维导图会分配一个编号（例如 `CJ-BIOL-Y8-G001`），写回文件里；文件改动后会成为新的一版。学习包还要多等一步：审核人要把里面每一个互动对象都做完一遍，它才会上线。没有真人读过的内容不会上线。

<a id="wanted-now"></a>
## 🎯 正在征集

<!-- atlas:wanted:start -->
|  | 话题 | 年级 | 需要 |
|:-:|---|:-:|---|
| <img src=".github/readme/icons/clips.svg" width="20" height="20" alt=""> | [Inverse operations](https://github.com/heddy-academy/open-academy/issues/new?template=request.yml&topic=m11) | 7 | 短片 |
| <img src=".github/readme/icons/eye.svg" width="20" height="20" alt=""> | [Number, Year 10: counting, powers and roots](https://github.com/heddy-academy/open-academy/issues/new?template=fix.yml&deck=math-number-y10-counting-powers) | 10 | 审核 |
| <img src=".github/readme/icons/clips.svg" width="20" height="20" alt=""> | [Energy stores & transfers](https://github.com/heddy-academy/open-academy/issues/new?template=request.yml&topic=p1) | 7 | 短片 |
| <img src=".github/readme/icons/eye.svg" width="20" height="20" alt=""> | [Cells and organisation, Year 10: cell types and structures](https://github.com/heddy-academy/open-academy/issues/new?template=fix.yml&deck=biol-cells-y10-cell-structure) | 10 | 审核 |
| <img src=".github/readme/icons/clips.svg" width="20" height="20" alt=""> | [Particle model & states](https://github.com/heddy-academy/open-academy/issues/new?template=request.yml&topic=c1) | 7 | 短片 |

<sub>[全部 700 个征集话题 →](WANTED.md) · 每周自动更新</sub>
<!-- atlas:wanted:end -->

<a id="makers"></a>
## ✍️ 制作者

<!-- atlas:makers:start -->
还没有制作者。你的第一份内容通过审核后，名字会出现在这里。
<!-- atlas:makers:end -->

## 🛠️ 工具

```bash
node tools/find.mjs photosynthesis      # 有人征集吗？被占用了吗？
node tools/new.mjs deck b15             # 在话题 b15 上新建卡组
node tools/atlas-check.mjs --changed    # 检查你改过的文件（给 AI 助手加 --json）
```

<a id="thanks"></a>
## 🙏 致谢

衷心感谢每一位在这里做内容的老师、家教和家长：你们的名字在[制作者](#makers)里，也在你们做的每一项内容上。
学院也站在这些开放项目的肩膀上：

| 项目 | 作用 |
|---|---|
| [Oak National Academy](https://www.thenational.academy/) | 开放许可的课程资源，制作者用来核对事实 |
| [BBC Bitesize](https://www.bbc.co.uk/bitesize) | 制作者核对事实的另一个来源 |
| [Creative Commons](https://creativecommons.org/licenses/by/4.0/) | CC BY 4.0 许可，让每一项内容都能自由再利用 |
| [JSON Schema](https://json-schema.org/) | `schema/v1/` 用的格式 |
| [AGENTS.md](https://agents.md/) | 我们给 AI 助手的入口遵循的开放约定 |
| [llms.txt](https://llmstxt.org/) | 给语言模型读的仓库索引 |
| [Claude Code](https://www.anthropic.com/claude-code) | `academy` 技能运行的 AI 编程工具 |
| [Codex](https://github.com/openai/codex) | `academy` 技能运行的 AI 编程命令行 |
| [Shields.io](https://shields.io/) | 页面顶部的徽章 |

<a id="roadmap"></a>
## 🗺️ 路线图与参与

| 内容 | 状态 |
|---|---|
| ✅ 闪卡卡组和短片 | 现已开放 |
| ✅ Jotbook 和思维导图 | 现已开放，会检查其中没有孩子的作业或名字 |
| ✅ 学习包 | 现已开放；每个学习包都要等审核人把里面每一个互动对象做完一遍才会上线 |
| ✅ AI 助手工具包 | `AGENTS.md`、规则 id、`--json` 检查、`find.mjs`、`academy` 技能 |
| 🔜 卡组中文翻译 | 只在 aitutors.me/zh 显示 |
| ⏳ 练习卷 | 只收原创试卷，附自己的评分标准 |
| ⏳ 白板讲解 | 在教授白板上一步一步讲的例题 |

在 [Discussions → Ideas](https://github.com/heddy-academy/open-academy/discussions/categories/ideas) 投票或提议接下来做什么。
开始之前请看 [CONTRIBUTING.zh-CN.md](CONTRIBUTING.zh-CN.md)、规则 [STANDARD.zh-CN.md](STANDARD.zh-CN.md) 和许可 [LICENSE.md](LICENSE.md)。
开放的格式不等于 Heddy 应用开源：本仓库只放内容和它们的格式。

<div align="center">
<br>
<img src=".github/readme/heddy/heddy-celebration.svg" alt="" width="96">

**希望学院成为老师送给每一位学生的礼物。🎁**

</div>
