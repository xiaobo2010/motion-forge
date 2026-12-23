import {createRequire} from 'node:module'
import {cpus,platform,arch} from 'node:os'
import {readFileSync} from 'node:fs'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
const source=name=>readFileSync(new URL(`../${name}.mjs`,import.meta.url),'utf8')
const width=360,height=640,count=30
try{
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1})
  const client=await page.context().newCDPSession(page)
  const events=[]
  client.on('Tracing.dataCollected',({value})=>events.push(...value.filter(e=>e.ph==='X'&&['DrawFrame','CompositeLayers','LayerTreeHostImpl::DrawLayers','Display::DrawAndSwap'].includes(e.name))))
  await client.send('Tracing.start',{categories:'cc,viz,devtools.timeline',transferMode:'ReportEvents'})
  const results=await page.evaluate(async ({width,height,count,themes,cinema,model,motion})=>{
    const url=code=>URL.createObjectURL(new Blob([code],{type:'text/javascript'}))
    const base=url(themes),{renderShot}=await import(url(cinema.replace('./themes.mjs',base)))
    const {createModel}=await import(url(model.replace('./themes.mjs',base)))
    const {sample}=await import(url(motion))
    const make=()=>{const el=document.createElement('canvas');el.width=width;el.height=height;return el.getContext('2d',{willReadFrequently:true})}
    const input=make(),out=make(),canvas=out.canvas
    document.body.style.margin='0';document.body.append(canvas)
    input.fillStyle='#f0b09a';input.fillRect(0,0,width,height)
    input.fillStyle='#302e53';input.fillRect(95,85,170,470)
    const png=await new Promise(ok=>input.canvas.toBlob(ok,'image/png'))
    const metrics=[]
    function add(name,values){
      values.sort((a,b)=>a-b)
      metrics.push({name,n:values.length,medianMs:values[Math.floor(values.length*.5)],p95Ms:values[Math.ceil(values.length*.95)-1]})
    }
    const now=()=>performance.now(),decode=[]
    for(let i=-4;i<count;i++){
      const start=now(),frame=await createImageBitmap(png)
      if(i>=0)decode.push(now()-start)
      frame.close()
    }
    add('PNG createImageBitmap',decode)
    const measure=(name,draw)=>{
      const times=[]
      for(let f=0;f<count+4;f++){
        const start=now();draw(f);out.getImageData(0,0,1,1)
        if(f>=4)times.push(now()-start)
      }
      add(name,times)
    }
    const particles={}
    for(const quality of ['full','lite']){
      particles[quality]=sample('game-rare',440,{quality}).length
      for(const style of ['liquid-glass','anime','shadow-play'])measure(`${style}/${quality}`,f=>renderShot(out,{source:input.canvas,f,fps:30,frames:40,style,quality}))
      const model=createModel(canvas,{model:'orrery',style:'deco',quality})
      measure(`orrery/${quality}/${model.backend}`,f=>model.draw(f*1000/30))
      model.dispose()
    }
    const intervals=[]
    canvas.style.willChange='transform'
    let last
    for(let i=0;i<count+4;i++){
      const t=await new Promise(requestAnimationFrame)
      canvas.style.transform=`translate3d(${5*Math.sin(i*.1)}px,0,0)`
      if(i>=4)intervals.push(t-last)
      last=t
    }
    add('transform-only rAF interval',intervals)
    return {metrics,particles}
  },{width,height,count,themes:source('themes'),cinema:source('cinema'),model:source('model'),motion:source('motion')})
  const done=new Promise(ok=>client.once('Tracing.tracingComplete',ok))
  await client.send('Tracing.end');await done
  const trace=[...new Set(events.map(e=>e.name))].map(name=>{
    const times=events.filter(e=>e.name===name).map(e=>e.dur/1000).sort((a,b)=>a-b)
    return {name,n:times.length,medianMs:times[Math.floor(times.length*.5)],p95Ms:times[Math.ceil(times.length*.95)-1]}
  })
  console.log(JSON.stringify({platform:platform(),arch:arch(),cpu:cpus()[0].model,chromium:browser.version(),headless:true,width,height,dpr:1,warmup:4,count,...results,trace},null,2))
}finally{await browser.close()}
