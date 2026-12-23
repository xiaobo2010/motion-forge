import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {constants,copyFileSync,lstatSync,mkdirSync,readFileSync,realpathSync,writeFileSync} from 'node:fs'
import {join,resolve,sep} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseArgs} from 'node:util'

const {values:v,positionals:ids}=parseArgs({allowPositionals:true,options:{
  to:{type:'string'},budget:{type:'string'},types:{type:'boolean'},react:{type:'boolean'},apply:{type:'boolean'}
}})
if(!ids.length||!v.to||ids.some(id=>id.startsWith('-')))throw Error('node scripts/export.mjs ID ... --to DIR [--types] [--react] [--budget BYTES] [--apply]')
const budget=v.budget===undefined?null:Number(v.budget)
if(budget!==null&&(!Number.isSafeInteger(budget)||budget<0))throw Error('Invalid byte budget')
const root=realpathSync(fileURLToPath(new URL('../',import.meta.url))),dest=resolve(v.to)
const flags=['types','react'].filter(k=>v[k]).map(k=>'--'+k)
const files=JSON.parse(execFileSync(process.execPath,[join(root,'scripts/find.mjs'),'--files','--json',...flags,...ids],{encoding:'utf8'}))
const hash=data=>createHash('sha256').update(data).digest('hex')
const stat=path=>lstatSync(path,{throwIfNoEntry:false})
for(let p=dest;;p=resolve(p,'..')){
  const s=stat(p)
  if(s&&!s.isDirectory())throw Error('Expected directory without symlinks: '+p)
  if(resolve(p,'..')===p)break
}
function status(name,digest){
  const path=join(dest,name),s=stat(path)
  if(!s)return 'new'
  return s.isFile()&&hash(readFileSync(path))===digest?'same':'conflict'
}
const selected=files.map(file=>{
  const path=realpathSync(join(root,file.source))
  if(!path.startsWith(root+sep))throw Error('Source outside skill')
  return {...file,sha256:hash(readFileSync(path))}
})
const bytes=files.reduce((sum,row)=>sum+row.bytes,0)
const snapshot=JSON.stringify({ids,flags,bytes,files:selected},null,2)+'\n'
const name=`motion-forge-${hash(snapshot).slice(0,12)}.json`
const rows=[...selected,{target:name,sha256:hash(snapshot),bytes:Buffer.byteLength(snapshot)}].map(item=>({...item,status:status(item.target,item.sha256)}))
const conflicts=rows.some(r=>r.status==='conflict'),overBudget=budget!==null&&bytes>budget
const plan={dest,bytes,budget,overBudget,conflicts,files:rows,applied:false}
if(conflicts||overBudget)process.exitCode=1
else if(v.apply){
  mkdirSync(dest,{recursive:true})
  for(const {source,target,status} of rows){
    if(status!=='new')continue
    const path=join(dest,target)
    if(source)copyFileSync(join(root,source),path,constants.COPYFILE_EXCL)
    else writeFileSync(path,snapshot,{flag:'wx'})
  }
  plan.applied=true
}
console.log(JSON.stringify(plan,null,2))
