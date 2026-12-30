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
    if (heroSpec) heroSpec.textContent = `预览质量：${label}`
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
    statFamilies: `${shots.length} 镜头族`
  }
  for (const [id, text] of Object.entries(countText)) {
    const node = $(`#${id}`)
    if (node) node.innerHTML = text.replace(/^(\d+)/, '<b>$1</b>')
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

  const navLinks = $$('.topnav a')
  const sections = navLinks.map(link => $(link.hash))
  let currentLink
  function centerLink() {
    if (!currentLink) return
    const nav = currentLink.parentElement
    if (nav.scrollWidth <= nav.clientWidth) return
    const link = currentLink.getBoundingClientRect()
    const bar = nav.getBoundingClientRect()
    nav.scrollLeft += (link.left + link.right - bar.left - bar.right) / 2
  }
  function markSection() {
    const index = sections.findLastIndex(section => section.getBoundingClientRect().top <= 140)
    const next = navLinks[window.scrollY + innerHeight >= document.documentElement.scrollHeight - 1 ? navLinks.length - 1 : index]
    if (currentLink === next) return
    currentLink?.removeAttribute('aria-current')
    currentLink = next
    if (!next) return
    next.setAttribute('aria-current', 'location')
    centerLink()
  }
  window.addEventListener('scroll', markSection, {passive: true})
  window.addEventListener('resize', centerLink)
  cleanups.push(() => {
    window.removeEventListener('scroll', markSection)
    window.removeEventListener('resize', centerLink)
  })

  const rotor = $('#rotorStack')
  for (let i = 0; i < 64; i++) {
    const angle = i * 360 / 64
    const blade = document.createElementNS(rotor.namespaceURI, 'use')
    blade.setAttribute('href', '#blade')
    blade.setAttribute('transform', `rotate(${angle}) translate(186 0) rotate(${angle / 2 + 42})`)
    rotor.append(blade)
  }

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
    rotor.getAnimations().forEach(animation => animation.cancel())
    if (!motionQuery.matches) rotor.animate([{transform: 'rotate(-80deg) scale(.62)'}, {transform: 'none'}], {duration: heroDuration + 240, easing: 'cubic-bezier(.2,.8,.2,1)'})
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

  const styleDemos = [
    {
      id: 'claude',
      palettes: ['clay', 'flax', 'tea', 'snow'],
      usage: '细线从标题下方划过。右侧的批注晚半拍出现，给读者留出读完第一句的时间。',
      html: `
        <div class="ms-desk">
          <div class="ms-ribbon" aria-hidden="true"><span>第四章</span></div>
          <svg class="ms-nib" viewBox="0 0 110 92" aria-hidden="true">
            <path d="M98 6C82 14 66 28 52 46L34 74L28 78L32 70L54 38C64 22 80 10 98 6Z" fill="color-mix(in srgb, var(--mf-ink) 12%, transparent)"/>
            <path d="M88 10L66 36L52 60L33 76L48 54L62 28L88 10Z" fill="var(--mf-surface)" stroke="var(--mf-ink)" stroke-width="1.4" stroke-linejoin="round"/>
            <path d="M33 76L53 50" stroke="var(--mf-accent)" stroke-width="1.2"/>
            <circle cx="56" cy="46" r="2.6" fill="var(--mf-bg)" stroke="var(--mf-ink)" stroke-width="1.2"/>
            <path d="M12 80C20 79 25 77 31 76" stroke="var(--mf-accent)" stroke-width="2" stroke-linecap="round"/>
            <path d="M4 82C14 84 28 84 42 80" stroke="color-mix(in srgb, var(--mf-accent) 42%, transparent)" stroke-width="1.2" stroke-dasharray="3 3"/>
          </svg>
          <article class="ms-sheet" data-theme="panel">
            <div class="ms-folio-head">
              <span class="ms-chapter">甲稿 · 初校</span>
              <span class="ms-page">p. 042</span>
            </div>
            <div class="ms-title-box">
              <h3 class="ms-title" data-theme="title" data-seq="title">秋夜抄书</h3>
              <i class="ms-proof-base" aria-hidden="true"></i>
              <i class="ms-proof-line" data-theme="rule" data-seq="rule" aria-hidden="true"></i>
            </div>
            <p class="ms-copy" data-theme="body"><span class="ms-drop">灯</span>芯结了花。我搁笔去剪，回来时，纸上那滴墨已洇到下一行。</p>
            <div class="ms-sign-row">
              <span class="ms-mark">¶</span>
              <span class="ms-date">十月十七 · 雨后</span>
            </div>
          </article>
          <aside class="ms-margin">
            <svg class="ms-bracket" viewBox="0 0 18 96" aria-hidden="true">
              <path d="M3 2H11V44L16 48L11 52V94H3" fill="none" stroke="var(--mf-accent)" stroke-width="1.3"/>
            </svg>
            <div class="ms-note-col" data-seq="note">
              <span class="ms-note-tag" data-theme="label">批注</span>
              <p class="ms-note-text">此处原作“漫”，改“洇”。</p>
            </div>
          </aside>
        </div>`,
      slots(root) {
        return {
          rule: $('[data-seq="rule"]', root),
          title: $('[data-seq="title"]', root),
          note: $('[data-seq="note"]', root)
        }
      }
    },
    {
      id: 'sci-fi',
      palettes: ['ion', 'marine', 'matrix', 'amber'],
      usage: '星图展开后，准星对准行星。等下方的数字停止滚动，再读近拱点距离。',
      html: `
        <div class="sc-stage">
          <div class="sc-corner sc-tl" aria-hidden="true"></div>
          <div class="sc-corner sc-tr" aria-hidden="true"></div>
          <div class="sc-corner sc-bl" aria-hidden="true"></div>
          <div class="sc-corner sc-br" aria-hidden="true"></div>
          <div class="sc-header">
            <div class="sc-heading">
              <span class="sc-eyebrow" data-theme="label">EPHEMERIS / 04</span>
              <h3 class="sc-title" data-theme="title">星图校航</h3>
            </div>
            <div class="sc-coords">
              <span>RA 18h 36m</span>
              <span>DEC +38°47′</span>
            </div>
          </div>
          <div class="sc-viewport" data-seq="screen">
            <svg class="sc-chart" viewBox="0 0 560 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs>
                <radialGradient id="sc-glow" cx="56%" cy="52%" r="34%">
                  <stop offset="0%" style="stop-color:var(--mf-accent);stop-opacity:.28"/>
                  <stop offset="100%" style="stop-color:var(--mf-accent);stop-opacity:0"/>
                </radialGradient>
                <radialGradient id="sc-body" cx="35%" cy="32%" r="68%">
                  <stop offset="0%" style="stop-color:var(--mf-ink)"/>
                  <stop offset="48%" style="stop-color:var(--mf-accent)"/>
                  <stop offset="100%" style="stop-color:var(--mf-bg)"/>
                </radialGradient>
              </defs>
              <rect width="560" height="180" fill="url(#sc-glow)"/>
              <g stroke="color-mix(in srgb, var(--mf-accent) 22%, transparent)" stroke-width="0.9" fill="none">
                <line x1="0" y1="90" x2="560" y2="90"/>
                <line x1="312" y1="0" x2="312" y2="180"/>
                <circle cx="312" cy="90" r="46" stroke-dasharray="3 4"/>
                <circle cx="312" cy="90" r="82"/>
                <circle cx="312" cy="90" r="126" stroke-dasharray="2 6"/>
                <ellipse cx="312" cy="90" rx="198" ry="62" transform="rotate(-11 312 90)"/>
                <ellipse cx="312" cy="90" rx="154" ry="44" transform="rotate(14 312 90)" stroke="color-mix(in srgb, var(--mf-alt) 32%, transparent)"/>
              </g>
              <path d="M98 134C165 46 250 18 350 74C412 108 456 96 492 48" fill="none" stroke="var(--mf-alt)" stroke-width="1.6" stroke-dasharray="6 4"/>
              <g fill="var(--mf-ink)" opacity=".75">
                <circle cx="64" cy="36" r="1.4"/><circle cx="112" cy="68" r="1.1"/><circle cx="152" cy="28" r="1.8"/>
                <circle cx="204" cy="144" r="1.2"/><circle cx="448" cy="34" r="1.5"/><circle cx="486" cy="132" r="1.3"/>
                <circle cx="520" cy="62" r="1"/><circle cx="416" cy="150" r="1.1"/><circle cx="182" cy="86" r="1"/>
              </g>
              <circle cx="312" cy="90" r="21" fill="url(#sc-body)"/>
              <ellipse cx="312" cy="90" rx="34" ry="9" transform="rotate(-18 312 90)" fill="none" stroke="var(--mf-ink)" stroke-width="1.2" opacity=".7"/>
              <circle cx="192" cy="54" r="4" fill="var(--mf-bg)" stroke="var(--mf-alt)" stroke-width="1.6"/>
              <circle cx="430" cy="92" r="3.5" fill="var(--mf-accent)"/>
              <text x="166" y="42" fill="var(--mf-alt)" font-size="9" font-family="ui-monospace, monospace" letter-spacing="1">L2</text>
              <text x="440" y="96" fill="var(--mf-ink)" font-size="9" font-family="ui-monospace, monospace" letter-spacing="1" opacity=".8">APO-9</text>
              <text x="348" y="68" fill="var(--mf-ink)" font-size="9" font-family="ui-monospace, monospace" letter-spacing="1" opacity=".85">HD-402</text>
              <text x="20" y="160" fill="var(--mf-accent)" font-size="8.5" font-family="ui-monospace, monospace" letter-spacing="1.2" opacity=".8">TRANSIT · 14.2°</text>
            </svg>
            <div class="sc-lock" data-seq="lock"></div>
          </div>
          <div class="sc-footer">
            <div class="sc-bar-wrap">
              <div class="sc-bar-meta">
                <span>轨道同步</span>
                <span class="sc-sync">LOCKED</span>
              </div>
              <div class="sc-rail">
                <i class="sc-gauge" data-seq="gauge"></i>
              </div>
            </div>
            <div class="sc-readout">
              <span class="sc-readout-unit">KM · 近拱点</span>
              <div class="sc-digits" data-seq="digits" aria-label="004820"></div>
            </div>
          </div>
        </div>`,
      init(root) {
        splitSpans($('[data-seq="digits"]', root), '004820')
      },
      slots(root) {
        return {
          screen: $('[data-seq="screen"]', root),
          gauge: $('[data-seq="gauge"]', root),
          lock: $('[data-seq="lock"]', root),
          digits: $$('[data-seq="digits"] span', root)
        }
      },
      fx: {lock: {size: 168}}
    },
    {
      id: 'anime',
      palettes: ['sakura', 'peach', 'lemon', 'lilac'],
      usage: '用斜切的特写放大眼神。拟声词压在右下角，避开瞳孔上的闪光。',
      html: `
        <div class="an-page">
          <div class="an-meta-top">
            <span data-theme="label">EP.04 · 疾走</span>
            <span class="an-next">TO BE CONTINUED ▶</span>
          </div>
          <div class="an-spread" data-seq="panel">
            <svg class="an-art" viewBox="0 0 560 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs>
                <clipPath id="an-cut-main">
                  <polygon points="18,16 544,6 520,174 8,192"/>
                </clipPath>
              </defs>
              <polygon points="28,24 554,14 530,182 18,200" fill="var(--mf-ink)"/>
              <g clip-path="url(#an-cut-main)">
                <rect width="560" height="200" fill="var(--mf-surface)"/>
                <polygon points="0,0 560,0 560,126 0,154" fill="color-mix(in srgb, var(--mf-accent) 18%, var(--mf-surface))"/>
                <g stroke="var(--mf-ink)" opacity=".9">
                  <path d="M280 96L0 14M280 96L0 44M280 96L0 82M280 96L0 124M280 96L0 166" stroke-width="2.4"/>
                  <path d="M280 96L92 0M280 96L164 0M280 96L238 0M280 96L334 0M280 96L416 0" stroke-width="1.8"/>
                  <path d="M280 96L560 18M280 96L560 62M280 96L560 108M280 96L560 158M280 96L468 200" stroke-width="2.5"/>
                  <path d="M280 96L116 200M280 96L208 200M280 96L368 200" stroke-width="1.6"/>
                </g>
                <polygon points="74,48 486,34 468,140 58,154" fill="var(--mf-bg)" stroke="var(--mf-ink)" stroke-width="5"/>
                <path d="M58 64L118 42L104 98L142 40L188 84L214 38L276 80L316 36L354 84L404 38L444 92L486 34V14L58 28Z" fill="var(--mf-ink)"/>
                <polygon points="104,76 236,86 226,120 118,118" fill="var(--mf-surface)"/>
                <path d="M98 72L242 86L232 96L106 84Z" fill="var(--mf-ink)"/>
                <path d="M116 116L228 122" stroke="var(--mf-ink)" stroke-width="3.2" stroke-linecap="round"/>
                <ellipse cx="182" cy="100" rx="28" ry="20" fill="var(--mf-accent)"/>
                <ellipse cx="184" cy="100" rx="14" ry="15" fill="var(--mf-ink)"/>
                <polygon points="164,84 182,92 172,98 158,89" fill="var(--mf-surface)"/>
                <circle cx="196" cy="110" r="3.5" fill="var(--mf-surface)"/>
                <polygon points="456,64 324,82 334,116 442,110" fill="var(--mf-surface)"/>
                <path d="M462 58L318 82L328 92L454 74Z" fill="var(--mf-ink)"/>
                <path d="M444 108L332 118" stroke="var(--mf-ink)" stroke-width="3.2" stroke-linecap="round"/>
                <ellipse cx="378" cy="94" rx="26" ry="19" fill="var(--mf-alt)"/>
                <ellipse cx="376" cy="94" rx="13" ry="14" fill="var(--mf-ink)"/>
                <polygon points="362,79 378,86 368,92 356,84" fill="var(--mf-surface)"/>
                <circle cx="388" cy="104" r="3.2" fill="var(--mf-surface)"/>
                <path d="M254 88L278 118L268 126" fill="none" stroke="var(--mf-ink)" stroke-width="3.5" stroke-linejoin="round"/>
              </g>
              <polygon points="18,16 544,6 520,174 8,192" fill="none" stroke="var(--mf-ink)" stroke-width="5"/>
            </svg>
            <div class="an-stars" data-seq="stars"></div>
          </div>
          <h3 class="an-title" data-theme="title" data-seq="title">突围</h3>
          <div class="an-word" data-seq="word" aria-label="轰隆隆！">
            <span>轰</span><span>隆</span><span>隆</span><span>！</span>
          </div>
        </div>`,
      slots(root) {
        return {
          panel: $('[data-seq="panel"]', root),
          title: $('[data-seq="title"]', root),
          stars: $('[data-seq="stars"]', root),
          word: $$('[data-seq="word"] span', root)
        }
      },
      fx: {stars: {size: 240}}
    },
    {
      id: 'swiss',
      palettes: ['signal-red', 'news', 'primary', 'carbon'],
      usage: '四栏图形沿同一条基线依次出现。粗横线划过后，展名从左侧入场。',
      html: `
        <div class="sw-poster">
          <div class="sw-grid-bg" aria-hidden="true"></div>
          <div class="sw-top">
            <span class="sw-kicker" data-theme="label">N° 04 / 网格刊头</span>
            <span class="sw-place">ZÜRICH · 1957</span>
          </div>
          <div class="sw-cols" data-seq="columns" aria-hidden="true">
            <div class="sw-col sw-c1"><span>01</span><i class="sw-block"></i></div>
            <div class="sw-col sw-c2"><span>02</span><i class="sw-arc"></i></div>
            <div class="sw-col sw-c3"><span>03</span><i class="sw-block"></i></div>
            <div class="sw-col sw-c4"><span>04</span><i class="sw-block"></i></div>
          </div>
          <i class="sw-rule" data-theme="rule" data-seq="rule" aria-hidden="true"></i>
          <div class="sw-bottom">
            <div class="sw-head-wrap" data-seq="title">
              <h3 class="sw-title" data-theme="title">网格构成</h3>
            </div>
            <div class="sw-meta">
              <strong>国际主义版式展</strong>
              <p data-theme="body">设计博物馆 · 二层展厅</p>
            </div>
          </div>
        </div>`,
      slots(root) {
        return {
          columns: $$('[data-seq="columns"] .sw-col', root),
          rule: $('[data-seq="rule"]', root),
          title: $('[data-seq="title"]', root)
        }
      }
    },
    {
      id: 'postmodern',
      palettes: ['sorbet', 'lemon', 'peach', 'pool'],
      usage: '让角标先跳进画面，再把四个字逐个贴上去。每张纸片的倾角都略有不同。',
      html: `
        <div class="po-mat">
          <svg class="po-scraps" viewBox="0 0 560 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect x="26" y="34" width="176" height="118" transform="rotate(-7 114 93)" fill="var(--mf-surface)" stroke="var(--mf-ink)" stroke-width="2.5"/>
            <g transform="rotate(-7 114 93)" stroke="color-mix(in srgb, var(--mf-ink) 18%, transparent)" stroke-width="1">
              <line x1="26" y1="58" x2="202" y2="58"/><line x1="26" y1="82" x2="202" y2="82"/><line x1="26" y1="106" x2="202" y2="106"/><line x1="26" y1="130" x2="202" y2="130"/>
              <line x1="58" y1="34" x2="58" y2="152"/><line x1="90" y1="34" x2="90" y2="152"/><line x1="122" y1="34" x2="122" y2="152"/><line x1="154" y1="34" x2="154" y2="152"/>
            </g>
            <polygon points="348,26 522,48 510,168 332,146" fill="var(--mf-alt)"/>
            <polygon points="354,32 528,54 516,174 338,152" fill="none" stroke="var(--mf-ink)" stroke-width="2.5"/>
            <path d="M58 242L72 224L90 240L106 220L124 238L142 218L162 238L180 220L198 242" fill="none" stroke="var(--mf-accent)" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="448" cy="214" r="34" fill="var(--mf-accent)" opacity=".85"/>
            <circle cx="436" cy="204" r="34" fill="none" stroke="var(--mf-ink)" stroke-width="2.5" stroke-dasharray="6 5"/>
            <rect x="164" y="18" width="66" height="20" transform="rotate(11 197 28)" fill="color-mix(in srgb, var(--mf-surface) 78%, transparent)" stroke="color-mix(in srgb, var(--mf-ink) 35%, transparent)" stroke-width="1"/>
            <rect x="330" y="144" width="54" height="18" transform="rotate(-19 357 153)" fill="color-mix(in srgb, var(--mf-surface) 78%, transparent)" stroke="color-mix(in srgb, var(--mf-ink) 35%, transparent)" stroke-width="1"/>
          </svg>
          <div class="po-shapes" data-seq="shapes"></div>
          <span class="po-label" data-theme="label" data-seq="label">ODD / 04</span>
          <div class="po-title" data-theme="title" data-seq="title" aria-label="错拍派对"></div>
          <div class="po-footer">
            <span class="po-zine">双面单曲 · 限量压片</span>
            <svg class="po-barcode" viewBox="0 0 68 24" aria-hidden="true">
              <g fill="var(--mf-ink)">
                <rect x="0" width="3" height="24"/><rect x="5" width="1.5" height="24"/><rect x="9" width="4" height="24"/>
                <rect x="16" width="2" height="24"/><rect x="20" width="1" height="24"/><rect x="24" width="5" height="24"/>
                <rect x="32" width="2" height="24"/><rect x="37" width="3.5" height="24"/><rect x="43" width="1.5" height="24"/>
                <rect x="48" width="4" height="24"/><rect x="55" width="2" height="24"/><rect x="60" width="3" height="24"/><rect x="65" width="3" height="24"/>
              </g>
            </svg>
          </div>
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
      fx: {shapes: {size: 260}}
    },
    {
      id: 'bauhaus',
      palettes: ['primary', 'snow', 'flax', 'plum'],
      usage: '左侧色块拼合后，右侧标题逐字出现。中间的竖线把图和字分开。',
      html: `
        <div class="bx-poster">
          <div class="bx-axis" aria-hidden="true"></div>
          <div class="bx-matrix" data-seq="matrix">
            <div class="bh-static" aria-hidden="true">
              <span class="bx-s1"></span>
              <span class="bx-s2"></span>
              <span class="bx-s3"></span>
              <span class="bx-s4"></span>
              <span class="bx-s5"></span>
              <span class="bx-s6"></span>
            </div>
          </div>
          <div class="bx-side">
            <div class="bx-year">DESSAU · 1923</div>
            <span class="bx-label" data-theme="label" data-seq="label">习作 04</span>
            <div class="bx-title" data-theme="title" data-seq="title" aria-label="形态习作"></div>
            <i class="bx-rule" data-theme="rule" aria-hidden="true"></i>
            <p class="bx-note" data-theme="body">圆、方、三角共用一条构成轴。</p>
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
      fx: {matrix: {size: 186}}
    },
    {
      id: 'shojo',
      palettes: ['pearl', 'sakura', 'lilac', 'flax'],
      usage: '标题沿窗拱排开。花瓣从两侧飘过，水面下方留给对白。',
      html: `
        <div class="sj-scene">
          <svg class="sj-backdrop" viewBox="0 0 560 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id="sj-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" style="stop-color:color-mix(in srgb, var(--mf-alt) 24%, var(--mf-bg))"/>
                <stop offset="56%" style="stop-color:color-mix(in srgb, var(--mf-accent) 18%, var(--mf-surface))"/>
                <stop offset="57%" style="stop-color:color-mix(in srgb, var(--mf-alt) 30%, var(--mf-bg))"/>
                <stop offset="100%" style="stop-color:color-mix(in srgb, var(--mf-accent) 26%, var(--mf-bg))"/>
              </linearGradient>
              <clipPath id="sj-arch">
                <path d="M56 320V144A224 128 0 0 1 504 144V320Z"/>
              </clipPath>
            </defs>
            <rect width="560" height="320" fill="var(--mf-bg)"/>
            <g clip-path="url(#sj-arch)">
              <rect width="560" height="320" fill="url(#sj-sky)"/>
              <path d="M406 60A34 34 0 1 0 434 112A26 26 0 1 1 406 60Z" fill="var(--mf-surface)" opacity=".95"/>
              <path d="M126 70Q128 82 140 84Q128 86 126 98Q124 86 112 84Q124 82 126 70Z" fill="var(--mf-surface)"/>
              <path d="M174 52Q175 59 182 60Q175 61 174 68Q173 61 166 60Q173 59 174 52Z" fill="var(--mf-accent)" opacity=".75"/>
              <path d="M364 118Q365 123 370 124Q365 125 364 130Q363 125 358 124Q363 123 364 118Z" fill="var(--mf-surface)" opacity=".85"/>
              <path d="M196 184C244 166 322 168 370 184Z" fill="color-mix(in srgb, var(--mf-ink) 18%, transparent)"/>
              <line x1="56" y1="184" x2="504" y2="184" stroke="color-mix(in srgb, var(--mf-surface) 75%, transparent)" stroke-width="1.5"/>
              <g stroke="var(--mf-surface)" stroke-linecap="round" opacity=".78">
                <line x1="366" y1="198" x2="438" y2="198" stroke-width="3"/>
                <line x1="348" y1="214" x2="452" y2="214" stroke-width="2"/>
                <line x1="378" y1="230" x2="424" y2="230" stroke-width="1.6"/>
                <line x1="118" y1="224" x2="186" y2="224" stroke-width="1.5" opacity=".55"/>
                <line x1="142" y1="242" x2="218" y2="242" stroke-width="1.2" opacity=".4"/>
              </g>
              <g fill="var(--mf-accent)" opacity=".72">
                <ellipse cx="118" cy="134" rx="8" ry="4" transform="rotate(-28 118 134)"/>
                <ellipse cx="152" cy="164" rx="6" ry="3.2" transform="rotate(34 152 164)"/>
                <ellipse cx="448" cy="144" rx="7" ry="3.6" transform="rotate(-40 448 144)"/>
              </g>
              <path d="M56 184L56 320M504 184L504 320" stroke="var(--mf-surface)" stroke-width="6"/>
            </g>
            <path d="M56 320V144A224 128 0 0 1 504 144V320" fill="none" stroke="var(--mf-surface)" stroke-width="8"/>
            <path d="M62 320V144A218 122 0 0 1 498 144V320" fill="none" stroke="var(--mf-accent)" stroke-width="1.8" opacity=".8"/>
            <path d="M56 18C94 34 102 88 86 146C74 190 78 258 96 320H0V0H56Z" fill="color-mix(in srgb, var(--mf-surface) 72%, var(--mf-bg))" stroke="color-mix(in srgb, var(--mf-accent) 28%, transparent)" stroke-width="1.2"/>
            <path d="M504 18C466 34 458 88 474 146C486 190 482 258 464 320H560V0H504Z" fill="color-mix(in srgb, var(--mf-surface) 72%, var(--mf-bg))" stroke="color-mix(in srgb, var(--mf-accent) 28%, transparent)" stroke-width="1.2"/>
          </svg>
          <div class="sj-water" data-seq="water"></div>
          <div class="sj-copy">
            <span class="sj-chap" data-theme="label">第 04 话</span>
            <h3 class="sj-title" data-theme="title" data-seq="title" aria-label="雨停时的月光"></h3>
            <p class="sj-note" data-theme="body" data-seq="note">「别回头，风把花吹过桥了。」</p>
          </div>
        </div>`,
      init(root) {
        splitSpans($('[data-seq="title"]', root), '雨停时的月光')
      },
      slots(root) {
        return {
          water: $('[data-seq="water"]', root),
          title: $$('[data-seq="title"] span', root),
          note: $('[data-seq="note"]', root)
        }
      },
      fx: {water: {size: 320}}
    },
    {
      id: 'mecha',
      palettes: ['reactor', 'arcade', 'ion', 'carbon'],
      usage: '舱门打开，准星锁定面罩。底部的充能条和机体编号分两步点亮。',
      html: `
        <div class="mh-hangar">
          <div class="mh-hazard mh-hazard-top" aria-hidden="true"></div>
          <div class="mh-backdrop-num" aria-hidden="true">07</div>
          <div class="mh-head">
            <div class="mh-head-left">
              <span class="mh-unit" data-theme="label">UNIT-07 / 整备坞</span>
              <h3 class="mh-title" data-theme="title">机甲出击</h3>
            </div>
            <span class="mh-state">ARMOR · SEALED</span>
          </div>
          <div class="mh-bay" data-seq="screen">
            <svg class="mh-svg" viewBox="0 0 540 164" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
              <g fill="color-mix(in srgb, var(--mf-ink) 10%, transparent)" stroke="color-mix(in srgb, var(--mf-ink) 28%, transparent)" stroke-width="1.2">
                <path d="M16 10L68 10L84 154L16 154Z"/>
                <path d="M524 10L472 10L456 154L524 154Z"/>
                <line x1="94" y1="0" x2="128" y2="164"/>
                <line x1="446" y1="0" x2="412" y2="164"/>
                <rect x="30" y="34" width="12" height="92" fill="color-mix(in srgb, var(--mf-ink) 18%, transparent)"/>
                <rect x="498" y="34" width="12" height="92" fill="color-mix(in srgb, var(--mf-ink) 18%, transparent)"/>
              </g>
              <g>
                <polygon points="104,158 128,88 184,74 202,158" fill="color-mix(in srgb, var(--mf-surface) 88%, var(--mf-bg))" stroke="var(--mf-ink)" stroke-width="2"/>
                <polygon points="436,158 412,88 356,74 338,158" fill="color-mix(in srgb, var(--mf-surface) 88%, var(--mf-bg))" stroke="var(--mf-ink)" stroke-width="2"/>
                <polygon points="122,94 176,82 166,110 114,122" fill="var(--mf-accent)"/>
                <polygon points="418,94 364,82 374,110 426,122" fill="var(--mf-accent)"/>
                <line x1="126" y1="128" x2="190" y2="116" stroke="var(--mf-ink)" stroke-width="1.4" opacity=".6"/>
                <line x1="414" y1="128" x2="350" y2="116" stroke="var(--mf-ink)" stroke-width="1.4" opacity=".6"/>
                <polygon points="204,158 214,68 270,44 326,68 336,158" fill="var(--mf-surface)" stroke="var(--mf-ink)" stroke-width="2.2"/>
                <polygon points="214,68 232,158 204,158" fill="color-mix(in srgb, var(--mf-ink) 16%, transparent)"/>
                <polygon points="326,68 308,158 336,158" fill="color-mix(in srgb, var(--mf-ink) 16%, transparent)"/>
                <polygon points="270,66 226,42 154,18 232,58" fill="var(--mf-alt)" stroke="var(--mf-ink)" stroke-width="1.4"/>
                <polygon points="270,66 314,42 386,18 308,58" fill="var(--mf-alt)" stroke="var(--mf-ink)" stroke-width="1.4"/>
                <polygon points="256,40 284,40 278,86 262,86" fill="var(--mf-accent)" stroke="var(--mf-ink)" stroke-width="1.4"/>
                <polygon points="264,52 276,52 274,74 266,74" fill="var(--mf-alt)"/>
                <polygon points="222,92 260,103 280,103 318,92 310,111 278,118 262,118 230,111" fill="var(--mf-ink)"/>
                <polygon points="228,97 259,105 256,111 232,107" fill="var(--mf-accent)"/>
                <polygon points="312,97 281,105 284,111 308,107" fill="var(--mf-accent)"/>
                <polygon points="242,118 298,118 286,148 254,148" fill="var(--mf-bg)" stroke="var(--mf-ink)" stroke-width="1.8"/>
                <line x1="254" y1="128" x2="286" y2="128" stroke="var(--mf-accent)" stroke-width="2"/>
                <line x1="258" y1="137" x2="282" y2="137" stroke="var(--mf-ink)" stroke-width="1.8"/>
                <line x1="88" y1="126" x2="108" y2="126" stroke="var(--mf-alt)" stroke-width="4"/>
                <line x1="432" y1="126" x2="452" y2="126" stroke="var(--mf-alt)" stroke-width="4"/>
                <circle cx="118" cy="146" r="3" fill="var(--mf-ink)"/>
                <circle cx="422" cy="146" r="3" fill="var(--mf-ink)"/>
              </g>
            </svg>
            <div class="mh-lock" data-seq="lock"></div>
          </div>
          <div class="mh-bottom">
            <div class="mh-charge">
              <span class="mh-charge-label">REACTOR CHARGE</span>
              <div class="mh-rail"><i class="mh-gauge" data-seq="gauge"></i></div>
            </div>
            <div class="mh-serial">
              <span class="mh-serial-tag">SERIAL</span>
              <div class="mh-digits" data-seq="digits" aria-label="037219"></div>
            </div>
          </div>
          <div class="mh-hazard mh-hazard-bot" aria-hidden="true"></div>
        </div>`,
      init(root) {
        splitSpans($('[data-seq="digits"]', root), '037219')
      },
      slots(root) {
        return {
          screen: $('[data-seq="screen"]', root),
          gauge: $('[data-seq="gauge"]', root),
          lock: $('[data-seq="lock"]', root),
          digits: $$('[data-seq="digits"] span', root)
        }
      },
      fx: {lock: {size: 162}}
    },
    {
      id: 'after-school',
      palettes: ['sunset', 'sky', 'tea', 'snow'],
      usage: '车窗外从黄昏转入夜色。窗框和纸车票留在原位，歌名写在窗沿下。',
      html: `
        <div class="as-car">
          <div class="as-shots" aria-hidden="true">
            <div class="as-shot as-shot-a" data-seq="out">
              <svg viewBox="0 0 560 280" preserveAspectRatio="xMidYMid slice">
                <defs>
                  <linearGradient id="as-sky-a" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" style="stop-color:color-mix(in srgb, var(--mf-alt) 58%, var(--mf-surface))"/>
                    <stop offset="56%" style="stop-color:color-mix(in srgb, var(--mf-accent) 44%, var(--mf-bg))"/>
                    <stop offset="100%" style="stop-color:color-mix(in srgb, var(--mf-accent) 82%, var(--mf-ink))"/>
                  </linearGradient>
                </defs>
                <rect width="560" height="280" fill="url(#as-sky-a)"/>
                <circle cx="404" cy="116" r="46" fill="var(--mf-surface)" opacity=".92"/>
                <path d="M0 148Q92 108 176 138Q240 120 318 144Q418 112 560 146V280H0Z" fill="color-mix(in srgb, var(--mf-surface) 38%, transparent)"/>
                <path d="M0 206H52V178H96V206H148V166H188V206H268V184H306V206H396V172H448V206H560V280H0Z" fill="color-mix(in srgb, var(--mf-ink) 74%, var(--mf-alt))"/>
                <path d="M-10 86Q276 142 570 72M-10 104Q276 156 570 90" fill="none" stroke="var(--mf-ink)" stroke-width="1.8" opacity=".7"/>
              </svg>
            </div>
            <div class="as-shot as-shot-b" data-seq="in">
              <svg viewBox="0 0 560 280" preserveAspectRatio="xMidYMid slice">
                <defs>
                  <linearGradient id="as-sky-b" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" style="stop-color:color-mix(in srgb, var(--mf-ink) 56%, var(--mf-alt))"/>
                    <stop offset="48%" style="stop-color:color-mix(in srgb, var(--mf-alt) 52%, var(--mf-bg))"/>
                    <stop offset="82%" style="stop-color:color-mix(in srgb, var(--mf-accent) 68%, var(--mf-bg))"/>
                    <stop offset="100%" style="stop-color:color-mix(in srgb, var(--mf-ink) 80%, var(--mf-accent))"/>
                  </linearGradient>
                </defs>
                <rect width="560" height="280" fill="url(#as-sky-b)"/>
                <path d="M0 102Q84 72 184 96Q268 78 356 106Q446 84 560 112V162H0Z" fill="color-mix(in srgb, var(--mf-surface) 30%, transparent)"/>
                <path d="M356 42A20 20 0 1 0 374 74A15 15 0 1 1 356 42Z" fill="var(--mf-surface)" opacity=".95"/>
                <circle cx="430" cy="54" r="1.8" fill="var(--mf-surface)"/>
                <circle cx="386" cy="78" r="1.2" fill="var(--mf-surface)"/>
                <circle cx="152" cy="48" r="1.5" fill="var(--mf-surface)"/>
                <path d="M0 186Q108 156 232 178Q368 150 560 184V280H0Z" fill="color-mix(in srgb, var(--mf-ink) 52%, var(--mf-alt))"/>
                <path d="M0 210H72V178H126V210H168V192H214V210H328V172H362V210H454V186H514V210H560V280H0Z" fill="var(--mf-ink)"/>
                <g fill="var(--mf-surface)" opacity=".8">
                  <rect x="88" y="188" width="8" height="10"/><rect x="104" y="188" width="8" height="10"/>
                  <rect x="338" y="182" width="6" height="9"/><rect x="348" y="182" width="6" height="9"/>
                  <rect x="468" y="194" width="9" height="7"/><rect x="484" y="194" width="9" height="7"/>
                </g>
                <line x1="256" y1="0" x2="256" y2="210" stroke="var(--mf-ink)" stroke-width="5"/>
                <line x1="234" y1="68" x2="278" y2="68" stroke="var(--mf-ink)" stroke-width="4"/>
                <path d="M-10 56Q256 128 570 42M-10 74Q256 144 570 60" fill="none" stroke="var(--mf-ink)" stroke-width="1.8" opacity=".82"/>
                <circle cx="418" cy="148" r="7" fill="var(--mf-surface)"/>
                <circle cx="418" cy="148" r="18" fill="var(--mf-surface)" opacity=".22"/>
                <line x1="418" y1="155" x2="418" y2="210" stroke="var(--mf-ink)" stroke-width="3.2"/>
              </svg>
            </div>
          </div>
          <div class="as-frame" aria-hidden="true">
            <div class="as-mullion"></div>
            <div class="as-strap as-strap-l"><i></i></div>
            <div class="as-strap as-strap-r"><i></i></div>
          </div>
          <div class="as-sill">
            <div class="as-caption">
              <span class="as-track" data-theme="label">第 12 话</span>
              <h3 class="as-title" data-theme="title" data-seq="headline">末班电车</h3>
            </div>
            <div class="as-ticket" data-theme="panel">
              <span class="as-route">南口 → 港湾</span>
              <strong class="as-time">18:42</strong>
            </div>
          </div>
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
      usage: '光芒散开时，徽印旋入星盘中心。把铭文放在刻度环外，避免笔画和刻线重叠。',
      html: `
        <div class="grn-page">
          <div class="grn-frame" aria-hidden="true">
            <span class="grn-folio" data-theme="label">FOLIO VII</span>
            <span class="grn-chap">星象第七章</span>
          </div>
          <h3 class="grn-title" data-theme="title">星轨魔法阵</h3>
          <div class="grn-circle-box">
            <div class="grn-rays" data-seq="rays"></div>
            <svg class="grn-astrolabe" viewBox="0 0 240 240" aria-hidden="true">
              <circle cx="120" cy="120" r="106" fill="none" stroke="var(--mf-accent)" stroke-width="1.4" opacity=".7"/>
              <circle cx="120" cy="120" r="95" fill="none" stroke="var(--mf-alt)" stroke-width="1" stroke-dasharray="3 5" opacity=".75"/>
              <circle cx="120" cy="120" r="76" fill="none" stroke="var(--mf-accent)" stroke-width="1.8"/>
              <polygon points="120,44 196,120 120,196 44,120" fill="none" stroke="var(--mf-alt)" stroke-width="1.3" opacity=".82"/>
              <polygon points="66,66 174,66 174,174 66,174" fill="none" stroke="var(--mf-accent)" stroke-width="1.1" opacity=".62"/>
              <g stroke="var(--mf-accent)" stroke-width="1.2" opacity=".72">
                <line x1="120" y1="14" x2="120" y2="26"/><line x1="120" y1="214" x2="120" y2="226"/>
                <line x1="14" y1="120" x2="26" y2="120"/><line x1="214" y1="120" x2="226" y2="120"/>
                <line x1="45" y1="45" x2="54" y2="54"/><line x1="195" y1="45" x2="186" y2="54"/>
                <line x1="45" y1="195" x2="54" y2="186"/><line x1="195" y1="195" x2="186" y2="186"/>
                <line x1="173" y1="28" x2="167" y2="39"/><line x1="67" y1="28" x2="73" y2="39"/>
                <line x1="173" y1="212" x2="167" y2="201"/><line x1="67" y1="212" x2="73" y2="201"/>
                <line x1="28" y1="67" x2="39" y2="73"/><line x1="212" y1="67" x2="201" y2="73"/>
                <line x1="28" y1="173" x2="39" y2="167"/><line x1="212" y1="173" x2="201" y2="167"/>
              </g>
              <g fill="var(--mf-alt)">
                <circle cx="120" cy="25" r="3"/><circle cx="215" cy="120" r="3"/>
                <circle cx="120" cy="215" r="3"/><circle cx="25" cy="120" r="3"/>
              </g>
              <path d="M120 34Q124 44 134 44Q124 48 120 56Q116 48 106 44Q116 44 120 34Z" fill="var(--mf-ink)" opacity=".85"/>
              <path d="M120 184Q124 192 132 194Q124 196 120 206Q116 196 108 194Q116 192 120 184Z" fill="var(--mf-ink)" opacity=".85"/>
            </svg>
            <div class="grn-seal" data-seq="seal">
              <span>星</span>
            </div>
          </div>
          <div class="grn-ribbon">
            <div class="grn-name" data-seq="name" aria-label="星轨解印"></div>
          </div>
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
      fx: {rays: {size: 270}}
    },
    {
      id: 'shadow-play',
      palettes: ['binary', 'film', 'snow', 'carbon'],
      usage: '反色画幅收起，谢幕字幕逐字消失，最后只留下黑白剪影。',
      html: `
        <div class="sp-theater">
          <svg class="sp-stage-art" viewBox="0 0 560 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <rect width="560" height="320" fill="var(--mf-bg)"/>
            <circle cx="386" cy="96" r="64" fill="var(--mf-ink)"/>
            <circle cx="408" cy="84" r="56" fill="var(--mf-bg)"/>
            <circle cx="386" cy="96" r="72" fill="none" stroke="var(--mf-ink)" stroke-width="2" stroke-dasharray="14 8"/>
            <path d="M180 128Q198 112 220 120Q240 100 264 114Q238 122 228 134Q210 132 194 148Q202 128 180 128Z" fill="var(--mf-ink)"/>
            <path d="M0 246Q120 198 258 228Q398 192 560 236V320H0Z" fill="var(--mf-ink)"/>
            <path d="M254 226L262 170L248 164L266 156L268 140C268 126 286 126 286 140L288 156L308 164L292 172L298 228Z" fill="var(--mf-ink)"/>
            <path d="M266 158L326 112" stroke="var(--mf-ink)" stroke-width="2.6"/>
            <circle cx="326" cy="126" r="7" fill="var(--mf-bg)" stroke="var(--mf-ink)" stroke-width="2.4"/>
            <path d="M0 0H560V320H506V138C506 54 416 14 280 14C144 14 54 54 54 138V320H0Z" fill="var(--mf-ink)"/>
            <rect x="66" y="256" width="428" height="44" fill="var(--mf-ink)"/>
          </svg>
          <div class="sp-base-bar">
            <span class="sp-act" data-theme="label">ACT IV · 终场</span>
            <h3 class="sp-title" data-theme="title">影绘谢幕</h3>
          </div>
          <div class="sp-reel" data-seq="photo" aria-hidden="true">
            <svg viewBox="0 0 560 320" preserveAspectRatio="xMidYMid slice">
              <rect width="560" height="320" fill="var(--mf-ink)"/>
              <circle cx="280" cy="150" r="88" fill="var(--mf-bg)"/>
              <path d="M260 218L268 162L252 152L272 146L274 130C274 118 292 118 292 130L294 146L314 154L296 164L304 218Z" fill="var(--mf-ink)"/>
              <rect x="18" y="18" width="524" height="284" fill="none" stroke="var(--mf-bg)" stroke-width="2" opacity=".5"/>
            </svg>
          </div>
          <div class="sp-credit" data-seq="credit" aria-label="剧终致谢"></div>
        </div>`,
      init(root) {
        splitSpans($('[data-seq="credit"]', root), '剧终致谢')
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
      usage: '建筑沿对角线落到台基上，右侧图例从屋脊到台基依次展开。',
      html: `
        <div class="ix-stage">
          <div class="ix-title-block">
            <h3 class="ix-title" data-theme="title">轴测积木</h3>
            <span class="ix-sub">微型院落 · 30° 投影</span>
          </div>
          <div class="ix-device" data-seq="device">
            <svg viewBox="0 0 320 230" aria-hidden="true">
              <polygon points="160,214 282,150 160,96 38,150" fill="color-mix(in srgb, var(--mf-ink) 16%, transparent)"/>
              <polygon points="46,136 160,76 274,136 160,196" fill="var(--mf-surface)" stroke="var(--mf-ink)" stroke-width="2" stroke-linejoin="round"/>
              <polygon points="46,136 160,196 160,212 46,152" fill="var(--mf-accent)" stroke="var(--mf-ink)" stroke-width="2" stroke-linejoin="round"/>
              <polygon points="274,136 160,196 160,212 274,152" fill="var(--mf-alt)" stroke="var(--mf-ink)" stroke-width="2" stroke-linejoin="round"/>
              <g>
                <polygon points="94,108 156,76 218,108 156,140" fill="var(--mf-surface)" stroke="var(--mf-ink)" stroke-width="1.8" stroke-linejoin="round"/>
                <polygon points="94,108 156,140 156,162 94,130" fill="color-mix(in srgb, var(--mf-accent) 78%, var(--mf-surface))" stroke="var(--mf-ink)" stroke-width="1.8" stroke-linejoin="round"/>
                <polygon points="218,108 156,140 156,162 218,130" fill="var(--mf-alt)" stroke="var(--mf-ink)" stroke-width="1.8" stroke-linejoin="round"/>
              </g>
              <g>
                <polygon points="118,62 156,42 194,62 156,82" fill="var(--mf-alt)" stroke="var(--mf-ink)" stroke-width="1.8" stroke-linejoin="round"/>
                <polygon points="118,62 156,82 156,118 118,98" fill="var(--mf-surface)" stroke="var(--mf-ink)" stroke-width="1.8" stroke-linejoin="round"/>
                <polygon points="194,62 156,82 156,118 194,98" fill="var(--mf-accent)" stroke="var(--mf-ink)" stroke-width="1.8" stroke-linejoin="round"/>
                <polygon points="156,22 194,62 156,82" fill="var(--mf-ink)" stroke="var(--mf-ink)" stroke-width="1.6" stroke-linejoin="round"/>
                <polygon points="156,22 118,62 156,82" fill="var(--mf-accent)" stroke="var(--mf-ink)" stroke-width="1.6" stroke-linejoin="round"/>
              </g>
              <g>
                <polygon points="198,136 226,122 254,136 226,150" fill="color-mix(in srgb, var(--mf-accent) 32%, var(--mf-surface))" stroke="var(--mf-ink)" stroke-width="1.5"/>
                <polygon points="74,134 94,124 114,134 94,144" fill="var(--mf-alt)" stroke="var(--mf-ink)" stroke-width="1.4"/>
                <polygon points="82,118 94,100 106,118" fill="var(--mf-accent)" stroke="var(--mf-ink)" stroke-width="1.6" stroke-linejoin="round"/>
                <line x1="94" y1="118" x2="94" y2="132" stroke="var(--mf-ink)" stroke-width="2.4"/>
              </g>
            </svg>
          </div>
          <div class="ix-side">
            <div class="ix-cards" aria-hidden="true">
              <div class="ix-fold" data-seq="cards"><i></i><span>顶层屋脊</span></div>
              <div class="ix-fold" data-seq="cards"><i></i><span>双面立柱</span></div>
              <div class="ix-fold" data-seq="cards"><i></i><span>斜角台基</span></div>
            </div>
            <span class="ix-label" data-theme="label" data-seq="label">ISO · 30°</span>
          </div>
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
      usage: '借斜光显出盘心的花纹。等瓷盘转正，再显示下方的馆藏标签。',
      html: `
        <div class="pc-stage">
          <div class="pc-shadow-bar" aria-hidden="true"></div>
          <div class="pc-item-wrap" data-seq="item">
            <svg class="pc-plate" viewBox="0 0 220 220" aria-hidden="true">
              <defs>
                <radialGradient id="pc-glaze" cx="34%" cy="28%" r="72%">
                  <stop offset="0%" style="stop-color:#ffffff;stop-opacity:.96"/>
                  <stop offset="56%" style="stop-color:var(--mf-surface)"/>
                  <stop offset="100%" style="stop-color:color-mix(in srgb, var(--mf-ink) 16%, var(--mf-surface))"/>
                </radialGradient>
                <radialGradient id="pc-well" cx="62%" cy="66%" r="64%">
                  <stop offset="0%" style="stop-color:color-mix(in srgb, var(--mf-accent) 9%, var(--mf-surface))"/>
                  <stop offset="100%" style="stop-color:color-mix(in srgb, var(--mf-ink) 12%, var(--mf-bg))"/>
                </radialGradient>
                <filter id="pc-drop" x="-30%" y="-30%" width="160%" height="160%">
                  <feDropShadow dx="8" dy="14" stdDeviation="9" flood-color="#1a120a" flood-opacity=".2"/>
                </filter>
              </defs>
              <circle cx="110" cy="110" r="96" fill="url(#pc-glaze)" filter="url(#pc-drop)"/>
              <circle cx="110" cy="110" r="88" fill="none" stroke="var(--mf-accent)" stroke-width="1.8" opacity=".68"/>
              <circle cx="110" cy="110" r="83" fill="none" stroke="color-mix(in srgb, var(--mf-ink) 16%, transparent)" stroke-width="1" stroke-dasharray="2 4"/>
              <circle cx="110" cy="110" r="68" fill="url(#pc-well)"/>
              <circle cx="110" cy="110" r="67" fill="none" stroke="color-mix(in srgb, var(--mf-surface) 85%, transparent)" stroke-width="2"/>
              <g fill="none" stroke="var(--mf-accent)" stroke-width="1.6" stroke-linecap="round" opacity=".88">
                <path d="M110 56C122 72 122 92 110 104C98 92 98 72 110 56Z" fill="color-mix(in srgb, var(--mf-accent) 16%, transparent)"/>
                <path d="M164 110C148 122 128 122 116 110C128 98 148 98 164 110Z" fill="color-mix(in srgb, var(--mf-accent) 16%, transparent)"/>
                <path d="M110 164C98 148 98 128 110 116C122 128 122 148 110 164Z" fill="color-mix(in srgb, var(--mf-accent) 16%, transparent)"/>
                <path d="M56 110C72 98 92 98 104 110C92 122 72 122 56 110Z" fill="color-mix(in srgb, var(--mf-accent) 16%, transparent)"/>
                <path d="M148 72C146 92 134 102 118 102C122 86 132 76 148 72Z"/>
                <path d="M148 148C128 146 118 134 118 118C134 122 144 132 148 148Z"/>
                <path d="M72 148C74 128 86 118 102 118C98 134 88 144 72 148Z"/>
                <path d="M72 72C92 74 102 86 102 102C86 98 76 88 72 72Z"/>
              </g>
              <circle cx="110" cy="110" r="14" fill="var(--mf-surface)" stroke="var(--mf-accent)" stroke-width="1.6"/>
              <text x="110" y="115" text-anchor="middle" fill="var(--mf-accent)" font-size="14" font-family="Georgia, 'Songti SC', serif" font-weight="700">窑</text>
              <path d="M48 64A76 76 0 0 1 116 34" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".62"/>
            </svg>
            <div class="pc-glint" data-seq="glint" aria-hidden="true"></div>
          </div>
          <div class="pc-caption">
            <span class="pc-cat">NO. 04 · 瓷器馆</span>
            <h3 class="pc-title" data-theme="title">白釉浮雕</h3>
            <i class="pc-rule" data-theme="rule" aria-hidden="true"></i>
            <div class="pc-label" data-theme="label" data-seq="label" aria-label="素青花盘"></div>
          </div>
        </div>`,
      init(root) {
        splitSpans($('[data-seq="label"]', root), '素青花盘')
      },
      slots(root) {
        return {
          item: $('[data-seq="item"]', root),
          glint: $('[data-seq="glint"]', root),
          label: $$('[data-seq="label"] span', root)
        }
      },
      fx: {glint: {size: 260}}
    },
    {
      id: 'facets',
      palettes: ['laser', 'arcade', 'lilac', 'carbon'],
      usage: '光束从左侧射入棱镜，分成几道色光。两行标题在光束下方合拢。',
      html: `
        <div class="fxp-stage">
          <div class="fxp-shots" aria-hidden="true">
            <div class="fxp-shot fxp-shot-a" data-seq="shots">
              <svg viewBox="0 0 560 320" preserveAspectRatio="xMidYMid slice">
                <rect width="560" height="320" fill="var(--mf-bg)"/>
                <polygon points="0,46 560,210 560,256 0,94" fill="var(--mf-accent)" opacity=".45"/>
                <polygon points="360,28 456,162 292,196" fill="var(--mf-surface)" stroke="var(--mf-ink)" stroke-width="1.4" opacity=".9"/>
              </svg>
            </div>
            <div class="fxp-shot fxp-shot-b" data-seq="shots">
              <svg viewBox="0 0 560 320" preserveAspectRatio="xMidYMid slice">
                <defs>
                  <linearGradient id="fxp-beam-1" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" style="stop-color:var(--mf-accent);stop-opacity:.75"/>
                    <stop offset="100%" style="stop-color:var(--mf-accent);stop-opacity:0"/>
                  </linearGradient>
                  <linearGradient id="fxp-beam-2" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" style="stop-color:var(--mf-alt);stop-opacity:.7"/>
                    <stop offset="100%" style="stop-color:var(--mf-alt);stop-opacity:0"/>
                  </linearGradient>
                </defs>
                <rect width="560" height="320" fill="var(--mf-bg)"/>
                <polygon points="0,124 304,132 308,148 0,148" fill="var(--mf-ink)" opacity=".78"/>
                <polygon points="354,108 560,24 560,82 366,132" fill="url(#fxp-beam-1)"/>
                <polygon points="366,132 560,94 560,152 362,158" fill="url(#fxp-beam-2)"/>
                <polygon points="362,158 560,168 560,236 334,186" fill="color-mix(in srgb, var(--mf-ink) 28%, transparent)"/>
                <g transform="translate(36 0)">
                  <polygon points="316,28 258,136 314,154" fill="color-mix(in srgb, var(--mf-accent) 76%, var(--mf-surface))"/>
                  <polygon points="316,28 314,154 374,126" fill="var(--mf-surface)"/>
                  <polygon points="316,28 374,126 396,98" fill="color-mix(in srgb, var(--mf-alt) 68%, var(--mf-surface))"/>
                  <polygon points="258,136 314,154 316,262" fill="color-mix(in srgb, var(--mf-ink) 28%, var(--mf-accent))"/>
                  <polygon points="314,154 374,126 316,262" fill="color-mix(in srgb, var(--mf-alt) 56%, var(--mf-bg))"/>
                  <polygon points="374,126 396,98 316,262" fill="var(--mf-accent)" opacity=".75"/>
                  <g fill="none" stroke="var(--mf-ink)" stroke-width="1.2" opacity=".48">
                    <polygon points="316,28 258,136 316,262 396,98"/>
                    <line x1="316" y1="28" x2="314" y2="154"/>
                    <line x1="258" y1="136" x2="374" y2="126"/>
                    <line x1="314" y1="154" x2="316" y2="262"/>
                  </g>
                </g>
              </svg>
            </div>
          </div>
          <div class="fxp-copy">
            <span class="fxp-tag" data-theme="label">589 NM · 棱镜</span>
            <h3 class="fxp-title" data-theme="title" data-seq="title" aria-label="折面棱镜">
              <span>折面</span><span>棱镜</span>
            </h3>
            <i class="fxp-rule" data-theme="rule" data-seq="rule" aria-hidden="true"></i>
            <span class="fxp-spec">分光角 42° · 三角切面</span>
          </div>
        </div>`,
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
      usage: '让水波从透镜背后经过。把高光留在玻璃边缘，避开下方的文字。',
      html: `
        <div class="lqg-stage">
          <div class="lqg-shots" aria-hidden="true">
            <div class="lqg-shot lqg-shot-a" data-seq="shots">
              <svg viewBox="0 0 560 320" preserveAspectRatio="xMidYMid slice">
                <rect width="560" height="320" fill="var(--mf-bg)"/>
                <circle cx="140" cy="94" r="110" fill="var(--mf-alt)" opacity=".65"/>
                <circle cx="430" cy="214" r="134" fill="var(--mf-accent)" opacity=".75"/>
              </svg>
            </div>
            <div class="lqg-shot lqg-shot-b" data-seq="shots">
              <svg viewBox="0 0 560 320" preserveAspectRatio="xMidYMid slice">
                <defs>
                  <radialGradient id="lqg-orb1" cx="32%" cy="28%" r="72%">
                    <stop offset="0%" style="stop-color:#ffffff;stop-opacity:.88"/>
                    <stop offset="35%" style="stop-color:var(--mf-alt)"/>
                    <stop offset="100%" style="stop-color:var(--mf-bg)"/>
                  </radialGradient>
                  <radialGradient id="lqg-orb2" cx="28%" cy="28%" r="72%">
                    <stop offset="0%" style="stop-color:#ffffff;stop-opacity:.76"/>
                    <stop offset="40%" style="stop-color:var(--mf-accent)"/>
                    <stop offset="100%" style="stop-color:var(--mf-bg)"/>
                  </radialGradient>
                </defs>
                <rect width="560" height="320" fill="var(--mf-bg)"/>
                <circle cx="452" cy="74" r="108" fill="url(#lqg-orb1)" opacity=".88"/>
                <circle cx="96" cy="222" r="122" fill="url(#lqg-orb2)" opacity=".86"/>
                <path d="M-20 128C110 42 250 236 392 126C472 64 520 92 590 48L590 132C510 176 446 164 368 214C224 306 102 122 -20 198Z" fill="color-mix(in srgb, var(--mf-accent) 42%, transparent)"/>
                <path d="M40 24Q210 144 520 18" fill="none" stroke="rgba(255,255,255,.38)" stroke-width="2"/>
                <path d="M-10 264Q220 156 570 282" fill="none" stroke="rgba(255,255,255,.26)" stroke-width="1.6"/>
                <text x="384" y="198" text-anchor="middle" fill="var(--mf-ink)" opacity=".28" font-size="146" font-weight="800" font-family="Helvetica Neue, Arial, sans-serif">04</text>
              </svg>
            </div>
          </div>
          <div class="lqg-lens" aria-hidden="true">
            <span class="lqg-lens-num">1.52</span>
          </div>
          <div class="lqg-dock" data-theme="panel">
            <span class="lqg-badge" data-theme="label">OPTICAL · 折射</span>
            <h3 class="lqg-title" data-theme="title" data-seq="headline">液态玻璃</h3>
            <p class="lqg-desc" data-theme="body">弧光停在边缘，文字依旧清晰。</p>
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
  const styleJump = $('#styleJump')
  styleJump.addEventListener('change', () => {
    const card = document.getElementById(styleJump.value)
    if (!card) return
    card.focus({preventScroll: true})
    card.scrollIntoView({behavior: 'instant', block: 'start'})
    styleJump.value = ''
  })

  function swatch(button, id) {
    const {bg, accent, alt} = palettes.find(item => item.id === id).colors
    button.style.setProperty('--sample', `linear-gradient(110deg, ${bg} 34%, ${accent} 34% 66%, ${alt} 66%)`)
  }

  const styleDemoMap = new Map(styleDemos.map(demo => [demo.id, demo]))

  for (const [styleIndex, style] of styles.entries()) {
    const demo = styleDemoMap.get(style.id) || globalThis.makeThemePlate(style, styleIndex)
    const card = make('article', 'style-card')
    card.dataset.style = demo.id
    const number = String(styleIndex + 1).padStart(2, '0')
    card.id = `sample-${demo.id}`
    card.tabIndex = -1
    styleJump.add(new Option(`${number}  ${style.name}`, card.id))
    card.innerHTML = `
      <div class="style-stage" data-style="${demo.id}"></div>
      <div class="style-meta">
        <div class="style-head">
          <h3><small>${number}</small>${style.name}</h3>
          <code class="style-code"></code>
        </div>
        <p class="style-usage">${demo.usage}</p>
        <div class="style-controls">
          <div class="palette-chips" role="group" aria-label="切换色板"></div>
          <a class="try-kit" href="#kit">用于控件 ↗</a>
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
      swatch(chip, paletteId)
      chip.addEventListener('click', () => {
        if (current?.palette === paletteId) return
        applyPalette(paletteId)
        runSequence()
      })
      chips.append(chip)
    }

    applyPalette(demo.palettes[0])
    $('.try-kit', card).addEventListener('click', () => {
      kitStyleId = demo.id
      kitPaletteId = current.palette
      applyKit()
    })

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

  function setupPicker(group, items, key) {
    const box = group.parentElement
    const label = $('.kit-label', box).textContent
    const row = make('div', 'picker-row')
    const trigger = make('button', 'picker-current')
    trigger.type = 'button'
    trigger.setAttribute('aria-controls', group.id)
    trigger.setAttribute('aria-expanded', 'false')
    group.classList.add('picker-tray')
    group.hidden = true
    group.before(row)
    row.append(trigger)
    const choices = [...group.children]
    const active = () => choices.findIndex(item => item.getAttribute('aria-pressed') === 'true')
    for (const [i, button] of choices.entries()) {
      if (key === 'palette') swatch(button, items[i].id)
      else button.dataset.number = String(i + 1).padStart(2, '0')
    }
    function updateLabel() {
      trigger.setAttribute('aria-label', `${label}：${trigger.textContent}，${group.hidden ? '展开' : '收起'}选择`)
    }
    function centerChoice() {
      const choice = choices[active()]
      group.scrollTop = choice.offsetTop - (group.clientHeight - choice.offsetHeight) / 2
      return choice
    }
    function expand(show) {
      trigger.setAttribute('aria-expanded', String(show))
      group.hidden = !show
      updateLabel()
      if (show) {
        centerChoice().focus({preventScroll: true})
        group.scrollIntoView({block: 'nearest', behavior: 'instant'})
      } else {
        trigger.focus({preventScroll: true})
        trigger.scrollIntoView({block: 'nearest', behavior: 'instant'})
      }
    }
    trigger.addEventListener('click', () => expand(group.hidden))
    group.addEventListener('click', event => {
      if (!group.hidden && event.target.closest('button')) expand(false)
    })
    box.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !group.hidden) expand(false)
    })
    for (const direction of [-1, 1]) {
      const step = make('button', 'picker-step', direction < 0 ? '‹' : '›')
      step.type = 'button'
      step.setAttribute('aria-label', `${direction < 0 ? '上一' : '下一'}个${label}`)
      step.addEventListener('click', () => {
        if (!group.hidden) expand(false)
        choices[(active() + direction + choices.length) % choices.length].click()
      })
      row.append(step)
    }
    return () => {
      const i = active()
      const item = items[i]
      trigger.textContent = item.name
      updateLabel()
      if (!group.hidden) centerChoice()
      if (key === 'palette') swatch(trigger, item.id)
      else trigger.dataset.number = String(i + 1).padStart(2, '0')
    }
  }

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
    syncKitStyle()
    syncKitPalette()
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

  const syncKitStyle = setupPicker(kitStyleChips, styles, 'style')
  const syncKitPalette = setupPicker(kitPaletteChips, palettes, 'palette')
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
    syncStageStyle()
    syncStagePalette()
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

  const syncStageStyle = setupPicker(stageStyleChips, styles, 'style')
  const syncStagePalette = setupPicker(stagePaletteChips, palettes, 'palette')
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
      desc: '文字从左向右显现，整行轻抬后落在基线上。',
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
      desc: '窗口从底边向上展开，画面由斜转正。',
      usage: '监看画面单次触发，旁边留状态文字。',
      build(stage) {
        const t = make('div', 'demo-scan', '<span>MONITOR / 04</span><strong>LOCKING</strong>')
        stage.append(t)
        return {target: t}
      }
    },
    {
      id: 'radix', name: '位权落数', family: 'signal', ms: 680, tone: 'dark',
      desc: '数字从左到右依次升起，在基线上排齐。',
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
