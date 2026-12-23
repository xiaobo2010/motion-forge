import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {styles,palettes} from '../themes.mjs'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_CORE||'playwright-core')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined})
const capture=process.env.PREVIEW_CAPTURE
try{
  for(const width of [320,768,1024,1366]){
    const mobile=width<=780
    const page=await browser.newPage({viewport:{width,height:mobile?740:900},deviceScaleFactor:mobile?2:1,hasTouch:mobile,reducedMotion:'reduce',offline:true})
    const errors=[]
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message,e.stack?.split('\n')[1])})
    page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
    page.setDefaultTimeout(5000)
    const click=selector=>page.locator(selector).evaluate(el=>el.click())
    const shot=async (selector,name)=>{
      if(!capture)return
      const sheet=await page.addStyleTag({content:'.topbar{visibility:hidden!important}'})
      try{await page.locator(selector).screenshot({path:join(capture,`${name}-${width}.png`),animations:'disabled',scale:'css'})}
      finally{await sheet.evaluate(el=>el.remove())}
    }
    await page.goto(new URL('./index.html',import.meta.url).href)
    assert.deepEqual(errors,[])
    const sample=page.locator('#sample-swiss')
    await page.selectOption('#styleJump','sample-swiss')
    assert.ok(await sample.evaluate(el=>el===document.activeElement&&el.getBoundingClientRect().top>=document.querySelector('.index-bar').getBoundingClientRect().bottom-1))
    const swatch=sample.locator('.pchip').nth(1)
    await swatch.click()
    await sample.locator('.try-kit').click()
    assert.equal(await page.locator('#kitStyleChips [aria-pressed=true]').getAttribute('data-style'),'swiss')
    assert.equal(await page.locator('#kitPaletteChips [aria-pressed=true]').getAttribute('data-palette'),await swatch.getAttribute('data-palette'))
    const picker=page.locator('button[aria-controls=kitStyleChips]')
    await picker.click()
    assert.equal(await picker.getAttribute('aria-expanded'),'true')
    assert.ok(await page.locator('#kitStyleChips [aria-pressed=true]').evaluate(el=>el===document.activeElement))
    await page.keyboard.press('Escape')
    assert.equal(await picker.getAttribute('aria-expanded'),'false')
    assert.ok(await picker.evaluate(el=>el===document.activeElement))
    console.log(`PASS ${width}px: sample jump, palette handoff and picker focus`)
    assert.equal(await page.locator('#liveStudio').evaluate(el=>el.open),false)
    const gallery=await page.evaluate(async()=>{
      const {models,lights,images}=globalThis.ForgeStudio
      const photo=document.querySelector('#studioImage')
      const seen=new Set()
      const active=key=>document.querySelector(`[data-studio-${key}][aria-pressed=true]`).getAttribute(`data-studio-${key}`)
      for(const model of models){
        document.querySelector(`[data-studio-model=${model.id}]`).click()
        if(active('light')!==model.light)throw Error('default light '+model.id)
        for(const light of lights){
          const id=`${model.id}-${light.id}`
          document.querySelector(`[data-studio-light=${light.id}]`).click()
          await photo.decode()
          if(photo.src!==images[id]||photo.naturalWidth<1080||photo.naturalWidth*2!==photo.naturalHeight*3)throw Error('image '+id)
          if(!document.querySelector('#studioCommand').textContent.includes(`--model ${model.id} --light ${light.id}`))throw Error('command '+id)
          if(active('model')!==model.id||active('light')!==light.id)throw Error('pressed '+id)
          if([...document.querySelectorAll('.studio,.studio *')].some(e=>e.scrollWidth>e.clientWidth+2))throw Error('studio overflow '+id)
          seen.add(photo.src)
        }
      }
      return seen.size
    })
    assert.equal(gallery,9)
    await page.locator('[data-studio-model=radio]').press('Home')
    assert.equal(await page.locator('[data-studio-model=orrery]').getAttribute('aria-pressed'),'true')
    await shot('#stage3d','studio')
    assert.equal(await page.locator('#studioVideo').getAttribute('src'),null)
    for(const model of ['orrery','camera','radio']){
      await click(`[data-studio-model=${model}]`)
      await click('[data-studio-light=ember]')
      await page.locator('.studio-screen').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
      await click('#studioPlay')
      await page.waitForFunction(()=>{
        const v=document.querySelector('#studioVideo')
        return !v.hidden&&!v.paused&&v.videoWidth===720&&v.videoHeight===480&&v.duration===3&&v.currentTime>0
      })
      assert.ok(await page.evaluate(id=>{
        const {models,clips}=globalThis.ForgeStudio
        return document.querySelector('#studioVideo').src===clips[id]&&document.querySelector('[data-studio-light][aria-pressed=true]').dataset.studioLight===models.find(m=>m.id===id).light
      },model))
      if(model==='orrery'){
        await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
        await page.waitForFunction(()=>document.querySelector('#studioVideo').paused)
      }
      await click(model==='orrery'?'#studioPlay':model==='radio'?'[data-studio-model=camera]':'[data-studio-light=nocturne]')
      assert.equal(await page.locator('#studioVideo').getAttribute('src'),null)
      assert.ok(await page.locator('#studioImage').isVisible())
    }
    console.log(`PASS Blender ${width}px: 9 photos, 3 offline turntables, pause and unload`)
    const glass=page.locator('#glass .mf-glass')
    await shot('#glass','glass')
    for(const [tab,id] of [['glassLens','camera'],['glassWave','radio'],['glassOrbit','orrery']]){
      const control=page.locator(`#${tab}`)
      if(mobile)await control.tap()
      else await control.click()
      assert.equal(await control.getAttribute('aria-selected'),'true')
      assert.equal(await glass.locator('[role=tabpanel]:visible').getAttribute('data-model'),id)
      assert.ok(await page.locator('#glassScene').evaluate(async(img,id)=>{
        await img.decode()
        const {models,images}=globalThis.ForgeStudio
        return img.src===images[`${id}-${models.find(m=>m.id===id).light}`]
      },id))
    }
    await click('#glassTone')
    await click('#glassQuality')
    assert.match(await glass.locator('[role=status]').textContent(),/暖色.*轻量/)
    assert.equal(await glass.locator('.mf-glass-panel').evaluate(el=>getComputedStyle(el).backdropFilter),'none')
    assert.ok(await glass.evaluate(root=>[root,...root.children].every(el=>el.scrollWidth<=el.clientWidth+2)),'glass overflow')
    await shot('#glass','glass-lite')
    await click('#glassTone')
    await click('#glassQuality')
    console.log(`PASS glass-pro ${width}px: ${mobile?'tap':'click'}, panels, backgrounds, warm/lite`)
    await click('#liveStudio summary')
    for(const [selector,n] of [['.style-card',styles.length],['#stageStyleChips button',styles.length],['#stagePaletteChips button',palettes.length],['#kitStyleChips button',styles.length],['#kitPaletteChips button',palettes.length],['#modelChips button',3],['[data-trigger]',6],['.score-stage',5]])assert.equal(await page.locator(selector).count(),n,selector)
    const issues=await page.evaluate(()=>{
      const bad=[]
      if(document.documentElement.scrollWidth>innerWidth)bad.push('page '+document.documentElement.scrollWidth)
      const ids=new Set()
      for(const el of document.querySelectorAll('[id]')){
        if(ids.has(el.id))bad.push('duplicate id '+el.id)
        ids.add(el.id)
      }
      for(const el of document.querySelectorAll('.topbar,.style-card,.kit-board,.kit-panel,.score-card,.game-card,.fx-card,.cinema-player,.hero,.section,.sec-head,.hero-title,.hero-bar,.hero-lead,.kit-code,.style-meta,.style-head,.hero-stage,.stage3d-board')){
        const rect=el.getBoundingClientRect()
        if(rect.right>innerWidth+1||rect.left< -1||el.scrollWidth>el.clientWidth+3)bad.push(el.className+' overflow')
      }
      for(const card of document.querySelectorAll('.style-card')){
        card.querySelector('.btn-replay').click()
        for(const chip of card.querySelectorAll('.pchip')){
          chip.click()
          const selected=card.querySelectorAll('.pchip[aria-pressed=true]')
          if(selected.length!==1||selected[0]!==chip)bad.push(card.dataset.style+' palette '+chip.dataset.palette)
        }
        card.querySelector('.pchip').click()
        const stage=card.querySelector('.style-stage').getBoundingClientRect()
        for(const text of card.querySelectorAll('[data-theme="title"],[data-theme="label"],[data-theme="body"]')){
          const r=text.getBoundingClientRect()
          if(!r.width||!r.height)continue
          if(r.right>stage.right+3||r.left<stage.left-3||r.top<stage.top-3||r.bottom>stage.bottom+3)bad.push(card.dataset.style+' '+text.dataset.theme)
        }
      }
      const input=document.querySelector('#kitRoot .mf-input')
      const previous=input.value
      input.value='保留输入'
      for(const chip of document.querySelectorAll('#kitStyleChips button')){
        chip.click()
        for(const el of document.querySelectorAll('#kitRoot,#widgetBoard,.widget-cell'))if(el.scrollWidth>el.clientWidth+3)bad.push(chip.title+' '+el.className)
        if(document.querySelector('#kitRoot .mf-input').value!=='保留输入')bad.push(chip.title+' lost input')
      }
      input.value=previous
      const motifs=document.querySelectorAll('[data-art-model]')
      if(motifs.length!==9)bad.push('incomplete game artwork')
      for(const chip of document.querySelectorAll('#stageStyleChips button')){
        chip.click()
        for(const canvas of motifs){
          const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data
          if(!pixels.some(v=>v))bad.push('blank artwork '+chip.title)
        }
      }
      return [...new Set(bad)]
    })
    if(issues.length)console.warn('layout',width,issues)
    if(!mobile)await click('[data-quality=full]')
    await page.locator('#stage3dBoard').scrollIntoViewIfNeeded()
    await page.waitForFunction(()=>/webgl|canvas2d/i.test(document.querySelector('#stage3dMeta').textContent))
    await click('#stageStyleChips [data-style=deco]')
    for(const model of ['gem','card','orrery']){
      await click(`#modelChips [data-model=${model}]`)
      const text=await page.locator('#stage3dMeta').textContent()
      assert.ok(text.includes(model)&&text.includes('deco')&&text.includes(mobile?'lite':'full'),text)
      if(mobile)assert.ok(text.includes('canvas2d'))
      assert.ok(await page.locator('#modelCanvas').evaluate(el=>el.getContext('2d').getImageData(0,0,el.width,el.height).data.some(v=>v)))
    }
    await shot('#liveStudio','stage')
    await click('[data-quality=lite]')
    assert.ok(await page.locator('#filmCanvas').evaluate(c=>Math.max(c.width,c.height)<=640))
    assert.match(await page.locator('[data-game=game-rare] [data-node-count]').textContent(),/12 节点/)
    await click('[data-quality=full]')
    await click('[data-quality=auto]')
    await click('#kitStyleChips [title=anime]')
    await click('[data-page=orders][type=button]')
    assert.match(await page.locator('#businessPageBody').textContent(),/订单/)
    await click('[data-sort=value]')
    assert.equal(await page.locator('#businessTable tbody tr:first-child').getAttribute('data-value'),'18')
    await click('[data-action=open-dialog]')
    assert.ok(await page.locator('dialog').isVisible())
    await page.keyboard.press('Escape')
    await page.locator('dialog').waitFor({state:'hidden'})
    await click('[data-action=dismiss-notice]')
    assert.ok(await page.locator('#businessNotice').isHidden())
    await click('[data-action=restore-notice]')
    await page.locator('#chartRange').fill('37')
    assert.equal(await page.locator('#businessChart i:first-child').evaluate(el=>el.style.getPropertyValue('--value')),'37%')
    await click('[data-action=reload-skeleton]')
    assert.ok(await page.locator('#businessSkeleton').isVisible())
    await page.locator('#businessSkeleton').waitFor({state:'hidden'})
    await shot('#widgetBoard','widgets')
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.locator('#game').scrollIntoViewIfNeeded()
    await page.locator('[data-trigger]').evaluateAll(buttons=>buttons.forEach(b=>{b.click();b.click()}))
    await shot('#game','game')
    await page.locator('#filmReplay').click()
    await page.locator('#filmPause').click()
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.locator('[data-replay=game-reveal]').click()
    assert.equal(await page.locator('[data-recipe=game-reveal] .gr-front').evaluate(el=>getComputedStyle(el).opacity),'1')
    assert.deepEqual(errors,[])
    assert.deepEqual(issues,[])
    console.log(`PASS offline ${width}px: styles, palettes, models, quality, games, widgets and film`)
    await page.close()
  }
}finally{await browser.close()}
