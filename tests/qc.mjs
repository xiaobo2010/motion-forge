import assert from 'node:assert/strict'
import {execFileSync,spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createHash} from 'node:crypto'

const scratch=mkdtempSync(join(tmpdir(),'mf-qc-'))
const cli=fileURLToPath(new URL('../scripts/qc.mjs',import.meta.url))
const video=join(scratch,'clip.mp4'),edit=join(scratch,'edit.json')
try{
  execFileSync('ffmpeg',['-v','error','-f','lavfi','-i','testsrc2=s=160x90:r=30:d=2','-c:v','libx264',video])
  for(const fps of [24,30,60]){
    const dir=join(scratch,`${fps}fps`),args=[cli,video,edit,dir]
    const cfg={fps,frames:2*fps,beatsMs:[0,106.3,350,621,883,1000,1210,1543,1683,1898],cutsMs:[0,1000,2000],preset:'anime',params:{palette:'sakura'}}
    writeFileSync(edit,JSON.stringify(cfg))
    execFileSync(process.execPath,args)
    const {samples,config,input,output}=JSON.parse(readFileSync(join(dir,'report.json')))
    assert.deepEqual(config,cfg)
    assert.equal(samples[0].frame,0);assert.equal(samples.at(-1).frame,cfg.frames-1)
    assert.equal(output.length,2)
    assert.ok(samples.find(s=>s.frame===fps-1).labels.includes('cut-out'))
    assert.ok(samples.find(s=>s.frame===fps).labels.includes('cut-in'))
    for(const {name,bytes,sha256} of [input,...output]){
      const file=readFileSync(name)
      assert.equal(bytes,file.length);assert.equal(sha256,createHash('sha256').update(file).digest('hex'))
    }
    assert.notEqual(spawnSync(process.execPath,args).status,0)
    writeFileSync(edit,JSON.stringify({...cfg,frames:1}))
    assert.match(spawnSync(process.execPath,[cli,video,edit,dir+'-bad']).stderr.toString(),/Frame count mismatch/)
    console.log(`PASS QC ${fps} fps: ${samples.length} samples, 2 sheets, SHA-256, no overwrite, frame count guard`)
  }
}finally{rmSync(scratch,{recursive:true,force:true})}
