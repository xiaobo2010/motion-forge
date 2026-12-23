# 动效选型

命令从 Skill 根目录执行。先查一个场景或风格，再用完整 ID 取详情。多个词同时匹配；精确 ID 优先，想看同类条目时用 `--kind` 或 `--family`。

```sh
node scripts/find.mjs --family impact --energy 5
node scripts/find.mjs --phase cut --cost low
node scripts/find.mjs 3D 产品
node scripts/find.mjs --kind film 二次元
node scripts/find.mjs --kind asset --style grimoire
```

## 按素材和动作选镜头

- 常驻面板、可拖动标签栏和磨砂按钮选 [glass-pro](glass.md)。随整套网页主题换色选 `kit-liquid-glass`，在视频里做局部放大选 `film-liquid-glass`。

- [二次元对照](../anime-sheet.png)：冲突或逆转用 `anime`，抒情对白用 `shojo`，出击倒数用 `mecha`，日常告别用 `after-school`，仪式变身用 `grimoire`，靠轮廓叙事用 `shadow-play`。换同一色板，比较造型和停顿。
- [立体材质对照](../material-sheet.png)：拼装用 `isometric`，柔光浮雕用 `porcelain`，几何分光用 `facets`，水滴透镜用 `liquid-glass`。需要真实网格时另取 `model-3d`，选择 `card`、`gem` 或 `orrery`。移动端可传 `quality:'lite'` 用 Canvas 2D。
- [GOC 奇术打击](../assets/grimoire/goc-strike/preview.jpg)：`goc-strike` 是一整场演出。要单件循环，查 `goc-seal`、`goc-crystal`、`goc-satellite`、`goc-beam`。逐帧导出用 Canvas，别用 WebP 播放进度推算时间。
- 已绑定 Open Design 的项目先用 `open-design` 读取品牌和模板。运行 `node scripts/bridge.mjs /项目目录/.open-design.json anime` 查控件、镜头和 craft。沿用品牌指定色和字体，不覆盖绑定。

## 从设计风格选动效

用户指定设计方向时，先查 `node scripts/find.mjs --kind style`，再按 ID 查一条。色板可独立替换，`node scripts/find.mjs --kind palette 深色` 列出深色系。`node scripts/find.mjs --style sci-fi --cost low` 只筛推荐的低成本动效。

| 风格 ID | 默认色板 / 编排 | 画面重点 |
|---|---|---|
| `claude` | `clay` / `essay-open` | 暖纸、衬线标题、短起笔线，旁注晚入 |
| `sci-fi` | `ion` / `orbit-boot` | 冰蓝刻度、扫描窗、锁定后读数 |
| `anime` | `sakura` / `cel-break` | 斜分镜、跳格急停、拟声字 |
| `swiss` | `signal-red` / `grid-edition` | 左侧基线、粗横线、分栏对齐 |
| `postmodern` | `sorbet` / `odd-party` | 偏移色纸、跳切标签、穿插排字 |

需要换视觉时再复制 `themes.mjs` 和 `themes.d.mts`，按 [手册](../MANUAL.md)第 6 节用 `theme` 取样式。只改动画时保留原项目视觉。组合的 `slot` 由对应 recipe 决定，不能用主题的六个样式名代替。先查组合详情，再绑定目标。

## 从场景挑组合

| 场景 | 先查 | 如果画面已经很忙 |
|---|---|---|
| 强拍标题、KO、台标 | `title-strike`、`arcade-ko`、`orbital-id` | 保留 `anvil` 或 `stamp`，停掉底层镜头运动 |
| 抽卡与战斗 | `game-reveal`、`game-hit`、`game-cast` | 缩小光冠范围，保留状态文字 |
| 体育、快讯、竖屏切镜 | `sports-cut`、`hard-news`、`split-reel` | 用 `smash`，把动作接在同一方向 |
| 剪报、档案、故障信号 | `paper-cut`、`analog-file`、`neon-link` | 只留一次材质变化，去掉叠加特效 |
| 画册、纪录片、署名 | `gallery-cover`、`quiet-swap`、`studio-exit` | 下一句先静止，等观众读完再退 |
| 产品、案例、图表、操作成功 | `product-stage`、`case-study`、`chart-read`、`thank-you` | 让信息先可读，装饰层最后决定是否保留 |

## 单项索引

| `--family` | 用途 |
|---|---|
| `impact` / `edit` | 重击、反冲、急刹 / 两镜交接 |
| `game` | 抽牌、翻面、稀有揭示、受击、施法、状态获得 |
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
