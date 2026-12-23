import {readFileSync} from 'node:fs'

export async function checkModel(browser){
  const source=name=>readFileSync(new URL('../'+name+'.mjs',import.meta.url),'utf8')
  const page=await browser.newPage({viewport:{width:320,height:640}})
  try{
    const report=await page.evaluate(async ([themes,code])=>{
      const url=text=>URL.createObjectURL(new Blob([text],{type:'text/javascript'}))
      const a=url(themes),b=url(code.replace('./themes.mjs',a))
      const {styles}=await import(a),{createModel}=await import(b)
      URL.revokeObjectURL(a);URL.revokeObjectURL(b)
      const canvas=document.createElement('canvas')
      canvas.width=160;canvas.height=192
      const ctx=canvas.getContext('2d',{willReadFrequently:true})
      const snapshot=()=>{
        const pixels=new Uint32Array(ctx.getImageData(0,0,160,192).data.buffer)
        let hash=0,visible=0
        for(const p of pixels){if((p>>>24)>128)visible++;hash=Math.imul(hash^p,16777619)}
        if(visible<350||visible>18000||pixels[0])throw Error('Invalid model coverage: '+visible)
        return hash
      }
      const available=!!document.createElement('canvas').getContext('webgl')
      const models=['card','gem','orrery']
      let count=0
      for(const quality of ['full','lite'])for(const model of models){
        const seen=new Set()
        for(const [i,{id:style}] of styles.entries()){
          const view=createModel(canvas,{model,style,quality})
          if(view.backend!==(quality==='full'&&available?'webgl':'canvas2d'))throw Error(`${style} ${quality}: ${view.backend}`)
          view.draw(724);const first=snapshot()
          if(seen.has(first))throw Error('Duplicate model '+style)
          seen.add(first)
          if(i===0){
            view.draw(2180);if(snapshot()===first)throw Error(model+' static')
            view.draw(724);if(snapshot()!==first)throw Error(model+' seek')
          }
          view.dispose();view.dispose();view.draw(9)
          if(snapshot()!==first)throw Error('Disposed model changed')
          count++
        }
      }
      const get=HTMLCanvasElement.prototype.getContext
      let requests=0
      HTMLCanvasElement.prototype.getContext=function(kind,...args){
        if(kind==='webgl'){requests++;return null}
        return get.call(this,kind,...args)
      }
      try{
        for(const quality of ['lite','full'])for(const model of models){
          const view=createModel(canvas,{model,quality,palette:'binary'})
          if(view.backend!=='canvas2d'||quality==='lite'&&requests)throw Error('Canvas fallback')
          view.draw(37);snapshot();view.dispose()
        }
      }finally{HTMLCanvasElement.prototype.getContext=get}
      return {available,count}
    },[source('themes'),source('model')])
    console.log(`PASS model ${report.count} style/model/quality cases, ${report.available?'WebGL + Canvas':'Canvas only (WebGL unavailable)'}, seek, disposal, forced fallback`)
  }finally{await page.close()}
}
