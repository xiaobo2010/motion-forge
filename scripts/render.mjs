import {createRequire} from 'node:module'
import {execFileSync,spawn} from 'node:child_process'
import {existsSync,readFileSync,statSync} from 'node:fs'
import {resolve} from 'node:path'
import {once} from 'node:events'
import {parseArgs} from 'node:util'
import {shotInfo} from '../cinema.mjs'
import {theme} from '../themes.mjs'
const options=Object.fromEntries('next palette title mode threshold softness fps size anchor'.split(' ').map(key=>[key,{type:'string'}]))
options.invert={type:'boolean'}
const {values:v,positionals:[style,file,out,...rest]}=parseArgs({allowPositionals:true,options})
if(!out||rest.length||!out.endsWith('.mp4'))throw Error('node scripts/render.mjs STYLE IN OUT.mp4 [--next FILE] [--size 1280x720] [--fps 30] [--title TEXT]')
if(existsSync(out))throw Error('Output exists')
const shot=shotInfo(style)
theme(style,v.palette)
if(v.next&&shot.family!=='relay')throw Error('--next requires shadow-play')
const fps=Number(v.fps??30),[width,height,...extra]=(v.size??'1280x720').split('x').map(Number)
if(!(fps>=1&&fps<=120)||extra.length||![width,height].every(x=>Number.isInteger(x)&&x>=16&&x<=4096&&x%2===0))throw RangeError('size or fps')
const files=[file,...(v.next?[v.next]:[])].map(s=>resolve(s))
for(const name of files)if(!statSync(name).isFile())throw Error('Expected local file')
const duration=Number(execFileSync('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=duration','-of','csv=p=0',files[0]],{encoding:'utf8'}).trim())
const seconds=Number.isFinite(duration)&&duration>0?duration:Number(execFileSync('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',files[0]],{encoding:'utf8'}))
const frames=Math.round(seconds*fps)
if(!Number.isSafeInteger(frames)||frames<2)throw Error('Need a timed video input')
const settings={style,fps,frames,title:v.title,palette:v.palette,mode:v.mode,invert:v.invert,anchor:v.anchor?.split(',').map(Number)}
for(const k of ['threshold','softness'])if(v[k]!=null)settings[k]=Number(v[k])
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
const processes=[]
function start(args,stdio){
  const proc=spawn('ffmpeg',['-nostdin','-loglevel','error',...args],{stdio})
  const item={proc,done:new Promise(resolve=>{proc.on('error',resolve);proc.on('close',code=>resolve(code??-1))})}
  processes.push(item);return item
}
async function* decode(path){
  const {proc,done}=start(['-i',path,'-an','-vf',`fps=${fps},scale=${width}:${height}:force_original_aspect_ratio=increase,crop=${width}:${height},setsar=1`,'-frames:v',String(frames),'-pix_fmt','rgba','-f','rawvideo','pipe:1'],['ignore','pipe','inherit'])
  const frame=Buffer.alloc(width*height*4)
  let n=0
  for await(const data of proc.stdout){
    for(let offset=0;offset<data.length;){
      const len=data.copy(frame,n,offset,offset+frame.length-n);offset+=len;n+=len
      if(n===frame.length){yield frame.toString('base64');n=0}
    }
  }
  if(await done!==0||n)throw Error('Decoding failed')
}
try{
  const page=await browser.newPage()
  const source=name=>readFileSync(new URL('../'+name+'.mjs',import.meta.url),'utf8')
  await page.evaluate(async ({width,height,cinema,themes,settings,count})=>{
    const url=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}))
    const {renderShot}=await import(url(cinema.replace('./themes.mjs',url(themes))))
    const canvas=()=>{const el=document.createElement('canvas');el.width=width;el.height=height;return el.getContext('2d',{willReadFrequently:true})}
    const output=canvas(),inputs=Array.from({length:count},canvas)
    window.paintFrame=(f,data)=>{
      data.forEach((s,i)=>{if(s){const bytes=Uint8Array.fromBase64(s);inputs[i].putImageData(new ImageData(new Uint8ClampedArray(bytes.buffer),width,height),0,0)}})
      renderShot(output,{...settings,f,source:inputs[0].canvas,next:inputs[1]?.canvas})
      return new Uint8Array(output.getImageData(0,0,width,height).data.buffer).toBase64()
    }
  },{width,height,settings,count:files.length,cinema:source('cinema'),themes:source('themes')})
  const readers=files.map(decode)
  const encoder=start(['-n','-f','rawvideo','-pix_fmt','rgba','-s',`${width}x${height}`,'-r',String(fps),'-i','pipe:0','-i',files[0],'-map','0:v','-map','1:a:0?','-c:v','libx264','-crf','17','-pix_fmt','yuv420p','-c:a','aac','-t',String(frames/fps),'-movflags','+faststart',resolve(out)],['pipe','ignore','inherit'])
  const sink=encoder.proc.stdin
  let failure
  sink.on('error',e=>{failure=e})
  for(let f=0;f<frames;f++){
    const data=await Promise.all(readers.map(async r=>(await r.next()).value))
    if(!f&&data.some(s=>!s))throw Error('No video frame')
    const rendered=await page.evaluate(([f,data])=>window.paintFrame(f,data),[f,data])
    if(failure||sink.destroyed)throw failure??Error('Encoder stopped')
    if(!sink.write(Buffer.from(rendered,'base64')))await once(sink,'drain')
  }
  sink.end()
  for(const r of readers)await r.next()
  if(await encoder.done!==0)throw Error('Encoding failed')
  console.log(style,frames,'frames',width,height,fps,'fps')
}finally{
  for(const {proc} of processes)if(proc.exitCode===null)proc.kill()
  await Promise.allSettled(processes.map(p=>p.done))
  await browser.close()
}
