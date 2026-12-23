import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

export async function checkGlass(browser){
  const page=await browser.newPage({viewport:{width:1024,height:640},reducedMotion:'reduce',offline:true})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  try{
    const group=id=>`<div class="mf-glass" id="${id}" style="width:380px">
      <div class="mf-glass-tabs" role="tablist">${['A','B','C'].map(key=>`<button role="tab" data-value="${key}" aria-controls="${id}-${key}" ${key==='B'?'disabled':''}>${key}</button>`).join('')}</div>
      ${['A','B','C'].map(key=>`<div role="tabpanel" id="${id}-${key}">${key}</div>`).join('')}
      <div class="mf-glass-panel">Panel</div><button class="mf-glass-btn">Button</button></div>`
    await page.setContent(group('one')+group('two'))
    const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8')
    await page.addStyleTag({content:read('glass.css')})
    await page.evaluate(async code=>{
      const {mountGlass}=await import('data:text/javascript;charset=utf-8,'+encodeURIComponent(code))
      const one=document.querySelector('#one')
      const stale=mountGlass(one)
      window.dispose=mountGlass(one)
      stale()
      mountGlass(document.querySelector('#two'))
      window.changes=[]
      one.addEventListener('mf-glass-change',({detail})=>changes.push([detail.value,detail.panel.id,detail.tab.tabIndex]))
    },read('glass.mjs'))
    assert.equal(await page.locator('.mf-glass-indicator').count(),2)
    const tab=key=>page.locator(`#one [data-value=${key}]`)
    const selected=()=>page.locator('#one [role=tabpanel]:visible').textContent()
    await tab('A').press('ArrowRight')
    assert.equal(await selected(),'C')
    assert.ok(await tab('C').evaluate(t=>t===document.activeElement))
    await tab('C').press('ArrowRight')
    const drag=async key=>{
      const p=await tab('A').boundingBox(),q=await tab(key).boundingBox()
      await page.mouse.move(p.x+p.width/2,p.y+p.height/2)
      await page.mouse.down()
      await page.mouse.move(q.x+q.width/2,q.y+q.height/2,{steps:4})
      await page.mouse.up()
    }
    await drag('B')
    assert.equal(await selected(),'A')
    await drag('C')
    assert.equal(await selected(),'C')
    assert.deepEqual(await page.evaluate(()=>changes),[['C','one-C',0],['A','one-A',0],['C','one-C',0]])
    assert.equal(await page.locator('#two [role=tabpanel]:visible').textContent(),'A')
    await page.locator('#one').evaluate(root=>{root.style.width='300px';root.dataset.tone='warm'})
    await page.waitForFunction(()=>{
      const rect=sel=>document.querySelector('#one '+sel).getBoundingClientRect()
      const a=rect('[aria-selected=true]'),b=rect('.mf-glass-indicator')
      return Math.abs(a.left-b.left)<.6&&Math.abs(a.width-b.width)<.6
    },null,{timeout:3000})
    const filter=()=>page.locator('#one .mf-glass-panel').evaluate(el=>getComputedStyle(el).backdropFilter)
    assert.match(await filter(),/blur/)
    const cdp=await page.context().newCDPSession(page)
    for(const [name,value] of [['prefers-reduced-transparency','reduce'],['prefers-contrast','more']]){
      await cdp.send('Emulation.setEmulatedMedia',{features:[{name,value}]})
      assert.equal(await filter(),'none')
      if(value==='more')assert.ok(await page.locator('#one .mf-glass-panel').evaluate(el=>{
        const css=getComputedStyle(el)
        return css.backgroundImage.split(',').every(layer=>layer.trim()==='none')&&css.backgroundColor==='rgb(255, 255, 255)'
      }))
    }
    await page.evaluate(()=>{dispose();dispose()})
    assert.equal(await page.locator('.mf-glass-indicator').count(),1)
    await tab('A').click()
    assert.equal(await selected(),'C')
    assert.deepEqual(errors,[])
    console.log('PASS glass-pro: keyboard, drag, disabled, events, resize, isolated remount/dispose, transparency and contrast')
  }finally{await page.close()}
}
