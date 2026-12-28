// A coastal post chart. All marks are local to the SVG so two plates can sit side by side.
window.postChart = (() => {
  'use strict'

  const ink = 'var(--ink,#30221e)', paper = 'var(--paper,#fffaf2)'
  const red = 'var(--red,#ae361f)', green = 'var(--green,#096454)'
  const shoal = '#5b817a', bank = '#8f7759', land = '#f2e3ca'
  const ports = ['Pine', 'Bell', 'Reed']
  const lanes = ['inner', 'outer']
  const lights = ['North Light', 'Gull Rock', 'Salt Point', 'Red Beacon', 'East Cape', 'Drift Isle']
  const y = [62, 152, 242]
  const from = [
    'M94 152 C138 93 163 62 244 62',
    'M94 152 H244',
    'M94 152 C138 211 163 242 244 242'
  ]
  const to = [
    ['M244 62 C328 55 379 81 461 152', 'M244 62 C327 -10 404 25 461 152'],
    ['M244 152 C333 182 400 183 461 152', 'M244 152 C333 110 400 109 461 152'],
    ['M244 242 C328 249 379 223 461 152', 'M244 242 C327 314 404 279 461 152']
  ]

  const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('')
  const group = (x, top, size, marks) =>
    `<g transform="translate(${x} ${top}) scale(${size})">${marks}</g>`
  const dot = (x, top, r, fill) =>
    `<circle cx="${x}" cy="${top}" r="${r}" fill="${fill}"/>`
  const label = (x, top, text, size = 22) =>
    `<text x="${x}" y="${top}" font-size="${size}" fill="${ink}" stroke="${paper}" stroke-width="4.5" paint-order="stroke" text-anchor="middle">${text}</text>`

  // Shoreline, shallows, then the engraved edge of the headland.
  const west = 'M54 -5L52 8 57 12 55 18 69 21 73 28 67 34 59 35 56 44 40 54 38 61 31 65 33 79 44 84 48 95 66 105 67 113 73 114 81 136 78 141 84 148 77 156 59 158 54 168 40 170 25 185 27 201 34 205 33 215 22 228 24 246 38 253 39 262 55 264 62 277 73 280 78 290 95 293 109 310'
  const east = 'M484 -5L481 6 489 12 492 22 512 29 511 36 523 39 530 52 527 58 539 68 532 77 516 82 515 91 506 97 501 111 479 118 475 126 466 128 463 140 470 144 475 155 490 158 497 165 509 164 516 176 531 185 540 199 535 213 526 217 523 230 516 236 502 235 494 242 493 251 481 263 489 275 476 283 453 287 441 297 424 310'
  function coast(outline, side, step) {
    return `
      <g fill="none" stroke="${shoal}">
        ${[4,10,19].map((d,i) => `<path d="${outline}" transform="translate(${step*d})" opacity="${.62-i*.14}" stroke-width=".8" ${i===2?'stroke-dasharray="1 3"':''}/>`).join('')}
      </g>
      <path d="${outline} H${side} V-5 Z" fill="${land}" stroke="${ink}" stroke-width="1.25"/>
      <g stroke="${bank}" fill="none" stroke-width=".8">
        <path d="${outline}" transform="translate(${-4*step})" stroke-dasharray="1 2"/>
        <path d="${outline}" transform="translate(${-9*step})" opacity=".75"/>
        <path d="${outline}" transform="translate(${-23*step})" opacity=".5" stroke-dasharray="7 1 1 2"/>
      </g>`
  }
  const stipple = (x, top, scale) => group(x, top, scale,
    '<path d="M0 0h.1m4 0h.1m5 1h.1m3 3h.1M-2 3h.1m4 1h.1m4-1h.1m3 3h.1M0 6h.1m3 1h.1m2 2h.1" fill="none" stroke="#896e50" stroke-width="1.2"/>')
  const wave = (x, top, scale) => group(x, top, scale, `
    <path d="M-13 0q4 1.8 7-1Q-3 2 0-1Q3 2 6-1q3 2.8 7 1M-4 3q4 1 8 0" fill="none" stroke="${shoal}" stroke-width="1.05"/>`)
  const pine = (x, top, scale) => group(x, top, scale, `
    <path d="M0 0V-20M-6 -1Q-1 -2 5 0" fill="none" stroke="${ink}"/>
    <path d="M0 -25L-4 -15 -1 -16 -6 -10 -2 -11 -7 -4 0 -6 7 -4 2 -11 5 -10 1 -16 4 -15Z" fill="#426858" stroke="${ink}" stroke-width=".85"/>
    <path d="M-2 -14L0 -16M-3 -9L0 -11" fill="none" stroke="${paper}" stroke-width=".85"/>`)

  function rose(x, top) {
    return group(x, top, 1, `
      <g stroke="${ink}" fill="none" stroke-width=".85">
        <circle r="26"/><circle r="23"/><circle r="15"/>
        ${repeat(32, i=>`<path transform="rotate(${i*11.25})" d="M0 -26v${i%4?3:6}"/>`)}
        ${repeat(8, i=>`<g transform="rotate(${45*i}) scale(${i%2?.61:1})">
          <path d="M0 0L-5 -5 0 -32 5 -5Z" fill="${paper}"/>
          <path d="M0 0V-32L5 -5Z" fill="${i===0?red:ink}"/>
        </g>`)}
        <circle r="4.5" fill="${land}"/>
      </g>${dot(0,0,2,ink)}
      ${label(0,-37,'N',15)}`)
  }

  function office() {
    return `
      <g stroke="${ink}" stroke-width="1.2">
        <path fill="#d6b180" d="M67 141L96 149V155L66 149Z"/>
        <path fill="none" d="M72 142v8m5-6v7m5-6v7m5-5v6m5-6v7M74 145l18 5"/>
        <path fill="${paper}" d="M23 145V119L40 103H56L72 119V145Z"/>
        <path fill="#e9d3ad" d="M39 145V119L55 103 72 119V145Z"/>
        <path fill="${red}" d="M18 119L35 101H56L38 119Z"/>
        <path stroke="${paper}" stroke-width=".75" d="M24 117l12-13m-7 13 12-13m-7 13 12-13"/>
        <path fill="none" stroke-width="2" d="M35 120L55 100 75 120"/>
        <path d="M55 100V81M21 146H77M28 124v13m5-13v13M44 128v9m22-9v9" fill="none"/>
        <path fill="${red}" stroke="none" d="M56 81Q62 78 66 82T76 82L69 88 74 92Q67 93 62 90T56 91Z"/>
        <path fill="${ink}" d="M50 145V130H60V145Z"/>
        <path fill="${paper}" d="M47 115H63V125H47Z"/>
        <path d="M47 115l8 6 8-6" fill="none"/>
      </g>
      ${dot(57,138,1,paper)}`
  }

  function cutter() {
    return group(142,53,1, `
      <g fill="${paper}" stroke="${ink}" stroke-width="1.1">
        <path d="M-26 -2L29 -5 18 4 -18 5Z" fill="${ink}"/>
        <path d="M-22 0L22 -3" stroke="${paper}"/>
        <path d="M0 -4V-42M-17 -3V-29M-26 -4L-17 -27 -1 -5M1 -38L27 -6M14 -6L32 -9" fill="none"/>
        <path d="M-14 -26L-2 -34V-7L-13 -6Q-9 -16 -14 -26ZM2 -34L21 -8 2 -7Q9 -18 2 -34Z"/>
        <path d="M-17 -25L-24 -6 -17 -6Z"/>
        <path d="M-11 -24L-4 -29M-10 -20L-4 -25M9 -11L14 -11M8 -9L17 -9" stroke="${bank}" stroke-width=".8"/>
        <path d="M0 -42Q-6 -44 -13 -40L-1 -37Z" fill="${red}" stroke="none"/>
      </g>
      <path d="M-32 7h45m3 0h10M-17 10h27m4 0h4M-8 13H5" stroke="${shoal}" fill="none"/>`)
  }

  function lighthouse(lit) {
    return group(491,137,1, `
      ${lit?`<path fill="#f1ce72" opacity=".38" d="M0 -64L-75 -79 -68 -59Z"/>
        <path fill="none" stroke="#b58732" stroke-width="1.1" d="M-15 -65l-44-8m44 11-44 1"/>`:''}
      <g stroke="${ink}" stroke-width="1.2">
        <path d="M-31 -1L-13 -8 14 -11 36 -3 41 4 32 3 27 10 13 9 8 15 -26 7Z" fill="#cfb895"/>
        <path d="M-29 -1L-20 2 -8 1 1 4 21 -2 36 -1M-20 2l2 5m4-5 2 6m-2-6 3 7m3-7 4 9m5-7 2 7m2-8 3 10m0-11 4 8m3-9 3 6m2-8 3 8" fill="none" stroke-width=".95"/>
        <path fill="${paper}" d="M-12 0L-7 -51H7L12 0Z"/>
        <path fill="${red}" d="M-8 -42L8 -37 9 -26 -9 -31ZM-10 -19L10 -14 11 -6 -11 -11Z" stroke="none"/>
        <path d="M-4 0v-8q4-4 8 0V0ZM-1 -26h2v4h-2Z" fill="${ink}"/>
        <path fill="${ink}" d="M-11 -55H11L7 -50H-7Z"/>
        <path fill="${lit?'#ffd576':'#b3c3bc'}" d="M-6 -55V-69H6V-55Z"/>
        <path d="M-11 -55V-60H11V-55M-2 -69v13m4-13v13M0 -75v-6" fill="none"/>
        <path fill="${red}" d="M-9 -69L0 -77 9 -69Z"/>
        <path d="M-13 0H13M-13 -55H13M7 -45l-3 43" fill="none"/>
      </g>
      ${dot(0,-81,1.6,ink)}
      ${lit?dot(0,-64,2.3,paper):''}`)
  }

  function island(i) {
    const signs = [
      pine(-10,-9,.72)+pine(7,-10,.83)+pine(-2,-10,1.1),
      `<g stroke="${ink}" stroke-width="1.25">
        <path d="M-8 -10v-18H8v18M-10 -26H10M0 -27v5" fill="none"/>
        <path d="M-12 -28L0 -36 12 -28Z" fill="${ink}"/>
        <path d="M-5 -15C-2 -18 -5 -23 0 -23S2 -18 5 -15Z" fill="#d3ac6a"/>
        ${dot(0,-13,1,ink)}</g>`,
      `<g stroke="#405f49" fill="none" stroke-width="1.5">
        <path d="M-5 -8Q-5 -19 -11 -25M-4 -9Q-4 -20 -4 -29M0 -8Q-3 -17 3 -32M3 -8Q5 -19 12 -23M4 -9Q7 -16 15 -16M-5 -11Q-13 -21 -16 -19M2 -9Q4 -19 7 -25"/>
        <path d="M-11 -25l-2 -3M-4 -29v-4M3 -32l1 -4M12 -23l2 -2" stroke-width="3.5"/></g>`
    ]
    return group(244,y[i],1,`
      <path d="M-29 -6Q-16 -1 -4 -3T25 -4M-20 -1H-12M9 0H19" fill="none" stroke="${shoal}"/>
      <path d="M-25 -7L-18 -11 -13 -10 -4 -14 3 -11 16 -12 22 -8 18 -5 6 -4 -6 -5 -14 -4Z" fill="${land}" stroke="${ink}"/>
      <path d="M-15 -8l2 2m3-2 2 2m11-2 2 2m8-3 3 2" stroke="${bank}"/>
      ${signs[i]}`)
  }

  const terrain = `
    <rect width="560" height="304" fill="#e9f0e9"/>
    <g stroke="${shoal}" stroke-width=".62" opacity=".27">
      ${repeat(12, i=>`<path d="M-500 253H750" transform="rotate(${15*i} 111 253)"/>`)}
    </g>
    ${coast(west,-5,1)}${coast(east,565,-1)}
    ${[[23,32,1.1],[37,30,.7],[12,58,.78],[22,97,1.25],[35,95,.85],
      [17,207,.82],[17,284,1.2],[35,291,1.55],[53,288,.9],[541,31,1.2],[553,48,.83],
      [527,127,1.24],[542,123,.82],[552,156,1.1],[520,277,1],[535,281,1.46],[551,274,1.16]].map(p=>pine(...p)).join('')}
    ${[[40,12,1],[15,36,1],[10,150,1.4],[40,159,.9],[6,224,.9],[9,249,1],[61,289,1.1],
      [509,12,1.2],[546,74,1.15],[515,138,1.4],[533,163,1],[543,227,1],[498,269,.9],[490,288,1]].map(p=>stipple(...p)).join('')}
    ${[[85,59,.78],[104,80,1.1],[183,22,.68],[286,16,.8],[342,64,.73],[412,26,1.2],
      [327,96,.76],[411,108,.54],[166,113,.88],[193,128,.57],[362,150,1],[155,183,.58],
      [319,209,.75],[386,217,1],[444,244,.79],[202,287,.9],[327,249,.65],[282,284,.77]].map(p=>wave(...p)).join('')}
    <path d="M391 49q8-3 13 4 3-7 12-6M411 38q5-1 8 3 2-5 8-5M436 94q5-2 8 3 2-5 8-5"
      fill="none" stroke="${ink}" stroke-width="1.35"/>
    ${office()}${cutter()}${rose(111,253)}
    ${ports.map((_,i)=>island(i)).join('')}`

  function route(path, color, offset = 0) {
    const dash = color===green ? 'stroke-dasharray="7 5"' : ''
    return `<g transform="translate(0 ${offset})" fill="none">
      <path d="${path}" stroke="${paper}" stroke-width="6" ${dash}/>
      <path d="${path}" stroke="${color}" stroke-width="3.6" ${dash}/>
    </g>`
  }
  function stop(x, top, color) {
    return dot(x,top,7,paper)+dot(x,top,5.2,color)+dot(x,top,2.2,paper)
  }

  return function postChart({destination,harbor,lane,otherHarbor,otherLane,tide,delivered}) {
    const name = lights.includes(destination) ? destination : 'Lighthouse'
    const water = ['Low','Slack','High'].includes(tide) ? tide : ''
    const selected = !!to[harbor]?.[lane]
    const comparison = !!to[otherHarbor]?.[otherLane] &&
      (harbor!==otherHarbor || lane!==otherLane)
    const description = [
      'Post office to '+name+'.',
      selected ? 'Solid route via '+ports[harbor]+', '+lanes[lane]+' lane.' : '',
      comparison ? 'Dashed route via '+ports[otherHarbor]+', '+lanes[otherLane]+' lane.' : '',
      water ? water+' tide.' : '',
      delivered===true ? 'Delivered.' : delivered===false ? 'Undelivered.' : ''
    ].join(' ')

    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 304" width="560" height="304"
      style="display:block;width:100%;height:auto;font-family:var(--serif,Georgia,'Times New Roman',serif)"
      role="img" aria-label="${description}" stroke-linejoin="round" stroke-linecap="round">
      <title>${description}</title>
      ${terrain}${lighthouse(delivered)}
      <g stroke="#69817d" stroke-dasharray="2.8 4" stroke-width="1.6" fill="none" opacity=".72">
        ${[...from,...to.flat()].map(d=>`<path d="${d}"/>`).join('')}
      </g>
      ${comparison ? route(from[otherHarbor],green,otherHarbor===harbor?5.5:0)+route(to[otherHarbor][otherLane],green) : ''}
      ${selected ? route(from[harbor],red)+route(to[harbor][lane],red) : ''}
      ${ports.map((port,i)=>{
        const color = i===harbor ? red : comparison&&i===otherHarbor ? green : ink
        return stop(244,y[i],color)+label(244,y[i]+28,port)
      }).join('')}
      ${stop(94,152,ink)}
      ${dot(461,152,11,paper)}
      ${delivered==null ? stop(461,152,ink) : dot(461,152,9,delivered?green:ink)+
        `<path d="${delivered?'M456.5 152l3 3 6-7':'M457.5 148.5l7 7m0-7-7 7'}" fill="none" stroke="${paper}" stroke-width="2.3"/>`}
      ${label(62,188,'Post office',21)}
      ${label(499,191,name,20)}
      ${water ? `<g font-style="italic">${label(409,281,water+' tide',19)}</g>` : ''}
      <rect x="1" y="1" width="558" height="302" fill="none" stroke="${bank}" stroke-width="1.2"/>
      <rect x="4" y="4" width="552" height="296" fill="none" stroke="${bank}" stroke-width=".75"/>
    </svg>`
  }
})()
