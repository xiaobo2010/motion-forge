---
name: motion-forge
description: 3D 立体控件、液态玻璃、剪影 MV、网页动效设计与优化、视频包装和逐帧动画组件库。按设计风格和色板选动效，含 Claude 暖纸、科幻未来、二次元、瑞士、后现代。做微交互、悬停、滚动、首屏、动效性能优化、MG、动态排版、2D/3D、粒子、冲击、卡点、快切转场、片头片尾或 Remotion 动画时使用。按 manifest 挑选可运行组件，用原生 ESM 直接播放或逐帧取样。
---

# Motion Forge

先找能直接用的组件。保留项目现有排版、素材、色板和渲染器。只优化动效时，不要顺手重做页面或改剪辑顺序。

1. 先看目标文件和现有动画。确定观众该看哪里、何时看清、何时可以移开视线。网页看触发条件和卸载位置；视频看帧率、镜头边界和音频重拍。
2. 在本 Skill 根目录检索。文字列表合并同主题或同类镜头，`--json` 保留逐条结果。先按用途找候选，再用完整 ID 读取单条。不要把整份 JSON 塞进上下文。不能执行脚本时直接查 `manifest.json` 中的 `id`。

```sh
node scripts/find.mjs --kind recipe
node scripts/find.mjs --family impact --energy 5
node scripts/find.mjs --phase cut --cost low
node scripts/find.mjs 3D 产品
node scripts/find.mjs title-strike
node scripts/find.mjs anvil
```

3. 读 `MANUAL.md` 对应小节。按 `target` 准备层，照抄 `web` 或 `video`。把 `motion.mjs` 复制到项目自己的源码目录，TS 项目同时复制 `motion.d.mts`。React 逐帧组件另带 `FrameMotion.jsx` 和 `FrameMotion.d.ts`。不要让项目运行时访问本机 Skill 目录。若已有同名文件，先比较，勿覆盖定制版本。
4. 先套原时序，只改目标、文案、尺寸和项目色。需要卡点时按 `cueMs` 反推开播位置。主动作不清楚就先减掉争抢注意力的层，再考虑加速。一个物体同时要进场和震动，分别套内外层。
5. 检查首帧、重音前后、末帧和第二次触发。网页再测窄屏、焦点、减弱动态及卸载；视频再测倒着取帧、切点两侧和阅读停留。发现掉帧，先换同用途低成本项。明确区分实测与预估。

## 场景与透明素材

- [星轨魔法阵 / GOC 奇术打击](assets/grimoire/goc-strike/index.html)：`node scripts/find.mjs --family goc-strike` 列出整套演出、五芒星主阵、棱晶、卫星符印和下击光束。查 `--kind asset --style grimoire` 可按风格取件。
- `asset.manifest.json` 的路径相对本 Skill 根目录。整套复制 `files`，单件只取 `path`。这些 ID 用于检索，不传给 `play()`。见手册第 9 节。

## 控件与视频

[二次元对照](anime-sheet.png) · [立体材质对照](material-sheet.png)

- 查 `node scripts/find.mjs --kind style 3D`。拼装用 `isometric`，柔光浮雕用 `porcelain`，几何分光用 `facets`，液态玻璃用 `liquid-glass`。网页和视频的材质差异见手册第 7 节。

- 主题配套按钮、卡片、输入、徽标、分段切换和进度条：查 `kit.manifest.json` 或 `node scripts/find.mjs --kind kit --style anime`，读手册第 7 节。用 kit 的作用域，避免重写项目全局 CSS。
- 视频转制、片名与 MV：查 `video.manifest.json` 或 `node scripts/find.mjs --kind film 二次元`，读手册第 8 节。以 `film-` 开头的是清单 ID，调用时传 `style`，如 `shadow-play`。纯元素动效仍查 `manifest.json`。
- 二次元先按镜头分支：冲突或逆转用 `anime`，抒情对白用 `shojo`，出击倒数用 `mecha`，日常告别用 `after-school`，仪式变身用 `grimoire`，靠轮廓叙事用 `shadow-play`。检查相同色板下的造型和停顿。
- 与 Open Design 一起用：项目已绑定时先按 `open-design` 读品牌和模板，再看 `node scripts/bridge.mjs /项目目录/.open-design.json anime` 输出的控件、镜头和 craft 路径。不覆盖绑定，不替换品牌指定色或字体。只要动效时不引入控件。

## 从设计风格选动效

用户指定设计方向时，先查 `node scripts/find.mjs --kind style`，再按 ID 查一条。色板可独立替换，`node scripts/find.mjs --kind palette 深色` 列出深色系。`node scripts/find.mjs --style sci-fi --cost low` 只筛推荐的低成本动效。

| 风格 ID | 默认色板 / 编排 | 画面重点 |
|---|---|---|
| `claude` | `clay` / `essay-open` | 暖纸、衬线标题、短起笔线，旁注晚入 |
| `sci-fi` | `ion` / `orbit-boot` | 冰蓝刻度、扫描窗、锁定后读数 |
| `anime` | `sakura` / `cel-break` | 斜分镜、跳格急停、拟声字 |
| `swiss` | `signal-red` / `grid-edition` | 左侧基线、粗横线、分栏对齐 |
| `postmodern` | `sorbet` / `odd-party` | 偏移色纸、跳切标签、穿插排字 |

需要换视觉时再复制 `themes.mjs` 和 `themes.d.mts`，按 `MANUAL.md` 第 6 节用 `theme` 取样式。只改动画时保留原项目视觉。组合的 `slot` 由对应 recipe 决定，不能用主题的六个样式名代替。先查组合详情，再绑定目标。

## 从场景挑组合

| 场景 | 先查 | 如果画面已经很忙 |
|---|---|---|
| 强拍标题、KO、台标 | `title-strike`、`arcade-ko`、`orbital-id` | 保留 `anvil` 或 `stamp`，停掉底层镜头运动 |
| 体育、快讯、竖屏切镜 | `sports-cut`、`hard-news`、`split-reel` | 用 `smash`，把动作接在同一方向 |
| 剪报、档案、故障信号 | `paper-cut`、`analog-file`、`neon-link` | 只留一次材质变化，去掉叠加特效 |
| 画册、纪录片、署名 | `gallery-cover`、`quiet-swap`、`studio-exit` | 下一句先静止，等观众读完再退 |
| 产品、案例、图表、操作成功 | `product-stage`、`case-study`、`chart-read`、`thank-you` | 让信息先可读，装饰层最后决定是否保留 |

## 单项索引

| `--family` | 用途 |
|---|---|
| `impact` / `edit` | 重击、反冲、急刹 / 两镜交接 |
| `mask` / `cinema` | 纸、水、几何遮罩 / 拉焦、推镜、胶片 |
| `ui` / `layout` | 手感、反馈、加载、滚动 / 网格、错峰、读数 |
| `depth` / `space` | 透视翻转、视差、分解 / 线框、球面、螺旋 |
| `type` / `vector` | 逐字、分行、字距 / SVG 和图表 |
| `burst` / `ambient` | 瞬时装饰、速度线、漏光 / 浮尘、等高线、网点 |
| `folio` / `splice` | 批注、栏线、脚注 / 阶梯、沙漏、扇扫快切 |
| `cel` / `axis` | 跳格、漫画分镜、拟声字 / 折页、吊牌、螺旋入座 |
| `signal` / `kinetic` | HUD、数据读数 / 弹跳、穿插、滚筒字 |
| `gesture` / `botanic` | 页签、磁吸、滚动透视 / 花瓣、叶影、水纹 |
| `instrument` / `graphic` | 雷达、波形、透视跑道 / 几何、套印、彩带 |

默认 `energy` 1 到 2 用于长期界面，3 用于短暂引导，4 到 5 留给剪辑重音。循环只留给有持续意义的状态或氛围，不能替代信息反馈。高强度镜头不要连续堆闪光、震屏和大幅缩放。
