(() => {
  'use strict'
  const el=id=>document.getElementById(id)
  const stage=el('stage'),canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d')
  const {duration,layers,draw}=window.GOCStrike
  const sky=new Image(), scrub=el('scrub'), hint=el('hint'), verse=el('verse')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const quality=new URLSearchParams(location.search).get('quality')
  const lite=quality==='lite'||(quality!=='full'&&(matchMedia('(pointer: coarse), (max-width: 680px)').matches||navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4||navigator.connection?.saveData))
  const chapters=[[0,'启咏','以星为引，唤醒沉寂的棱晶。'],[3.3,'召印','诸印应召，列于天穹。'],[7.1,'连阵','循光之轨，结成星网。'],[10.5,'成阵','五芒归位，重环相扣。'],[15.5,'蓄能','以联盟之名，解除束缚。'],[18.6,'打击',''],[22.2,'余晖','']]
  const names=['星空与云层','棱晶与星链','卫星符印','五芒星主阵','粒子与打击光束','吟唱字幕']
  const tracks=[...layers,'verse']
  const enabled=new Set(tracks)
  let time=0, idle=0, poster=true,playing=false,drag=false,loop=false,unmuted=false
  let raf=0,last=0,w=0,h=0,audio,bus
  const clock=t=>'00:'+String(Math.floor(t)).padStart(2,'0')
  const chapter=t=>chapters.findLastIndex(row=>t>=row[0])
  function icon(id,name,label) {
    const b=el(id)
    b.querySelector('use').setAttribute('href','#'+name)
    b.setAttribute('aria-label',label); b.title=label
  }
  function silence() {
    if(!bus)return
    const old=bus
    old.gain.setTargetAtTime(0,audio.currentTime,.012)
    setTimeout(()=>old.disconnect(),95)
    bus=null
  }
  function score() {
    silence()
    if(!unmuted||!playing||drag||document.hidden)return
    bus=audio.createGain()
    bus.gain.value=.47;bus.connect(audio.destination)
    const now=audio.currentTime
    function chime(at,hz,end,len,amp,attack=.018,shape='sine') {
      if(at+len<time+.025)return
      const osc=audio.createOscillator(),gain=audio.createGain()
      const start=now+Math.max(0,at-time),skip=Math.max(0,time-at),stop=start+len-skip
      osc.type=shape
      osc.frequency.setValueAtTime(hz*(end/hz)**(skip/len),start)
      osc.frequency.exponentialRampToValueAtTime(end,stop)
      gain.gain.setValueAtTime(.0001,start)
      gain.gain.exponentialRampToValueAtTime(amp*(1-skip/len),Math.min(stop-.01,start+Math.max(.02,attack-skip)))
      gain.gain.exponentialRampToValueAtTime(.0001,stop)
      osc.connect(gain).connect(bus);osc.start(start);osc.stop(stop)
    }
    for(const f of [55,82.41,110.4])chime(0,f,f*.99,23,.14,13)
    for(const [i,f] of [440,659,880,988,1318,880,659,1108,1320,1760].entries()) {
      chime(.52+i*.34,f,f,2.9,.067)
      chime(7.1+i*.246,f,f*1.002,1.63,.069)
      if(i%2===0)chime(10.6+i*.58,f/2,f/2,4,.08,.18)
    }
    chime(10.5,174,41,3.1,.46);chime(15,84,610,3.7,.23,3.55)
    chime(15.4,215,988,3.3,.092,3.13)
    for(const f of [51,79,104])chime(18.6,f*2.4,f,4,.22,.08,'triangle')
    chime(18.6,155,28,1.8,.62);chime(22.1,170,32,1.9,.46)
    chime(22.22,1318,1318,1.75,.11)
  }
  function render() {
    const t=poster?idle:time
    draw(ctx,t,{width:w,height:h,sky,visible:[...enabled],poster,reduce:reduced.matches,quality:lite?'lite':'full'})
    const i=chapter(time),[start,title,text]=chapters[i],end=chapters[i+1]?.[0]??duration
    const caption=!poster&&enabled.has('verse')?text:''
    if(verse.textContent!==caption)verse.textContent=caption
    verse.style.opacity=Math.min(1,(time-start)*2.2,(end-time)*2.5)
    if(!poster||scrub.value!=='0') {
      if(!drag)scrub.value=time
      el('progress').style.width=time/duration*100+'%'
      el('elapsed').textContent=clock(time)
      scrub.setAttribute('aria-valuetext',`${clock(time)} ${title}`)
    }
  }
  function schedule() {
    if(!raf&&!document.hidden&&!drag&&(playing||(poster&&!reduced.matches&&!lite)))raf=requestAnimationFrame(tick)
  }
  function tick(now) {
    raf=0
    if(drag||document.hidden||(!playing&&!poster))return
    if((poster||lite)&&now-last<32){schedule();return}
    const delta=last?Math.max(0,now-last)/1000:0
    last=now
    if(poster)idle+=delta
    else time+=delta
    if(time>=duration) {
      if(loop){time%=duration;score()}
      else {time=duration;setPlay(false);return}
    }
    render();schedule()
  }
  function setPlay(on) {
    playing=on
    if(on) {
      poster=false
      if(time>=duration)time=0
      if(unmuted)audio.resume()
    }
    last=performance.now()
    stage.classList.toggle('poster',poster)
    el('launch').querySelector('span').textContent=time>=duration?'再次打击':'启动打击'
    if(time>=duration&&!playing){poster=true;stage.classList.add('poster');idle=0}
    icon('transport',on?'pause':'play',on?'暂停':'播放')
    score();render();schedule()
  }
  function seek(t) {
    poster=false;stage.classList.remove('poster')
    time=Math.min(duration,Math.max(0,t))
    last=performance.now();render();score()
  }
  function resize() {
    w=stage.clientWidth;h=stage.clientHeight
    if(!w||!h)return
    const ratio=Math.min(lite?1:2,devicePixelRatio,Math.sqrt((lite?480000:3500000)/(w*h)))
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
    render()
  }
  for(const [i,key] of tracks.entries()) {
    const row=document.createElement('label'),box=document.createElement('input')
    row.textContent=names[i];box.type='checkbox';box.checked=true
    box.onchange=()=>{if(box.checked)enabled.add(key);else enabled.delete(key);render()}
    row.append(box);el('tracks').append(row)
  }
  el('reset').onclick=()=>{tracks.forEach(key=>enabled.add(key));el('tracks').querySelectorAll('input').forEach(box=>box.checked=true);render()}
  function panel(open) {
    el('panel').hidden=!open;el('panelToggle').setAttribute('aria-expanded',open)
    if(!open)el('panelToggle').focus({preventScroll:true})
  }
  el('panelToggle').onclick=()=>panel(el('panel').hidden)
  el('dismiss').onclick=()=>panel(false)
  stage.addEventListener('pointerdown',e=>{if(!el('panel').hidden&&!e.target.closest('#panel,#panelToggle'))panel(false)})
  el('home').onclick=()=>{time=idle=0;poster=true;setPlay(false)}
  el('launch').onclick=el('restart').onclick=()=>{time=0;setPlay(true)}
  el('transport').onclick=()=>setPlay(!playing)
  el('volume').onclick=()=>{
    if(!audio)audio=new AudioContext()
    unmuted=!unmuted
    if(unmuted)audio.resume()
    icon('volume',unmuted?'sound':'mute',unmuted?'静音':'开启音效');score()
  }
  el('repeat').onclick=()=>{loop=!loop;el('repeat').setAttribute('aria-pressed',loop)}
  if(!document.fullscreenEnabled)el('full').hidden=true
  el('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():stage.requestFullscreen()
  document.onfullscreenchange=()=>icon('full',document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'退出全屏':'全屏')
  for(const [t] of chapters.slice(1)) {
    const mark=document.createElement('b');mark.style.left=t/duration*100+'%';el('marks').append(mark)
  }
  function preview(e) {
    const r=scrub.getBoundingClientRect(),p=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))
    hint.hidden=false;hint.style.left=Math.min(r.width-22,Math.max(22,p*r.width))+'px'
    hint.textContent=clock(p*duration)+' · '+chapters[chapter(p*duration)][1]
  }
  scrub.onpointermove=preview;scrub.onpointerleave=()=>{hint.hidden=true}
  scrub.onpointerdown=e=>{drag=true;scrub.setPointerCapture(e.pointerId);silence();preview(e)}
  scrub.oninput=()=>seek(Number(scrub.value))
  scrub.onlostpointercapture=()=>{drag=false;hint.hidden=true;last=performance.now();score();schedule()}
  document.onkeydown=e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return
    if(e.key==='Escape'&&!el('panel').hidden)panel(false)
    if(e.target.matches('button,input'))return
    if(e.code==='Space'){e.preventDefault();setPlay(!playing)}
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();seek(time+(e.key==='ArrowRight'?1:-1))}
  }
  document.onvisibilitychange=()=>{last=performance.now();score();schedule()}
  reduced.onchange=()=>{render();schedule()}
  window.addEventListener('resize',resize);sky.onload=render;sky.src='sky.webp'
  resize();schedule()
})()
