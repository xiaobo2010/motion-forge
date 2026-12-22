<div align="center">

# Motion Forge

**给 AI 编码代理用的动效组件库：按风格和场景检索，拿到就能跑的代码。**

41 套设计风格 · 37 组色板 · 160 个单项动效 · 32 套整段编排 · 6 类主题控件 · 41 套剪影 MV 镜头 · 零依赖原生 ESM

[![在线演示](https://img.shields.io/badge/demo-GitHub%20Pages-ff4a24?style=flat-square)](https://xiaobo2010.github.io/motion-forge/)
[![License](https://img.shields.io/badge/license-MITNC--1.0-d97706?style=flat-square)](LICENSE)
[![Dependencies](https://img.shields.io/badge/dependencies-0-4c6ef5?style=flat-square)](#放进项目运行)
[![Node](https://img.shields.io/badge/node-%E2%89%A520-5c7cfa?style=flat-square)](#检索组件)

<img src="docs/screenshots/hero.png" alt="Motion Forge 在线演示首屏" width="100%">

</div>

## 它解决什么问题

AI 写动效经常翻车：只会 `opacity` 加 `translate`，或者把一堆特效叠在同一个标题上。网页和视频又各写一套时间轴，换个设计风格就得从头调。

Motion Forge 把动效拆成一份**可检索的清单**：每个组件都带有 id、时长、建议对拍点、目标类型、性能成本、视觉强度，以及可以直接粘贴的网页与逐帧调用。风格、色板、控件和镜头各有清单，组合规则写在手册里。代理只查需要的组件，不把整份 JSON 塞进上下文。

它不是 npm 动画框架。没有安装步骤、打包器或运行时依赖：把 `motion.mjs` 复制进项目，原生 ESM 直接跑。

## 先看一眼

- **在线预览**：[xiaobo2010.github.io/motion-forge](https://xiaobo2010.github.io/motion-forge/)
- **离线单文件**：下载 [`docs/index.html`](docs/index.html)（约 208 KB），双击打开即可。`file://` 直接运行，不访问网络。

演示把 41 套风格里的 15 套代表风格、41 套主题控件、41 套剪影 MV 镜头、40 个单项动效示例、4 套整套编排和片头片尾全部内联进一个 HTML。

<div align="center">
<table>
<tr>
<td><img src="docs/screenshots/styles.png" alt="风格与色板演示" width="420"></td>
<td><img src="docs/screenshots/cinema.png" alt="剪影 MV 镜头演示" width="420"></td>
</tr>
</table>
</div>

## 里面有什么

| 模块 | 规模 | 入口 |
|---|---|---|
| 设计风格 | 41 套，含 4 套 3D 材质（轴测积木、浮雕瓷、折面棱镜、液态玻璃） | `themes.mjs` |
| 色板 | 37 组，41 × 37 = 1517 种主题组合 | `themes.mjs` |
| 单项动效 | 160 个，22 个 family | `motion.mjs` / `manifest.json` |
| 整段编排 | 32 套，按轨道拼好 | `motion.mjs` / `manifest.json` |
| 主题控件 | 卡片、按钮、徽标、输入、进度条、切换按钮，41 套风格 | `kit.mjs` |
| 剪影 MV 镜头 | 41 套预设，18 个镜头族 | `cinema.mjs` |
| React 逐帧封装 | `FrameMotion` 与 `Particles` | `FrameMotion.jsx` |
| 透明素材 | 星轨魔法阵 / GOC 奇术打击整套 24 秒演出 | `assets/grimoire/` |

## 安装

### 作为 Agent Skill 使用

把整个仓库放进支持 `SKILL.md` 的 Skill 目录：

```sh
git clone https://github.com/xiaobo2010/motion-forge.git
cp -r motion-forge ~/.config/opencode/skills/motion-forge
# 也可以是你的 Claude Code / 其他 Agent 的 skills 目录
```

代理先读 [`SKILL.md`](SKILL.md)，按需查 [`MANUAL.md`](MANUAL.md) 的具体章节，用 `scripts/find.mjs` 检索组件。检索脚本需要 Node 20+。

### 放进项目运行

```sh
mkdir -p src/motion
cp -n motion.mjs motion.d.mts themes.mjs themes.d.mts src/motion/
# 需要主题控件再加上 kit.mjs kit.d.mts；逐帧镜头加 cinema.mjs cinema.d.mts
```

纯 ESM，不需要改构建配置，不引入第三方包。

## 检索组件

```sh
node scripts/find.mjs --family impact --energy 5
node scripts/find.mjs --phase cut --cost low
node scripts/find.mjs 3D 产品
node scripts/find.mjs title-strike
node scripts/find.mjs --kind style
node scripts/find.mjs --kind palette 深色
node scripts/find.mjs --kind kit --style anime
node scripts/find.mjs --kind film 二次元
```

完整 ID 返回单条详情：时长、对拍点 `cueMs`、适用目标、参数、性能与无障碍提示，以及可直接复制的 `web` 和 `video` 调用。`--json` 输出完整数组，退出码 0 命中、1 无结果、2 参数有误。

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
[impact, rays, words].forEach(h => h.cancel())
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

换色不改编排：`theme('swiss', 'ion')` 保留瑞士排版和节奏，只换配色与字体。`paint` 只接管传入的槽位，撤销时恢复原始内联样式。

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

返回一份作用域 CSS 和一个外壳类名。卡片、按钮、徽标、输入、进度条、切换按钮都留在 `mf-*` 作用域里，不重写项目全局样式；不支持 `backdrop-filter` 或用户要求减少透明度时自动降级。

### 视频逐帧

```js
import {scene} from './motion/motion.mjs'
const s = scene('essay-open', f * 1000 / fps, {...t.fx, pace: t.pace})
// s.title[0]、s.rule[0]、s.note[0] 直接合并进 JSX 样式

import {renderShot, shotInfo} from './motion/cinema.mjs'
renderShot(ctx, {style: 'shadow-play', source, next, f, fps, title: '夜航'})
```

React 逐帧组件：

```jsx
import {FrameMotion, Particles} from './motion/FrameMotion.jsx'

<FrameMotion id="anvil" f={f} fps={30} as="h1">最后一击</FrameMotion>
<FrameMotion id="speed-lines" f={f} fps={30} options={{size: 480}} />
```

命令行转制本地视频（需要 Node 22、ffmpeg、ffprobe、`playwright-core` 和 Chromium，环境变量见手册第 8 节）：

```sh
node scripts/render.mjs shadow-play A.mp4 out.mp4 --next B.mp4 --mode dark --title '夜航'
node scripts/render.mjs anime fight.mp4 burst.mp4 --size 720x1280 --fps 24 --title '最后一击'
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
├── motion.mjs               # 160 个动效、32 套编排的运行时
├── themes.mjs               # 41 套风格、37 组色板
├── kit.mjs                  # 6 类主题控件
├── cinema.mjs               # Canvas 2D 剪影 MV 镜头
├── FrameMotion.jsx          # React 逐帧封装
├── manifest.json            # 动效与编排清单
├── kit.manifest.json        # 控件清单
├── video.manifest.json      # 镜头清单
├── asset.manifest.json      # 透明素材清单
├── assets/grimoire/         # 星轨魔法阵演出与透明素材
├── scripts/                 # 检索、校验、浏览器检查、视频转制
└── docs/                    # 单文件演示页（GitHub Pages）
```

## 校验与构建

```sh
node scripts/check.mjs     # 检查 160 个单项、32 套编排、1517 种主题配色
node scripts/catalog.mjs   # 检查清单与源码一致
node docs/build.mjs        # 从源码重新生成 docs/index.html
```

可选浏览器检查 `node scripts/browser.mjs` 需要已安装的 `playwright-core` 与 Chromium，环境变量 `PLAYWRIGHT_CORE`、`CHROMIUM` 见手册第 5 节。仓库内检查不能替代目标项目上的帧耗和视觉验收。

## In English

Motion Forge is a zero-dependency motion component library built for AI coding agents. It ships 160 individual effects, 32 multi-track sequences, 41 design styles, 37 palettes, 41 themed UI kits and 41 frame-by-frame cinematic shot presets — searchable through a manifest and runnable as native ESM on the web or in offline frame rendering. Try the [live demo](https://xiaobo2010.github.io/motion-forge/) or open [`docs/index.html`](docs/index.html) locally.

## License

[MIT + NO CLAUDE License (MITNC-1.0)](LICENSE) © 2026 xiaobo2010

基于 MIT 修改的 source-available 许可：对其他使用者保持 MIT 式宽松条款，同时针对 Anthropic, PBC 及其关联方、Claude / Claude Code 等自动化系统保留全部权利，禁止访问、训练、评估或再分发。因包含特定主体限制，它不属于 OSI 开源定义下的开源协议。完整条款以 [`LICENSE`](LICENSE) 为准。
