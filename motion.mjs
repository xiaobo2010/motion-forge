const bank = new Map()
const tau = 2 * Math.PI
const {sin, cos, abs, floor, ceil, sqrt, min, max} = Math
const clamp = x => min(1, max(0, x))
const round = x => Math.round(x * 10000) / 10000
const mix = (a,b,t) => a + (b-a)*t
const span = (t,a,b) => clamp((t-a)/(b-a))
const snap = t => 1-(1-t)**4
const glide = t => t*t*(3-2*t)
const ease = t => t<.5 ? 4*t*t*t : 1-4*(1-t)**3
const hump = t => sin(Math.PI*t)
const step = (t,n) => floor(t*n)/n
const wave = (t,n=1) => sin(t*tau*n)
const stagger = (p,i,n,s=.42) => n===1 ? p : clamp((p-s*i/(n-1))/(1-s))
const noise = (i,s=0) => {
  let x = Math.imul(i+1,0x9e3779b1) ^ Math.imul(s+1,0x85ebca6b)
  x = Math.imul(x ^ (x>>>16),0x7feb352d)
  x = Math.imul(x ^ (x>>>15),0x846ca68b)
  return ((x ^ (x>>>16))>>>0)/4294967296
}
function key(t,...points) {
  for(let j=2;j<points.length;j+=2) if(t<=points[j]) return mix(points[j-1],points[j+1],span(t,points[j-2],points[j]))
  return points.at(-1)
}
const pct = x => `${round(x)}%`
const px = x => `${round(x)}px`
const rot = x => `rotate(${round(x)}deg)`
const sc = (x,y=x) => `scale(${round(x)},${round(y)})`
const pos = (x,y=0) => `translate(${pct(x)},${pct(y)})`
const move = (x,y=0) => `translate(${px(x)},${px(y)})`
const skew = x => `skewX(${round(x)}deg)`
const tilt = (x,y,z=0,d=1100) => `perspective(${d}px) translateZ(${px(z)}) rotateX(${round(x)}deg) rotateY(${round(y)}deg)`
const tr = (transform,opacity=1,transformOrigin='50% 50%') => ({transform,opacity:round(clamp(opacity)),transformOrigin})
const mask = (clipPath, transform='none', opacity=1) => ({...tr(transform,opacity),clipPath})
const box = (t,r,b,l) => `inset(${pct(t)} ${pct(r)} ${pct(b)} ${pct(l)})`
const poly = (...pts) => `polygon(${pts.map(([x,y])=>`${pct(x)} ${pct(y)}`).join(',')})`
const disk = (r,x=50,y=50) => `circle(${pct(r)} at ${pct(x)} ${pct(y)})`
const alpha = opacity => ({opacity:round(clamp(opacity))})
const one = (id,ms,phase,fn) => bank.set(id,{id,ms,kind:'one',phase,count:1,fn})
const group = (id,ms,phase,count,fn) => bank.set(id,{id,ms,kind:'group',phase,count,fn})
const pair = (id,ms,fn) => bank.set(id,{id,ms,kind:'pair',phase:'cut',count:2,fn})
const fx = (id,ms,phase,count,fn) => bank.set(id,{id,ms,kind:'fx',phase,count,fn})

one('anvil',460,'enter',p=>{
  const a=key(p,0,2.65,.11,1.93,.23,.88,.34,1.055,.55,.991,.72,1)
  const y=key(p,0,-48,.18,-20,.23,5,.34,-2,.48,0)
  return tr(`${pos(0,y)} ${rot(-6*(1-span(p,0,.23)))} ${sc(a,a-.13*hump(span(p,.19,.31)))}`,span(p,0,.09),'50% 82%')
})
one('piston',380,'accent',p=>{
  const d=key(p,0,0,.24,-.07,.32,.22,.39,.22,.6,-.028,.82,.008,1,0)
  return tr(`${pos(-d*12,d*5)} ${sc(1+d,1+d*.82)}`)
})
one('aftershock',340,'accent',p=>{
  const z=(1-p)**2
  return tr(`${move(15*z*wave(p,4.5),6*z*wave(p,7))} ${rot(1.9*z*wave(p,3.5))} ${sc(1+.065*z*sin(Math.PI*snap(p)))}`)
})
one('skid',510,'enter',p=>{
  const x=key(p,0,-148,.14,-56,.24,6,.31,6,.47,-1.4,.72,0)
  return tr(`${pos(x)} ${skew(key(p,0,-24,.18,-24,.27,11,.45,-3,.7,0))} ${sc(1+.42*(1-span(p,.08,.26)),1)}`,span(p,0,.08))
})
one('rubber-drop',720,'enter',p=>{
  const y=key(p,0,-122,.13,-98,.32,0,.38,0,.53,-17,.69,0,.81,-3,.94,0)
  const k=key(p,0,0,.28,-.12,.36,.21,.49,-.055,.66,0,.71,.05,.87,0)
  return tr(`${pos(0,y)} ${sc(1+k,1-k)}`,span(p,0,.13),'50% 100%')
})
one('stamp',410,'enter',p=>{
  const t=span(p,0,.26), a=key(p,0,1.85,.26,.91,.39,1.035,.61,1)
  return tr(`${rot(key(p,0,18,.26,-5,.5,1,.78,0))} ${sc(a)}`,t>.45?1:0,'34% 65%')
})
one('vacuum',310,'exit',p=>{
  const k=span(p,.32,1)**2
  return tr(`${pos(k*14,-k*8)} ${rot(-18*k)} ${sc((1+.065*hump(span(p,0,.45)))*(1-k),1-snap(k))}`,1-span(p,.77,1),'64% 42%')
})
one('catapult',290,'exit',p=>tr(`${pos(key(p,0,0,.28,-6,.42,-6,.68,27,1,142),-12*p*p)} ${skew(17*p*p)} ${rot(-4*p)}`,1-span(p,.68,1)))

pair('smash',160,p=>[alpha(p<.5?1:0),alpha(p>=.5?1:0)])
pair('whip',280,p=>{
  const x=ease(p)*100
  return [tr(pos(-x)),tr(pos(100-x))]
})
pair('trapdoor',340,p=>[tr(`${pos(0,-100*p**3)} ${sc(1-.09*p)}`,1-span(p,.53,1)),tr(pos(0,100*(1-ease(p))))])
pair('match-zoom',360,p=>{
  const a=span(p,0,.45), b=span(p,.45,1)
  return [tr(sc(1+.84*a**3),p<.45?1:0),tr(sc(1+.36*(1-snap(b))),p>=.45?1:0)]
})
pair('shutter',300,p=>{
  const a=50*ease(span(p,0,.46)), b=50*(1-snap(span(p,.52,1)))
  return [mask(box(a,0,a,0)),mask(box(b,0,b,0))]
})
pair('jump-print',420,p=>{
  const j=floor(p*8), a=[1,1.07,1.07,1.27,1.27,1.27,1.27,1.27,1.27][j]
  return [tr(sc(a),j<4?1:0),tr(sc(j<6?1.24:j<7?1.085:1),j>=4?1:0)]
})
pair('slash',420,p=>{
  const x=134*ease(p)-34
  return [alpha(p===1?0:1),mask(poly([-34,0],[x,0],[x+34,100],[-34,100]))]
})
pair('crossfade',620,p=>[alpha(p===1?0:1),alpha(glide(p))])
pair('iris',680,p=>[alpha(p===1?0:1),mask(disk(102*ease(p)),sc(1.12-.12*snap(p)))])
pair('buffer-tear',330,p=>{
  const q=step(p,10), x=124*q-12, a=[[x,0],[x,22],[x+12,22],[x+12,31],[x-7,31],[x-7,76],[x+6,76],[x+6,100]]
  return [alpha(p===1?0:1),mask(poly([0,0],...a,[0,100]))]
})
pair('door-swing',660,p=>{
  const k=ease(p)
  return [tr(tilt(0,86*k),1-span(k,.55,1),'100% 50%'),tr(tilt(0,-86*(1-k)),span(k,0,.45),'0% 50%')]
})
pair('flip-card',540,p=>{
  const k=glide(p)
  return [tr(tilt(0,-90*min(1,k*2),-110*hump(k)),p<.5?1:0),tr(tilt(0,90*min(1,2-2*k),-110*hump(k)),p>=.5?1:0)]
})
pair('stack-pop',580,p=>{
  const k=ease(p)
  return [tr(`${pos(0,6*k)} ${sc(1-.18*k)}`,1-k),tr(`${pos(0,108*(1-k))} ${rot(4*(1-k))}`,1,'0% 100%')]
})
pair('page-peel',850,p=>{
  const x=200*glide(p)
  return [tr(`${pos(0,-3*p)} ${sc(1+.065*p)}`,p===1?0:1),mask(poly([-100,0],[x,0],[x-100,100],[-100,100]))]
})

one('film-gate',810,'enter',p=>{
  const a=50*(1-ease(span(p,0,.82)))
  return mask(box(a,0,a,0),sc(1+.18*(1-snap(p))))
})
one('corner-bloom',760,'enter',p=>mask(disk(144*glide(p),0,100)))
one('diamond',640,'enter',p=>{
  const d=102*ease(p)
  return mask(poly([50,50-d],[50+d,50],[50,50+d],[50-d,50]))
})
one('paper-rip',720,'enter',p=>{
  const x=126*snap(p)-13
  return mask(poly([-16,0],...Array.from({length:19},(_,i)=>[x+24*(noise(i)-.5),100*i/18]),[-16,100]))
})
one('tide',980,'enter',p=>{
  const y=112-124*glide(p)
  return mask(poly([0,116],...Array.from({length:33},(_,i)=>[i*100/32,y+9*wave(i/32+p,1.35)+2*wave(i/32-p,3)]),[100,116]))
})
one('crt-off',390,'exit',p=>{
  const x=50*ease(span(p,.62,.92)), y=49.5*ease(span(p,0,.54))
  return mask(box(y,x,y,x),sc(1,1+.05*hump(p)),1-span(p,.8,1))
})
one('wipe-label',460,'enter',p=>mask(box(0,100*(1-snap(p)),0,0),pos(-12*(1-snap(p)))))
one('blade-out',420,'exit',p=>{
  const x=130*ease(p)-30
  return mask(poly([x,0],[130,0],[130,100],[x+30,100]))
})

one('museum',1150,'enter',p=>tr(`${move(0,22*(1-snap(p)))} ${sc(.965+.035*snap(p))}`,glide(span(p,0,.74))))
one('linen',860,'exit',p=>tr(`${move(0,-12*p*p)} ${sc(1-.02*glide(p))}`,1-glide(p)))
one('rack-focus',820,'enter',p=>({...tr(sc(1+.06*(1-snap(p))),glide(span(p,0,.63))),filter:`blur(${px(9*(1-snap(p)))})`}))
one('slow-push',4200,'accent',p=>tr(sc(1+.088*hump(p)**2),1,'38% 46%'))
one('breath',3800,'loop',p=>tr(sc(1+.028*hump(p)**2)))
one('swell',5400,'loop',p=>tr(`${move(5*wave(p),-11*hump(p)**2)} ${rot(1.35*wave(p))}`))
one('pendulum',2500,'loop',p=>tr(rot(6.5*wave(p)),1,'50% 0%'))
one('projector',1200,'loop',p=>{
  const i=floor(p*12)%12
  return tr(`${move(noise(i)-.5,1.4*(noise(i,9)-.5))} ${rot(.11*(noise(i,5)-.5))} ${sc(1.014)}`,.94+.06*noise(i,3))
})

one('press',220,'accent',p=>tr(`${move(0,2*hump(p))} ${sc(key(p,0,1,.26,.94,.62,1.015,1,1))}`))
one('deny',350,'accent',p=>tr(move(8*wave(p,3)*(1-p)**1.4)))
one('toggle',290,'enter',p=>tr(`${pos(key(p,0,-100,.54,5,.77,-1,1,0))} ${sc(1+.2*hump(p),1-.08*hump(p))}`,span(p,0,.15)))
one('underline',270,'enter',p=>tr(sc(snap(p),1),1,'0% 50%'))
one('toast',380,'enter',p=>tr(move(0,key(p,0,34,.22,9,.52,-3,.85,0)),span(p,0,.36)))
one('fold-away',260,'exit',p=>tr(`${move(0,-12*p*p)} ${sc(1-.07*p,1-.28*glide(p))}`,1-glide(p),'50% 0%'))
one('focus-ring',540,'accent',p=>tr(sc(1+.09*snap(p)),hump(p)**2))
one('spinner',940,'loop',p=>tr(rot(360*p)))
one('meter',1500,'loop',p=>tr(`${pos(420*ease(p)-160)} ${sc(.55+1.3*hump(p),1)}`,min(1,8*p,8*(1-p))))

one('hangar',1000,'enter',p=>{
  const d=1-snap(p)
  return tr(`${pos(0,24*d)} ${tilt(58*d,-14*d,-380*d)} ${rot(-5*d)}`,span(p,0,.38),'50% 100%')
})
one('book-open',780,'enter',p=>tr(tilt(0,key(p,0,-88,.21,-52,.56,4,.82,-.7,1,0)),span(p,0,.2),'0% 50%'))
one('coin',930,'enter',p=>{
  const d=1-snap(p)
  return {...tr(`${tilt(21*d,540*d,-440*d)} ${rot(-20*d)}`,span(p,0,.22)),backfaceVisibility:'hidden'}
})
one('fly-through',590,'exit',p=>tr(`${tilt(-11*p*p,18*p*p,840*p**3)} ${pos(12*p,5*p)}`,1-span(p,.59,1)))
one('turntable',4600,'loop',p=>tr(tilt(6*hump(p)**2,19*wave(p),-42*hump(p)**2)))
one('lens-kick',520,'accent',p=>{
  const k=key(p,0,0,.17,1,.23,1,.48,-.15,.72,.04,1,0)
  return tr(tilt(-7*k,13*k,100*k))
})
group('deck',940,'enter',5,(p,i,n)=>{
  const d=1-snap(stagger(p,i,n,.48))
  return tr(`${pos(38*d,74*d)} ${tilt(-27*d,32*d,-240*d)} ${rot(13*d)}`,1-d)
})
group('cascade-x',850,'enter',7,(p,i,n)=>{
  const t=stagger(p,i,n,.55)
  return tr(tilt(91*(1-snap(t)),0),span(t,0,.35),'50% 0%')
})
group('parallax',6000,'loop',3,(p,i,n)=>{
  const r=(i+1)/n
  return tr(`${pos(3*r*wave(p),-2*r*hump(p)**2)} ${sc(1.01+.07*r)}`)
})
group('orbit-cards',7600,'loop',6,(p,i,n)=>{
  const a=tau*(i/n+p), z=cos(a)
  return {...tr(`${pos(135*sin(a),-24*z)} ${tilt(-6,-35*sin(a),z*155)} ${sc(.8+z*.2)}`,.67+.33*z),zIndex:Math.round(100+z*90)}
})

group('line-lift',870,'enter',3,(p,i,n)=>{
  const d=1-snap(stagger(p,i,n,.38))
  return mask(box(0,0,100*d,0),`${pos(0,102*d)} ${skew(-5*d)}`)
})
group('zip-type',540,'enter',8,(p,i,n)=>{
  const t=stagger(p,i,n,.65), d=1-snap(t)
  return tr(`${pos(52*d,0)} ${sc(1-.9*d,1)}`,span(t,0,.19),'100% 50%')
})
group('ink-type',820,'enter',9,(p,i,n)=>{
  const t=stagger(p,i,n,.8), k=step(t,5)
  return tr(`${pos(0,5*(1-k))} ${rot((noise(i)-.5)*9*(1-k))}`,k===0?0:k<.4?.46:1)
})
group('squeeze-type',780,'enter',8,(p,i,n)=>{
  const c=i-(n-1)/2, d=1-snap(stagger(p,2*abs(c),n,.32))
  return tr(`${pos(28*c*d)} ${sc(1+.7*d,1-.6*d)}`,1-d)
})
group('beat-type',820,'accent',7,(p,i,n)=>{
  const k=hump(stagger(p,i,n,.63))**2
  return tr(`${pos(0,-22*k)} ${rot((i%2?1:-1)*5*k)} ${sc(1+.09*k,1+.14*k)}`)
})
group('ransom',690,'enter',6,(p,i,n)=>{
  const t=stagger(p,i,n,.57), k=step(t,6)
  return tr(`${pos((noise(i)-.5)*56*(1-k), (i%2?1:-1)*46*(1-k))} ${rot((noise(i,4)-.5)*42*(1-k))} ${sc(1+.44*(1-k))}`,t>.12?1:0)
})
group('split-lines',640,'enter',4,(p,i,n)=>{
  const d=1-snap(stagger(p,i,n,.35)), sign=i%2?1:-1
  return tr(`${pos(sign*112*d)} ${skew(-9*sign*d)}`,1-d)
})
group('type-evaporate',520,'exit',8,(p,i,n)=>{
  const k=stagger(p,n-1-i,n,.52)**2
  return tr(`${pos(0,-70*k)} ${rot(k*24)} ${sc(1-.35*k)}`,1-k)
})
group('blinds',840,'enter',8,(p,i,n)=>{
  const d=1-ease(stagger(p,i,n,.46))
  return mask(box(i%2?100*d:0,0,i%2?0:100*d,0))
})
group('bento',860,'enter',9,(p,i,n,{columns})=>{
  const w=columns||ceil(sqrt(n)), r=(i%w)+floor(i/w), last=(w-1)+floor((n-1)/w)
  const t=stagger(p,r,last+1,.55), d=1-snap(t)
  return tr(`${move(0,28*d)} ${sc(.85+.15*snap(t))}`,glide(span(t,0,.66)))
})
group('scatter',990,'enter',8,(p,i,n,{seed})=>{
  const a=tau*noise(i,seed), d=1-snap(stagger(p,noise(i,seed+7),2,.38))
  return tr(`${pos(145*cos(a)*d,145*sin(a)*d)} ${rot(d*37*sin(a))}`,1-d)
})
group('shuffle-out',510,'exit',5,(p,i,n)=>{
  const d=stagger(p,i,n,.43)**2
  return tr(`${pos(92*d,-25*d)} ${rot(d*19)}`,1-d,'0% 100%')
})
group('equalizer',1160,'loop',7,(p,i)=>tr(sc(1,.21+.79*wave(p+noise(i),1+i%3)**2),1,'50% 100%'))
group('ticker',720,'enter',5,(p,i,n)=>{
  const t=stagger(p,i,n,.6), d=key(t,0,1,.5,-.08,.8,.02,1,0)
  return tr(`${pos(0,-100*d)} ${tilt(64*d,0)}`,span(t,0,.36))
})
group('scan-dot',1350,'loop',3,(p,i,n)=>{
  const k=max(0,wave(p-i/n))**2
  return tr(`${move(0,-5*k)} ${sc(.76+.24*k)}`,.42+.58*k)
})
one('draw-path',1040,'enter',p=>({strokeDasharray:'1 1',strokeDashoffset:round(1-snap(p))}))
one('march-path',1800,'loop',p=>({strokeDasharray:'.065 .035',strokeDashoffset:round(-.2*p)}))
one('plot-bar',640,'enter',p=>tr(sc(1,snap(p)),1,'50% 100%'))
one('hover-lift',230,'enter',p=>tr(`${move(0,-5*snap(p))} ${sc(1+.025*snap(p))}`))
one('hover-lens',420,'enter',p=>tr(sc(1+.09*glide(p)),1,'55% 38%'))
one('scroll-push',1400,'enter',p=>tr(`${pos(0,5-10*p)} ${sc(1.12+.12*glide(p))}`))
group('exploded',1560,'enter',4,(p,i,n)=>{
  const k=glide(p), u=n===1?0:i/(n-1)-.5
  return tr(`${tilt(22*k,-29*k,160*k*u)} ${pos(36*k*u,93*k*u)}`)
})
group('fan',620,'enter',5,(p,i,n)=>{
  const u=n===1?0:i/(n-1)-.5, k=snap(p)
  return tr(`${pos(53*u*k)} ${rot(44*u*k)}`,1,'50% 120%')
})

const part = (w,h,color,transform,opacity,radius='0px',extra={}) => ({
  position:'absolute',left:'50%',top:'50%',pointerEvents:'none',boxSizing:'border-box',
  width:px(w),height:px(h),background:color,borderRadius:radius,
  ...tr(`translate(-50%,-50%) ${transform}`,opacity),...extra
})
const hoop = (size,width,color,transform,opacity) => part(size,size,'transparent',transform,opacity,'50%',{border:`${px(width)} solid ${color}`})
const ink = (i,o) => i%3===1 ? o.alt : o.color
fx('shock-ring',570,'accent',3,(p,i,n,o)=>{
  const t=stagger(p,i,n,.24)
  return hoop(o.size,i?1:3,ink(i,o),sc(.045+.95*snap(t)),span(t,0,.05)*(1-t)**2)
})
fx('speed-lines',430,'accent',24,(p,i,n,o)=>{
  const t=span(p,.15*noise(i,o.seed),.8+.2*noise(i,5)), r=noise(i,o.seed+5)
  return part(o.size*(.14+.22*r),i%4?1.7:3.4,ink(i,o),`${rot(i*360/n+5*r)} ${move(o.size*(.14+.42*snap(t)))} ${sc(.2+.8*hump(t),1)}`,min(1,t*10)*(1-t*t),'0',{clipPath:'polygon(0 50%,100% 0,87% 100%)'})
})
fx('chips',860,'accent',18,(p,i,n,o)=>{
  const r=noise(i,o.seed), t=span(p,.11*r,.75+.25*r), a=i*tau/n, v=(.24+.32*r)*o.size
  const x=v*cos(a)*(1-(1-t)**2), y=v*sin(a)*t+o.size*(.48*t*t-.26*t)
  return part(4+6*r,3+10*r,ink(i,o),`${move(x,y)} ${rot(540*t+360*r)} ${sc(1,cos(t*tau*(1+r)))}`,min(1,t*12,(1-t)*4))
})
fx('spark-cross',680,'accent',9,(p,i,n,o)=>{
  const r=noise(i,o.seed), a=i*tau/n, t=stagger(p,r,2,.38), s=o.size*(.19+.24*r)
  return part(14+16*r,14+16*r,ink(i,o),`${move(s*cos(a),s*sin(a))} ${rot(58*t)} ${sc(hump(t)**2)}`,hump(t),'0',{clipPath:'polygon(50% 0,59% 39%,100% 50%,59% 60%,50% 100%,41% 60%,0 50%,41% 39%)'})
})
fx('light-pass',820,'accent',2,(p,i,n,o)=>{
  const t=stagger(p,i,n,.12)
  return part(o.size*(i?.03:.31),o.size*1.5,`linear-gradient(90deg,transparent,${ink(i,o)},transparent)`,`${move((glide(t)-.5)*o.size*1.8)} ${skew(-23)}`,hump(t)*(i?.65:.36))
})
fx('registration',720,'accent',4,(p,i,n,o)=>{
  const s=o.size*(.53-.17*snap(p)+.04*span(p,.68,1)), d=o.size*.085
  return part(d,d,'transparent',`${rot(i*90)} ${move(-s,-s)}`,min(1,p*9,(1-p)*5),'0',{borderTop:`2px solid ${o.color}`,borderLeft:`2px solid ${o.color}`})
})
fx('ink-spray',670,'accent',25,(p,i,n,o)=>{
  const a=tau*noise(i,o.seed), r=noise(i,o.seed+3), t=stagger(p,r,2,.23), d=o.size*(.13+.34*r)*snap(t), w=o.size*(.015+.056*(1-r))
  return part(w,w*.72,ink(i,o),`${move(d*cos(a),d*sin(a))} ${rot(a*360/tau)} ${sc(.1+.9*snap(t))}`,min(1,12*t,4*(1-t)),'65% 35% 44% 56%')
})
fx('cel-bolt',510,'accent',3,(p,i,n,o)=>{
  const k=step(stagger(p,i,n,.28),6), s=o.size
  return part(.24*s,.68*s,ink(i,o),`${move((i-1)*.25*s,-.12*s*(1-k))} ${rot((i-1)*22)} ${sc(.64+.36*k)}`,k>0&&k<1?.88:0,'0',{clipPath:'polygon(54% 0,100% 0,55% 40%,91% 38%,11% 100%,36% 55%,0 59%)'})
})
fx('film-burn',690,'accent',2,(p,i,n,o)=>{
  const t=stagger(p,i,n,.15), s=o.size
  if(o.quality==='lite') return part(s*.7,s*1.3,ink(i,o),move((i?1:-1)*s*(.85-.44*hump(t)),(.5-t)*s),.18*hump(t)**2,'50%')
  return part(s*1.6,s*1.6,`radial-gradient(ellipse,${ink(i,o)} 0%,transparent 68%)`,`${move((i?1:-1)*s*(.83-.62*hump(t)),(.5-t)*s)} ${sc(.4+.6*hump(t),1)}`,.76*hump(t)**2)
})
fx('sprocket',460,'accent',7,(p,i,n,o)=>{
  const t=step(p,9), s=o.size
  return part(.09*s,.058*s,ink(i,o),move(-.4*s,s*((i-3)/5-t*.36+.18)),hump(t),'12%')
})
fx('warp-field',810,'accent',30,(p,i,n,o)=>{
  const a=360*noise(i,o.seed), t=stagger(p,noise(i,3),2,.48)
  return part(.23*o.size,1.5,ink(i,o),`${rot(a)} ${move(o.size*(.03+.67*t**3))} ${sc(.02+t**3,1)}`,hump(t))
})
fx('wire-cube',7200,'loop',12,(p,i,n,o)=>{
  const vertex = j => {
    const x=j&1?1:-1, y=j&2?1:-1, z=j&4?1:-1, a=p*tau, b=.52+.21*wave(p)
    const u=x*cos(a)+z*sin(a), v=z*cos(a)-x*sin(a), depth=v*cos(b)+y*sin(b)
    const k=o.size*.21/(1-.16*depth)
    return [k*u,k*(y*cos(b)-v*sin(b)),depth]
  }
  const axis=floor(i/4), j=(i%4), mask=(1<<axis)-1, start=(j&mask)|((j&~mask)<<1)
  const [x,y,z]=vertex(start), [X,Y,Z]=vertex(start|(1<<axis))
  return part(o.size,1.6,axis===1?o.alt:o.color,`${move((x+X)/2,(y+Y)/2)} ${rot(Math.atan2(Y-y,X-x)*360/tau)} ${sc(Math.hypot(X-x,Y-y)/o.size,1)}`,.61+(z+Z)*.12)
})
fx('double-helix',5200,'loop',32,(p,i,n,o)=>{
  const u=floor(i/2)/(n/2-1), a=(u*1.42+p+i%2*.5)*tau, z=cos(a)
  return part(7,7,i%2?o.alt:o.color,`${move(o.size*(u-.5),o.size*.15*sin(a))} ${sc(1+.52*z)}`,.64+.36*z,'50%',{zIndex:Math.round(10+z*9)})
})
fx('globe',9400,'loop',60,(p,i,n,o)=>{
  const y=1-(i+.5)*2/n, a=i*2.399963+p*tau, r=sqrt(1-y*y), z=r*cos(a), k=o.size*.416/(1-.18*z)
  return part(5,5,i%7?o.color:o.alt,`${rot(-21)} ${move(k*r*sin(a),k*y)} ${sc(.92+.52*z)}`,.55+.43*z,'50%')
})
fx('gyroscope',5100,'loop',5,(p,i,n,o)=>hoop(o.size*(.84-.1*i),1.6,ink(i,o),`${rot(i*36+360*p)} ${tilt(52+14*wave(p+i/n),18*wave(p,2),0,max(900,o.size*2))}`,.84))
fx('paper-orbit',4600,'loop',10,(p,i,n,o)=>{
  const a=(p+i/n)*tau, z=cos(a)
  return part(.085*o.size,.123*o.size,ink(i,o),`${rot(-18)} ${move(.39*o.size*sin(a),-.12*o.size*z)} ${tilt(16*wave(p+i/n),360*(p+i/n))} ${sc(.84+.3*z)}`,.7+.3*z,'8%',{zIndex:Math.round(10+z*9)})
})
fx('dust',8600,'loop',22,(p,i,n,o)=>{
  const r=noise(i,o.seed), t=(p+r)%1, w=2+4*noise(i,3)
  return part(w,w,ink(i,o),`${move(o.size*(noise(i,7)-.5+.056*wave(t+r)),o.size*(.5-t))} ${sc(.4+.6*hump(t))}`,.6*hump(t)**2,'50%')
})
fx('sonar',2400,'loop',4,(p,i,n,o)=>{
  const t=(p+i/n)%1
  return hoop(.94*o.size,2.25,ink(i,o),sc(.02+.98*t),.82*min(1,7*t)*(1-t))
})
fx('contours',5800,'loop',9,(p,i,n,o)=>{
  const r=i/n
  return part(o.size*(.88-.59*r),o.size*(.67-.44*r),'transparent',`${rot(360*p+31*i)} ${sc(1+.08*wave(p+r),1-.14*wave(p+r))}`,.54+.35*r,'58% 42% 61% 39% / 38% 60% 40% 62%',{border:`1.5px solid ${ink(i,o)}`})
})
fx('halftone',1220,'accent',36,(p,i,n,o)=>{
  const w=ceil(sqrt(n)), x=i%w-(w-1)/2, y=floor(i/w)-(w-1)/2, r=Math.hypot(x,y), t=stagger(p,r,w,.52), u=o.size/w
  return part(u*.88,u*.88,o.color,`${move(x*u,y*u)} ${sc(hump(t)**2)}`,hump(t),'50%')
})

one('quill',740,'enter',(p,o={})=>{
  const lite=o.quality==='lite'
  if(o.themeId==='shojo'){
    if(lite) return tr(`${move(-10*(1-glide(p)),7*(1-glide(p)))} ${rot(-2.8*(1-ease(p)))}`,glide(span(p,0,.62)),'12% 85%')
    const t=glide(span(p,0,.86)), e=snap(span(p,.06,1)), edge=132*t
    const c=poly([0,0],[min(100,edge),0],[min(100,max(0,edge-24)),100],[0,100])
    return {...mask(c,`${move(-14*(1-e),9*(1-e))} ${rot(-3.5*(1-t)+1.2*hump(span(p,.45,.92)))} ${sc(.96+.04*e)}`,glide(span(p,0,.55))),transformOrigin:'12% 85%'}
  }
  if(o.themeId==='dream'){
    const t=glide(p), d=1-t
    if(lite) return tr(`${move(5*wave(p,.5)*d,16*d)} ${sc(.98+.02*t,1)}`,glide(span(p,0,.78)),'20% 100%')
    const w=wave(span(p,0,.9),.75)*d
    return {...mask(box(0,0,100*d,0),`${move(8*w,20*d)} ${rot(1.8*w)} ${sc(.97+.03*t,1.06-.06*t)}`,glide(span(p,0,.72))),transformOrigin:'20% 100%'}
  }
  if(o.themeId==='ocean'){
    const t=ease(p), d=1-t
    if(lite) return tr(`${move(-10*d,18*d)} ${sc(1,.94+.06*t)}`,glide(span(p,0,.68)),'50% 100%')
    const s=hump(span(p,.15,.95))
    return {...mask(box(100*d,0,0,0),`${move(-16*d,22*d)} ${skew(5*d-2*s*d)} ${sc(1+.04*d,.92+.08*t)}`,glide(span(p,0,.64))),transformOrigin:'50% 100%'}
  }
  if(lite){const e=ease(p);return tr(`${move(-5*(1-e),10*(1-e))} ${rot(-1.4*(1-glide(p)))} ${sc(.98+.02*e)}`,glide(span(p,0,.58)),'0% 100%')}
  const t=glide(span(p,0,.82)), e=snap(p)
  return {...mask(box(0,100*(1-t),0,0),`${move(-6*(1-e),14*(1-e))} ${rot(-3.2*(1-t))}`,span(p,0,.24)),transformOrigin:'0% 100%'}
})
one('margin-note',670,'enter',p=>mask(box(0,96*(1-snap(span(p,.24,1)))+4*(1-glide(p)),100*(1-snap(span(p,0,.52))),0)))
one('bookmark',410,'exit',p=>tr(pos(0,key(p,0,0,.22,14,.38,12,1,-130)),1-ease(p)))
one('proof-line',940,'accent',p=>tr(`${pos(100*ease(span(p,.6,1)))} ${sc(snap(span(p,0,.45))-ease(span(p,.6,1)),1)}`,1,'0% 50%'))
group('column-set',820,'enter',4,(p,i,n)=>{const d=1-snap(stagger(p,i,n,.38));return tr(move(0,d*(24+18*(i%3))),1-d)})
group('footnotes',980,'enter',4,(p,i,n)=>{const d=1-glide(stagger(p,i,n,.58));return mask(box(100*d,24*d,0,0),move(0,7*d))})
const wipe=(id,ms,shape)=>pair(id,ms,p=>[alpha(p===1?0:1),mask(shape(p),'none',p===0?0:1)])
const teeth=(x,w,h)=>poly([w,0],...Array.from({length:h},(_,i)=>{const edge=x(i);return [[edge,100*i/h],[edge,100*(i+1)/h]]}).flat(),[w,100])
wipe('stair-cut',410,p=>teeth(i=>100*(1-glide(stagger(p,4-i,5,.42))),100,5))
wipe('hourglass',460,p=>{const a=50*(1-snap(p)),b=50*(1-ease(p));return poly([a,0],[100-a,0],[100-b,50],[100-a,100],[a,100],[b,50])})
wipe('clock-cut',720,p=>{const a=tau*glide(p);return poly([50,50],[50,-30],...Array.from({length:8},(_,i)=>{const t=min(a,tau*(i+1)/8);return [50+80*sin(t),50-80*cos(t)]}))})
wipe('rail-cut',320,p=>{const a=114-68*snap(span(p,0,.39))-66*glide(span(p,.49,1)),b=a+22*snap(span(p,0,.39))+106*glide(span(p,.49,1));return poly([a+20,0],[b+20,0],[b,100],[a,100])})
wipe('comb-cut',360,p=>teeth(i=>100*(1-ease(stagger(p,i%2,2,.23))),100,12))
pair('corner-fold',640,p=>{const a=200*glide(p);return [tr(sc(1+.03*hump(p)),p===1?0:1),mask(poly([100-a,0],[100,0],[100,a]))]})
one('smear-run',400,'enter',p=>{const t=step(p,18);return tr(`${pos(key(t,0,-210,.23,-60,.33,6,.46,6,.68,0))} ${sc(key(t,0,3,.18,2.4,.33,.76,.46,.76,.6,1.08,.82,1),1+.18*hump(t))}`,span(t,0,.18))})
one('wind-up',520,'accent',p=>tr(`${rot(key(p,0,0,.32,-21,.45,14,.53,14,.74,-4,1,0))} ${sc(1+.16*hump(span(p,.32,.8)))}`,1,'15% 95%'))
one('cel-hop',620,'enter',p=>{const t=step(p,12);return tr(`${pos(-80*(1-snap(t)),-96*abs(sin(t*Math.PI*1.8))*(1-t))} ${sc(1,1-.27*hump(span(t,.46,.7)))}`,span(t,0,.22),'50% 100%')})
one('manga-panel',510,'enter',p=>{const t=glide(p),w=110*snap(span(p,0,.52));return mask(poly([0,59*(1-t)],[w,29*(1-t)],[w,100-58*(1-t)],[0,100-28*(1-t)]))})
group('comic-punch',540,'enter',7,(p,i,n)=>{const r=2*i/max(n-1,1)-1,t=stagger(p,1-abs(r),2,.32);return tr(`${rot(r*18*(1-snap(t)))} ${sc(key(t,0,3,.26,.8,.38,.8,.56,1.09,1,1))}`,span(t,0,.2))})
one('vanish-poof',390,'exit',p=>tr(`${move(0,-40*p*p)} ${rot(-110*p*p)} ${sc(key(p,0,1,.24,1.23,.72,.09,1,0))}`,1-glide(span(p,.46,1))))
one('hinge-top',690,'enter',p=>tr(tilt(key(p,0,-92,.41,13,.66,-4,1,0),0),snap(p),'50% 0%'))
one('iso-land',960,'enter',p=>{const d=1-glide(p);return tr(`${move(0,-52*(1-p)**2)} ${tilt(58*d,-24*d)} ${rot(39*d)}`,snap(p))})
one('screw-in',790,'enter',p=>tr(`${tilt(0,0,-730*(1-snap(p)))} ${rot(key(p,0,-260,.56,-8,.78,-8,1,0))}`,snap(p)))
one('pendant',3200,'loop',p=>tr(`${rot(6*wave(p))} ${tilt(0,24*wave(p,2))}`,1,'50% 0%'))
group('concertina',840,'enter',6,(p,i,n)=>{const d=1-glide(stagger(p,i,n));return tr(tilt(0,(i%2?1:-1)*89*d),1-d,i%2?'100% 50%':'0% 50%')})
group('slot-eject',580,'exit',5,(p,i,n)=>{const t=stagger(p,n-1-i,n,.45);return tr(`${move(0,-95*t*t)} ${tilt(96*t,0,245*t)}`,1-glide(t),'50% 0%')})
one('boot-bar',880,'enter',(p,o={})=>{
  const lite=o.quality==='lite'
  if(o.themeId==='sci-fi'){
    if(lite) return tr(sc(.12+.88*ease(p),1),glide(span(p,0,.35)),'50% 50%')
    const x=key(p,0,.06,.18,.48,.3,.44,.54,.82,.68,.82,.86,1.03,1,1)
    const y=key(p,0,.25,.28,.25,.52,1.18,.72,.88,1,1)
    const op=key(p,0,.25,.12,1,.31,.68,.38,1,1,1)
    const edge=50*(1-snap(span(p,0,.55)))
    return {...mask(box(0,edge,0,edge),sc(x,y),op),transformOrigin:'50% 50%'}
  }
  if(o.themeId==='mecha'){
    if(lite) return tr(sc(key(p,0,.05,.25,.3,.45,.6,.75,.8,1,1),1),span(p,0,.1),'0% 50%')
    const x=key(p,0,0,.08,.22,.29,.22,.35,.58,.44,.58,.61,.79,.81,.79,.92,1.04,1,1)
    const y=key(p,0,1.4,.29,1.15,.44,.82,.61,1.24,.81,.92,1,1)
    const dy=key(p,0,-6,.35,3,.61,-2,.81,1,1,0)
    const sk=-14*(1-snap(span(p,.78,1)))
    return tr(`${move(0,dy)} ${skew(sk)} ${sc(x,y)}`,span(p,0,.06),'0% 50%')
  }
  if(o.themeId==='terminal'){
    if(lite){const q=p===1?1:step(p,6);return tr(sc(q,1),p===0?.35:1,'0% 50%')}
    const q=p===1?1:step(span(p,0,.92),10)
    const y=key(p,0,.5,.14,1,.5,1,.58,.72,.66,1,1,1)
    const op=p===1?1:p===0?.2:(.78+.22*(floor(p*16)%2))
    const jit=p===1?0:(floor(p*12)%2?1:-1)
    return {...mask(box(0,100*(1-q),0,0),`${move(0,jit)} ${sc(1,y)}`,op),transformOrigin:'0% 50%'}
  }
  if(lite) return tr(`${move(0,4*(1-snap(p)))} ${sc(.15+.85*ease(p),1)}`,glide(span(p,0,.5)),'0% 50%')
  const t=glide(span(p,0,.78)), v=snap(span(p,.18,1))
  return {...mask(box(0,100*(1-t),0,0),`${pos(-6*(1-t),8*(1-v))} ${sc(1,.35+.65*v)}`,span(p,0,.14)),transformOrigin:'0% 50%'}
})
one('range-lock',560,'enter',p=>tr(`${move(key(p,0,-65,.28,21,.44,21,.58,-4,.8,0),key(p,0,28,.32,-17,.58,0))} ${sc(1+.6*(1-snap(p)))}`,snap(p)))
one('scan-window',610,'enter',(p,o={})=>{
  const lite=o.quality==='lite'
  if(o.themeId==='sci-fi'){
    if(lite) return tr(`${move(-14*(1-ease(p)),0)} ${sc(.18+.82*ease(p),.68+.32*snap(p))}`,glide(span(p,0,.32)),'0% 50%')
    const r=key(p,0,100,.14,90,.26,90,.42,38,.54,38,.76,8,1,0)
    const v=key(p,0,34,.22,34,.44,6,.68,0,1,0)
    const x=-18*(1-snap(span(p,0,.62)))
    return {...mask(box(v,r,v,0),`${move(x,0)} ${sc(1.04-.04*snap(p))}`,span(p,0,.08)),transformOrigin:'0% 50%'}
  }
  if(o.themeId==='mecha'){
    if(lite) return tr(`${move(0,6*(1-ease(p)))} ${sc(1,.14+.86*ease(span(p,.14,1)))}`,glide(span(p,0,.22)),'50% 50%')
    const gap=46*(1-ease(span(p,.16,.9)))
    const sy=8*(1-glide(span(p,.16,.82)))
    const dy=key(p,0,10,.2,10,.48,-3,.72,1,1,0)
    const tx=12*(1-snap(span(p,.18,1)))
    const c=poly([0,max(0,gap-sy)],[100,max(0,gap+sy)],[100,min(100,100-gap+sy)],[0,min(100,100-gap-sy)])
    return mask(c,`${move(0,dy)} ${tilt(tx,0)} ${sc(1.06-.06*snap(p))}`,span(p,0,.1))
  }
  if(o.themeId==='terminal'){
    if(lite){const q=p===1?1:step(p,7);return tr(`${move(0,-10*(1-q))} ${sc(1,.1+.9*q)}`,p===0?0:p===1?1:.75+.25*q,'50% 0%')}
    const h=p===1?1:span(p,0,.2), q=p===1?1:step(span(p,.18,.96),9)
    const jit=p===1?0:(floor(p*14)%2?2:-2)*(1-p)
    const op=p===0?0:p===1?1:(.82+.18*(floor(p*18)%2))
    return {...mask(box(0,100*(1-h),88*(1-q),0),`${move(jit,0)} ${sc(1,.94+.06*snap(p))}`,op),transformOrigin:'0% 0%'}
  }
  if(lite) return tr(`${move(0,14*(1-glide(p)))} ${sc(.98+.02*glide(p),.9+.1*glide(p))}`,glide(span(p,0,.48)),'50% 100%')
  const t=glide(p), e=snap(span(p,0,.86))
  return {...mask(box(100*(1-t),0,0,0),`${move(0,18*(1-e))} ${skew(-4*(1-e))}`,span(p,0,.28)),transformOrigin:'50% 100%'}
})
group('packet',1230,'loop',9,(p,i,n)=>{const a=(.5+.5*wave(p-i/n))**5;return tr(move(0,-9*a),.32+.68*a)})
group('bit-build',650,'enter',12,(p,i)=>{const t=step(stagger(p,noise(i,26),2,.58),5);return tr(sc(min(1,t*4),t),min(1,t*3))})
group('radix',680,'enter',6,(p,i,n,o={})=>{
  const lite=o.quality==='lite'
  if(o.themeId==='sci-fi'){
    if(lite){const t=stagger(p,n-i-1,n,.44), d=1-ease(t);return tr(`${move(0,-16*d)} ${sc(1,.2+.8*ease(t))}`,span(t,0,.3),'50% 100%')}
    const t=stagger(p,n-i-1,n,.48), d=1-snap(t)
    const y=-24*d+6*hump(span(t,.45,.92)), s=1+.16*hump(span(t,.52,.9))
    return tr(`${move(0,y)} ${tilt(176*d,0,-180*d,900)} ${sc(s)}`,span(t,.08,.34),'50% 75%')
  }
  if(o.themeId==='mecha'){
    const c=abs(2*i/max(1,n-1)-1), t=stagger(p,1-c,2,.46), sgn=i%2?1:-1
    if(lite) return tr(`${move(0,sgn*14*(1-snap(t)))} ${sc(1.18-.18*snap(t),1)}`,span(t,0,.26))
    const d=key(t,0,1,.56,-.09,.78,.03,1,0)
    return tr(`${move(sgn*10*d,sgn*22*d)} ${tilt(0,sgn*72*d,-90*abs(d),1000)} ${rot(sgn*8*d)} ${sc(1+.22*max(0,d),1-.18*max(0,d))}`,span(t,0,.2))
  }
  if(o.themeId==='terminal'){
    const t=stagger(p,i,n,.54)
    if(lite){const q=t===1?1:step(t,3);return tr(move(0,8*(1-q)),t===0?0:t>=.85?1:.45+.55*q)}
    const q=t===1?1:step(t,5), d=1-q
    const shift=t===1?0:(noise(i,41)-.5)*28*d+18*d
    const op=t===0?0:t>=.82?1:.35+.65*q
    return tr(`${move(0,shift)} ${sc(1,q===0?.05:q<.5?.4:q<.8?1.12:1)}`,op)
  }
  if(lite){const t=stagger(p,i,n,.4), d=1-glide(t);return tr(pos(0,42*d),span(t,0,.42),'50% 100%')}
  const t=stagger(p,i,n,.44), d=1-snap(t)
  return mask(box(0,0,100*d,0),`${pos(0,72*d)} ${skew(-6*d)}`,span(t,0,.28))
})
group('bounce-type',790,'enter',7,(p,i,n)=>{const t=stagger(p,i,n,.48);return tr(pos(0,key(t,0,-132,.32,0,.5,-29,.72,0,.86,-7,1,0)),span(t,0,.27))})
group('reel-type',660,'enter',7,(p,i,n)=>{const d=1-snap(stagger(p,i,n,.6));return mask(box(0,0,100*d,0),`${pos(0,62*d)} ${tilt(-90*d,0)}`)})
group('knit-type',860,'enter',8,(p,i,n)=>{const t=stagger(p,i,n,.49);return tr(`${pos(-25*(1-t),65*(i%2?1:-1)*(1-t)*cos(5*t))} ${skew(12*(1-t))}`,snap(t))})
group('arch-type',940,'enter',8,(p,i,n,o={})=>{
  const r=(2*i-n+1)/max(1,n-1), lite=o.quality==='lite'
  if(o.themeId==='shojo'){
    if(lite){const t=stagger(p,1-abs(r),2,.26), d=1-glide(t);return tr(`${pos(54*r*d,-48*(1-r*r)*d)} ${rot(18*r*d)}`,span(t,0,.4),'50% 80%')}
    const t=stagger(p,1-abs(r),2,.34), d=1-snap(t)
    const tiltR=38*r*d-6*hump(span(t,.5,.95))*r
    return tr(`${pos(88*r*d,-72*(1-r*r)*d)} ${rot(tiltR)} ${sc(.84+.16*snap(t),1.08-.08*snap(t))}`,glide(span(t,0,.38)),'50% 80%')
  }
  if(o.themeId==='dream'){
    if(lite){const t=stagger(p,abs(r),2,.32), d=1-glide(t);return tr(`${pos(30*r*d,-74*(1-r*r)*d)} ${rot(-12*r*d)}`,glide(span(t,0,.55)),'50% 50%')}
    const t=stagger(p,abs(r),2,.42), d=1-glide(t), drift=16*wave(t*.75+r*.2)*d
    return tr(`${pos(44*r*d+drift,-116*(1-r*r)*d)} ${rot(-22*r*d)} ${sc(.76+.24*glide(t))}`,glide(span(t,0,.62)),'50% 50%')
  }
  if(o.themeId==='ocean'){
    if(lite){const t=stagger(p,i,n,.36), d=1-ease(t);return tr(`${pos(20*r*d,58*(1-r*r)*d)} ${rot(-10*r*d)}`,span(t,0,.5),'50% 100%')}
    const t=stagger(p,i,n,.44), d=1-ease(t), bob=-14*hump(span(t,.52,.98))
    return tr(`${pos(34*r*d,86*(1-r*r)*d+bob)} ${rot(-18*r*d)} ${skew(9*d*(i%2?1:-1))}`,span(t,0,.46),'50% 100%')
  }
  if(lite){const d=1-ease(p);return tr(`${pos(46*r*d,-62*(1-r*r)*d)} ${rot(16*r*d)}`,glide(span(p,0,.44)),'50% 50%')}
  const d=1-glide(p)
  return tr(`${pos(72*r*d,-84*(1-r*r)*d)} ${tilt(32*d,0,-140*d)} ${rot(24*r*d)}`,glide(span(p,0,.48)),'50% 50%')
})
group('wave-type',1800,'loop',8,(p,i,n)=>tr(pos(0,-23*(.5+.5*wave(p-i/n))**7)))
group('fold-type',590,'exit',7,(p,i,n)=>{const t=stagger(p,n-i-1,n,.6);return tr(`${tilt(0,90*t)} ${sc(1,1-.36*t)}`,1-t*t)})
one('hover-tab',210,'enter',p=>tr(`${tilt(-8*p,0)} ${rot(-4*glide(p))}`,1,'0% 100%'))
one('hover-magnet',230,'enter',p=>tr(`${move(5*snap(p),-3*snap(p))} ${sc(1+.065*hump(p),1)}`))
one('hover-depth',340,'enter',p=>tr(tilt(-6*glide(p),11*glide(p),42*p)))
one('switch-pop',290,'accent',p=>tr(`${move(0,-6*hump(span(p,.26,.93)))} ${sc(key(p,0,1,.25,.68,.5,1.18,1,1),1)}`))
one('notify-bell',640,'accent',p=>tr(rot(28*wave(p,3)*(1-p)**1.7),1,'50% 7%'))
one('scroll-horizon',1200,'enter',p=>tr(`${tilt(64*(1-p),0)} ${sc(.8+.2*p)}`,1,'50% 100%'))
const bloom=t=>min(1,7*t)*(1-glide(span(t,.57,1)))
fx('petal-fall',7500,'loop',16,(p,i,n,o)=>{const t=(p+noise(i))%1,s=o.size;return part(.035*s,.059*s,ink(i,o),`${move(s*(noise(i,4)-.5+.08*wave(t+i/n)),s*(t-.5))} ${rot(220*t+47*i)} ${sc(.15+.85*abs(wave(t,2)),1)}`,bloom(t),'100% 0 85% 20%')})
fx('reed',4100,'loop',15,(p,i,n,o)=>{const h=o.size*(.15+noise(i)*.43);return part(.021*o.size,h,ink(i,o),`${move((i/(n-1)-.5)*o.size,.45*o.size-h/2)} ${rot(10+14*wave(p-i/n))}`,.68,'100% 0 80% 0',{transformOrigin:'50% 100%'})})
fx('seed-bloom',1080,'accent',16,(p,i,n,o)=>{const t=stagger(p,i%2,2,.18),s=o.size;return part(.13*s,.31*s,ink(i,o),`${rot(360*i/n+35*t)} ${move(0,-.25*s*snap(t))} ${sc(hump(t))}`,.83*bloom(t),'90% 10%')})
fx('fireflies',6300,'loop',18,(p,i,n,o)=>{const x=noise(i),y=noise(i,8),a=.5+.5*wave(p+y,1+i%3);return part(5,5,ink(i,o),`${move((x-.5+.06*wave(p+y))*o.size,(y-.5+.07*wave(p+x,2))*o.size)} ${sc(.46+a)}`,a*a,'50%')})
fx('deep-bubbles',4800,'loop',12,(p,i,n,o)=>{const t=(p+noise(i))%1;return hoop(o.size*(.02+.08*noise(i,3)),1.5,ink(i,o),`${move(o.size*(.74*(noise(i,6)-.5)+.05*wave(t+i/n,2)),(.5-t)*o.size)} ${sc(.4+.6*t)}`,.78*hump(t))})
fx('pond-drop',1560,'accent',7,(p,i,n,o={})=>{
  const s=o.size, lite=o.quality==='lite'
  if(o.themeId==='shojo'){
    const side=i%2?1:-1
    if(lite){const t=stagger(p,i,n,.44);return hoop(.22*s,1.5,ink(i,o),`${move(side*s*(.28+.12*noise(i,4)),s*(noise(i)-.5)*.4)} ${sc(.3+.6*glide(t),.22+.3*glide(t))}`,p===0||p===1?0:hump(t)*.78)}
    const t=stagger(p,i,n,.54), x=side*s*(.24+.18*noise(i,4)), y=s*(noise(i)-.5)*.54
    return hoop(.28*s,1.8,ink(i,o),`${move(x,y)} ${rot(side*14)} ${sc(.22+.9*snap(t),.16+.42*snap(t))}`,bloom(t)*.92)
  }
  if(o.themeId==='dream'){
    if(lite){const t=stagger(p,i,n,.48);return hoop(.34*s,1.5,ink(i,o),`${move(s*(noise(i,7)-.5)*.62,s*(.2+.2*noise(i)))} ${sc(.25+.85*glide(t),.12+.22*glide(t))}`,p===0||p===1?0:hump(t)*.75)}
    const t=stagger(p,i,n,.58), x=s*(noise(i,7)-.5)*.68, y=s*(.18+.24*noise(i))
    return part(.44*s,.44*s,'transparent',`${move(x,y)} ${sc(.18+1.05*glide(t),.14+.32*glide(t))}`,bloom(t),'50%',{border:`${i%2?1.5:3}px solid ${ink(i,o)}`,outline:`1px solid ${ink(i,o)}`,outlineOffset:'6px'})
  }
  if(o.themeId==='ocean'){
    const u=i/max(1,n-1)-.5
    if(lite){const t=stagger(p,i,n,.4);return hoop(.3*s,2,ink(i,o),`${move(s*u*.64,s*(.3-.2*glide(t)))} ${sc(.2+.85*ease(t),.1+.18*ease(t))}`,p===0||p===1?0:hump(t)*.82)}
    const t=stagger(p,i,n,.48), x=s*(u*.72+.04*wave(t+i/n)), y=s*(.34-.28*ease(t))
    return part(.4*s,.4*s,'transparent',`${move(x,y)} ${sc(.16+1.1*ease(t),.08+.24*ease(t))}`,bloom(t),'50%',{border:`2px ${i%3===0?'dashed':'solid'} ${ink(i,o)}`})
  }
  if(lite){const t=stagger(p,n-1-i,n,.46);return hoop(.31*s,1.5,ink(i,o),`${move(s*(noise(i,11)-.5)*.64,s*(noise(i,3)-.5)*.3)} ${sc(.2+.75*glide(t),.14+.22*glide(t))}`,p===0||p===1?0:hump(t)*.8)}
  const t=stagger(p,n-1-i,n,.54), x=s*(noise(i,11)-.5)*.66, y=s*(noise(i,3)-.5)*.34
  return hoop(.38*s,1.5,ink(i,o),`${move(x,y)} ${rot(8*(noise(i,2)-.5))} ${sc(.15+.95*ease(t),.12+.36*ease(t))}`,bloom(t))
})
fx('reticle',730,'accent',4,(p,i,n,o={})=>{
  const s=o.size, lite=o.quality==='lite'
  if(o.themeId==='sci-fi'){
    if(lite){const w=.11*s, d=s*mix(.34,.18,glide(p));return part(w,w,'transparent',`${rot(i*90)} ${move(-d,-d)}`,p===0||p===1?0:hump(p),'0',{borderLeft:`2px solid ${ink(i,o)}`,borderTop:`2px solid ${ink(i,o)}`})}
    const w=.13*s, d=s*key(p,0,.44,.46,.13,.64,.21,.78,.17,1,.17), spin=18*(1-snap(span(p,0,.52))), k=.82+.18*hump(span(p,.42,.8))
    return part(w,w,'transparent',`${rot(i*90+spin)} ${move(-d,-d)} ${sc(k)}`,bloom(p),'0',{borderLeft:`3px solid ${ink(i,o)}`,borderTop:`3px solid ${ink(i,o)}`})
  }
  if(o.themeId==='mecha'){
    if(lite){const d=s*key(p,0,.38,.48,.14,1,.24), op=p===0||p===1?0:min(1,p*10)*(1-span(p,.72,1));return part(.18*s,.04*s,ink(i,o),`${rot(i*90)} ${move(0,-d)}`,op,'0')}
    const d=s*key(p,0,.46,.28,.16,.42,.2,.58,.11,.78,.11,1,.28), op=min(1,p*14)*(1-ease(span(p,.74,1)))
    return part(.22*s,.052*s,ink(i,o),`${rot(i*90)} ${move(0,-d)} ${sc(.75+.25*snap(span(p,0,.34)),1)}`,op,'0',{clipPath:poly([0,0],[100,0],[86,100],[14,100])})
  }
  if(o.themeId==='terminal'){
    if(lite){const q=p===1?1:step(p,4), x=(i<2?-1:1)*s*mix(.3,.14,q), y=(i%2?1:-1)*s*.12;return part(.12*s,max(2,.018*s),ink(i,o),move(x,y),p===0||p===1?0:hump(q)*.9,'0')}
    const t=p===1?1:step(p,8), x=(i<2?-1:1)*s*key(t,0,.32,.5,.16,1,.16), y=(i%2?1:-1)*s*key(t,0,.18,.6,.08,1,.08)
    const blink=p===0||p===1?0:(floor(p*12+i)%3===0?.28:.95)
    return part(.16*s,max(3,.022*s),ink(i,o),`${move(x,y)} ${sc(i%2?.72:1,1)}`,bloom(p)*blink,'0')
  }
  if(lite){const d=s*mix(.32,.16,snap(p));return hoop(.07*s,2,ink(i,o),`${rot(i*90+45)} ${move(0,-d)}`,p===0||p===1?0:hump(p)*.85)}
  const d=s*key(p,0,.36,.58,.12,1,.2), spin=45*ease(span(p,.5,1)), op=min(1,p*8)*(1-glide(span(p,.62,1)))
  return part(.085*s,.085*s,'transparent',`${rot(i*90+45)} ${move(0,-d)} ${rot(spin)} ${sc(.7+.3*hump(p))}`,op,'50%',{border:`2px solid ${ink(i,o)}`})
})
fx('radar-sweep',2650,'loop',15,(p,i,n,o)=>part(.39*o.size,2,ink(i,o),`${rot(360*p-3*i)} ${move(.23*o.size)}`,(1-i/n)**2,'0'))
fx('dial-ticks',1240,'accent',21,(p,i,n,o)=>{const j=i*20/(n-1),t=stagger(p,abs(j-10),11,.39);return part(j%5?2:4,o.size*(j%5?.052:.115),ink(i,o),`${rot(12*j-120)} ${move(0,-o.size*.4)} ${sc(1,snap(t))}`,bloom(t),'0')})
fx('phase-plot',2300,'loop',32,(p,i,n,o)=>{const half=n/2,x=(i%half)/(half-1),a=i<half?1:-1;return part(4,4,i<half?o.color:o.alt,move(.9*o.size*(x-.5),a*.18*o.size*wave(p+x)),.97,'50%')})
fx('launch-grid',1850,'loop',10,(p,i,n,o)=>{const t=(p+i/n)%1;return part(o.size,2,ink(i,o),`${move(0,.43*o.size*t*t)} ${sc(.03+.96*t*t,1)}`,hump(t),'0')})
fx('prism-tunnel',990,'accent',8,(p,i,n,o)=>{const t=stagger(p,i,n,.47),w=o.size;return part(w,w,'transparent',`${rot(46*t+i*9)} ${sc(.06+1.32*t*t)}`,bloom(t),'4%',{border:`4px solid ${ink(i,o)}`})})
fx('bauhaus-pack',1140,'accent',9,(p,i,n,o)=>{const t=stagger(p,i,n,.32),s=o.size*.22,d=1-snap(t);return part(s,s,ink(i,o),move(s*(i%3-1+(i%2?2*d:0)),s*(floor(i/3)-1-(i%2?0:2*d))),bloom(t),['50%','0','50% 50% 0 0'][(i*5+floor(i/3))%3])})
fx('memphis-pop',840,'accent',15,(p,i,n,o)=>{const t=stagger(p,i%4,4,.23),s=o.size*.08,k=i%3,r=`${rot(360*i/n)} ${move(s*(1+4*snap(t)))} ${rot(116*t)}`;return k===0?hoop(s,3,ink(i,o),r,bloom(t)):part(s,k===1?s:4,ink(i,o),r,bloom(t),'0',{clipPath:k===1?poly([50,0],[100,100],[0,100]):'none'})})
fx('sun-rays',1440,'accent',19,(p,i,n,o)=>{const j=i*18/(n-1)-9,t=stagger(p,abs(j),10,.36);return part(2,o.size*(i%2?.19:.31),ink(i,o),`${move(0,.23*o.size)} ${rot(j*9)} ${move(0,-.29*o.size)} ${sc(1,snap(t))}`,bloom(t),'0')})
fx('print-drift',670,'accent',2,(p,i,n,o)=>{const d=(i?1:-1)*wave(p)*o.size*.065;return part(.72*o.size,.58*o.size,'transparent',move(d,-d*.6),hump(p),'0',{border:`3px solid ${ink(i,o)}`})})
fx('star-cut',790,'accent',9,(p,i,n,o)=>{const t=stagger(p,i,n,.48),s=.13*o.size;return part(s,s,ink(i,o),`${rot(137*i)} ${move(o.size*(.13+.24*noise(i)))} ${rot(-53*t)} ${sc(hump(t))}`,bloom(t),'0',{clipPath:poly([50,0],[58,42],[100,50],[58,58],[50,100],[42,58],[0,50],[42,42])})})
fx('ribbon-rain',1350,'accent',22,(p,i,n,o)=>{const t=stagger(p,noise(i),2,.18),s=o.size;return part(.019*s,.072*s,ink(i,o),`${move(s*t*(noise(i,8)-.5),s*(.38-(.56+.27*noise(i))*4*t*(1-t)))} ${rot(510*t+27*i)} ${sc(.15+abs(wave(t+i/n,3)),1)}`,bloom(t),'0')})

one('game-draw',760,'enter',(p,o)=>{
  const d=1-glide(span(p,0,.65)), arc=hump(span(p,.04,.82)), land=hump(span(p,.63,.96))
  const lean=o.quality==='lite'?sc(1-.28*d):tilt(42*d-9*arc,-36*d+7*arc,-300*d+62*arc)
  return tr(`${pos(80*d-8*arc,97*d-26*arc+2*land)} ${rot(26*d-11*arc+1.6*land)} ${lean}`,snap(span(p,0,.31)),'50% 80%')
})
pair('game-flip',720,(p,o)=>{
  const rise=hump(span(p,.09,.88)), press=hump(span(p,0,.2)), settle=hump(span(p,.79,1))
  const angle=p<.45?9*press-90*span(p,.15,.45)**2:90*(1-snap(span(p,.45,.92)))-6*hump(span(p,.65,.96))
  const face=o.quality==='lite'?sc(max(.025,cos(angle*tau/360)),1):tilt(12*rise,angle,95*rise-45*press)
  const transform=`${pos(0,4*press-11*rise+2*settle)} ${rot(-6*press+5*rise)} ${face}`
  return [tr(transform,p<.45?1:0),tr(transform,p>=.45?1:0)]
})
fx('game-rare',1250,'accent',26,(p,i,n,o)=>{
  const s=o.size, t=span(p,.16,1)
  if(i===0) return hoop(s,2,o.alt,sc(.23+.75*snap(t)),bloom(t)*(1-t))
  if(i===1) return part(.92*s,.92*s,o.quality==='lite'?o.color:`radial-gradient(circle,${o.alt},${o.color} 35%,transparent 70%)`,sc(.22+.78*snap(p)),bloom(p)*(o.quality==='lite'?.15:.54),'50%')
  const j=floor((i-2)/2), u=j/((n-2)/2), a=360*u, r=noise(j,o.seed)
  if(i%2===0){
    const k=span(p,.08+.07*r,.69+.16*r)
    return part(s*(j%3?.012:.032),s*(.23+.17*r),ink(j,o),`${rot(a+13*k)} ${move(0,-s*(.1+.22*snap(k)))} ${sc(1,hump(k))}`,bloom(k)*.82,'80% 0 80% 0')
  }
  const k=span(p,.21+.18*r,.83+.17*r), w=s*(.019+.025*r)
  return part(w,w,ink(j+1,o),`${rot(a+16-8*k)} ${move(0,-s*(.24+.21*snap(k)))} ${rot(45-a)} ${sc(hump(k),1.5*hump(k))}`,bloom(k),'24% 0')
})
one('game-hit',400,'accent',(p,o)=>{
  const kick=key(p,0,0,.1,1,.22,1,.41,-.24,.62,.07,1,0), squash=hump(span(p,0,.22))
  const style=tr(`${pos(9*kick,-4*kick)} ${rot(7*kick)} ${skew(-9*squash)} ${sc(1-.16*squash,1+.09*squash)}`,1,'50% 90%')
  if(o.quality!=='lite') style.filter=`brightness(${round(1+.72*squash)})`
  return style
})
fx('game-cast',1100,'accent',21,(p,i,n,o)=>{
  const s=o.size, charge=glide(span(p,0,.56)), fire=span(p,.56,1), burst=snap(fire)
  if(i<2){
    const k=.96-.61*charge+.68*burst
    return part(s,s,'transparent',`${rot((i?1:-1)*(105*charge+40*burst))} ${sc(k*(i?.71:1))}`,bloom(p),'50%',{border:`${i?2:3}px ${i?'solid':'dashed'} ${ink(i,o)}`})
  }
  if(i===2) return part(s*.12,s,o.alt,`${rot(-28)} ${sc(.15+hump(fire),burst)}`,bloom(fire),'100% 0')
  const j=i-3, a=360*j/(n-3)+170*charge+23*burst, r=noise(j,o.seed)
  const d=s*((.36+.12*r)*(1-charge)+.09*charge+(.34+.18*r)*burst)
  return part(.035*s,s*(.04+.06*r),ink(i,o),`${rot(a)} ${move(0,-d)} ${rot(45*(1-charge))} ${sc(1-.48*burst,1+1.7*hump(fire))}`,bloom(p),'90% 0')
})
one('game-status',640,'enter',p=>{
  const d=1-snap(span(p,0,.65)), crest=hump(span(p,.06,.61)), lock=hump(span(p,.53,.94))
  return tr(`${pos(0,68*d-23*crest+4*lock)} ${rot(-19*d+5*crest)} ${sc(1-.64*d+.12*lock,1+.3*crest-.1*lock)}`,glide(span(p,0,.24)),'50% 100%')
})

export function info(id) {
  const e=bank.get(id)
  if(!e) throw new RangeError(`Unknown motion: ${id}`)
  return {id,kind:e.kind,phase:e.phase,ms:e.ms,count:e.count}
}
export const ids=Object.freeze([...bank.keys()])
export function glyphs(text) {
  if(!globalThis.Intl?.Segmenter) return [text]
  return Array.from(new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(text),x=>x.segment)
}
export function lettering(id,el,options={}) {
  if(info(id).kind!=='group'||el.children.length||!el.textContent) throw new TypeError('Provide a nonempty plain text element and a group effect')
  const text=el.textContent, label=el.getAttribute('aria-label')
  const items=glyphs(text).map(g=>{
    const span=el.ownerDocument.createElement('span')
    span.style.display='inline-block';span.style.whiteSpace='pre'
    span.setAttribute('aria-hidden','true');span.textContent=g
    return span
  })
  if(label===null) el.setAttribute('aria-label',text)
  el.replaceChildren(...items)
  function restore(){
    if(el.firstChild!==items[0]) return
    el.textContent=text
    if(label===null) el.removeAttribute('aria-label')
  }
  try {
    const player=play(id,items,options)
    return {...player,cancel(){player.cancel();restore()}}
  } catch(error) {restore();throw error}
}
const defaults={size:360,color:'currentColor',alt:'#ff7043',seed:17,quality:'full'}
const liteCounts=new Map(Object.entries({
  'game-rare':12,'game-cast':9,'dial-ticks':9,'phase-plot':14,'sun-rays':9,
  'speed-lines':9,chips:7,'spark-cross':5,'ink-spray':9,'warp-field':10,
  'double-helix':14,globe:22,'paper-orbit':5,dust:8,halftone:16,'petal-fall':7,reed:7,'seed-bloom':8,
  fireflies:8,'deep-bubbles':6,'radar-sweep':7,'launch-grid':5,'memphis-pop':6,'star-cut':5,'ribbon-rain':8
}))
const liteFallbacks=new Map()
for(const id of ['shutter','slash','iris','buffer-tear','page-peel','stair-cut','hourglass','clock-cut','rail-cut','comb-cut','corner-fold']) liteFallbacks.set(id,bank.get('crossfade').fn)
for(const id of ['film-gate','corner-bloom','diamond','paper-rip','tide','wipe-label','margin-note','manga-panel','rack-focus']) liteFallbacks.set(id,bank.get('museum').fn)
for(const id of ['blade-out','crt-off']) liteFallbacks.set(id,bank.get('linen').fn)
function validate(o) {
  if(o.quality!==undefined&&o.quality!=='full'&&o.quality!=='lite') throw new RangeError('quality')
  for(const k of ['duration','size','count','columns']) {
    const v=o[k]
    if(v!==undefined && (!Number.isFinite(v)||v<=0||(['count','columns'].includes(k)&&(!Number.isInteger(v)||v>256)))) throw new RangeError(k)
  }
  if(o.seed!==undefined&&!Number.isInteger(o.seed)) throw new RangeError('seed')
}
function compile(id,options) {
  const e=bank.get(id)
  if(!e) throw new RangeError(`Unknown motion: ${id}`)
  validate(options)
  const o={...defaults,...options}, duration=o.duration??e.ms
  for(const k in defaults) o[k]??=defaults[k]
  const lite=o.quality==='lite'
  const n=e.kind==='group'?o.count??e.count:lite?liteCounts.get(id)??e.count:e.count
  const fn=lite?liteFallbacks.get(id)??e.fn:e.fn
  const reduced=o.reduced, loop=o.loop??false
  return ms=>{
    if(!Number.isFinite(ms)) throw new RangeError('ms')
    let p=loop&&ms>=0 ? (ms%duration)/duration : clamp(ms/duration)
    if(reduced) {
      if(e.kind==='fx') return Array.from({length:n},()=>alpha(0))
      if(e.kind==='pair') return [alpha(0),alpha(1)]
      if(e.phase==='exit') return Array.from({length:n},()=>alpha(0))
      if(e.phase==='accent'||e.phase==='loop'||id.startsWith('hover-')||id==='scroll-push') p=0
      else p=1
    }
    if(e.kind==='pair') return fn(p,o)
    if(e.kind==='one') return [fn(p,o)]
    return Array.from({length:n},(_,i)=>{
      const style=fn(p,i,n,o)
      if(lite&&style.clipPath){
        delete style.clipPath
        if(e.kind==='group') style.opacity=round(glide(stagger(p,i,n,.42)))
        else style.borderRadius='90% 0'
      }
      return style
    })
  }
}
export const sample=(id,ms,options={})=>compile(id,options)(ms)
export function frame(id,index,fps,options={}) {
  if(!(fps>0&&Number.isFinite(fps))) throw new RangeError('fps')
  return sample(id,index*1000/fps,options)
}

const running=new Set()
let request=0
function tick(now) {
  request=0
  for(const fn of running) fn(now)
  if(running.size&&!request) request=requestAnimationFrame(tick)
}
const owners=new WeakMap()
function stop(fn) {
  running.delete(fn)
  if(!running.size&&request) { cancelAnimationFrame(request); request=0 }
}
function targets(kind,target) {
  const nodes=kind==='pair'||kind==='group'?Array.from(target):[target]
  if(!nodes.length||nodes.some(n=>!n?.style)||new Set(nodes).size!==nodes.length||(kind==='pair'&&nodes.length!==2)) throw new TypeError(`Invalid ${kind} target`)
  return nodes
}
const kebab=k=>k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())
export function play(id,target,options={}) {
  const {kind,phase,ms,count}=info(id), loop=options.loop??false, duration=options.duration??ms
  const reduced=options.reduced??globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false
  let nodes=targets(kind,target)
  const at=compile(id,{...options,count:kind==='group'?nodes.length:count,reduced,loop})
  const delay=options.delay??0
  if(!Number.isFinite(delay)||delay<0) throw new RangeError('delay')
  const first=at(0)
  let layer
  if(kind==='fx') {
    layer=target.ownerDocument.createElement('div')
    layer.setAttribute('aria-hidden','true')
    Object.assign(layer.style,{position:'absolute',inset:'0',pointerEvents:'none',overflow:'hidden'})
    nodes=Array.from({length:reduced?0:first.length},()=>layer.appendChild(target.ownerDocument.createElement('i')))
    if(!reduced) target.appendChild(layer)
  }
  for(const n of nodes) owners.get(n)?.cancel()
  const originals=nodes.map((n,i)=>Object.keys(first[i]).map(k=>{
    const name=kebab(k)
    return [name,n.style.getPropertyValue(name),n.style.getPropertyPriority(name)]
  }))
  let cancelled=false, elapsed=0, base=0, previous, done=false, resolve, last=-1
  const finished=new Promise(r=>{resolve=r})
  function paint(t) {
    if(cancelled) return
    elapsed=t
    const time=reduced?0:max(0,t-delay)
    if(last===time) return
    last=time
    const styles=time===0?first:at(time)
    nodes.forEach((n,i)=>{
      const style=styles[i]
      for(const k in style) if(style[k]!==previous?.[i][k]) n.style[k]=style[k]
    })
    previous=styles
  }
  function advance(now) {
    if(!(layer?[layer]:nodes).every(n=>n.isConnected)) return control.cancel()
    paint(max(0,now-base))
    if(!loop&&elapsed>=duration+delay) finish()
  }
  function finish() {
    stop(advance)
    if(!done){done=true;resolve('finished')}
    if(kind==='fx'&&phase!=='loop') layer.remove()
  }
  const control={
    finished,
    duration:duration+delay,
    pause(){stop(advance);return control},
    resume(){
      if(cancelled||reduced||running.has(advance)||(!loop&&elapsed>=duration+delay)) return control
      base=performance.now()-elapsed
      running.add(advance)
      if(!request) request=requestAnimationFrame(tick)
      return control
    },
    seek(t){
      if(!Number.isFinite(t)) throw new RangeError('seek')
      if(cancelled) return control
      if(layer&&!layer.isConnected&&!reduced) target.appendChild(layer)
      paint(max(0,t));base=performance.now()-elapsed
      return control
    },
    cancel(){
      if(cancelled) return
      cancelled=true;stop(advance);layer?.remove()
      nodes.forEach((n,i)=>{
        owners.delete(n)
        for(const [name,value,priority] of originals[i]) {
          if(value) n.style.setProperty(name,value,priority)
          else n.style.removeProperty(name)
        }
      })
      if(!done) resolve('cancelled')
    }
  }
  nodes.forEach(n=>owners.set(n,control))
  paint(0)
  if(reduced) finish()
  else if(!options.paused) control.resume()
  return control
}

export function scrub(id,target,options={}) {
  const player=play(id,target,{...options,delay:0,paused:true,loop:false})
  return {set(progress){player.seek(clamp(progress)*player.duration)},cancel:player.cancel}
}
export function hover(id,target,options={}) {
  const host=options.host??target
  if(!host?.addEventListener) throw new TypeError('Missing hover host')
  const player=scrub(id,target,options), duration=options.duration??info(id).ms
  let over=false, focus=false, from=0, goal=0, value=0, base=0
  function advance(now) {
    const f=clamp((now-base)/(duration*abs(goal-from)||1))
    value=mix(from,goal,f);player.set(value)
    if(f===1||!host.isConnected) stop(advance)
  }
  function update(e) {
    if(e.type.startsWith('pointer')) over=e.type==='pointerenter'&&e.pointerType!=='touch'
    else focus=e.type==='focusin'
    const next=Number(over||focus)
    if(next===goal) return
    goal=next;from=value;base=performance.now()
    running.add(advance)
    if(!request) request=requestAnimationFrame(tick)
  }
  const events=['pointerenter','pointerleave','focusin','focusout']
  events.forEach(e=>host.addEventListener(e,update))
  return ()=>{stop(advance);events.forEach(e=>host.removeEventListener(e,update));player.cancel()}
}

export function inView(id,target,options={}) {
  const host=options.host??target
  if(!host?.getBoundingClientRect) throw new TypeError('Missing observer host')
  const loop=options.loop??info(id).phase==='loop'
  const player=play(id,target,{...options,loop,paused:true})
  if(!globalThis.IntersectionObserver) {
    player.resume()
    return player
  }
  const observer=new IntersectionObserver(entries=>{
    if(entries.at(-1).isIntersecting) {
      player.resume()
      if(!loop) observer.disconnect()
    } else player.pause()
  })
  observer.observe(host)
  return {...player,cancel(){observer.disconnect();player.cancel()}}
}

export const scores=Object.freeze({
  'game-reveal':[['card','game-draw',0],['faces','game-flip',610],['aura','game-rare',734],['badge','game-status',1210]],
  'essay-open':[['rule','proof-line',0],['title','quill',90],['note','margin-note',370]],
  'orbit-boot':[['screen','scan-window',0],['gauge','boot-bar',80],['lock','reticle',310],['digits','radix',570]],
  'cel-break':[['panel','manga-panel',0],['title','smear-run',168],['stars','star-cut',235],['word','comic-punch',360]],
  'grid-edition':[['columns','column-set',0],['rule','boot-bar',90,470],['title','scan-window',185]],
  'odd-party':[['label','cel-hop',0],['shapes','memphis-pop',210],['title','knit-type',265]],
  'blue-hour':[['water','pond-drop',0],['title','arch-type',290],['note','quill',700]],
  'sun-medal':[['rays','sun-rays',0],['seal','screw-in',130],['name','squeeze-type',535]],
  'iso-kit':[['device','iso-land',0],['cards','concertina',310],['label','margin-note',710]],
  'print-desk':[['art','hinge-top',0],['edge','print-drift',218],['title','reel-type',420]],
  'metro-run':[['shots','rail-cut',0],['mark','range-lock',128],['number','radix',250]],
  'shape-study':[['matrix','bauhaus-pack',0],['title','column-set',390],['label','quill',710]],
  'pixel-start':[['tiles','bit-build',0],['title','cel-hop',260],['stars','star-cut',520]],
  'night-flight':[['tunnel','prism-tunnel',0],['shots','hourglass',290],['name','arch-type',485]],
  'confetti-win':[['badge','hinge-top',0],['ribbon','ribbon-rain',215],['title','bounce-type',365]],
  'index-roll':[['shots','stair-cut',0],['index','radix',150],['notes','footnotes',377]],
  'ink-garden':[['flower','seed-bloom',0],['title','quill',248],['seal','stamp',746]],
  'title-strike':[['title','anvil',0],['burst','speed-lines',82],['camera','aftershock',106],['caption','wipe-label',345]],
  'sports-cut':[['shots','whip',0],['rays','shock-ring',135],['title','skid',148],['number','ticker',380]],
  'arcade-ko':[['shots','jump-print',0],['bolt','cel-bolt',144],['title','stamp',156],['bits','chips',263]],
  'hard-news':[['shots','smash',0],['rule','underline',80],['headline','split-lines',166]],
  'analog-file':[['photo','paper-rip',0],['marks','registration',226],['caption','ink-type',420],['stamp','stamp',960]],
  'gallery-cover':[['cover','film-gate',0],['title','line-lift',350],['credit','museum',745]],
  'product-stage':[['item','hangar',0],['glint','light-pass',410],['label','squeeze-type',590]],
  'paper-cut':[['shots','slash',0],['ink','ink-spray',178],['title','ransom',231]],
  'neon-link':[['shots','buffer-tear',0],['title','zip-type',177],['mark','registration',306]],
  'case-study':[['lead','book-open',0],['line','draw-path',240],['cards','bento',490]],
  'chart-read':[['axis','underline',0],['bars','cascade-x',112],['value','ticker',481]],
  'thank-you':[['panel','toast',0],['check','draw-path',152,510],['spark','spark-cross',389]],
  'studio-exit':[['credit','type-evaporate',0],['photo','crt-off',326]],
  'orbital-id':[['warp','warp-field',0],['mark','coin',196],['ring','shock-ring',484],['caption','wipe-label',817]],
  'quiet-swap':[['shots','crossfade',0],['headline','museum',361]],
  'split-reel':[['shots','shutter',0],['title','split-lines',148],['rule','underline',496]]
})
export function tracks(name) {
  if(!Object.hasOwn(scores,name)) throw new RangeError(`Unknown score: ${name}`)
  return scores[name].map(([slot,id,at,duration])=>({slot,id,at,duration:duration??info(id).ms}))
}
function timedTracks(name,pace=1) {
  if(!Number.isFinite(pace)||pace<=0) throw new RangeError('pace')
  return tracks(name).map(t=>({...t,at:t.at*pace,duration:t.duration*pace}))
}
export function scene(name,ms,options={}) {
  return Object.fromEntries(timedTracks(name,options.pace).map(({slot,id,at,duration})=>[
    slot,sample(id,ms-at,{...options,...options.slots?.[slot],duration,loop:false})
  ]))
}
export function sequence(name,slots,options={}) {
  const timeline=timedTracks(name,options.pace), handles=[], seen=new Set()
  for(const {slot,id} of timeline) {
    const {kind}=info(id)
    for(const node of targets(kind,slots[slot])) if(kind!=='fx') {
      if(seen.has(node)) throw new TypeError('Use separate wrappers for each track')
      seen.add(node)
    }
  }
  try {
    for(const {slot,id,at,duration} of timeline) handles.push(play(id,slots[slot],{...options,...options.slots?.[slot],delay:at,duration,loop:false}))
  } catch(error) { handles.forEach(h=>h.cancel()); throw error }
  return {
    duration:max(...handles.map(h=>h.duration)),finished:Promise.all(handles.map(h=>h.finished)),
    pause:()=>handles.forEach(h=>h.pause()),resume:()=>handles.forEach(h=>h.resume()),
    seek:ms=>handles.forEach(h=>h.seek(ms)),cancel:()=>handles.forEach(h=>h.cancel())
  }
}
