import {closeSync,openSync,readSync,statSync,readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import path from 'node:path'

const rootURL=new URL('../',import.meta.url)
const rootPath=path.resolve(fileURLToPath(rootURL))

const fail=(...parts)=>{throw new Error(parts.join(' '))}
const integer=(value,label,min=0)=>{
  if(!Number.isInteger(value)||value<min) fail(label,'invalid',String(value))
  return value
}

function packageFile(rel,label) {
  if(typeof rel!=='string'||!rel||rel.startsWith('/')||rel.includes('\\')||rel.split('/').includes('..')||/^[a-z]+:/i.test(rel)) fail(label,'outside package',rel)
  const full=path.resolve(rootPath,rel)
  if(!full.startsWith(rootPath+path.sep)) fail(label,'outside package',rel)
  let stat
  try { stat=statSync(full) } catch { fail(label,'missing',rel) }
  if(!stat.isFile()||stat.size===0) fail(label,'empty or not a file',rel)
  return {full,size:stat.size}
}

const u24=(buffer,offset)=>buffer[offset]|(buffer[offset+1]<<8)|(buffer[offset+2]<<16)

function readExact(fd,length,position,label) {
  const buffer=Buffer.alloc(length)
  const read=readSync(fd,buffer,0,length,position)
  if(read!==length) fail(label,'truncated at',position)
  return buffer
}

function inspectWebp(full,label) {
  const fd=openSync(full,'r')
  try {
    const size=statSync(full).size
    if(size<12) fail(label,'too small for WebP')
    const head=readExact(fd,12,0,label)
    if(head.toString('ascii',0,4)!=='RIFF'||head.toString('ascii',8,12)!=='WEBP') fail(label,'not WebP')
    const riffSize=head.readUInt32LE(4)
    if(riffSize+8>size) fail(label,'RIFF length exceeds file',riffSize+8,size)
    let offset=12,width=0,height=0,frames=0,ms=0,animated=false,vp8x=false,vp8=false
    while(offset+8<=Math.min(size,riffSize+8)) {
      const chunk=readExact(fd,8,offset,label)
      const fourcc=chunk.toString('ascii',0,4),length=chunk.readUInt32LE(4),start=offset+8,end=start+length
      if(end>size||end>riffSize+8) fail(label,fourcc,'chunk exceeds file',end)
      if(fourcc==='VP8X') {
        if(length<10) fail(label,'VP8X too short')
        const payload=readExact(fd,10,start,label)
        animated=(payload[0]&0x02)!==0
        width=u24(payload,4)+1
        height=u24(payload,7)+1
        vp8x=true
      } else if(fourcc==='ANMF') {
        if(length<16) fail(label,'ANMF too short')
        const payload=readExact(fd,16,start,label)
        frames+=1
        ms+=u24(payload,12)
      } else if(fourcc==='VP8 '||fourcc==='VP8L') {
        vp8=true
      }
      offset=end+(length&1)
    }
    if(!vp8x) fail(label,'missing VP8X')
    if(!vp8&&!frames) fail(label,'no image data')
    return {width,height,frames:frames||1,ms:frames?ms:0,animated}
  } finally {
    closeSync(fd)
  }
}

function localRefs(baseURL,pattern) {
  const text=readFileSync(fileURLToPath(baseURL),'utf8'),refs=[]
  for(const match of text.matchAll(pattern)) {
    const raw=match[1].trim()
    if(!raw||raw.startsWith('#')||raw.startsWith('//')||/^[a-z][a-z0-9+.-]*:/i.test(raw)) continue
    const clean=raw.split(/[?#]/)[0]
    if(!clean) continue
    const resolved=fileURLToPath(new URL(clean,baseURL))
    refs.push(path.relative(rootPath,resolved).split(path.sep).join('/'))
  }
  return refs
}

export function validateAssets(manifest,occupied,styles) {
  if(!manifest||typeof manifest!=='object'||Array.isArray(manifest)) fail('asset manifest must be an object')
  if(manifest.version!==1) fail('asset manifest version',String(manifest.version))
  if(!Array.isArray(manifest.assets)||!manifest.assets.length) fail('asset manifest assets must be a non-empty array')
  const used=new Set(occupied)
  const styleIds=new Set([...styles].map(style=>typeof style==='string'?style:style.id))
  const counts={assets:0,scenes:0,webp:0}
  for(const item of manifest.assets) {
    if(!item||typeof item!=='object'||Array.isArray(item)) fail('asset entry must be an object')
    if(typeof item.id!=='string'||!item.id) fail('asset id missing')
    if(item.kind!=='asset') fail(item.id,'unknown asset kind',String(item.kind))
    if(used.has(item.id)) fail(item.id,'duplicate or occupied asset id')
    used.add(item.id)
    if(!styleIds.has(item.style)) fail(item.id,'unknown style',String(item.style))
    if(item.format!=='html'&&item.format!=='webp') fail(item.id,'unknown format',String(item.format))
    integer(item.ms,item.id+' ms',1)
    if(item.cueMs!==undefined) {
      integer(item.cueMs,item.id+' cueMs')
      if(item.cueMs>item.ms) fail(item.id,'cueMs exceeds ms',item.cueMs,item.ms)
    }
    if(item.phase!==undefined&&item.phase!=='loop') fail(item.id,'unknown phase',String(item.phase))
    if(item.energy!==undefined&&(!Number.isInteger(item.energy)||item.energy<1||item.energy>5)) fail(item.id,'energy must be integer 1..5',String(item.energy))
    if(!Array.isArray(item.tags)||!item.tags.length) fail(item.id,'tags must be a non-empty array')
    const entry=packageFile(item.path,item.id+' path')
    if(item.format==='html') {
      counts.scenes+=1
      if(item.cueMs===undefined) fail(item.id,'cueMs missing')
      if(!Array.isArray(item.files)||!item.files.length) fail(item.id,'files must be a non-empty array')
      const dir=path.posix.dirname(item.path),listed=new Set()
      for(const file of item.files) {
        if(typeof file!=='string'||path.posix.dirname(file)!==dir) fail(item.id,'files must share entry directory',String(file))
        packageFile(file,item.id+' files')
        listed.add(file)
      }
      if(!listed.has(item.path)) fail(item.id,'files must include entry',item.path)
      if(item.preview===undefined) fail(item.id,'preview missing')
      if(path.posix.dirname(item.preview)!==dir) fail(item.id,'preview must share entry directory',item.preview)
      packageFile(item.preview,item.id+' preview')
      const refs=localRefs(new URL(item.path,rootURL),/(?:href|src)\s*=\s*["']([^"']+)["']/gi)
      for(const file of item.files) {
        if(file.endsWith('.js')) refs.push(...localRefs(new URL(file,rootURL),/\.src\s*=\s*['"]([^'"]+)['"]/g))
      }
      for(const ref of refs) {
        packageFile(ref,item.id+' reference')
        if(!listed.has(ref)) fail(item.id,'reference not listed in files',ref)
      }
    } else {
      counts.webp+=1
      if(item.files!==undefined) fail(item.id,'webp asset must not define files')
      if(item.preview!==undefined) packageFile(item.preview,item.id+' preview')
      if(typeof item.web!=='string') fail(item.id,'web snippet missing')
      const src=item.web.match(/\bsrc\s*=\s*["']([^"']+)["']/i)
      if(!src||src[1]!==path.basename(item.path)) fail(item.id,'web src must be basename',path.basename(item.path))
      integer(item.width,item.id+' width',1)
      integer(item.height,item.id+' height',1)
      integer(item.frames,item.id+' frames',1)
      const webp=inspectWebp(entry.full,item.id)
      if(!webp.animated) fail(item.id,'WebP is not animated')
      if(webp.width!==item.width||webp.height!==item.height) fail(item.id,'WebP size mismatch',webp.width,webp.height,item.width,item.height)
      if(webp.frames!==item.frames) fail(item.id,'WebP frame count mismatch',webp.frames,item.frames)
      if(webp.ms!==item.ms) fail(item.id,'WebP duration mismatch',webp.ms,item.ms)
    }
    counts.assets+=1
  }
  return counts
}
