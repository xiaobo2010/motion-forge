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
    for(const [selector,n] of [['.style-card',styles.length],['#stageStyleChips button',styles.length],['#stagePaletteChips button',palettes.length],['#kitStyleChips button',styles.length],['#kitPaletteChips button',palettes.length],['#modelChips button',3],['[data-trigger]',6],['.score-stage',5]])assert.equal(await page.locator(selector).count(),n,selector)
    const issues=await page.evaluate(()=>{
      const bad=[]
      if(document.documentElement.scrollWidth>innerWidth)bad.push('page '+document.documentElement.scrollWidth)
      for(const el of document.querySelectorAll('.topbar,.style-card,.kit-board,.kit-panel,.score-card,.game-card,.fx-card,.cinema-player,.hero,.section,.sec-head,.hero-title,.hero-bar,.hero-lead,.kit-code,.style-meta,.style-head,.hero-stage,.stage3d-board')){
        const rect=el.getBoundingClientRect()
        if(rect.right>innerWidth+1||rect.left< -1||el.scrollWidth>el.clientWidth+3)bad.push(el.className+' overflow')
      }
      for(const card of document.querySelectorAll('.style-card')){
        card.querySelector('.btn-replay').click()
        for(const chip of card.querySelectorAll('.pchip'))chip.click()
        card.querySelector('.pchip').click()
        const title=card.querySelector('[data-theme="title"]'),stage=card.querySelector('.style-stage').getBoundingClientRect()
        if(title){
          const r=title.getBoundingClientRect()
          if(r.right>stage.right+3||r.left<stage.left-3||r.top<stage.top-3||r.bottom>stage.bottom+3)bad.push(card.dataset.style+' title')
        }
      }
      for(const chip of document.querySelectorAll('#kitStyleChips button')){
        chip.click()
        for(const el of document.querySelectorAll('#kitRoot,#widgetBoard,.widget-cell'))if(el.scrollWidth>el.clientWidth+3)bad.push(chip.title+' '+el.className)
      }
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
    await shot('#stage3d','stage')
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
