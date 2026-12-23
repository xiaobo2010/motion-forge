import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const manifest=JSON.parse(readFileSync(new URL('../manifest.json',import.meta.url)))
const code=readFileSync(new URL('../motion.mjs',import.meta.url),'utf8')

export async function checkMotion(browser) {
  const page=await browser.newPage({viewport:{width:1600,height:120*Math.ceil(manifest.effects.length/10)},reducedMotion:'no-preference'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.evaluate(async ({code,manifest})=>{
    const m=await import(URL.createObjectURL(new Blob([code],{type:'text/javascript'})))
    window.m=m
    window.manifest=manifest
    const make=(parent,style={})=>{
      const el=parent.appendChild(document.createElement('div'))
      Object.assign(el.style,style)
      return el
    }
    const root=document.body
    root.style.cssText='margin:0;display:grid;grid-template-columns:repeat(10,160px);background:#131820;color:#4fffe8'
    const create=id=>{
      const {kind,count}=m.info(id)
      const parent=make(root,{height:'120px',width:'160px',overflow:'hidden',position:'relative',isolation:'isolate',display:'flex',alignItems:'center',justifyContent:'center'})
      if(kind==='fx') return parent
      if(id.endsWith('-path')) {
        parent.innerHTML='<svg viewBox="0 0 120 80" width="120"><path pathLength="1" d="M10,68 Q20,4 60,40 T110,14" fill="none" stroke="currentColor" stroke-width="5"/></svg>'
        return parent.firstChild.firstChild
      }
      if(kind==='pair') return ['#fa5529','#4fffe8'].map(background=>make(parent,{position:'absolute',inset:0,background}))
      const nodes=Array.from({length:count},(_,i)=>{
        const node=make(parent,{width:kind==='one'?'100px':'13px',height:'41px',background:i%2?'#ff7043':'#4fffe8',borderRadius:'3px',color:'#131820',font:'bold 21px/41px monospace'})
        node.textContent=kind==='one'?'FORM 4':String(i)
        return node
      })
      return kind==='one'?nodes[0]:nodes
    }
    const test=(x,msg)=>{if(!x) throw Error(msg)}
    window.create=create
    window.test=test
    window.handles=manifest.effects.map(e=>{
      const target=create(e.id)
      const control=m.play(e.id,target,{size:102,paused:true})
      for(const p of [0,.02,.25,.61,.87,1]) {
        control.seek(e.ms*p)
        const styles=m.sample(e.id,e.ms*p,{size:102})
        const nodes=e.kind==='fx'?target.lastChild.children:[target].flat()
        test(nodes.length===styles.length,e.id+' node count')
        for(const [i,s] of styles.entries()) for(const k of Object.keys(s)) {
          test(CSS.supports(k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()),String(s[k])),`${e.id} ${k} ${s[k]}`)
          test(nodes[i].style[k]!=='',e.id+' rejected '+k)
        }
      }
      return control
    })
  },{code,manifest})
  const seen=manifest.effects.map(()=>new Set()), pairPixels=[]
  for(const p of [0,.12,.26,.41,.5,.67,.82,1]) {
    await page.evaluate(p=>window.handles.forEach(h=>h.seek(p*h.duration)),p)
    const png=await page.screenshot(process.env.MOTION_CAPTURE&&p===.41?{path:process.env.MOTION_CAPTURE}:{})
    const hashes=await page.evaluate(async encoded=>{
      const bmp=await createImageBitmap(await (await fetch('data:image/png;base64,'+encoded)).blob())
      const canvas=document.createElement('canvas');canvas.width=bmp.width;canvas.height=bmp.height
      const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(bmp,0,0)
      return window.manifest.effects.map((e,i)=>{
        const a=ctx.getImageData(i%10*160,Math.floor(i/10)*120,160,120).data
        let h=0,bg=0
        for(let j=0;j<a.length;j+=4) {h=Math.imul(h^a[j]^a[j+1]<<8^a[j+2]<<16,16777619);if(a[j]===19&&a[j+1]===24&&a[j+2]===32) bg++}
        return {h,bg,r:a[0],g:a[1]}
      })
    },png.toString('base64'))
    hashes.forEach(({h,bg,r,g},i)=>{
      const e=manifest.effects[i]
      seen[i].add(h)
      if(e.kind==='pair') {
        if(p===0||p===1) assert.ok(!bg&&(p===0?r===250:g===255),`${e.id} endpoints at ${p}: ${bg},${r},${g}`)
        if(bg) pairPixels.push(e.id)
      }
    })
  }
  assert.deepEqual(manifest.effects.filter((e,i)=>seen[i].size<2).map(e=>e.id),[],'No visible pixel change')
  console.log('pixel changes:',seen.length,'| transitions showing stage:',[...new Set(pairPixels)].join(', '))
  await page.evaluate(async()=>{
    const {m,test,create,manifest,handles}=window
    handles.forEach(h=>h.cancel())
    document.body.replaceChildren()
    for(const e of manifest.effects){
      const target=create(e.id),options={quality:'lite',size:102,paused:true}
      const h=m.play(e.id,target,options)
      for(const p of [.63,.27,1,0]){
        h.seek(e.ms*p)
        const expected=m.sample(e.id,e.ms*p,options)
        const nodes=e.kind==='fx'?target.lastChild.children:[target].flat()
        test(nodes.length===expected.length,e.id+' lite node count')
        for(const [i,style] of expected.entries()){
          const ref=document.createElement('div')
          Object.assign(ref.style,style)
          for(const k of Object.keys(style))test(ref.style[k]!==''&&nodes[i].style[k]===ref.style[k],e.id+' lite '+k)
        }
      }
      h.cancel()
      if(e.kind==='fx')test(!target.children.length,e.id+' lite disposal')
    }
    document.body.replaceChildren()
    const el=create('anvil')
    el.style.transform='scale(1.02)';el.style.color='red'
    const one=m.play('stamp',el,{paused:true})
    const two=m.play('anvil',el,{duration:45,delay:5})
    test(await one.finished==='cancelled','overlap')
    test(await two.finished==='finished'&&el.style.opacity==='1','play to end')
    two.cancel();test(el.style.transform==='scale(1.02)'&&el.style.color==='red'&&!el.style.opacity,'restore')
    el.textContent='A\u0301 y'
    const text=m.lettering('zip-type',el,{paused:true})
    test(el.children.length===3,'graphemes');text.cancel();test(el.textContent==='A\u0301 y'&&!el.children.length,'restore text')
    const host=create('globe'), fx=m.play('shock-ring',host,{duration:40})
    await fx.finished;test(!host.children.length,'fx disposal')
    const dot=m.play('sonar',host,{loop:true});host.remove();test(await dot.finished==='cancelled','detached')
    const end=m.hover('hover-lift',el,{duration:25})
    el.dispatchEvent(new Event('focusin'))
    await new Promise(r=>setTimeout(r,90));test(el.style.transform.includes('-5px'),'focus')
    end();test(el.style.transform==='scale(1.02)','hover dispose')
    for(const recipe of manifest.recipes) {
      const slots=Object.fromEntries(recipe.tracks.map(t=>[t.slot,create(t.id)]))
      const h=m.sequence(recipe.id,slots,{paused:true})
      test(h.duration===recipe.ms,recipe.id+' duration')
      for(const p of [0,.73,1,.1]) {
        h.seek(h.duration*p)
        const state=m.scene(recipe.id,h.duration*p)
        for(const {slot,kind} of recipe.tracks) {
          const nodes=kind==='fx'?slots[slot].lastChild.children:[slots[slot]].flat()
          state[slot].forEach((s,i)=>{
            const probe=document.createElement('div');Object.assign(probe.style,s)
            for(const k in s) test(probe.style[k]===nodes[i].style[k],recipe.id+' '+slot+' '+k)
          })
        }
      }
      h.cancel()
    }
  })
  const themed=await page.evaluate(async source=>{
    const {theme,styles,palettes,paint}=await import(URL.createObjectURL(new Blob([source],{type:'text/javascript'})))
    const {test,m,create,manifest}=window
    const slots=['stage','panel','body','title','label','rule']
    const nodes=Object.fromEntries(slots.map(key=>[key,document.createElement('div')]))
    nodes.stage.style.width='320px'
    nodes.label.setAttribute('style','')
    nodes.title.setAttribute('style','color: red !important; --custom: 3px;')
    const snapshot=()=>JSON.stringify(slots.map(k=>nodes[k].getAttribute('style')))
    const old=snapshot()
    let pairs=0
    const seen=new Set()
    for(const style of styles){
      const d=theme(style.id)
      for(const palette of palettes){
        const t=theme(style.id,palette.id)
        const undo=paint(nodes,t)
        for(const slot of slots) for(const [k,v] of Object.entries(t[slot])){
          const key=k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())
          test(CSS.supports(key,String(v))&&nodes[slot].style[k]!=='' ,`${style.id}/${palette.id} ${key}: ${v}`)
        }
        if(palette===palettes[0])seen.add(slots.map(k=>nodes[k].style.cssText).join('|'))
        undo();undo()
        test(snapshot()===old,`theme restore ${style.id}/${palette.id}: ${old} => ${snapshot()}`)
        pairs++
      }
      const r=manifest.recipes.find(x=>x.id===d.recipe)
      const targets=Object.fromEntries(r.tracks.map(t=>[t.slot,create(t.id)]))
      const opts={...d.fx,pace:d.pace,paused:true}
      const h=m.sequence(r.id,targets,opts)
      test(Math.abs(h.duration-r.ms*d.pace)<.0001,style.id+' pace')
      h.seek(h.duration*.42)
      const state=m.scene(r.id,h.duration*.42,opts)
      for(const {slot,kind} of r.tracks){
        const arr=kind==='fx'?targets[slot].lastChild.children:[targets[slot]].flat()
        state[slot].forEach((v,i)=>{
          const probe=document.createElement('div');Object.assign(probe.style,v)
          for(const k in v)test(probe.style[k]===arr[i].style[k],style.id+' '+slot+' '+k)
        })
      }
      h.cancel()
    }
    test(seen.size===styles.length,'styles differ with identical colors')
    return {pairs,distinct:seen.size}
  },readFileSync(new URL('../themes.mjs',import.meta.url),'utf8'))
  console.log('theme CSS, rollback and pace parity',themed)
  const filmParity=await page.evaluate(async ({cinema,themes})=>{
    const url=s=>URL.createObjectURL(new Blob([s],{type:'text/javascript'}))
    const base=url(themes),{styles}=await import(base)
    const {renderShot}=await import(url(cinema.replace('./themes.mjs',base)))
    const make=(w,h)=>{
      const el=document.createElement('canvas');el.width=w;el.height=h
      return el.getContext('2d',{willReadFrequently:true})
    }
    const mask=make(160,90);mask.fillRect(55,15,50,60)
    const src=make(160,90);src.fillStyle='#ffe6af';src.fillRect(0,0,160,90);src.drawImage(mask.canvas,0,0)
    const novel=['isometric','porcelain','facets','liquid-glass']
    const stills=new Set()
    let pairs=0
    for(const {id} of styles)for(const [w,h] of [[160,90],[90,160]]){
      const c=make(w,h)
      const paint=(f,quality='full')=>{
        renderShot(c,{style:id,source:src.canvas,next:id==='shadow-play'?mask.canvas:undefined,f,fps:24,frames:101,title:'末班车',quality})
        return c.canvas.toDataURL()
      }
      const start=paint(0),mid=paint(42),end=paint(100)
      window.test(start!==end&&paint(42)===mid,id+' seek '+w)
      const lite=paint(42,'lite')
      window.test(paint(0,'lite')!==paint(100,'lite')&&lite===paint(42,'lite'),id+' lite seek '+w)
      if(novel.includes(id)){
        const still=(f,reduced)=>{
          renderShot(c,{style:id,source:src.canvas,f,fps:24,frames:101,palette:'marine',reduced})
          return c.canvas.toDataURL()
        }
        window.test(still(0,true)===still(100,true),id+' reduced')
        stills.add(still(65,false))
      }
      pairs++
    }
    window.test(stills.size===novel.length*2,'distinct material shots')
    const c=make(160,90),probe=(f,mode='alpha')=>{
      renderShot(c,{style:'shadow-play',source:mask.canvas,next:mask.canvas,mode,f,frames:101,fps:25})
      return [0,80].map(x=>c.getImageData(x,45,1,1).data[0]).join('/')
    }
    const seam=[probe(0),probe(49),probe(50),probe(100),probe(0,'dark')]
    window.test(seam.join(',')==='255/0,0/0,0/0,0/255,255/0','matte: '+seam)
    const grid=make(160,90)
    grid.fillStyle='white';grid.fillRect(0,0,160,90);grid.fillStyle='black';grid.fillRect(90,0,2,90)
    renderShot(c,{style:'liquid-glass',source:grid.canvas,f:50,fps:24,frames:101})
    window.test(c.getImageData(90,41,1,1).data[0]>190&&c.getImageData(93,41,1,1).data[0]<80,'glass magnification')
    return {pairs,seam,materialFrames:stills.size}
  },{cinema:readFileSync(new URL('../cinema.mjs',import.meta.url),'utf8'),themes:readFileSync(new URL('../themes.mjs',import.meta.url),'utf8')})
  console.log('film seek and seam',filmParity)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.evaluate(async()=>{
    const {m,test,create,manifest}=window
    for(const e of manifest.effects) {
      const target=create(e.id),h=m.play(e.id,target,{loop:true})
      test(await h.finished==='finished',e.id+' reduced')
      if(e.kind==='fx') test(target.children.length===0,e.id+' reduced fx')
      h.cancel()
    }
  })
  assert.deepEqual(errors,[])
  await page.close()
}
