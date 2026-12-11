# Heddy 开放学院（Heddy Open Academy）

[English](README.md) · **简体中文**

[Heddy](https://aitutors.me/zh) 和 [aitutors.me Atlas](https://aitutors.me/zh/atlas) 背后的免费开放资源库：
闪卡卡组、视频短片，以及即将开放的 Jotbook、思维导图、练习卷和白板讲解。制作者是老师、家教和懂行的人——**也包括他们的 AI 助手**。

你的 AI 助手生成文件，机器人检查，真人审阅，上线时署上你的名字。学生一键就能把它加进自己的 Heddy 学习空间。

- **从这里开始：** [CONTRIBUTING.zh-CN.md](CONTRIBUTING.zh-CN.md)——用 Claude Code、Codex、任何 AI 助手或手工
- **用 AI 助手？** 让它读 [AGENTS.md](AGENTS.md)，里面有它需要的一切。
- **规则：** [STANDARD.zh-CN.md](STANDARD.zh-CN.md)
- **征集清单：** [WANTED.md](WANTED.md)
- **交流：** [Discussions](https://github.com/heddy-academy/open-academy/discussions)
- **许可：** [CC BY 4.0](LICENSE.md)

## 现在开放

| | 类型 | |
|:-:|---|---|
| <img src=".github/readme/icons/decks.svg" width="20" height="20" alt=""> | **闪卡卡组** | ✅ 开放 |
| <img src=".github/readme/icons/clips.svg" width="20" height="20" alt=""> | **短片** | ✅ 开放 |
| <img src=".github/readme/icons/zh.svg" width="20" height="20" alt=""> | 卡组中文翻译 | 下一批 |
| <img src=".github/readme/icons/jotbooks.svg" width="20" height="20" alt=""> | Jotbook · 思维导图 | 下一批 |
| <img src=".github/readme/icons/school.svg" width="20" height="20" alt=""> | 练习卷（必须是你自己出的，不收考试局真题） | 稍后 |
| <img src=".github/readme/icons/board.svg" width="20" height="20" alt=""> | 白板讲解：一步一步的例题 | 稍后 |

## 正在征集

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

## 制作者

<!-- atlas:makers:start -->
还没有制作者。你的第一份内容通过审核后，名字会出现在这里。
<!-- atlas:makers:end -->

## 工具

```bash
node tools/new.mjs deck b15                                # 在话题 b15 上新建卡组
node tools/new.mjs clip hkBrw2fG75U --topic c1             # 新建短片
node tools/atlas-check.mjs items/decks/biol/my-deck.json   # 检查一个文件
node tools/atlas-check.mjs --changed                       # 检查你改过的文件
```

每周，合并的内容会导入 aitutors.me 和 Heddy，并署上你的 GitHub 名字。没有真人读过的内容不会上线。

开放的格式不等于 Heddy 应用开源：本仓库只放内容和它们的格式。
