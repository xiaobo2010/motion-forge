import {sample,scene} from './motion.mjs'

export function timelineFrame(plan,f,options={}){
  if(!Number.isInteger(f)||f<0||f>=plan.frames)throw new RangeError('frame')
  const shot=plan.shots.findIndex(s=>f<s.start+s.frames)
  const {start,frames}=plan.shots[shot],ms=f*1000/plan.fps
  const layers=[]
  for(const event of plan.events){
    const {id,startMs,kind,pace,duration}=event,time=ms-startMs
    if(time<0||time>duration)continue
    const styles=kind==='recipe'?scene(id,time,{...options,pace}):sample(id,time,{...options,duration,loop:false})
    layers.push({id,time,styles})
  }
  return {shot,f:f-start,frames,fps:plan.fps,layers,
    subtitles:plan.subtitles.filter(s=>f>=s.start&&f<s.end).map(s=>s.text),
    sounds:plan.sounds.filter(s=>s.frame===f).map(s=>s.id)}
}
