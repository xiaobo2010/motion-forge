<div align="center">

# Motion Forge

**给 AI 编码代理用的动效组件库：按风格和场景检索，拿到就能跑的代码。**

41 套设计风格 · 37 组色板 · 166 个单项动效 · 33 套整段编排 · 13 类主题控件 · 41 套视频预设 · Blender 产品摄影棚

[![在线演示](https://img.shields.io/badge/demo-GitHub%20Pages-ff4a24?style=flat-square)](https://xiaobo2010.github.io/motion-forge/)
[![License](https://img.shields.io/badge/license-MITNC--1.0-d97706?style=flat-square)](LICENSE)
[![Dependencies](https://img.shields.io/badge/dependencies-0-4c6ef5?style=flat-square)](#放进项目运行)
[![Node](https://img.shields.io/badge/node-%E2%89%A520-5c7cfa?style=flat-square)](#检索组件)

<img src="docs/screenshots/hero.png" alt="Motion Forge 在线演示首屏" width="100%">

</div>

## 它解决什么问题

网页播放和视频逐帧渲染共用一套时间轴。按场景检索，单项动效会给出时长、建议对拍点、目标类型、相对成本和调用示例。选好 ID 后，用 `--files` 查看项目需要的文件和体积。原生 ESM 无需安装，React 封装和离线 MP4 转制按需使用。

## 先看一眼

- **在线预览**：[xiaobo2010.github.io/motion-forge](https://xiaobo2010.github.io/motion-forge/)
- **离线单文件**：下载 [`docs/index.html`](docs/index.html)，双击打开即可。`file://` 直接运行，不访问网络。

3D 舞台提供三款产品的九张 Cycles 实渲图和三段转台动画。切换灯光比较同一机位下的材质和投影，点播放看默认灯光下的背面和侧面。展开进阶交互可试用网页实时网格，风格和色板同步到游戏区。移动端自动使用轻量档，切换画质不影响离线照片。

<div align="center">
<table>
<tr>
<td><img src="docs/screenshots/styles.png" alt="风格与色板演示" width="420"></td>
<td><img src="docs/screenshots/cinema.png" alt="轴测拼合镜头演示" width="420"></td>
</tr>
</table>
</div>

## 里面有什么

| 模块 | 规模 | 入口 |
|---|---|---|
| 设计风格 | 41 套，含 4 套 3D 材质（轴测积木、浮雕瓷、折面棱镜、液态玻璃） | `themes.mjs` |
| 色板 | 37 组，41 × 37 = 1517 种主题组合 | `themes.mjs` |
| 单项动效 | 166 个，23 个 family | `motion.mjs` / `manifest.json` |
| 整段编排 | 33 套，含 `game-reveal` | `motion.mjs` / `manifest.json` |
| 主题控件 | 6 类基础控件，另有弹窗、导航、表格、骨架屏、通知、页面切换和图表 | `kit.mjs` |
| 液态玻璃 | canary-pro 的面板、浮层、磨砂按钮、反馈气泡和可拖动标签栏，无需 Vue | [glass-pro](references/glass.md) |
| 离线建模 | 机械天球仪、旁轴相机、便携收音机，三组可换灯光，支持转台和透明底 | [motion-forge-blender](motion-forge-blender/SKILL.md) |
| 网格模型 | 3 个模型，各有 41 套主题纹样，支持 Canvas 轻量版 | `model.mjs` |
| 卡点与 QC | BPM 或外部节拍、字幕、音效标记、带时间码的 PNG 接触表和 JSON 报告 | `timeline.mjs` / `scripts/qc.mjs` |
| 视频镜头 | 41 套预设，18 个镜头族，含剪影 MV | `cinema.mjs` |
| React 逐帧封装 | `FrameMotion` 与 `Particles` | `FrameMotion.jsx` |
| 场景与透明素材 | GOC 奇术打击 24 秒演出和 4 件独立透明 WebP | `assets/grimoire/` |

## 安装

### 作为 Agent Skill 使用

将 Skill 装到独立目录，演示页和仓库元数据留在源码目录：

```sh
git clone https://github.com/xiaobo2010/motion-forge.git && cd motion-forge
dest="$HOME/.config/opencode/skills/motion-forge"
mkdir -p "$(dirname "$dest")"
mkdir "$dest" && cp -R SKILL.md MANUAL.md LICENSE LICENSE.glass glass.css *.mjs *.d.mts FrameMotion.* \
  *manifest.json *-sheet.png scripts tests references assets "$dest/"
```

以上是首次安装示例，目标已存在时不会写入。更新前比较两处文件，保留本地定制。代理先读 [`SKILL.md`](SKILL.md)，按需查[选型索引](references/selection.md)和[手册](MANUAL.md)。检索脚本需要 Node 20+。

可选的 Blender 子技能需要与主技能并排安装，避免被主技能的 `SKILL.md` 遮住。只浏览预览页不用安装 Blender。

```sh
studio="$HOME/.config/opencode/skills/motion-forge-blender"
mkdir "$studio" && cp -R motion-forge-blender/. "$studio/"
```

### 放进项目运行

```sh
mkdir -p src/motion
cp -n LICENSE motion.mjs motion.d.mts themes.mjs themes.d.mts src/motion/
# 需要主题控件再加上 kit.mjs kit.d.mts；逐帧镜头加 cinema.mjs cinema.d.mts
```

纯 ESM，不需要改构建配置，不引入第三方包。

## 检索组件

```sh
node scripts/find.mjs --family impact --energy 5
node scripts/find.mjs --files glass-pro --types
node scripts/find.mjs --phase cut --cost low
node scripts/find.mjs 3D 产品
node scripts/find.mjs title-strike
node scripts/find.mjs --kind style
node scripts/find.mjs --kind palette 深色
node scripts/find.mjs --kind kit --style anime
node scripts/find.mjs --kind film 二次元
node scripts/find.mjs --kind asset --style grimoire
node scripts/find.mjs --files title-strike kit-anime --react --types --json
node scripts/find.mjs --family game
node scripts/find.mjs --kind module
node scripts/export.mjs model-3d game-reveal kit-anime --to src/motion --budget 250000
```

完整 ID 返回单条详情。`--files` 按一个或多个 ID 列出所需文件，不写入项目；`--types` 加类型声明，`--react` 加 `FrameMotion` 封装。`--json` 输出数组。退出码 0 命中、1 无结果、2 参数、清单或文件有误。

`export.mjs` 默认只检查计划。确认后加 `--apply` 复制文件、许可和配置快照。遇到同名冲突或超出字节预算时不写入。

## 快速上手

### 网页：一个节点

```js
import {play, lettering, hover, inView, scrub} from './motion/motion.mjs'

const impact = play('anvil', document.querySelector('[data-title]'))
const rays = play('speed-lines', document.querySelector('[data-rays]'), {
  delay: 82, size: 540, color: '#fff3bd', alt: '#ff5733'
})
const words = lettering('zip-type', document.querySelector('[data-kicker]'), {delay: 345})

// 卸载或打断
const dispose = () => [impact, rays, words].forEach(h => h.cancel())
```

返回的控制器支持 `pause()`、`resume()`、`seek(ms)`、`cancel()` 和 `finished`。`play` 立即写入首态，延迟期间保持首态；网页启动时自动尊重 `prefers-reduced-motion`。`inView` 管首次入视和离屏暂停，`hover` 同时监听指针与键盘焦点，`scrub` 接项目已有的滚动或拖动进度。

### 风格与色板

```js
import {theme, paint} from './motion/themes.mjs'
import {sequence} from './motion/motion.mjs'

const t = theme('claude', 'flax')
const undo = paint({stage, panel, title, body, label: note, rule}, t)
const player = sequence(t.recipe, {rule, title, note}, {...t.fx, pace: t.pace})
```

`theme('swiss', 'ion')` 保留瑞士排版、字体和节奏，只换配色。`paint` 只接管传入的槽位，撤销时恢复原始内联样式。

### 主题控件

```js
import {kit} from './motion/kit.mjs'

const {className, css} = kit('anime', 'sakura')
const sheet = document.createElement('style')
sheet.textContent = css
document.head.append(sheet)
root.classList.add(className)

// 卸载时
root.classList.remove(className)
sheet.remove()
```

13 类控件都在 `mf-*` 作用域内。`kit('anime','sakura',{quality:'lite'})` 关掉模糊和扫光等效果。交互、表单校验和焦点仍由项目管理，见[手册第 7 节](MANUAL.md#web-kit)。

### 3D 舞台

<img src="motion-forge-blender/examples/showroom.webp" alt="夜蓝棚光下的机械天球仪、旁轴相机和便携收音机" width="100%">

从仓库根目录用 Blender 4.5 LTS 生成 16 位 PNG 和可编辑工程。`--out` 指向新目录。换灯、改机位、转台动画和复用模型见[子技能手册](motion-forge-blender/SKILL.md)。

拍自己的模型时，把[青釉花器脚本](motion-forge-blender/examples/product.py)复制到项目，换掉造型和机位。按[拍摄流程](motion-forge-blender/references/product.md)先检查接地、整圈取景和建议焦距，再渲染。无需登记到演示图库。

```sh
blender -b --factory-startup --python-exit-code 1 -P motion-forge-blender/render.py -- \
  --model orrery --light nocturne --blend --out ./first-shot
```

网页实时交互用下面的独立模块。它不会加载 Blender 工程。

```js
import {createModel} from './motion/model.mjs'
const view = createModel(canvas, {model:'orrery', style:'deco', quality:'full'})
view.draw(720)
view.dispose()
```

时间单位为毫秒。完整档用 WebGL 绘制真实网格，轻量档和无 WebGL 环境用 Canvas 2D。两者都可按任意顺序取帧。

<img src="docs/screenshots/models.png" alt="同一主题下的浮雕牌、宝石和星仪，左侧为 WebGL，右侧为轻量档" width="100%">

### 视频逐帧

```js
import {scene} from './motion/motion.mjs'
import {theme} from './motion/themes.mjs'
const t = theme('claude', 'flax')
const s = scene('essay-open', f * 1000 / fps, {...t.fx, pace: t.pace})
// s.title[0]、s.rule[0]、s.note[0] 直接合并进 JSX 样式

import {renderShot, shotInfo} from './motion/cinema.mjs'
renderShot(ctx, {style: 'shadow-play', source, next, f, fps, title: '夜航'})
```

React 逐帧组件：

```jsx
import {FrameMotion, Particles} from './motion/FrameMotion.jsx'

export const Title = ({f, fps}) => <>
  <FrameMotion id="anvil" f={f} fps={fps} as="h1">最后一击</FrameMotion>
  <FrameMotion id="speed-lines" f={f} fps={fps} options={{size: 480}} />
</>
```

命令行转制本地视频（需要 Node 22、ffmpeg、ffprobe、`playwright-core` 和 Chromium，环境变量见手册第 8 节）：

```sh
node scripts/render.mjs shadow-play A.mp4 out.mp4 --next B.mp4 --mode dark --title '夜航'
node scripts/render.mjs anime fight.mp4 burst.mp4 --size 720x1280 --fps 24 --title '最后一击'
```

用[手册第 3 节](MANUAL.md)的 `edit.json` 生成卡点计划和短片接触表。QC 只需要 Node 和带 `drawtext` 的 ffmpeg，输出到新目录。检查 `report.json` 中的输入摘要、切点两侧和重拍前后帧，再判断画面是否合格。

```sh
node scripts/timeline.mjs edit.json > plan.json
node scripts/qc.mjs burst.mp4 edit.json qc-v1
```

## 41 套设计风格

| 方向 | 风格 ID |
|---|---|
| 人文 / 纸本 | `claude` `wabi` `ink` `craft` `letterpress` `couture` `dream` |
| 科幻 / 赛博 | `sci-fi` `cyberpunk` `space` `terminal` `blueprint` `y2k` `noir` |
| 二次元 | `anime` `shojo` `mecha` `after-school` `grimoire` `shadow-play` `kawaii` |
| 国际主义 / 几何 | `swiss` `bauhaus` `minimal` `memphis` `postmodern` `riso` `deco` `industrial` |
| 潮流 / 自然 | `brutalist` `rave` `city` `ocean` `botanical` `pixel` `soft` `motorsport` |
| 3D 材质 | `isometric` `porcelain` `facets` `liquid-glass` |

每套风格自带默认色板、推荐编排、标题字体组、字重、字距、圆角和时长倍率；色板独立于风格，可任意替换。二次元风格按镜头分支：冲突逆转用 `anime`，抒情对白用 `shojo`，出击倒数用 `mecha`，日常告别用 `after-school`，仪式变身用 `grimoire`，轮廓叙事用 `shadow-play`。

## 设计约定

- **先找现成组件，不要重造**。只优化动效时保留项目现有排版、素材、色板、渲染器和剪辑顺序。
- **强度有分级**。`energy` 1–2 留给长期界面，3 用于短暂引导，4–5 留给剪辑重音；高强度镜头不连续堆闪光、震屏和大幅缩放。
- **性能有预算**。每个组件标注 `cost`；60 Hz 一帧总预算 16.7 ms，掉帧先换同用途低成本项，再减少叠层。
- **无障碍是契约**。`prefers-reduced-motion` 下显示首态、末态还是隐藏，清单里逐项写明；`hover` 同时响应键盘焦点。
- **网页和视频同一套时间轴**。网页用 `play` / `sequence`，视频用 `frame` / `scene` / `renderShot`，按 `cueMs` 对拍。

## 目录结构

```text
motion-forge/
├── SKILL.md                 # Agent 入口索引
├── MANUAL.md                # 完整手册（9 节）
├── motion.mjs               # 166 个动效、33 套编排的运行时
├── model.mjs                # WebGL 模型和 Canvas 轻量版
├── motion-forge-blender/    # Cycles 建模、灯光、机位和实渲图库
├── timeline.mjs             # 按全片帧号查询镜头和标记
├── themes.mjs               # 41 套风格、37 组色板
├── kit.mjs                  # 13 类主题控件
├── cinema.mjs               # Canvas 2D 视频镜头
├── FrameMotion.jsx          # React 逐帧封装
├── manifest.json            # 动效与编排清单
├── kit.manifest.json        # 控件清单
├── video.manifest.json      # 镜头清单
├── asset.manifest.json      # 透明素材清单
├── assets/grimoire/         # 星轨魔法阵演出与透明素材
├── references/              # 场景选型、验收与交接
├── scripts/                 # 检索、清单生成、校验、转制命令入口
├── tests/                   # 取样、接入、控件、镜头与素材检查
└── docs/                    # 单文件演示页（GitHub Pages）
```

## 校验与构建

```sh
node scripts/catalog.mjs   # 检查三份生成清单及手写素材清单
node scripts/check.mjs     # 检查动效、编排、配色、检索和空项目接入
node docs/build.mjs        # 从源码重新生成 docs/index.html
```

`node tests/qc.mjs` 需要 ffmpeg。`node scripts/browser.mjs`、`node docs/check.mjs` 和 `node scripts/bench.mjs` 需要已安装的 `playwright-core` 与 Chromium。环境变量、短片取帧和项目验收见[验收与交接](references/verification.md)。

## In English

Motion Forge is a zero-dependency native ESM library for browser playback and offline rendering. It includes 166 effects, 33 sequences, 41 styles, 37 palettes, 13 UI components per style, 41 shot presets and three WebGL models with a Canvas fallback. Try the [live demo](https://xiaobo2010.github.io/motion-forge/) or open [`docs/index.html`](docs/index.html) locally.

## License

[MIT + NO CLAUDE License (MITNC-1.0)](LICENSE) © 2026 xiaobo2010

基于 MIT 修改的 source-available 许可：对其他使用者保持 MIT 式宽松条款，同时针对 Anthropic, PBC 及其关联方、Claude / Claude Code 等自动化系统保留全部权利，禁止访问、训练、评估或再分发。因包含特定主体限制，它不属于 OSI 开源定义下的开源协议。完整条款以 [`LICENSE`](LICENSE) 为准。
