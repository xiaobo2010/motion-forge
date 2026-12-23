;(() => {
  'use strict'

  const a = 'var(--mf-accent)'
  const b = 'var(--mf-alt)'
  const ink = 'var(--mf-ink)'
  const paper = 'var(--mf-surface)'
  const bg = 'var(--mf-bg)'

  const repeat = (n, draw) => Array.from({length: n}, (_, i) => draw(i)).join('')
  const svg = (art, width = 160, height = 140, par = 'xMidYMid meet') =>
    `<svg aria-hidden="true" viewBox="0 0 ${width} ${height}" preserveAspectRatio="${par}" fill="none" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`
  const path = (d, fill = a, opacity = 1, extra = '') =>
    `<path d="${d}" fill="${fill}" opacity="${opacity}"${extra ? ' ' + extra : ''}/>`
  const line = (d, stroke = ink, width = 1.5, opacity = 1, dash = '') =>
    `<path d="${d}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`
  const rect = (x, y, w, h, fill = a, opacity = 1, rx = 0, stroke = '', sw = 1) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}"${rx ? ` rx="${rx}"` : ''} fill="${fill}" opacity="${opacity}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}/>`
  const dot = (x, y, r, fill = a, opacity = 1) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${opacity}"/>`
  const ring = (x, y, r, stroke = a, width = 1, opacity = 1, dash = '') =>
    `<circle cx="${x}" cy="${y}" r="${r}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`
  const ellipse = (cx, cy, rx, ry, fill = 'none', stroke = a, sw = 1, opacity = 1) =>
    `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" opacity="${opacity}"/>`
  const poly = (pts, fill = a, stroke = '', sw = 1, opacity = 1) =>
    `<polygon points="${pts}" fill="${fill}" opacity="${opacity}"${stroke ? ` stroke="${stroke}" stroke-width="${sw}"` : ''}/>`
  const star4 = (x, y, r, c = b, opacity = 1) =>
    `<g transform="translate(${x} ${y}) scale(${r / 10})">${path('M0-10Q1.2-1.2 10 0Q1.2 1.2 0 10Q-1.2 1.2-10 0Q-1.2-1.2 0-10Z', c, opacity)}</g>`
  const spokes = (n, shape, x = 80, y = 70) =>
    repeat(n, i => `<g transform="rotate(${i * 360 / n} ${x} ${y})">${shape}</g>`)

  const slot = name => name ? ` data-seq="${name}"` : ''
  const group = text => [...text].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('')
  const title = (text, track = 'title', split = true) => `<h3 data-theme="title"${slot(track)}>${split ? group(text) : text}</h3>`
  const tag = (text, track = '') => `<span data-theme="label"${slot(track)}>${text}</span>`
  const copy = (text, track = '') => `<div data-theme="body"${slot(track)}>${text}</div>`
  const rule = (track = '') => `<i data-theme="rule"${slot(track)}></i>`
  const pair = (first, last, cls = '') => `<div class="mp-pair ${cls}" data-seq="shots"><div>${first}</div><div>${last}</div></div>`
  const fx = (name, cls = '') => `<div class="mp-fx ${cls}" data-seq="${name}"></div>`
  const index = (text, track = 'number') => `<strong class="mp-index"${slot(track)}>${group(text)}</strong>`

  const catalog = {
    brutalist: ['signal-red lemon news', () => {
      const factory = (c1, c2) => svg(
        rect(0, 0, 140, 190, bg) +
        repeat(10, i => repeat(7, j => dot(12 + j * 19, 14 + i * 19, (i + j) % 3 === 0 ? 2.4 : 1.1, c2, .28))) +
        path('M0 130L35 92V122L70 84V122L105 84V122L140 94V190H0Z', ink) +
        rect(16, 134, 22, 34, c1) +
        rect(48, 134, 22, 34, c2) +
        rect(80, 134, 22, 34, c1) +
        rect(112, 134, 18, 34, paper) +
        rect(22, 42, 14, 58, ink) +
        line('M29 42C36 26 52 24 68 18', c1, 3) +
        dot(96, 48, 22, c1) +
        dot(96, 48, 10, bg) +
        repeat(4, i => line(`M0 ${178 + i * 4}H140`, c1, 1.5, .75)),
        140, 190, 'xMidYMid slice'
      )
      const ticket = (c1, c2) => svg(
        rect(0, 0, 140, 190, c1) +
        rect(10, 10, 120, 170, bg, 1, 0, ink, 3) +
        poly('10,55 130,30 130,68 10,93', c2) +
        dot(70, 118, 38, c1) +
        ring(70, 118, 26, bg, 5) +
        line('M32 118H108M70 80V156', bg, 4) +
        repeat(6, i => rect(18 + i * 18, 160, 10, 12, ink)),
        140, 190, 'xMidYMid slice'
      )
      return `
        <div class="mp-br-bar">
          ${tag('ISSUE 09 · 城南')}
          <span class="mp-br-meta">夜行特刊</span>
        </div>
        <div class="mp-br-grid">
          <div class="mp-br-copy">
            ${rule('rule')}
            ${title('<span>旧厂房</span><span>开夜市</span>', 'headline', false)}
            <div class="mp-br-foot">
              ${copy('19:00—02:00')}
              <span class="mp-br-loc">3 号仓</span>
            </div>
          </div>
          <div class="mp-br-frame">
            ${pair(ticket(b, a), factory(a, b))}
          </div>
        </div>
        <div class="mp-br-hazard"></div>`
    }],

    cyberpunk: ['ion laser reactor', () => {
      const sky = (c, d, id) => svg(
        `<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${bg}"/><stop offset="68%" stop-color="${paper}"/></linearGradient><linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${c}" stop-opacity=".28"/><stop offset="100%" stop-color="${d}" stop-opacity=".04"/></linearGradient></defs>` +
        rect(0, 0, 380, 175, `url(#${id}s)`) +
        dot(190, 68, 46, d, .88) +
        repeat(7, i => rect(140, 56 + i * 7, 100, 2 + i * 0.65, bg, .9)) +
        line('M0 108L380 108', c, 2, .75) +
        path('M18 108V62H36V44H52V108M60 108V32H84V108M90 108V54H112V38H126V108M136 108V70H154V108M226 108V64H244V108M252 108V34H276V108M284 108V50H308V26H320V108M330 108V58H362V108', bg) +
        line('M72 32V12M314 26V8M118 38V22M264 34V18', c, 1.4, .9) +
        dot(72, 12, 2.2, d) + dot(314, 8, 2.2, c) +
        repeat(5, i => line(`M64 ${44 + i * 11}H80`, c, 2, .65)) +
        repeat(5, i => line(`M256 ${46 + i * 11}H272`, d, 2, .55)) +
        repeat(4, i => line(`M292 ${60 + i * 10}H314`, c, 1.6, .6)) +
        rect(22, 68, 24, 18, 'none', 1, 0, d, 1.3) +
        line('M25 74H43M25 80H38', c, 2, .85) +
        rect(334, 65, 22, 34, 'none', 1, 0, c, 1.2) +
        repeat(4, i => line(`M338 ${72 + i * 6}H352`, d, 1.6, .7)) +
        line('M0 86C110 74 260 94 380 78', c, 1.5, .45) +
        rect(0, 108, 380, 67, `url(#${id}p)`) +
        repeat(6, i => line(`M0 ${114 + i * 11}H380`, i % 2 ? c : d, 0.9, .45 + i * .07)) +
        repeat(13, i => line(`M${130 + i * 10} 108L${-40 + i * 38} 175`, c, 1, .52)) +
        repeat(8, i => line(`M${38 + i * 44} ${14 + (i % 3) * 16}l-10 26`, paper, 0.9, .28)) +
        rect(170, 114, 40, 2.5, d, .8) +
        rect(162, 124, 56, 3, c, .65) +
        rect(148, 138, 84, 3.5, d, .5) +
        line('M12 12H32M12 12V30M368 12H348M368 12V30', c, 2, .9) +
        line('M0 84H380', d, 0.8, .35) + rect(206, 82.5, 34, 3, paper, .85, 1),
        380, 175, 'xMidYMid slice'
      )
      return `
        <div class="mp-cy-view">
          ${pair(sky(b, a, 'cy1'), sky(a, b, 'cy2'))}
          ${fx('mark', 'mp-cy-fx')}
          <div class="mp-cy-hud">
            <span>SYS://HARBOR-04</span>
            <span>22:47:19</span>
          </div>
        </div>
        <div class="mp-cy-band">
          <div class="mp-cy-left">
            ${title('霓虹渡口')}
            <span class="mp-cy-sub">PING 08ms · 链路稳定</span>
          </div>
          ${tag('东区 · 接入')}
        </div>`
    }],

    wabi: ['flax seal clay', () => {
      const bowl = (glaze, accentDot, id) => svg(
        `<defs><radialGradient id="${id}w" cx="56%" cy="42%" r="44%"><stop offset="0%" stop-color="${accentDot}" stop-opacity=".18"/><stop offset="68%" stop-color="${accentDot}" stop-opacity=".05"/><stop offset="100%" stop-color="${accentDot}" stop-opacity="0"/></radialGradient></defs>` +
        rect(0, 0, 220, 175, `url(#${id}w)`) +
        path('M186 8C174 38 156 54 134 66C154 48 168 28 176 8Z', ink, .07) +
        path('M206 24C192 50 176 62 156 72C176 54 190 36 198 20Z', ink, .06) +
        ellipse(116, 146, 76, 8, ink, 'none', 0, .1) +
        path('M32 136Q118 127 198 136Q194 146 116 149Q36 146 32 136Z', ink, .16) +
        path('M58 84Q115 97 174 84Q169 124 137 132L134 139H98L94 132Q62 124 58 84Z', glaze) +
        path('M58 84Q115 97 174 84Q170 98 164 106Q115 117 66 105Q61 97 58 84Z', ink, .12) +
        ellipse(116, 84, 58, 12, paper, ink, 0.9, 1) +
        ellipse(116, 85, 48, 8, accentDot, 'none', 0, .28) +
        line('M74 100Q98 111 138 106', paper, 1.3, .55) +
        line('M86 118Q114 126 146 118', paper, 1, .35) +
        line('M134 96L128 110L135 120L129 131', b, 1.15, .92) +
        line('M102 72C82 54 128 45 104 20', ink, 1, .28) +
        line('M124 68C112 52 136 44 126 28', ink, 0.85, .2) +
        dot(78, 122, 1.1, bg, .45) + dot(152, 114, 1.3, bg, .38) + dot(108, 128, 0.9, bg, .5),
        220, 175
      )
      return `
        <div class="mp-wa-art">
          ${pair(bowl(b, a, 'wa1'), bowl(a, b, 'wa2'))}
        </div>
        <div class="mp-wa-text">
          <span class="mp-wa-date">谷雨 · 下午三时</span>
          ${title('茶歇', 'headline', false)}
          ${rule()}
          ${copy('檐雨微凉，一盏见底')}
        </div>`
    }],

    ink: ['tea flax news', () => {
      const landscape = svg(
        `<defs><linearGradient id="inkM1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${ink}" stop-opacity=".18"/><stop offset="100%" stop-color="${ink}" stop-opacity=".02"/></linearGradient><linearGradient id="inkM2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${ink}" stop-opacity=".42"/><stop offset="100%" stop-color="${ink}" stop-opacity=".08"/></linearGradient></defs>` +
        dot(102, 46, 20, a, .76) +
        path('M0 138L24 90L46 104L76 58L98 78L122 50L154 92L188 68L220 116V158Q160 144 100 154T0 148Z', 'url(#inkM1)') +
        path('M0 146L28 102L46 116L72 86L98 112L118 98L152 136Q104 128 0 148Z', 'url(#inkM2)') +
        path('M0 146L34 108L48 122L66 104L90 138L52 132L62 142Z', ink, .78) +
        line('M18 114L30 100L42 110M110 104L124 94L138 112', ink, 1, .35) +
        path('M22 114C20 102 22 92 26 84', 'none', 1, `stroke="${ink}" stroke-width="2"`) +
        path('M26 84C14 82 6 86 2 90C12 88 20 88 26 84ZM26 92C38 89 48 92 52 96C41 94 33 95 26 92ZM22 100C12 98 5 101 2 105C10 103 16 103 22 100Z', ink, .88) +
        path('M18 82C22 76 30 74 36 78C30 79 24 81 18 82Z', ink, .76) +
        line('M14 156H128M72 166H194M44 174H144M120 148H208', ink, 0.85, .36) +
        path('M128 156Q146 165 168 154Q154 159 128 156Z', ink, .88) +
        line('M144 156L144 143L148 148', ink, 1.4, .9) +
        dot(154, 152, 2.2, a, .92) +
        line('M148 34q6-4 10 2q5-6 11-2M164 46q4-2 7 1q4-4 8-1', ink, 1.3, .75),
        220, 185, 'xMidYMid slice'
      )
      return `
        <div class="mp-in-frame">
          <div class="mp-in-art">${landscape}</div>
          ${fx('flower', 'mp-in-fx')}
          <div class="mp-in-col">
            <span class="mp-in-note">丙午暮冬写</span>
            <div class="mp-in-title">${title('江上雪', 'title', false)}</div>
            <div class="mp-in-seal">${tag('冬', 'seal')}</div>
          </div>
        </div>`
    }],

    deco: ['ruby copper astral', () => {
      const emblem = svg(
        repeat(15, i => {
          const ang = -70 + i * 10
          const rad = ang * Math.PI / 180
          const r = i % 2 === 0 ? 112 : 84
          return line(`M140 124L${(140 + Math.sin(rad) * r).toFixed(1)} ${(124 - Math.cos(rad) * r).toFixed(1)}`, i % 2 ? b : a, i % 2 ? 1.1 : 1.7, .82)
        }) +
        path('M56 124A84 84 0 0 1 224 124Z', paper, .92) +
        line('M56 124A84 84 0 0 1 224 124M68 124A72 72 0 0 1 212 124', a, 1.8) +
        poly('140,18 184,74 140,130 96,74', bg, a, 2) +
        poly('140,30 172,74 140,118 108,74', paper, b, 1.3) +
        poly('140,42 154,74 140,106 126,74', a) +
        poly('140,42 140,106 126,74', b, '', 0, .92) +
        line('M22 124H96M184 124H258', a, 2) +
        line('M36 116H88M192 116H244', b, 1.2) +
        poly('14,124 22,118 30,124 22,130', a) +
        poly('250,124 258,118 266,124 258,130', a) +
        line('M12 12V34M12 12H36M268 12V34M268 12H244', b, 1.3, .75),
        280, 140
      )
      return `
        <div class="mp-de-inner">
          ${fx('rays', 'mp-de-fx')}
          <div class="mp-de-medal" data-seq="seal">${emblem}</div>
          <span class="mp-de-kicker">HALL A · EST. 1928</span>
          ${title('金穗剧院', 'name')}
          <div class="mp-de-wings">
            ${rule()}
            ${copy('初夜场 · 20:00')}
            <i class="mp-de-wing-r"></i>
          </div>
        </div>`
    }],

    y2k: ['pool pearl sky', () => {
      const charm = svg(
        `<defs><linearGradient id="y2kG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${paper}"/><stop offset="48%" stop-color="${a}"/><stop offset="100%" stop-color="${b}"/></linearGradient></defs>` +
        `<g transform="rotate(-14 140 76)">${ellipse(140, 76, 108, 30, 'none', ink, 1.4, .55)}</g>` +
        dot(140, 76, 56, b, .18) +
        ring(140, 76, 52, ink, 1.8) +
        ring(140, 76, 47, paper, 4) +
        ring(140, 76, 43, a, 1.2) +
        path('M140 20L155 58L196 62L165 86L175 126L140 104L105 126L115 86L84 62L125 58Z', 'url(#y2kG)', 1) +
        path('M140 20V76L84 62L125 58ZM140 76L175 126L165 86L196 62Z', paper, .68) +
        path('M140 20L155 58L196 62L165 86L175 126L140 104L105 126L115 86L84 62L125 58Z', 'none', 1, `stroke="${ink}" stroke-width="1.3"`) +
        `<g transform="rotate(-14 140 76)">${line('M32 76A108 30 0 0 0 248 76', paper, 5.5, .95)}${line('M32 76A108 30 0 0 0 248 76', b, 2.5, .95)}${dot(236, 70, 5.5, a)}${ring(236, 70, 8, ink, 1)}</g>` +
        star4(228, 30, 15, a) +
        star4(48, 108, 11, ink, .85) +
        star4(66, 36, 7, b) +
        dot(216, 110, 3, ink, .7),
        280, 150
      )
      return `
        ${fx('warp', 'mp-y2-warp')}
        <div class="mp-y2-top">
          <span>VER 2.000</span>
          <span>CD-ROM // 07</span>
        </div>
        <div class="mp-y2-stage">
          <div class="mp-y2-mark" data-seq="mark">${charm}</div>
          ${fx('ring', 'mp-y2-ring')}
        </div>
        <div class="mp-y2-capsule">
          ${title('星闪挂件', 'caption', false)}
          ${tag('银色限定')}
        </div>`
    }],

    soft: ['peach sorbet lilac', () => {
      const badge = svg(
        spokes(10, dot(110, 26, 20, b), 110, 74) +
        dot(110, 80, 48, ink, .12) +
        dot(110, 74, 48, a) +
        ring(110, 74, 40, paper, 2.6, .9) +
        ellipse(83, 76, 8, 4.5, b, 'none', 0, .55) +
        ellipse(137, 76, 8, 4.5, b, 'none', 0, .55) +
        dot(93, 66, 5, paper) +
        dot(91.5, 64, 1.8, ink, .4) +
        dot(127, 66, 5, paper) +
        dot(125.5, 64, 1.8, ink, .4) +
        line('M94 84Q110 100 126 84', paper, 4.8) +
        path('M76 48Q84 32 110 29Q89 41 76 48Z', paper, .72) +
        star4(34, 38, 10, a) +
        star4(188, 106, 11, b) +
        dot(186, 40, 5, a, .7) +
        dot(36, 106, 4.5, b, .75),
        220, 148
      )
      return `
        ${fx('ribbon', 'mp-sf-fx')}
        <div class="mp-sf-pill">NO. 07 · 今日达成</div>
        <div class="mp-sf-badge" data-seq="badge">${badge}</div>
        <div class="mp-sf-title">${title('笑脸勋章')}</div>`
    }],

    letterpress: ['seal clay primary', () => {
      const engraving = svg(
        rect(0, 0, 180, 130, bg) +
        repeat(9, i => line(`M0 ${10 + i * 11}H180`, ink, 0.45, .14)) +
        dot(124, 42, 22, b, .5) +
        line('M44 104V28M52 104V28M128 104V28M136 104V28', ink, 3.2) +
        line('M42 40H54M42 62H54M126 40H138M126 62H138', paper, 2) +
        line('M6 76Q28 60 48 34Q90 92 132 34Q152 60 174 76', ink, 2) +
        repeat(11, i => {
          const x = 16 + i * 14.5
          const y = x < 48 ? 76 - (x - 6) * 0.9 : x > 132 ? 34 + (x - 132) * 0.9 : 34 + Math.sin(((x - 48) / 84) * Math.PI) * 32
          return line(`M${x.toFixed(1)} ${y.toFixed(1)}V88`, ink, 0.9, .65)
        }) +
        rect(4, 86, 172, 6, ink) +
        line('M6 92H174', paper, 1.5) +
        path('M64 102Q80 107 96 102L91 96H71Z', ink, .8) +
        repeat(5, i => line(`M${14 + i * 24} ${110 + (i % 2) * 6}H${44 + i * 24}`, ink, 1.3, .45)) +
        line('M4 4H14M4 4V14M176 4H166M176 4V14M4 126H14M4 126V116M176 126H166M176 126V116', a, 1.5),
        180, 130, 'xMidYMid meet'
      )
      return `
        <div class="mp-lp-top">
          ${title('江城早报')}
          <div class="mp-lp-meta">
            <span>丙午年 · 周六</span>
            ${rule()}
            <span>第 08 版 · 阴转晴</span>
          </div>
        </div>
        <div class="mp-lp-body">
          <div class="mp-lp-cut">
            <div class="mp-lp-art" data-seq="art">${engraving}</div>
            ${fx('edge', 'mp-lp-edge')}
          </div>
          <div class="mp-lp-col">
            <strong class="mp-lp-lead">江桥通车</strong>
            ${copy('清晨六点，首班车自南岸<br>缓缓驶过老城钟楼。')}
            <span class="mp-lp-edition">号外 · 1954 创刊</span>
          </div>
        </div>`
    }],

    dream: ['astral marine ruby', () => {
      const scene = svg(
        `<defs><radialGradient id="drM" cx="50%" cy="44%" r="48%"><stop offset="0%" stop-color="${a}" stop-opacity=".35"/><stop offset="65%" stop-color="${a}" stop-opacity=".08"/><stop offset="100%" stop-color="${a}" stop-opacity="0"/></radialGradient></defs>` +
        rect(0, 0, 320, 148, 'url(#drM)') +
        ring(160, 60, 52, a, 0.9, .32) +
        ring(160, 60, 42, b, 0.65, .24) +
        path('M170 28A34 34 0 1 0 190 79A27 27 0 1 1 170 28Z', b, .96) +
        path('M170 28A34 34 0 1 0 190 79A27 27 0 1 1 170 28Z', 'none', 1, `stroke="${paper}" stroke-width="0.9" stroke-opacity=".55"`) +
        path('M68 82Q86 68 106 76Q122 66 142 78Q114 90 68 82Z', paper, .66) +
        path('M192 66Q210 54 228 62Q242 56 258 66Q230 76 192 66Z', paper, .58) +
        line('M70 30L94 18L116 34', ink, 0.65, .28, '2 3') +
        dot(70, 30, 1.8, ink, .7) + dot(94, 18, 2.2, b) + dot(116, 34, 1.6, a) +
        star4(236, 26, 9, b) + star4(56, 54, 7, a) + star4(264, 58, 8, ink, .55) +
        repeat(5, i => line(`M${132 + i * 3} ${102 + i * 8}H${188 - i * 3}`, b, 1.8 - i * 0.25, .65 - i * .1)) +
        repeat(4, i => ellipse(160, 108 + i * 10, 128 - i * 24, 9 - i * 1.4, 'none', a, 1, .62 - i * .13)) +
        line('M20 96H300', a, 0.8, .35),
        320, 148, 'xMidYMid slice'
      )
      return `
        <div class="mp-dr-head">
          ${title('入梦之前')}
        </div>
        <div class="mp-dr-lake">
          ${scene}
          ${fx('water', 'mp-dr-fx')}
        </div>
        <div class="mp-dr-foot">
          ${copy('月亮掉进了安静的湖里', 'note')}
          <span class="mp-dr-time">03:17 AM</span>
        </div>`
    }],

    space: ['indigo ion film', () => {
      const planetA = svg(
        dot(46, 28, 1.2, ink, .7) + dot(84, 18, 1.8, b) + dot(222, 34, 1.4, ink, .65) + dot(252, 82, 1.6, a) + dot(34, 114, 1.1, b, .7) +
        ring(140, 74, 62, a, 1.5, .7) +
        ring(140, 74, 56, b, 0.8, .55, '3 4') +
        repeat(12, i => {
          const ang = i * 30 * Math.PI / 180
          return line(`M${(140 + Math.cos(ang) * 62).toFixed(1)} ${(74 + Math.sin(ang) * 62).toFixed(1)}L${(140 + Math.cos(ang) * 66).toFixed(1)} ${(74 + Math.sin(ang) * 66).toFixed(1)}`, a, 1, .75)
        }) +
        dot(140, 74, 34, a) +
        path('M124 44Q176 92 120 103A34 34 0 1 0 124 44Z', bg, .74) +
        `<g transform="rotate(-18 140 74)">${line('M76 74A64 16 0 0 0 204 74', b, 4.5, .92)}${line('M86 74A54 12 0 0 0 194 74', paper, 1.3, .75)}</g>` +
        dot(194, 38, 4.5, b) + star4(66, 36, 6, ink, .8),
        280, 148
      )
      const planetB = svg(
        dot(38, 30, 1.3, ink, .7) + dot(246, 28, 1.4, b) + dot(64, 118, 1.1, a) + dot(218, 116, 1.3, ink, .6) +
        ellipse(140, 74, 108, 40, 'none', a, 0.9, .45) +
        ellipse(140, 74, 72, 24, 'none', b, 0.9, .55) +
        ring(140, 74, 60, b, 1.4, .75) +
        dot(140, 74, 28, b) +
        path('M128 48Q170 86 122 98A28 28 0 1 0 128 48Z', bg, .78) +
        dot(198, 48, 4, a) + dot(82, 92, 3, paper) +
        line('M140 8V16M140 132V140M70 74H78M202 74H210', a, 1.5),
        280, 148
      )
      return `
        ${fx('tunnel', 'mp-sp-tunnel')}
        <div class="mp-sp-top">
          <span>FLIGHT 09 · ORBIT 42°N</span>
          <span>ALT 418 KM</span>
        </div>
        <div class="mp-sp-window">
          ${pair(planetB, planetA)}
        </div>
        <div class="mp-sp-foot">
          ${title('环星航线', 'name')}
        </div>`
    }],

    botanical: ['tea pool flax', () => {
      const frond = svg(
        line('M42 204Q96 122 140 20', a, 2.2) +
        repeat(7, i => {
          const t = i / 6
          const x = 52 + t * 76
          const y = 184 - t * 144
          const sz = 1 - t * 0.42
          return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(-46 + t * 8).toFixed(1)}) scale(${sz.toFixed(2)})">${path('M0 0Q-40-10-44-34Q-12-30 0 0Z', i % 2 ? a : b, .78)}${line('M0 0L-36-28M-14-12L-26-14M-22-18L-26-26', paper, 0.9, .8)}</g>` +
                 `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(34 - t * 8).toFixed(1)}) scale(${sz.toFixed(2)})">${path('M0 0Q40-10 44-34Q12-30 0 0Z', i % 2 ? b : a, .74)}${line('M0 0L36-28M14-12L26-14M22-18L26-26', paper, 0.9, .8)}</g>`
        }) +
        path('M140 20Q136 6 154 6Q152 19 140 20Z', a) +
        rect(62, 146, 26, 8, paper, .88, 1, ink, .4) +
        ring(44, 54, 24, paper, 2.5, .95) +
        ring(44, 54, 24, ink, 0.9, .45) +
        path('M44 74C40 60 32 54 38 44C44 36 54 40 52 48C50 54 42 54 44 48', 'none', 1, `stroke="${a}" stroke-width="2.4"`) +
        line('M16 196H76', ink, 0.9, .55) +
        repeat(7, i => line(`M${16 + i * 10} 192V196`, ink, 0.8, .55)),
        176, 210
      )
      return `
        <div class="mp-bo-frame">
          <div class="mp-bo-art">${frond}</div>
          ${fx('flower', 'mp-bo-fx')}
          <div class="mp-bo-meta">
            ${tag('图版 06', 'seal')}
            ${title('羽蕨', 'title', false)}
            ${copy('林下阴湿处<br>新叶成对舒展')}
            <span class="mp-bo-latin">NEPHROLEPIS · 南麓</span>
          </div>
        </div>`
    }],

    terminal: ['matrix carbon ion', () => {
      const wave = svg(
        repeat(4, i => line(`M0 ${14 + i * 18}H168`, a, 0.6, .18, '2 4')) +
        repeat(12, i => rect(6 + i * 13.5, 72 - (10 + (i * 29) % 24), 8.5, 10 + (i * 29) % 24, a, .32)) +
        line('M4 34L22 34L30 12L40 48L52 24L66 34L92 34L102 10L114 46L128 28L144 34L164 34', b, 2, .96) +
        dot(102, 10, 2.5, b) +
        line('M0 72H168', a, 1.3),
        168, 78
      )
      return `
        <div class="mp-te-top">
          ${tag('存储器检测')}
          <span class="mp-te-clock">03:12</span>
        </div>
        <div class="mp-te-screen" data-seq="screen">
          ${copy('› 扇区扫描 0x00—0xFF<br>› 校验和 OK · 零坏块<br>› 总线就绪 · 24MHz')}
          <div class="mp-te-wave">${wave}</div>
        </div>
        ${fx('lock', 'mp-te-lock')}
        <div class="mp-te-gauge" data-seq="gauge"></div>
        <div class="mp-te-foot">
          <span class="mp-te-label">可用字节</span>
          ${index('065536', 'digits')}
        </div>`
    }],

    kawaii: ['sakura pearl plum', () => {
      const sticker = svg(
        path('M76 34Q122 10 156 44C186 78 134 134 94 138C54 134 8 76 42 42Q58 26 76 34Z', paper, 1, `stroke="${paper}" stroke-width="14"`) +
        path('M76 36Q118 14 150 46C178 78 130 128 94 132C58 128 16 74 46 44Q60 30 76 36Z', a) +
        path('M94 34Q60 12 48 26L68 40L40 50L78 52L94 68L108 50L146 52L120 38L138 22Q112 18 94 34Z', b) +
        line('M94 36L102 10', b, 6) +
        dot(78, 76, 5.2, paper) + dot(112, 76, 5.2, paper) +
        ellipse(66, 86, 7, 4, b, 'none', 0, .55) +
        ellipse(124, 86, 7, 4, b, 'none', 0, .55) +
        line('M86 87Q95 96 104 87', paper, 3.2) +
        dot(62, 64, 2.2, paper, .85) + dot(126, 62, 2.2, paper, .85) +
        dot(74, 108, 2.2, paper, .85) + dot(114, 108, 2.2, paper, .85) +
        star4(156, 28, 11, b) + star4(28, 108, 9, a),
        180, 150
      )
      return `
        ${fx('shapes', 'mp-ka-fx')}
        <div class="mp-ka-holes"><i></i><i></i><i></i><i></i></div>
        <div class="mp-ka-copy">
          ${tag('周日计划', 'label')}
          ${title('野餐日')}
          ${copy('· 草莓与可颂<br>· 小花格野餐布')}
          <span class="mp-ka-note">SUN · 14:30 公园草坪</span>
        </div>
        <div class="mp-ka-art">${sticker}</div>`
    }],

    blueprint: ['marine ion copper', () => {
      const iso = svg(
        path('M24 98L110 52L196 98V116L110 162L24 116Z', a, .14) +
        line('M24 98L110 52L196 98V116L110 162L24 116ZM24 98L110 144L196 98M110 144V162', a, 1.8) +
        path('M66 76V46A44 22 0 0 1 154 46V76A44 22 0 0 1 66 76Z', bg, .75, `stroke="${a}" stroke-width="1.8"`) +
        ellipse(110, 46, 44, 22, paper, a, 1.8, .35) +
        ellipse(110, 46, 22, 11, bg, ink, 1.7, .9) +
        line('M110 16V110M56 46H164', ink, 0.85, .55, '3 3') +
        ellipse(46, 98, 7, 3.5, bg, b, 1.3) +
        ellipse(174, 98, 7, 3.5, bg, b, 1.3) +
        ellipse(110, 128, 7, 3.5, bg, b, 1.3) +
        line('M66 18V38M154 18V38M66 24H154', b, 1.1) +
        line('M66 24L72 21M66 24L72 27M154 24L148 21M154 24L148 27', b, 1.1) +
        line('M196 116L212 124M212 124V146', ink, 0.9, .65),
        220, 174
      )
      return `
        <div class="mp-bp-main">
          <div class="mp-bp-art" data-seq="device">${iso}</div>
          <div class="mp-bp-tabs" data-seq="cards">
            <span>正视</span><span>侧视</span><span>俯视</span>
          </div>
        </div>
        <div class="mp-bp-block">
          <div class="mp-bp-title-wrap">
            <span class="mp-bp-code">DWG A-04 · 1:2</span>
            <strong class="mp-bp-name">轴承座</strong>
          </div>
          ${tag('孔径 Ø30', 'label')}
        </div>`
    }],

    couture: ['brass film orchid', () => {
      const gown = svg(
        `<defs><linearGradient id="ctG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${a}"/><stop offset="100%" stop-color="${b}"/></linearGradient></defs>` +
        path('M18 190V72A72 64 0 0 1 162 72V190Z', a, .1) +
        line('M18 190V72A72 64 0 0 1 162 72V190', a, 0.85, .38) +
        ellipse(90, 178, 56, 6, ink, 'none', 0, .14) +
        path('M74 30Q90 43 106 30L114 41L101 70Q114 120 156 172Q120 184 90 176Q62 186 24 170Q66 122 79 70L66 41Z', 'url(#ctG)') +
        path('M79 70L48 173L72 178L88 76L94 176L116 179L101 70Z', bg, .4) +
        path('M101 70L92 92L122 146L103 88L109 80Z', paper, .36) +
        path('M78 70Q90 76 102 70', 'none', 1, `stroke="${paper}" stroke-width="1.6" stroke-opacity=".85"`) +
        line('M66 41L90 56L114 41', paper, 1, .6) +
        line('M74 30L72 14M106 30L108 14', paper, 0.85, .42) +
        star4(134, 42, 7, b, .7),
        180, 190, 'xMidYMid slice'
      )
      return `
        <div class="mp-co-cover" data-seq="cover">${gown}</div>
        <div class="mp-co-col">
          <span class="mp-co-issue">NO. 14 · PARIS</span>
          ${title('晚宴')}
          ${rule()}
          ${copy('秋冬高定系列<br>真丝斜裁长裙', 'credit')}
        </div>`
    }],

    rave: ['arcade lava carbon', () => {
      const deck = (c1, c2) => svg(
        dot(112, 92, 82, c1, .14) +
        repeat(8, i => ring(112, 92, 34 + i * 6, c1, i % 2 ? 0.9 : 2.1, .8)) +
        dot(112, 92, 26, c1) +
        dot(112, 92, 7, paper) +
        poly('112,92 22,52 52,18', ink, '', 0, .24) +
        poly('112,92 200,132 172,166', c2, '', 0, .24) +
        line('M168 24L154 78L136 96', paper, 3.2) +
        dot(168, 24, 9, c2) +
        repeat(7, i => rect(10 + i * 9, 152 - (10 + (i * 23) % 34), 5, 10 + (i * 23) % 34, i % 2 ? c2 : c1, .85)),
        204, 174
      )
      return `
        <div class="mp-ra-art">
          ${pair(deck(b, a), deck(a, b))}
        </div>
        ${fx('rays', 'mp-ra-fx')}
        <div class="mp-ra-left">
          ${tag('地下二层')}
          ${title('低频场', 'title', false)}
          <span class="mp-ra-bpm">BASS CLUB · 138 BPM</span>
        </div>
        <div class="mp-ra-foot">
          ${rule()}
          ${index('23:00')}
        </div>`
    }],

    city: ['sunset pool sakura', () => {
      const vista = (c, d) => svg(
        dot(222, 68, 42, c, .86) +
        path('M42 40Q56 26 76 34Q92 26 106 40Z', paper, .78) +
        path('M138 28Q154 16 170 24Q186 18 198 28Z', paper, .66) +
        path('M0 108V82H28V108M34 108V62H56V108M62 108V76H82V108M88 108V54H110V108M116 108V72H140V108M146 108V84H168V108M268 108V56H298V108M304 108V76H320V108', d, .82) +
        path('M37 62V30H53V62M35 30H55L45 14Z', c, .94) +
        repeat(4, i => line(`M42 ${38 + i * 14}H48`, paper, 2.2)) +
        repeat(5, i => line(`M275 ${64 + i * 8}H291`, paper, 2.2)) +
        line('M0 108H320', c, 2.5) +
        repeat(5, i => line(`M${196 + i * 8} ${116 + i * 7}H${248 - i * 8}`, c, 2.8 - i * 0.35, .85 - i * .12)) +
        line('M0 16Q130 56 320 12M0 24Q120 66 320 22', ink, 1.3, .85) +
        line('M120 0V38M256 0V28', ink, 1.1, .6),
        320, 148, 'xMidYMax meet'
      )
      return `
        <div class="mp-ci-top">
          ${tag('滨海线', 'mark')}
          <span class="mp-ci-line">LOCAL · 17:42 夕暮</span>
          ${index('07')}
        </div>
        <div class="mp-ci-window">
          ${pair(vista(b, a), vista(a, b))}
        </div>
        <div class="mp-ci-foot">
          ${title('下一站，海湾', '', false)}
        </div>`
    }],

    noir: ['brass marine ruby', () => {
      const still = svg(
        poly('54,18 76,18 192,178 4,178', a, '', 0, .24) +
        line('M65 0V14', a, 2.4) +
        poly('46,24 60,10 70,10 84,24', a) +
        dot(65, 24, 5, paper, .85) +
        repeat(6, i => line(`M${12 + i * 28} ${14 + (i % 2) * 18}l-8 24`, paper, 0.7, .2)) +
        path('M74 178L82 128L102 118L98 104L90 102L84 94H94L102 78H126L130 94H142L134 102L124 106L122 118L146 130L158 178Z', bg) +
        line('M74 178L82 128L102 118L98 104L90 102L84 94H94L102 78H126', a, 2.1, .94) +
        line('M98 92H130', a, 1.2, .8) +
        dot(106, 98, 2.2, a, .75),
        196, 178, 'xMidYMid slice'
      )
      return `
        <div class="mp-no-stage">
          <div class="mp-no-left">
            <div class="mp-no-still">${still}</div>
            <div class="mp-no-photo" data-seq="photo"></div>
          </div>
          <div class="mp-no-copy">
            <span class="mp-no-reel">REEL 04 · 35MM</span>
            ${title('夜访', '', false)}
            ${rule()}
            ${copy('午夜场')}
            <div class="mp-no-credit" data-seq="credit">${group('林川作品')}</div>
          </div>
        </div>`
    }],

    memphis: ['sorbet primary pool', () => {
      const collage = svg(
        rect(0, 0, 175, 190, paper, 0) +
        path('M18 158A62 62 0 0 1 142 158H116A36 36 0 0 0 44 158Z', b) +
        poly('36,126 88,20 144,126', a, ink, 2.5) +
        poly('60,120 108,24 156,120', paper, ink, 1.5, .52) +
        line('M12 86L34 62L52 88L74 62L96 88L118 62L142 86', ink, 6.5) +
        line('M12 86L34 62L52 88L74 62L96 88L118 62L142 86', b, 2.5) +
        dot(132, 42, 20, b, 1) +
        ring(132, 42, 20, ink, 2) +
        repeat(4, i => repeat(4, j => dot(96 + j * 14, 134 + i * 13, 3.2, ink))) +
        `<g transform="rotate(-12 36 36)">${rect(16, 26, 40, 14, paper, 1, 7, ink, 2)}</g>`,
        175, 190
      )
      return `
        ${fx('shapes', 'mp-me-fx')}
        <div class="mp-me-band"></div>
        <div class="mp-me-art">${collage}</div>
        <div class="mp-me-copy">
          ${tag('周末限定', 'label')}
          ${title('跳色派对')}
          ${copy('圆点厅 · 下午三点')}
          <span class="mp-me-tag">MILAN '84</span>
        </div>`
    }],

    ocean: ['marine indigo ion', () => {
      const sea = svg(
        path('M18 0H66L134 156H104ZM96 0H126L182 156H158ZM164 0H186L238 156H222Z', a, .11) +
        `<g transform="translate(110 56)">` +
        path('M-46 14Q-42-38 0-38Q42-38 46 14Q28 4 16 20Q0 6-16 20Q-28 4-46 14Z', a, .66) +
        line('M-46 14Q-42-38 0-38Q42-38 46 14M-16 20Q-20-16 0-38Q20-16 16 20', a, 1.8) +
        ellipse(0, -14, 15, 7, b, 'none', 0, .55) +
        line('M-24 18q-12 18 2 34t-2 26M-8 20q10 18-2 36t2 32M8 20q-10 16 2 34t-4 28M24 18q12 18-2 36t4 22', b, 1.6, .82) +
        `</g>` +
        `<g transform="translate(226 78) scale(.56)">` +
        path('M-42 14Q-38-34 0-34Q38-34 42 14Q24 4 14 18Q0 6-14 18Q-24 4-42 14Z', b, .56) +
        line('M-16 16q-10 18 2 34M0 16q8 18-2 36M16 16q-8 16 2 34', a, 1.6, .75) +
        `</g>` +
        ring(46, 52, 6, a, 1.2) + ring(274, 42, 8, b, 1.2) + ring(256, 20, 3.5, a, 1) + ring(62, 108, 4.5, b, 1.1) + dot(186, 114, 2.5, b),
        320, 156
      )
      return `
        <div class="mp-oc-sea">
          ${sea}
          ${fx('water', 'mp-oc-fx')}
        </div>
        <div class="mp-oc-foot">
          ${title('水母群')}
          <div class="mp-oc-meta">
            ${copy('水深十二米', 'note')}
            <span>28°14'N · 18.4°C</span>
          </div>
        </div>`
    }],

    riso: ['sakura pool lemon', () => {
      const print = (c, ox, oy) =>
        `<g transform="translate(${ox} ${oy})">` +
        dot(86, 98, 52, c, .72) +
        path('M86 50Q98 10 144 20Q136 52 86 50Z', c, .8) +
        path('M82 54Q58 26 42 36Q52 56 82 54Z', c, .62) +
        line('M86 54L74 14', c, 4.5) +
        `</g>`
      const artwork = svg(
        repeat(5, i => repeat(6, j => dot(18 + j * 11, 24 + i * 11, 1.8, a, .28))) +
        print(a, -7, -3) +
        print(b, 8, 4) +
        repeat(5, i => repeat(5, j => dot(104 + j * 9, 98 + i * 9, 2, paper, .85))) +
        line('M12 16H26M19 9V23M160 162H174M167 155V169', ink, 1, .6) +
        ring(19, 16, 4.5, ink, 0.9, .6) +
        ring(167, 162, 4.5, ink, 0.9, .6),
        186, 178
      )
      return `
        <div class="mp-ri-art-wrap">
          <div class="mp-ri-art" data-seq="art">${artwork}</div>
          ${fx('edge', 'mp-ri-edge')}
        </div>
        <div class="mp-ri-col">
          <div class="mp-ri-title">${title('果实季')}</div>
          <div class="mp-ri-meta">
            ${rule()}
            ${copy('双色孔版<br>第七印 · ED.50')}
          </div>
        </div>`
    }],

    industrial: ['reactor amber brass', () => {
      const gear = svg(
        spokes(12, poly('82,8 98,8 103,28 77,28', a), 90, 90) +
        dot(90, 90, 62, a) +
        dot(90, 90, 50, bg) +
        ring(90, 90, 44, b, 1.8, .9, '6 3') +
        spokes(6, dot(90, 54, 6.5, b), 90, 90) +
        dot(90, 90, 24, a) +
        dot(90, 90, 12, paper) +
        rect(86, 74, 8, 10, bg) +
        ring(90, 90, 78, ink, 0.7, .3, '2 5'),
        180, 180
      )
      return `
        <div class="mp-id-rail">UNIT-04 · REV.B</div>
        <div class="mp-id-art" data-seq="device">${gear}</div>
        <div class="mp-id-col">
          ${tag('传动组', 'label')}
          ${title('主齿轮', '', false)}
          <div class="mp-id-specs" data-seq="cards">
            <span>模数 2</span>
            <span>齿数 12</span>
          </div>
        </div>`
    }],

    minimal: ['pool lilac tea', () => {
      const chart = svg(
        `<defs><linearGradient id="mnG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${a}" stop-opacity=".18"/><stop offset="100%" stop-color="${a}" stop-opacity="0"/></linearGradient></defs>` +
        repeat(3, i => line(`M0 ${20 + i * 28}H320`, ink, 0.75, .1, '3 4')) +
        path('M6 78C48 76 64 26 106 42S156 68 194 38S244 58 272 34L314 14V86H6Z', 'url(#mnG)') +
        `<path d="M6 78C48 76 64 26 106 42S156 68 194 38S244 58 272 34L314 14" stroke="${a}" stroke-width="2.6" pathLength="1" data-seq="line"/>` +
        dot(106, 42, 3, paper) + ring(106, 42, 3, a, 1.8) +
        dot(194, 38, 3, paper) + ring(194, 38, 3, a, 1.8) +
        dot(314, 14, 6.5, b, .22) + dot(314, 14, 3.8, b),
        320, 90, 'xMidYMid meet'
      )
      return `
        <div class="mp-mn-top" data-seq="lead">
          <div>
            ${title('步行记录', '', false)}
            ${copy('近七日')}
          </div>
          <span class="mp-mn-delta">+33% 趋势</span>
        </div>
        <div class="mp-mn-chart">${chart}</div>
        <div class="mp-mn-stats" data-seq="cards">
          <span>周一 4 千步</span>
          <span>周四 6 千步</span>
          <span>今天 8 千步</span>
        </div>`
    }],

    motorsport: ['carbon reactor signal-red', () => {
      const car = (c, d) => svg(
        line('M0 100H340', ink, 1, .2) +
        line('M16 42H96M4 54H62M26 66H74', d, 2.2, .55) +
        path('M20 88C34 72 68 68 88 66C116 42 140 34 196 34C226 34 248 54 268 64L316 76Q326 84 322 100H18Z', c) +
        path('M102 65Q134 40 168 40H170V65ZM178 40H198Q226 42 246 65H178Z', bg, .92) +
        line('M22 86H118L158 72M234 86H306', d, 4.2) +
        line('M308 78L322 81', paper, 2.5, .9) +
        poly('12,72 4,48 36,48 38,56 18,56 26,74', d) +
        [82, 254].map(x => dot(x, 96, 22, bg) + ring(x, 96, 19, paper, 3.5) + ring(x, 96, 12, d, 2.2) + dot(x, 96, 5, c)).join(''),
        340, 124
      )
      return `
        <div class="mp-ms-check"></div>
        <div class="mp-ms-top">
          ${title('冲线', 'title', false)}
          ${tag('决赛 · 最后一圈')}
        </div>
        <div class="mp-ms-track">
          ${pair(car(b, a), car(a, b))}
          ${fx('rays', 'mp-ms-fx')}
        </div>
        <div class="mp-ms-foot">
          ${rule()}
          <span class="mp-ms-lap">LAP 52/52</span>
          ${index('1:24.06')}
        </div>`
    }],

    craft: ['clay tea seal', () => {
      const sprig = svg(
        line('M14 148Q78 86 138 22', b, 2.6) +
        repeat(4, i => {
          const x = 40 + i * 24
          const y = 122 - i * 24
          return `<g transform="translate(${x} ${y})">${path('M0 0Q-24-16-14-50Q10-32 0 0Z', b, .82)}${line('M0 0L-11-36', paper, 0.9, .6)}${path('M0 0Q26-10 46 6Q16 20 0 0Z', a, .74)}${line('M0 0L32 2', paper, 0.9, .6)}</g>`
        }),
        150, 156
      )
      return `
        <div class="mp-cr-spine"></div>
        <div class="mp-cr-ribbon">${tag('秋', 'note')}</div>
        <div class="mp-cr-copy">
          <span class="mp-cr-no">手作线装 · 拾贰页</span>
          ${title('山行札记', 'title', false)}
          ${rule('rule')}
          ${copy('第三章 · 过松林')}
        </div>
        <div class="mp-cr-art">${sprig}</div>`
    }],

    pixel: ['arcade carbon amber', () => {
      const sprite = [
        '000011110000',
        '000122221000',
        '001122221100',
        '011111111110',
        '011341143110',
        '011341143110',
        '011111111110',
        '011122221110',
        '001111111100',
        '001100001100',
        '002200002200',
        '333303330333'
      ]
      const rows = sprite.map(r => `<div class="mp-px-row">${[...r].map(p => `<i class="mp-px${p}"></i>`).join('')}</div>`).join('')
      const hearts = svg(
        repeat(3, i => `<g transform="translate(${i * 18} 0)">${path('M2 4H6V6H8V4H12V6H14V10H12V12H10V14H6V12H4V10H2Z', i < 2 ? a : ink, i < 2 ? 1 : .28)}</g>`),
        52, 16
      )
      return `
        <div class="mp-px-hud">
          <span>关卡 01</span>
          <span class="mp-px-hearts">${hearts}</span>
          <span>得分 00800</span>
        </div>
        <div class="mp-px-arena">
          <div class="mp-px-sprite" data-seq="tiles">${rows}</div>
          ${fx('stars', 'mp-px-fx')}
        </div>
        <div class="mp-px-foot">
          ${title('准备起跳', 'title', false)}
        </div>`
    }]
  }

  globalThis.makeThemePlate = function(style, idx) {
    const [alternatives, draw] = catalog[style.id]
    const tracks = globalThis.MF.tracks(style.recipe).map(({slot: s, id}) => [s, globalThis.MF.info(id).kind])
    const fx = Object.fromEntries(tracks.filter(([, kind]) => kind === 'fx').map(([s]) => [s, {size: s === 'lock' ? 104 : s === 'flower' ? 148 : 220}]))
    return {
      id: style.id,
      palettes: [style.palette, ...alternatives.split(' ')],
      usage: style.usage,
      html: `<div class="mp-plate mp-${style.id}"><div class="mp-sheet" data-theme="panel">${draw()}</div></div>`,
      slots(root) {
        return Object.fromEntries(tracks.map(([s, kind]) => {
          const host = root.querySelector(`[data-seq="${s}"]`)
          return [s, kind === 'group' || kind === 'pair' ? [...host.children] : host]
        }))
      },
      fx
    }
  }
})()
