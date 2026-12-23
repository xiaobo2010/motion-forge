import assert from 'node:assert/strict'
import {kit,kitParts} from '../kit.mjs'
import {styles,palettes,theme} from '../themes.mjs'

export async function checkKits(browser){
  const scopes=new Set()
  assert.equal(kitParts.length,13)
  assert.throws(()=>kit(styles[0].id,undefined,{quality:'auto'}),RangeError)
  const variants=styles.flatMap(({id,name})=>['lite','full'].map(quality=>({id,name,quality,...kit(id,undefined,{quality})})))
  for(const {id} of styles)for(const palette of palettes)for(const quality of ['lite','full']){
    const {css,className}=kit(id,palette.id,{quality})
    assert.ok(!scopes.has(className),className)
    scopes.add(className)
    assert.doesNotMatch(css,/undefined|NaN/)
    for(const part of kitParts)assert.ok(css.includes(`.mf-${part}`),`${className} ${part}`)
  }
  const page=await browser.newPage({viewport:{width:320,height:740},reducedMotion:'reduce'})
  await page.evaluate(items=>{
    document.body.style.margin='0'
    const sheet=document.head.appendChild(document.createElement('style'))
    const root=document.body.appendChild(document.createElement('section'))
    root.style.padding='24px'
    root.innerHTML=`<article class="mf-card"><span class="mf-badge"></span><h2></h2>
      <label>曲名<input class="mf-input" value="湖上日落"></label>
      <progress class="mf-meter" value="7" max="12"></progress>
      <button class="mf-tab" aria-pressed="true">收藏</button><button class="mf-button">继续播放</button></article>
      <section class="mf-page"><nav class="mf-nav" aria-label="曲库"><button aria-current="page">本周</button><button>上周</button><button disabled>上月</button></nav>
      <table class="mf-table"><thead><tr><th>曲名</th><th>播放次数</th></tr></thead><tbody><tr><td>SummerEveningTrainLastStopAtSunset</td><td>1,240</td></tr><tr><td>湖上日落</td><td>875</td></tr></tbody></table>
      <div class="mf-skeleton" aria-hidden="true"></div>
      <aside class="mf-notice" role="status">已收藏 SummerEveningTrainLastStopAtSunset</aside>
      <div class="mf-chart" role="img" aria-label="本周播放量占比 60%、100%"><i style="--value:60%"></i><i style="--value:100%"></i></div></section>
      <dialog class="mf-dialog" aria-labelledby="confirm"><h2 id="confirm">移除 SummerEveningTrainLastStopAtSunset？</h2><form method="dialog"><button class="mf-button">取消</button></form></dialog>`
    const card=root.firstElementChild,button=card.lastElementChild
    const dialog=root.querySelector('dialog'),nav=root.querySelector('nav'),bars=root.querySelectorAll('i')
    for(const {id,name,css,className,quality} of items){
      sheet.textContent=css
      root.className=className
      card.querySelector('span').textContent=id.toUpperCase()
      card.querySelector('h2').textContent=name
      if(card.scrollWidth>card.clientWidth+2||document.documentElement.scrollWidth>innerWidth)throw Error(id+' overflow')
      for(const control of root.querySelectorAll('article input,article button,nav button:enabled')){
        control.focus()
        if(document.activeElement!==control||control.offsetHeight<44||getComputedStyle(control).transitionDuration!=='0s'||getComputedStyle(control).outlineStyle==='none')throw Error(className+' interaction')
      }
      if(getComputedStyle(nav.firstElementChild).textDecorationLine!=='underline'||getComputedStyle(nav.lastElementChild).cursor!=='not-allowed')throw Error(className+' navigation')
      for(const value of [60,25,125,-2]){
        bars[0].style.setProperty('--value',value+'%')
        if(!bars[1].offsetHeight||Math.abs(bars[0].offsetHeight-bars[1].offsetHeight*Math.min(1,Math.max(0,value/100)))>1)throw Error(className+' chart')
      }
      for(let n=0;n<2;n++){
        dialog.showModal()
        if(!dialog.contains(document.activeElement))throw Error(className+' dialog focus')
        for(const el of root.querySelectorAll('.mf-page,nav,table,aside,dialog,.mf-chart,.mf-skeleton')){
          const cs=getComputedStyle(el)
          if(!el.offsetHeight||el.scrollWidth>el.clientWidth+2||el.getBoundingClientRect().right>innerWidth+1)throw Error(className+' overflow '+el.className)
          if(cs.animationName!=='none'||(quality==='lite'&&cs.backdropFilter!=='none'))throw Error(className+' fallback '+el.className)
        }
        dialog.querySelector('button').click()
        if(dialog.open||document.activeElement!==nav.children[1])throw Error(className+' dialog close')
      }
      button.disabled=true
      if(getComputedStyle(button).cursor!=='not-allowed')throw Error(id+' disabled')
      button.disabled=false
    }
  },variants.sort((a,b)=>Number(a.id==='liquid-glass')-Number(b.id==='liquid-glass')))
  const card=page.locator('.mf-card')
  assert.match(await card.evaluate(el=>getComputedStyle(el).backdropFilter),/blur/)
  for(const selector of ['.mf-card .mf-button','.mf-input'])assert.notEqual(await page.locator(selector).evaluate(el=>getComputedStyle(el).backgroundImage),'none')
  const cdp=await page.context().newCDPSession(page)
  await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'no-preference'}]})
  await page.evaluate(items=>{
    const sheet=document.querySelector('style'),root=document.body.firstElementChild
    for(const {className,css,quality} of items){
      sheet.textContent=css
      root.className=className
      const lite=quality==='lite'
      for(const selector of ['.mf-page','.mf-skeleton','.mf-notice','.mf-chart i']){
        const cs=getComputedStyle(root.querySelector(selector),selector==='.mf-skeleton'?'::after':null)
        if((cs.animationName==='none')!==lite||selector==='.mf-chart i'&&(cs.transitionDuration==='0s')!==lite)throw Error(className+' motion '+selector)
      }
    }
  },variants)
  await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-transparency',value:'reduce'}]})
  const opaque=await card.evaluate((el,surface)=>{
    const ref=document.createElement('div');ref.style.backgroundColor=surface
    return getComputedStyle(el).backdropFilter==='none'&&getComputedStyle(el).backgroundColor===ref.style.backgroundColor
  },theme('liquid-glass').colors.surface)
  assert.ok(opaque,'glass fallback')
  await page.close()
  const desktop=await browser.newPage({viewport:{width:1366,height:900}})
  try {
    const widths=await desktop.evaluate(items=>{
      const sheet=document.head.appendChild(document.createElement('style'))
      const root=document.body.appendChild(document.createElement('section'))
      root.style.width='430px'
      root.innerHTML='<article class="mf-card"><span class="mf-badge">GRIMOIRE</span><h2>星轨魔法阵 SummerEveningTrainLastStopAtSunset</h2><button class="mf-button">继续播放</button></article>'
      const card=root.firstElementChild
      return items.map(({className,css,quality})=>{
        sheet.textContent=css
        root.className=className
        const orbit=getComputedStyle(card,'::before')
        if(orbit.backgroundImage==='none'||orbit.maskImage==='none'||orbit.zIndex!=='-1'||orbit.pointerEvents!=='none')throw Error(`${className} orbit layer`)
        for(const el of [root,card]){
          if(el.scrollWidth>el.clientWidth||getComputedStyle(el).overflowX!=='visible')throw Error(`${className} desktop overflow ${el.scrollWidth}/${el.clientWidth}`)
        }
        return `${quality} ${root.scrollWidth}/${root.clientWidth}`
      })
    },variants.filter(item=>item.id==='grimoire'))
    console.log(`PASS grimoire 1366px desktop container scroll/client: ${widths.join(', ')}`)
    const layouts=await desktop.evaluate(items=>{
      const sheet=document.querySelector('style'),root=document.body.firstElementChild
      root.innerHTML=`<article class="mf-card"><span class="mf-badge">第七话</span><h2></h2><p>站台上只剩一盏灯。</p>
        <label>章节名<input class="mf-input" value="末班车"></label><progress class="mf-meter" value="7" max="12"></progress>
        <div><button class="mf-tab">收藏</button><button class="mf-button">继续阅读</button></div></article>`
      const card=root.firstElementChild
      const rect=selector=>card.querySelector(selector).getBoundingClientRect()
      let count=0
      for(const {className,css} of items){
        root.className=className
        sheet.textContent=css
        for(const width of [280,301,430]){
          root.style.width=width+'px'
          for(const title of ['最后一班车','最后一班车 SummerEveningTrainLastStopAtSunset']){
            card.querySelector('h2').textContent=title
            const badge=rect('.mf-badge'),heading=rect('h2')
            const overlapX=Math.min(heading.right,badge.right)-Math.max(heading.left,badge.left)
            const overlapY=Math.min(heading.bottom,badge.bottom)-Math.max(heading.top,badge.top)
            const key=`${className} ${width}px ${title}`
            if(overlapX>1&&overlapY>1)throw Error(`${key} badge overlaps heading`)
            if(rect('input').width<75)throw Error(`${key} collapsed input`)
            if(card.scrollWidth>card.clientWidth+2||root.scrollWidth>width+2)throw Error(`${key} card overflow`)
            count++
          }
        }
      }
      return count
    },variants)
    console.log(`PASS ${layouts} embedded cards at 280/301/430px: badge, title and input`)
  } finally {await desktop.close()}
  console.log(`PASS ${scopes.size} kit scopes, ${kitParts.length} parts, ${variants.length} full/lite 320px layouts, native modal focus, chart updates, reduced motion and glass fallback`)
}
