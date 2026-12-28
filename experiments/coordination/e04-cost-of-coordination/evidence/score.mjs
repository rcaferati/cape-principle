export function score({cases,controls},bounds){
  const N=cases.length
  const observed={
    P1:controls.filter(([end,full],i)=>end===[N,0,N][i]&&full===[N,0,0][i]).length,
    P2:0,P3:0,P4:0,P5:0,P6:0,P7:0,P8:0,P9:0,P10:0,P11:0,P12:0,P13:0
  }
  for(const [layout,,mode,,,,,runs] of cases){
    const meters=k=>runs[k][1], errors=k=>runs[k][2], fails=k=>errors(k)[0]>0
    for(let k=0;k<5;k++)if(fails(k))observed.P2++
    if(runs[0][0]!==runs[1][0]||meters(0).join()!==meters(1).join())observed.P3++
    if(runs[9][0]!==runs[10][0]||runs[15][0]!==runs[16][0])observed.P4++
    if(mode==='peer'){
      observed.P5+=meters(3)[8]-meters(2)[8]
      if(fails(17))observed.P7++
      if(fails(18)){
        observed.P8++
        if(!errors(18)[7])observed.P9++
      }
    }
    observed.P6+=meters(2)[8]
    if(layout==='shared')observed.P10+=errors(5)[1]+errors(6)[1]+errors(7)[1]+errors(8)[1]-errors(9)[1]
    if(fails(9)&&!errors(9)[8])observed.P11++
    if(mode==='echo'&&fails(17)&&!errors(17)[7])observed.P12++
    if(fails(15)&&!errors(15)[1])observed.P13++
  }
  const passed={}
  for(const [id,y] of Object.entries(observed)){
    const [lo,hi]=bounds[id]
    passed[id]=y>=lo&&y<=hi
  }
  return {observed,passed}
}
