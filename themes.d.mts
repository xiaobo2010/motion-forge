export interface Palette {
  readonly kind:'palette'
  readonly id:string
  readonly name:string
  readonly tone:'light'|'dark'
  readonly tags:readonly string[]
  readonly colors:Readonly<Record<'bg'|'surface'|'ink'|'accent'|'alt'|'onAccent',string>>
}
export interface Direction {
  readonly kind:'style'
  readonly id:string
  readonly name:string
  readonly palette:string
  readonly recipe:string
  readonly tags:readonly string[]
  readonly effects:readonly string[]
  readonly usage:string
  readonly motif:string
  readonly font:string
  readonly weight:number
  readonly tracking:number
  readonly radius:number
  readonly pace:number
}
export type ThemeSlot='stage'|'panel'|'title'|'body'|'label'|'rule'
export type Theme=Record<ThemeSlot,Record<string,string|number>> & {
  id:string;palette:string;recipe:string;pace:number;colors:Palette['colors'];fx:{color:string;alt:string;themeId:string}
}
export const palettes:readonly Palette[]
export const styles:readonly Direction[]
export function theme(id:string,palette?:string):Theme
export function paint(nodes:Partial<Record<ThemeSlot,HTMLElement>>,design:Theme):()=>void
