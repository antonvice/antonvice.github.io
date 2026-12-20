(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const compact = matchMedia('(max-width: 700px)')
  const colors = ['#ff679f', '#ffa363', '#ffef79', '#98ff79', '#46ffd1', '#64caff', '#b394ff', '#ff76ed']
  const ink = '#030b14'
  const glyphs = {
    A: [14,17,17,31,17,17,17], N: [17,25,25,21,19,19,17],
    T: [31,4,4,4,4,4,4], O: [14,17,17,17,17,17,14],
    V: [17,17,17,17,17,10,4], I: [31,4,4,4,4,4,31],
    C: [15,16,16,16,16,16,15], E: [31,16,16,30,16,16,31]
  }

  function canvas(parent, className, width, height) {
    const element = document.createElement('canvas')
    element.className = className
    element.width = width
    element.height = height
    element.setAttribute('aria-hidden', 'true')
    parent.prepend(element)
    return element.getContext('2d')
  }

  function rect(ctx, x, y, w, h, color) {
    ctx.fillStyle = color
    ctx.fillRect(Math.round(x), Math.round(y), w, h)
  }

  function wire(ctx, x, y, endX, endY, phase, color) {
    const steps = Math.max(Math.abs(endX - x), Math.abs(endY - y))
    for (let i = 0; i <= steps; i++) {
      const lit = (i + 40 - phase % 40) % 40 < 3
      rect(ctx, x + (endX - x) * i / steps, y + (endY - y) * i / steps, 1, 1, lit ? color : '#397868')
    }
  }

  const sky = canvas(document.body, 'pixel-sky', 1, 1)
  function drawSky(t) {
    const width = Math.ceil(innerWidth / 2)
    const height = Math.ceil(innerHeight / 2)
    if (sky.canvas.width !== width || sky.canvas.height !== height) {
      sky.canvas.width = width
      sky.canvas.height = height
    }
    sky.clearRect(0, 0, width, height)
    // A stationary dot matrix with diagonal bands of light.
    for (let x = 0; x < width; x += 11) {
      for (let y = 0; y < height; y += 11) {
        const pulse = Math.sin((x + y) / 45 - t)
        rect(sky, x, y, 1, 1, pulse > .9 ? '#80ffd572' : '#65a5b837')
      }
    }
    for (let i = 0; i < width * height / 3600; i++) {
      const x = (137 * i + 17) % width
      const y = (83 * i + i * i + 9) % height
      const size = Math.round(3 * Math.max(0, Math.sin(t * 2 + i * 7.7)) ** 6)
      if (!size) continue
      rect(sky, x - size, y, size * 2 + 1, 1, colors[i % 8])
      rect(sky, x, y - size, 1, size * 2 + 1, colors[i % 8])
      rect(sky, x, y, 1, 1, '#fff')
    }
    // Grow constellations along the margins, keeping the header links clear.
    for (const side of [0, 1]) {
      for (let row = 0; row < height / 164; row++) {
        const cycle = (t + row * 2 + side * 3) % 9
        const nodes = []
        sky.globalAlpha = Math.min(compact.matches ? .42 : .85, 9 - cycle)
        for (let i = 0; i < Math.min(8, cycle * 2); i++) {
          const span = compact.matches ? 22 : 105
          const offset = 5 + (i * 37 + row * 19 + side * 29) % span
          const x = side ? width - offset : offset
          const y = row * 164 + 57 + i * 15 + Math.round(4 * Math.sin(i + t))
          const color = colors[(i + row + side) % 8]
          for (const previous of nodes.slice(-2)) {
            wire(sky, ...previous, x, y, Math.floor(t * 22), color)
          }
          nodes.push([x, y])
          rect(sky, x - 2, y - 1, 5, 3, color)
          rect(sky, x - 1, y - 2, 3, 5, color)
          rect(sky, x, y - 1, 1, 1, '#fff')
        }
      }
    }
    sky.globalAlpha = 1
  }

  const banner = canvas(document.querySelector('h1'), 'pixel-banner', 360, 48)
  function drawBanner(t) {
    const width = compact.matches ? 202 : 360
    if (banner.canvas.width !== width) banner.canvas.width = width
    banner.clearRect(0, 0, width, 48)
    const mid = width / 2
    for (let x = 0; x < width; x++) {
      const y = 23 + 6 * Math.sin(x / 17 - t * 2) + 3 * Math.sin(x / 8 + t)
      banner.globalAlpha = .27
      for (let i = 0; i < 4; i++) rect(banner, x, y + i * 2, 1, 2, colors[i + 3])
    }
    banner.globalAlpha = 1
    const phase = Math.floor(t * 22)
    if (!compact.matches) {
      // Four input signals converge on a chip, then fan out into a network.
      for (let i = 0; i < 4; i++) {
        const x = 6 + i % 2 * 19
        const y = i < 2 ? 7 : 27
        wire(banner, x + 12, y + 6, 63, 24, phase, colors[i * 2])
        rect(banner, x, y, 14, 14, colors[i * 2])
        rect(banner, x + 1, y + 1, 12, 12, ink)
        if (i === 0) {
          rect(banner, x + 3, y + 2, 8, 10, '#e2f7ee')
          for (let j = 0; j < 1 + phase % 32 / 8; j++) rect(banner, x + 4, y + 3 + j * 2, 6, 1, '#437478')
        } else if (i === 1) {
          rect(banner, x + 3, y + 3, 2, 2, '#ffef79')
          for (let j = 0; j < 10; j++) {
            const height = 7 - Math.abs(j - 6)
            rect(banner, x + 2 + j, y + 12 - height, 1, height, '#46ffd1')
          }
        } else if (i === 2) {
          for (let j = 0; j < 5; j++) {
            const height = 2 + Math.round(6 * Math.abs(Math.sin(t * 3 + j)))
            rect(banner, x + 2 + j * 2, y + 11 - height, 1, height, '#ff76ed')
          }
        } else {
          for (let j = -4; j <= 4; j++) rect(banner, x + 5, y + 7 + j, 6 - Math.abs(j), 1, '#fff')
          rect(banner, x + 2, y + 12, 1 + phase % 10, 1, '#ff679f')
        }
      }
      for (let i = 0; i < 4; i++) {
        rect(banner, 54 + i * 2, 14 + i * 2, 21 - 4 * i, 21 - 4 * i,
          i % 2 ? ink : colors[(i + Math.floor(t * 3)) % 8])
      }
      for (let i = 0; i < 4; i++) rect(banner, 61 + i % 2 * 4, 21 + Math.floor(i / 2) * 4, 3, 3, colors[i * 2])
      const nodes = [[287,23],[303,8],[306,38],[322,22],[339,6],[349,31],[329,41]]
      const count = Math.min(nodes.length, 1 + Math.floor(t % 6 * 2))
      nodes.slice(0, count).forEach(([x,y], i) => {
        for (const j of [i - 2, i - 1]) {
          if (j >= 0) wire(banner, ...nodes[j], x, y, phase, colors[i])
        }
      })
      nodes.slice(0, count).forEach(([x,y], i) => {
        rect(banner, x - 3, y - 2, 7, 5, colors[i])
        rect(banner, x - 2, y - 3, 5, 7, colors[i])
        rect(banner, x - 1, y - 2, 2, 1, '#fff')
        const radius = Math.floor((t % 6 - i / 2) * 10)
        if (radius >= 4 && radius <= 9) {
          for (const direction of [-1, 1]) {
            rect(banner, x + direction * radius, y, 1, 1, colors[i])
            rect(banner, x, y + direction * radius, 1, 1, colors[i])
          }
        }
      })
    }
    for (const shadow of [true, false]) {
      Array.from('ANTON VICE').forEach((letter, i) => {
        const top = 12 + 2 * Math.sin(t * 3 - i * .75)
        glyphs[letter]?.forEach((row, y) => {
          for (let x = 0; x < 5; x++) {
            if (!(row & (16 >> x))) continue
            const left = mid - 88 + i * 18 + x * 3
            const color = colors[(i + Math.floor((y + t * 5) / 3)) % 8]
            if (shadow) rect(banner, left - 1, top + y * 3 - 1, 6, 7, ink)
            else {
              rect(banner, left, top + y * 3, 3, 3, color)
              if (y === 0) rect(banner, left, top, 3, 1, '#fffbd8')
            }
          }
        })
      })
    }
  }

  const strips = Array.from(document.querySelectorAll('h2:not(.shelf h2)'), heading =>
    canvas(heading, 'pixel-strip', 66, 11))
  function drawStrip(ctx, t, index) {
    ctx.clearRect(0, 0, 66, 11)
    for (let x = 0; x < 66; x += 3) {
      const wave = Math.sin(x * .23 + t * 4 + index) * Math.cos(t + x * .07)
      const height = Math.round(Math.abs(wave) * 4)
      const color = colors[Math.floor(x / 9 + t * 2 + index) % 8]
      if (index % 2) rect(ctx, x, 5 + wave * 4, 2, 2, color)
      else rect(ctx, x, 5 - height, 2, 1 + height * 2, color)
    }
  }

  const rain = Array.from(document.querySelectorAll('.shelf'), section =>
    canvas(section, 'code-rain', 1, 1))
  const symbols = '0123456789アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホ'
  function drawRain(ctx, t) {
    const { clientWidth: width, clientHeight: height } = ctx.canvas
    if (ctx.canvas.width !== width || ctx.canvas.height !== height) {
      ctx.canvas.width = width
      ctx.canvas.height = height
    }
    ctx.clearRect(0, 0, width, height)
    ctx.font = 'bold 13px monospace'
    const rows = Math.ceil(height / 16)
    for (let col = 0; col * 15 < width; col++) {
      const seed = col * 173 + col * col * 37
      const speed = 3 + seed % 7
      const head = Math.floor(t * speed + seed / 11)
      const period = 21 + seed % 13
      for (let row = 0; row <= rows; row++) {
        const age = ((head - row) % period + period) % period
        if (age >= 17) continue
        ctx.globalAlpha = (1 - age / 17) * (col % 3 ? .85 : .48)
        ctx.fillStyle = age === 0 ? '#d9ffe4' : '#23ff66'
        const symbol = (seed + row * 71 + Math.floor((head - age) / period)) % symbols.length
        ctx.fillText(symbols[symbol], col * 15, row * 16 + 12)
      }
    }
    ctx.globalAlpha = 1
  }

  const visible = new Set()
  let frame
  let last = -100
  function render(now) {
    if (now - last >= 48 || motion.matches) {
      const t = motion.matches ? 4 : now / 1000
      drawSky(t)
      if (last < 0 || Math.floor(now / 100) !== Math.floor(last / 100)) {
        rain.forEach((ctx, index) => {
          if (visible.has(ctx.canvas)) drawRain(ctx, t + index * 17)
        })
      }
      if (visible.has(banner.canvas)) drawBanner(t)
      strips.forEach((ctx, i) => {
        if (visible.has(ctx.canvas)) drawStrip(ctx, t, i)
      })
      last = now
    }
    if (!motion.matches) frame = requestAnimationFrame(render)
  }
  function refresh() {
    cancelAnimationFrame(frame)
    last = -100
    render(performance.now())
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) visible.add(entry.target)
      else visible.delete(entry.target)
    }
    refresh()
  })
  for (const ctx of [banner, ...strips, ...rain]) observer.observe(ctx.canvas)
  const sizeObserver = new ResizeObserver(refresh)
  for (const ctx of rain) sizeObserver.observe(ctx.canvas)
  motion.addEventListener('change', refresh)
  compact.addEventListener('change', refresh)
  window.addEventListener('resize', refresh)
})()
