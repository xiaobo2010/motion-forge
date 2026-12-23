# 验收与交接

## 用在项目里

先跑目标项目已有的检查。记录项目内文件、选用的 ID、改动参数和复现命令。让接手的人能在没有本机 Skill 的环境里跑出同一结果。

### 网页

- 用同一份真实内容检查 320px 和项目常用宽度。确认长标题不挤出容器，Tab 焦点可见，禁用态不能触发操作。交互和业务状态由项目负责。
- 连续触发两次，再卸载或切路由。检查监听器、装饰层、焦点和原内联样式。开减弱动态后内容仍应可见；玻璃卡片另测减少透明度及实拍背景上的文字对比度。
- 性能问题先在同设备、同内容、同视口下复现，再关掉一层做对照。注明浏览器、分辨率和测量方式。不要把无头浏览器的像素测试或 `cost` 换算成手机帧率。
- `node scripts/bench.mjs > bench.json` 固定 360×640、DPR 1，预热 4 次后各取 30 次。分别记录 PNG 解码、镜头和模型绘制（含单像素回读）、纯位移的 rAF 间隔与 Chromium 合成追踪。`trace` 只汇总浏览器实际提供的事件；`Display::DrawAndSwap` 包含提交和交换，不能当作纯 GPU 时间。完整和轻量档对比时先核对 `backend`，真机复验仍需看温升和输入响应。

### 视频与 Remotion

- 沿用项目时间轴。记录素材版本、画幅、fps、镜头起止帧和音频重拍。`frame` 用镜头局部帧号，`scene` 用毫秒，`GOCStrike.draw` 用秒。`Sequence` 内不要重复减起点。
- 先取首帧、重拍前后各一帧、切点两侧、末帧，按实际范围去重。倒序回取同一帧，对照轮廓接缝、字幕停留、横竖屏裁切。静帧合格后试听短段，检查节奏和音画同步，再决定是否整片渲染。
- 把预览、导出文件和配置快照关联到同一版。验收用对应版本的输出路径，不凭 `latest` 或旧预览判断。查视频与音频流：

```sh
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,avg_frame_rate,nb_frames,duration -of json "$OUT"
```

交接写明通过项、未测项和证据位置。出现问题给帧号或交互步骤；不要把导出成功当成视觉通过。沿用项目原有的发布授权流程。

`node scripts/qc.mjs in.mp4 edit.json qc-v1` 接收[手册](../MANUAL.md)第 3 节的标记，生成接触表和 `report.json`。先核对源文件 SHA-256，再按 `samples` 中的行列和帧号定位。接触表用于初筛，字幕边缘和帧间闪动要回到原尺寸视频检查。

## 维护 Skill

根目录的运行模块、类型、清单、手册和对照图保留原路径，供已有项目直接读取。`SKILL.md` 只放触发条件和入口。选型与验收写在 `references/`，命令入口放 `scripts/`，回归用例放 `tests/`。场景按 `assets/<style>/<family>/` 归档，透明单件放该场景的 `elements/`。仓库的 `docs/` 是独立演示，不是运行依赖。

| 变更 | 要同步的内容 |
|---|---|
| 动效或编排 | `motion.mjs` 和 `scripts/catalog.mjs`，核对 `target`、`slot`、对拍点和减弱动态行为 |
| 风格或色板 | `themes.mjs`；新增风格还要在 `kit.mjs` 配控件、`model.mjs` 配纹样、`cinema.mjs` 分配镜头族，并在仓库预览补专属场景 |
| 场景或透明素材 | 手写 `asset.manifest.json`。整套的 `files` 列全同级运行文件，`preview` 单列。单件的 `web` 用目标文件名；不要把整包动画带入页面 |
| 公共接口 | 对应类型声明、[手册](../MANUAL.md)和受影响的检索或调用示例 |

在 Skill 根目录执行。只有改了前三份生成清单的来源时，才先跑 `node scripts/catalog.mjs --write`。它先检查手写素材清单，不会重写该清单。

```sh
node scripts/catalog.mjs
node scripts/check.mjs
node scripts/browser.mjs
```

前两条用 Node。第三条需已有 Playwright Core 和 Chromium，可用 `PLAYWRIGHT_CORE`、`CHROMIUM` 指定绝对路径。素材校验读取 WebP 帧头、尺寸和累计时长，不解码每帧；场景检查 HTML 引用及脚本中的静态 `.src` 字符串，动态路径要在目标环境实测。
