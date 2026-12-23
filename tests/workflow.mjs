import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync,symlinkSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {compile,keyframes} from '../scripts/timeline.mjs'
import {timelineFrame} from '../timeline.mjs'
import {sample,scene} from '../motion.mjs'

for(const fps of [24,30,60,29.97]){
  const frames=Math.round(fps*4),cfg={fps,frames,bpm:137,offsetMs:91,cutsMs:[0,1000,1001,4000],
    cues:[{id:'title-strike',slot:'title',beat:2,pace:1.2},{id:'anvil',atMs:2400,pace:.8}],
    subtitles:[{text:'落点',beat:2,endMs:1700}],sounds:[{id:'bass',beat:2}]}
  const plan=compile(cfg),picks=keyframes(plan),indices=picks.map(s=>s.frame)
  assert.equal(indices[0],0);assert.equal(indices.at(-1),frames-1)
  assert.deepEqual([...new Set(indices)].sort((a,b)=>a-b),indices)
  assert.deepEqual(plan.cuts,[Math.round(fps)])
  assert.equal(timelineFrame(plan,Math.round(fps)).f,0)
  assert.equal(plan.events[0].cueMs,106*1.2)
  assert.equal(plan.events[0].hitFrame,Math.round((91+120000/137)*fps/1000))
  assert.deepEqual(plan.beats,compile({...cfg,bpm:undefined,offsetMs:0,beatsMs:plan.beats.map(b=>b.ms)}).beats)
  const data=Array.from({length:frames},(_,i)=>timelineFrame(plan,i))
  for(const {id,startMs,hitFrame,kind,pace,duration} of plan.events){
    const t=hitFrame*1000/fps-startMs
    assert.deepEqual(data[hitFrame].layers[0].styles,kind==='recipe'?scene(id,t,{pace}):sample(id,t,{duration,loop:false}))
  }
  const hit=plan.events[0].hitFrame
  for(const f of [hit-1,hit,hit+1,...plan.cuts.flatMap(c=>[c-1,c])])assert.ok(indices.includes(f))
  assert.deepEqual(data[hit].subtitles,['落点']);assert.deepEqual(data[hit].sounds,['bass'])
  assert.deepEqual(data[hit+1].sounds,[])
  for(let i=frames-1;i>=0;i--)assert.deepEqual(timelineFrame(plan,i),data[i])
  assert.throws(()=>compile({...cfg,beatsMs:[0]}))
  assert.throws(()=>compile({...cfg,cues:[{id:'title-strike',beat:1}]}))
  assert.throws(()=>compile({...cfg,cues:[{id:'anvil',beat:999}]}))
}
assert.deepEqual(keyframes(compile({frames:1,fps:30,beatsMs:[0]})).map(p=>p.frame),[0])
const edges=compile({frames:24,fps:24,beatsMs:[-5,0,999,1000],sounds:[{beat:1,id:'tail'}]})
assert.deepEqual(edges.beats.map(b=>b.frame),[0,23])
assert.deepEqual(timelineFrame(edges,23).sounds,['tail'])
const scratch=mkdtempSync(join(tmpdir(),'mf-export-')),dest=join(scratch,'out')
function run(args,code=0){
  const cli=fileURLToPath(new URL('../scripts/export.mjs',import.meta.url))
  const result=spawnSync(process.execPath,[cli,'--to',dest,...args],{encoding:'utf8'})
  assert.equal(result.status,code,result.stderr)
  return JSON.parse(result.stdout)
}
try{
  const ids=['timeline','kit-swiss','model-3d','game-draw','glass-pro','--types']
  assert.ok(run(ids).files.every(r=>r.status==='new'))
  assert.ok(run(['goc-seal','--budget','200000','--apply'],1).overBudget)
  assert.ok(!existsSync(dest))
  assert.ok(run([...ids,'--apply']).applied)
  const current=run([...ids,'--apply'])
  assert.ok(current.files.every(r=>r.status==='same'))
  const snapshot=JSON.parse(readFileSync(join(dest,current.files.at(-1).target)))
  assert.equal(snapshot.files.filter(r=>r.target==='LICENSE').length,1)
  for(const name of ['timeline','model','kit','glass'])await import(pathToFileURL(join(dest,name+'.mjs')))
  writeFileSync(join(dest,'kit.mjs'),'custom')
  assert.ok(run(['kit-swiss','film-swiss','--apply'],1).conflicts)
  assert.equal(readFileSync(join(dest,'kit.mjs'),'utf8'),'custom')
  assert.ok(!existsSync(join(dest,'cinema.mjs')))
  symlinkSync(join(dest,'motion.mjs'),join(dest,'cinema.mjs'))
  assert.ok(run(['film-swiss','--apply'],1).conflicts)
}finally{rmSync(scratch,{recursive:true,force:true})}
console.log('PASS timeline: 24/30/60/29.97 fps, markers, reverse seek; export: budget, repeat, conflict, isolated imports')
