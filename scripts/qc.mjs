import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {createReadStream,existsSync,mkdirSync,readFileSync,readdirSync,statSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {compile,keyframes} from './timeline.mjs'

const [source,edit,out,...extra]=process.argv.slice(2)
if(!out||extra.length)throw Error('node scripts/qc.mjs in.mp4 edit.json NEW_DIRECTORY')
const file=resolve(source),dir=resolve(out),config=JSON.parse(readFileSync(edit,'utf8'))
if(existsSync(dir))throw Error('Output exists: choose a new directory')
const {fps}=config
if(!Number.isFinite(fps)||fps<1||fps>240)throw Error('Invalid fps')
async function identify(path){
  const hash=createHash('sha256')
  for await(const block of createReadStream(path))hash.update(block)
  return {name:path,bytes:statSync(path).size,sha256:hash.digest('hex')}
}
const stat=statSync(file)
if(!stat.isFile())throw Error('Expected local video')
const input=await identify(file)
const run=args=>execFileSync('ffmpeg',['-v','error','-nostdin','-n','-i',file,'-map','0:v:0','-an',...args],{encoding:'utf8'})
const rate=`setpts=PTS-STARTPTS,fps=${fps}`
const log=run(['-vf',rate,'-progress','pipe:1','-f','null','-'])
const frames=Number([...log.matchAll(/^frame=(\d+)/gm)].at(-1)?.[1])
if(config.frames!==undefined&&config.frames!==frames)throw Error(`Frame count mismatch: expected ${config.frames}, decoded ${frames}`)
const plan=compile({...config,frames}),picks=keyframes(plan)
if(picks.length>1200)throw Error('More than 1200 QC frames; split into shorter shots')
const columns=Math.min(4,picks.length),rows=Math.min(5,Math.ceil(picks.length/columns)),perSheet=columns*rows
const filters=[rate,`select='${picks.map(p=>`eq(n,${p.frame})`).join('+')}'`,
  'scale=320:196:force_original_aspect_ratio=decrease:force_divisible_by=2',
  'pad=320:232:(ow-iw)/2:(196-ih)/2:color=0x101319','setsar=1',
  `drawtext=text='F%{eif\\:round(t*${fps})\\:d}':fontsize=16:fontcolor=0xffad70:x=12:y=206`,
  "drawtext=text='%{pts\\:hms}':fontsize=16:fontcolor=white:x=w-tw-12:y=206",
  `tile=${columns}x${rows}:padding=2:margin=2:color=0x252932`]
mkdirSync(dir)
run(['-vf',filters.join(','),'-fps_mode','passthrough','-start_number','1',join(dir,'sheet-%03d.png')])
const sheets=readdirSync(dir).sort()
if(sheets.length!==Math.ceil(picks.length/perSheet))throw Error('Incomplete contact sheets')
const after=statSync(file)
if(after.mtimeMs!==stat.mtimeMs||after.size!==stat.size||after.ino!==stat.ino)throw Error('Video changed during QC')
const output=[]
for(const sheet of sheets)output.push(await identify(join(dir,sheet)))
const samples=picks.map((p,i)=>({...p,sheet:sheets[Math.floor(i/perSheet)],row:Math.floor(i%perSheet/columns)+1,column:i%columns+1}))
const report=join(dir,'report.json')
writeFileSync(report,JSON.stringify({input,config,plan,samples,output},null,2)+'\n',{flag:'wx'})
console.log(`${frames} frames, ${samples.length} samples, ${output.length} sheets: ${report}`)
