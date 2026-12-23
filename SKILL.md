---
name: motion-forge
description: 网页动效、游戏反馈、WebGL 建模、视频包装与 Remotion 逐帧动画。用于微交互、移动端优化、主题控件、3D、液态玻璃、MG 排版、粒子、卡点时间轴、短片视觉 QC、快切、剪影 MV 和透明素材。可按 Claude 暖纸、科幻未来、二次元、瑞士或后现代等风格选型。
---

# Motion Forge

先看目标文件。只改动效时保留项目排版、品牌、素材、渲染器和剪辑顺序。网页先找触发和卸载位置；视频先确认帧率、镜头边界和重拍。已有 `.open-design.json` 时先读品牌约束。

产品建模、布光、透明素材和转台镜头先加载 `motion-forge-blender`。它在独立目录运行 Blender Cycles，能交付可编辑的 `.blend` 和逐帧 PNG。网页需要随主题实时交互时再用 `model-3d`。

## 按任务查一条

以下命令在 Skill 根目录执行。若在目标项目，用 `node "$S/scripts/find.mjs"`，`S` 取加载 Skill 时返回的绝对目录。不能运行脚本时，只查对应清单的 ID。

| 任务 | `node scripts/find.mjs` 后接 | 清单 | [手册](MANUAL.md) |
|---|---|---|---|
| 网页交互、单项动效 | `--family ui --cost low` | `manifest.json` | §1、2 |
| 抽卡、攻击、技能 | `--family game` 或 `game-reveal` | `manifest.json` | §4 |
| 网页实时网格、低配降级 | `model-3d` | `manifest.json` | §5 |
| 卡点、字幕、短片 QC | `timeline` | `manifest.json` | §3 |
| 视频逐帧、整段编排 | `title-strike` | `manifest.json` | §3、4 |
| 风格与色板 | `--kind style 3D` | `manifest.json` | §6 |
| 按钮、卡片等控件 | `--kind kit --style anime` | `kit.manifest.json` | §7 |
| canary-pro 液态玻璃、磨砂按钮、拖动标签栏 | `glass-pro` | `manifest.json` | [玻璃组件](references/glass.md) |
| 自有素材转镜头、MP4 | `film-shadow-play` | `video.manifest.json` | §8 |
| 整套场景、透明 WebP | `--family goc-strike` | `asset.manifest.json` | §9 |

方向未定时查[场景与风格索引](references/selection.md)。完整 ID 取单条详情，`--json` 取未合并的数组。不要整份加载清单。

## 接入和验收

1. 用 `node scripts/find.mjs --files title-strike kit-anime --types` 列出所需文件。按项目选 ID；JS 去掉 `--types`，使用 `FrameMotion` 才加 `--react`。比对同名文件再复制到项目专用目录，保留许可，不覆盖定制版或引用本机 Skill 路径。
2. 按 `target` 或组合的 `tracks[].slot` 绑定图层，取 `web` 或 `video` 示例。`kit-`、`film-` 只用于检索，调用传 `style`；素材不传给 `play()`。先用原时序，对拍按 `cueMs` 反推起点。同一物体的进场和震动分内外层。
3. 先验一个控件或短镜头，再批量应用。按[验收与交接](references/verification.md)记录命令、产物、未测项。`cost` 是估计，掉帧时先减叠层或换低成本项；参数见手册 §5。

按需导出用 `node scripts/export.mjs ID --to DIR` 先查冲突与体积，确认后才加 `--apply`。短片用 `node scripts/qc.mjs in.mp4 edit.json NEW_DIR` 生成带时间码的接触表和报告，按报告中的素材摘要核对版本。
