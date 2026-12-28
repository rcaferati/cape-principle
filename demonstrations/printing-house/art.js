// Original plate drawings. The press controls the frame, never the specimen.
function species(i) {
  return ['Fern','Scallop','Stag beetle','Butterfly','Poppy','Dragonfly',
    'Autumn fern','Bay scallop','Bronze beetle','Blue butterfly','Pink poppy','Red darter'][(i-1)%12]
}

function specimen(i) {
  const index=(i-1)%12, alt=index>=6
  const ink='#372e21', paper='#fff0c9'
  // Scope fragments to this instance so the proof can sit beside its source.
  const prefix='ph'+(specimen.serial=(specimen.serial||0)+1)+'-'
  const defs=[]
  const r=x=>Math.round(x*10)/10
  const seq=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('')
  const path=(d,fill='none',w=.65,line=ink,alpha=1)=>
    '<path d="'+d+'" fill="'+fill+'" stroke="'+(w?line:'none')+'" stroke-width="'+w+'" opacity="'+alpha+'"/>'
  const oval=(x,y,a,b,fill=ink,angle=0,w=0)=>
    '<ellipse cx="'+r(x)+'" cy="'+r(y)+'" rx="'+r(a)+'" ry="'+r(b)+'" transform="rotate('+r(angle)+' '+r(x)+' '+r(y)+')" fill="'+fill+'" stroke="'+(w?ink:'none')+'" stroke-width="'+w+'"/>'
  const group=(t,s)=>'<g transform="'+t+'">'+s+'</g>'
  const ref=id=>'url(#'+prefix+id+')'
  const save=(id,s)=>defs.push('<g id="'+prefix+id+'">'+s+'</g>')
  const use=(id,t='translate(0)')=>'<use href ="#'+prefix+id+'" transform="'+t+'"/>'
  const pair=s=>{save('pair',s);return use('pair')+use('pair','translate(200 0) scale(-1 1)')}
  const grad=(id,colors,angle=0)=>{
    defs.push('<linearGradient id="'+prefix+id+'" gradientTransform="rotate('+angle+' .5 .5)">'+
      colors.map((c,j)=>'<stop offset="'+(j/(colors.length-1))+'" stop-color="'+c+'"/>').join('')+'</linearGradient>')
    return ref(id)
  }
  function hatch(d,angle=35,gap=2.6,alpha=.32){
    const id='etch'+defs.length
    defs.push('<pattern id="'+prefix+id+'" patternUnits="userSpaceOnUse" width="10" height="'+gap+'" patternTransform="rotate('+angle+')">'+
      path('M0 .5h10','none',.53)+'</pattern>')
    return path(d,ref(id),0,ink,alpha)
  }

  function butterfly(){
    const edge='#302821', tip=alt?'#bddcd8':'#f5b540'
    const wash=grad('glaze',alt?['#4b3730','#4289a1','#74cad1','#25769a']:['#7e3c17','#cb5019','#ed8b23','#e3a142'],-33)
    const hind='M102 92C126 83 160 89 172 108Q178 116 173 123Q176 132 168 135Q169 147 161 147Q159 157 150 156Q145 164 137 161Q130 168 123 163C111 157 106 134 102 122Z'
    const inner='M104 100L156 94Q166 108 165 117Q166 123 161 126Q164 133 157 135Q156 140 150 143Q145 150 139 148Q131 154 123 149Q114 146 104 119Z'
    const fore='M102 92Q108 70 133 48C150 33 185 22 193 30C199 36 191 61 184 72Q186 76 180 80Q181 84 175 88Q174 94 169 95Q166 102 161 101Q157 108 150 106L103 101Z'
    const cells='M104 92C115 70 137 46 161 41L147 57L152 62L145 68L155 69L150 77Q162 76 169 82L159 91Q153 97 145 97L106 98Z'
    const wings=path(hind,edge,1.1)+path(inner,wash,1.1)+hatch(inner,-60)+
      path('M103 101Q120 102 130 112L130 119L120 125L112 120M130 111L143 109L163 116M129 115L143 114L162 127M129 120Q146 126 157 136M126 122Q138 132 146 147M121 124Q126 138 135 151M116 123Q119 138 121 149M139 108L152 100','none',1.7,edge)+
      path('M107 108L121 113M110 111L119 116M113 112L120 119M116 117L117 120M125 130L129 143M134 127L144 141M148 120L157 126M140 134L146 141M142 116L156 124','none',.6,edge,.7)+
      [[170,118],[166,128],[162,138],[155,145],[147,151],[137,156],[126,157]].map(([x,y],j)=>
        oval(x,y,1.65,2.1,paper,20*j)+oval(x-4,y-3,1,1,tip)).join('')+
      path(fore,edge,1.1)+path(cells,wash,1.25)+hatch(cells,29)+
      path('M103 96L134 69L146 58M134 69L136 77L127 84L104 97M136 77L149 68M136 77L153 77M127 84L147 82L164 87M124 85L141 88L154 95M133 90L150 99M119 77Q136 59 151 52','none',1.85,edge)+
      path('M111 90L128 73M110 93L134 68M115 91L130 80M122 80L132 71M126 95L148 96M128 93L144 94M131 91L142 92M140 81L150 79','none',.55)+
      path('M152 57L167 40L173 41L164 53ZM156 65L178 50Q178 55 175 58L163 65ZM156 71L170 65L176 67L166 73Z',tip,0)+
      [[182,34,2.3,3.1],[188,37,1.5,2],[186,45,1.7,2.4],[182,54,1.8,2.7],[178,63,1.5,2.1],[174,71,1.5,2.7],[175,79,2.5,3.3],[169,86,1.8,2.8],[164,92,1.5,2.6],[156,100,1.7,2],[172,35,1,2],[165,37,1,2]].map(([x,y,a,b])=>oval(x,y,a,b,paper,38)).join('')+
      path('M104 90Q124 48 165 37M108 107C111 146 126 179 161 141M107 98L146 103','none',.6,tip,.65)+
      path('M102 86Q107 61 119 40','none',1,edge)+oval(120,38,1.2,4.5,edge,24)
    return group('translate(0 4)',pair(wings)+path('M95 93Q93 118 100 149Q107 118 105 93Z',edge,1)+
      seq(10,j=>path('M'+(96+j*.25)+' '+(110+j*3.4)+'q'+(4-j*.25)+' 1 '+(8-j*.5)+' 0','none',.8,tip,.8))+
      oval(100,96,6.2,13,edge,0,1)+oval(100,84,5,4,edge)+
      path('M98 87Q94 95 98 105M102 87Q106 95 102 105M100 91L100 110','none',.9,'#d5aa68',.9)+
      oval(97,83,1,1,paper)+oval(103,83,1,1,paper))
  }

  function fern(){
    const colors=alt?['#784323','#b96a2d','#e1b548']:['#30442a','#668042','#acac5b']
    const shade=grad('wash',colors,-71)
    // One pair of serrated leaflets per joint of each pinna.
    const leaf='M0 0Q1 -8 4 -11L4 -9L8 -16L8 -13L13 -18L13 -15L18 -19L20 -18Q19 -15 15 -11L17 -11L13 -7L15 -7L8 -3L10 -3Q5 0 0 0Z'
    save('pinna',path(leaf,shade,.85)+path('M1 -1Q10 -7 18 -17M6 -5L8 -11M8 -7L12 -13M9 -8L13 -9M3 -3L5 -8M11 -10L15 -12','none',.7)+
      path('M3 -4L8 -8M12 -12L17 -16','none',.65,'#eadb96'))
    save('blade',seq(10,j=>{
      const x=74-j*7.6, k=r(.38+j*.095)
      return use('pinna','translate('+r(x)+' 0) scale('+k+')')+use('pinna','translate('+r(x+3)+' 0) scale('+k+' -'+k+')')
    })+use('pinna','translate(79 0) rotate(46) scale(.58)')+path('M-3 1Q40 0 90 0Q42 -1 -2 -1Z','#bda75b',.65))
    const main='M36 193Q75.56 85.36 141.36 16.82'
    let art=path(main,'none',3)+path(main,'none',1.6,'#be9c51')
    for(let j=0;j<11;j++){
      const t=.17+j*.069
      const x=r(36+86*t+31*t*t), y=r(193-234*t+46*t*t)
      const k=(1-.94*(j/11)**1.54)*(j===0?.75:j===1?.93:1)
      art+=use('blade','translate('+x+' '+y+') rotate('+(-1-j*3)+') scale('+k.toFixed(2)+' '+(.81*k).toFixed(2)+')')+
        use('blade','translate('+r(x+4)+' '+r(y-7)+') rotate('+(-126+j*5)+') scale('+(k*.91).toFixed(2)+' '+(.84*k).toFixed(2)+')')
    }
    return group('translate(12 2) rotate(6 100 100)',art)
  }

  function scallop(){
    const colors=alt?['#5b4934','#bb8740','#edcb83','#fff2bc']:['#753727','#b56242','#df9c78','#ffe1ae']
    const fan=grad('fan',colors,-94)
    const polar=(a,dist)=>[r(100+dist*Math.sin(a)),r(157-dist*Math.cos(a))].join(' ')
    const ribs=19, step=2.84/ribs
    const ray=(j,t=1)=>{const a=(j-ribs/2)*step;return polar(a,t*(144-60*(Math.abs(a)/1.42)**2))}
    const fringe=t=>'M'+ray(0,t)+seq(ribs,j=>'Q'+ray(j+.5,t*1.05)+' '+ray(j+1,t))
    const body=fringe(1)+'L100 157Z'
    const ear='M95 154L164 123L156 164L123 161L108 169L95 160Z'
    const ears=pair(path(ear,fan,1)+hatch(ear,-55,2,.76)+path('M115 158L158 139M119 158L156 144M124 159L156 149M126 161L156 154','none',.8))
    return group('translate(3 15) scale(.96) rotate(-10 100 100)',ears+path(body,fan,1.2)+hatch(body,20,2.8,.25)+
      seq(ribs,j=>{
        const arc=(a,b,t)=>'M'+ray(j+a,t)+'L100 157L'+ray(j+b,t)+'Z'
        return path(arc(0,.27,1),colors[0],0,ink,.54)+path(arc(.32,.64,.982),paper,0,ink,.74)+
          path('M100 157L'+ray(j+.12,.995)+'M100 157L'+ray(j+.92,.99),'none',.55,ink,.84)+
          path('M'+ray(j+.5,.45)+'L'+ray(j+.51,.986),'none',.75,paper)+
          seq(4,k=>{const t=.95-.159*k+Math.sin(j*1.3+k*8)*.035
            return path('M'+ray(j+.13,t-.03)+'Q'+ray(j+.55,t+.06)+' '+ray(j+.9,t-.01)+'L'+ray(j+.85,t-.056)+'Q'+ray(j+.5,t-.004)+' '+ray(j+.13,t-.05)+'Z',colors[k%2],0,ink,.7)})
      })+
      seq(32,j=>path(fringe(.26+j*.023),'none',j%8===0?.95:.38,j%2?ink:paper,j%8===0?.6:.54))+
      path(fringe(.997),'none',1)+path('M83 150Q97 164 116 150Q98 177 83 150Z',colors[3],.88)+
      path('M92 155Q100 159 108 155M93 157Q100 161 107 157','none',.6))
  }

  function beetle(){
    const shell=grad('shell',alt?['#31251a','#ac642b','#ca974a','#362919']:['#142926','#225348','#548273','#1c3329'])
    const horn=grad('horn',['#201a14','#85452a','#2b1e14'])
    const sheen=alt?'#f9c674':'#bcdbab'
    const arm='M114 62Q138 53 145 25L141 23L145 20Q144 9 135 4Q139 13 132 24L127 19L125 32L118 37L116 33Q112 43 106 44L104 56Z'
    const wing='M101 101L128 94Q144 95 143 120Q143 164 119 189Q111 194 101 190Z'
    const thorax='M100 71Q122 66 135 74L141 95Q126 104 100 104Z'
    function limb(root,elbow,foot,toe,barbs){
      const form='M'+root+'L'+elbow+'L'+foot
      return path(form,'none',5.5)+path(form,'none',2.8,'#77523b')+path(form,'none',.7,'#d4b573')+
      path('M'+foot+'L'+toe,'none',2)+path(barbs,'none',1)
    }
    const legs=limb('120 86','153 75','173 40','180 24','M159 64L165 62M165 53L172 51M171 43L177 38M178 28L185 26M179 25L177 21')+
      limb('131 111','160 94','183 114','193 130','M169 102L175 103M175 108L184 109M183 114L190 115M191 127L189 131M192 128L196 129')+
      limb('132 128','153 141','167 175','182 188','M157 149L158 155M163 160L169 163M165 169L173 172M178 185L178 191M181 187L187 187')
    return pair(legs+path(arm,horn,.85)+hatch(arm,26,1.6,.64)+path('M113 50Q139 34 141 12M116 50Q136 38 142 25','none',.75,'#d7a25a')+
      path('M127 54Q153 55 156 36L149 30','none',2)+path('M148 31l-4 -7M151 31l-1 -9M154 34l2 -9','none',2.6)+
      path('M99 79L99 46L125 42Q136 48 133 68L122 79Z',shell,.9)+
      oval(131,60,4.5,6,ink,8,.8)+oval(131,58,1.1,1,paper)+
      path('M108 48L121 46L114 51M126 51L126 64L118 67','none',.8,sheen)+
      path(wing,shell,1.6)+hatch(wing,13,2.2,.6)+
      seq(10,j=>path('M'+(103+3.85*j).toFixed(1)+' 105Q'+(107+4.3*j).toFixed(1)+' 153 '+(103+1.88*j).toFixed(1)+' '+(189-j*.86).toFixed(1),'none',.75,j%2?sheen:'#110f0e',.63))+
      path('M134 109Q137 132 127 154M118 110Q112 157 108 172','none',1.6,sheen,.78)+
      path(thorax,shell,1.25)+hatch(thorax,-35,2,.65)+path('M103 75Q123 69 131 76M107 99Q121 98 135 94','none',1,sheen)+
      path('M119 78Q136 72 135 89Q132 79 119 78Z',sheen,0,ink,.6)+
      path('M100 102L109 104L100 113Z',ink,.6))
  }

  function poppy(){
    const green=grad('sage',['#526738','#889452','#bac17d'],30)
    const colors=alt?['#7b3527','#bd6559','#efb496','#fae3ba']:['#4b1d16','#b2391c','#db5831','#f28d56']
    const red=grad('madder',colors,-93)
    const leaf='M0 0Q5 -16 17 -23L13 -14L31 -28L26 -16L40 -27L41 -24L66 -32L50 -17L53 -16L35 -10L40 -6L21 -3L26 -1Q12 4 0 0Z'
    save('foliage',path(leaf,green,.68)+hatch(leaf,55,2,.62)+path('M0 0Q36 -11 62 -30M12 -4L17 -10M21 -8L26 -16M31 -13L40 -20M41 -18L47 -19M11 -3L17 0M21 -7L32 -7M32 -13L42 -13','none',.72))
    const bud='M170 69Q158 62 156 77Q153 99 177 110Q193 82 170 69Z'
    const petal='M0 2C-8 -2 -31 -3 -41 -30Q-53 -52 -33 -57Q-27 -66 -17 -62Q-10 -72 -3 -66Q3 -73 10 -66Q19 -70 25 -60C43 -63 49 -41 32 -27C23 -11 7 -4 0 2Z'
    save('petal',path(petal,red,1,'#6a281d')+hatch(petal,-86,2.4,.32)+
      seq(22,j=>{const x=j*3.5-37
        return path('M0 0Q'+r(x*.85+4*Math.sin(j))+' -19 '+x+' '+r(-60+Math.cos(j)*5+x*x*.011),'none',.65,j%4===0?paper:'#722918',.64)})+
      path('M-36 -54Q-21 -72 -10 -47Q-10 -67 -1 -65Q-12 -71 -18 -61Q-27 -65 -36 -54Z',paper,0,ink,.48))
    const stems='M73 192C104 145 84 125 81 76M89 152Q136 129 137 83Q149 18 169 72'
    return path(stems,'none',3.8)+path(stems,'none',2,green)+
      use('foliage','translate(83 174) scale(-1 .87)')+use('foliage','translate(81 177) rotate(5) scale(1.38 .83)')+
      use('foliage','translate(120 125) rotate(2) scale(.8 .65)')+path(bud,green,1)+hatch(bud,-39,1.7,.78)+
      path('M166 69Q174 86 177 108M163 72Q160 88 176 105M169 69Q186 88 177 108','none',.9)+
      group('translate(80 75)',seq(5,j=>use('petal','rotate('+(j*72+14)+') scale('+(1-j*.055)+' '+(1-j*.026)+')'))+
      oval(0,0,21,20,'#401f13')+seq(37,j=>group('rotate('+r(360*j/37)+')',path('M0 0L2 -21','none',.8,'#f2b939')+oval(1,-19-(j%3)*2,1.1,2.5,j%3?'#281e13':'#dfad44',21,.46)))+
      oval(0,0,11,11,'#d9b65b',0,1)+seq(10,j=>group('rotate('+j*36+')',path('M0 -2L1 -10','none',1.6)))+oval(0,0,3,3,'#6a4c28'))
  }

  function dragonfly(){
    const color=alt?'#b94425':'#38797a', light=alt?'#ef9852':'#78b6a4'
    const body=grad('blue',[ink,color,light,color,ink])
    const front='M104 71Q160 23 192 32C205 51 155 61 104 74Z'
    const back='M105 76Q171 54 190 70C197 83 169 98 140 92Q118 101 105 76Z'
    const wingwash=grad('glass',['#b88b42','#f9e8bf','#d3d9c6','#ffecca'],15)
    let wings=path(back,wingwash,1,ink,.65)+path(front,wingwash,1,ink,.65)+hatch(front,55,2,.52)+hatch(back,56,2,.5)
    wings+=path('M106 70Q150 36 188 36M109 71Q142 50 190 40M111 71Q153 54 182 47M115 70Q145 63 170 51M110 77Q164 63 187 73M109 78Q165 74 186 79M108 79Q156 88 180 84M110 81Q126 94 161 90M111 79L146 91M128 70L139 79M153 77L177 85','none',.77)+
      path('M176 31L188 32L186 36L174 36ZM176 65L185 68L184 71L175 69Z',ink,.7)+
      seq(20,j=>{const x=115+j*3.7
        return path('M'+r(x)+' '+r(63-j*2.92+j*j*.073)+'l'+r((j-7)*.5)+' '+r(7+j*.32)+'M'+r(x)+' '+r(73-j*1.42+j*j*.057)+'l'+r((j-8)*.56)+' '+r(12+j*1.46-.092*j*j),'none',.42)})
    return group('translate(-10 0) rotate(11 100 100)',pair(wings+path('M105 60L115 42L122 49M105 66L119 54L131 54M107 77L121 97L129 97','none',1.5))+
      seq(10,j=>{const x=j* .12,y=77+j*10.6,w=4.6-x
        return path('M'+r(100-w)+' '+r(y)+'h'+r(2*w)+'l.5 11h-'+r(2*w+1)+'Z',body,.9)+path('M98 '+r(y+1)+'h4','none',.8,paper)})+
      path('M97 180L96 188L100 185L104 188L103 180Z',ink,.8)+
      oval(100,66,9,20,body,0,1.25)+path('M94 64L105 76M94 71L106 78M95 77L104 81','none',1)+
      oval(100,45,8,6,ink)+oval(94,46,6.6,7,color,-19,1)+oval(106,46,6.6,7,color,19,1)+
      oval(93,44,2.8,2,light)+oval(105,44,2.8,2,light)+path('M99 40L95 33M101 40L105 33','none',1))
  }

  const image=[fern,scallop,beetle,butterfly,poppy,dragonfly][index%6]()
  return '<svg width="100%" height="100%" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" stroke-linejoin="round" stroke-linecap="round"><defs>'+defs.join('')+'</defs>'+image+'</svg>'
}
