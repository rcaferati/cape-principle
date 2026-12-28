// The table uses the same horizontal coordinate system as the cutting controls.
// The silk, tools and lighting are illustrations. None of them choose a cut.
var {renderCloth,drawSwatch}=(()=>{
  const tau=Math.PI*2, cache=new WeakMap()
  const brass=['#81501f','#d4a65b','#ffedae','#dca758','#ab702e','#deaf63','#fff0b9','#9a6229']
  const wine=['#360e21','#61142e','#8d203d','#ad3852','#ca6070','#e49590']
  const indigo=['#0e112a','#202447','#353b67','#4a548a','#737bb0','#a2b1d2']

  function surface(w,h) {
    const canvas=document.createElement('canvas')
    canvas.width=Math.max(1,Math.ceil(w))
    canvas.height=Math.max(1,Math.ceil(h))
    return canvas
  }
  function gradient(c,x,y,X,Y,colors) {
    const g=c.createLinearGradient(x,y,X,Y)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    return g
  }
  function rect(c,x,y,w,h,color) {
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  function paint(c,p,fill,stroke,weight=1,rule='nonzero') {
    if(typeof p==='string')p=new Path2D(p)
    if(fill){c.fillStyle=fill;c.fill(p,rule)}
    if(stroke){c.lineWidth=weight;c.strokeStyle=stroke;c.stroke(p)}
  }
  function ellipse(c,x,y,a,b,fill,stroke,weight=1) {
    const p=new Path2D()
    p.ellipse(x,y,a,b,0,0,tau)
    paint(c,p,fill,stroke,weight)
  }
  function line(c,x,y,X,Y,color,width=1) {
    c.strokeStyle=color;c.lineWidth=width
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()
  }
  function shadow(c,color,dx,dy,blur) {
    const scale=Math.hypot(c.getTransform().a,c.getTransform().b)
    c.shadowColor=color;c.shadowOffsetX=dx*scale;c.shadowOffsetY=dy*scale;c.shadowBlur=blur*scale
  }

  // A small tiled weave. The fibres alternate above and below one another.
  const weaves=new Map()
  function weave(c,x,y,w,h,kind) {
    if(!weaves.has(kind)){
      const tile=surface(192,192),ctx=tile.getContext('2d')
      const rgba=ctx.createImageData(192,192),pixels=rgba.data
      let seed=8217
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5)
      const lines=Array.from({length:192},rand)
      for(let j=0;j<192;j++)for(let i=0;i<192;i++){
        const k=(j*192+i)*4
        const thread=(i%4<2?1:-1)*(j%4<2?1:-1)
        const fuzz=rand()+lines[i]*.52+lines[j]*.4
        const v=kind==='silk'?thread*4+fuzz*15+(j%3===0?4:-2):
          kind==='linen'?thread*4+fuzz*7:rand()*16+lines[j]*9
        pixels[k]=pixels[k+1]=pixels[k+2]=v>0?255:0
        pixels[k+3]=Math.abs(v)
      }
      ctx.putImageData(rgba,0,0)
      weaves.set(kind,tile)
    }
    c.save()
    const pattern=c.createPattern(weaves.get(kind),'repeat')
    // Maintain visible grain at both narrow and wide aspect ratios.
    const pitch=Math.max(.55,.83/Math.hypot(c.getTransform().a,c.getTransform().b))
    c.translate(x,y);c.scale(pitch,pitch)
    rect(c,0,0,w/pitch,h/pitch,pattern)
    c.restore()
  }

  // Sample curved bands of reflected light. Warp the highlights gently down the length.
  function satin(c,w,h,tone) {
    const palette=(tone==='indigo'?indigo:wine).map(v=>v.slice(1).match(/../g).map(t=>parseInt(t,16)))
    const colors=Array.from({length:256},(_,i)=>{
      const u=i/255*(palette.length-1),a=Math.min(palette.length-2,Math.floor(u))
      return palette[a].map((x,j)=>Math.round(x+(palette[a+1][j]-x)*(u-a)))
    })
    const sheet=surface(Math.min(1200,w*1.25),Math.min(320,h*1.25))
    const W=sheet.width,H=sheet.height,t=sheet.getContext('2d')
    const data=t.createImageData(W,H)
    const s=Math.sin
    for(let j=0;j<H;j++){
      const v=j/H,q=v-.5
      const arc=3.9*s(v*5)+5*q*q,edge=59*q*q
      for(let i=0;i<W;i++){
        const x=i/W*w*(152/h)
        const z=x+arc+11*q*s(.029*x)+3*q*s(.094*x)
        const soft=.46*s(z*.043-.7)+.31*s(z*.071+.3)+.21*s(z*.113-.2)+.15*s(z*.163+1.4)
        const sharp=Math.max(0,s(z*.073+.6)+.19*s(z*.154))
        let intensity=116+soft*54+sharp**6*18+6*s(v*9+.009*x)+10*s(z*.015)-edge
        intensity+=6*s(z*.26+q*.8)+3*s(z*.51+v+.07*x)+2*s(z*.94)
        const rgb=colors[Math.max(0,Math.min(255,intensity|0))],idx=(W*j+i)*4
        data.data[idx]=rgb[0];data.data[idx+1]=rgb[1];data.data[idx+2]=rgb[2];data.data[idx+3]=255
      }
    }
    t.putImageData(data,0,0)
    c.drawImage(sheet,0,0,w,h)
  }

  function rosette(c,x,y,size,fill) {
    c.save();c.translate(x,y);c.scale(size,size)
    const petal=new Path2D('M0 -1 Q.43 -.53 0 -.12 Q-.43 -.53 0 -1 Z')
    for(let i=0;i<8;i++){
      paint(c,petal,fill)
      c.rotate(tau/8)
    }
    c.restore()
  }
  function hem(c,w,h) {
    const metal=gradient(c,0,0,w,0,['#c88a48','#ffe7a0','#cf9653','#f9d391','#b77f43','#ffdf93','#be874e'])
    const unit=h/152
    c.save();c.scale(unit,unit);const end=w/unit
    for(const flip of [false,true]){
      c.save()
      if(flip){c.translate(0,152);c.scale(1,-1)}
      rect(c,0,0,end,1,'#f7c39b70')
      rect(c,0,1,end,1,'#270e19ad')
      rect(c,0,3,end,13,'#12092045')
      for(const [y,t] of [[3,1.1],[5,.55],[14,.55],[16,1],[18,.55]])rect(c,0,y,end,t,metal)
      for(let x=-6;x<end+14;x+=18){
        c.save();c.translate(x,9.8)
        paint(c,'M-9 0 L0 -4.25 L9 0 L0 4.25 Z',null,metal,.85)
        paint(c,'M-4 0 L0 -2.05 L4 0 L0 2.05 Z',metal)
        ellipse(c,9,0,1.35,1.35,metal)
        line(c,7,2.6,11,2.6,metal,.7);line(c,7,-2.6,11,-2.6,metal,.7)
        c.restore()
      }
      c.setLineDash([2,2])
      line(c,0,20,end,20,'#ffe3a46b',.65)
      c.restore()
    }
    c.restore()
  }
  function cloth(c,x,y,w,h,tone) {
    c.save();c.translate(x,y)
    c.beginPath();c.rect(0,0,w,h);c.clip()
    satin(c,w,h,tone)
    // A repeating jacquard motif is woven into the silk below the two metallic selvedges.
    c.save()
    const unit=h/152
    c.scale(unit,unit)
    c.globalCompositeOperation='soft-light'
    for(let a=-25;a<w/unit+60;a+=74){
      c.save();c.translate(a,76)
      paint(c,'M0 -42 Q6 -22 37 0 Q6 22 0 42 Q-6 22 -37 0 Q-6 -22 0 -42 Z',null,'#f6bf9444',1.2)
      paint(c,'M0 -30 Q4 -14 24 0 Q4 14 0 30 Q-4 14 -24 0 Q-4 -14 0 -30 Z','#23091931','#ffdf9f48',.8)
      rosette(c,0,0,14,'#ffc68976')
      for(const d of [-1,1]){
        rosette(c,37,30*d,4.5,'#ffdd94a8')
        ellipse(c,0,48*d,1.2,1.2,'#ffdd94b0')
        ellipse(c,30*d,0,1.15,1.15,'#ffdd94b0')
      }
      c.restore()
    }
    c.restore()
    hem(c,w,h)
    weave(c,0,0,w,h,'silk')
    rect(c,w-1,0,1,h,'#250e1d6b')
    for(let j=0;j<h;j+=1.7)line(c,w-2.3,j,w,j,'#f9ceaa52',.7)
    c.restore()
  }

  function bolt(c,L,y,h,tone) {
    const radius=Math.min(32,L*.438),x=L-radius,ry=radius*.37
    const wineTone=tone!=='indigo'
    const silk=wineTone?
      ['#370c1d','#741633','#b7445a','#d47676','#a02a48','#65162e','#390d1f']:
      ['#10132b','#292b52','#525989','#777fb1','#4f4e78','#252649','#121328']
    const face=gradient(c,x-radius,y,L,y,silk)
    c.save()
    shadow(c,'#24071069',3,6,8)
    rect(c,x-radius,y,2*radius,h,face)
    ellipse(c,x,y+h,radius,ry,face)
    c.restore()
    rect(c,x-radius,y,2*radius,h,face)
    c.save()
    c.beginPath();c.rect(x-radius,y,2*radius,h+ry+1);c.clip()
    for(const d of [5,7,16,18,h-18,h-16,h-7,h-5]){
      c.beginPath();c.ellipse(x,y+d,radius,ry,0,0,Math.PI)
      c.strokeStyle=gradient(c,x-radius,0,L,0,brass);c.lineWidth=d===5||d===h-5?1.5:.8;c.stroke()
    }
    for(let j=0;j<15;j++){
      const a=(j+.5)/15*Math.PI,xx=x+Math.cos(a)*radius
      for(const d of [11,h-11])
        ellipse(c,xx,y+d+Math.sin(a)*ry,Math.sin(a)*1.5,1.8,'#e1b871cd')
    }
    c.restore()
    ellipse(c,x,y,radius,ry,wineTone?'#65192d':'#292752','#27141b',1)
    for(let r=radius-1;r>radius*.37;r-=1.55){
      ellipse(c,x,y,r,r*.37,null,gradient(c,x-radius,0,L,0,['#f4bd9577','#f5c591bf','#ab6a575c']),.66)
    }
    ellipse(c,x,y,radius*.36,ry*.4,'#c9955d','#743b26')
    ellipse(c,x,y,radius*.29,ry*.28,'#361e20','#ffe0a9',.55)
    rect(c,L,y,Math.min(26,radius),h,gradient(c,L,0,L+radius,0,['#190c1dc4','#13071934','#1d0b0f00']))
  }

  function ruler(c,W,L,R,n) {
    const y=259,h=43,m=Math.min(25,(W-R)*.83),left=L-m,right=R+m,w=right-left
    const body=new Path2D()
    body.roundRect(left,y,w,h,3)
    c.save(); shadow(c,'#49280365',.3,3.2,3)
    paint(c,body,'#7d5327','#805020',1)
    c.restore()
    rect(c,left+1,y+1,w-2,h-3,gradient(c,0,y,0,y+h,['#f5dba1','#d3a75e','#deb678','#e5c78a','#ba8b49']))
    rect(c,left+1,y+1,w-2,h-3,gradient(c,L,0,R,0,['#8446154d','#fff2bc77','#82441152','#fff3b45b','#b67c3744']))
    weave(c,left+1,y+1,w-2,h-3,'brass')
    line(c,left+1,y+1,right-2,y+1,'#fff1b2',1.3)
    line(c,left+1,y+h-3,right-1,y+h-3,'#ffecb56d',1)
    const interval=(R-L)/n
    const subdiv=interval<42?5:10
    for(let i=0;i<=n*subdiv;i++){
      const a=L+i*interval/subdiv
      const size=i%subdiv===0?14:i%5===0?10:6
      line(c,a+.45,y+2,a+.45,y+size+1,'#f8df9a',.9)
      line(c,a,y+2,a,y+size,'#50361c',size>10?1.25:.78)
    }
    c.textBaseline='middle';c.textAlign='center'
    c.font='bold '+(W<620?17:15)+'px Georgia,serif'
    for(let i=0;i<=n;i++){
      const x=L+i*interval
      c.fillStyle='#ffebbe97';c.fillText(i,x+.45,y+28.6)
      c.fillStyle='#4e351f';c.fillText(i,x,y+28)
    }
    for(const x of [L-m*.62,R+m*.62]){
      ellipse(c,x,y+13,3.5,3.5,'#ffe09a88')
      ellipse(c,x,y+12,3.5,3.5,gradient(c,x-2,y+9,x+4,y+14,brass),'#795127',.8)
      line(c,x-1.6,y+13,x+1.6,y+11,'#80522c',.85)
    }
  }

  function plate(canvas,length,tone) {
    const stamp=[canvas.width,canvas.height,length,tone].join('/')
    const seen=cache.get(canvas)
    if(seen?.stamp===stamp)return seen.image
    const image=surface(canvas.width,canvas.height),c=image.getContext('2d')
    const u=canvas.height/320,W=canvas.width/u,L=W*.105,R=W*.945
    c.scale(u,u)
    rect(c,0,0,W,320,gradient(c,0,0,W,320,['#ede0ca','#f8efdd','#efe1c9']))
    weave(c,0,0,W,320,'linen')
    c.save()
    shadow(c,'#33161566',1.75,4.5,7)
    rect(c,L,84,R-L,152,'#785050')
    c.restore()
    cloth(c,L,84,R-L,152,tone)
    bolt(c,L,84,152,tone)
    ruler(c,W,L,R,length)
    cache.set(canvas,{stamp,image})
    return image
  }

  function shears(c,x,W) {
    c.save()
    const scale=Math.min(1.02,W*.0027)
    c.translate(x,101);c.scale(scale,scale);c.rotate(.165)
    // Blades meet at the pin. The bright edge of the long blade follows the cut.
    const front='M-7 -10 Q4 -11 8 4 Q16 54 19.3 114 Q15.5 113 13.3 102 L-4 24 Q-8 7 -7 -10 Z'
    const back='M-7 -10 Q-9 2 -13 44 L-17 108 Q-12 104 -10.5 94 L4 24 L7 -9 Z'
    const neckA='M-7 2 Q-6 -21 -25 -27 L-17 -36 Q-14 -26 -5 -24 Q-2 -27 -2 -36 L3 -34 Q0 -21 5 -6 L4 1 Z'
    const neckB='M-2 -2 Q-5 -20 6 -44 L14 -40 Q9 -30 10 -23 Q12 -26 18 -39 L25 -36 Q13 -32 7 -2 Z'
    const loops=[[-25,-58,17.5,30,-.36],[20,-56,15.8,21.5,.27]]
    function ring(a,b,shrink){
      const p=new Path2D()
      p.ellipse(0,0,a-shrink,b-shrink,0,0,tau)
      p.moveTo(a-5+shrink,0)
      p.ellipse(0,0,a-5+shrink,b-6+shrink,0,0,tau)
      return p
    }
    function loopsAt(yOffset,draw){
      for(const [x,y,a,b,t] of loops){
        c.save();c.translate(x,y+yOffset);c.rotate(t)
        draw(a,b)
        c.restore()
      }
    }
    c.save()
    shadow(c,'#10060acc',2,3,4.5)
    for(const shape of [back,front,neckA,neckB])paint(c,shape,'#54341b')
    loopsAt(1.5,(a,b)=>paint(c,ring(a,b,0),'#6b3b18','#583015',.7,'evenodd'))
    c.restore()

    paint(c,back,gradient(c,-12,0,3,2,['#eee3ca','#a99379','#4b4545','#92867a','#f8e8b4']),'#473a32',.85)
    paint(c,'M-11 8 L-16.8 107 L-10 53 Z','#faf5da')
    paint(c,neckB,gradient(c,1,-28,18,-20,brass),'#69441f',1)
    paint(c,front,gradient(c,-7,0,7,-2,['#fff9e6','#cdc7b0','#716c61','#cabdaa','#ede7d3','#a4977f']),'#473a32',.85)
    paint(c,'M4 8 L19.3 114 Q15 110 14 100 Z','#fffce9','#b8ab91',.45)
    paint(c,'M-4 6 L12 91 L-4 24 Z','#746354')
    line(c,2,13,14,86,'#938369',.6)
    paint(c,neckA,gradient(c,-17,-27,5,-34,brass),'#724721',1)
    paint(c,'M-18 -30 Q-4 -23 -3 -8 M16 -31 Q6 -25 6 -13',null,'#fff1b4',1.4)
    loopsAt(0,(a,b)=>{
      const g=gradient(c,-a,-b,a,b,brass)
      paint(c,ring(a,b,0),g,'#663e18',.85,'evenodd')
      ellipse(c,0,0,a-1,b-1,null,'#fff5c290',1.2)
      ellipse(c,0,0,a-4.4,b-5.4,null,'#795022c7',.75)
      c.setLineDash([1.5,2.2])
      ellipse(c,0,0,a-2.7,b-3,null,'#663401b0',.65)
    })
    ellipse(c,0,1.4,9,9,'#493121')
    ellipse(c,0,0,9,9,gradient(c,-5,-7,8,5,brass),'#6b4123',.9)
    ellipse(c,0,0,7.1,7.1,null,'#80552b',.8)
    ellipse(c,0,0,5.3,5.3,gradient(c,-4,-4,3,5,['#fff1ad','#ce9651','#fce3a0']),'#80552b',.7)
    line(c,-3.1,2.1,3.3,-2.1,'#67411f',1.4)
    line(c,-3.1,3,3.3,-1.2,'#fff1c7',.6)
    c.restore()
  }

  function renderCloth(canvas,length,start,take=2,tone='wine'){
    if(!canvas.width||!canvas.height||!(length>0))return
    const c=canvas.getContext('2d'),u=canvas.height/320,W=canvas.width/u
    const L=.105*W,R=.945*W
    const a=L+(R-L)*start/length,b=L+(R-L)*(start+take)/length
    c.save()
    c.setTransform(1,0,0,1,0,0)
    c.drawImage(plate(canvas,length,tone),0,0)
    c.scale(u,u)
    const shadowInk=tone==='indigo'?'#09082144':'#2f071938'
    rect(c,L,84,a-L,152,shadowInk)
    rect(c,b,84,R-b,152,shadowInk)
    c.save()
    c.globalCompositeOperation='screen'
    rect(c,a,84,b-a,152,gradient(c,a,0,b,0,['#fbd38552','#fad89827','#f3c88d2d','#ffd68849']))
    c.restore()
    // The ruler brackets the banner. Only boundaries inside the silk require a cut.
    const cuts=[]
    if(start>0)cuts.push(a)
    if(start+take<length)cuts.push(b)
    for(const x of cuts){
      line(c,x,78,x,243,'#2f1a1ab0',2.5)
      c.save()
      c.setLineDash([5,3])
      line(c,x,78,x,244,'#fff1bd',1.8)
      c.restore()
      c.save();c.translate(x,0)
      for(const d of [1,-1]){
        c.save()
        if(d<0){c.translate(0,320);c.scale(1,-1)}
        paint(c,'M-5.2 69 L5.2 69 L0 79 Z','#842240','#fbebc5',.8)
        c.restore()
      }
      c.restore()
    }
    rect(c,a,255,b-a,3.4,'#83203a')
    for(const x of [a,b])ellipse(c,x,256.7,3.25,3.25,'#82203d','#fcdf9a',.9)
    if(cuts.length)shears(c,cuts[0],W)
    c.restore()
  }

  function drawSwatch(canvas,tone='wine'){
    if(!canvas.width||!canvas.height)return
    const stamp=['ribbon',canvas.width,canvas.height,tone].join('/')
    const c=canvas.getContext('2d'),u=canvas.height/152
    if(cache.get(canvas)?.stamp!==stamp){
      const image=surface(canvas.width,canvas.height),ctx=image.getContext('2d')
      ctx.scale(u,u)
      cloth(ctx,0,0,canvas.width/u,152,tone)
      cache.set(canvas,{stamp,image})
    }
    c.save()
    c.setTransform(1,0,0,1,0,0)
    c.drawImage(cache.get(canvas).image,0,0)
    c.restore()
  }
  return {renderCloth,drawSwatch}
})()
