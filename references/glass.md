# glass-pro · 液态玻璃组件

从 canary-pro 提取的工作台控件。面板透出背景，浮层增加阴影，按钮自己绘制磨砂颗粒和高光。把导航、内容、操作区并排或分行放在同一容器中，列表项用分隔线，不再叠一层模糊。需要随 37 组色板切换时选 `kit-liquid-glass`，视频透镜选 `film-liquid-glass`。

## 接入

在技能目录执行 `node scripts/export.mjs glass-pro --types --to /path/to/project/glass`，先看冲突和大小，确认后加 `--apply`。纯 JS 可去掉 `--types`。保留 [LICENSE](../LICENSE) 和 [LICENSE.glass](../LICENSE.glass)。不需要 Vue。只做面板、按钮和提示时加载 CSS 即可；拖选和触屏按压再挂载 JS。

```html
<link rel="stylesheet" href="./glass/glass.css">
<section id="library" class="mf-glass" data-tone="cool">
  <div class="mf-glass-tabs" role="tablist" aria-label="音轨">
    <button type="button" role="tab" id="mix" aria-controls="mixView" aria-selected="true">混音</button>
    <button type="button" role="tab" id="solo" aria-controls="soloView" aria-selected="false" tabindex="-1">独奏</button>
  </div>
  <div class="mf-glass-panel">
    <div id="mixView" role="tabpanel" aria-labelledby="mix" tabindex="0">全部音轨</div>
    <div id="soloView" role="tabpanel" aria-labelledby="solo" tabindex="0" hidden>仅人声</div>
  </div>
  <button type="button" class="mf-glass-btn" data-variant="primary">切换色调</button>
  <output class="mf-glass-feedback" role="status">混音</output>
</section>
<script type="module">
  import {mountGlass} from './glass/glass.mjs'
  const root = document.querySelector('#library')
  const dispose = mountGlass(root)
  root.addEventListener('mf-glass-change', ({detail}) => {
    root.querySelector('output').textContent = detail.tab.textContent
  })
  root.querySelector('.mf-glass-btn').onclick = () => {
    root.dataset.tone = root.dataset.tone === 'warm' ? 'cool' : 'warm'
  }
</script>
```

用项目自己的布局设置宽度、间距和面板内边距。浏览器通过开发服务器加载 ESM，离线单文件预览已把模块内联。不要把 `file://` 下跨文件模块加载失败误判成玻璃不生效。

| 位置 | 用法 |
|---|---|
| `.mf-glass` | 色调 `data-tone="cool"` 或 `warm`。默认窄屏或粗指针关闭背景模糊，`data-quality="lite"` 再去掉颗粒、掠光和滑动过渡。`full` 仍遵守系统辅助功能设置。 |
| `.mf-glass-panel` / `.mf-glass-float` | 分别用于常驻内容和悬浮工具条。布局、焦点管理与弹窗行为由宿主负责。 |
| `.mf-glass-btn` | 默认中性，可选 `data-variant="primary"`、`danger`、`rose`。不可用的原生按钮加 `disabled`。 |
| `.mf-glass-feedback` | 默认跟随色调，可选 `data-status="success"`、`warn`、`error`。文字说明结果，别只靠颜色。 |
| `.mf-glass-tabs` | 直接子项用 `button[role=tab]`，`aria-controls` 指向当前根内唯一的面板 ID。左右键循环、点击或拖动切换。 |

`mountGlass(root)` 每次只处理当前 DOM。增删标签后重新挂载；组件卸载时调用 `dispose()`，宿主自行销毁业务监听。选项变化时标签栏派发冒泡事件 `mf-glass-change`，`detail` 含 `tab`、`panel`、`value`。需要固定业务值时给按钮设 `data-value`。声明见 [glass.d.mts](../glass.d.mts)。

验收时在明暗背景上都试一遍，检查正文是否被高光盖住、滚动后滑块是否对齐、取消拖动是否回位。再用键盘、减少动态和减少透明度设置试一次。移动端还要实际检查页面纵向滚动和横向拖选。
