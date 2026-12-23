import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

function check(value,field){
  if(!value)throw new RangeError(`Invalid ${field}`)
}

export function compile(config){
  const {fps,frames,beatsMs,bpm,offsetMs=0,cutsMs=[],cues=[],subtitles=[],sounds=[]}=config
  check(Number.isFinite(fps)&&fps>=1&&fps<=240,'fps')
  check(Number.isSafeInteger(frames)&&frames>0&&frames<=1e8,'frames')
  check(Number.isFinite(offsetMs),'offsetMs')
  for(const a of [beatsMs??[],cutsMs,cues,subtitles,sounds])check(Array.isArray(a),'marker list')
  const ms=f=>f*1000/fps,frame=t=>Math.round(t*fps/1000),inside=t=>t>=0&&t<ms(frames)
  const nearest=t=>Math.min(frames-1,frame(t))
  let raw=beatsMs??[]
  if(bpm!==undefined){
    check(beatsMs===undefined&&Number.isFinite(bpm)&&bpm>=1&&bpm<=1000,'bpm or beatsMs')
    const step=60000/bpm,first=Math.max(0,Math.ceil(-offsetMs/step))
    const count=Math.max(0,Math.ceil((ms(frames)-offsetMs)/step)-first)
    check(Number.isSafeInteger(first)&&count<=100000,'beat count')
    raw=Array.from({length:count},(_,i)=>(i+first)*step)
  }
  const beats=raw.map((t,i)=>{
    check(Number.isFinite(t)&&(!i||t>raw[i-1]),'beatsMs')
    return {ms:t+offsetMs,frame:nearest(t+offsetMs)}
  }).filter(b=>inside(b.ms))
  const cuts=[...new Set(cutsMs.map(t=>{check(Number.isFinite(t),'cutsMs');return frame(t)}))].filter(f=>f>0&&f<frames).sort((a,b)=>a-b)
  const shots=[0,...cuts].map((start,i)=>({start,frames:(cuts[i]??frames)-start}))
  function at(marker){
    const {beat,atMs}=marker
    check((beat===undefined)!==(atMs===undefined),'beat or atMs')
    if(beat!==undefined)check(Number.isInteger(beat)&&beats[beat],'beat')
    const time=atMs??beats[beat]?.ms
    check(Number.isFinite(time)&&inside(time),'marker time')
    return time
  }
  const {effects,recipes}=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url)))
  const events=cues.map(marker=>{
    const {id,slot,pace=1}=marker,hitMs=at(marker)
    const recipe=recipes.find(r=>r.id===id)
    const track=recipe?.tracks.find(t=>t.slot===slot)
    check(recipe?track:slot===undefined,'cue slot')
    const effect=effects.find(e=>e.id===(track?.id??id))
    check(effect&&Number.isFinite(pace)&&pace>0,'cue id or pace')
    const cueMs=((track?.at??0)+effect.cueMs*(track?track.duration/effect.ms:1))*pace
    const startMs=hitMs-cueMs,duration=(recipe??effect).ms*pace
    check(Number.isFinite(startMs)&&Number.isFinite(duration),'cue duration')
    return {id,slot,kind:recipe?'recipe':'effect',pace,hitMs,hitFrame:nearest(hitMs),cueMs,startMs,duration}
  })
  const labels=subtitles.map(s=>{
    const start=nearest(at(s)),end=Math.min(frames,frame(s.endMs))
    check(typeof s.text==='string'&&s.text.trim()&&Number.isFinite(s.endMs)&&end>start,'subtitle')
    return {start,end,text:s.text}
  })
  const audio=sounds.map(s=>{
    check(typeof s.id==='string'&&s.id.trim(),'sound')
    const time=at(s)
    return {id:s.id,ms:time,frame:nearest(time)}
  })
  return {fps,frames,shots,beats,cuts,events,subtitles:labels,sounds:audio}
}

export function keyframes(plan){
  const map=new Map()
  function add(f,label){
    if(f<0||f>=plan.frames)return
    if(!map.has(f))map.set(f,new Set())
    map.get(f).add(label)
  }
  add(0,'first');add(plan.frames-1,'last')
  for(const f of plan.cuts){add(f-1,'cut-out');add(f,'cut-in')}
  for(const {frame:f} of plan.beats){add(f-1,'before');add(f,'beat');add(f+1,'after')}
  for(const e of plan.events){add(e.hitFrame-1,'before');add(e.hitFrame,e.id);add(e.hitFrame+1,'after')}
  return [...map].sort(([a],[b])=>a-b).map(([frame,labels])=>({frame,ms:frame*1000/plan.fps,labels:[...labels]}))
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  if(process.argv.length!==3)throw Error('node scripts/timeline.mjs edit.json')
  console.log(JSON.stringify(compile(JSON.parse(readFileSync(process.argv[2]))),null,2))
}
