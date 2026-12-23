import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath, pathToFileURL} from 'node:url'

const root=new URL('../',import.meta.url)
const cli=fileURLToPath(new URL('scripts/find.mjs',root))
const scratch=mkdtempSync(join(tmpdir(),'motion-forge-'))
function run(args,status=0,script=cli){
  const result=spawnSync(process.execPath,[script,...args],{cwd:scratch,encoding:'utf8'})
  assert.equal(result.status,status,`${args.join(' ')}: ${result.stderr}`)
  return result
}
const query=(...args)=>JSON.parse(run(['--json',...args]).stdout)
const files=(...args)=>query('--files',...args)
const names=rows=>rows.map(r=>r.target).sort()

try {
  for(const file of ['SKILL.md','MANUAL.md','references/selection.md','references/verification.md']){
    const url=new URL(file,root),text=readFileSync(url,'utf8')
    for(const [,link] of text.matchAll(/\]\(([^)]+)\)/g)){
      const dest=new URL(link,url)
      if(dest.protocol==='file:') assert.ok(existsSync(dest),`${file}: ${link}`)
    }
  }
  assert.deepEqual(names(files('anvil','title-strike')),['LICENSE','motion.mjs'])
  assert.deepEqual(names(files('swiss','ion')),['LICENSE','themes.mjs'])
  assert.deepEqual(names(files('kit-anime')),['LICENSE','kit.mjs','themes.mjs'])
  assert.deepEqual(names(files('glass-pro','--types')),['LICENSE','LICENSE.glass','glass.css','glass.d.mts','glass.mjs'])
  assert.deepEqual(names(files('film-shadow-play')),['LICENSE','cinema.mjs','themes.mjs'])
  assert.deepEqual(names(files('goc-seal')),['LICENSE','seal.webp'])
  assert.deepEqual(names(files('goc-strike')),['LICENSE','effects.js','index.html','player.js','recoil.js','sigil.js','sky.webp','stage.css'])
  const rows=files('title-strike','kit-anime','film-shadow-play','--types','--react')
  assert.deepEqual(names(rows),['FrameMotion.d.ts','FrameMotion.jsx','LICENSE','cinema.d.mts','cinema.mjs','kit.d.mts','kit.mjs','motion.d.mts','motion.mjs','themes.d.mts','themes.mjs'])
  for(const {source,target,bytes} of rows){
    const dest=join(scratch,target)
    copyFileSync(new URL(source,root),dest)
    assert.equal(statSync(dest).size,bytes)
  }
  const load=name=>import(pathToFileURL(join(scratch,name)))
  assert.ok((await load('motion.mjs')).scene('title-strike',100).title.length)
  assert.ok((await load('kit.mjs')).kit('anime').css.includes('.mf-button'))
  assert.equal((await load('cinema.mjs')).shotInfo('shadow-play').family,'relay')
  assert.deepEqual(query('film-shadow-play'),query('--kind','film','--style','shadow-play'))
  assert.equal(query('--kind','asset','--style','grimoire').filter(a=>a.family==='goc-strike').length,5)
  run(['--files','anvil','missing-id'],1)
  run(['--files','--cost','low','anvil'],2)
  run(['--react','anvil'],2)
  mkdirSync(join(scratch,'scripts'))
  const isolated=join(scratch,'scripts/find.mjs')
  copyFileSync(cli,isolated)
  copyFileSync(new URL('manifest.json',root),join(scratch,'manifest.json'))
  assert.equal(JSON.parse(run(['anvil'],0,isolated).stdout).id,'anvil')
  for(const kind of ['kit','film','asset']) assert.match(run(['--kind',kind],2,isolated).stderr,/missing .*manifest\.json/)
  console.log('PASS references, CLI filters, file plans, isolated ESM imports and incomplete install')
} finally {rmSync(scratch,{recursive:true,force:true})}
