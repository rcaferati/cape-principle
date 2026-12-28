// A small engraved frieze for each state of the two workspaces. No external
// fonts, links or shared SVG identifiers, so either copy can appear first.
function exhibit(family, values, active) {
  const ink = '#1d343b', slate = '#485b5b', paper = '#f8f5ec', light = '#fffdf3'
  const brass = '#b69a61', bronze = '#75603c', stone = '#d7cebb', copper = '#c19269'
  const patina = '#71968a', deep = '#375955', pale = '#d7e1d9', hair = '#b9b4a5'
  const line = (d, color = ink, width = 1, fill = 'none') =>
    `<path d="${d}" stroke="${color}" stroke-width="${width}" fill="${fill}"/>`
  const round = (x, y, r, fill, color = 'none', w = .7) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${color}" stroke-width="${w}"/>`
  const box = (x,y,w,h,fill,color = 'none',sw = 1) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${color}" stroke-width="${sw}"/>`
  const group = (t, art) => `<g transform="${t}">${art}</g>`
  const at = (x, y, art) => group(`translate(${x} ${y})`, art)
  const repeat = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
  const mirror = art => art + group('scale(-1 1)', art)
  const label = (y, caption, size, face, color = ink) =>
    `<text x="0" y="${y}" fill="${color}" text-anchor="middle" font-family="${face}" font-size="${size}">${caption}</text>`
  const lock = at(0, 0, line('M-3 7V4a3 3 0 0 1 6 0v3',ink,1.5) +
    box(-5,6,10,8,ink) + round(0,9,1.1,paper) + line('M0 9v2',paper,1.2))

  // Museum. The objects retain their scale and material while the room
  // changes from a slatted storage rack to an arched display niche.
  function museum(i, value) {
    const room = value || i === 4
      ? line('M-45 109V56a45 45 0 0 1 90 0v53Z',hair,1,'#e1dfd3') +
        line('M-40 109V56a40 40 0 0 1 80 0v53Z',hair,.8,'#eeebde') +
        line('M-37 108V56a37 37 0 0 1 74 0v52',light,1.5) +
        line('M-44 57h7m74 0h7M-45 54h8m74 0h8',bronze,.75) +
        line('M-5 11H5L3 18H-3Z',hair,.8,stone)
      : box(-44,13,88,96,'#ebe9df',hair,.85) +
        repeat(7,k => line('M'+(k*11-33)+' 17v88','#d1d0c6',.7)) +
        line('M-44 13h88v4h-88zM-44 105h88v4h-88z',hair,.85,stone) +
        mirror(round(40,15,1,bronze)+round(40,107,1,bronze))
    const plinth = line('M-25 95H25V99H22V110H-22V99H-25Z',slate,1,stone) +
      line('M-24 96H24M-20 107V101H18',light,1.3) +
      line('M-22 99H22M18 99V110',slate,.75) +
      line('M-28 110H28V113H-28Z',slate,1,stone) +
      repeat(5,k=>line('M18 '+(101+k*2)+'l3 -2',slate,.5))
    const pieces = [
      // Banded amphora with high handles and a palmette.
      () => mirror(line('M8 39C21 27 26 41 16 54M8 39C20 33 21 41 14 52',ink,1.4)) +
        line('M-11 30H11V34H8V43C8 48 20 48 20 58C20 73 11 80 6 86L10 91V94H-10V91L-6 86C-11 80-20 73-20 58C-20 48-8 48-8 43V34H-11Z',ink,1.25,copper) +
        line('M-11 30H11V34H-11ZM-8 40H8V44H-8ZM-18 53H18L20 58H-20ZM-14 76Q0 79 14 76L9 82Q0 84-9 82ZM-9 91H9V94H-9Z',ink,.8,ink) +
        line('M-14 51Q0 49 14 51M-19 60Q0 61 19 60M-15 74Q0 77 15 74M-6 86H6M0 74V62',ink,.8) +
        repeat(7,k=>line('M'+(-17+k*5)+' 57l2 -3 2 3',copper,.9)) +
        mirror(line('M0 74Q1 62 6 63Q7 66 0 74M0 74Q7 65 11 67Q12 70 0 74',ink,.5,ink)) +
        repeat(4,k=>line('M'+(13+k*1.8)+' 60q0 8 -4 14',bronze,.7)) +
        line('M-5 35V39M-15 61Q-15 67-11 72',paper,1.5),
      // The head, hair, folds of drapery and shadows are separate contours.
      () => line('M-15 95V90Q-23 88-26 81L-20 71L-6 65V60L-12 59Q-14 58-13 54L-17 52L-15 50L-19 49L-14 42L-15 36Q-13 24 1 24Q20 24 16 44L11 55L12 63Q13 67 23 72L27 83Q24 88 14 91V95Z',ink,1.25,'#f6f0df') +
        line('M-14 36Q-20 29-12 26Q-10 20-4 22Q3 16 9 22Q17 19 19 29Q24 31 20 38Q22 45 12 53L10 49Q15 38 6 43L3 43L1 36Q-5 36-5 32Q-9 36-14 36Z',ink,1.1,stone) +
        line('M-14 40Q-11 37-6 41M-13 42L-10 44L-7 42M-16 49L-13 48M-13 54L-10 54M-6 60Q1 58 5 54M7 46Q11 41 9 47L6 50M-11 28Q-5 23-6 30M-2 28Q0 23 5 25M7 31Q3 26-1 32M12 28Q17 25 16 33M7 39Q11 30 15 38M17 42L16 45',slate,1) +
        line('M-6 61L6 55L-6 69ZM10 58Q6 70-17 78Q-6 79 13 65ZM20 71Q17 82 5 91H14L24 78Z',slate,.7,stone) +
        line('M-20 72Q-15 85 3 90M-25 80Q-13 89-5 90M-13 83Q11 78 16 69M-15 90H14M-15 93H14',slate,.9) +
        repeat(6,k=>line('M'+(6+k*2)+' 33l4 -3',slate,.5)) +
        repeat(6,k=>line('M'+(1+k*2)+' 88l7 -7',slate,.5)),
      // Lyre with a carved tortoiseshell sound box.
      () => mirror(line('M12 77Q28 53 21 34L25 29L17 25Q9 28 16 35Q22 50 6 74Z',ink,1.25,brass) +
        line('M13 68Q24 49 19 35',light,1) + round(17,30,1.8,bronze)) +
        box(-24,35,48,4,brass,ink) +
        repeat(7,k=>at(-12+k*4,0,round(0,34,1.25,bronze,ink)+line('M0 35L'+(6-k*2)+' 79',slate,.9))) +
        line('M-21 65Q0 76 21 65Q19 86 0 91Q-19 86-21 65Z',ink,1.3,brass) +
        mirror(line('M0 90Q-14 81-18 69M0 90Q-8 79-8 72M0 90Q-2 80-2 73',bronze,.9)) +
        line('M-16 70Q0 77 16 70M-10 77H10M-8 79H8',ink,1) +
        line('M-9 95L0 90L9 95Z',ink,.8,ink),
      // Fluted krater with two smaller loop handles.
      () => mirror(line('M17 52C32 39 29 63 14 66M18 55C28 45 25 59 15 63',ink,1.2)) +
        line('M-22 42H22L21 46H19L16 51C26 66 16 74 6 79V86L14 91V94H-14V91L-6 86V79C-16 74-26 66-16 51L-19 46H-21Z',ink,1.3,patina) +
        line('M-21 46H21M-16 51H16M-18 55H18M-6 79H6M-6 85H6M-14 91H14',ink,1) +
        mirror(repeat(5,k=>line('M'+(2+k*3.5)+' 57Q'+(3+k*5)+' 69 '+(1+k*2)+' 76',deep,1))) +
        repeat(8,k=>round(-14+k*4,48.5,.9,light)) +
        line('M-20 44H17M-16 57Q-20 64-13 71M-5 87L-9 90',pale,1.5),
      // A protected carved idol.
      () => line('M-14 94L-9 66L-17 63L-12 55L-14 42L-16 25L0 20L16 25L14 42L12 55L17 63L9 66L14 94Z',ink,1.3,patina) +
        line('M-14 33L0 29L14 33L11 54L0 60L-11 54Z',deep,1.25,pale) +
        mirror(line('M-12 38Q-5 35-2 39Q-5 45-12 38ZM-10 46L-6 50M-14 29L-2 25M-8 66L-2 69V90M-7 89L-5 73',ink,1)+round(-6,39,1.7,ink)) +
        line('M0 37L-2 47H2M-4 52H4M-10 61Q0 66 10 61M-13 91H13',ink,1.25)
    ]
    return room + plinth + pieces[i]()
  }

  function atlas(i, value) {
    const edition = i === 4 ? 4 : value
    const frame = [
      () => box(-40,14,80,94,'none',hair,.9),
      () => box(-41,13,82,96,'none',bronze,1.7) + box(-37,17,74,88,'none',brass,.9) +
        mirror(line('M-37 24Q-30 24-30 17M-37 98Q-30 98-30 105',bronze,1)),
      () => box(-42,12,84,98,'none',deep,1.1) + box(-36,18,72,86,'none',deep,1) +
        mirror(repeat(13,k=>at(39,19+k*7,line('M0 -2L2 0L0 2L-2 0Z',deep,.5,patina)))) +
        repeat(11,k=>at(-35+7*k,0,line('M0 13l2 2 -2 2 -2 -2ZM0 105l2 2 -2 2 -2 -2Z',deep,.5,patina))),
      () => box(-42,12,84,98,slate) + box(-37,17,74,88,light,brass,1.4) +
        mirror(line('M-39 19Q-27 26-32 33Q-29 26-23 24Q-32 25-31 15L-39 15ZM-39 103Q-27 96-32 89Q-29 96-23 98Q-32 97-31 107L-39 107Z',bronze,.75,brass)) +
        mirror(repeat(11,k=>round(39.5,26+k*7,1,light))) +
        line('M-25 14H25M-25 108H25',brass,.85),
      () => box(-42,12,84,98,pale,deep) + box(-37,17,74,88,light,brass,1.6) +
        mirror(round(37,17,3.5,brass,deep)+round(37,105,3.5,brass,deep))
    ]
    const plates = [
      () => mirror(line('M0 0C-9-13-29-30-31-19C-33 0-24 8-17 6Q-28 19-20 27Q-10 30-2 10Z',ink,1.2,brass) +
        line('M-3 3Q-24-17-31-17L-30-12Q-18-10-9 3L-17 5L-7 5Q-19 12-21 22L-17 25Q-12 11-3 8Z',slate,.85,paper) +
        line('M-1 1Q-12-7-23-13M-14-4Q-21-6-22 3M-6 4Q-12 18-11 22M-1-7Q-3-19-12-23',ink,1) +
        round(-19,-10,4.5,deep,ink)+round(-19,-10,2.4,pale)+round(-19,-10,1,ink) +
        round(-14,15,2.8,ink)+round(-14,15,1,light)) +
        line('M0-8Q7 0 0 18Q-7 0 0-8Z',ink,1,ink)+round(0,-8,3,deep,ink),
      () => line('M-8 28L-21 28L-15 21Q-32 10-30-12Q-28-18-22-18Q-23-25-14-24Q-10-31-5-28Q0-35 5-28Q10-31 14-24Q23-25 22-18Q28-18 30-12Q32 10 15 21L21 28H8Z',ink,1.1,'#e6caaf') +
        mirror(repeat(7,k=>line(`M2 26Q${6+k*5} 4 ${5+k*4} ${-27+k*k*.45}`,bronze,1))) +
        repeat(5,k=>line(`M${-28+k*3} ${-12+k*7} Q0 ${-28+k*9} ${28-k*3} ${-12+k*7}`,bronze,.7)) +
        line('M0-30V23M-14 21Q0 32 14 21',ink,1.1),
      () => group('rotate(15)',line('M-3 38Q0 23 0-37',ink,1.7) +
        mirror(repeat(9,k=>{
          const n = 23-Math.abs(k-2)*2.5
          return at(0,24-k*6.6,line(`M0 0Q${n/2} -10 ${n} -14Q${n-1} -5 0 0Z`,deep,.85,patina)+
            line(`M2 -1L${n-2} -12`,deep,.7))
        })) + line('M0-27Q-6-35 0-40Q5-34 0-27Z',deep,1,patina)),
      () => repeat(9,k=>at(-20+5*k,-5,line(`M0 0q${k%2?7:-7} 9 0 17t0 ${16-5*(k%3)}`,k%2?ink:patina,1.3))) +
        line('M-27-5Q-24-30 0-30Q24-30 27-5Q24 2 19-3Q14 3 9-2Q5 4 0-2Q-5 4-9-2Q-14 3-19-3Q-24 2-27-5Z',ink,1.2,pale) +
        mirror(line('M0-30Q15-26 19-3M0-30Q8-27 9-2M0-30V-2M-1-18Q-8-23-10-16Q-9-8 0-15',deep,.95)) +
        repeat(7,k=>round(-18+6*k,-8,1,deep)),
      () => round(0,0,30,pale,deep,1.25) + round(0,0,26,light,bronze) +
        repeat(36,k=>group('rotate('+(k*10)+')',line('M0 -27v-2',ink,.7))) +
        repeat(8,k=>group('rotate('+(k*45)+')',
          line('M-5 -5L0 '+(k%2?-19:-32)+'L5 -5L0 0Z',ink,.7,k%2?brass:patina) +
          line('M0 0L0 '+(k%2?-19:-32)+'L5 -5Z',ink,.7,ink))) +
        round(0,0,6,light,ink) + round(0,0,3,brass,bronze)
    ]
    return box(-46,8,93,108,stone)+box(-47,7,93,107,light,hair,.8)+frame[edition]()+at(0,61,plates[i]())
  }

  function ensemble(i, value) {
    const rows = [[4,3,2,1],[5,2,3,0],[1,4,3,2],[0,1,5,3]]
    const notes = i === 4 ? [7,5,6,7] : rows[value].map(n=>(n+i*2)%8)
    const bottom = i === 4
    const beam = bottom ? 103 : 23
    return repeat(5,k=>line('M-54 '+(42+k*10)+'h108',slate,.9)) +
      line('M-54 42V82M54 42V82',ink,1.1) +
      (bottom ? line('M47 42V82',ink,3) : '') +
      line(`M${bottom?-43:-33} ${beam}h75`,ink,4) +
      notes.map((pitch,j)=>{
        const x = j*25-38, y = 42 + 5*pitch
        return line(`M${x+(bottom?-5:5)} ${beam}V${y}`,ink,1.45) +
          at(x,y,group('rotate(-23)','<ellipse rx="6" ry="4.5" fill="'+ink+'"/>'))
      }).join('')
  }

  const museumNames = ['Vase','Bust','Lyre','Urn','Idol']
  const atlasNames = ['Moth','Shell','Fern','Medusa','Frontispiece']
  const musicNames = ['Phrase','Phrase','Phrase','Phrase','Bass']
  const [name, draw, status] = family === 'museum'
    ? [museumNames,museum,n=>n?'Bay '+n:'Storage']
    : family === 'atlas' ? [atlasNames,atlas,n=>'Border '+n] : [musicNames,ensemble,n=>'Motif '+n]
  const description = []
  const picture = repeat(5,i=>{
    const value = [0,1,2,3].includes(values[i]) ? values[i] : 0
    const selected = active === i && i < 4
    const caption = (i<4?'ABCD'[i]+' · ':'') + name[i]
    const state = i<4 ? status(value) : 'Locked'
    description.push(caption+', '+state+(selected?', active':''))
    const pin = selected ? line('M-5 1H5L0 7Z',ink,1,ink) : ''
    const highlight = selected ? box(-50,3,100,162,'none',ink,1.6) : ''
    const plaque = label(136,caption,17,'Georgia, serif')
    const subtitle = label(156,state,14,'system-ui, sans-serif',slate)
    return at(54+i*108,0,draw(i,value) + highlight + pin + plaque +
      (i===4 ? at(-33,144,lock)+at(7,0,subtitle) : subtitle))
  })
  const alt = description.join('. ')+'.'
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${alt}" viewBox="0 0 540 168" width="100%" style="display:block;height:auto" stroke-linecap="round" stroke-linejoin="round"><title>${alt}</title>${picture}</svg>`
}
