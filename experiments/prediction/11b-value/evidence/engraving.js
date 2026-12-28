// Three decorative intaglio plates. All coordinates are local to the stamp.
// The ornament has no IDs so impressions can appear more than once on a page.
window.pressPlate = (() => {
  'use strict'

  const paper = '#fff2d8'
  const ink = 'currentColor'
  const colors = ['#a53d28', '#126456', '#34343c']
  const pi = Math.PI
  const repeat = (count, draw) => Array.from({length:count}, (_, i) => draw(i)).join('')
  const path = (d, fill = 'none', width = 1, stroke = ink, opacity = 1) =>
    `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`
  const oval = (x,y,rx,ry,fill = 'none',width = 1,stroke = ink) =>
    `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`
  const group = (transform, content) => `<g transform="${transform}">${content}</g>`
  const mirror = side => side + group('scale(-1 1)', side)
  const four = quarter => mirror(quarter + group('scale(1 -1)', quarter))
  const point = (x,y) => +x.toFixed(1) + ' ' + +y.toFixed(1)
  const plot = (count, getPoint) => 'M' + repeat(count + 1, i =>
    (i ? 'L' : '') + getPoint(i/count))

  // A perforation follows the paper silhouette, including in the shadow.
  const edge = 'M5 5' +
    'h2a3 3 0 0 0 6 0h2'.repeat(29) +
    'v2a3 3 0 0 0 0 6v2'.repeat(19) +
    'h-2a3 3 0 0 0 -6 0h-2'.repeat(29) +
    'v-2a3 3 0 0 0 0 -6v-2'.repeat(19) + 'Z'

  function border() {
    const rose = oval(0,0,11,11,paper,1.2) + oval(0,0,9.2,9.2,ink) +
      repeat(12, i => group('rotate(' + i*30 + ')',
        path('M0 -1Q-4 -5 0 -8.7Q4 -5 0 -1', 'none', .65, paper))) +
      oval(0,0,2.7,2.7,paper,0) + oval(0,0,1.4,1.4,ink,0)
    const scroll = n => repeat(n, i => group('translate(' + (i*10) + ' 0)',
      path('M-5 0Q0 -6.8 5 0Q0 6.8 -5 0M-5 -3.2L5 3.2M-5 3.2L5 -3.2','none',.58,paper) +
      oval(0,0,1,1,paper,0)))
    return path('M-138 -88H138V88H-138Z',ink,1.1) +
      path('M-136 -86H136V86H-136ZM-124 -74H124V74H-124Z','none',.9,paper) +
      path('M-134 -84H134V84H-134ZM-126 -76H126V76H-126Z','none',.5,paper) +
      four(group('translate(5 80)',scroll(12)) +
        group('translate(130 5) rotate(90)',scroll(7)) +
        group('translate(128 78)',rose))
  }

  function field() {
    // Fine rays and concentric ellipses in the field behind the specimen.
    const rays = repeat(120,i => {
      const a = pi * i/60
      const x = Math.cos(a), y = Math.sin(a)
      return 'M' + point(115*x,65*y) + 'L' + point(23*x,13*y)
    })
    const waves = repeat(23,i => {
      const y = i * 2.7 + 2.6
      const x = 115*Math.sqrt(1-(y/65)**2)
      return 'M' + point(-x,y) + 'q' + point(x*.5,-1.6) + ' ' + point(x,0) +
        't' + point(x,0)
    })
    const scroll = path('M53 67Q106 53 112 27Q120 14 120 32V68Z',paper,.6,paper) +
      path('M59 67C78 61 93 65 108 48C117 38 110 29 117 27' +
        'M74 67Q95 62 100 55Q116 38 118 55Q119 64 107 64Q98 63 103 56Q110 51 112 56' +
        'M94 66Q106 63 110 66M117 34Q116 40 119 48','none',1.25) +
      path('M72 64Q86 60 98 53Q93 61 72 64M90 66Q96 64 101 57Q101 67 90 66' +
        'M112 49Q114 42 118 47Q116 45 112 49M115 66L120 60V66Z',ink,.5) +
      oval(108,58,2.4,2.4,ink,0)
    return four(scroll) + oval(0,0,120,70,paper,.9) +
      oval(0,0,118,68,'none',1.6) + oval(0,0,115.5,65.5,'none',.6) +
      path(rays,'none',.42,ink,.28) +
      path(waves,'none',.48,ink,.31) + group('scale(1 -1)',path(waves,'none',.48,ink,.31))
  }

  function dragonfly() {
    function wing(front) {
      // Interpolate between the leading and trailing edges for the cross veins.
      function at(u,v) {
        const arc = Math.sin(pi*u)
        const mid = front ? -26-17*u+4*arc : -16+35*u+8*arc
        const chord = front ? 33*arc**.63*(.6+.52*u) : 38*arc**.66*(1.12-.44*u)
        return point(4+(front ? 100 : 94)*u, mid+(v-.5)*chord)
      }
      const line = v => plot(26,u => at(u,v))
      const outline = line(0) + 'L' + plot(26,u => at(1-u,1)).slice(1) + 'Z'
      const cells = repeat(5, k => repeat(15, i => {
        const a = (i+1)/16
        const shift = j => .016*Math.sin(i*.9+j*3.1) + .009*(j-2)
        return 'M'+at(a+shift(k), k/5)+'L'+at(a+shift(k+1),(k+1)/5)
      }))
      return path(outline,paper,1.4) +
        path(cells,'none',.49,ink,.92) +
        path(line(.2)+line(.4)+line(.6)+line(.8),'none',.73) +
        path(line(.07),'none',1.1) +
        path('M'+at(.72,.03)+'L'+at(.83,.03)+'L'+at(.84,.2)+'L'+at(.71,.2)+'Z',ink,.6) +
        path('M'+at(0,.5)+'L'+at(.24,.64)+'L'+at(.11,.24)+'Z',ink,.4)
    }
    const legs = path('M6 -32L11 -43L21 -46L24 -52M6 -24L18 -20L24 -30L31 -29' +
      'M6 -13L14 1L17 4L15 11L25 16','none',1.55)
    const abdomen = repeat(9,i => {
      const w = [4,3,2.6,2.4,2.3,2.4,2.7,3.4,3][i]
      return group('translate(0 '+(i*7.6-2)+')',
        path('M-'+w+' 0H'+w+'L2 7H-2Z',ink,.85) +
        path('M-1 1L-.7 5M-1.8 6H1.5','none',.65,paper))
    })
    const body = path('M0 -39Q-12 -38 -8 -22Q-10 -11 -4 -3H4Q10 -11 8 -22Q12 -38 0 -39Z',ink) +
      mirror(path('M1 -35Q7 -32 6 -26L3 -17M6 -17Q8 -13 3 -7','none',1.45,paper)) +
      path('M0 -32V-7M-7 -23H7','none',.6,paper) +
      oval(0,-42,8,6,ink) +
      mirror(oval(5,-43,4.9,6.2,paper,1.2) + oval(5,-43,3.8,5,ink,0) +
        oval(6,-46,1.6,1,paper,0) + path('M2 -48L6 -55L10 -57','none',.9)) +
      path('M-2 66L-3 69L0 67L3 69L2 66',ink)
    return mirror(wing(false)+wing(true)+legs) + abdomen + body
  }

  function moth() {
    const spot = (x,y,rotation) => group('translate('+x+' '+y+') rotate('+rotation+')',
      oval(0,0,10,7.6,paper,.8) + oval(0,0,8.7,6.5,ink,.6) +
      oval(1,1,5.3,4,paper,.5) + oval(0,0,3.6,3.4,ink,0) +
      oval(-1,-1,1.2,1.2,paper,0))
    const lower = path('M4 -11Q32 -17 69 -5C80 13 63 27 60 39C58 52 67 53 74 60' +
      'Q54 62 45 41Q43 32 36 34Q29 37 23 31Q15 32 14 24Q7 23 5 14Z',paper,1.7) +
      path('M8 -4Q48 30 64 25M13 27Q23 22 17 12M26 30Q32 24 25 9M39 30L34 10' +
        'M44 32L47 8M53 29L63 8M20 26Q49 35 68 16M48 34Q57 55 68 58','none',1) +
      path('M8 3Q21 29 37 26T68 15L60 26Q51 36 63 54Q55 49 50 32Q16 39 8 3Z',ink,.6) +
      path('M14 18Q35 44 65 21M50 30Q55 46 60 50','none',.85,paper) +
      spot(35,15,22)
    const upper = path('M4 -25C23 -44 72 -59 103 -46Q93 -39 92 -24Q92 -14 86 -11' +
      'Q87 -4 80 -3Q81 5 73 5Q71 12 63 10Q56 15 50 11Q34 10 6 -5Z',paper,1.8) +
      path('M4 -24C35 -51 79 -53 103 -46Q69 -45 44 -35L19 -14Z',ink,.7) +
      path('M6 -21Q56 -55 98 -46M15 -22Q55 -47 81 -46','none',.85,paper) +
      path('M8 -20Q52 -23 95 -43M7 -13Q52 -34 91 -25M5 -17Q42 -9 88 -14' +
        'M13 -8Q38 -9 75 4M28 -22L63 9M54 -28L83 -7M64 -33L90 -19' +
        'M33 -36L53 -27L61 -6L53 8M27 -31Q27 -5 49 10','none',.95) +
      path(repeat(13,i => 'M7 -17Q19 '+(-24+i)+' '+(30+i*.65)+' '+(-35+i*3.1)),'none',.52,ink,.83) +
      path('M6 -5Q57 11 72 -10T91 -42Q88 -31 90 -23L85 -14L76 0L65 7L48 8Q30 7 6 -5Z',ink,.9) +
      path('M23 0Q73 17 88 -29','none',1,paper) +
      repeat(6,i => oval(50+10*i-0.62*i*i,5-i*i*.88,1.4,1.1,paper,0)) +
      spot(48,-19,-14)
    const feeler = path('M3 -34Q11 -54 31 -55','none',1.3) +
      path(repeat(15,i => {
        const t=i/15
        const x=4+11*t+15*t*t,y=-36-34*t+15*t*t
        return 'M'+point(x-3*(1-t),y-6*t)+'L'+point(x,y)+'l4 3'
      }),'none',.8)
    const body = path('M0 -39Q-7 -39 -8 -22L-5 -13Q-9 14 0 28Q9 14 5 -13L8 -22Q7 -39 0 -39Z',ink) +
      path('M-5 -30L-3 -22L0 -24L3 -22L5 -30M0 -20V-4M-4 -16L-2 -10M4 -16L2 -10' +
        repeat(7,i=>'M'+point(-5+i*.33,i*3.6-4)+'q'+point(5-i*.33,4)+' '+point(10-i*.66,0)),
      'none',.92,paper) + mirror(oval(4,-35,1.7,1.7,paper,0))
    return mirror(lower+upper+feeler) + body
  }

  function beetle() {
    const sprig = group('translate(83 33) rotate(12)',
      path('M0 0Q13 -34 1 -65','none',1) +
      repeat(6,i=>group('translate('+point(1+5*Math.sin(pi*i/6),-10*i-5)+') rotate('+(19-6*i)+')',
        mirror(path('M0 0Q1 -8 10 -11Q8 -2 0 0',ink,.5) +
          path('M1 -1L8 -9','none',.55,paper)))))
    const legs = path('M14 -22Q16 -31 32 -33L50 -51L58 -49L43 -35L34 -27L17 -17Z' +
      'M18 -9Q30 -16 43 -6L47 -3L65 -20L66 -14L49 2L43 3Q35 -3 18 -1Z' +
      'M17 14L43 26L47 31L58 53L51 53L39 32L19 24Z',ink,.9) +
      path('M24 -24L32 -30L48 -45M28 -8L44 -1M49 -1L61 -13M27 21L41 29L52 48','none',.8,paper) +
      path('M49 -47L55 -51L61 -51L64 -55M59 -50L63 -48M63 -15L73 -23L79 -22M72 -22L74 -27' +
        'M54 50L59 52L63 58L68 57M63 57L62 61','none',1.7) +
      path('M38 -33L46 -35L41 -36M43 -38L51 -39L47 -41M50 -3L58 -5L55 -7M54 -7L62 -9L59 -11' +
        'M45 44L50 37L51 43M48 50L53 43L54 46',ink,.7)
    const head = path('M0 -46L7 -49L17 -42L18 -32L14 -24H0Z',ink) +
      path('M10 -40Q23 -46 17 -60L10 -66L13 -59L10 -56L15 -56L13 -52L7 -55L9 -50L4 -46Z',ink,.7) +
      path('M13 -39L24 -51L33 -50L37 -56M30 -50L32 -56M27 -50L29 -55','none',1.6) +
      path('M4 -44Q13 -48 16 -54M2 -42L9 -44M3 -40L13 -42M7 -28L15 -37','none',.7,paper) +
      oval(15,-37,3.6,4.4,paper,.8) + oval(15,-37,2.7,3.4,ink,0)
    const thorax = path('M0 -30L19 -31Q29 -22 24 -4L14 0L0 4Z',ink) +
      path('M3 -27L16 -28L20 -25M4 -1Q18 -1 22 -7Q26 -19 19 -27L20 -19Q14 -9 4 -1Z',paper,.75) +
      path(repeat(6,i=>'M'+point(2+i*2,-22)+'q11 -4 1 15'),'none',.6,paper) +
      path(repeat(5,i=>'M'+point(11+i*2,-3-i)+'l9 -14'),'none',.6)
    const shell = path('M1 1L22 -6Q32 3 29 29Q25 55 1 61Z',ink,1.3) +
      path('M3 4L20 -3Q29 6 26 29Q21 53 3 58ZM1 2V59','none',.95,paper) +
      path(repeat(8,i=>'M'+point(4+i*2.1,6-i*.72)+'Q'+point(6+i*4.1,29)+' '+point(3+i*.32,55-i*.52)),
        'none',.78,paper) +
      path('M4 12Q16 0 20 6L19 13Q9 12 4 18Z',paper,.7) +
      path(repeat(12,i=>'M'+point(5+i*1.2,16-i*.45)+'l-1 -4'),'none',.55) +
      path('M23 5Q31 27 17 46','none',1.6,paper)
    return mirror(sprig+legs+head+thorax+shell)
  }

  const cache = []
  return variant => {
    const n = variant===1 || variant===2 ? variant : 0
    if (!cache[n]) {
      const specimen = [dragonfly, moth, beetle][n]()
      cache[n] = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200"
        viewBox="0 0 300 200" aria-hidden="true" focusable="false"
        style="display:block;width:100%;height:auto;color:${colors[n]}"
        stroke-linejoin="round" stroke-linecap="round">
        ${group('translate(.5 2)',path(edge,'#5f4b32',0,ink,.18))}
        ${path(edge,paper,.8,'#bca889')}
        ${group('translate(150 100)',border()+field()+specimen)}
      </svg>`
    }
    return cache[n]
  }
})()
