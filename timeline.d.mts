import type {MotionStyle,Options} from './motion.mjs'
export interface Plan {
  fps:number; frames:number
  shots:{start:number;frames:number}[]
  events:{id:string;startMs:number;kind:'recipe'|'effect';pace:number;duration:number}[]
  subtitles:{start:number;end:number;text:string}[]
  sounds:{frame:number;id:string}[]
}
export function timelineFrame(plan:Plan,f:number,options?:Options & {slots?:Record<string,Options>}):{
  shot:number; f:number; frames:number; fps:number
  layers:{id:string;time:number;styles:MotionStyle[] | Record<string,MotionStyle[]>}[]
  subtitles:string[]; sounds:string[]
}
