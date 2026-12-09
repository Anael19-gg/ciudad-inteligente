import * as THREE from 'three'

function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function createWindowTexture(seed = 7, warmth = 0.18): THREE.CanvasTexture {
  const width = 256
  const height = 512
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const rng = mulberry32(seed)

  ctx.fillStyle = '#070e14'
  ctx.fillRect(0, 0, width, height)

  const cols = 6
  const rows = 18
  const padX = 7
  const padY = 6
  const cellW = width / cols
  const cellH = height / rows

  for (let row = 0; row < rows; row += 1) {
    // Whole-floor office lighting coherence
    const floorActivity = 0.25 + rng() * 0.5
    for (let col = 0; col < cols; col += 1) {
      const x = col * cellW + padX
      const y = row * cellH + padY
      const w = cellW - padX * 2
      const h = cellH - padY * 1.45
      const lit = rng() < floorActivity
      if (!lit) {
        ctx.fillStyle = rng() < 0.45 ? '#0b161f' : '#081018'
        ctx.fillRect(x, y, w, h)
        // Subtle reflected sky sheen on dark glass
        if (rng() < 0.35) {
          const g = ctx.createLinearGradient(x, y, x, y + h)
          g.addColorStop(0, 'rgba(72, 108, 128, 0.14)')
          g.addColorStop(1, 'rgba(10, 20, 28, 0)')
          ctx.fillStyle = g
          ctx.fillRect(x, y, w, h)
        }
        continue
      }

      const warm = rng() < warmth
      const intensity = 0.36 + rng() * 0.58
      const grad = ctx.createLinearGradient(x, y, x, y + h)
      if (warm) {
        grad.addColorStop(0, `rgba(255, 232, 192, ${intensity})`)
        grad.addColorStop(0.55, `rgba(255, 204, 146, ${intensity * 0.82})`)
        grad.addColorStop(1, `rgba(180, 126, 82, ${intensity * 0.45})`)
      } else {
        grad.addColorStop(0, `rgba(226, 242, 250, ${intensity})`)
        grad.addColorStop(0.55, `rgba(190, 218, 232, ${intensity * 0.78})`)
        grad.addColorStop(1, `rgba(116, 152, 170, ${intensity * 0.42})`)
      }
      ctx.fillStyle = grad
      ctx.fillRect(x, y, w, h)

      // Interior ceiling strip glow
      ctx.fillStyle = warm ? 'rgba(255, 246, 224, 0.5)' : 'rgba(240, 252, 255, 0.45)'
      ctx.fillRect(x + 2, y + 1, w - 4, 2.5)

      // Occasional Venetian blinds or interior silhouette
      if (rng() < 0.32) {
        ctx.fillStyle = 'rgba(6, 12, 18, 0.42)'
        ctx.fillRect(x, y, w, h * (0.28 + rng() * 0.32))
      } else if (rng() < 0.25) {
        ctx.fillStyle = 'rgba(6, 12, 18, 0.35)'
        ctx.fillRect(x, y + h * 0.52, w, h * 0.22)
      }

      // Fine vertical window mullion
      ctx.fillStyle = 'rgba(8, 14, 20, 0.55)'
      ctx.fillRect(x + w * 0.5 - 0.8, y, 1.6, h)
    }
  }

  // Floor slab shadow bands
  ctx.fillStyle = 'rgba(3, 8, 12, 0.84)'
  for (let row = 0; row < rows; row += 1) {
    ctx.fillRect(0, row * cellH + cellH - 3.5, width, 3.5)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function createGlowTexture(inner = 'rgba(255,255,255,1)', outer = 'rgba(255,255,255,0)'): THREE.CanvasTexture {
  const size = 256
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, inner)
  gradient.addColorStop(0.28, 'rgba(255,255,255,0.55)')
  gradient.addColorStop(0.65, 'rgba(255,255,255,0.12)')
  gradient.addColorStop(1, outer)
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export function createAsphaltTexture(): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const rng = mulberry32(31)

  ctx.fillStyle = '#20292f'
  ctx.fillRect(0, 0, size, size)

  // Subtle tire-wear longitudinal tracks
  const tracks = [size * 0.24, size * 0.36, size * 0.64, size * 0.76]
  for (const ty of tracks) {
    const g = ctx.createLinearGradient(0, ty - 22, 0, ty + 22)
    g.addColorStop(0, 'rgba(12, 16, 20, 0)')
    g.addColorStop(0.5, 'rgba(12, 16, 20, 0.24)')
    g.addColorStop(1, 'rgba(12, 16, 20, 0)')
    ctx.fillStyle = g
    ctx.fillRect(0, ty - 22, size, 44)
  }

  // Fine mineral aggregate speckle
  for (let i = 0; i < 9500; i += 1) {
    const value = 28 + Math.floor(rng() * 44)
    const alpha = 0.08 + rng() * 0.32
    ctx.fillStyle = `rgba(${value}, ${value + 4}, ${value + 8}, ${alpha})`
    const s = rng() < 0.75 ? 1.5 : 2.5
    ctx.fillRect(rng() * size, rng() * size, s, s)
  }

  // Subtle micro tar seams
  ctx.strokeStyle = 'rgba(10, 14, 18, 0.28)'
  ctx.lineWidth = 1.2
  for (let i = 0; i < 6; i += 1) {
    let x = rng() * size
    let y = rng() * size
    ctx.beginPath()
    ctx.moveTo(x, y)
    for (let seg = 0; seg < 6; seg += 1) {
      x += (rng() - 0.5) * 48
      y += (rng() - 0.5) * 48
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(40, 4)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

export function createSolarTexture(): THREE.CanvasTexture {
  const w = 256
  const h = 256
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')!

  const grad = ctx.createLinearGradient(0, 0, w, h)
  grad.addColorStop(0, '#071426')
  grad.addColorStop(0.5, '#0c2240')
  grad.addColorStop(1, '#061120')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  ctx.strokeStyle = 'rgba(130, 188, 255, 0.5)'
  ctx.lineWidth = 2
  const cols = 6
  const rows = 4
  for (let i = 1; i < cols; i += 1) {
    ctx.beginPath()
    ctx.moveTo((i * w) / cols, 0)
    ctx.lineTo((i * w) / cols, h)
    ctx.stroke()
  }
  for (let i = 1; i < rows; i += 1) {
    ctx.beginPath()
    ctx.moveTo(0, (i * h) / rows)
    ctx.lineTo(w, (i * h) / rows)
    ctx.stroke()
  }

  // Fine photovoltaic busbars
  ctx.strokeStyle = 'rgba(165, 212, 255, 0.16)'
  ctx.lineWidth = 1
  for (let i = 0; i < w; i += 8) {
    ctx.beginPath()
    ctx.moveTo(i, 0)
    ctx.lineTo(i, h)
    ctx.stroke()
  }

  ctx.strokeStyle = 'rgba(185, 215, 235, 0.35)'
  ctx.lineWidth = 8
  ctx.strokeRect(4, 4, w - 8, h - 8)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  return texture
}

export function createFacadeTexture(seed = 3, base = '#6b777c'): THREE.CanvasTexture {
  const width = 256
  const height = 512
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  const rng = mulberry32(seed)

  ctx.fillStyle = base
  ctx.fillRect(0, 0, width, height)

  // Subtle concrete/cladding grain
  for (let i = 0; i < 1600; i += 1) {
    const shade = rng() < 0.5 ? 255 : 0
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${0.02 + rng() * 0.035})`
    ctx.fillRect(rng() * width, rng() * height, 2, 2)
  }

  const cols = 5
  const rows = 16
  const cellW = width / cols
  const cellH = height / rows

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      const x = col * cellW + 7
      const y = row * cellH + 6
      const w = cellW - 14
      const h = cellH - 12
      const glass = rng() < 0.48

      if (glass) {
        const g = ctx.createLinearGradient(x, y, x, y + h)
        g.addColorStop(0, rng() < 0.4 ? 'rgba(30, 48, 58, 0.94)' : 'rgba(54, 74, 86, 0.86)')
        g.addColorStop(1, 'rgba(20, 32, 40, 0.92)')
        ctx.fillStyle = g
      } else {
        ctx.fillStyle = 'rgba(78, 92, 98, 0.72)'
      }
      ctx.fillRect(x, y, w, h)

      // Recessed frame shadow
      ctx.strokeStyle = 'rgba(18, 26, 32, 0.65)'
      ctx.lineWidth = 1.5
      ctx.strokeRect(x, y, w, h)

      // Top glass reflection highlight
      if (glass && rng() < 0.55) {
        ctx.fillStyle = 'rgba(198, 220, 230, 0.22)'
        ctx.fillRect(x + 2, y + 2, w - 4, 3)
      }

      // Vertical mullion
      if (rng() < 0.6) {
        ctx.fillStyle = 'rgba(22, 32, 38, 0.55)'
        ctx.fillRect(x + w / 2 - 0.75, y, 1.5, h)
      }

      // Architectural window sill highlight
      ctx.fillStyle = 'rgba(175, 192, 198, 0.26)'
      ctx.fillRect(x - 1, y + h + 0.5, w + 2, 2)
    }

    // Horizontal spandrel slab with ambient occlusion gradient
    const slabY = row * cellH + cellH - 4
    ctx.fillStyle = 'rgba(20, 28, 34, 0.56)'
    ctx.fillRect(0, slabY, width, 4)
    ctx.fillStyle = 'rgba(210, 224, 230, 0.1)'
    ctx.fillRect(0, slabY - 1.5, width, 1.5)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

/**
 * Procedural Star Wars weathered durasteel hull plating texture (color + bump)
 * inspired by ILM studio filming miniatures (Millennium Falcon / X-Wing).
 */
export function createHullPlatingTextures(seed = 77): {
  map: THREE.CanvasTexture
  bumpMap: THREE.CanvasTexture
} {
  const size = 512
  const colorCanvas = document.createElement('canvas')
  colorCanvas.width = size
  colorCanvas.height = size
  const ctx = colorCanvas.getContext('2d')!

  const bumpCanvas = document.createElement('canvas')
  bumpCanvas.width = size
  bumpCanvas.height = size
  const bctx = bumpCanvas.getContext('2d')!

  const rng = mulberry32(seed)

  // Warm off-white / light weathered gray durasteel base
  ctx.fillStyle = '#c9cbc4'
  ctx.fillRect(0, 0, size, size)
  bctx.fillStyle = '#888888'
  bctx.fillRect(0, 0, size, size)

  // Asymmetric hull armor plates
  const grid = 8
  const step = size / grid
  for (let gx = 0; gx < grid; gx += 1) {
    for (let gy = 0; gy < grid; gy += 1) {
      const px = gx * step
      const py = gy * step
      const pw = step * (rng() < 0.25 ? 2 : 1)
      const ph = step * (rng() < 0.25 ? 2 : 1)

      const shade = 186 + Math.floor((rng() - 0.5) * 32)
      const warmShift = Math.floor((rng() - 0.35) * 10)
      ctx.fillStyle = `rgb(${shade + warmShift}, ${shade + Math.floor(warmShift * 0.6)}, ${shade - 4})`
      ctx.fillRect(px + 1, py + 1, pw - 2, ph - 2)

      // Occasional weathered slate or muted oxide red accent panel
      const accentRoll = rng()
      if (accentRoll < 0.06) {
        ctx.fillStyle = 'rgba(138, 68, 56, 0.55)'
        ctx.fillRect(px + 3, py + 3, pw - 6, ph - 6)
      } else if (accentRoll < 0.14) {
        ctx.fillStyle = 'rgba(104, 114, 112, 0.42)'
        ctx.fillRect(px + 2, py + 2, pw - 4, ph - 4)
      }

      // Panel seam groove
      ctx.strokeStyle = 'rgba(42, 46, 44, 0.62)'
      ctx.lineWidth = 1.6
      ctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1)

      // Matching bump elevation & recessed seam
      const bVal = 128 + Math.floor((rng() - 0.5) * 38)
      bctx.fillStyle = `rgb(${bVal}, ${bVal}, ${bVal})`
      bctx.fillRect(px + 2, py + 2, pw - 4, ph - 4)
      bctx.strokeStyle = '#262626'
      bctx.lineWidth = 2.2
      bctx.strokeRect(px + 0.5, py + 0.5, pw - 1, ph - 1)

      // Subtle corner rivets
      if (rng() < 0.65) {
        bctx.fillStyle = '#d8d8d8'
        ctx.fillStyle = 'rgba(60, 64, 62, 0.4)'
        const corners = [
          [px + 5, py + 5],
          [px + pw - 6, py + 5],
          [px + 5, py + ph - 6],
          [px + pw - 6, py + ph - 6],
        ]
        for (const [rx, ry] of corners) {
          ctx.fillRect(rx, ry, 1.5, 1.5)
          bctx.fillRect(rx, ry, 2, 2)
        }
      }
    }
  }

  // Oil streaks, blast scorching, and atmospheric grime
  for (let i = 0; i < 42; i += 1) {
    const sx = rng() * size
    const sy = rng() * size
    const r = 8 + rng() * 28
    const g = ctx.createRadialGradient(sx, sy, 1, sx, sy, r)
    g.addColorStop(0, 'rgba(38, 36, 32, 0.34)')
    g.addColorStop(0.5, 'rgba(62, 58, 52, 0.14)')
    g.addColorStop(1, 'rgba(62, 58, 52, 0)')
    ctx.fillStyle = g
    ctx.fillRect(sx - r, sy - r, r * 2, r * 2)
  }

  // Micro surface grain
  for (let i = 0; i < 3600; i += 1) {
    const shade = rng() < 0.5 ? 255 : 28
    ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, ${0.025 + rng() * 0.045})`
    ctx.fillRect(rng() * size, rng() * size, 1.5, 1.5)
  }

  const map = new THREE.CanvasTexture(colorCanvas)
  map.wrapS = THREE.RepeatWrapping
  map.wrapT = THREE.RepeatWrapping
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8

  const bumpMap = new THREE.CanvasTexture(bumpCanvas)
  bumpMap.wrapS = THREE.RepeatWrapping
  bumpMap.wrapT = THREE.RepeatWrapping
  bumpMap.anisotropy = 8

  return { map, bumpMap }
}

export function randomBetween(seed: number) {
  const rng = mulberry32(seed)
  return (min: number, max: number) => min + rng() * (max - min)
}
