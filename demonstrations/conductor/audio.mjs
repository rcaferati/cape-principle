// Original 96 BPM chamber groove. The visual sequencer and the sound share
// one score. Events are [sixteenth, velocity, held steps, ...MIDI notes].
// For hats the third value is the decay length in seconds.
export const barSeconds = 2.5
export const audioRate = 32000
const cuePhrases = [
  [ // Kick
    [[0,1],[7,.74],[10,.91]],
    [[0,1],[3,.62],[6,.89],[8,.94],[11,.67],[14,.86]],
    [[0,1],[4,.89],[8,.96],[12,.89]],
    [[0,1],[2,.6],[5,.86],[9,.96],[10,.52],[15,.65]]
  ],
  [ // Snare
    [[4,1],[12,.92]],
    [[3,.21],[4,.94],[10,.31],[12,1],[15,.32]],
    [[2,.32],[4,1],[7,.28],[11,.45],[12,.94],[14,.34]],
    [[5,.24],[8,1],[13,.32],[15,.55]]
  ],
  [ // Hi-hat
    [[0,.42],[2,.84],[4,.44],[6,1,.19],[8,.46],[10,.82],[12,.42],[14,.95]],
    [[0,.83],[1,.32],[2,.61],[5,.44],[6,1],[8,.72],[9,.3],[10,.75],[13,.43],[14,.92,.22],[15,.29]],
    [[2,.98,.26],[6,.83,.26],[10,1,.26],[14,.85,.21]],
    [[0,.7],[3,1],[5,.54],[7,.43],[8,.7],[11,.86,.16],[14,.72],[15,.32]]
  ],
  [ // Bass
    [[0,1,4,38],[6,.81,1,45],[9,.9,3,48],[13,.74,2,43]],
    [[0,1,2,38],[3,.88,2,50],[6,.77,1,48],[8,.94,1,45],[10,.84,2,43],[14,.83,1,45]],
    [[0,1,3,41],[4,.8,2,45],[7,.72,1,48],[8,.93,3,43],[12,.82,1,50],[14,.76,2,48]],
    [[0,1,6,38],[8,.91,4,36],[13,.76,2,33]]
  ],
  [ // Felt piano
    [[0,.86,4,53,57,60,64],[6,.61,2,57,64],[10,.91,4,55,60,64,69]],
    [[2,.9,2,53,60,64],[5,.68,1,57,62],[7,.78,2,57,60,65],[10,.87,2,55,60,64],[14,.69,1,57,62]],
    [[0,.83,3,53,57],[2,.68,2,60],[4,.87,3,64,69],[7,.62,1,67],[8,.8,2,60,64],[11,.7,2,57],[13,.83,2,55,62]],
    [[0,.91,6,57,60,65,69],[8,.86,5,55,60,64,67],[15,.5,1,64]]
  ],
  [ // Strings
    [[0,.91,8,69,74],[8,.86,8,67,72]],
    [[0,.92,4,62,69],[4,.83,2,65,72],[6,.93,4,64,67],[10,.81,2,60,64],[12,.94,4,62,69]],
    [[0,.79,3,69,74],[3,.85,3,72,76],[6,.98,6,76,81],[12,.87,4,72,79]],
    [[0,.96,10,57,64,72],[10,.81,6,55,62,69]]
  ]
]

export function phrase(trackIndex, variant) {
  const events = cuePhrases[trackIndex]?.[variant]
  if (!Array.isArray(events)) throw RangeError('Invalid instrument or variation')
  const row = Array(16).fill(0)
  for (const [step, velocity] of events) row[step] = velocity
  return row
}

const cueSamples = barSeconds * audioRate
const cueTau = Math.PI * 2
const cueStereo = () => [new Float32Array(cueSamples), new Float32Array(cueSamples)]
const cueCache = new Map()
const cuePeak = [.292,.165,.064,.174,.143,.131] // worst possible summed peak < .97
const cueRamp = x => Math.max(0,Math.min(1,x))

function cueStem(track, variation) {
  const key = 4*track+variation
  if (cueCache.has(key)) return cueCache.get(key)
  const dry = cueStereo()
  let seed = 19621 + key*719
  const noise = () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    return seed/2147483648 - 1
  }
  // Write tails across the bar line. Starting one bar later yields the
  // same signal, even when a note rings into the next downbeat.
  function voice(start, duration, pan, velocity, sample) {
    const left = Math.sqrt(.5-.5*pan)*velocity
    const right = Math.sqrt(.5+.5*pan)*velocity
    const n = Math.round(duration*audioRate)
    const first = Math.round(start*audioRate)
    for (let i=0; i<n; ++i) {
      const j=(first+i)%cueSamples
      const s=sample(i/audioRate)*cueRamp((n-i)/(audioRate*.009))
      dry[0][j] += left*s
      dry[1][j] += right*s
    }
  }
  for (const [step,v,hold,...notes] of cuePhrases[track][variation]) {
    const at=step*barSeconds/16 + (step%2)*.013
    if (track===0) {
      voice(at,.42,0,v,t=>{
        const p=cueTau*(54*t+2.7*(1-Math.exp(-52*t)))
        const drum=Math.sin(p)+.21*Math.sin(2*p)*Math.exp(-27*t)
        return cueRamp(t/.0018)*(drum*Math.exp(-10*t)+.24*noise()*Math.exp(-200*t))
      })
    } else if (track===1) {
      let low=0, prev=0
      voice(at,.31,-.09,v,t=>{
        const raw=noise()
        low+=.28*(raw-low)
        const wire=raw-.37*prev-.6*low
        prev=raw
        const skin=Math.sin(cueTau*191*t+.8*(1-Math.exp(-120*t)))+.55*Math.sin(cueTau*319*t)
        return cueRamp(t/.001)*(skin*Math.exp(-34*t)+1.15*wire*Math.exp(-17*t))
      })
    } else if(track===2) {
      const length=hold || .087
      let prev=0
      voice(at,length,.31,v,t=>{
        const raw=noise()
        const cymbal=.16*Math.sin(cueTau*6535*t)+.22*Math.sin(cueTau*8537*t)
        const hit=raw-prev+cymbal
        prev=raw
        return cueRamp(t/.001)*hit*Math.exp(-4.6*t/length)
      })
    } else {
      const len=hold*barSeconds/16
      notes.forEach((midi,i)=>{
        const omega=cueTau*440*(2**((midi-69)/12))
        if(track===3) {
          voice(at,len+.06,0,v,t=>{
            const a=omega*t
            const env=cueRamp(t/.008)*Math.exp(-1.9*t-38*Math.max(0,t-len+.022))
            return env*(Math.sin(a)+.43*Math.sin(2*a)+.15*Math.sin(3*a)*Math.exp(-5*t))
          })
        } else if (track===4) {
          voice(at+.007*i,len+.46,-.28+.17*i,v,t=>{
            const a=omega*t
            const env=cueRamp(t/.0045)*Math.exp(-2.8*t-9*Math.max(0,t-len))
            const body=.62*Math.sin(a)+.38*Math.sin(a*1.002)
            const hammer=.36*Math.sin(2.003*a)+.2*Math.sin(3.011*a)+.12*Math.sin(4.026*a)
            return env*(body+hammer*Math.exp(-6*t))
          })
        } else {
          for(const side of [-1,1]) {
            voice(at+.01*i,len+.22,side*.6,v,t=>{
              const vibrato=.18*Math.sin(cueTau*5.1*t+i+side)*cueRamp(t/.17)
              const a=omega*t*(1+side*.0021)+vibrato
              const env=cueRamp(t/.107)*cueRamp((len+.218-t)/.31)
              return env*(Math.sin(a)+.41*Math.sin(2*a)+.21*Math.sin(3*a)+.102*Math.sin(4*a))
            })
          }
        }
      })
    }
  }
  // Short stereo room reflections, also periodic. Keep normalization
  // per phrase so another instrument's edit cannot change this stem.
  const taps=track===1||track>=4 ? [[.021,.12],[.038,.09],[.071,.07],[.132,.055],[.234,.04]] : []
  const wet = dry.map(channel=>channel.slice())
  for(let c=0;c<2;c++) for(const [time,gain] of taps) {
    const offset=Math.round(audioRate*(time+.004*c))
    for(let j=0;j<cueSamples;j++) wet[c][j]+=dry[1-c][(j+cueSamples-offset)%cueSamples]*gain
  }
  let peak=0
  for(const channel of wet) for(let j=0;j<cueSamples;j++) peak=Math.max(peak,Math.abs(channel[j]))
  const trim=cuePeak[track]/peak
  for(const channel of wet) for(let j=0;j<cueSamples;j++) channel[j]*=trim
  cueCache.set(key,wet)
  return wet
}

function cueCheck(score, solo) {
  if(typeof score!=='string'||!/^[0-3]{6}$/.test(score)) throw RangeError('Invalid six-part score')
  if(!Number.isInteger(solo)||solo< -1||solo>5) throw RangeError('Invalid solo instrument')
}

// Always return fresh arrays. Deterministic rendering needs no audio device.
export function renderBar(score, solo=-1) {
  cueCheck(score,solo)
  const mix=cueStereo()
  for(let track=0;track<6;track++) {
    if(solo>=0&&solo!==track) continue
    const stem=cueStem(track,+score[track])
    for(let c=0;c<2;c++) for(let j=0;j<cueSamples;j++) mix[c][j]+=stem[c][j]
  }
  return mix
}

export function createPlayer(onStep=()=>{}) {
  let ctx, volume, active, revision=0, level=.75
  function halt() {
    ++revision
    if(!active) return
    const {source, gate, clock}=active
    active=null
    clearInterval(clock)
    source.onended=null
    const now=ctx.currentTime
    gate.gain.cancelScheduledValues(now)
    gate.gain.setTargetAtTime(0,now,.003)
    source.stop(now+.021)
  }
  return {
    setVolume(value){
      if (!Number.isFinite(value)) throw RangeError('Invalid volume')
      level=cueRamp(value)
      if(volume) volume.gain.setTargetAtTime(level,ctx.currentTime,.014)
    },
    stop(){
      halt()
      onStep(-1)
    },
    async play(score, loops=2, solo=-1){
      cueCheck(score,solo)
      if(!Number.isSafeInteger(loops)||loops<1) throw RangeError('Invalid loop count')
      halt()
      const id=revision
      // Context creation and resume only happen on a user-requested play.
      if(!ctx||ctx.state==='closed') {
        const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
        if(!Audio) throw Error('Web Audio is unavailable in this browser.')
        ctx=new Audio()
        volume=ctx.createGain()
        volume.gain.value=level
        volume.connect(ctx.destination)
      }
      if(ctx.state!=='running') await ctx.resume()
      if(id!==revision) return
      const bar=renderBar(score,solo)
      const buffer=ctx.createBuffer(2,cueSamples,audioRate)
      for(let c=0;c<2;c++) buffer.copyToChannel(bar[c],c)
      const source=ctx.createBufferSource(), gate=ctx.createGain()
      source.buffer=buffer
      source.loop=true
      source.connect(gate)
      gate.connect(volume)
      const start=ctx.currentTime+.025, duration=barSeconds*loops, end=start+duration
      gate.gain.setValueAtTime(0,start)
      gate.gain.linearRampToValueAtTime(1,start+.01)
      gate.gain.setValueAtTime(1,end-.02)
      gate.gain.linearRampToValueAtTime(0,end)
      let previous=-1
      const clock=setInterval(()=>{
        if(id!==revision) return
        const elapsed=ctx.currentTime-start
        if(elapsed<0||elapsed>=duration) return
        const step=Math.floor(elapsed*16/barSeconds)%16
        if(step!==previous) {previous=step; onStep(step)}
      },16)
      source.onended=()=>{
        clearInterval(clock)
        if(id!==revision) return
        active=null
        onStep(-1)
      }
      active={source,gate,clock}
      source.start(start)
      source.stop(end)
    }
  }
}
