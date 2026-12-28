// Synthetic plates for the four fields. These are illustrations, never sensor data.
// The renderer sees only a field index and a clarity supplied by the caller.
var drawSky = (() => {
  const N = 672, U = 224, TAU = Math.PI * 2
  const plates = new Array(4)
  const square = x => x * x
  const bell = x => Math.exp(-x * x)
  const smooth = x => x * x * (3 - 2 * x)
  const lerp = (a, b, f) => a + f * (b - a)
  const clamp = x => Math.max(0, Math.min(1, x))

  function seed(value) {
    let n = value | 0
    return () => {
      n ^= n << 13
      n ^= n >>> 17
      n ^= n << 5
      return (n >>> 0) / 4294967296
    }
  }

  const noiseSeed = seed(87019)
  const lattice = Float32Array.from({ length: 65536 }, () => noiseSeed() * 2 - 1)
  function noise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y)
    const a = smooth(x - ix), b = smooth(y - iy)
    const left = ix & 255, right = (ix + 1) & 255
    const top = (iy & 255) << 8, bottom = ((iy + 1) & 255) << 8
    return lerp(lerp(lattice[top + left], lattice[top + right], a),
      lerp(lattice[bottom + left], lattice[bottom + right], a), b)
  }

  // Successive octaves rotate to hide the square lattice in the gas filaments.
  function cloud(x, y, octaves) {
    let sum = 0, scale = .55
    for (let k = 0; k < octaves; k++) {
      sum += scale * noise(x, y)
      const next = 1.64 * x - 1.27 * y + 32
      y = 1.27 * x + 1.64 * y - 11
      x = next
      scale *= .57
    }
    return sum
  }

  function surface(size) {
    const node = document.createElement('canvas')
    node.width = node.height = size
    return node.getContext('2d')
  }

  // Intensity of a star image is concentrated in the central disc, with long
  // faint streaks from a four-vane support. Precompute each spectral tint once.
  const stamps = new Map()
  function starStamp(tint) {
    if (stamps.has(tint)) return stamps.get(tint)
    const ctx = surface(128)
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [pos, color] of [[0,'#ffffff'], [.045,'#ffffff'], [.085,tint+'ce'],
      [.14,tint+'59'], [.26,tint+'24'], [.5,tint+'0b'], [1,tint+'00']]) {
      gradient.addColorStop(pos, color)
    }
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
    ctx.translate(64, 64)
    for (let axis = 0; axis < 4; axis++) {
      const streak = ctx.createLinearGradient(0, 0, 64, 0)
      streak.addColorStop(0, '#ffffffed')
      streak.addColorStop(.26, tint+'88')
      streak.addColorStop(1, tint+'00')
      ctx.fillStyle = streak
      ctx.beginPath()
      ctx.moveTo(0, -1.35)
      ctx.lineTo(64, 0)
      ctx.lineTo(0, 1.35)
      ctx.fill()
      ctx.rotate(Math.PI / 2)
    }
    stamps.set(tint, ctx.canvas)
    return ctx.canvas
  }

  function star(ctx, x, y, size, tint, alpha = 1) {
    const cx = N / 2 + U * x, cy = N / 2 + U * y
    ctx.globalAlpha = alpha
    if (size > 4) {
      ctx.drawImage(starStamp(tint), cx - size / 2, cy - size / 2, size, size)
    } else {
      ctx.fillStyle = tint
      ctx.fillRect(cx - size / 2, cy - size / 2, size, size)
    }
  }

  function background(ctx, rng) {
    ctx.globalCompositeOperation = 'lighter'
    const tints = ['#accdff', '#c5dfff', '#ffe5c8', '#f4f4ff']
    for (let i = 0; i < 1950; i++) {
      const radius = rng()
      star(ctx, rng() * 3 - 1.5, rng() * 3 - 1.5,
        i < 125 ? 9 + 23 * radius * radius : .6 + 1.55 * radius ** 3,
        tints[Math.floor(rng() * tints.length)], .22 + rng() * .75)
    }
    for (const [x, y, size, tint] of [[-.79,-.61,53,'#c3dbff'], [.76,.58,45,'#ffe0ad'],
      [-.88,.42,34,'#bed4ff'], [.52,-.8,41,'#d1caff'], [.94,-.27,32,'#9ccaff']]) {
      star(ctx, x + rng() * .2 - .1, y + rng() * .2 - .1, size, tint)
    }
  }

  function render(field) {
    const rng = seed(76097 + field * 743)
    const base = surface(N), light = surface(N)
    const dark = base.createImageData(N, N), emission = light.createImageData(N, N)
    const p = dark.data, q = emission.data
    for (let row = 0; row < N; row++) {
      const y = (row + .5 - N / 2) / U
      for (let col = 0; col < N; col++) {
        const x = (col + .5 - N / 2) / U, i = (row * N + col) * 4
        const r2 = x*x + y*y
        const n = cloud(3.8*x + field * 7, 3.8*y + 4, 5)
        const haze = (1 + n) * Math.exp(-.78 * r2)
        const grain = (rng() + rng() - 1) * 9
        p[i] = 3 + 7*haze + grain
        p[i+1] = 8 + 12*haze + grain
        p[i+2] = 18 + 23*haze + 1.3*grain
        p[i+3] = 255
        q[i+3] = 255
        if (r2 > 1.96) continue
        const fine = cloud(19*x + 7, 19*y - 3, 4)
        const texture = clamp(.64 + fine * .55 + grain * .03)
        const edge = smooth(clamp((1.96 - r2) * 1.4))
        let red, green, blue
        if (field === 0) {
          // Tilted two-arm log spiral with a warm bulge and a broken dust lane.
          const a = .878*x - .479*y, b = (.479*x + .878*y) / .61
          const r = Math.sqrt(a*a + b*b)
          const phase = 2 * (Math.atan2(b, a) - 2.95 * Math.log(.18 + r)) + .68*n + .31*fine
          const arm = Math.exp(3.7 * (Math.cos(phase) - 1))
          const dust = Math.exp(6 * (Math.cos(phase + .87) - 1))
          const body = Math.exp(-2.38*r) * smooth(clamp((1.3 - r) * 2.7))
          const disk = body * (.53 + .55*texture + .29*n) * (1 - .78*dust)
          const fire = arm * texture * body * (1 + n * .68)
          const core = 1.48 * Math.exp(-9 * Math.sqrt(a*a + .61*b*b))
          const hot = smooth(clamp((r - .23) * 2.25))
          red = 216*disk + 340*core + (525 - hot*290)*fire
          green = 112*disk + 247*core + (318 + hot*30)*fire
          blue = 44*disk + 149*core + (133 + hot*536)*fire
        } else if (field === 1) {
          // A turbulent, folded sheet of gas with bright ionized ridges.
          const a = .81*x - .586*y, b = .586*x + .81*y
          const warp = cloud(2.15*x + 17, 2.15*y - 5, 7)
          const fold = b + .24*Math.sin(4.75*a + warp) + .56*warp + .17*n + .04*fine
          const w = bell(a * 1.14) * (.74 + .75*texture + .27*n)
          const electric = w * (bell(fold * 19) + .43 * bell((fold + .11 + .05*n)*40))
          const gas = w * (.75*bell((fold + .11)*4.3) + .29*bell((fold + .35)*3.1))
          const fog = Math.exp(-1.85*r2) * square(.78 + n + fine*.32)
          const dust = w * bell((fold - .23 + n*.23) * 8)
          red = 12*gas + 74*electric + 13*fog + 53*dust
          green = 103*gas + 126*electric + 33*fog + 29*dust
          blue = 156*gas + 71*electric + 84*fog + 22*dust
        } else if (field === 2) {
          // Expanding, ragged shells surrounding a small blue-white core.
          const a = .92*x + .392*y, b = (-.392*x + .92*y)*1.29
          const theta = Math.atan2(b, a)
          const r = Math.sqrt(a*a+b*b) * (1 + .1*n + .053*fine + .03*Math.cos(5*theta))
          const rim = bell((r-.641)*9.5) * (1 + .6*n) * (.47 + texture)
          const sheath = (bell((r-.79)*33) + bell((r-.91)*24)*.37) * texture
          const gas = bell((r-.484)*11) * (.62 + texture)
          const halo = (.75 + n + .26*fine) * bell(r * 1.16)
          red = 200*rim + 119*sheath + 53*gas + 72*halo
          green = 41*rim + 18*sheath + 124*gas + 40*halo
          blue = 106*rim + 56*sheath + 167*gas + 146*halo
        } else {
          const r = Math.sqrt(r2)
          const envelope = (1 + n*.33 + fine*.23) * Math.exp(-3.7*r)
          const heart = bell(r*6.6)
          red = 137*envelope + 105*heart
          green = 85*envelope + 98*heart
          blue = 241*envelope + 111*heart
        }
        q[i] = red*edge
        q[i+1] = green*edge
        q[i+2] = blue*edge
      }
    }
    base.putImageData(dark, 0, 0)
    light.putImageData(emission, 0, 0)
    background(base, rng)
    light.globalCompositeOperation = 'lighter'
    if (field === 0) {
      for (let k = 0; k < 5100; k++) {
        const r = .12 + rng() * 1.05
        const theta = 2.95 * Math.log(.18 + r) + (k%2)*Math.PI + (rng()+rng()-1)*.54
        const a = r*Math.cos(theta), b = .61*r*Math.sin(theta)
        star(light, .878*a + .479*b, -.479*a + .878*b,
          k < 120 ? 10 + rng()*17 : .65 + rng()**2*1.37,
          r < .5 ? '#ffe0a8' : '#afcbff', (.15 + .55*rng()) * clamp((1.18 - r)*2))
      }
    } else if (field === 1) {
      star(light, -.17, -.11, 102, '#c2faff')
      star(light, .22, -.32, 68, '#a8dfff')
      star(light, -.23, -.035, 45, '#e3ffff')
      star(light, .38, .18, 43, '#ffd1ae')
    } else if (field === 2) {
      star(light, 0, 0, 95, '#a6ebff')
    } else {
      const tints = ['#b5bfff','#efcbff','#ffe2a2','#e8f4ff']
      for (let k = 0; k < 5200; k++) {
        const radius = 1.18 * rng() ** 1.76, angle = rng() * TAU
        star(light, Math.cos(angle) * radius, Math.sin(angle) * radius,
          k < 290 ? 11 + rng()**2*30 : .58 + rng()**2*2.58,
          tints[k%4], (.35 + .65*rng()) * clamp((1.18-radius) * 1.4))
      }
      star(light, -.26, .13, 63, '#ffdab1')
      star(light, .33, -.28, 71, '#cfbbff')
    }
    return [base.canvas, light.canvas]
  }

  return function drawSky(canvas, field, clarity) {
    const ctx = canvas.getContext('2d')
    const w = canvas.width, h = canvas.height
    if (!w || !h) return
    const [base, light] = plates[field] || (plates[field] = render(field))
    const size = Math.max(Math.max(w, h), Math.min(w, h)*1.5)
    const x = (w - size)*.5, y = (h - size)*.5
    ctx.save()
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(base, x, y, size, size)
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = .048 + .952 * clamp(clarity) ** 1.65
    ctx.drawImage(light, x, y, size, size)
    ctx.restore()
  }
})()
