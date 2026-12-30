export type MotionStyle = Record<string, string | number>
export type Kind = 'one' | 'pair' | 'group' | 'fx'
export type Phase = 'enter' | 'exit' | 'accent' | 'loop' | 'cut'
export type NodeRef = HTMLElement | SVGElement
export type Target = NodeRef | ArrayLike<NodeRef> | Iterable<NodeRef>
export interface Options {
  quality?: 'full' | 'lite'
  duration?: number
  loop?: boolean
  reduced?: boolean
  count?: number
  columns?: number
  size?: number
  color?: string
  alt?: string
  themeId?: string
  seed?: number
}
export interface Playback extends Options {
  delay?: number
  paused?: boolean
  host?: Element
}
export interface Controls {
  readonly duration: number
  readonly finished: Promise<'finished' | 'cancelled'>
  pause(): Controls
  resume(): Controls
  seek(ms: number): Controls
  cancel(): void
}
export interface Sequence {
  readonly duration: number
  readonly finished: Promise<('finished' | 'cancelled')[]>
  pause(): void
  resume(): void
  seek(ms: number): void
  cancel(): void
}
export const ids: readonly string[]
export function info(id: string): {id:string, ms:number, kind:Kind, phase:Phase, count:number}
export function glyphs(text: string): string[]
export function sample(id:string, ms:number, options?:Options): MotionStyle[]
export function frame(id:string, index:number, fps:number, options?:Options): MotionStyle[]
export function play(id:string, target:Target, options?:Playback): Controls
export function lettering(id:string, el:HTMLElement, options?:Playback): Controls
export function inView(id:string, target:Target, options?:Playback): Controls
export function hover(id:string, target:Target, options?:Playback): () => void
export function scrub(id:string, target:Target, options?:Playback): {set(progress:number):void, cancel():void}
export const scores: Readonly<Record<string, [string,string,number,number?][]>>
export function tracks(name:string): {slot:string,id:string,at:number,duration:number}[]
export function scene(name:string, ms:number, options?:Options & {pace?:number;slots?:Record<string,Options>}): Record<string,MotionStyle[]>
export function sequence(name:string, slots:Record<string,Target>, options?:Playback & {pace?:number;slots?:Record<string,Options>}): Sequence
