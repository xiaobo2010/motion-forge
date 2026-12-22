import {readFileSync,existsSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {homedir} from 'node:os'
import {shotInfo} from '../cinema.mjs'
const [file,id]=process.argv.slice(2)
if(!file||!id)throw Error('node scripts/bridge.mjs /project/.open-design.json STYLE')
const binding=JSON.parse(readFileSync(resolve(file),'utf8'))
const root=process.env.OPEN_DESIGN_ROOT||join(homedir(),'.open-design-skill/repo')
const content=(path,end)=>{
  if(typeof path!=='string'||!path.split('/').every(part=>/^[a-z0-9_][a-z0-9._-]*$/i.test(part)))throw Error('Invalid Open Design path')
  const f=join(root,path,end)
  if(!existsSync(f))throw Error('Missing: '+f)
  return f
}
const docs={design:binding.designSystem?content(binding.designSystem.path,'DESIGN.md'):null,template:content(binding.skill?.path,'SKILL.md'),craft:['animation-discipline','accessibility-baseline','state-coverage'].map(name=>content('craft',name+'.md'))}
const get=(name,key)=>JSON.parse(readFileSync(new URL('../'+name+'.manifest.json',import.meta.url)))[key].find(x=>x.style===id)
const q=shotInfo(id)
console.log(JSON.stringify({docs,mode:binding.skill.mode,style:id,defaultPalette:q.palette,kit:get('kit','kits'),film:get('video','films')},null,2))
