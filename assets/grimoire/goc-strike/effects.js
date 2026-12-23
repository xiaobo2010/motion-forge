(() => {
  'use strict'
  const {sin, cos, PI, pow, max, min, abs} = Math
  const tau = PI * 2
  const clamp = x => min(1, max(0, x))
  const step = (v, a, b) => {
    const x = clamp((v-a)/(b-a))
    return x*x*(3-2*x)
  }
  const mix = (a,b,t) => a + (b-a)*t
  let seed = 89061
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const dust = Array.from({length:1550}, () => [rand(), rand(), rand(), rand(), rand()])
  const sprites = new Map()
  function sprite(color) {
    if (sprites.has(color)) return sprites.get(color)
    const bitmap = document.createElement('canvas')
    bitmap.width = bitmap.height = 160
    const c = bitmap.getContext('2d')
    const g = c.createRadialGradient(80,80,0,80,80,80)
    for (const [pos,opacity] of [[0,'ff'],[.065,'c0'],[.2,'70'],[.44,'2a'],[.73,'0b'],[1,'00']]) g.addColorStop(pos,color+opacity)
    c.fillStyle = g
    c.fillRect(0,0,160,160)
    sprites.set(color,bitmap)
    return bitmap
  }
  function glow(c,x,y,w,h,color='#579aff',opacity=1) {
    if (opacity<=0 || !w || !h) return
    const prev = c.globalAlpha
    c.globalAlpha *= clamp(opacity)
    c.drawImage(sprite(color),x-w,y-h,w*2,h*2)
    c.globalAlpha = prev
  }
  function poly(c,pts,edge,width,fill) {
    c.beginPath()
    pts.forEach(([x,y],i) => i?c.lineTo(x,y):c.moveTo(x,y))
    if (fill) {c.fillStyle=fill;c.fill()}
    if (edge) {c.strokeStyle=edge;c.lineWidth=width;c.stroke()}
  }
  function flare(c,x,y,r,spin=0,color='#6adfff') {
    c.save()
    c.translate(x,y)
    c.rotate(spin)
    glow(c,0,0,r*2.9,r*2.9,color,.76)
    glow(c,0,0,r*4.1,r*.16,color,.87)
    c.scale(r,r)
    poly(c,[[0,-1],[.07,-.08],[1.4,0],[.07,.08],[0,1],[-.07,.08],[-1.4,0],[-.07,-.08]],null,0,'#f3fcff')
    c.restore()
  }
  function stars(c,time,w,h,lite=false) {
    c.save()
    c.globalCompositeOperation='lighter'
    for (let i=0;i<dust.length;i+=lite?3:1) {
      const [a,b,d,e,f]=dust[i]
      const x=a*w+sin(time*.13+f*7)*6*d, y=(b*h-time*e*e*1.8+h*100)%h
      const k=(.63+.36*sin(time*(e+1)+a*50))*step(b,1,.65)
      c.globalAlpha = k*(d*.83+.14)
      if (i<32) flare(c,x,y,1.2+5*d,0,i%2?'#c8aaff':'#62cfff')
      else {
        const size=(.41+1.7*d**5)*max(1,h/960)
        c.fillStyle=i%3?'#b3dbff':'#e0d0ff'
        c.fillRect(x,y,size,size)
        if(d>.93)glow(c,x,y,7,7,'#549dff',.58)
      }
    }
    c.restore()
  }
  function crystal(c,t,size,angle,hue=0) {
    c.save()
    c.rotate(angle)
    c.scale(size/100,size/100)
    const blue = hue?'#9f80ff':'#459eff', ice=hue?'#e9caff':'#96efff'
    c.globalCompositeOperation='lighter'
    glow(c,0,0,62,128,blue,.72)
    glow(c,0,0,6,110,ice,.88)
    c.globalCompositeOperation='source-over'
    const top=[0,-56],bottom=[0,55],facets=[]
    for(let i=0;i<6;i++) {
      const a=t*.85+i*tau/6
      facets.push([cos(a)*14,sin(a)*5-4])
    }
    const rim=facets.slice().sort((a,b)=>a[0]-b[0])
    poly(c,[top,rim[0],bottom,rim[5],top],ice,1.6,'#162d6ea6')
    c.globalCompositeOperation='lighter'
    for(let i=0;i<6;i++) {
      const a=facets[i],b=facets[(i+1)%6]
      const f=(a[1]+b[1]+8)/10
      const face=clamp(.2+.7*sin(i*2+t*1.7))
      poly(c,[top,a,b,top],ice+'8a',.72,blue+(f<0?'08':face>.6?'99':'32'))
      poly(c,[bottom,a,b,bottom],ice+'98',.78,ice+(f<0?'09':face<.25?'69':'24'))
      poly(c,[[a[0]*.7,a[1]+13],[b[0]*.7,b[1]+13]],'#ffffffaa',.8)
    }
    poly(c,[[0,-26],[5,-3],[0,30],[-5,-3],[0,-26]],'#ffffff',1,ice+'ab')
    flare(c,0,-4,10+sin(t*2)*4,-angle,blue)
    flare(c,0,55,4,-angle)
    c.restore()
  }
  function satellite(c,t,r,id) {
    c.save()
    c.scale(r/60,r/60)
    c.globalCompositeOperation='lighter'
    glow(c,0,0,100,100,'#447fff',.48)
    c.rotate(t*.21)
    for(const radius of [36,47,51,60]) {
      c.beginPath(); c.arc(0,0,radius,0,tau)
      c.strokeStyle=radius===47?'#ca9dff':'#9ddeff'
      c.lineWidth=radius===60?1.9:1
      c.stroke()
    }
    for(let i=0;i<24;i++) {
      c.rotate(tau/24)
      if(i%6===0) {
        poly(c,[[0,44],[5,57],[0,70],[-5,57],[0,44]],'#c7edff',1.5,'#7eaaff6b')
        flare(c,0,57,5)
      } else poly(c,[[0,51],[0,55]],'#d0eaff',1.4)
    }
    c.rotate(-t*.36)
    const runes=['M-13 18V-18H13V18M-6 0H6','M0 -24L13 0 0 24 -13 0ZM0 -14V14','M0 23V-22M-14 -8L0 -22 14 -8M-9 6H9','M-15 -17L0 -3 15 -17M0 -3V22M-10 5L0 16 10 5','M-13 -17H13L-13 17H13ZM0 -25V-10']
    c.strokeStyle='#d9faff';c.lineWidth=3.2
    c.stroke(new Path2D(runes[id%5]))
    c.restore()
  }
  function satellites(c,t,amount,spread,poster) {
    for(let i=0;i<6;i++) {
      const p=step(amount,i*.115,i*.115+.41)
      if(!p)continue
      const a=i*tau/6+.39+sin(t*.24)*.13
      const side=i%3,sign=i<3?1:-1
      const x=poster?sign*([523,379,465][side]+14*cos(t*.32+i)):cos(a)*(465+spread*69)
      const y=poster?sign*([72,227,-153][side]+12*sin(t*.45+i)):sin(a)*254
      c.save()
      c.globalAlpha*=p*.78
      c.translate(x,y*p)
      c.rotate(sin(a*3+t*.23)*.56)
      c.scale(p,.42+.31*abs(cos(a)))
      satellite(c,t*(i%2?1:-1),i%3===0?78:43,i)
      c.restore()
    }
  }
  function prismField(c,t,amount,connect,spread,charge,poster=false) {
    const gems=[]
    for(let i=0;i<10;i++) {
      const a=tau*i/10+.145+.09*sin(t*.32)
      const p=step(amount,.05*(i*3%10),.53+.05*(i*3%10))
      const z=sin(a*3+t*.37)
      const x=poster?(i<5?1:-1)*([373,302,211,260,393][i%5]+13*cos(t*.43+i)):cos(a)*(338+spread*89+z*24)*(1.45-p*.45)
      const y=poster?[1,167,266,-255,-96][i%5]*(i<5?1:-1)+z*11:sin(a)*(273+spread*38)+z*11-(1-p)*90
      gems.push([x,y,p,z,a])
    }
    c.save()
    c.globalCompositeOperation='lighter'
    for(let i=0;i<10;i++) {
      const f=step(connect,i*.077,.29+i*.077)
      if(!f)continue
      const [x,y]=gems[i], [X,Y]=gems[(i+3)%10]
      const end=[mix(x,X,f),mix(y,Y,f)]
      const color=['#46eaff','#82a2ff','#fe78e1','#ffe3a3','#74ffe8'][i%5]
      poly(c,[[x,y],end],color+'22',10)
      poly(c,[[x,y],end],color,2.2)
      poly(c,[[x,y],end],'#f5fbff',.65)
      flare(c,...end,17,0,color)
    }
    c.restore()
    gems.forEach(([x,y,p,z,a],i)=>{
      if(!p)return
      c.save();c.translate(x,y);c.globalAlpha*=p*(.79+z*.18)
      const angle=poster?Math.atan2(y,x):a
      crystal(c,t+i*2,(64+z*23+charge*12)*p,angle+PI/2+sin(t*.47+i)*.45,i%3===2)
      c.restore()
    })
  }
  function stream(c,t,power,violet) {
    if(power<=0)return
    c.save()
    c.globalCompositeOperation='lighter'
    const k=power*(1+.04*sin(t*57))
    const tone=violet>.45?'#d33cff':'#4684ff'
    c.rotate(.035*sin(t*2))
    const beam=(r,color)=>poly(c,[[-r,0],[-r*3,1420],[r*3,1420],[r,0]],null,0,color)
    beam(58*k,tone+'21');beam(34*k,tone+'44');beam(24*k,tone+'a8');beam(15*k,'#efffff')
    glow(c,0,254,136*k,850,tone)
    for(let i=0;i<21;i++) {
      const y=((t*890+i*111)%720)
      const x=sin(i*2.13+t)*k*(40+y*.13)
      poly(c,[[x,y],[x*1.08,y+82]],i%2?'#ffffffaa':tone,1.5*k)
    }
    for(let i=0;i<3;i++) {
      const p=(t*1.25+i/3)%1
      c.save();c.globalAlpha*=1-p
      c.beginPath();c.ellipse(0,p*480,k*(46+p*100),k*(15+p*36),0,0,tau)
      c.strokeStyle='#acdcff';c.lineWidth=1.8;c.stroke();c.restore()
    }
    glow(c,0,0,460*k,330*k,tone,.75)
    flare(c,0,0,78*k,0,tone)
    c.restore()
  }
  function influx(c,t,power,burst,lite) {
    c.save()
    c.globalCompositeOperation='lighter'
    for(let i=0;i<195;i+=lite?3:1) {
      const [a,b,d,e]=dust[i]
      const q=(t*(.18+.28*a)+b)%1, s=burst?burst:1-q
      const r=burst?s*(380+860*e):s*(250+270*e)
      const angle=tau*d+t*.04+s*.48
      const x=cos(angle),y=sin(angle)*.83
      const dist=burst?e*90:power*pow(e,6)*39
      c.save();c.globalAlpha*=sin(s*PI)*(.29+.66*power)
      poly(c,[[x*r,y*r],[x*(r+dist+1),y*(r+dist+1)]],i%3?'#99dbff':'#d3abff',.8+1.4*e)
      if(e>.93)flare(c,x*r,y*r,3+power*6)
      c.restore()
    }
    c.restore()
  }
  function state(t,poster) {
    const s=(a,b)=>step(t,a,b)
    const fire=s(18.53,18.68)*(1-s(21.96,22.24))
    const release=s(22.02,23.28)
    const recoil=window.GOCRecoil?.[Math.round((t-18.49)*200)]??1
    return poster?{shards:1,orbs:1,lines:0,seal:1,charge:.22,violet:0,fire:0,spread:.65,burst:0,scale:1,alpha:1,flash:0,tilt:.86}:
      {shards:s(.55,4),orbs:s(3.3,7.9),lines:s(7.1,10.36)*(1-s(10.8,11.55)),seal:s(10.33,15.55),
       charge:s(14.7,18.57)*(1-release),violet:s(20.44,21.9),fire,spread:1-s(5,10.8)+.6*s(12,16)+fire,
       burst:1-(1-release)**3,scale:.82+.21*s(0,10)-.12*s(10.2,11.7)+.19*s(11.7,18.57)+(recoil-1)*.5+release*.5,
       alpha:1-s(22,22.8),flash:.67*Math.exp(-(((t-10.55)/.32)**2))+.44*Math.exp(-(((t-18.65)/.16)**2))+.94*Math.exp(-(((t-22.22)/.42)**2)),
       tilt:.67+.22*s(8,16)-.23*fire}
  }
  const layers=['sky','shards','satellites','seal','light']
  function draw(c,seconds,options={}) {
    const {poster=false,visible=layers,width=c.canvas.width,height=c.canvas.height,sky,reduce=false}=options
    const t=seconds, show=id=>visible.includes(id), p=state(t,poster),lite=options.quality==='lite'
    c.save()
    c.clearRect(0,0,width,height)
    if(show('sky')) {
      c.fillStyle='#03091b';c.fillRect(0,0,width,height)
      if(sky?.naturalWidth) {
        const cover=max(width/sky.naturalWidth,height/sky.naturalHeight)*(1.06+.018*cos(t*.3))
        const w=sky.naturalWidth*cover,h=sky.naturalHeight*cover
        c.globalAlpha=.76
        c.drawImage(sky,(width-w)*.5,(height-h)*.5,w,h)
        c.globalAlpha=1
      }
      stars(c,t,width,height,lite)
    }
    const zoom=min(width/785,height/(poster?1000:893))
    const y=height*(poster?.36:.434)
    c.translate(width*.5,y)
    const scale=zoom*(reduce?1:p.scale)
    c.scale(scale,scale)
    if(!poster && !reduce) {
      c.rotate(.092*cos(t*.47)*(1-p.fire))
      c.translate(0,-62*p.fire)
      c.translate(p.fire*1.45*sin(t*66),p.fire*1.72*cos(t*77))
    }
    c.lineJoin='round';c.lineCap='round'
    c.save()
    c.globalAlpha=p.alpha
    if(show('satellites'))satellites(c,t,p.orbs,p.spread,poster)
    if(show('shards'))prismField(c,t,p.shards,p.lines,p.spread,p.charge,poster)
    if(show('seal')) {
      c.save()
      c.rotate(.042*sin(t*.32))
      c.scale(1,p.tilt+.021*sin(t*.52))
      glow(c,0,0,479,461,'#032266',.8*p.seal)
      window.GOCSigil(c,t,p.seal,p.charge,p.violet,lite)
      c.restore()
    }
    if(show('light')) {
      c.globalCompositeOperation='lighter'
      if(!poster) {
        const r=1-step(t,10.35,11.7)
        glow(c,0,0,277,277,'#4dabff',r*.87)
        flare(c,0,0,(29+9*sin(t*3)+p.shards*11)*r)
      }
      glow(c,0,0,325,3,'#83caff',.49+p.charge*.28)
      stream(c,t,p.fire,p.violet)
    }
    c.restore()
    if(show('light')) {
      c.globalCompositeOperation='lighter'
      if(p.burst<1)influx(c,t,p.charge,p.burst,lite)
      if(!reduce&&p.flash>.001) {
        glow(c,0,0,1180,900,p.violet>.5?'#df91ff':'#9fddff',p.flash)
        c.globalAlpha=p.flash**2
        c.fillStyle='#f5f8ff';c.fillRect(-width/scale,-height/scale,2*width/scale,2*height/scale)
      }
    }
    c.restore()
  }
  window.GOCStrike={draw,state,layers,crystal,satellite,stream,stars,prismField,seal:window.GOCSigil,duration:24}
})()
