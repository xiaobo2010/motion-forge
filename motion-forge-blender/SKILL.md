---
name: motion-forge-blender
description: 用 Blender Cycles 做精细产品建模、材质、棚拍布光、转台动画和透明 PNG 序列。提供机械天球仪、旁轴相机、便携收音机及组合展台的可编辑场景，支持本地 GPU 和 CPU。
---

# Motion Forge · Blender 摄影棚

先问清交付物是可编辑工程、产品静帧、透明图层还是循环镜头。如果目标只是网页配色或轻量交互，回到 `motion-forge` 的 `model-3d`。这里的网格在 Blender 中生成；网页展示的是离线照片与视频。

拍新物件先读[从轮廓到交片](references/product.md)。复制 [product.py](examples/product.py) 到项目，换 `build()` 和机位，运行 `--check` 后再出图。无需编辑技能、图库或清单。示例：[青釉花器](examples/product.webp)。

## 拍第一张

用 Blender 4.5 LTS 的内置 Python，在本技能目录执行。`render.py` 和示例会重置当前场景，只在新的后台进程运行。输出路径换成项目下**尚不存在**的目录，不往技能目录写成片。

```sh
blender -b --factory-startup --python-exit-code 1 -P render.py -- \
  --model orrery --light nocturne --width 900 --samples 16 --blend --out /path/to/project/proof
```

先看 `frame-0001.png`，检查落地阴影、轮廓、金属高光、玻璃和文字。用 `scene.blend` 编辑，或在项目副本中调整脚本。`report.json` 记录实际选择的设备、版本、参数和文件摘要。出现报错时先读日志，不把残留 PNG 当成完整交付。

| 模型 | 默认光 | 细节与参考图 |
|---|---|---|
| `orrery` | `nocturne` 夜蓝暖金 | [釉面、铜环、刻度](gallery/orrery-nocturne.webp) |
| `camera` | `daylight` 柔光棚 | [镜组、光圈、滚花](gallery/camera-daylight.webp) |
| `radio` | `ember` 琥珀侧逆光 | [格栅、指针、旋钮](gallery/radio-ember.webp) |

三组灯都能用于任一模型。`--strength` 整体调光，范围 `(0,10]`。默认输出宽 1440、比例约 3:2、64 采样的 16 位 PNG。`--transparent` 移除地面和背景，保留环境照明，输出 RGBA，适合叠到视频中，不带地面投影。

`--device AUTO` 按 OptiX、CUDA、HIP、Metal、oneAPI 查找可用设备；未发现时用 CPU。显式传 `--device OPTIX` 等指定后端，不可用即报错。驱动初始化或显存不足导致渲染失败时，减小分辨率，或明确改用 `--device CPU`。不要在共享 GPU 上抢占别人的任务。

## 转台与组合展台

下例在项目工作目录运行，`S` 指向本技能的绝对目录。转台按 24 fps 匀速绕 Z 轴一圈，末帧不重复起点。为给旋转中的边角留空间，焦距取静帧的 90%。MP4 不保留透明度，需要透明背景时交付 PNG 序列。

```sh
blender -b --factory-startup --python-exit-code 1 -P "$S/render.py" -- \
  --model camera --frames 72 --width 900 --samples 16 --blend --out camera-turn
ffmpeg -n -framerate 24 -i camera-turn/frame-%04d.png -vf scale=720:480:flags=lanczos \
  -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -movflags +faststart camera.mp4
blender -b --factory-startup --python-exit-code 1 -P "$S/examples/showroom.py" -- showroom
```

[组合展台](examples/showroom.webp)一次构建三款模型，生成 `showroom.png` 和 `showroom.blend`。只想搭自己的台子时，参考 [showroom.py](examples/showroom.py)，按需要引入以下组件。保留 [LICENSE](LICENSE)。

| 文件 | 调用与约定 |
|---|---|
| [models/](models/) | `orrery.build()`、`camera.build()`、`radio.build()` 返回独立的根对象。地面 Z=0，正面朝 −Y。改根对象的位置、缩放和角度即可摆放整件产品。 |
| [studio/parts.py](studio/parts.py) | `material()` 接收 sRGB 十六进制颜色，金属度、粗糙度、清漆、凹凸和透射分别调节。`box`、`cyl`、`rod`、`torus`、`ball`、`label` 返回可编辑对象。`turn` 将半径和高度的截面绕 Z 轴旋转。每组零件完成后调用 `finish(name)`，再开始下一组。 |
| [studio/lighting.py](studio/lighting.py) | `area()` 单独放矩形灯。`light_rig(preset, target, strength)` 在当前场景添加灯组、替换世界环境并返回灯列表。`sweep(preset)` 单独创建无缝背景。换灯前先移除旧灯，避免叠加。 |
| [studio/scene.py](studio/scene.py) | `camera(eye, target, lens, aperture)` 按目标点对焦，焦距单位 mm。`compose()` 组装一款模型、灯组、背景与相机。参数见 [catalog.json](catalog.json)。 |

## 验收与重建

1. 在技能目录执行 `blender -b --factory-startup --python-exit-code 1 -P check.py`，检查接地、材质、静帧与整圈取景、转台关键帧和图库解码。只有扩充内置图库时才在 `models/` 实现 `build()`，同步登记 `catalog.json` 的机位、默认光和 ID，并补齐各组灯光照片和默认光转台。
2. 静帧、正侧背面和循环接缝都要实际看。切换灯光时保持机位不变。用 `ffprobe` 核对帧数、尺寸和时长；手机性能结论要有真机证据。
3. 要重建静帧图库，用系统 Python 3 和 ImageMagick 7 执行 `python3 gallery.py --out /path/to/new-gallery`。可加 `--model camera` 只重拍一款。逐张复核后复制输出的 `gallery/*.webp`；转台按上例另存为 `gallery/<模型 ID>.mp4`。在 Motion Forge 仓库根目录运行 `node docs/build.mjs` 和 `node docs/check.mjs` 验收离线演示。
