export interface Shot {
  readonly family:string
  readonly name:string
  readonly ms:number
  readonly styles:readonly string[]
  readonly usage:string
  readonly tags:readonly string[]
}
export const shots:readonly Shot[]
export function shotInfo(style:string):Shot & {style:string;palette:string}
export interface ShotOptions {
  quality?:'full'|'lite'
  style:string; source:CanvasImageSource; next?:CanvasImageSource; f:number; fps:number; frames?:number
  title?:string; palette?:string; mode?:'dark'|'light'|'alpha'; threshold?:number; softness?:number
  reduced?:boolean; invert?:boolean; fit?:'cover'|'contain'; anchor?:readonly [number,number]
}
export function renderShot(c:CanvasRenderingContext2D|OffscreenCanvasRenderingContext2D,o:ShotOptions):void
