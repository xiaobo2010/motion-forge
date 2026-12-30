# Motion Forge 使用手册

## 1. 取件与清单

`motion.mjs` 提供单项动效和组合编排。控件、镜头和素材可独立取用。原生 ES 模块不依赖 CDN、字体或第三方动画库，`FrameMotion.jsx` 使用项目已有的 React。清单、检索脚本和说明文件不进前端包。

```sh
S="$HOME/.config/opencode/skills/motion-forge"
node "$S/scripts/find.mjs" --family type
node "$S/scripts/find.mjs" --kind fx --cost low --json
node "$S/scripts/find.mjs" sports-cut
node "$S/scripts/find.mjs" --files sports-cut --types
node "$S/scripts/find.mjs" --files kit-anime film-anime --json
mkdir -p src/motion
cp -n "$S/LICENSE" "$S/motion.mjs" "$S/motion.d.mts" src/motion/
```

检索用 Node 20+。`S` 指向 Skill 根目录，后文相对命令从该目录执行。多个关键词同时满足才命中，大小写不限。完整 ID 区分大小写，返回一条详情；文字列表合并同主题的控件和镜头，`--kind film` 按镜头族列出预设和时长。检索加 `--json` 返回逐条数组。退出码 0 命中、1 无结果、2 参数、清单或文件有误。指定 `--kind` 时所需清单缺失会报错，普通搜索会提示缺失并继续查可用清单。

`--files` 只读，接受一个或多个完整 ID，不与搜索筛选混用。输出去重后的源路径、目标文件名和字节数；加 `--json` 得到 `{source,target,bytes}` 数组。`source` 相对 Skill 根目录，`target` 放在项目专用目录下。先检查同名文件，不覆盖定制版。上例的 `cp` 只演示 `sports-cut` 的 TS 取件。项目使用 `FrameMotion` 时加 `--react`，需要类型时加 `--types`。风格 ID 只取视觉模块，要播放默认编排需再传 `recipe` 的 ID。控件和镜头传完整的 `kit-`、`film-` ID；取件清单针对项目运行，不包含命令行转制环境。复制时保留 [LICENSE](LICENSE)。

### 按需导出

```sh
node scripts/export.mjs game-reveal kit-anime model-3d --types --to src/motion --budget 250000
node scripts/export.mjs game-reveal kit-anime model-3d --types --to src/motion --budget 250000 --apply
```

默认只列计划。`new` 表示新文件，`same` 跳过，`conflict` 表示同名内容不同、目录或软链。冲突或超预算时整批不写，退出 1。确认内容后加 `--apply`，目标目录路径不能经过软链。复制以模块为单位，多个 ID 共用的文件只取一次。`bytes` 包含许可和所选类型，不计 `motion-forge-*.json` 快照；快照记录 ID、选项和各文件 SHA-256。换版本遇到定制文件时，先导出到新目录再比较。

`manifest.json` v1 的 `effects[]` 每项直接对应一个运行时 ID。`recipes[]` 是可以整段播放的组合，包含每轨的时长和起点。`modules[]` 中的 `model-3d` 和 `timeline` 是取件 ID，不传给 `play()`。

| 字段 | 怎么用 |
|---|---|
| `id`、`name`、`family`、`tags` | 调用只用 `id`，其余字段供选型。`motion` 描述画面，`usage` 写明素材、摆位及限制。 |
| `kind`、`target`、`count` | 看下表准备目标。`group` 的数量是取样默认值；`fx` 为完整档数量，轻量档按返回的数组长度建节点。 |
| `phase` | `enter` 到达目标状态，`exit` 退出，`cut` 双层换镜，`accent` 短促强调，`loop` 可循环。`play` 默认只播一遍。 |
| `ms`、`cueMs` | 毫秒。`cueMs` 是建议对拍点，相对组件起始；如 `anvil` 约 106ms 触底。循环的对拍点仅是一个参考姿态。 |
| `energy`、`cost` | 视觉强度 1 至 5；`low`、`medium`、`high` 是按默认节点数和渲染属性估计的相对成本，不是设备帧率承诺。 |
| `properties`、`params` | 本组件会写的 CSS 属性和适用的取样选项。`reduced` 指明减弱动态后显示首态、末态、新镜还是隐藏。 |
| `web`、`video`、`plainText` | 可直接使用的表达式。`f` 是镜头内帧号，`fps` 是项目帧率。`plainText` 仅适用于短纯文字。 |
| `tracks` | 每轨 `slot` 对应项目中一个具名图层，`at` 为相对组合起点的毫秒数；`duration` 已包含该组合的时长调整。 |

| kind | 网页目标 | 逐帧取样返回值 |
|---|---|---|
| `one` | `el`：单个块级、行内块或 SVG 节点 | `[style]`，清单示例已经取 `[0]` |
| `pair` | `[outgoing, incoming]`：旧镜、新镜，同框重叠，新镜在上 | 两个样式，顺序相同 |
| `group` | `items`：节点数组或 NodeList，顺序即编排顺序 | 每项一个样式，传 `{count:items.length}` |
| `fx` | `host`：有尺寸的定位容器，自动添加无交互装饰层 | 一组绝对定位部件样式，放入 `Particles` 或逐个赋给空元素 |

## 2. 网页：播放、撤销、交互

```js
import {play, lettering, hover, scrub, inView, sequence} from './motion.mjs'

const impact = play('anvil', document.querySelector('[data-title]'))
const sparks = play('speed-lines', document.querySelector('[data-rays]'), {
  delay:82, size:540, color:'#fff3bd', alt:'#ff5733'
})
const words = lettering('zip-type', document.querySelector('[data-kicker]'), {delay:345})
const dispose = () => [impact, sparks, words].forEach(h => h.cancel())
```

`play` 立即写首态；延迟期间保持首态。`duration` 覆盖默认时长，`delay` 是额外的非负毫秒数。`paused:true` 只画首态。`h.pause()` 暂停，`h.resume()` 续播，`h.seek(ms)` 跳到含延迟的位置，`h.duration` 包含延迟。`await h.finished` 首次结束得到 `'finished'`，提前取消得到 `'cancelled'`；无限循环在取消前不会完成。手动 `seek` 只定位，不发完成事件。重复播放建议重新调用。

完成后内容层保留末态；一次性装饰播放完自动移除。`cancel()` 会恢复被接管的原始内联属性、移除装饰。卸载时调用 `dispose()`。同一内容节点启动新播放会取消原控制器（包括同组其他节点），装饰层可以并存。退出后要由项目卸载、隐藏或移走焦点，`opacity:0` 不能禁用点击。不要在同一节点叠 CSS transition 或项目已有的 transform，给动画单独套一层。

```css
.mf-stage { position: relative; overflow: hidden; isolation: isolate; background: #12151b; }
.mf-shot, .mf-fx { position: absolute; inset: 0; }
.mf-fx { pointer-events: none; }
.mf-shot > img, .mf-shot > video { width: 100%; height: 100%; object-fit: cover; }
```

给 `.mf-stage` 设置实际高度或 `aspect-ratio`。`pair` 两个 `.mf-shot` 不要用不同的 z-index 颠倒顺序。`shutter`、`flip-card`、`trapdoor`、`stack-pop` 会看见衬底。`slash`、`iris`、`page-peel`、`buffer-tear` 和 `crossfade` 用不透明的新镜。网页换镜前先解码素材，交互面板同步设置非活动镜的 `inert` 和焦点，别把两份控件都留在 Tab 顺序里。

```js
const cut = play('whip', [outgoing, incoming])
const grid = inView('bento', cards, {host:gridRoot, columns:3})
const ambient = inView('wire-cube', ornament, {size:260, color:'#ecfaff', alt:'#348bd1'})
const unbind = hover('hover-lens', image, {host:link})
const progress = scrub('exploded', layers)
progress.set(0.45)
```

`inView` 首次入视播放；循环类自动循环，离屏暂停，回到视口继续。不支持 IntersectionObserver 时直接播放。观察固定外壳，尤其是从屏幕外进场的节点。`hover` 返回解绑函数 `unbind()`，监听指针与键盘焦点，快速反向时从当前进度返回。`host` 要能接收焦点或包含可聚焦控件。`scrub` 接受 0 到 1 的绝对进度，与项目已有滚动或拖动回调相连；没有事件时不跑帧。以上控制器用完调用 `cancel()`，`hover` 调 `unbind()`。

没有现成滚动驱动时，把 `track` 设为比视口高的段落，内部舞台用 `position:sticky;top:0`。只读外壳位置，避免被动画本身干扰：

```js
function bindScroll(track, player) {
  let task = 0
  const update = () => {
    task = 0
    const {top, height} = track.getBoundingClientRect()
    player.set(-top / Math.max(1, height - innerHeight))
  }
  const schedule = () => { if (!task) task = requestAnimationFrame(update) }
  addEventListener('scroll', schedule, {passive:true})
  addEventListener('resize', schedule)
  update()
  return () => {
    removeEventListener('scroll', schedule)
    removeEventListener('resize', schedule)
    cancelAnimationFrame(task)
    player.cancel()
  }
}
```

`lettering` 只接管非空纯文本标题，用 `Intl.Segmenter` 拆字素，保留组合字符和空格，无支持时整词处理。已有嵌套样式、连写文字或需要精确字偶距时改用整行 `line-lift`。React/Vue 自己管理的子节点不要交给 `lettering` 重写，直接传渲染好的节点数组。

## 3. 视频：纯帧渲染

`sample(id, ms, options)` 和 `frame(id, f, fps, options)` 都返回样式数组。它们不读 DOM、系统时间或系统的动画偏好。输入早于起点显示首帧，超过时长保持末帧；`loop:true` 对非负时间取余。`delay` 只属于网页播放，视频用 `f - startFrame`。每帧从绝对时间计算，不依赖前一帧，允许并行和倒序渲染。

```jsx
import {FrameMotion} from './FrameMotion.jsx'

export function Reveal({f, fps, before, after, title}) {
  return <div style={{position:'absolute', inset:0, overflow:'hidden', background:'#10141c'}}>
    <FrameMotion id="match-zoom" f={f} fps={fps} style={{position:'absolute', inset:0}}>
      {before}{after}
    </FrameMotion>
    <FrameMotion id="shock-ring" f={f-Math.round(.12*fps)} fps={fps}
      options={{size:730, color:'#ffe9c4', alt:'#ff632c'}} />
    <FrameMotion id="anvil" f={f-Math.round(.056*fps)} fps={fps} as="h1"
      style={{position:'absolute', inset:0, margin:0, display:'grid', placeItems:'center', color:'white', fontSize:128}}>
      {title}
    </FrameMotion>
  </div>
}
```

`before` 和 `after` 传两个铺满尺寸的 React 元素。Remotion 里取 `const f = useCurrentFrame()`、`const {fps} = useVideoConfig()` 并传给 `Reveal`，Sequence 内的帧号已经局部化。不要在渲染函数里调用 `play`、计时器或 CSS 自动动画。`FrameMotion` 给组元素逐项包 div，传 `text="短标题"` 则拆成逐字 span。SVG 直接用 `<path pathLength={1} fill="none" stroke="currentColor" d={d} style={frame('draw-path', f, fps)[0]}/>`。

要踩在第 `B` 帧：`startFrame = B - Math.round(cueMs * fps / 1000)`。如果改了时长，先乘 `duration / ms`。比如 30fps 的第 48 帧落锤，以第 45 帧为起点。恰好占满 N 帧且最后一帧必须定型，设 `duration:(N-1)*1000/fps`（N 至少为 2）。循环一圈占 N 帧用 `duration:N*1000/fps`，不要重复放首尾帧。短切先看原帧率能否采到关键动作，24fps 的一帧约 41.7ms。

### 剪辑标记与短片验收

以下 `edit.json` 对应 4 秒、24 fps 的短片。也可以删去 `bpm`，用 `"beatsMs":[0,430,887,1260]` 传入递增的实测节拍。`offsetMs` 只平移节拍。`cutsMs` 是新镜首帧的时间。

```json
{
  "fps": 24, "frames": 96, "preset": "anime", "params": {"palette":"sakura"},
  "cutsMs": [1000,2000,3000], "bpm": 137, "offsetMs": 95,
  "cues": [{"id":"title-strike","slot":"title","beat":2,"pace":1.2}],
  "subtitles": [{"text":"回声","atMs":1000,"endMs":2100}],
  "sounds": [{"id":"snare","beat":2}]
}
```

```sh
node scripts/timeline.mjs edit.json > plan.json
node scripts/qc.mjs in.mp4 edit.json qc-v1
```

时间轴命令必须提供 `frames`。节拍和绝对时间二选一，`beat:0` 表示片内第一个节拍。切点、节拍和音效取最近帧，字幕末帧不含在内。组合必须指定对拍轨道 `slot`，单项只写 `id`。起点为 `hitMs - (轨道延迟 + 按时长折算的 cueMs) * pace`，保留小数毫秒；起点在片头前时从中途取样。

用 `--files timeline` 取运行模块，项目加载 `plan.json` 后按全片帧号取样：

```js
import {timelineFrame} from './timeline.mjs'
const {shot,f,frames,fps,layers,subtitles,sounds}=timelineFrame(plan,globalFrame)
```

`shot` 从 0 开始，`f` 是镜头局部帧号。`renderShot` 需要至少两帧，单帧镜头可直接用源帧。`layers` 只列正在播放的动效，`styles` 是 `sample` 数组或 `scene` 槽位表。字幕和音效是标记，由项目排版、混音；倒序取样不会播放声音。

QC 需要带 `drawtext` 的 ffmpeg，输入应为已经导出的短片。`frames` 可省略，填写时必须等于按指定 fps 从零取样的实际帧数。接触表按首尾、切点两侧、重拍及前后各一帧和动效落点去重，每页最多 20 帧，超过 1,200 帧请分段。`report.json` 记录输入与接触表的 SHA-256、配置、时间轴、帧号和行列。`preset` 和 `params` 由剪辑者填写，脚本不从像素推断预设，也不改片。输出必须是新目录。

## 4. 直接用整套编排

游戏揭示用 `sequence('game-reveal',{card,faces:[back,front],aura,badge},{...theme('anime').fx,quality:'lite'})`。`card` 包住重叠的正反面，`aura` 放在卡框后，`badge` 用文本标明稀有度。934ms 翻到正面，光冠同拍展开。只做受击、施法或增益提示时，单独用 `game-hit`、`game-cast`、`game-status`。

`node scripts/find.mjs title-strike` 给出所有轨道。网页把现有元素按 `slot` 绑定。镜头层包住其余图层，`burst` 是标题后方的独立特效容器；不要把 `camera` 和 `title` 指向同一个节点。

```js
const h = sequence('title-strike', {camera, title, burst, caption}, {
  slots:{burst:{size:720, color:'#fff5db', alt:'#fa6631'}}
})
```

`sequence` 也支持暂停、定位、继续和取消，`finished` 返回每轨状态的数组。视频用 `scene` 得到同名轨道的样式数组，单层取 `[0]`。组合没有自动读取 DOM 的能力，组轨在视频端传实际 `count`；如 `sports-cut` 的 `slots:{number:{count:digits.length}}`。

```jsx
import {scene} from './motion.mjs'
import {Particles} from './FrameMotion.jsx'

export function TitleStrike({f, fps, title, caption}) {
  const s = scene('title-strike', f*1000/fps, {
    slots:{burst:{size:720, color:'#fff5db', alt:'#fa6631'}}
  })
  return <div style={{position:'absolute', inset:0, overflow:'hidden', background:'#151314'}}>
    <div style={{position:'absolute', inset:0, display:'grid', placeItems:'center', color:'#fff5db', ...s.camera[0]}}>
      <Particles styles={s.burst}/>
      <strong style={{position:'relative', fontSize:144, lineHeight:1, ...s.title[0]}}>{title}</strong>
      <div style={{position:'absolute', top:'67%', fontSize:36, ...s.caption[0]}}>{caption}</div>
    </div>
  </div>
}
```

组合时长只计算动作。字幕阅读、尾帧定格和音乐留白另算。`tracks(name)` 可取实际时间表；视频整体快放 1.25 倍时把传入 `scene` 的时间乘 1.25，不要分轨改速度。

## 5. 参数、性能与验收

| 选项 | 默认值和边界 |
|---|---|
| `duration`、`loop` | 正毫秒数，默认清单 `ms`；只建议 `phase:loop` 开循环。组合默认使用每轨固定时长，可用 `pace` 等比缩放。 |
| `count`、`columns` | 1 至 256 的整数。网页组取实际节点数；`bento` 默认按数量平方根向上取整估计列数。 |
| `size` | 正数，默认 360 CSS px，控制特效展开范围，不是容器宽度。容器会裁边，放射线可略超出。视频按合成像素给值。 |
| `color`、`alt` | 默认 `currentColor`、`#ff7043`，用项目主色、辅色替换。传合法 CSS 颜色。 |
| `seed` | 整数，默认 17。用于清单列出的粒子或散点，跨帧固定。 |
| `reduced` | 网页启动时读 `prefers-reduced-motion`，纯取样默认 false。设 true 时立即呈现静态结果，不运行循环；视频需主动传入。 |
| `quality` | 默认 `full`。低配设备传 `lite`，精简粒子、遮罩和滤镜。`kit` 第三参、`renderShot` 和 `createModel` 也接收该选项。轻量档仍有动效，减弱动态需另行处理。 |

用 `low` 做列表和常驻微交互。`medium` 关注遮罩面积、图层数和绘制成本。`high` 优先留给短暂局部或离线渲染。循环默认用 `inView`，保留停播控件；页面隐藏期间若要冻结进度，接 `visibilitychange` 暂停和恢复。不要常驻 `will-change`。

### 独立网格模型

```js
import {createModel} from './model.mjs'
const lite = matchMedia('(pointer: coarse), (max-width: 780px)').matches || navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4
const view = createModel(canvas,{model:'orrery',style:'deco',quality:lite?'lite':'full'})
view.draw(1000 * f / fps)
```

`card` 为浮雕牌，`gem` 为切面宝石，`orrery` 为多环星仪。41 套风格各有纹样，可另传 `palette`。完整档用 WebGL 网格、透视、深度测试、法线光照和景深着色，结果合成到独立的透明 2D 画布。轻量档或 WebGL 不可用时改用 Canvas 图形，`view.backend` 分别报告 `webgl`、`canvas2d`。`draw(ms)` 不自启时钟；网页离屏时停调，减弱动态时只画一次，切换和卸载前调 `view.dispose()`。移动端建议限制 DPR 为 1，优先用实机帧耗决定是否提档。原有 `motion.mjs` 和 `cinema.mjs` 不加载网格。

目标为 60Hz 时一帧总预算约 16.7ms，120Hz 约 8.3ms，脚本只能用其中一部分。先在目标机复现滚动或切镜，录制 Performance，区分 JS、布局、绘制和合成成本。先关全屏模糊，再减少特效叠层和同时运动节点数，最后才缩短编排。低配替代见单项 `usage`。减少动态时保证真实信息不藏在退出层、背面、装饰层或鼠标悬停状态里。

项目验收、清单维护、浏览器依赖和检查命令见[验收与交接](references/verification.md)。仓内检查不能替代目标项目上的帧耗和视觉验收。

## 6. 风格、色板与节奏

`themes.mjs` 可单独使用，不加载播放器、字体或外部图片。把它和 `themes.d.mts` 放在 `motion.mjs` 旁。`manifest.json` 的 `styles[]` 记录默认色板 `palette`、推荐单项 `effects`、编排 `recipe`、时长倍率 `pace`、构图提示 `usage`，以及标题字体组、字重、字距（em）、面板圆角（px）和装饰类型。`palettes[]` 的 `tone` 为 light 或 dark。风格名代表设计方向，Claude 暖纸使用系统字体和自制色板。

```sh
node scripts/find.mjs --kind style
node scripts/find.mjs --kind palette 深色
node scripts/find.mjs --style anime --cost low
node scripts/find.mjs claude
node scripts/find.mjs essay-open
```

`theme('swiss')` 用默认红黑，`theme('swiss','ion')` 保留瑞士排版，改用深底冰蓝。换色不改编排。`stage` 负责底色和背景纹样，`panel` 是内容实底，`title`、`body`、`label`、`rule` 分别给标题、正文、短标签和装饰线。尺寸、网格、图片和文案由项目提供。把文字放在 `panel` 内，避免底纹穿过小字。`bg`、`surface` 配 `ink`，`accent` 配 `onAccent`，`alt` 仅作装饰。文字对比度按纯色计算；叠加照片、滤镜或透明度后需在实际项目复查。

`t.fx` 包含 `color`、`alt` 和 `themeId`。把它展开传给 `sequence` 或 `scene`，共用编排的主题也能选择不同动作，轨道名和时长不变。`orbit-boot` 支持 `sci-fi`、`mecha`、`terminal`，`blue-hour` 支持 `shojo`、`dream`、`ocean`。只想套用配色时传 `{color:t.fx.color, alt:t.fx.alt}`。各主题使用的编排和镜头见[主题动画清单](references/theme-motion.md)。

网页示例：`stage` 包住 `panel`，`panel` 内有标题、空线条、正文和旁注。各变量指向不同的现成 DOM 节点。`paint` 只接管传入的槽位。它会保存节点原来的内联样式，撤销时整份恢复；使用专用外壳，避免其他代码同时改这些节点的内联样式。换主题前先取消动画、再撤销旧主题。

```js
import {theme, paint} from './themes.mjs'
import {sequence} from './motion.mjs'

const t = theme('claude', 'flax')
const undo = paint({stage, panel, title, body, label:note, rule}, t)
const player = sequence(t.recipe, {rule, title, note}, {...t.fx, pace:t.pace})
const dispose = () => { player.cancel(); undo() }
```

视频可以直接使用同样的颜色和样式对象。下面沿用网页中的轨道名。标题和线条需要能应用 transform，旁注用行内块。改成其他风格时先查对应的组合轨道；若只换视觉可保留 `essay-open`。

```jsx
import {theme} from './themes.mjs'
import {scene} from './motion.mjs'

const t = theme('claude','flax')
export function Essay({f,fps,heading,note,copy}) {
  const s = scene('essay-open', f*1000/fps, {...t.fx, pace:t.pace})
  return <section style={t.stage}>
    <article style={t.panel}>
      <h1 style={{...t.title,...s.title[0]}}>{heading}</h1>
      <i aria-hidden="true" style={{...t.rule,...s.rule[0]}}/>
      <p style={t.body}>{copy}</p>
      <span style={{...t.label,...s.note[0]}}>{note}</span>
    </article>
  </section>
}
```

`sequence` 与 `scene` 的 `pace` 默认 1，传入正数会把各轨的起点和时长同时乘以该数。0.8 表示缩短 20%，1.2 表示延长 20%。`tracks` 和清单始终给出原时序。单项用 `duration:info(id).ms*t.pace`，卡点也乘同一倍率。`theme` 不播放动画，`paint` 不生成节点。循环、特效和纯文字拆分沿用前文接口。

新增主题的步骤见第 8 节。运行 `node scripts/check.mjs` 检查配色、推荐项和时间表，`node scripts/browser.mjs` 检查浏览器样式与播放结果。

<a id="web-kit"></a>
## 7. 主题控件

复制 `kit.mjs` 和 `themes.mjs`，TypeScript 同带对应 `.d.mts`。在组件挂载时给专用外壳添加类名，每个主题和配色组合只注入一次样式。服务端可直接输出 CSS。用原生元素保留键盘操作、表单语义和禁用行为。下面的 `root` 是这些元素的外层容器。

```js
import {kit} from './kit.mjs'
const {className,css} = kit('anime','sakura')
const sheet = document.createElement('style')
sheet.textContent = css
document.head.append(sheet)
root.classList.add(className)
const dispose = () => {root.classList.remove(className); sheet.remove()}
```

```html
<article class="mf-card">
  <span class="mf-badge">第七话</span>
  <h2>最后一班车</h2>
  <p>站台上还剩一盏灯。</p>
  <label>章节名<input class="mf-input" value="末班车"></label>
  <progress class="mf-meter" aria-label="阅读进度" value="7" max="12"></progress>
  <button type="button" class="mf-tab" aria-pressed="false">收藏</button>
  <button type="button" class="mf-button">继续阅读</button>
</article>
```

业务层负责点击、更新 `aria-pressed` 和表单校验。`mf-tab` 是切换按钮，不是 ARIA tablist。可在卡片里插带 alt 的 `img`。同页多款主题用兄弟容器，避免嵌套。`kit.manifest.json` 记录默认类名，换色要取 `kit()` 实际返回值。

### 业务控件

`nav.mf-nav` 内用 `button[aria-current="page"]` 标识当前页。`section.mf-page` 随页面挂载进场，应用负责替换内容和管理焦点。原生 `dialog.mf-dialog` 用 `showModal()` 打开，给标题绑定 `aria-labelledby`。`table.mf-table` 用表头标注列名，排序后更新 `aria-sort`。加载时用 `div.mf-skeleton` 占位，通知用 `aside.mf-notice[role=status]`。柱状图更新子元素的 `--value`，同步更新可读数值：

```html
<div class="mf-chart" role="img" aria-label="完成度：本周 60%，上周 45%">
  <i style="--value:60%"></i><i style="--value:45%"></i>
</div>
```

`kit('anime',undefined,{quality:'lite'})` 保留原主题，关掉扫光、入场和玻璃模糊。切档时一起换 `css` 和 `className`。

### 立体材质

[对照图](material-sheet.png) 上排是同一素材的镜头，下排是对应的控件。将第 7 节示例的 `kit('anime','sakura')` 换成 `kit('liquid-glass')` 即可。没有背景图时，可把 `theme('liquid-glass').stage` 赋给外壳样式，给玻璃下方铺一层渐变。换色时两处传同一色板。

| `style` | 网页控件 | `renderShot` 镜头 |
|---|---|---|
| `isometric` | 右下侧壁，按下时键帽回缩 | 三块斜台错时落座，接缝避开人脸 |
| `porcelain` | 瓷沿凸起，输入框和进度槽内凹 | 圆盘由斜转正，主体放在正中 |
| `facets` | 晶面切角，棱线分光 | 六块切面合拢，细节放中央六边形内 |
| `liquid-glass` | 卡片模糊背板，按钮有弧光，徽标有水滴 | 椭圆透镜沿弧线移动，分层放大源帧，字幕最后绘制 |

网页用 CSS 模拟厚度，只有玻璃卡片模糊背景。`kit` 在不支持 `backdrop-filter` 或系统要求减少透明度时使用实底。直接使用 `theme().panel` 不含媒体查询，需自行处理降级。滚动长列表避免叠多层玻璃，实拍底图上另查文字对比度。视频用 Canvas 2D 投影和裁剪模拟材质，不加载 3D 模型；透镜要多次绘制源帧，低配设备优先离线转制。

Open Design 项目先读已有绑定，`node scripts/bridge.mjs /项目目录/.open-design.json shojo` 只读本地记录，按 `OPEN_DESIGN_ROOT` 或默认内容库给出设计规范、模板、相关 craft 文件和两份清单的候选项。按模板补读其要求的 craft。品牌冲突时沿用品牌，挑相容的组件或仅借用分镜。脚本不会把品牌自动转为色板，也不改绑定。无绑定可单用本库。

<a id="cinema"></a>
## 8. 从素材到镜头

`video.manifest.json` 里每个风格都有镜头预设。`family` 相同表示共用调度，字体、颜色、推荐时长由主题决定。浏览器复制 `cinema.mjs`、`themes.mjs`；`renderShot` 接收已解码的当前帧和独立、未裁剪的 Canvas 2D 输出上下文。先把画布像素尺寸设成成片尺寸。不要直接传未加载的图片或还在 seek 的视频。逐帧渲染器每次提供当前帧，不能靠播放器墙钟推进。

```js
import {renderShot,shotInfo} from './cinema.mjs'
const style = 'shadow-play'
const frames = Math.max(2,Math.round(shotInfo(style).ms*fps/1000))
renderShot(ctx,{style,source,next,f,fps,frames,mode:'dark',threshold:126,softness:8,anchor:[.45,.48]})
```

`f` 从 0 到 `frames-1`，省略 `frames` 按清单时长换算。`title` 只放一行短题；长歌词另排字幕轨。`reduced:true` 固定包装进度，源帧仍由调用方提供。单素材剪影逐帧染色；双素材同时取同一时间点，前半段看 source，后半段看 next。`anchor` 是输出画幅内的归一化坐标，放在两镜主体的共同实心处。`invert` 交换前后景色。`mode:'dark'` 取暗部，`light` 取亮部，`threshold` 和 `softness` 范围 0 到 255；复杂背景要先提供抠好的透明帧，选 `alpha`，不透明源会整块填色。读取亮度需要同源或 CORS 授权。剪影可设 `fit:'contain'` 保留完整轮廓，默认居中裁满。

### 直接转制本地视频

离线脚本需要 Node 22、ffmpeg、ffprobe、playwright-core 和支持 Uint8Array Base64 的 Chromium。`PLAYWRIGHT_CORE` 指向已安装包，`CHROMIUM` 指向浏览器可执行文件：

```sh
export PLAYWRIGHT_CORE=/path/to/node_modules/playwright-core
export CHROMIUM=/path/to/chrome-headless-shell
node scripts/render.mjs shadow-play A.mp4 cut.mp4 --next B.mp4 --mode dark --threshold 126 --softness 8 --anchor 0.45,0.48
node scripts/render.mjs anime fight.mp4 burst.mp4 --size 720x1280 --fps 24 --title '最后一击'
node scripts/render.mjs after-school station.mp4 window.mp4 --palette sunset
node scripts/render.mjs liquid-glass city.mp4 lens.mp4 --title 夜航
```

先裁成一个镜头。脚本按第一段时长铺一遍镜头，保留第一路音频并转 AAC，第二段从同一零点开始，短片尾帧冻结。输出默认 1280×720、30 fps、居中裁满、H.264，不覆盖已有文件。按帧在 Node 和浏览器间传像素，适合短片离线处理，不能据此估计实时播放帧率。

### 把参考画面转成可复用的规则

[参考 MV](https://www.bilibili.com/video/BV1x5411o7Kn/) 的抽样中，约 00:08 到 00:16，大轮廓和独立小物先后占据视野，黑白关系交换；约 00:48 到 00:56，细长轮廓把视线带过画面；约 01:40 到 01:48，亮圆和手势隔着大片暗场呼应。提取时只记轮廓面积、运动方向和留白，换掉具体角色、道具和路径。影绘预设把切点放在 50%，28% 开始放大旧主体，靠近切点时用实色补满，后半段在同色底上开窗露出新轮廓。接缝两侧避免字幕和频繁反色。

同样的拆法适用于其他主题：少年漫把斜切画框变成跳格推近和收束集中线；少女漫把椭圆对白框变成花瓣环绕的画窗；机甲以能源槽蓄满触发开舱；校园题材按远线、近柱、玻璃光斑分层；魔法阵让同心环反向旋转。看主物是否仍清楚、切点是否有遮挡依据、文字何时读完，再定镜头时长。用 `node scripts/find.mjs --kind film` 挑其他镜头。

扩充时同步更新 `themes.mjs`、`kit.mjs` 和 `cinema.mjs`，每个 style 恰好归属一个镜头族。`node scripts/catalog.mjs --write` 重建主清单、控件清单和视频清单，素材清单单独维护。

## 9. 场景与透明素材

`goc-seal` 透明循环单件约 38.9 MiB。要在移动端逐帧控制，优先用约 125 KiB 的 `goc-strike` 整场文件，加 `--budget` 以实际清单为准。播放器按设备选择画质，URL 可加 `?quality=lite` 或 `?quality=full`。轻量档限制画布像素数、缩小主阵缓存、减少星尘和光晕，封面静止。嵌入渲染用 `GOCStrike.draw(ctx, seconds, {quality:'lite'})`，不影响原来的 `reduce` 选项。

[星轨魔法阵 / GOC 奇术打击](assets/grimoire/goc-strike/index.html) · [封面预览](assets/grimoire/goc-strike/preview.jpg)

在 Skill 根目录运行 `node scripts/find.mjs --kind asset --family goc-strike` 逐条查看全组。`node scripts/find.mjs --files goc-seal` 列出单件取件路径。`web` 示例假定 `seal.webp` 和引用它的 HTML 同级；若保留了源目录层级，要相应修改 `src`。`asset.manifest.json` 独立于 `motion.mjs`，无需用 `play()` 或 `sample()` 加载。

| 用途 | ID | 取件方式 |
|---|---|---|
| 24 秒演出，18.6 秒下击 | `goc-strike` | 复制 `files` 中的网页、脚本、样式和星空背景到同一目录，双击 `index.html`。播放器可切图层、开音效、拖动进度。 |
| 持续旋转的主阵、浮空晶体、卫星符印 | `goc-seal`、`goc-crystal`、`goc-satellite` | 各取对应 `path` 的透明 WebP，用 `<img>` 叠加。 |
| 白蓝转紫的下击光束 | `goc-beam` | WebP 自动循环。单次打击、暂停或卡点用 Canvas。 |

逐帧绘制时，按顺序加载同目录的 `sigil.js`、`recoil.js`、`effects.js`。在浏览器中用 `GOCStrike.draw(ctx, f / fps, {visible:['shards','satellites','seal','light']})` 输出透明合成，时间单位为秒。该函数会清空画布，请用独立图层。要星空则传入已加载的 `sky.webp` 图像作为 `sky`，并把 `sky` 加入 `visible`。时间轴、字幕和音效由播放器单独控制。
