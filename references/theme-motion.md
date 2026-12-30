# 主题动画重写清单

基线 `c260374`。上轮重做了 41 套样张和控件，下面只核对播放时的动作。保留动效名、主题名、ID、槽位和时长，按同色板、同进度检查差异。

已重写 2 组编排中的 7 个动效。剩余 9 组重复编排、92 个旧动效。Canvas 镜头尚未改动。

- `orbit-boot`：科幻未来风从左侧扫开视窗，准星旋入；机甲出击从斜缝开舱，四面夹爪扣合；复古终端逐行刷新，游标分格移动。
- `blue-hour`：少女漫扉页的标题从两侧沿弧线收拢；幻梦流体的字从中间向两侧依次落下，下方泛起双环；水下微光的标题随波上浮，水纹从下沿升起。

## 网页和逐帧编排

41 个主题使用 25 套编排。固定 `marine` 色板和 `pace: 1`，分别在完整档、轻量档取编排的 13%、31%、48%、67%、86% 五帧。基线有 11 组共 27 个主题的 `scene()` 结果组内完全相同。以下列出各组负责的轨道，优先拆分这些动作。

| 编排 | 主题 | 动效 ID |
|---|---|---|
| `orbit-boot` | 科幻未来风、机甲出击、复古终端 | `scan-window` `boot-bar` `reticle` `radix` |
| `essay-open` | Claude暖纸、手工装帧 | `proof-line` `quill` `margin-note` |
| `blue-hour` | 少女漫扉页、幻梦流体、水下微光 | `pond-drop` `arch-type` `quill` |
| `quiet-swap` | 黄昏电车、侘寂茶室、液态玻璃 | `crossfade` `museum` |
| `sun-medal` | 星轨魔法阵、装饰艺术 | `sun-rays` `screw-in` `squeeze-type` |
| `studio-exit` | 黑白影绘、黑色电影 | `type-evaporate` `crt-off` |
| `odd-party` | 后现代拼贴、奶油手帐、孟菲斯 | `cel-hop` `memphis-pop` `knit-type` |
| `ink-garden` | 东方水墨、植物图鉴 | `seed-bloom` `quill` `stamp` |
| `print-desk` | 报刊铅字、孔版双色 | `hinge-top` `print-drift` `reel-type` |
| `iso-kit` | 工程蓝图、工业铭牌、轴测积木 | `iso-land` `concertina` `margin-note` |
| `sports-cut` | 地下舞场、竞速赛道 | `whip` `shock-ring` `skid` `ticker` |

另 14 个主题各自使用一套编排，仍沿用旧动效。它们没有整套重复，改共享动效时要回看对应样张。

| 编排 | 主题 | 动效 ID |
|---|---|---|
| `cel-break` | 少年漫爆格 | `manga-panel` `smear-run` `star-cut` `comic-punch` |
| `grid-edition` | 瑞士国际主义 | `column-set` `boot-bar` `scan-window` |
| `shape-study` | 包豪斯 | `bauhaus-pack` `column-set` `quill` |
| `hard-news` | 新粗野主义 | `smash` `underline` `split-lines` |
| `neon-link` | 赛博朋克 | `buffer-tear` `zip-type` `registration` |
| `orbital-id` | 千禧银饰 | `warp-field` `coin` `shock-ring` `wipe-label` |
| `confetti-win` | 柔形玩具 | `hinge-top` `ribbon-rain` `bounce-type` |
| `night-flight` | 深空航行 | `prism-tunnel` `hourglass` `arch-type` |
| `gallery-cover` | 高定画册 | `film-gate` `line-lift` `museum` |
| `metro-run` | 城市流行 | `rail-cut` `range-lock` `radix` |
| `case-study` | 极简白盒 | `book-open` `draw-path` `bento` |
| `pixel-start` | 像素街机 | `bit-build` `cel-hop` `star-cut` |
| `product-stage` | 浮雕瓷 | `hangar` `light-pass` `squeeze-type` |
| `split-reel` | 折面棱镜 | `shutter` `split-lines` `underline` |

## 主题推荐的单项动效

上面 25 套编排共用 60 个动效。`themes.mjs` 的 `effects` 还推荐了以下 39 个，合计 99 个。其余 67 个单项不在这次主题清单内。

- 画面与转场：`diamond` `tide` `rack-focus` `slow-push` `breath` `swell` `stair-cut` `corner-fold`
- 控件与反馈：`press` `hover-lens` `hover-tab` `hover-magnet` `hover-depth` `switch-pop` `rubber-drop`
- 排版与纸面：`ransom` `scatter` `ink-spray` `halftone` `bookmark` `footnotes` `wind-up`
- 空间与物件：`turntable` `exploded` `wire-cube` `globe` `gyroscope` `paper-orbit` `pendant`
- 信号与数据：`equalizer` `contours` `packet` `radar-sweep` `dial-ticks` `phase-plot`
- 自然环境：`petal-fall` `reed` `fireflies` `deep-bubbles`

## Canvas 镜头

`cinema.mjs` 单独绘制，改网页编排不会改变这些镜头。固定同一张源图、`marine` 色板、空标题和 160×90 画布，在 101 帧中取第 16、39、65 帧（从 0 起）。完整档、轻量档分别比较，以下 12 组共 35 个主题在组内像素相同。

| 镜头族 | 主题 |
|---|---|
| `folio` 书页留白 | Claude暖纸、侘寂茶室、手工装帧、高定画册、极简白盒 |
| `scope` 扫描解锁 | 科幻未来风、工程蓝图、赛博朋克、复古终端、像素街机 |
| `columns` 分栏快门 | 瑞士国际主义、报刊铅字、包豪斯、新粗野主义 |
| `rose` 花瓣扉页 | 少女漫扉页、奶油手帐、柔形玩具 |
| `orbit` 星轨解印 | 星轨魔法阵、装饰艺术、千禧银饰 |
| `print` 错版拼贴 | 后现代拼贴、孟菲斯、孔版双色 |
| `launch` 装甲开舱 | 机甲出击、工业铭牌 |
| `rail` 车窗逆光 | 黄昏电车、城市流行 |
| `wash` 水墨渗边 | 东方水墨、植物图鉴 |
| `speed` 斜带追切 | 地下舞场、竞速赛道 |
| `tide` 浮光波窗 | 水下微光、幻梦流体 |
| `gate` 银幕开幅 | 黑色电影、深空航行 |

轴测积木、浮雕瓷、折面棱镜、液态玻璃、黑白影绘、少年漫爆格各有独立镜头，不列入共用镜头重写范围。
