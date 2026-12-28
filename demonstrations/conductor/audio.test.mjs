// CPU-only, no device output. The last two tests substitute a silent context.
import assert from 'node:assert/strict'
import {test} from 'node:test'
import {audioRate,barSeconds,createPlayer,phrase,renderBar} from './audio.mjs'

const samples=audioRate*barSeconds
const variants=[0,1,2,3]
function levels(channels) {
  let peak=0, energy=0
  for (const channel of channels) {
    assert.ok(channel instanceof Float32Array)
    assert.equal(channel.length,samples)
    for (let i=0;i<samples;i++) {
      peak=Math.max(peak,Math.abs(channel[i]))
      energy+=channel[i]**2
    }
  }
  return {peak,rms:Math.sqrt(energy/(samples*channels.length))}
}

test('24 distinct part settings share the sequencer grid and cannot clip in any combination',()=>{
  assert.equal(barSeconds,2.5)
  assert.equal(audioRate,32000)
  let ceiling=0
  for(let t=0;t<6;t++) {
    const grids=new Set(), stems=[]
    let largest=0
    for(const v of variants) {
      const row=phrase(t,v)
      assert.equal(row.length,16)
      assert.ok(row.every(n=>n>=0 && n<=1))
      assert.ok(row.some(n=>n>.7))
      grids.add(row.join())
      const audio=renderBar(String(v).repeat(6),t)
      const {peak,rms}=levels(audio)
      assert.ok(rms>.0025 && rms<.095)
      assert.ok(peak>.05 && peak<.32)
      for(const ch of audio) assert.ok(Math.abs(ch[0]-ch.at(-1))<.012,'abrupt loop boundary')
      for(const previous of stems) {
        let delta=0
        for(let j=0;j<samples;j++) delta+=(audio[0][j]-previous[j])**2
        assert.ok(Math.sqrt(delta/samples)>.002,'inaudibly small phrase change')
      }
      stems.push(audio[0])
      largest=Math.max(largest,peak)
    }
    assert.equal(grids.size,4)
    ceiling+=largest
  }
  // Each simultaneous sample is bounded by the sum of per-stem maxima.
  assert.ok(ceiling<.97)
})

test('fresh synthesis is reproducible, stereo, and independent of edits on other tracks',async()=>{
  const fresh=await import('./audio.mjs?independent-render')
  for(const score of ['000000','111111','222222','333333','111012']) {
    const mix=renderBar(score)
    assert.deepEqual(mix,fresh.renderBar(score))
    const {peak,rms}=levels(mix)
    assert.ok(peak<.75 && rms>.05 && rms<.16)
    assert.notDeepEqual(mix[0],mix[1])
  }
  const edited=renderBar('111012')
  const sum=[new Float32Array(samples),new Float32Array(samples)]
  for(let t=0;t<6;t++) {
    const part=renderBar('111012',t)
    assert.deepEqual(part,renderBar('111012'[t].repeat(6),t))
    for(let c=0;c<2;c++) for(let j=0;j<samples;j++) sum[c][j]+=part[c][j]
  }
  assert.deepEqual(edited,sum)
  const before=edited[0][100]
  edited[0][100]=1
  assert.equal(renderBar('111012')[0][100],before)
})

test('invalid scores and controls cannot initialize playback',async()=>{
  const player=createPlayer()
  for(const score of ['12345','0000000','000004','orig00',null,111012]) {
    assert.throws(()=>renderBar(score),RangeError)
    await assert.rejects(player.play(score),RangeError)
  }
  for(const t of [-2,.5,6]) assert.throws(()=>renderBar('000000',t),RangeError)
  assert.throws(()=>phrase(0,4),RangeError)
  assert.throws(()=>phrase(6,0),RangeError)
  assert.throws(()=>player.setVolume(NaN),RangeError)
  for(const n of [NaN,0,-1,.5,Infinity]) await assert.rejects(player.play('000000',n),RangeError)
})

function fakeAudio(t) {
  const instances=[],sources=[],resumes=[],gains=[]
  const prior=globalThis.AudioContext
  t.after(()=>{if(prior) globalThis.AudioContext=prior; else delete globalThis.AudioContext})
  globalThis.AudioContext=class SilentContext {
    currentTime=0
    state='suspended'
    constructor(){instances.push(this)}
    resume(){return new Promise(resolve=>resumes.push(()=>{this.state='running';resolve()}))}
    createGain(){
      const gain={value:1,cancelScheduledValues(){},setTargetAtTime(n){this.value=n},
        setValueAtTime(n){this.value=n},linearRampToValueAtTime(n){this.value=n}}
      gains.push(gain)
      return {gain,connect(){}}
    }
    createBuffer(count,length,rate){
      assert.deepEqual([count,length,rate],[2,samples,audioRate])
      return {channels:[],copyToChannel(data,c){this.channels[c]=data}}
    }
    createBufferSource(){
      const node={connect(){},start(at){this.startAt=at},stop(at){this.stopAt=at}}
      sources.push(node)
      return node
    }
  }
  return {instances,sources,resumes,gains}
}

test('a pending resume cannot resurrect stopped or superseded playback',async t=>{
  const {instances,resumes,sources}=fakeAudio(t)
  const states=[]
  const p=createPlayer(step=>states.push(step))
  t.after(()=>p.stop())
  assert.equal(instances.length,0)
  const old=p.play('000000')
  p.stop()
  const next=p.play('111012',1,5)
  resumes[1]()
  await next
  resumes[0]()
  await old
  assert.equal(instances.length,1)
  assert.equal(sources.length,1)
  assert.deepEqual(sources[0].buffer.channels,renderBar('111012',5))
  assert.equal(sources[0].stopAt-sources[0].startAt,barSeconds)
  assert.deepEqual(states,[-1])
  p.stop()
  assert.equal(sources[0].onended,null)
  assert.deepEqual(states,[-1,-1])
})

test('playback honors the audio clock, local volume, interruption and natural completion',async t=>{
  const {instances,resumes,sources,gains}=fakeAudio(t)
  const ticks=[]
  const p=createPlayer(step=>ticks.push(step))
  t.after(()=>p.stop())
  p.setVolume(.36)
  const play=p.play('000000')
  resumes[0]()
  await play
  assert.equal(gains[0].value,.36)
  p.setVolume(.58)
  assert.equal(gains[0].value,.58)
  const first=sources[0]
  assert.equal(first.loop,true)
  assert.equal(first.stopAt-first.startAt,2*barSeconds)
  instances[0].currentTime=first.startAt+barSeconds*1.51
  await new Promise(resolve=>setTimeout(resolve,48))
  assert.deepEqual(ticks,[8])
  const stale=first.onended
  await p.play('111012')
  assert.ok(first.stopAt<instances[0].currentTime+.03)
  stale()
  assert.deepEqual(ticks,[8])
  sources[1].onended()
  assert.deepEqual(ticks,[8,-1])
})
