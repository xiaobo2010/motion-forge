(function () {
  'use strict'

  const {play, lettering, hover, inView, sequence, tracks, info, ids, scores, sample} = globalThis.MF
  const {theme, paint, palettes, styles} = globalThis.Themes
  const {kit, kitParts} = globalThis.MFKit
  const {shots, shotInfo, renderShot} = globalThis.MFCinema
  const {createModel} = globalThis.MFModel || {}

  const $ = (selector, root = document) => root.querySelector(selector)
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)]
  const make = (tag, cls, html) => {
    const node = document.createElement(tag)
    if (cls) node.className = cls
    if (html != null) node.innerHTML = html
    return node
  }
  const splitSpans = (container, text) => [...text].map(ch => {
    const span = make('span', null, ch === ' ' ? '\u00a0' : ch)
    container.append(span)
    return span
  })
  const pairShots = (stage, aHtml, bHtml) => {
    const a = make('div', 'demo-shot shot-a', aHtml)
    const b = make('div', 'demo-shot shot-b', bHtml)
    stage.append(a, b)
    return [a, b]
  }
  const fxHost = (stage) => {
    const host = make('div', 'fx-host')
    stage.append(host)
    return host
  }
  const paletteName = id => palettes.find(p => p.id === id)?.name || id
  const styleName = id => styles.find(item => item.id === id)?.name || id
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  const compactQuery = window.matchMedia('(max-width: 780px)')
  const coarseQuery = window.matchMedia('(pointer: coarse)')
  const cleanups = []
  const qualityHooks = []
  const motionHooks = []
  let heroCtrl = null

  const qualitySwitch = $('#qualitySwitch')
  let qualityMode = 'auto'
  let quality = 'full'

  function detectLite() {
    const cores = navigator.hardwareConcurrency || 8
    const memory = navigator.deviceMemory || 8
    return compactQuery.matches || coarseQuery.matches || cores <= 4 || memory <= 4
  }

  function resolveQuality() {
    return qualityMode === 'auto' ? (detectLite() ? 'lite' : 'full') : qualityMode
  }

  function qualityLabel() {
    const effective = quality === 'lite' ? '轻量' : '完整'
    return qualityMode === 'auto' ? `自动 → ${effective}` : effective
  }

  function updateQualityUI() {
    for (const button of $$('button', qualitySwitch)) {
      const active = button.dataset.quality === qualityMode
      button.setAttribute('aria-checked', String(active))
      button.tabIndex = active ? 0 : -1
    }
    const label = qualityLabel()
    const heroSpec = $('#heroSpec')
    if (heroSpec) heroSpec.textContent = `质量：${label} · motion/themes/kit/cinema/model 已内联 · file:// 直接运行`
    const qualityNotes = $('#qualityNotes')
    if (qualityNotes) {
      const modeText = qualityMode === 'auto'
        ? `自动模式：当前设备${detectLite() ? '判定为移动端或低端，使用轻量' : '判定为常规设备，使用完整'}。`
        : `手动固定为${quality === 'lite' ? '轻量' : '完整'}。`
      qualityNotes.textContent = `${modeText}轻量会降低画布分辨率（DPR 上限 1，镜头最长边 640）、精简模型与特效细节；常驻画布约 30fps，动画时钟按真实时间推进。离屏预览暂停，减弱动态时 3D 只画静帧。`
    }
  }

  function setQuality(mode) {
    if (!['auto', 'lite', 'full'].includes(mode)) return
    const next = (() => {
      qualityMode = mode
      return resolveQuality()
    })()
    const changed = next !== quality
    quality = next
    updateQualityUI()
    if (changed) for (const hook of qualityHooks) hook()
  }

  quality = resolveQuality()
  updateQualityUI()
  qualitySwitch.addEventListener('click', event => {
    const button = event.target.closest('button[data-quality]')
    if (button) setQuality(button.dataset.quality)
  })
  qualitySwitch.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return
    const buttons = $$('button', qualitySwitch)
    const index = buttons.indexOf(document.activeElement)
    if (index < 0) return
    event.preventDefault()
    const nextIndex = (index + (event.key === 'ArrowRight' ? 1 : -1) + buttons.length) % buttons.length
    buttons[nextIndex].focus()
    setQuality(buttons[nextIndex].dataset.quality)
  })
  for (const query of [compactQuery, coarseQuery]) query.addEventListener?.('change', () => {
    if (qualityMode === 'auto') setQuality('auto')
  })

  const filmStyleSet = new Set(shots.flatMap(shot => shot.styles))
  const scoreCount = Object.keys(scores).length
  const controlCount = kitParts.length

  const countText = {
    statMotions: `${ids.length} 单项`,
    statScores: `${scoreCount} 编排`,
    statStyles: `${styles.length} 风格`,
    statPalettes: `${palettes.length} 色板`,
    statControls: `${controlCount} 控件`,
    statShots: `${filmStyleSet.size} 镜头`,
    statFamilies: `${shots.length} 族`
  }
  for (const [id, text] of Object.entries(countText)) {
    const node = $(`#${id}`)
    if (node) node.textContent = text
  }

  const setText = (id, text) => {
    const node = $(`#${id}`)
    if (node) node.textContent = text
  }
  setText('styleCountText', String(styles.length))
  setText('stageStyleCount', String(styles.length))
  setText('stagePaletteCount', String(palettes.length))
  setText('cinemaCountText', String(shots.length))
  setText('cinemaFamilyText', String(shots.length))
  setText('cinemaStyleText', String(filmStyleSet.size))
  setText('scoreTotalText', String(scoreCount))
  setText('footerCounts', `${ids.length} 单项 / ${scoreCount} 编排 / ${styles.length} 风格 / ${palettes.length} 色板 / ${controlCount} 控件 / ${filmStyleSet.size} 镜头预设`)

  /* ============================================================
     hero
     ============================================================ */

  const heroSlots = {
    camera: $('[data-hero-camera]'),
    title: $('[data-hero-title]'),
    burst: $('[data-hero-burst]'),
    caption: $('[data-hero-caption]')
  }
  const heroTracks = tracks('title-strike')
  const heroDuration = Math.max(...heroTracks.map(track => track.at + track.duration))
  heroSlots.caption.textContent = `重击片头 · ${heroTracks.length} 轨 / ${heroDuration} MS`
  let heroVisible = false

  function runHero() {
    heroCtrl?.cancel()
    heroCtrl = sequence('title-strike', heroSlots, {
      quality,
      slots: {
        burst: {
          size: Math.min(window.innerWidth * 0.95, 900),
          color: '#fff3d6',
          alt: '#ff5b2e'
        }
      }
    })
    if (!heroVisible) heroCtrl.pause()
  }

  const heroIO = new IntersectionObserver(entries => {
    heroVisible = entries.some(entry => entry.isIntersecting)
    if (heroVisible) {
      if (heroCtrl) heroCtrl.resume()
      else runHero()
    } else {
      heroCtrl?.pause()
    }
  }, {threshold: 0.15})
  heroIO.observe(heroSlots.camera)
  $('#heroReplay').addEventListener('click', runHero)
  runHero()
  cleanups.push(() => {
    heroIO.disconnect()
    heroCtrl?.cancel()
  })
  const restartHero = () => {
    if (heroVisible) runHero()
    else {
      heroCtrl?.cancel()
      heroCtrl = null
    }
  }
  qualityHooks.push(restartHero)
  motionHooks.push(restartHero)

  /* ============================================================
     style themes
     ============================================================ */

  const makeHudDemo = (id, palettesList, usage, title, note, digitsText) => ({
    id,
    palettes: palettesList,
    usage,
    html: `
      <div class="hud-wrap" data-theme="panel">
        <div class="hud-top">
          <span data-theme="label">${id === 'mecha' ? 'UNIT / 07' : 'SYS / 04'}</span>
          <span class="hud-tag">${id === 'mecha' ? 'ARMOR · LOCKED' : 'LINK · STABLE'}</span>
        </div>
        <div class="hud-screen" data-seq="screen">
          <span class="hud-mon">${id === 'mecha' ? 'HATCH 01' : 'MONITOR 01'}</span>
          <span class="hud-target">${id === 'mecha' ? 'PILOT 0x4A' : 'TARGET 0x4A'}</span>
        </div>
        <div class="hud-gauge" data-seq="gauge"></div>
        <div class="hud-row">
          <div class="hud-digits" data-seq="digits" aria-label="${digitsText}"></div>
          <span class="hud-note" data-theme="body">${note}</span>
        </div>
        <h3 class="hud-hidden-title" data-theme="title">${title}</h3>
        <i data-theme="rule" aria-hidden="true"></i>
        <div class="hud-lock" data-seq="lock"></div>
      </div>`,
    init(root) {
      splitSpans($('[data-seq="digits"]', root), digitsText)
    },
    slots(root) {
      return {
        screen: $('[data-seq="screen"]', root),
        gauge: $('[data-seq="gauge"]', root),
        lock: $('[data-seq="lock"]', root),
        digits: $$('[data-seq="digits"] span', root)
      }
    },
    fx: {lock: {size: 250}}
  })

  const styleDemos = [
    {
      id: 'claude',
      palettes: ['clay', 'flax', 'tea', 'snow'],
      usage: '短标题用衬线，正文窄栏；陶色只给批注和起笔线。落笔后停一拍再开旁注。',
      html: `
        <div class="essay-wrap" data-theme="panel">
          <h3 data-theme="title" data-seq="title">慢下来，读一行字</h3>
          <i data-theme="rule" data-seq="rule" aria-hidden="true"></i>
          <p data-theme="body">好的动效先让人看清，再让人记住。旁注等在句末，不抢主语。</p>
          <span data-theme="label" data-seq="note">旁注 / 第 04 页</span>
        </div>`,
      slots(root) {
        return {
          rule: $('[data-seq="rule"]', root),
          title: $('[data-seq="title"]', root),
          note: $('[data-seq="note"]', root)
        }
      }
    },
    makeHudDemo('sci-fi', ['ion', 'marine', 'matrix', 'amber'],
      '角标对齐取景框，数字按位落下。准星消失后再读第二组数据。',
      '星舰自检', '等待锁定读数', '004820'),
    {
      id: 'anime',
      palettes: ['sakura', 'peach', 'lemon', 'lilac'],
      usage: '横长斜格切眼神，拟声词压在角上。冲入后留两格定姿，星光只打一轮。',
      html: `
        <div class="cel-wrap" data-theme="panel" data-seq="panel">
          <div class="cel-top">
            <span data-theme="label">EP.04 / 分镜</span>
            <span class="cel-kicker">NEXT SCENE</span>
          </div>
          <h3 data-theme="title" data-seq="title">爆走</h3>
          <i data-theme="rule" aria-hidden="true"></i>
          <p data-theme="body">横长斜格切眼神，短标题冲入后才打拟声词。</p>
          <div class="cel-word" data-seq="word" aria-label="轰隆隆隆轰"><span>轰</span><span>隆</span><span>隆</span><span>隆</span><span>轰</span></div>
          <div class="cel-stars" data-seq="stars"></div>
        </div>`,
      slots(root) {
        return {
          panel: $('[data-seq="panel"]', root),
          title: $('[data-seq="title"]', root),
          stars: $('[data-seq="stars"]', root),
          word: $$('[data-seq="word"] span', root)
        }
      },
      fx: {stars: {size: 280}}
    },
    {
      id: 'swiss',
      palettes: ['signal-red', 'news', 'primary', 'carbon'],
      usage: '标题贴左，编号独占一栏，横线跨栏。按基线推进，不给字加回弹。',
      html: `
        <div class="swiss-wrap" data-theme="panel">
          <div class="swiss-top">
            <span data-theme="label">N° 04 / 网格刊头</span>
            <span class="swiss-index">ZÜRICH · 1957</span>
          </div>
          <div class="swiss-cols" data-seq="columns" aria-hidden="true">
            <span>01</span><span>02</span><span>03</span><span>04</span>
          </div>
          <h3 data-theme="title" data-seq="title">网格刊头</h3>
          <i data-theme="rule" data-seq="rule" aria-hidden="true"></i>
          <p data-theme="body">左侧基线，粗横线，分栏对齐。按基线推进，不给字加回弹。</p>
        </div>`,
      slots(root) {
        return {
          columns: $$('[data-seq="columns"] span', root),
          rule: $('[data-seq="rule"]', root),
          title: $('[data-seq="title"]', root)
        }
      }
    },
    {
      id: 'postmodern',
      palettes: ['sorbet', 'lemon', 'peach', 'pool'],
      usage: '主字块压住偏移色纸的一角，让角标签先跳，正文字距保持规整。',
      html: `
        <div class="pm-wrap" data-theme="panel">
          <span class="pm-label" data-theme="label" data-seq="label">ODD / 04</span>
          <div class="pm-shapes" data-seq="shapes"></div>
          <div class="pm-title" data-theme="title" data-seq="title" aria-label="错拍派对"></div>
          <i data-theme="rule" aria-hidden="true"></i>
          <p data-theme="body">标签先跳入空角，图形向外散，标题穿插进来。</p>
        </div>`,
      init(root) {
        splitSpans($('[data-seq="title"]', root), '错拍派对')
      },
      slots(root) {
        return {
          label: $('[data-seq="label"]', root),
          shapes: $('[data-seq="shapes"]', root),
          title: $$('[data-seq="title"] span', root)
        }
      },
      fx: {shapes: {size: 280}}
    },
    {
      id: 'bauhaus',
      palettes: ['primary', 'snow', 'flax', 'plum'],
      usage: '圆形和矩形各占一格，共用一条水平轴。图形拼完再摆上栏名。',
      html: `
        <div class="bh-wrap" data-theme="panel">
          <div class="bh-matrix" data-seq="matrix">
            <div class="bh-static" aria-hidden="true">
              <span></span><span></span><span></span><span></span><span></span><span></span>
            </div>
          </div>
          <div class="bh-side">
            <span data-theme="label" data-seq="label">形态习作</span>
            <div class="bh-title" data-theme="title" data-seq="title" aria-label="形态习作"></div>
            <i data-theme="rule" aria-hidden="true"></i>
            <p data-theme="body">圆与方各占一格，共用一条水平轴。图形拼完再摆上栏名。</p>
          </div>
        </div>`,
      init(root) {
        splitSpans($('[data-seq="title"]', root), '形态习作')
      },
      slots(root) {
        return {
          matrix: $('[data-seq="matrix"]', root),
          title: $$('[data-seq="title"] span', root),
          label: $('[data-seq="label"]', root)
        }
      },
      fx: {matrix: {size: 220}}
    },
    {
      id: 'shojo',
      palettes: ['pearl', 'sakura', 'lilac', 'flax'],
      usage: '对白沿椭圆留白安放，花瓣从侧边掠过，星芒不要挡住眼睛。',
      html: `
        <div class="shojo-water" data-seq="water"></div>
        <div class="shojo-wrap" data-theme="panel">
          <span data-theme="label">第 04 话</span>
          <h3 data-theme="title" data-seq="title" aria-label="花开的时候"></h3>
          <i data-theme="rule" aria-hidden="true"></i>
          <p data-theme="body" data-seq="note">对白沿椭圆留白安放，花瓣从侧边掠过。</p>
        </div>`,
      init(root) {
        splitSpans($('[data-seq="title"]', root), '花开的时候')
      },
      slots(root) {
        return {
          water: $('[data-seq="water"]', root),
          title: $$('[data-seq="title"] span', root),
          note: $('[data-seq="note"]', root)
        }
      },
      fx: {water: {size: 360}}
    },
    makeHudDemo('mecha', ['reactor', 'arcade', 'ion', 'carbon'],
      '舱门留一道狭缝，能源条到位后上下装甲错开，停在驾驶员视线。',
      '机甲出击', '舱门锁定', '037219'),
    {
      id: 'after-school',
      palettes: ['sunset', 'sky', 'tea', 'snow'],
      usage: '电线比远处云层移动得快，车窗柱经过时换景。空侧放一行歌名。',
      html: `
        <div class="qs-shots" aria-hidden="true">
          <div class="qs-shot qs-out" data-seq="out"></div>
          <div class="qs-shot qs-in" data-seq="in"></div>
        </div>
        <div class="qs-panel" data-theme="panel">
          <span data-theme="label">第 12 话</span>
          <h3 data-theme="title" data-seq="headline">末班车</h3>
          <i data-theme="rule" aria-hidden="true"></i>
          <p data-theme="body">站台上还剩一盏灯，车窗把黄昏切成两半。</p>
        </div>`,
      slots(root) {
        return {
          shots: [$('[data-seq="out"]', root), $('[data-seq="in"]', root)],
          headline: $('[data-seq="headline"]', root)
        }
      }
    },
    {
      id: 'grimoire',
      palettes: ['astral', 'orchid', 'brass', 'marine'],
      usage: '内外刻环反转，菱形合拢时停住中心印记。字幕留在环外。',
      html: `
        <div class="gm-wrap" data-theme="panel">
          <div class="gm-rays" data-seq="rays"></div>
          <span data-theme="label">第 07 章</span>
          <i data-theme="rule" aria-hidden="true"></i>
          <h3 data-theme="title">星轨魔法阵</h3>
          <p data-theme="body">内外刻环反转，菱形合拢时停住中心印记。</p>
          <div class="gm-seal" data-seq="seal"><span>星</span></div>
          <div class="gm-name" data-seq="name" aria-label="星轨解印"></div>
        </div>`,
      init(root) {
        splitSpans($('[data-seq="name"]', root), '星轨解印')
      },
      slots(root) {
        return {
          rays: $('[data-seq="rays"]', root),
          seal: $('[data-seq="seal"]', root),
          name: $$('[data-seq="name"] span', root)
        }
      },
      fx: {rays: {size: 330}}
    },
    {
      id: 'shadow-play',
      palettes: ['binary', 'film', 'snow', 'carbon'],
      usage: '让前景的大块轮廓填满视野，下一镜从反色负形里出现。歌词在静止段读完。',
      html: `
        <div class="sh-wrap" data-theme="panel">
          <div class="sh-photo" data-seq="photo">
            <div class="sh-scene"><span class="sh-moon"></span><span class="sh-figure"></span></div>
          </div>
          <div class="sh-credit" data-seq="credit" aria-label="影绘谢幕"></div>
          <span data-theme="label">SHADOW / 04</span>
          <h3 class="sh-title" data-theme="title">黑白影绘</h3>
          <i class="sh-hidden" data-theme="rule" aria-hidden="true"></i>
          <p class="sh-hidden" data-theme="body">让前景的大块轮廓填满视野，下一镜从反色负形里出现。</p>
        </div>`,
      init(root) {
        splitSpans($('[data-seq="credit"]', root), '影绘谢幕')
      },
      slots(root) {
        return {
          credit: $$('[data-seq="credit"] span', root),
          photo: $('[data-seq="photo"]', root)
        }
      }
    },
    {
      id: 'isometric',
      palettes: ['pool', 'indigo', 'copper', 'snow'],
      usage: '让拼块按对角线落座。顶面保留完整图像，侧壁只用两级明暗。',
      html: `
        <div class="iso-wrap">
          <div class="iso-device" data-seq="device" data-theme="panel">
            <div class="iso-deck" aria-hidden="true"><span></span><span></span><span></span></div>
            <h3 data-theme="title">轴测积木</h3>
            <p data-theme="body">让拼块按对角线落座，顶面保留完整画面，侧壁只用两级明暗。</p>
            <i data-theme="rule" aria-hidden="true"></i>
          </div>
          <div class="iso-cards" aria-hidden="true">
            <span data-seq="cards"></span><span data-seq="cards"></span><span data-seq="cards"></span>
          </div>
          <span class="iso-label" data-theme="label" data-seq="label">ISO / 04</span>
        </div>`,
      slots(root) {
        return {
          device: $('[data-seq="device"]', root),
          cards: $$('[data-seq="cards"]', root),
          label: $('[data-seq="label"]', root)
        }
      }
    },
    {
      id: 'porcelain',
      palettes: ['snow', 'flax', 'tea', 'pearl'],
      usage: '侧光照亮瓷沿，图案嵌在盘心。按钮凸起，输入区内凹。',
      html: `
        <div class="pr-wrap">
          <div class="pr-item" data-seq="item" data-theme="panel">
            <span class="pr-rim" aria-hidden="true"></span>
            <span class="pr-core"><span class="pr-mark" aria-hidden="true"></span><strong>瓷</strong></span>
          </div>
          <div class="pr-glint" data-seq="glint" aria-hidden="true"></div>
          <div class="pr-label" data-theme="label" data-seq="label" aria-label="浮雕瓷"></div>
          <i class="pr-rule" data-theme="rule" aria-hidden="true"></i>
        </div>`,
      init(root) {
        splitSpans($('[data-seq="label"]', root), '浮雕瓷')
      },
      slots(root) {
        return {
          item: $('[data-seq="item"]', root),
          glint: $('[data-seq="glint"]', root),
          label: $$('[data-seq="label"] span', root)
        }
      },
      fx: {glint: {size: 300}}
    },
    {
      id: 'facets',
      palettes: ['laser', 'arcade', 'lilac', 'carbon'],
      usage: '沿棱线合拢三角切面，分光只落在外沿，中心留给主体。',
      html: `
        <div class="fc-wrap">
          <div class="fc-shots" aria-hidden="true">
            <div class="fc-shot shot-a" data-seq="shots"></div>
            <div class="fc-shot shot-b" data-seq="shots"></div>
          </div>
          <div class="fc-panel" data-theme="panel">
            <span data-theme="label">FACETS / 03</span>
            <h3 class="fc-title" data-theme="title" data-seq="title" aria-label="折面棱镜"></h3>
            <i data-theme="rule" data-seq="rule" aria-hidden="true"></i>
            <p data-theme="body">沿棱线合拢三角切面，分光只落在外沿，中心留给主体。</p>
          </div>
        </div>`,
      init(root) {
        splitSpans($('[data-seq="title"]', root), '折面棱镜')
      },
      slots(root) {
        return {
          shots: $$('[data-seq="shots"]', root),
          title: $$('[data-seq="title"] span', root),
          rule: $('[data-seq="rule"]', root)
        }
      }
    },
    {
      id: 'liquid-glass',
      palettes: ['marine', 'sky', 'lagoon', 'orchid'],
      usage: '把弧光留在玻璃边缘。透镜移过背景，文字和操作区保持清楚。',
      html: `
        <div class="lg-wrap">
          <div class="lg-shots" aria-hidden="true">
            <div class="lg-shot shot-a" data-seq="shots"></div>
            <div class="lg-shot shot-b" data-seq="shots"></div>
          </div>
          <div class="lg-panel" data-theme="panel">
            <span data-theme="label">LIQUID / 04</span>
            <h3 data-theme="title" data-seq="headline">液态玻璃</h3>
            <i data-theme="rule" aria-hidden="true"></i>
            <p data-theme="body">把弧光留在玻璃边缘，透镜移过背景，文字和操作区保持清楚。</p>
          </div>
        </div>`,
      slots(root) {
        return {
          shots: $$('[data-seq="shots"]', root),
          headline: $('[data-seq="headline"]', root)
        }
      }
    }
  ]

  const styleGrid = $('#styleGrid')
  const styleDemoMap = new Map(styleDemos.map(demo => [demo.id, demo]))

  for (const [styleIndex, style] of styles.entries()) {
    const demo = styleDemoMap.get(style.id) || globalThis.makeThemePlate(style, styleIndex)
    const card = make('article', 'style-card')
    card.dataset.style = demo.id
    card.innerHTML = `
      <div class="style-stage" data-style="${demo.id}"></div>
      <div class="style-meta">
        <div class="style-head">
          <h3>${style.name}</h3>
          <code class="style-code"></code>
        </div>
        <p class="style-usage">${demo.usage}</p>
        <div class="style-controls">
          <div class="palette-chips" role="group" aria-label="切换色板"></div>
          <button class="btn-replay" type="button"><span class="ico-replay" aria-hidden="true"></span>重播</button>
        </div>
      </div>`

    const stage = $('.style-stage', card)
    stage.innerHTML = demo.html
    demo.init?.(stage)
    const code = $('.style-code', card)
    const chips = $('.palette-chips', card)
    const replay = $('.btn-replay', card)

    const nodes = Object.fromEntries(Object.entries({
      stage,
      panel: $('[data-theme="panel"]', stage),
      title: $('[data-theme="title"]', stage),
      body: $('[data-theme="body"]', stage),
      label: $('[data-theme="label"]', stage),
      rule: $('[data-theme="rule"]', stage)
    }).filter(([, node]) => node))
    const targets = demo.slots(stage)

    let current = null
    let ctrl = null
    let undo = null
    let visible = false
    const staticNode = $('.bh-static', stage)

    const cancel = () => {
      if (ctrl) {
        ctrl.cancel()
        ctrl = null
      }
      stage.classList.remove('is-animating')
    }

    const runSequence = () => {
      cancel()
      const t = current
      const options = {...t.fx, pace: t.pace, quality}
      if (demo.fx) {
        options.slots = Object.fromEntries(Object.entries(demo.fx).map(([slot, opts]) => [slot, {...opts, ...t.fx}]))
      }
      const seq = sequence(t.recipe, targets, options)
      ctrl = seq
      if (staticNode && !motionQuery.matches) {
        stage.classList.add('is-animating')
        seq.finished.then(results => {
          if (ctrl === seq && results.every(result => result === 'finished')) {
            stage.classList.remove('is-animating')
          }
        })
      }
    }

    const applyPalette = paletteId => {
      cancel()
      undo?.()
      const t = theme(demo.id, paletteId)
      current = t
      undo = paint(nodes, t)
      stage.style.setProperty('--mf-accent', t.colors.accent)
      stage.style.setProperty('--mf-alt', t.colors.alt)
      stage.style.setProperty('--mf-ink', t.colors.ink)
      stage.style.setProperty('--mf-bg', t.colors.bg)
      stage.style.setProperty('--mf-surface', t.colors.surface)
      code.textContent = `${demo.id} · ${paletteId}`
      for (const chip of chips.children) chip.setAttribute('aria-pressed', String(chip.dataset.palette === paletteId))
    }

    for (const paletteId of demo.palettes) {
      const chip = make('button', 'pchip', paletteName(paletteId))
      chip.type = 'button'
      chip.dataset.palette = paletteId
      chip.title = paletteId
      chip.addEventListener('click', () => {
        if (current?.palette === paletteId) return
        applyPalette(paletteId)
        runSequence()
      })
      chips.append(chip)
    }

    applyPalette(demo.palettes[0])

    replay.addEventListener('click', () => {
      runSequence()
    })

    const io = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting)
      if (visible) runSequence()
      else cancel()
    }, {threshold: 0.25})
    io.observe(stage)
    const restartDemo = () => {
      if (visible) runSequence()
      else cancel()
    }
    qualityHooks.push(restartDemo)
    motionHooks.push(restartDemo)

    cleanups.push(() => {
      io.disconnect()
      cancel()
      undo?.()
    })

    styleGrid.append(card)
  }

  /* ============================================================
     theme kit
     ============================================================ */

  const kitRoot = $('#kitRoot')
  const kitBoard = $('#kitBoard')
  const widgetBoard = $('#widgetBoard')
  const kitScopes = $$('[data-kit-scope]')
  const kitCode = $('#kitCode')
  const kitStyleChips = $('#kitStyleChips')
  const kitPaletteChips = $('#kitPaletteChips')
  let kitSheet = null
  const kitDefaultPalette = styleId => styles.find(item => item.id === styleId)?.palette
  let kitStyleId = styles.find(item => item.id === 'anime') ? 'anime' : styles[0].id
  let kitPaletteId = kitDefaultPalette(kitStyleId)
  const stageStyleKeys = ['backgroundColor', 'backgroundImage', 'backgroundSize', 'color', 'fontFamily', 'lineHeight']

  function applyKit() {
    const result = kit(kitStyleId, kitPaletteId, {quality})
    if (!kitSheet) {
      kitSheet = document.createElement('style')
      kitSheet.dataset.mfKit = ''
      document.head.append(kitSheet)
    }
    kitSheet.textContent = result.css
    for (const scope of kitScopes) {
      scope.classList.remove(...[...scope.classList].filter(name => name.startsWith('mf-kit-')))
      scope.classList.add(result.className)
    }
    const t = theme(kitStyleId, kitPaletteId)
    for (const board of [kitBoard, widgetBoard]) {
      for (const key of stageStyleKeys) board.style[key] = ''
      Object.assign(board.style, t.stage)
      board.style.setProperty('--mf-accent', t.colors.accent)
      board.style.setProperty('--mf-alt', t.colors.alt)
      board.style.setProperty('--mf-ink', t.colors.ink)
      board.style.setProperty('--mf-bg', t.colors.bg)
      board.style.setProperty('--mf-surface', t.colors.surface)
      board.style.setProperty('--mf-on-accent', t.colors.onAccent)
    }
    kitCode.textContent = `kit('${kitStyleId}', '${kitPaletteId}', {quality: '${quality}'}) → .${result.className}`
    for (const chip of kitStyleChips.children) chip.setAttribute('aria-pressed', String(chip.dataset.style === kitStyleId))
    for (const chip of kitPaletteChips.children) chip.setAttribute('aria-pressed', String(chip.dataset.palette === kitPaletteId))
  }

  for (const item of styles) {
    const chip = make('button', 'chip')
    chip.type = 'button'
    chip.dataset.style = item.id
    chip.textContent = item.name
    chip.title = item.id
    chip.addEventListener('click', () => {
      kitStyleId = item.id
      kitPaletteId = item.palette
      applyKit()
    })
    kitStyleChips.append(chip)
  }

  for (const item of palettes) {
    const chip = make('button', 'chip')
    chip.type = 'button'
    chip.dataset.palette = item.id
    chip.textContent = item.name
    chip.title = item.id
    chip.addEventListener('click', () => {
      kitPaletteId = item.id
      applyKit()
    })
    kitPaletteChips.append(chip)
  }

  applyKit()
  qualityHooks.push(applyKit)

  const kitTab = $('.mf-tab', kitRoot)
  kitTab.addEventListener('click', () => {
    const on = kitTab.getAttribute('aria-pressed') === 'true'
    kitTab.setAttribute('aria-pressed', String(!on))
    kitTab.textContent = on ? '收藏' : '已收藏'
  })

  const kitMeter = $('.mf-meter', kitRoot)
  $('.mf-button', kitRoot).addEventListener('click', () => {
    const next = Number(kitMeter.value) >= Number(kitMeter.max) ? 7 : Number(kitMeter.value) + 1
    kitMeter.value = next
  })

  const businessDialog = $('#businessDialog')
  const dialogStatus = $('#dialogStatus')
  const openDialog = () => {
    if (typeof businessDialog.showModal === 'function') {
      if (!businessDialog.open) businessDialog.showModal()
    } else {
      businessDialog.setAttribute('open', '')
    }
    dialogStatus.textContent = '已打开'
  }
  const closeDialog = () => {
    if (typeof businessDialog.close === 'function') businessDialog.close()
    else businessDialog.removeAttribute('open')
    dialogStatus.textContent = '已关闭'
  }
  for (const button of $$('[data-action="open-dialog"]')) button.addEventListener('click', openDialog)
  for (const button of $$('[data-action="close-dialog"]')) button.addEventListener('click', closeDialog)
  businessDialog.addEventListener('close', () => { dialogStatus.textContent = '已关闭' })
  businessDialog.addEventListener('click', event => {
    if (event.target === businessDialog) closeDialog()
  })

  const businessNav = $('#businessNav')
  const businessPage = $('#businessPage')
  const businessPageBody = $('#businessPageBody')
  const pageOrder = ['overview', 'orders', 'settings']
  const pageContent = {
    overview: ['概览', '今天有 3 条待处理事项，最近的发布窗口在 14:00。'],
    orders: ['订单', '本周新增 12 笔订单，其中 2 笔等待确认。'],
    settings: ['设置', '通知摘要保持开启，页面切换不刷新整页。']
  }
  let currentPage = 'overview'
  function setPage(pageId, replay = true) {
    const page = pageContent[pageId] ? pageId : 'overview'
    currentPage = page
    const [title, body] = pageContent[page]
    businessPage.dataset.page = page
    businessPageBody.innerHTML = `<strong>${title}</strong><br>${body}`
    if (replay && !motionQuery.matches && quality !== 'lite') {
      businessPage.style.animation = 'none'
      void businessPage.offsetWidth
      businessPage.style.animation = ''
    }
    for (const button of $$('button[data-page]', businessNav)) {
      if (button.dataset.page === page) button.setAttribute('aria-current', 'page')
      else button.removeAttribute('aria-current')
    }
  }
  for (const button of $$('button[data-page]', businessNav)) {
    button.addEventListener('click', () => setPage(button.dataset.page))
  }
  for (const button of $$('[data-action="next-page"]', businessPage)) {
    button.addEventListener('click', () => {
      const next = (pageOrder.indexOf(currentPage) + 1) % pageOrder.length
      setPage(pageOrder[next])
    })
  }
  setPage('overview', false)

  const businessTable = $('#businessTable')
  const tableStatus = $('#tableStatus')
  const tableBody = $('tbody', businessTable)
  let sortKey = null
  let sortDirection = 1
  for (const header of $$('th[data-sort]', businessTable)) {
    const applySort = () => {
      const key = header.dataset.sort
      if (sortKey === key) sortDirection *= -1
      else { sortKey = key; sortDirection = 1 }
      const rows = [...tableBody.children]
      rows.sort((a, b) => {
        const left = key === 'value' ? Number(a.dataset.value) : a.dataset.name
        const right = key === 'value' ? Number(b.dataset.value) : b.dataset.name
        return (left > right ? 1 : left < right ? -1 : 0) * sortDirection
      })
      for (const row of rows) tableBody.append(row)
      for (const th of $$('th[data-sort]', businessTable)) {
        if (th === header) th.setAttribute('aria-sort', sortDirection > 0 ? 'ascending' : 'descending')
        else th.removeAttribute('aria-sort')
      }
      tableStatus.textContent = `已按${key === 'value' ? '数值' : '项目'}${sortDirection > 0 ? '升序' : '降序'}`
    }
    header.addEventListener('click', applySort)
    header.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        applySort()
      }
    })
  }
  const selectRow = row => {
    const next = row.getAttribute('aria-selected') !== 'true'
    for (const other of tableBody.children) other.setAttribute('aria-selected', 'false')
    row.setAttribute('aria-selected', String(next))
    tableStatus.textContent = next ? `已选中：${row.dataset.name}` : '未选中行'
  }
  for (const row of $$('tr', tableBody)) {
    row.addEventListener('click', () => selectRow(row))
    row.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        selectRow(row)
      }
    })
  }

  const skeleton = $('#businessSkeleton')
  const skeletonContent = $('#skeletonContent')
  let skeletonTimer = 0
  for (const button of $$('[data-action="reload-skeleton"]')) {
    button.addEventListener('click', () => {
      clearTimeout(skeletonTimer)
      skeleton.hidden = false
      skeleton.setAttribute('aria-hidden', 'false')
      skeletonContent.hidden = true
      skeletonTimer = setTimeout(() => {
        skeleton.hidden = true
        skeleton.setAttribute('aria-hidden', 'true')
        skeletonContent.hidden = false
        skeletonTimer = 0
      }, 900)
    })
  }
  cleanups.push(() => clearTimeout(skeletonTimer))

  const notice = $('#businessNotice')
  for (const button of $$('[data-action="dismiss-notice"]')) {
    button.addEventListener('click', () => { notice.hidden = true })
  }
  for (const button of $$('[data-action="restore-notice"]')) {
    button.addEventListener('click', () => { notice.hidden = false })
  }

  const chart = $('#businessChart')
  const chartBars = $$('i', chart)
  const chartRange = $('#chartRange')
  const chartValue = $('#chartValue')
  const setBar = (bar, value) => {
    const clamped = Math.max(0, Math.min(100, Math.round(value)))
    bar.style.setProperty('--value', `${clamped}%`)
    bar.dataset.value = String(clamped)
  }
  const syncRange = value => {
    chartRange.value = String(value)
    chartValue.textContent = `${value}%`
  }
  if (chartBars[0]) {
    const initial = Number(chartRange.value)
    setBar(chartBars[0], initial)
    syncRange(initial)
  }
  chartRange.addEventListener('input', () => {
    const value = Number(chartRange.value)
    if (chartBars[0]) setBar(chartBars[0], value)
    syncRange(value)
  })
  for (const button of $$('[data-action="shuffle-chart"]')) {
    button.addEventListener('click', () => {
      chartBars.forEach(bar => setBar(bar, 18 + Math.random() * 78))
      const first = Number(chartBars[0]?.dataset.value || 60)
      syncRange(first)
    })
  }

  cleanups.push(() => {
    kitSheet?.remove()
    kitSheet = null
  })

  function initStudio({models, lights, images, clips}) {
    const photo = $('#studioImage')
    const video = $('#studioVideo')
    const play = $('#studioPlay')
    const download = $('#studioDownload')
    const command = $('#studioCommand')
    const copy = $('#studioCopy')
    let current = models.find(item => item.id === 'orrery')
    let copyTimer
    let clipSession = 0

    function setClipMode(active) {
      photo.hidden = active
      video.hidden = !active
      play.textContent = active ? '返回静帧' : '播放转台'
      play.setAttribute('aria-pressed', String(active))
      if (!active && video.hasAttribute('src')) {
        clipSession++
        video.pause()
        video.removeAttribute('src')
        video.load()
      }
    }

    function clipFailed() {
      if (video.hidden) return
      setClipMode(false)
      setText('studioClipInfo', '无法播放 H.264 视频')
      download.href = clips[current.id]
      download.download = `${current.id}-${current.light}.mp4`
      download.hidden = false
    }

    play.addEventListener('click', async () => {
      if (!video.hidden) {
        setClipMode(false)
        return
      }
      show(current)
      const session = ++clipSession
      video.setAttribute('aria-label', `${photo.alt} · 转台`)
      setClipMode(true)
      video.src = clips[current.id]
      try {
        await video.play()
      } catch (error) {
        if (session === clipSession && error.name !== 'AbortError') clipFailed()
      }
    })
    video.addEventListener('error', () => {
      if (video.error) clipFailed()
    })
    const screenIO = new IntersectionObserver(entries => {
      if (!entries.at(-1).isIntersecting) video.pause()
    })
    screenIO.observe($('.studio-screen'))
    cleanups.push(() => {
      screenIO.disconnect()
      setClipMode(false)
    })

    function show(scene, lightId = scene.light) {
      setClipMode(false)
      download.hidden = true
      download.removeAttribute('href')
      const defaultLight = lights.find(item => item.id === scene.light)
      setText('studioClipInfo', `3 秒 · 24 fps · 默认布光：${defaultLight.name}`)
      const light = lights.find(item => item.id === lightId)
      current = scene
      photo.alt = `${scene.name} · ${light.name}`
      photo.src = images[`${scene.id}-${light.id}`]
      setText('studioFrame', `No. ${String(models.indexOf(scene) + 1).padStart(2, '0')} / ${scene.id}`)
      setText('studioName', scene.name)
      setText('studioDescription', scene.description)
      setText('studioLighting', light.description)
      command.textContent = `blender -b --factory-startup --python-exit-code 1 -P render.py -- --model ${scene.id} --light ${light.id} --out ./shot`
      copy.textContent = '复制命令'
      for (const button of $('#studioModels').children) button.setAttribute('aria-pressed', String(button.dataset.studioModel === scene.id))
      for (const button of $('#studioLights').children) button.setAttribute('aria-pressed', String(button.dataset.studioLight === light.id))
    }

    function choices(group, items, key, select) {
      for (const item of items) {
        const button = make('button')
        button.type = 'button'
        button.dataset[key] = item.id
        if (key === 'studioModel') {
          const thumb = make('img')
          thumb.alt = ''
          thumb.src = images[`${item.id}-${item.light}`]
          button.append(thumb)
        }
        button.append(item.name)
        button.addEventListener('click', () => select(item))
        group.append(button)
      }
      group.addEventListener('keydown', event => {
        const buttons = [...group.children]
        const index = buttons.indexOf(event.target)
        const next = {ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: buttons.length - 1}[event.key]
        if (next == null || event.altKey || event.metaKey || event.ctrlKey) return
        event.preventDefault()
        const button = buttons[(next + buttons.length) % buttons.length]
        button.focus()
        button.click()
      })
    }

    choices($('#studioModels'), models, 'studioModel', scene => show(scene))
    choices($('#studioLights'), lights, 'studioLight', light => show(current, light.id))
    copy.addEventListener('click', async () => {
      const text = command.textContent
      try {
        await navigator.clipboard.writeText(text)
        if (text !== command.textContent) return
        copy.textContent = '已复制'
      } catch {
        if (text !== command.textContent) return
        window.getSelection().selectAllChildren(command)
        copy.textContent = '请手动复制'
      }
      clearTimeout(copyTimer)
      copyTimer = setTimeout(() => { copy.textContent = '复制命令' }, 2200)
    })
    show(current)
  }

  initStudio(globalThis.ForgeStudio)

  function initGlass({models, images, lights}) {
    const root = $('#glass .mf-glass')
    const photo = $('#glassScene')
    const tone = $('#glassTone')
    const mode = $('#glassQuality')
    const feedback = $('[role="status"]', root)
    const panels = $$('[role="tabpanel"]', root)
    for (const panel of panels) {
      const model = models.find(item => item.id === panel.dataset.model)
      const light = lights.find(item => item.id === model.light)
      panel.append(make('small', '', `${model.id.toUpperCase()} / ${light.name}`),
        make('h3', '', model.name), make('p', '', model.description))
    }

    function update() {
      const panel = panels.find(item => !item.hidden)
      const model = models.find(item => item.id === panel.dataset.model)
      const warm = root.dataset.tone === 'warm'
      const lite = root.dataset.quality === 'lite'
      if (photo.dataset.model !== model.id) {
        photo.src = images[`${model.id}-${model.light}`]
        photo.dataset.model = model.id
      }
      tone.textContent = warm ? '切到冷色' : '切到暖色'
      mode.textContent = lite ? '切到自动' : '切到轻量'
      feedback.textContent = `${$('[aria-selected="true"]', root).textContent} · ${warm ? '暖色' : '冷色'} · ${lite ? '轻量' : '自动'}`
    }

    const events = new AbortController()
    const options = {signal: events.signal}
    cleanups.push(globalThis.MFGlass.mountGlass(root), () => events.abort())
    root.addEventListener('mf-glass-change', update, options)
    tone.addEventListener('click', () => {
      root.dataset.tone = root.dataset.tone === 'warm' ? 'cool' : 'warm'
      update()
    }, options)
    mode.addEventListener('click', () => {
      if (root.dataset.quality === 'lite') delete root.dataset.quality
      else root.dataset.quality = 'lite'
      update()
    }, options)
    update()
  }

  initGlass(globalThis.ForgeStudio)

  const modelCanvas = $('#modelCanvas')
  const stage3dBoard = $('#stage3dBoard')
  const stage3dMeta = $('#stage3dMeta')
  const modelChips = $('#modelChips')
  const stageStyleChips = $('#stageStyleChips')
  const stagePaletteChips = $('#stagePaletteChips')
  const gameThemeLine = $('#gameThemeLine')
  const gameGrid = $('#gameGrid')
  const gameRevealStage = $('.score-stage[data-recipe="game-reveal"]')
  const themeArtCanvases = []
  for (const canvas of $$('[data-recipe="game-reveal"] [data-art-model]')) {
    themeArtCanvases.push({canvas, model: canvas.dataset.artModel})
  }
  const modelOptions = [
    {id: 'card', name: '卡片'},
    {id: 'gem', name: '宝石'},
    {id: 'orrery', name: '星仪'}
  ]
  let stageStyleId = styles.find(item => item.id === 'isometric') ? 'isometric' : styles[0].id
  let stagePaletteId = styles.find(item => item.id === stageStyleId)?.palette || palettes[0].id
  let modelName = 'card'
  let model = null
  let modelRaf = 0
  let modelVisible = false
  let modelElapsed = 0
  let modelLastTs = 0
  let modelLastDraw = 0
  let modelSizeKey = ''
  const MODEL_FRAME = 1000 / 30
  const MODEL_STATIC_MS = 720
  const linkedStages = []

  function linkedTheme() {
    return theme(stageStyleId, stagePaletteId)
  }

  function paintLinkedBoard(t) {
    for (const key of stageStyleKeys) stage3dBoard.style[key] = ''
    Object.assign(stage3dBoard.style, t.stage)
    stage3dBoard.style.setProperty('--mf-accent', t.colors.accent)
    stage3dBoard.style.setProperty('--mf-alt', t.colors.alt)
    stage3dBoard.style.setProperty('--mf-ink', t.colors.ink)
    stage3dBoard.style.setProperty('--mf-bg', t.colors.bg)
    stage3dBoard.style.setProperty('--mf-surface', t.colors.surface)
    stage3dBoard.style.setProperty('--mf-on-accent', t.colors.onAccent)
  }

  function paintThemeArt() {
    if (typeof createModel !== 'function') return
    const t = linkedTheme()
    for (const {canvas, model: artModel} of themeArtCanvases) {
      const art = createModel(canvas, {
        style: t.id,
        palette: t.palette,
        quality: 'lite',
        model: artModel
      })
      try {
        art.draw(720)
      } finally {
        art.dispose?.()
      }
    }
  }

  function ensureModelCanvas() {
    const rect = modelCanvas.getBoundingClientRect()
    const dpr = quality === 'lite' ? 1 : Math.max(1, window.devicePixelRatio || 1)
    const width = Math.max(1, Math.round((rect.width || 640) * dpr))
    const height = Math.max(1, Math.round((rect.height || 360) * dpr))
    const key = `${width}x${height}`
    if (key === modelSizeKey) return false
    modelSizeKey = key
    modelCanvas.width = width
    modelCanvas.height = height
    return true
  }

  function disposeModel() {
    if (modelRaf) cancelAnimationFrame(modelRaf)
    modelRaf = 0
    modelLastTs = 0
    modelLastDraw = 0
    model?.dispose?.()
    model = null
  }

  function modelTick(ts) {
    modelRaf = 0
    if (!modelVisible || document.hidden || !model || motionQuery.matches) return
    if (!modelLastTs) modelLastTs = ts
    modelElapsed += Math.min(100, ts - modelLastTs)
    modelLastTs = ts
    if (!modelLastDraw || ts - modelLastDraw >= MODEL_FRAME - 1) {
      modelLastDraw = ts
      model.draw(modelElapsed)
    }
    modelRaf = requestAnimationFrame(modelTick)
  }

  function startModelLoop() {
    if (modelRaf || !modelVisible || document.hidden || !model) return
    if (motionQuery.matches) {
      model.draw(MODEL_STATIC_MS)
      return
    }
    modelLastTs = 0
    modelLastDraw = 0
    modelRaf = requestAnimationFrame(modelTick)
  }

  function stopModelLoop() {
    if (modelRaf) cancelAnimationFrame(modelRaf)
    modelRaf = 0
    modelLastTs = 0
    modelLastDraw = 0
  }

  function pendingModelMeta(t) {
    stage3dMeta.textContent = `${t.id} · ${t.palette} · ${modelName} · ${quality} · 进入视口后建模`
  }

  function rebuildModel() {
    disposeModel()
    const t = linkedTheme()
    paintLinkedBoard(t)
    if (!modelVisible) {
      pendingModelMeta(t)
      return
    }
    ensureModelCanvas()
    if (typeof createModel !== 'function') {
      stage3dMeta.textContent = `${t.id} · ${t.palette} · ${modelName} · ${quality} · model.mjs 未加载`
      return
    }
    try {
      model = createModel(modelCanvas, {
        style: stageStyleId,
        palette: stagePaletteId,
        quality,
        model: modelName
      })
    } catch (error) {
      stage3dMeta.textContent = `${t.id} · ${t.palette} · ${modelName} · ${quality} · 初始化失败：${error.message}`
      return
    }
    const backend = model?.backend || 'unknown'
    stage3dMeta.textContent = `${t.id} · ${t.palette} · ${modelName} · ${quality} · backend ${backend}`
    modelElapsed = motionQuery.matches ? MODEL_STATIC_MS : 0
    modelLastTs = 0
    modelLastDraw = 0
    model?.draw?.(modelElapsed)
    startModelLoop()
  }

  function updateLinkedThemeUI() {
    const t = linkedTheme()
    paintLinkedBoard(t)
    for (const chip of modelChips.children) chip.setAttribute('aria-pressed', String(chip.dataset.model === modelName))
    for (const chip of stageStyleChips.children) chip.setAttribute('aria-pressed', String(chip.dataset.style === stageStyleId))
    for (const chip of stagePaletteChips.children) chip.setAttribute('aria-pressed', String(chip.dataset.palette === stagePaletteId))
    for (const stage of [...linkedStages, ...(gameRevealStage ? [gameRevealStage] : [])]) {
      stage.style.setProperty('--mf-accent', t.colors.accent)
      stage.style.setProperty('--mf-alt', t.colors.alt)
      stage.style.setProperty('--mf-ink', t.colors.ink)
      stage.style.setProperty('--mf-bg', t.colors.bg)
      stage.style.setProperty('--mf-surface', t.colors.surface)
      stage.style.setProperty('--mf-on-accent', t.colors.onAccent)
    }
    if (gameThemeLine) {
      gameThemeLine.textContent = `当前主题：${t.id}（${styleName(t.id)}） · ${t.palette}（${paletteName(t.palette)}） · color ${t.fx.color} / alt ${t.fx.alt}`
    }
    paintThemeArt()
    if (modelVisible) rebuildModel()
    else {
      disposeModel()
      pendingModelMeta(t)
    }
  }

  for (const option of modelOptions) {
    const chip = make('button', 'chip')
    chip.type = 'button'
    chip.dataset.model = option.id
    chip.textContent = option.name
    chip.title = option.id
    chip.addEventListener('click', () => {
      if (modelName === option.id) return
      modelName = option.id
      for (const other of modelChips.children) other.setAttribute('aria-pressed', String(other === chip))
      rebuildModel()
    })
    modelChips.append(chip)
  }

  for (const item of styles) {
    const chip = make('button', 'chip')
    chip.type = 'button'
    chip.dataset.style = item.id
    chip.textContent = item.name
    chip.title = item.id
    chip.addEventListener('click', () => {
      if (stageStyleId === item.id) return
      stageStyleId = item.id
      stagePaletteId = item.palette
      updateLinkedThemeUI()
    })
    stageStyleChips.append(chip)
  }

  for (const item of palettes) {
    const chip = make('button', 'chip')
    chip.type = 'button'
    chip.dataset.palette = item.id
    chip.textContent = item.name
    chip.title = item.id
    chip.addEventListener('click', () => {
      if (stagePaletteId === item.id) return
      stagePaletteId = item.id
      updateLinkedThemeUI()
    })
    stagePaletteChips.append(chip)
  }

  const modelIO = new IntersectionObserver(entries => {
    const wasVisible = modelVisible
    modelVisible = entries.some(entry => entry.isIntersecting)
    if (modelVisible) {
      if (!wasVisible && !model) rebuildModel()
      else {
        ensureModelCanvas()
        if (!model) rebuildModel()
        else {
          model.draw?.(modelElapsed)
          startModelLoop()
        }
      }
    } else {
      stopModelLoop()
    }
  }, {threshold: 0.15})
  modelIO.observe(stage3dBoard)

  const modelResize = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
    if (modelVisible && $('#liveStudio').open && ensureModelCanvas()) rebuildModel()
  }) : null
  modelResize?.observe(modelCanvas)
  $('#modelReplay').addEventListener('click', () => {
    modelElapsed = motionQuery.matches ? MODEL_STATIC_MS : 0
    modelLastTs = 0
    modelLastDraw = 0
    model?.draw?.(modelElapsed)
    startModelLoop()
  })
  motionQuery.addEventListener?.('change', () => {
    if (motionQuery.matches) {
      stopModelLoop()
      if (model && modelVisible) {
        modelElapsed = MODEL_STATIC_MS
        model.draw(modelElapsed)
      }
    } else if (modelVisible && model) {
      modelLastTs = 0
      modelLastDraw = 0
      startModelLoop()
    }
  })
  cleanups.push(() => {
    modelIO.disconnect()
    modelResize?.disconnect()
    disposeModel()
  })
  qualityHooks.push(() => {
    modelSizeKey = ''
    if (modelVisible) rebuildModel()
    else {
      disposeModel()
      ensureModelCanvas()
      pendingModelMeta(linkedTheme())
    }
  })

  const gameDefs = [
    {
      id: 'game-draw', name: '抽牌', kind: 'one',
      desc: '一张牌沿弧线从牌堆抽出，翻转后落到手牌位置。',
      usage: '起手抽牌、回合补充，配一张真实牌面。'
    },
    {
      id: 'game-flip', name: '翻牌', kind: 'pair',
      desc: '同一张牌从背面翻到正面，翻面前后各占一半节奏。',
      usage: '揭示卡面或配对翻牌，翻面前先锁定数值。'
    },
    {
      id: 'game-rare', name: '稀有揭示', kind: 'fx',
      desc: '稀有光芒从中心炸开，环线与星屑向外扩散。',
      usage: '高稀有度揭示，放在卡面出现之后。'
    },
    {
      id: 'game-hit', name: '命中', kind: 'one',
      desc: '受击目标短促后仰，亮度冲击后快速回位。',
      usage: '攻击命中反馈，叠在受击单位身上。'
    },
    {
      id: 'game-cast', name: '施法', kind: 'fx',
      desc: '蓄力环收紧，斜光与碎片向右上射出。',
      usage: '技能释放或蓄力完成，给弹道留出方向。'
    },
    {
      id: 'game-status', name: '状态获得', kind: 'one',
      desc: '状态标识从下方压入，回弹后锁定在队列中。',
      usage: '增益、减益或回合状态变化提示。'
    }
  ]

  const gameArtModels = {
    'game-draw': 'card',
    'game-flip': 'card',
    'game-rare': 'gem',
    'game-hit': 'card',
    'game-cast': 'orrery',
    'game-status': 'gem'
  }

  for (const def of gameDefs) {
    const card = make('article', 'game-card')
    card.dataset.game = def.id
    const available = ids.includes(def.id)
    const meta = available ? info(def.id) : {ms: 0, count: 0, kind: def.kind}
    const stage = make('div', `game-stage tone-${def.kind}`)
    let target
    if (def.kind === 'pair') {
      stage.innerHTML = `
        <div class="game-flip-pair">
          <div class="game-card-face game-face-back" data-face="back">
            <canvas class="game-art" data-art-model="orrery" width="320" height="320" aria-hidden="true"></canvas>
            <span class="game-face-mark">MF</span>
          </div>
          <div class="game-card-face game-face-front" data-face="front">
            <strong class="game-rarity">SSR</strong>
            <canvas class="game-art" data-art-model="card" width="320" height="320" aria-hidden="true"></canvas>
            <span class="game-face-mark">翻牌</span>
          </div>
        </div>`
      target = $$('.game-card-face', stage)
    } else if (def.kind === 'fx') {
      stage.innerHTML = `
        <div class="game-fx fx-host" aria-hidden="true"></div>
        <div class="game-actor game-actor-fx">
          <canvas class="game-art" data-art-model="${gameArtModels[def.id]}" width="320" height="320" aria-hidden="true"></canvas>
          <span class="game-actor-label">${def.name}</span>
        </div>`
      target = $('.game-fx', stage)
    } else {
      stage.innerHTML = `
        <div class="game-actor">
          <canvas class="game-art" data-art-model="${gameArtModels[def.id]}" width="320" height="320" aria-hidden="true"></canvas>
          <span class="game-actor-label">${def.name}</span>
        </div>`
      target = $('.game-actor', stage)
    }
    for (const canvas of $$('[data-art-model]', stage)) {
      themeArtCanvases.push({canvas, model: canvas.dataset.artModel})
    }
    linkedStages.push(stage)
    const body = make('div', 'game-body')
    body.innerHTML = `
      <div class="fx-kicker"><span class="fx-fam">${def.id}</span><span class="fx-id" data-node-count>${meta.ms}ms</span></div>
      <h3 class="fx-name">${def.name}</h3>
      <p class="fx-desc">${def.desc}</p>
      <p class="fx-use">${def.usage}</p>`
    const countNode = $('[data-node-count]', body)
    const updateGameMeta = () => {
      const count = available ? sample(def.id, 0, {quality}).length : 0
      countNode.textContent = `${meta.ms}ms · ${count} 节点`
    }
    updateGameMeta()
    qualityHooks.push(updateGameMeta)
    const actions = make('div', 'fx-actions')
    const triggerBtn = make('button', 'btn-replay', '<span class="ico-replay" aria-hidden="true"></span>触发')
    triggerBtn.type = 'button'
    triggerBtn.dataset.trigger = def.id
    if (!available) {
      triggerBtn.disabled = true
      triggerBtn.title = `${def.id} 尚未加载`
    }
    actions.append(triggerBtn)
    body.append(actions)
    card.append(stage, body)
    gameGrid.append(card)

    let ctrl = null
    let visible = false
    const cancel = () => {
      if (ctrl) {
        ctrl.cancel?.()
        ctrl = null
      }
    }
    triggerBtn.addEventListener('click', () => {
      if (!available) return
      cancel()
      const t = linkedTheme()
      const options = {quality, color: t.fx.color, alt: t.fx.alt}
      if (def.kind === 'fx') options.size = 280
      if (def.kind === 'one') options.color = t.colors.accent
      ctrl = play(def.id, target, options)
    })
    const io = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting)
      if (!visible) cancel()
    }, {threshold: 0.2})
    io.observe(stage)
    motionHooks.push(cancel)
    cleanups.push(() => {
      io.disconnect()
      cancel()
    })
  }

  updateLinkedThemeUI()

  /* ============================================================
     silhouette film
     ============================================================ */

  const FILM_FPS = 30
  const filmCanvas = $('#filmCanvas')
  const filmCtx = filmCanvas.getContext('2d')
  const filmSource = document.createElement('canvas')
  const filmNext = document.createElement('canvas')
  function applyFilmResolution() {
    const width = quality === 'lite' ? 640 : 800
    const height = quality === 'lite' ? 360 : 450
    if (filmCanvas.width !== width || filmCanvas.height !== height) {
      filmCanvas.width = width
      filmCanvas.height = height
    }
    if (filmSource.width !== width || filmSource.height !== height) {
      filmSource.width = filmNext.width = width
      filmSource.height = filmNext.height = height
    }
  }
  applyFilmResolution()
  const filmPlayer = $('#cinemaPlayer')
  const filmChips = $('#filmChips')
  const filmStyleChips = $('#filmStyleChips')
  const filmTime = $('#filmTime')
  const filmPauseBtn = $('#filmPause')
  let filmShot = shots[0]
  let filmStyleId = filmShot.styles[0]

  const filmState = {
    ms: 1,
    frames: 2,
    elapsed: 0,
    playing: !motionQuery.matches,
    visible: false,
    raf: 0,
    lastTs: 0,
    lastF: -1,
    reduced: motionQuery.matches
  }

  function drawFilmSource(canvas, t, variant) {
    const W = canvas.width
    const H = canvas.height
    const ctx = canvas.getContext('2d')
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalAlpha = 1
    ctx.clearRect(0, 0, W, H)
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#f8f5ed')
    bg.addColorStop(1, '#e4ddcd')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)

    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(W * (variant ? 0.23 : 0.78), H * 0.23, H * 0.1, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#cbc4b3'
    ctx.beginPath()
    ctx.moveTo(0, H * 0.78)
    ctx.quadraticCurveTo(W * 0.28, H * 0.64, W * 0.55, H * 0.78)
    ctx.quadraticCurveTo(W * 0.8, H * 0.88, W, H * 0.73)
    ctx.lineTo(W, H)
    ctx.lineTo(0, H)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = '#121212'
    ctx.beginPath()
    ctx.moveTo(0, H * 0.87)
    ctx.quadraticCurveTo(W * 0.4, H * 0.8, W, H * 0.88)
    ctx.lineTo(W, H)
    ctx.lineTo(0, H)
    ctx.closePath()
    ctx.fill()

    const sway = Math.sin(t * Math.PI * 2 + (variant ? 1.3 : 0))
    const cx = W * (0.5 + sway * 0.04)
    const baseY = H * 0.82
    ctx.fillStyle = '#101010'

    if (!variant) {
      ctx.beginPath()
      ctx.arc(cx, H * 0.35, H * 0.085, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(cx - H * 0.095, H * 0.46)
      ctx.quadraticCurveTo(cx, H * 0.42, cx + H * 0.1, H * 0.46)
      ctx.lineTo(cx + H * 0.115, H * 0.68)
      ctx.lineTo(cx - H * 0.115, H * 0.68)
      ctx.closePath()
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(cx - H * 0.105, H * 0.64)
      ctx.lineTo(cx - H * 0.16 + sway * H * 0.03, baseY)
      ctx.lineTo(cx - H * 0.04 + sway * H * 0.03, baseY)
      ctx.lineTo(cx, H * 0.69)
      ctx.closePath()
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(cx + H * 0.02, H * 0.66)
      ctx.lineTo(cx + H * 0.08 - sway * H * 0.03, baseY)
      ctx.lineTo(cx + H * 0.2 - sway * H * 0.03, baseY)
      ctx.lineTo(cx + H * 0.1, H * 0.64)
      ctx.closePath()
      ctx.fill()
      ctx.save()
      ctx.translate(cx + H * 0.085, H * 0.49)
      ctx.rotate(-0.55 + sway * 0.35)
      ctx.fillRect(-H * 0.028, 0, H * 0.055, H * 0.23)
      ctx.restore()
    } else {
      ctx.beginPath()
      ctx.arc(cx, H * 0.41, H * 0.08, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.moveTo(cx - H * 0.085, H * 0.51)
      ctx.quadraticCurveTo(cx, H * 0.47, cx + H * 0.085, H * 0.51)
      ctx.lineTo(cx + H * 0.12, H * 0.76)
      ctx.lineTo(cx - H * 0.12, H * 0.76)
      ctx.closePath()
      ctx.fill()
      ctx.fillRect(cx - H * 0.09, H * 0.74, H * 0.07, H * 0.12)
      ctx.fillRect(cx + H * 0.02, H * 0.74, H * 0.07, H * 0.12)
      ctx.beginPath()
      ctx.arc(cx + sway * H * 0.02, H * 0.36, H * 0.24, Math.PI, Math.PI * 2)
      ctx.closePath()
      ctx.fill()
      ctx.fillRect(cx - 1.5 + sway * H * 0.02, H * 0.36, 3, H * 0.2)
    }
  }

  function filmInfo() {
    return shotInfo(filmStyleId)
  }

  function updateFilmMeta() {
    const info = filmInfo()
    $('#filmFamily').textContent = info.family
    $('#filmStyleId').textContent = `${info.style} · ${info.palette}`
    $('#filmName').textContent = info.name
    $('#filmUsage').textContent = info.usage
    $('#filmInputs').textContent = `renderShot(ctx, { style: '${filmStyleId}', source, next, f, fps: ${FILM_FPS}, quality: '${quality}', title: '${info.name}' }) · ${info.ms} ms`
    for (const chip of filmChips.children) {
      chip.setAttribute('aria-pressed', String(chip.dataset.shot === filmShot.family))
    }
    for (const chip of filmStyleChips.children) {
      chip.setAttribute('aria-pressed', String(chip.dataset.style === filmStyleId))
    }
  }

  function updateFilmButtons() {
    if (filmState.reduced) {
      filmPauseBtn.disabled = true
      filmPauseBtn.textContent = '减弱动态'
    } else {
      filmPauseBtn.disabled = false
      filmPauseBtn.textContent = filmState.playing
        ? '暂停'
        : filmState.elapsed >= filmState.ms ? '再播一次' : '继续'
    }
  }

  function filmDraw(frame) {
    const info = filmInfo()
    const frames = filmState.frames
    const f = frame ?? (filmState.reduced
      ? Math.round(0.62 * (frames - 1))
      : Math.min(frames - 1, Math.floor(filmState.elapsed / 1000 * FILM_FPS)))
    const t = f / (frames - 1)
    drawFilmSource(filmSource, t, 0)
    drawFilmSource(filmNext, t, 1)
    filmCtx.setTransform(1, 0, 0, 1, 0, 0)
    renderShot(filmCtx, {
      style: filmStyleId,
      source: filmSource,
      next: filmNext,
      f,
      fps: FILM_FPS,
      frames,
      title: info.name,
      palette: info.palette,
      mode: 'dark',
      threshold: 126,
      softness: 8,
      anchor: [0.5, 0.52],
      quality,
      reduced: filmState.reduced
    })
    filmTime.textContent = filmState.reduced
      ? `静帧 · ${info.ms} ms`
      : `${(filmState.elapsed / 1000).toFixed(1)} / ${(info.ms / 1000).toFixed(1)} s`
  }

  function filmTick(ts) {
    filmState.raf = 0
    if (!filmState.playing || !filmState.visible) return
    if (!filmState.lastTs) filmState.lastTs = ts
    const dt = Math.min(120, ts - filmState.lastTs)
    filmState.lastTs = ts
    filmState.elapsed = Math.min(filmState.ms, filmState.elapsed + dt)
    const f = Math.min(filmState.frames - 1, Math.floor(filmState.elapsed / 1000 * FILM_FPS))
    if (f !== filmState.lastF) {
      filmState.lastF = f
      filmDraw(f)
    }
    if (filmState.elapsed >= filmState.ms) {
      filmState.playing = false
      updateFilmButtons()
      return
    }
    filmState.raf = requestAnimationFrame(filmTick)
  }

  function filmStart(fromStart = false) {
    if (filmState.reduced) {
      filmDraw()
      updateFilmButtons()
      return
    }
    if (fromStart) {
      filmState.elapsed = 0
      filmState.lastF = -1
      filmDraw(0)
    }
    filmState.playing = true
    filmState.lastTs = 0
    updateFilmButtons()
    if (filmState.visible && !filmState.raf) filmState.raf = requestAnimationFrame(filmTick)
  }

  function filmHalt() {
    filmState.playing = false
    if (filmState.raf) cancelAnimationFrame(filmState.raf)
    filmState.raf = 0
    filmState.lastTs = 0
    updateFilmButtons()
  }

  function renderFilmStyleChips(shot) {
    filmStyleChips.replaceChildren()
    for (const styleId of shot.styles) {
      const chip = make('button', 'chip')
      chip.type = 'button'
      chip.dataset.style = styleId
      chip.textContent = styleName(styleId)
      chip.title = styleId
      chip.addEventListener('click', () => {
        if (styleId === filmStyleId) return
        setFilmStyle(styleId)
      })
      filmStyleChips.append(chip)
    }
  }

  function setFilmStyle(styleId) {
    filmStyleId = styleId
    const info = filmInfo()
    const shot = shots.find(item => item.family === info.family)
    if (shot && shot.family !== filmShot.family) {
      filmShot = shot
      renderFilmStyleChips(filmShot)
    }
    filmState.ms = info.ms
    filmState.frames = Math.max(2, Math.round(info.ms * FILM_FPS / 1000))
    filmState.elapsed = 0
    filmState.lastF = -1
    updateFilmMeta()
    if (filmState.reduced) {
      filmHalt()
      filmDraw()
    } else {
      filmStart(true)
    }
  }

  function setFilmShot(shot) {
    const nextStyle = shot.styles.includes(filmStyleId) ? filmStyleId : shot.styles[0]
    renderFilmStyleChips(shot)
    filmShot = shot
    setFilmStyle(nextStyle)
  }

  for (const shot of shots) {
    const chip = make('button', 'chip')
    chip.type = 'button'
    chip.dataset.shot = shot.family
    chip.textContent = shot.name
    chip.title = shot.family
    chip.addEventListener('click', () => {
      if (shot.family === filmShot.family) return
      setFilmShot(shot)
    })
    filmChips.append(chip)
  }

  $('#filmReplay').addEventListener('click', () => {
    if (filmState.reduced) {
      filmDraw()
      return
    }
    filmStart(true)
  })

  filmPauseBtn.addEventListener('click', () => {
    if (filmState.reduced) return
    if (filmState.playing) {
      filmHalt()
      return
    }
    if (filmState.elapsed >= filmState.ms) filmState.elapsed = 0
    filmState.lastF = -1
    filmStart(false)
  })

  const filmIO = new IntersectionObserver(entries => {
    const visible = entries.some(entry => entry.isIntersecting)
    filmState.visible = visible
    if (!visible) {
      if (filmState.raf) cancelAnimationFrame(filmState.raf)
      filmState.raf = 0
      filmState.lastTs = 0
      return
    }
    if (!filmState.reduced && filmState.playing && !filmState.raf) {
      filmState.raf = requestAnimationFrame(filmTick)
    }
  }, {threshold: 0.25})
  filmIO.observe(filmPlayer)

  renderFilmStyleChips(filmShot)
  setFilmStyle(filmStyleId)
  qualityHooks.push(() => {
    applyFilmResolution()
    updateFilmMeta()
    filmDraw()
  })

  cleanups.push(() => {
    filmIO.disconnect()
    if (filmState.raf) cancelAnimationFrame(filmState.raf)
    filmState.raf = 0
  })

  /* ============================================================
     single effects
     ============================================================ */

  const cards = [
    {
      id: 'anvil', name: '重锤落版', family: 'impact', ms: 460, tone: 'dark',
      desc: '把短标题从镜头前砸向基线，压扁后反弹一次。',
      usage: '下沿留半个字高，落点对鼓，不要再给字加弹簧。',
      build(stage) {
        const t = make('div', 'demo-word', 'STRIKE')
        stage.append(t)
        return {target: t}
      }
    },
    {
      id: 'stamp', name: '偏心盖章', family: 'impact', ms: 410, tone: 'paper',
      desc: '斜角落印，左下先吃力，随后摆正。',
      usage: '用在有硬边的贴标，别盖住正文。',
      build(stage) {
        const t = make('div', 'demo-stamp', '已归档')
        stage.append(t)
        return {target: t}
      }
    },
    {
      id: 'whip', name: '横向甩镜', family: 'edit', ms: 280, tone: 'dark',
      desc: '两张底片共用一条加速曲线，边缘相接。',
      usage: '铺满裁切框，地平线高度接近。',
      build(stage) {
        return {target: pairShots(stage, '<span>01 / 起点</span>', '<span>02 / 接点</span>')}
      }
    },
    {
      id: 'shutter', name: '机械闭幕', family: 'edit', ms: 300, tone: 'dark',
      desc: '上下黑边合拢，短暂停住再打开。',
      usage: '父层设纯色，要看清闭合就延长时长。',
      build(stage) {
        stage.style.background = '#0b0d11'
        return {target: pairShots(stage, '<span>上一镜</span>', '<span>下一镜</span>')}
      }
    },
    {
      id: 'stair-cut', name: '梯级剪切', family: 'splice', ms: 410, tone: 'dark',
      desc: '五道阶梯从右下往左上接管画面。',
      usage: '新镜铺满，台阶边界对齐建筑横线。',
      build(stage) {
        return {target: pairShots(stage, '<span>01 / 旧镜</span>', '<span>02 / 新镜</span>')}
      }
    },
    {
      id: 'film-gate', name: '宽银幕开闸', family: 'mask', ms: 810, tone: 'dark',
      desc: '先露中间窄带，边缘向上下打开。',
      usage: '中心横线上有信息即可，周围留纯色。',
      build(stage) {
        const t = make('div', 'demo-cover', '<span class="cover-kicker">FIELD NOTES</span><strong>04</strong><span class="cover-sub">山海之间</span>')
        stage.append(t)
        return {target: t}
      }
    },
    {
      id: 'crt-off', name: '显像管熄屏', family: 'mask', ms: 390, tone: 'blue',
      desc: '画面压成水平线，再向中心缩短。',
      usage: '配深背景；别在末尾补白闪。',
      build(stage) {
        const t = make('div', 'demo-screen', '<span>CH 04</span><span>SIGNAL</span>')
        stage.append(t)
        return {target: t}
      }
    },
    {
      id: 'press', name: '指腹按压', family: 'ui', ms: 220, tone: 'dark',
      desc: '按下时下沉并收窄，抬起时略过原位。',
      usage: '给内部视觉层播放，点击区域保持不动。',
      hint: '点击按钮也能触发',
      build(stage) {
        const key = make('button', 'demo-key')
        key.type = 'button'
        const face = make('span', 'demo-key-face', '确认')
        key.append(face)
        stage.append(key)
        return {
          target: face,
          attach(playNow) {
            key.addEventListener('click', () => playNow())
          }
        }
      }
    },
    {
      id: 'toggle', name: '拨片吸附', family: 'ui', ms: 290, tone: 'dark',
      desc: '拨片横移一个自身宽度，碰到尽头回弹。',
      usage: '最终位置由布局决定，先更新真实开关值。',
      build(stage) {
        const track = make('div', 'demo-track')
        const knob = make('div', 'demo-knob')
        track.append(knob)
        stage.append(track)
        return {target: knob}
      }
    },
    {
      id: 'hover-magnet', name: '磁吸按钮', family: 'gesture', ms: 230, tone: 'dark',
      desc: '向右上靠近，轻微拉宽后吸在终点。',
      usage: '按钮外框保持原位，文字留出两侧边距。',
      hint: '悬停或 Tab 聚焦',
      build(stage) {
        const host = make('button', 'mag-host')
        host.type = 'button'
        host.setAttribute('aria-label', '悬停或聚焦查看磁吸按钮')
        const face = make('span', 'mag-face', '前往下一步')
        host.append(face)
        stage.append(host)
        return {target: face, host, mode: 'hover'}
      }
    },
    {
      id: 'hover-lens', name: '局部放大', family: 'ui', ms: 420, tone: 'dark',
      desc: '向图片偏上区域推近。',
      usage: '图框裁边，文字保持静止。',
      hint: '悬停或 Tab 聚焦',
      build(stage) {
        const host = make('button', 'lens-host')
        host.type = 'button'
        host.setAttribute('aria-label', '悬停或聚焦查看局部放大')
        const img = make('span', 'lens-img')
        host.append(img)
        stage.append(host)
        return {target: img, host, mode: 'hover'}
      }
    },
    {
      id: 'hangar', name: '展台升起', family: 'depth', ms: 1000, tone: 'dark',
      desc: '远处斜放的面板绕底边立起，落到正面。',
      usage: '上下留足空间，用在设备或产品正视图。',
      build(stage) {
        const slot = make('div', 'prod-slot')
        const item = make('div', 'demo-device', '<strong>AURA</strong><span>01</span>')
        slot.append(item)
        stage.append(slot)
        return {target: item}
      }
    },
    {
      id: 'exploded', name: '分解视图', family: 'depth', ms: 1560, tone: 'dark',
      desc: '沿纵轴分开零件，整体向后倾斜。',
      usage: '零件按后到前原位叠放，用 scrub 接进度。',
      build(stage) {
        const stack = make('div', 'demo-stack')
        const layers = ['01 外壳', '02 主板', '03 电池', '04 面板'].map(label => {
          const layer = make('div', 'demo-layer', label)
          stack.append(layer)
          return layer
        })
        stage.append(stack)
        return {target: layers}
      }
    },
    {
      id: 'parallax', name: '三景平移', family: 'depth', ms: 6000, tone: 'dark',
      desc: '前景移动快，背景移动慢，始终同向。',
      usage: '远到近叠放透明层，裁边，自备抠图。',
      build(stage) {
        const scene = make('div', 'demo-scene')
        const layers = ['pl-back', 'pl-mid', 'pl-front'].map(cls => {
          const layer = make('div', cls)
          scene.append(layer)
          return layer
        })
        stage.append(scene)
        return {target: layers}
      }
    },
    {
      id: 'zip-type', name: '拉链排字', family: 'type', ms: 540, tone: 'dark',
      desc: '每个字从右边压窄再依次撑开。',
      usage: '适合等宽或粗体，整句不超过一行。',
      build(stage) {
        const t = make('div', 'demo-type', 'MOTION')
        stage.append(t)
        return {target: t, mode: 'lettering'}
      }
    },
    {
      id: 'line-lift', name: '行幕升起', family: 'type', ms: 870, tone: 'dark',
      desc: '每行从自己的基线窗口升起，尾句略晚。',
      usage: '按实际行分块，给上下延伸的笔画留空间。',
      build(stage) {
        const box = make('div', 'demo-lines')
        const lines = ['先看画面', '再看节奏', '最后呼吸'].map(text => {
          const line = make('div', 'demo-line', text)
          box.append(line)
          return line
        })
        stage.append(box)
        return {target: lines}
      }
    },
    {
      id: 'bounce-type', name: '跳球字', family: 'kinetic', ms: 790, tone: 'dark',
      desc: '按阅读顺序落下，每个字有独立的二次弹跳。',
      usage: '短标题使用，底部对齐。',
      build(stage) {
        const box = make('div', 'demo-bounce')
        const spans = splitSpans(box, 'BOUNCE!')
        box.setAttribute('aria-label', 'BOUNCE!')
        stage.append(box)
        return {target: spans}
      }
    },
    {
      id: 'reel-type', name: '滚筒字', family: 'kinetic', ms: 660, tone: 'dark',
      desc: '从下向上翻过圆筒边缘，逐字露出正面。',
      usage: '字外保留少量空间，最长一行。',
      build(stage) {
        const box = make('div', 'demo-reel')
        const spans = splitSpans(box, 'ROLLING')
        box.setAttribute('aria-label', 'ROLLING')
        stage.append(box)
        return {target: spans}
      }
    },
    {
      id: 'bento', name: '对角波', family: 'layout', ms: 860, tone: 'dark',
      desc: '从左上到右下按对角线逐排落定。',
      usage: 'columns 对应实际列数，节点按行优先。',
      build(stage) {
        const grid = make('div', 'demo-bento')
        const tiles = Array.from({length: 6}, () => {
          const tile = make('div', 'demo-tile')
          grid.append(tile)
          return tile
        })
        stage.append(grid)
        return {target: tiles, options: {columns: 3, count: tiles.length}}
      }
    },
    {
      id: 'ticker', name: '数码翻落', family: 'layout', ms: 720, tone: 'dark',
      desc: '数字从上翻入，短促越过基线再吸附。',
      usage: '等宽数字，按最终读数传入，不模拟数据变化。',
      build(stage) {
        const ticker = make('div', 'demo-ticker')
        const digits = splitSpans(ticker, '20480')
        ticker.setAttribute('aria-label', '20480')
        stage.append(ticker)
        return {target: digits, options: {count: digits.length}}
      }
    },
    {
      id: 'draw-path', name: '单笔描线', family: 'vector', ms: 1040, tone: 'blue',
      desc: '沿路径从起点落笔，越接近终点越慢。',
      usage: 'SVG path 设 pathLength=1、fill=none 和可见 stroke。',
      build(stage) {
        const svgNS = 'http://www.w3.org/2000/svg'
        const svg = document.createElementNS(svgNS, 'svg')
        svg.setAttribute('viewBox', '0 0 240 140')
        svg.setAttribute('class', 'demo-svg')
        svg.setAttribute('aria-hidden', 'true')
        const path = document.createElementNS(svgNS, 'path')
        path.setAttribute('pathLength', '1')
        path.setAttribute('fill', 'none')
        path.setAttribute('stroke', 'currentColor')
        path.setAttribute('stroke-width', '6')
        path.setAttribute('stroke-linecap', 'round')
        path.setAttribute('d', 'M20 110 C 50 10, 90 130, 120 60 S 190 30, 220 80')
        svg.append(path)
        stage.append(svg)
        return {target: path}
      }
    },
    {
      id: 'speed-lines', name: '速度放射', family: 'burst', ms: 430, tone: 'dark',
      desc: '长短不同的尖线从中心向四周射出。',
      usage: '叠在标题下方；小屏改 shock-ring。',
      build(stage) {
        const host = fxHost(stage)
        stage.append(make('span', 'demo-burst-word', '重拍'))
        return {target: host, options: {size: 300, color: '#fff3d6', alt: '#ff5b2e'}}
      }
    },
    {
      id: 'shock-ring', name: '冲击波', family: 'burst', ms: 570, tone: 'dark',
      desc: '三道同心细环先密后疏，短促扩散。',
      usage: '圆心放在撞击处，靠暗底衬出线条。',
      build(stage) {
        const host = fxHost(stage)
        stage.append(make('span', 'demo-ring-dot'))
        return {target: host, options: {size: 260, color: '#fff3d6', alt: '#ff5b2e'}}
      }
    },
    {
      id: 'wire-cube', name: '投影线框', family: 'space', ms: 7200, tone: 'blue',
      desc: '八个顶点绕两轴旋转，按深度投影十二条边。',
      usage: '正方形宿主，色差区分两组边。',
      build(stage) {
        const host = fxHost(stage)
        return {target: host, options: {size: 190, loop: true, color: '#eaf9ff', alt: '#348bd1'}}
      }
    },
    {
      id: 'sonar', name: '声呐涟漪', family: 'ambient', ms: 2400, tone: 'blue',
      desc: '等速扩散的线圈越远越淡。',
      usage: '放在定位点后，禁止拿它代替告警文本。',
      build(stage) {
        const host = fxHost(stage)
        stage.append(make('span', 'demo-ring-dot'))
        return {target: host, options: {size: 220, loop: true, color: '#7ce7ff', alt: '#2f7df6'}}
      }
    },
    {
      id: 'quill', name: '纸上起笔', family: 'folio', ms: 740, tone: 'paper',
      desc: '从基线左端微微抬笔，尾字比首字晚落定。',
      usage: '给短句留出行间空隙，不拆连写文字。',
      build(stage) {
        const t = make('div', 'demo-quill', '纸上起笔')
        stage.append(t)
        return {target: t}
      }
    },
    {
      id: 'margin-note', name: '页边批注', family: 'folio', ms: 670, tone: 'paper',
      desc: '细长边签先展开高度，再向正文方向揭开。',
      usage: '靠左放在书页边，留出边注宽度。',
      build(stage) {
        const t = make('div', 'demo-note', '<strong>页边批注</strong>04 / 旁注')
        stage.append(t)
        return {target: t}
      }
    },
    {
      id: 'manga-panel', name: '斜格开窗', family: 'cel', ms: 510, tone: 'dark',
      desc: '窄斜带先划过画面，随后扩成整幅分镜。',
      usage: '给主体眼部留在横向中带。',
      build(stage) {
        const t = make('div', 'demo-manga', '<span>EP.04 / NEXT</span><strong>分镜突入</strong>')
        stage.append(t)
        return {target: t}
      }
    },
    {
      id: 'comic-punch', name: '拟声齐击', family: 'cel', ms: 540, tone: 'dark',
      desc: '两侧字先落，中间大字稍晚砸下。',
      usage: '奇数个短字，中心字留大一点。',
      build(stage) {
        const box = make('div', 'demo-punch')
        const spans = splitSpans(box, '轰隆隆隆轰')
        box.setAttribute('aria-label', '轰隆隆隆轰')
        stage.append(box)
        return {target: spans}
      }
    },
    {
      id: 'iso-land', name: '等轴着陆', family: 'axis', ms: 960, tone: 'blue',
      desc: '从等轴俯视拉回正面，最后下降一点。',
      usage: '产品俯拍或方形卡片，四周留白。',
      build(stage) {
        const t = make('div', 'demo-iso', '<strong>ISO</strong><span>01 / LAND</span>')
        stage.append(t)
        return {target: t}
      }
    },
    {
      id: 'concertina', name: '风琴展板', family: 'axis', ms: 840, tone: 'dark',
      desc: '相邻面板沿相反边缘立起，依次展开。',
      usage: '分栏贴边，避免空隙太大。',
      build(stage) {
        const box = make('div', 'demo-concertina')
        const panels = Array.from({length: 6}, () => {
          const panel = make('span')
          box.append(panel)
          return panel
        })
        stage.append(box)
        return {target: panels}
      }
    },
    {
      id: 'scan-window', name: '扫描开窗', family: 'signal', ms: 610, tone: 'blue',
      desc: '左侧细缝拉开，间断跳到指定宽度。',
      usage: '监看画面单次触发，旁边留状态文字。',
      build(stage) {
        const t = make('div', 'demo-scan', '<span>MONITOR / 04</span><strong>LOCKING</strong>')
        stage.append(t)
        return {target: t}
      }
    },
    {
      id: 'radix', name: '位权落数', family: 'signal', ms: 680, tone: 'dark',
      desc: '从低位到高位转过半圈，对准基线。',
      usage: '单个数字一个节点，使用等宽数字。',
      build(stage) {
        const box = make('div', 'demo-radix')
        const spans = splitSpans(box, '048216')
        box.setAttribute('aria-label', '048216')
        stage.append(box)
        return {target: spans}
      }
    },
    {
      id: 'knit-type', name: '穿针引线', family: 'kinetic', ms: 860, tone: 'dark',
      desc: '奇偶字上下穿插，交织后落到基线。',
      usage: '留出一个字高，不适合连写体。',
      build(stage) {
        const box = make('div', 'demo-knit')
        const spans = splitSpans(box, 'KNITTING')
        box.setAttribute('aria-label', 'KNITTING')
        stage.append(box)
        return {target: spans}
      }
    },
    {
      id: 'petal-fall', name: '花瓣飘落', family: 'botanic', ms: 7500, tone: 'dark',
      desc: '花瓣各有侧风，翻面时短暂变薄。',
      usage: '竖向容器，放在人物后方。',
      build(stage) {
        const host = fxHost(stage)
        return {target: host, options: {size: 280, loop: true, color: '#ffd7e2', alt: '#ff8a9f'}}
      }
    },
    {
      id: 'fireflies', name: '萤火明灭', family: 'botanic', ms: 6300, tone: 'blue',
      desc: '微光在小范围绕行，明灭周期各不相同。',
      usage: '暗底局部使用，低配换静态星点。',
      build(stage) {
        const host = fxHost(stage)
        return {target: host, options: {size: 260, loop: true, color: '#fff3b0', alt: '#ffb347'}}
      }
    },
    {
      id: 'radar-sweep', name: '雷达余辉', family: 'instrument', ms: 2650, tone: 'blue',
      desc: '旋臂扫过后留下一串递减的短线。',
      usage: '圆形区域，不叠相似条纹。',
      build(stage) {
        const host = fxHost(stage)
        return {target: host, options: {size: 220, loop: true, color: '#7ce7ff', alt: '#2f7df6'}}
      }
    },
    {
      id: 'prism-tunnel', name: '棱镜隧道', family: 'instrument', ms: 990, tone: 'dark',
      desc: '套叠方框旋转扩张，从镜头外掠过。',
      usage: '用于短过场，不循环震屏。',
      build(stage) {
        const host = fxHost(stage)
        return {target: host, options: {size: 280, color: '#fff3d6', alt: '#ff5b2e'}}
      }
    },
    {
      id: 'bauhaus-pack', name: '构成聚合', family: 'graphic', ms: 1140, tone: 'dark',
      desc: '圆、方、半月沿正交轴汇入一个色块矩阵。',
      usage: '把标志放在矩阵前面，避免压字。',
      build(stage) {
        const host = fxHost(stage)
        return {target: host, options: {size: 260, color: '#fff3d6', alt: '#ff5b2e'}}
      }
    },
    {
      id: 'memphis-pop', name: '孟菲斯散点', family: 'graphic', ms: 840, tone: 'dark',
      desc: '斜线、圆环和三角沿不同方向弹散。',
      usage: '搭配大色块，背景不要再加密纹。',
      build(stage) {
        const host = fxHost(stage)
        return {target: host, options: {size: 280, color: '#ff5b2e', alt: '#7ce7ff'}}
      }
    }
  ]

  const grid = $('#fxGrid')

  for (const def of cards) {
    const card = make('article', 'fx-card')
    card.dataset.family = def.family
    card.dataset.id = def.id
    card.innerHTML = `
      <div class="fx-stage tone-${def.tone}" data-stage></div>
      <div class="fx-body">
        <div class="fx-kicker"><span class="fx-fam">${def.family}</span><span class="fx-id">${def.id} · ${def.ms}ms</span></div>
        <h3 class="fx-name">${def.name}</h3>
        <p class="fx-desc">${def.desc}</p>
        <p class="fx-use">${def.usage}</p>
        <div class="fx-actions">
          <button class="btn-replay" type="button"><span class="ico-replay" aria-hidden="true"></span>重播</button>
          ${def.hint ? `<span class="fx-hint">${def.hint}</span>` : ''}
        </div>
      </div>`

    const stage = $('[data-stage]', card)
    const replayBtn = $('.btn-replay', card)
    const built = def.build(stage)
    const options = built.options || {}
    const mode = built.mode || 'play'
    let ctrl = null

    const cancel = () => {
      if (ctrl) {
        ctrl.cancel?.()
        ctrl = null
      }
    }

    if (mode === 'hover') {
      let unbind = null
      const bindHover = () => {
        unbind?.()
        unbind = hover(def.id, built.target, {...options, host: built.host, quality})
      }
      bindHover()
      replayBtn.hidden = true
      qualityHooks.push(bindHover)
      motionHooks.push(bindHover)
      cleanups.push(() => {
        unbind?.()
        unbind = null
      })
    } else {
      let visible = false
      const isLoop = built.options?.loop || ['parallax', 'wire-cube', 'sonar', 'petal-fall', 'fireflies', 'radar-sweep'].includes(def.id)
      const start = () => {
        cancel()
        if (mode === 'lettering') {
          ctrl = lettering(def.id, built.target, {...options, quality})
        } else {
          ctrl = play(def.id, built.target, {...options, quality, ...(isLoop ? {loop: true} : {})})
        }
      }
      replayBtn.addEventListener('click', start)
      built.attach?.(start)
      const io = new IntersectionObserver(entries => {
        visible = entries.some(entry => entry.isIntersecting)
        if (visible) start()
        else cancel()
      }, {threshold: 0.25})
      io.observe(stage)
      const restartCard = () => {
        if (visible) start()
        else cancel()
      }
      qualityHooks.push(restartCard)
      motionHooks.push(restartCard)
      cleanups.push(() => {
        io.disconnect()
        cancel()
      })
    }

    grid.append(card)
  }

  const families = ['all', ...new Set(cards.map(card => card.family))]
  setText('singleCountText', String(cards.length))
  setText('singleFamilyText', String(families.length - 1))
  const chips = $('#familyChips')
  for (const family of families) {
    const count = family === 'all' ? cards.length : cards.filter(card => card.family === family).length
    const chip = make('button', 'chip')
    chip.type = 'button'
    chip.dataset.family = family
    chip.setAttribute('aria-pressed', family === 'all' ? 'true' : 'false')
    chip.innerHTML = `${family}<span>${count}</span>`
    chip.addEventListener('click', () => {
      for (const other of chips.children) other.setAttribute('aria-pressed', String(other === chip))
      for (const card of grid.children) {
        card.hidden = family !== 'all' && card.dataset.family !== family
      }
    })
    chips.append(chip)
  }

  /* ============================================================
     recipes
     ============================================================ */

  const productLabelItems = splitSpans($('[data-slot="label"]'), 'AURA ONE')

  {
    const barsSlot = $('[data-slot="bars"]')
    for (let i = 0; i < 7; i++) barsSlot.append(make('div', 'chart-bar'))
  }

  const chartDigits = splitSpans($('[data-slot="value"]'), '20480')

  const recipeStage = name => $(`[data-recipe="${name}"]`)

  const recipeBuilders = {
    'product-stage': () => sequence('product-stage', {
      item: $('[data-slot="item"]'),
      glint: $('[data-slot="glint"]'),
      label: productLabelItems
    }, {
      quality,
      slots: {glint: {size: 340, color: '#fff7e2', alt: '#ff5b2e'}}
    }),

    'arcade-ko': () => {
      const stage = recipeStage('arcade-ko')
      return sequence('arcade-ko', {
        shots: [stage.querySelector('.ko-out'), stage.querySelector('.ko-in')],
        bolt: stage.querySelector('[data-slot="bolt"]'),
        title: stage.querySelector('[data-slot="title"]'),
        bits: stage.querySelector('[data-slot="bits"]')
      }, {
        quality,
        slots: {
          bolt: {size: 380, color: '#ffe9a8', alt: '#ff5b2e'},
          bits: {size: 380, color: '#fff3d6', alt: '#ff5b2e', seed: 23}
        }
      })
    },

    'chart-read': () => sequence('chart-read', {
      axis: $('[data-slot="axis"]'),
      bars: [...$('[data-slot="bars"]').children],
      value: chartDigits
    }, {quality}),

    'thank-you': () => {
      const stage = recipeStage('thank-you')
      return sequence('thank-you', {
        panel: stage.querySelector('[data-slot="panel"]'),
        check: stage.querySelector('[data-slot="check"]'),
        spark: stage.querySelector('[data-slot="spark"]')
      }, {
        quality,
        slots: {spark: {size: 260, color: '#fff3d6', alt: '#ff8a3d'}}
      })
    },

    'game-reveal': () => {
      const stage = recipeStage('game-reveal')
      const t = linkedTheme()
      return sequence('game-reveal', {
        card: stage.querySelector('[data-slot="card"]'),
        faces: $$('[data-slot="faces"]', stage),
        aura: stage.querySelector('[data-slot="aura"]'),
        badge: stage.querySelector('[data-slot="badge"]')
      }, {
        quality,
        slots: {aura: {size: 320, color: t.fx.color, alt: t.fx.alt}}
      })
    }
  }

  if (Object.hasOwn(scores, 'game-reveal')) {
    const revealTracks = tracks('game-reveal')
    const revealMs = Math.max(...revealTracks.map(track => track.at + track.duration))
    setText('gameRevealMeta', `${revealMs} ms · ${revealTracks.length} 轨`)
  }

  const recipeCtrls = new Map()

  for (const name of Object.keys(recipeBuilders)) {
    const stage = recipeStage(name)
    const replay = $(`[data-replay="${name}"]`)
    let visible = false
    const stop = () => {
      recipeCtrls.get(name)?.cancel()
      recipeCtrls.delete(name)
    }
    const run = () => {
      stop()
      recipeCtrls.set(name, recipeBuilders[name]())
    }
    const io = new IntersectionObserver(entries => {
      visible = entries.some(entry => entry.isIntersecting)
      if (visible) run()
      else stop()
    }, {threshold: 0.3})
    io.observe(stage)
    replay?.addEventListener('click', run)
    const restartRecipe = () => {
      if (visible) run()
      else stop()
    }
    qualityHooks.push(restartRecipe)
    motionHooks.push(restartRecipe)
    cleanups.push(() => {
      io.disconnect()
      stop()
    })
  }

  cleanups.push(() => {
    for (const ctrl of recipeCtrls.values()) ctrl?.cancel()
    recipeCtrls.clear()
  })

  /* ============================================================
     reduced motion + teardown
     ============================================================ */

  const reducedStatus = $('#reducedStatus')

  function updateMotionStatus() {
    reducedStatus.textContent = motionQuery.matches
      ? '已开启减弱动态：一次性组件呈现末态，强调与循环停在首态，纯装饰隐藏。'
      : '未开启减弱动态：组件按原时序播放，离屏循环自动暂停。'
  }

  updateMotionStatus()
  motionQuery.addEventListener?.('change', updateMotionStatus)
  motionQuery.addEventListener?.('change', () => {
    for (const hook of motionHooks) hook()
    filmState.reduced = motionQuery.matches
    if (filmState.reduced) {
      filmHalt()
      filmDraw()
    } else {
      filmState.elapsed = 0
      filmState.lastF = -1
      filmStart(true)
    }
  })

  const onVisibility = () => {
    if (document.hidden) {
      $('#studioVideo').pause()
      stopModelLoop()
      heroCtrl?.pause()
      if (filmState.raf) cancelAnimationFrame(filmState.raf)
      filmState.raf = 0
      filmState.lastTs = 0
      return
    }
    if (modelVisible) startModelLoop()
    if (heroVisible && heroCtrl) heroCtrl.resume()
    if (filmState.visible && filmState.playing && !filmState.reduced && !filmState.raf) {
      filmState.raf = requestAnimationFrame(filmTick)
    }
  }
  document.addEventListener('visibilitychange', onVisibility)

  window.addEventListener('pagehide', () => {
    document.removeEventListener('visibilitychange', onVisibility)
    for (const fn of cleanups) fn()
  })
})()
