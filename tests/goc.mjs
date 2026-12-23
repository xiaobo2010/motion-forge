import assert from 'node:assert/strict'

export async function checkScene(browser){
  const page=await browser.newPage({viewport:{width:360,height:740},deviceScaleFactor:2,reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  try{
    const url=new URL('../assets/grimoire/goc-strike/index.html',import.meta.url)
    await page.goto(url.href)
    const sizes=await page.evaluate(()=>{
      const canvas=document.querySelector('canvas'),sizes=[canvas.width]
      const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
      c.canvas.width=240;c.canvas.height=360
      const still=(t,quality)=>{GOCStrike.draw(c,t,{quality});return c.canvas.toDataURL()}
      const images=new Set()
      for(const quality of ['lite','full']){
        const hit=still(18.6,quality)
        if(hit===still(8,quality)||hit!==still(18.6,quality))throw Error('Seek failed')
        images.add(hit)
      }
      if(images.size!==2)throw Error('Scene did not switch quality')
      return sizes
    })
    await page.goto(url.href+'?quality=full')
    sizes.push(await page.locator('canvas').evaluate(c=>c.width))
    assert.deepEqual(sizes,[360,720])
    assert.deepEqual(errors,[])
    console.log('PASS GOC mobile DPR 2 auto/full widths',sizes,'and 18.6s reverse seek')
  }finally{await page.close()}
}
