(function () {
  'use strict'

  const {play, lettering, hover, inView, sequence} = globalThis.MF
  const {theme, paint, palettes, styles} = globalThis.Themes
  const {kit} = globalThis.MFKit
  const {shots, shotInfo, renderShot} = globalThis.MFCinema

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
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  const cleanups = []
  let heroCtrl = null

  /* ============================================================
     hero
     ============================================================ */

  const heroSlots = {
    camera: $('[data-hero-camera]'),
    title: $('[data-hero-title]'),
    burst: $('[data-hero-burst]'),
    caption: $('[data-hero-caption]')
  }

  function runHero() {
    heroCtrl?.cancel()
    heroCtrl = sequence('title-strike', heroSlots, {
      slots: {
        burst: {
          size: Math.min(window.innerWidth * 0.95, 900),
          color: '#fff3d6',
          alt: '#ff5b2e'
        }
      }
    })
  }

  $('#heroReplay').addEventListener('click', runHero)
  runHero()
  cleanups.push(() => heroCtrl?.cancel())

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
          <div class="bh-matrix" data-seq="matrix"></div>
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

  for (const demo of styleDemos) {
    const card = make('article', 'style-card')
    card.dataset.style = demo.id
    card.innerHTML = `
      <div class="style-stage" data-style="${demo.id}"></div>
      <div class="style-meta">
        <div class="style-head">
          <h3>${styles.find(item => item.id === demo.id)?.name || demo.id}</h3>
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

    const cancel = () => {
      if (ctrl) {
        ctrl.cancel()
        ctrl = null
      }
    }

    const runSequence = () => {
      cancel()
      const t = current
      const options = {...t.fx, pace: t.pace}
      if (demo.fx) {
        options.slots = Object.fromEntries(Object.entries(demo.fx).map(([slot, opts]) => [slot, {...opts, ...t.fx}]))
      }
      ctrl = sequence(t.recipe, targets, options)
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
      if (entries.some(entry => entry.isIntersecting)) {
        io.disconnect()
        runSequence()
      }
    }, {threshold: 0.3})
    io.observe(stage)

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
  const kitCode = $('#kitCode')
  const kitStyleChips = $('#kitStyleChips')
  const kitPaletteChips = $('#kitPaletteChips')
  let kitSheet = null
  const kitDefaultPalette = styleId => styles.find(item => item.id === styleId)?.palette
  let kitStyleId = styles.find(item => item.id === 'anime') ? 'anime' : styles[0].id
  let kitPaletteId = kitDefaultPalette(kitStyleId)

  function applyKit() {
    const result = kit(kitStyleId, kitPaletteId)
    if (!kitSheet) {
      kitSheet = document.createElement('style')
      kitSheet.dataset.mfKit = ''
      document.head.append(kitSheet)
    }
    kitSheet.textContent = result.css
    kitRoot.className = result.className
    const t = theme(kitStyleId, kitPaletteId)
    for (const key of ['backgroundColor', 'backgroundImage', 'backgroundSize', 'color', 'fontFamily', 'lineHeight']) {
      kitBoard.style[key] = ''
    }
    Object.assign(kitBoard.style, t.stage)
    kitCode.textContent = `kit('${kitStyleId}'${kitPaletteId === kitDefaultPalette(kitStyleId) ? '' : `, '${kitPaletteId}'`}) → .${result.className}`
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

  cleanups.push(() => {
    kitSheet?.remove()
    kitSheet = null
  })

  /* ============================================================
     silhouette film
     ============================================================ */

  const FILM_FPS = 30
  const filmCanvas = $('#filmCanvas')
  const filmCtx = filmCanvas.getContext('2d')
  const filmSource = document.createElement('canvas')
  const filmNext = document.createElement('canvas')
  filmSource.width = filmNext.width = filmCanvas.width
  filmSource.height = filmNext.height = filmCanvas.height
  const filmPlayer = $('#cinemaPlayer')
  const filmChips = $('#filmChips')
  const filmStyleChips = $('#filmStyleChips')
  const filmTime = $('#filmTime')
  const filmPauseBtn = $('#filmPause')
  const styleName = id => styles.find(item => item.id === id)?.name || id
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
    $('#filmInputs').textContent = `renderShot(ctx, { style: '${filmStyleId}', source, next, f, fps: ${FILM_FPS}, title: '${info.name}' }) · ${info.ms} ms`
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
      const unbind = hover(def.id, built.target, {...options, host: built.host})
      cleanups.push(unbind)
      replayBtn.hidden = true
    } else if (mode === 'lettering') {
      const start = () => {
        cancel()
        ctrl = lettering(def.id, built.target, options)
      }
      replayBtn.addEventListener('click', start)
      const io = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          io.disconnect()
          start()
        }
      }, {threshold: 0.35})
      io.observe(stage)
      cleanups.push(() => { io.disconnect(); cancel() })
    } else {
      const startNow = () => {
        cancel()
        ctrl = play(def.id, built.target, options)
      }
      const auto = () => {
        cancel()
        ctrl = inView(def.id, built.target, {...options, host: stage})
      }
      const isLoop = built.options?.loop || ['parallax', 'wire-cube', 'sonar', 'petal-fall', 'fireflies', 'radar-sweep'].includes(def.id)
      replayBtn.addEventListener('click', isLoop ? auto : startNow)
      built.attach?.(startNow)
      auto()
      cleanups.push(cancel)
    }

    grid.append(card)
  }

  const families = ['all', ...new Set(cards.map(card => card.family))]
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
    }),

    'thank-you': () => {
      const stage = recipeStage('thank-you')
      return sequence('thank-you', {
        panel: stage.querySelector('[data-slot="panel"]'),
        check: stage.querySelector('[data-slot="check"]'),
        spark: stage.querySelector('[data-slot="spark"]')
      }, {
        slots: {spark: {size: 260, color: '#fff3d6', alt: '#ff8a3d'}}
      })
    }
  }

  const recipeCtrls = new Map()

  function runRecipe(name, viaView = false) {
    if (viaView) {
      const target = recipeStage(name)
      const io = new IntersectionObserver(entries => {
        if (entries.some(entry => entry.isIntersecting)) {
          io.disconnect()
          recipeCtrls.get(name)?.cancel()
          recipeCtrls.set(name, recipeBuilders[name]())
        }
      }, {threshold: 0.4})
      io.observe(target)
      return
    }
    recipeCtrls.get(name)?.cancel()
    recipeCtrls.set(name, recipeBuilders[name]())
  }

  for (const name of Object.keys(recipeBuilders)) {
    runRecipe(name, true)
    $(`[data-replay="${name}"]`).addEventListener('click', () => runRecipe(name))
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

  window.addEventListener('pagehide', () => {
    for (const fn of cleanups) fn()
  })
})()
