(() => {
  'use strict'
  const tau = 2 * Math.PI
  const ease = (x, a, b) => {
    const p = Math.max(0, Math.min(1, (x - a) / (b - a)))
    return p * p * (3 - 2 * p)
  }
  const glyphs = [
    'M0 11V-12M-7 -4L0 -11 7 -4M-5 3H5M0 6L5 10',
    'M-7 -10V4L0 11 7 4V-10M0 -12V4M-4 -5H4',
    'M-7 0L0 -11 7 0 0 11ZM0 -4V4M-9 0H-5M5 0H9',
    'M-5 11V-11L6 -5 -5 2 6 10V3',
    'M0 12V-7M-7 -11L0 -5 7 -11M-6 2L0 8 6 2',
    'M-6 10V-2L6 -10V3L-6 10M-6 -10V-7M6 7V10',
    'M-7 -6L0 -11 7 -6 0 0 -7 -6M0 0V12M-5 5H5',
    'M-7 10L0 -11 7 10M-7 2H7M0 7V11',
    'M6 -9H-6L0 0 -6 9H6L0 0ZM0 -12V-8M0 8V12',
    'M-6 -11V11M-6 -4L6 -11V11L-6 4M1 -1V1',
    'M0 12V-11L7 -4 0 3 -7 -4M-5 7H5',
    'M-7 -9L0 -3 7 -9M-7 -2L0 4 7 -2M0 4V12M0 -11V-9',
    'M-7 7L6 -10V0L-6 10V0L-1 -7M6 6V10',
    'M-7 -4L0 -11 7 -4M-7 -4V6L0 11 7 6V-4M0 -5V4',
    'M-6 11L0 5V-11M-7 -2H7M7 -9V4L0 10',
    'M0 11L-7 0 0 -10 7 0ZM0 -10V3M-7 0H7M0 -12V-10',
    'M-7 -9L7 8M7 -9L-7 8M0 0V12M-4 -11H4',
    'M0 11V-11M-7 -10V-3L0 2 7 -3V-10M-4 7H4',
    'M-6 -11V11L6 2 -6 -5M6 -10V-5M-9 3H-2',
    'M-7 -1L0 -11 7 -1M0 -4V11M-6 4L0 10 6 4'
  ].map(d => new Path2D(d))

  function repeat(c, n, fn) {
    c.save()
    for (let i = 0; i < n; i++) {
      c.save()
      fn(i)
      c.restore()
      c.rotate(tau / n)
    }
    c.restore()
  }
  function stroke(c, path, color, width = 1) {
    c.strokeStyle = color
    c.lineWidth = width
    c.stroke(typeof path === 'string' ? new Path2D(path) : path)
  }
  function ring(c, radius, color, width, a = 0, b = tau) {
    const p = new Path2D()
    p.arc(0, 0, radius, a - tau / 4, b - tau / 4)
    stroke(c, p, color, width)
  }
  function gem(c, y, w, h, color, solid = false) {
    const p = new Path2D(`M0 ${y-h}L${w} ${y} 0 ${y+h} ${-w} ${y}Z`)
    if (solid) {
      c.fillStyle = color
      c.fill(p)
    } else stroke(c, p, color, 1.45)
  }
  function shine(c, r, size, color) {
    c.save()
    c.translate(0, -r)
    c.scale(size, size)
    c.fillStyle = color
    c.fill(new Path2D('M0 -1L.1 -.13 .75 0 .1 .13 0 1 -.1 .13 -.75 0 -.1 -.13Z'))
    c.restore()
  }
  function alphabet(c, n, radius, order, size, color) {
    repeat(c, n, i => {
      c.translate(0, -radius)
      c.scale(size, size)
      stroke(c, glyphs[(i * 7 + order) % glyphs.length], color, 1.82)
    })
  }
  function heart(c, [white, ice, lilac, blue]) {
    ring(c, 158, ice, 1.5)
    ring(c, 153, lilac, .8)
    repeat(c, 5, () => {
      stroke(c, 'M0 -148L87 119.75M0 -148L-87 119.75', blue, 1)
      stroke(c, 'M0 -130L76.41 105.17', ice, 1.05)
      stroke(c, 'M0 -143L84.05 115.69', white, 5.5)
      stroke(c, 'M0 -143L-84.05 115.69', white, 5.5)
      gem(c, -157, 6, 12, white)
      shine(c, 143, 16, white)
      c.rotate(tau / 10)
      stroke(c, 'M-68 -135L0 -95 68 -135M-46 -145L0 -115 46 -145', lilac, .95)
      stroke(c, 'M0 -85V-152', blue)
      gem(c, -115, 8, 18, ice)
      gem(c, -115, 3.5, 9, white, true)
      shine(c, 151, 7, white)
      ring(c, 148, ice, 2, -.23, .23)
    })
    ring(c, 35, lilac, 1.25)
    ring(c, 31, ice, .75)
    shine(c, 0, 28, white)
    gem(c, 0, 9, 16, white)
  }
  function choir(c, [white, ice, lilac, blue]) {
    ring(c, 170, lilac, 2)
    ring(c, 174, ice, .75)
    ring(c, 210, lilac, 1.5)
    ring(c, 215, lilac, 2.2)
    alphabet(c, 32, 192, 4, 1.02, lilac)
    repeat(c, 32, i => {
      c.rotate(tau / 64)
      if (i % 4 === 0) {
        gem(c, -192, 5, 15, lilac)
        gem(c, -192, 2.4, 7, white, true)
      } else gem(c, -192, 1.6, 3.1, blue, true)
      stroke(c, 'M0 -208V-203M0 -176V-180', lilac, 1)
    })
    repeat(c, 8, () => {
      ring(c, 164, blue, 1.2, -.25, .25)
      gem(c, -164, 3, 3, white, true)
      ring(c, 220, ice, 1, -.18, .18)
    })
  }
  function scripture(c, [white, ice, lilac, blue]) {
    ring(c, 226, ice, 1.85)
    ring(c, 230, blue, .95)
    ring(c, 275, ice, 2.2)
    ring(c, 270, ice, .9)
    alphabet(c, 36, 250, 0, 1.29, ice)
    repeat(c, 36, i => {
      c.rotate(tau / 72)
      if (i % 3 === 0) {
        stroke(c, 'M0 -231V-269', blue, .9)
        shine(c, 250, 10, white)
      } else {
        stroke(c, 'M0 -270V-263M0 -230V-237', ice, 1.05)
        gem(c, -250, 1.6, 2.6, lilac, true)
      }
    })
  }
  function crown(c, [white, ice, lilac, blue]) {
    ring(c, 281, lilac, .9)
    repeat(c, 180, i => {
      if (i % 15 === 0) return
      stroke(c, i % 3 ? 'M0 -289V-293' : 'M0 -283V-293', i % 3 ? blue : ice, i % 3 ? 1 : 1.6)
    })
    repeat(c, 12, i => {
      ring(c, 296, ice, 2, .044, tau / 12 - .044)
      ring(c, 302, blue, .9, .095, tau / 12 - .095)
      stroke(c, 'M-38 -300L-16 -301 0 -316 16 -301 38 -300M-14 -296L0 -282 14 -296', ice, 1.2)
      gem(c, -299, 8, 13, white)
      gem(c, -299, 3.8, 8, lilac, true)
      if (i % 3 === 0) shine(c, 312, 16, white)
      c.rotate(tau / 24)
      shine(c, 302, 7, white)
    })
  }
  function surface(r, scale) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = r * 2 * scale
    return canvas.getContext('2d')
  }
  function bake(draw, r, palette, lite) {
    const scale=lite?1:2
    const ink = surface(r, scale)
    ink.setTransform(scale, 0, 0, scale, scale*r, scale*r)
    ink.lineJoin = ink.lineCap = 'round'
    draw(ink, palette)
    const glow = surface(r, 1)
    glow.drawImage(ink.canvas, 0, 0, r*2, r*2)
    glow.globalCompositeOperation = 'source-in'
    glow.fillStyle = draw === choir ? palette[4] : palette[3]
    glow.fillRect(0, 0, r*2, r*2)
    const bloom = surface(r, 1)
    bloom.globalCompositeOperation = 'lighter'
    for (const blur of lite?[5]:[3, 10]) {
      bloom.filter = `blur(${blur}px)`
      bloom.drawImage(glow.canvas, 0, 0)
    }
    return [ink.canvas, bloom.canvas]
  }
  const colors = [
    ['#ffffff','#c1f6ff','#d3afff','#56afff','#965aff'],
    ['#fffaff','#e6bcff','#ffa7ef','#b75aff','#ed4eff']
  ]
  const layers = [
    [heart, 196, .01, .39, .095],
    [choir, 248, .19, .64, -.145],
    [scripture, 300, .36, .84, .105],
    [crown, 352, .54, 1, -.073]
  ]
  const cache = [[], [], [], []]
  window.GOCSigil = function(ctx, time, reveal, charge, violet, lite=false) {
    if (reveal <= 0) return
    ctx.save()
    const alpha = ctx.globalAlpha
    ctx.globalCompositeOperation = 'lighter'
    const pulse = .5 + .5 * Math.sin(time * 3)
    layers.forEach(([draw, r, start, end, speed], i) => {
      const p = ease(reveal, start, end)
      if (!p) return
      ctx.save()
      ctx.rotate(time * speed + (1 - p) * Math.sign(speed) * .65)
      if (p < 1) {
        const clip = new Path2D()
        if (i === 0) clip.arc(0, 0, 192*p, 0, tau)
        else for (let k = 0; k < 3; k++) {
          const a = tau * (k / 3 - .25)
          clip.moveTo(0, 0)
          clip.arc(0, 0, r, a, a + p*tau/3)
          clip.closePath()
        }
        ctx.clip(clip)
      }
      const power = alpha * ease(p, 0, .11)
      for (let j = 0; j < 2; j++) {
        const weight = power * (j ? violet : 1 - violet)
        if (!weight) continue
        const [ink, bloom] = cache[j+(lite?2:0)][i] ||= bake(draw, r, colors[j], lite)
        ctx.globalAlpha = weight * (.53 + .4 * charge + .065 * pulse)
        ctx.drawImage(bloom, -r, -r, 2*r, 2*r)
        ctx.globalAlpha = weight * (i === 0 ? 1 : .87 + .13 * charge)
        ctx.drawImage(ink, -r, -r, 2*r, 2*r)
      }
      ctx.restore()
    })
    ctx.globalAlpha = alpha * ease(reveal, 0, .17)
    const radius = 38 + 68 * charge + 8 * pulse
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, radius)
    light.addColorStop(0, '#ffffff')
    light.addColorStop(.2, `rgba(${135+120*violet},${215-75*violet},255,.65)`)
    light.addColorStop(1, 'rgba(120,100,255,0)')
    ctx.fillStyle = light
    ctx.fillRect(-radius, -radius, radius*2, radius*2)
    ctx.rotate(-time * .27)
    shine(ctx, 0, 20 + charge * 39 + pulse * 5, '#fff')
    ctx.restore()
  }
})()
