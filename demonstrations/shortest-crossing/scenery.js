// A drawn harbour chart. Distances, stations and the search live in the overlay.
// This function emits only decorative geometry and uses no shared SVG identifiers.
function harborScene() {
  const paper='#fbf6e6', sea='#b8d7d5', waterInk='#548b94', naval='#203d4a'
  const cream='#fff7df', red='#bd482d'
  const line=(d,stroke,w=.7,fill='none',opacity=1)=>
    '<path d="'+d+'" stroke="'+stroke+'" stroke-width="'+w+'" fill="'+fill+'" opacity="'+opacity+'"/>'
  const dots=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
  const dot=(x,y,r,fill,edge='none',w=.55)=>
    '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+w+'"/>'
  const group=(pos,art)=>'<g transform="'+pos+'">'+art+'</g>'
  const fixed=n=>Math.round(n*10)/10
  const place=(x,y,art)=>group('translate('+fixed(x)+' '+fixed(y)+')',art)
  const marks=(points,fn)=>points.map(pt=>fn(...pt)).join('')
  const tree=(x,y,k=1)=>group('translate('+fixed(x)+' '+fixed(y)+') scale('+k+')',
    line('M0 1v3.4m-1.4-2.9h2.8','#8e9267',.64)+dot(0,-1,2.2,'#b1b683','#898d65')+
    line('M-1.4-.6q0-1.4 1.5-1.8',paper,.7))
  const street=(d,size=7)=>line(d,'#b5a585',size+1.35)+line(d,paper,size)
  // Adjacent districts share corner junctions. Interpolate along their
  // boundaries so the side streets follow the contours of the neighbourhood.
  const junctions=[
    [[-38,-23],[118,-24],[292,-28],[494,-23],[684,-46]],
    [[-35,144],[145,108],[326,143],[491,104],[687,133]],
    [[-38,254],[161,263],[303,245],[518,273],[686,238]],
    [[-26,412],[104,431],[334,418],[500,426],[688,415]]
  ]
  const sizes=[[5,5,6,7],[5,5,5,6],[5,6,6,6]]
  const fills=['#ede2c6','#e7d6b5','#efdfc5','#e3d1ae','#f3e5cb']
  let town=''
  for(let row=0;row<3;row++)for(let col=0;col<4;col++){
    const nx=sizes[row][col],ny=row===1?4:5
    const [a,b]=junctions[row].slice(col,col+2)
    const [c,d]=junctions[row+1].slice(col,col+2)
    const pt=(x,y)=>[0,1].map(i=>fixed((1-y)*((1-x)*a[i]+x*b[i])+y*((1-x)*c[i]+x*d[i]))).join(' ')
    const lot=(x,y,w,h)=>'M'+pt(x,y)+'L'+pt(x+w,y)+' '+pt(x+w,y+h)+' '+pt(x,y+h)+'Z'
    const paths=fills.map(()=>[])
    let courtyards='',seams=''
    for(let v=0;v<ny;v++)for(let u=0;u<nx;u++){
      const code=u*41+v*27+col*23+row*17+u*v*7
      const x=(u+.06)/nx,y=(v+.06)/ny,w=.88/nx,h=.88/ny
      paths[code%fills.length].push(lot(x,y,w,h))
      if(code%5===2){
        courtyards+=lot(x+w*.23,y+h*.21,w*.54,h*.58)
      }else if(code%3===0){
        seams+='M'+pt(x+w*.55,y)+'L'+pt(x+w*.55,y+h)
      }else if(code%4===1){
        seams+='M'+pt(x,y+h*.4)+'L'+pt(x+w,y+h*.4)
      }
    }
    town+=paths.map((p,i)=>line(p.join(''),'#c1af8c',.54,fills[i])).join('')+
      line(courtyards,'#c6b99f',.5,paper)+line(seams,paper,1.3)
  }
  town+=street('M-25 142L145 108L326 143L491 104L695 134M-20 255L161 263L303 245L518 273L686 238M115 -35L145 108L161 263L104 431M288 -49L326 143L303 245L334 418M498 -48L491 104L518 273L500 426')
  town+=street('M-24 32L145 108L303 245L470 410M210 -18L326 143L518 273L660 387M-24 353L161 263L326 143Q394 81 423 -10M158 419L303 245L491 104L594 -16',8.7)
  town+=street('M-16 212Q17 199 56 207T145 213Q243 175 326 181T526 182Q604 149 663 168',5)
  // Gardens and walks.
  town+=line('M-12 45L47 70L32 103L-12 113ZM179 19L222 12L270 79L204 93L176 67ZM-5 255L72 259L76 298L-5 335ZM395 278L479 290L483 370L418 366L397 343ZM531 43L576 16L612 34L601 109L528 94ZM224 366L282 303L296 398L228 398Z','#9b9d70',1,'#cbd0a0')
  town+=line('M184 36L258 63M202 91L222 13M-3 309L72 260M-2 273L74 293M397 289L482 361M416 365L468 289M527 94L610 33M537 41Q593 50 579 106M240 371L293 381',paper,2.7)
  town+=marks([[12,78],[28,86],[180,51],[191,54],[241,67],[237,75],[197,80],[59,296],[51,298],[48,274],[406,322],[415,340],[457,309],[464,322],[460,350],[543,81],[559,87],[588,55],[585,66],[556,41],[245,356],[264,345],[271,365]],(x,y)=>tree(x,y,1.5))
  town+=dots(14,i=>tree(356+i*8,131-i*1.9))+dots(13,i=>tree(324+i*10,241+i*1.3))
  town+=marks(junctions.slice(1,3).flatMap(r=>r.slice(1,4)),(x,y)=>
    dot(x,y,11,paper,'#b1a17d',.94)+dot(x,y,5,'#c4c599','#a69f7d')+dot(x,y,1.6,'#a89b75'))
  const coast='M643 -8L638 29Q637 43 649 61L667 87L666 106L654 113L655 136L646 145L647 168L655 180L655 210L645 221L649 259L664 278L662 308L651 320L652 352L643 367L642 400'
  const promenade='M621 -8L618 36Q616 52 628 70L640 89L638 110L625 138L629 191L622 220L628 265L640 280L637 307L629 320L627 356L620 371L619 405'
  town+=street(promenade,12)+line(promenade,'#d0c19e',.85)
  town+=dots(10,i=>tree(615,135+i*13,1.22))+dots(7,i=>tree(610,6+i*10,1.13))
  const shore=coast+'L818 405V-8Z'
  let ocean=line(coast,paper,12)+line(coast,'#ae9977',8)+line(coast,'#ece2c6',6)+line(shore,'#517c7c',1.25,sea)
  // Soundings and engraved wavelets, in several repeating shoals.
  for(const dx of [4,8,13,19,26,34]){
    ocean+=place(dx,0,line(coast,'#599799',.68,'none',.6-dx/88))
  }
  let ripples='',lights=''
  for(let h=0;h<47;h++)for(let i=0;i<3;i++){
    const x=677+45*i+(h*29+i*17)%26,y=h*8.5+((h*i)%6)
    const len=(i*11+h*3)%15+5
    ripples+='M'+x+' '+y+'q3 -1.8 6 0t6 0h'+len
    lights+='M'+(x+5)+' '+(y+2)+'h'+len
  }
  ocean+=line(ripples,waterInk,.57,'none',.41)+line(lights,'#fffae8',.92,'none',.73)
  function jetty(x,y,w){
    return place(x,y,line('M0 3h'+w,'#7ba39c',7)+line('M0 0h'+w,'#685e47',6)+line('M0 0h'+w,'#e5c28e',4.6)+
      dots(Math.floor(w/6),i=>line('M'+(i*6+3)+' -2v4','#9f8258',.6))+
      dot(w-2,-2.5,1.15,naval)+dot(w-2,2.5,1.15,naval))
  }
  ocean+=jetty(651,73,37)+jetty(659,139,21)+jetty(646,195,28)+jetty(650,246,35)+jetty(654,263,31)
  // A breakwater and small harbour light.
  ocean+=line('M644 357l45 -9 31 -23','#659294',12)+line('M644 354l45 -9 31 -23','#314c50',10)+line('M644 354l45 -9 31 -23','#d3bc91',8)+line('M644 352l44 -9 31 -23',cream,2)
  ocean+=place(718,319,line('M-10 5L-8 1L-5 -1L-3 -24H3L5 -1L9 1L11 5Z',naval,.9,cream)+
    line('M-4 -9H4L3 -15H-3Z',red,.8,red)+line('M-5 -23V-25H5V-23ZM-3 -25V-30H3V-25Z',naval,.8,'#efba5c')+
    line('M-5 -30L0 -35L5 -30ZM-2 0V-5H1V0ZM-9 3H9V5H-9Z',naval,.8,naval)+line('M0 -34v-5M-5 -23v-5h10v5',naval,.75))
  function sail(x,y,s) {
    return group('translate('+x+' '+y+') scale('+s+')',
      line('M-13 3h28M-6 6h14M-2 8h4',waterInk,.9)+
      line('M-12 -1H13L8 3H-9Z',naval,.7,'#c07346')+line('M0 -1V-26',naval,1)+
      line('M-2 -22Q-4 -12 -11 -4H-2ZM2 -18L11 -4H2Z','#779291',.6,cream)+line('M0 -25l-6 1 6 2Z',red,.5,red))
  }
  ocean+=sail(749,67,.88)+sail(727,83,.58)+sail(771,359,.8)
  // A coastal packet steamer, starboard view. Use a dark hull and scarlet funnel
  // to distinguish the destination from the cartographic marks behind it.
  const ferry=place(730,198,
    line('M-65 16H57M-46 20H36M-17 24H24M-51 23H-36M20 27h8M44 19h13M-19 27h14',waterInk,1.2)+
    line('M-88 12q15 0 20 -2t21 1l16 2h60l13 -2q10 -1 17 -4l-4 4 9 1q-5 2 -23 4h-87Z',cream,1,cream)+
    line('M-55 18h23m5 0h42m8 0h27m-66 4h17m9 0h12m-97 -7h15',cream,1.5)+
    line('M-15 -32C-28 -29 -32 -40 -46 -37S-60 -44 -68 -44Q-60 -50 -51 -45C-40 -54 -29 -40 -22 -42Q-11 -44 -6 -36Z','#87aaaa',.55,'#8daca7',.8)+
    line('M-10 -34Q-19 -42 -26 -39T-44 -41Q-50 -42 -56 -41',cream,.8,'none',.8)+
    line('M-52 -3L-37 -29L-10 -8M-37 -28L26 -40L49 -8M26 -40L-6 -9',naval,.55)+
    line('M-37 -3V-32M26 -5V-44M-41 -24h8M21 -34h10',naval,1.1)+
    line('M26 -44L15 -42L26 -39Z',red,.7,red)+
    line('M-14 -15l-3 -20h11l3 20Z',naval,1,red)+line('M-17 -35h11l.6 4h-11Z',naval,.8,naval)+
    line('M-15 -29l1 9','#f9a875',1.2)+line('M-4 -19v-10h2v10',naval,.8,naval)+
    line('M-49 0v-6h14v-7h8v-6h32v-5h13v11h15v7h15v6Z',naval,.86,cream)+
    line('M-50 -6h99M-36 -13h70M-29 -19h51M3 -24h17M-47 -2h91',naval,.94)+
    dots(12,i=>line('M'+(i*5-28)+' -11h2v2h-2Z',naval,.5,naval))+
    dots(6,i=>line('M'+(i*5-18)+' -17h2v2h-2Z',naval,.5,naval))+
    dots(3,i=>line('M'+(i*4+7)+' -22h2v2h-2Z',naval,.5,naval))+
    dots(17,i=>line('M'+(i*5-40)+' -5v5',naval,.55))+
    dots(2,i=>place(-31+i*15,-11,line('M-3 -2h12l-2 4h-8Z','#78503f',.8,'#e5ae65')))+
    line('M-57 -2Q5 1 57 -5L48 7Q44 14 35 14H-40L-51 9Z',naval,1,naval)+
    line('M-48 10H45L40 14H-40Z',red,.68,red)+
    line('M-54 0Q3 3 55 -3','#eac07e',1.15)+
    dots(16,i=>dot(-43+i*5.5,5.2-i*.09,.98,cream))+
    dot(49,1,1.24,cream)+line('M-54 -2v-10l-7 1h7',naval,.7))
  const birds=marks([[696,118,1],[708,108,.85],[726,116,.62],[770,265,.84],[754,273,.6],[763,252,.6]],(x,y,s)=>
    group('translate('+x+' '+y+') scale('+s+')',line('M-7 -3Q-3 -4 0 0Q3 -5 7 -4Q2 -3 0 1Q-3 -2 -7 -3',naval,.6,naval)))
  return '<g aria-hidden="true" pointer-events="none" stroke-linejoin="round" stroke-linecap="round"><rect width="800" height="390" fill="'+paper+'"/><g opacity=".54">'+town+'</g>'+ocean+birds+ferry+'</g>'
}
