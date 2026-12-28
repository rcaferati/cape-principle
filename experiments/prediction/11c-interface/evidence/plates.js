// Two decorative printer's cuts. The linework is self-contained and has no
// document-wide IDs, so both vignettes can be mounted more than once.
window.studioPlate = (() => {
  'use strict'
  const ink = '#382920', dark = '#583b29', paper = '#fffaf2', cream = '#f9edcf'
  const gold = '#d5a656', bright = '#f6d992', bronze = '#aa7035', oak = '#cd905c'
  const russet = '#94472a', red = '#b63d26', teal = '#27665d', sea = '#81a394'
  const group = (transform, marks) => '<g transform="' + transform + '">' + marks + '</g>'
  const place = (x,y,marks) => group('translate(' + x + ' ' + y + ')',marks)
  const path = (d,fill='none',weight=1.2,stroke=ink) =>
    '<path d="' + d + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + weight + '"/>'
  const circle = (x,y,r,fill='none',weight=1.1,stroke=ink) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill +
    '" stroke="' + stroke + '" stroke-width="' + weight + '"/>'
  const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('')
  const radial = (n,marks) => repeat(n,i=>group('rotate(' + (i*360/n) + ')',marks))
  const hatch = (x,y,n,spacing,stroke,line=ink,width=.72) =>
    repeat(n,i=>place(x+i*spacing,y,path('M0 0' + stroke,'none',width,line)))
  const stud = (x,y,r=3) => place(x,y,circle(0,0,r,gold,.95) +
    path('M-1.5 1.5L1.5 -1.5','none',1) + circle(-1,-1,.58,paper,0))

  function bench() {
    return group('translate(0 0)',
      path('M13 180H384M84 187H256M267 187H307M170 190H235M336 184H372M29 184H66M49 177H344',
        'none',.85,dark) +
      path('M8 180h2m9 4h5m49 0h6m234 3h9m-79 3h6m76-6h7m55-4h5M94 190h31',
        'none',.8,bronze) +
      hatch(60,183,82,3.4,'l9 -6',dark,.82) + hatch(96,186,60,3.6,'l10 -7',bronze,.7) +
      hatch(106,178,51,4,'l7 6',dark,.65) +
      path('M22 176l32 -2H350L380 178L286 180H45Z',dark,.5))
  }

  // A gilt spine on the left, with the fore edge of the text block exposed.
  function volume(x,y,length,cover,tilt) {
    const end=length-7
    return group('translate('+x+' '+y+') rotate('+tilt+')',
      path('M7 0H'+length+'l13 -8H24Q19 -8 7 0Z',cover,1.4) +
      path('M12 -2H'+(length-2)+'l6 -4H24Z','none',.8,bright) +
      path('M'+length+' 2l12 -8v13l-12 9Z',gold,1.1) +
      path('M7 1H'+length+'q-4 7 0 15H7Z',cream,1.1) +
      path('M13 5H'+end+'m0 2H34M16 10h28m8 0h34M24 13H'+end,'none',.8,bronze) +
      path('M62 4h24m-39 4h14m27 4h10M'+(length+2)+' 2l8 -6m-8 10l8 -6m-8 10l8 -6',
        'none',.75,dark) +
      path('M8 0H'+length+'v2H8Q4 8 8 15H'+length+'l12 -9v3l-12 9H8Q-4 10 8 0Z',cover,1.25) +
      path('M19 -1Q11 9 19 18H8Q-4 9 8 -1Z',cover,1.2) +
      path('M8 1Q1 9 8 16M12 1Q5 9 12 16M17 1Q10 9 17 16','none',.85,bright) +
      path('M36 4v14m3 -14v14M'+(length-15)+' 0q-3 9 0 15','none',.6,bronze))
  }
  function timber(x,y,w,h) {
    return place(x,y,
      path('M0 0l18 -9h'+w+'l-18 9Z','#e8b580',1.5) +
      path('M'+w+' 0l18 -9v'+h+'l-18 9Z',russet,1.5) +
      path('M0 0H'+w+'v'+h+'H0Z',oak,1.65) +
      path('M3 2H'+(w-4)+'M11 -4h'+(w-2),'none',1,cream) +
      path('M1 '+(h-3)+'h'+(w-2)+'M2 '+(h-1)+'h'+(w-4),'none',1,dark) +
      hatch(w+2,1,6,2.6,'l0 '+(h-3),dark,.95) +
      path('M'+(w+1)+' 2l15 -8m-15 11l15 -8m-15 11l15 -8m-15 11l15 -8','none',.7,ink))
  }
  function post(x) {
    return place(x,59,
      path('M0 4L13 -2H31V93L18 100H0Z',russet,1.7) +
      path('M0 4H18V100H0Z',oak,1.6) +
      path('M2 5V98M5 11V60M4 74v20M10 33q-5 16 0 27','none',1.1,cream) +
      path('M6 4V24M11 8v30m0 2q-3 6 0 16m1 3v41M8 61q-3 9 0 19M15 8v87M17 2v91',
        'none',.93,dark) +
      repeat(14,i=>path('M19 '+(17+i*5.35)+'l11 -6','none',.86)) +
      path('M-2 10h22l12 -6v7l-12 6H-2ZM-2 84h22l12 -6v7l-12 6H-2Z',gold,1.2) +
      path('M20 10v7M20 84v7M-1 14h18m-18 74h18','none',.85) + stud(8,87,2.3))
  }
  function screw() {
    return place(217,0,
      path('M-10 16H10V111H-10Z',bronze,1.65) +
      repeat(13,i=>place(0,31+i*6,
        path('M-11 0L9 -5L12 -3L10 0L-9 5L-12 3Z',gold,1.12) +
        path('M-9 1L7 -3','none',1.1,cream) +
        path('M4 0l6 -2','none',1.3,bronze))) +
      path('M-13 26V13Q0 7 13 13V26Q0 32 -13 26Z',gold,1.6) +
      path('M-12 14Q0 19 12 14M-9 19v7M9 18v8M6 20v8','none',1) +
      group('rotate(-6 0 21)',
        path('M-80 17H80V24H-80Z',russet,1.5) +
        path('M-78 19H78','none',1.1,bright) +
        repeat(2,i=>group('scale('+(i?-1:1)+' 1)',
          path('M74 16h6q5 -6 10 -2q7 7 0 13q-5 4 -10 -2h-6Z',gold,1.5) +
          path('M78 16v9M82 16q-3 6 0 10M84 16q5 -3 7 2','none',1.1) +
          path('M85 24l7 -3m-6 5l4 -1','none',1,bronze)))) +
      path('M-16 110V104Q0 98 16 104V110Q0 117 -16 110Z',gold,1.55) +
      path('M-15 105Q0 111 15 105M-12 107v4m4 -3v4m16 -4v4m4 -5v4','none',1))
  }
  function inkwell() {
    return place(335,151,
      path('M1 4Q1 -26 12 -56Q18 -73 40 -89Q41 -72 38 -61L31 -55L38 -57' +
        'Q37 -42 28 -33L21 -30L25 -30Q18 -19 8 -17Z',cream,1.3) +
      path('M4 -13Q13 -51 38 -85Q14 -44 9 -13L2 7Z',gold,1.1) +
      repeat(10,i=>path('M'+(9+i*2.1)+' '+(-20-i*5.4)+'l'+(13-i*.52)+' -9','none',.94,teal)) +
      repeat(7,i=>path('M'+(6+i*2.7)+' '+(-29-i*6)+'l2 -11','none',.87,dark)) +
      path('M-9 0H8V6L16 12V25L11 29H-14L-19 25V12L-9 6Z',teal,1.65) +
      path('M-9 5H8L16 12H-19Z',sea,1.1) +
      path('M-11 -1H10V4H-11Z',gold,1.1) +
      path('M-14 14v10m3 -10v11m3 -8v4M-5 1H6','none',1.15,paper) +
      path('M7 13v13m3 -13v13m3 -13v10M-12 27H9','none',1.1))
  }
  function binding() {
    return bench() +
      post(144)+post(276) +
      timber(131,163,174,16) +
      path('M158 168q16 -3 40 0t47 0t42 0M179 172h18m68 0h22','none',.75,dark) +
      stud(149,170)+stud(291,170) +
      volume(164,141,101,teal,0)+volume(167,123,98,red,0) +
      timber(161,112,108,13) +
      path('M169 117q22 3 43 0t40 0','none',.76,dark)+stud(169,119,2)+stud(260,119,2) +
      screw() + timber(131,48,174,23) +
      path('M138 54q22 3 34 0t29 0M140 58h37m9 2h13M166 64q14 -3 37 0' +
        'M235 52q21 4 30 2t28 0M245 60q14 -6 22 0t30 -2M235 64h24m10 1h30',
        'none',.8,dark) +
      path('M201 45H233L238 49V68L233 73H201L196 68V49Z',bronze,1.5) +
      path('M202 48H232L235 51V66L231 70H202L199 67V51Z',gold,1) +
      path('M208 50V68M226 50V68M210 53L217 49L224 53V65L217 69L210 65Z',cream,1) +
      path('M217 52l5 7l-5 7l-5 -7Z',red,.9) +
      stud(204,59,2)+stud(230,59,2)+stud(151,59,4)+stud(285,59,4) +
      volume(29,162,126,teal,-1.4)+volume(21,141,113,russet,1.2)+volume(35,125,105,red,-1.6) +
      path('M85 136L81 155L87 151L91 156L95 136Z',red,.85) +
      path('M87 137L85 149','none',1,bright) + inkwell()
  }

  // A skeleton clock. All wheels are drawn around their local arbor.
  function wheel(x,y,size,teeth,angle,body=gold) {
    return group('translate('+x+' '+y+') scale('+size+') rotate('+angle+')',
      circle(0,0,43.5,body,2.1) +
      radial(teeth,path('M-4 -42L-3 -49H3L4 -42',body,1.85)) +
      circle(0,0,40,'none',1.1,dark) + circle(0,0,35,paper,2) +
      radial(6,path('M-6 -6Q-2 -20 -4 -35H4Q2 -20 6 -6Z',body,1.6) +
        path('M-1 -9V-32','none',1.1,cream) + circle(0,-37.6,1.6,ink,0)) +
      circle(0,0,12,bronze,1.7) + circle(0,0,8,bright,1.3) +
      circle(0,0,4,ink,1) + path('M-1 0l3 -2','none',1.2,cream))
  }
  function dial() {
    return place(151,87,
      circle(3,2,67,bronze,2.2) + circle(0,0,67,gold,1.8) +
      radial(120,path('M0 -66v3','none',.75,dark)) +
      circle(0,0,62.5,cream,1.25) + circle(0,0,60,paper,.9) +
      radial(60,path('M0 -59V-55','none',1.15)) +
      radial(12,path('M-1.7 -59H1.7L1 -49L0 -46L-1 -49Z',ink,.9)) +
      radial(4,path('M0 -60L3 -53L0 -46L-3 -53Z',red,.8)) +
      circle(0,0,44,bright,1.25)+circle(0,0,41,teal,1.5) +
      circle(0,0,37,'none',.65,sea)+
      wheel(-13,9,.49,18,5) + wheel(17,-9,.32,14,9) + wheel(-6,-22,.22,12,0) +
      path('M-36 -16Q-22 -2 -10 2T14 -13L17 -5Q0 19 -12 15T-40 -8ZM-8 13L-19 36L-11 39L-3 10Z',gold,1.1) +
      stud(-13,9,4)+stud(17,-9,3) +
      group('rotate(-55)',path('M-2 11L-2 -18L-5 -26L0 -43L5 -26L2 -18L2 11Z',ink,.85,paper)) +
      group('rotate(50)',path('M-2 14L-1.7 -31L-3 -36L0 -54L3 -36L1.7 -31L2 14Z',ink,.85,paper)) +
      circle(0,0,6,red,1.25) + circle(0,0,2.5,bright,.85))
  }
  function pillar(x) {
    return place(x,39,
      path('M-7 4H7L5 17V103L10 115H-10L-5 103V17Z',gold,1.6) +
      path('M-3 9V106M0 6V107','none',1.4,cream) +
      path('M3 10V108M-6 16H6M-6 102H6','none',.9) +
      repeat(3,i=>place(0,i===0?0:i===1?10:105,
        path('M-8 0H8L9 4H-9Z',bronze,1.2)+path('M-6 1H6','none',1,bright))) +
      path('M-8 114H8L14 119H-14Z',gold,1.3))
  }
  function key() {
    return group('translate(38 168) rotate(-26)',
      path('M8 -4L53 -4V9H46V5H42V9H36V4H8Z',gold,1.5) +
      path('M12 -2H51M14 2H34','none',1,cream) +
      path('M15 -6H19V6H15ZM21 -5H24V5H21Z',bronze,1.2) +
      path('M11 4Q6 6 2 10Q-10 19 -18 7Q-21 0 -17 -7Q-10 -18 1 -11Q7 -5 11 -4Z',gold,1.5) +
      circle(-8,0,7,paper,1.35) + circle(3,0,2,dark,1))
  }
  function clockwork() {
    return bench() +
      path('M86 161L105 151H319L339 161L330 178H94Z',bronze,1.65) +
      path('M86 161H339V167H86ZM91 172H334V179H91Z',teal,1.6) +
      path('M90 163H335M96 175H328','none',1.25,bright) +
      hatch(98,172,77,3,'l4 -4',dark,.72) + stud(102,175,2.5)+stud(323,175,2.5) +
      path('M99 155L102 122H308L315 153L301 156L296 135H116L113 155Z',dark,1.25) +
      pillar(112)+pillar(184)+pillar(306) +
      path('M189 36Q220 14 249 23T300 34L317 36V42H189Z',gold,1.6) +
      path('M210 31q21 -11 43 -4t49 10H209Z',teal,1.1) +
      path('M313 50Q362 87 322 129L316 125Q348 85 307 60Z',bronze,1.35) +
      wheel(255,100,1,28,4) + wheel(296,52,.48,18,3,bright) +
      wheel(310,132,.47,17,10) + wheel(239,39,.4,15,10) +
      path('M196 81L237 95L258 95L285 64L299 47L304 52L264 104L255 108L208 103Z',gold,1.5) +
      path('M213 92l40 10l39 -44','none',1,cream) +
      circle(255,100,8.5,bronze,1.65)+stud(255,100,5)+stud(296,52,4) +
      path('M246 106L232 144L222 153H265L256 142L261 107L255 109Z',gold,1.4) +
      path('M249 113L240 145L251 146L255 113Z',bronze,1) +
      path('M219 153H267V159H219Z',bronze,1.35) + stud(230,156,2)+stud(257,156,2) +
      path('M127 30Q127 4 151 4T175 30L170 27Q169 9 151 9T132 27Z',gold,1.6) +
      dial() + key()
  }
  const cache={}
  return family=>{
    const name=family==='clock'?'clock':'book'
    if(!cache[name])cache[name]='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 200" '+
      'width="400" height="200" aria-hidden="true" focusable="false" '+
      'style="width:100%;height:auto;display:block" stroke-linecap="round" stroke-linejoin="round">'+
      (name==='book'?binding():clockwork())+'</svg>'
    return cache[name]
  }
})()
