export interface ModelOptions {
  style?:string
  palette?:string
  quality?:'full'|'lite'
  model?:'card'|'gem'|'orrery'
}
export interface ModelRenderer {
  readonly backend:'webgl'|'canvas2d'
  draw(ms:number):void
  dispose():void
}
export function createModel(canvas:HTMLCanvasElement,options?:ModelOptions):ModelRenderer
