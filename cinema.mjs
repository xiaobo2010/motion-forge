import {theme,styles} from './themes.mjs'

const grammar=`
blocks 轴测拼台 2600 isometric|三条立体图块依次落下，拼成倾斜的完整画面。|拼块 侧壁
cameo 瓷盘浮雕 3300 porcelain|盘心由斜转正，掠射光扫过凸起的瓷沿，画心保持清晰。|侧光 盘心
prism 晶面聚合 2400 facets|六块斜面围拢，边缘折射逐渐减弱，中心连成完整画面。|分光 晶面
lens 水滴透镜 3600 liquid-glass|透明水滴横穿画面，放大局部并收紧弧形反光。|水滴 透镜
relay 负形接力 4000 shadow-play|剪影从轮廓内的锚点推满，旧前景接管底色，下一主体以反色缩出。|MV 剪影 黑白
burst 爆格特写 1900 anime|跳格推近，斜框沿视线切开，集中线在定姿前收短。|漫画 热血
rose 花瓣扉页 3800 shojo kawaii soft|椭圆画窗从中间扩开，花瓣绕开中心，四芒星轮流亮起。|少女漫 柔光
launch 装甲开舱 2400 mecha industrial|上下装甲错齿开合，边缘能源条逐段蓄满。|机甲 出击
rail 车窗逆光 4600 after-school city|窗柱快速经过，远线慢移，低角度日光留在玻璃上。|校园 城市
orbit 星轨解印 3400 grimoire deco y2k|同心刻环反向旋转，内层菱形收拢，中心留给主体。|魔法 星轨
folio 书页留白 4200 claude wabi craft couture minimal|画面从外侧展卷，空侧落一笔短线后显题。|人文 片名
scope 扫描解锁 2800 sci-fi blueprint cyberpunk terminal pixel|扫描面下移，游标从边框收进焦点，读数格停住。|HUD 科幻
columns 分栏快门 2600 swiss letterpress bauhaus brutalist|竖栏按基线错开落下，末栏封边，标题贴左。|排版 网格
print 错版拼贴 2300 postmodern memphis riso|偏版色纸反向滑入，照片跳两格套准，角标压在纸上。|拼贴 印刷
wash 水墨渗边 4000 ink botanical|墨口沿不规则湿边扩开，短印压在未洇开的余白。|自然 国风
speed 斜带追切 1800 rave motorsport|斜带扫出实拍，短促反冲后追线沿边缘退出。|运动 极速
tide 浮光波窗 4400 ocean dream|水面起伏揭开画面，逆光气泡向上漂离。|水下 梦境
gate 银幕开幅 4000 noir space|上下遮幅向外退，画面向深处缓推，底边留出片名。|电影 宇宙
`
export const shots=Object.freeze(grammar.trim().split('\n').map(row=>{
  const [head,usage,tags]=row.split('|'),[family,name,ms,...ids]=head.split(' ')
  return Object.freeze({family,name,ms:+ms,styles:Object.freeze(ids),usage,tags:Object.freeze(tags.split(' '))})
}))
export function shotInfo(style){
  const shot=shots.find(q=>q.styles.includes(style))
  if(!shot) throw new RangeError('Unknown film style: '+style)
  const s=styles.find(q=>q.id===style)
  return {...shot,ms:Math.round(shot.ms*s.pace),style,palette:s.palette}
}
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)}
const tau=Math.PI*2
function dimensions(src){
  const w=src.videoWidth??src.naturalWidth??src.displayWidth??src.width,h=src.videoHeight??src.naturalHeight??src.displayHeight??src.height
  if(!(w>0&&h>0)) throw new RangeError('Frame not decoded')
  return [w,h]
}
function draw(c,src,x,y,w,h,z=1,ax=.5,ay=.5,contain=false){
  const [iw,ih]=dimensions(src),s=(contain?Math.min:Math.max)(w/iw,h/ih)*z
  c.drawImage(src,x+(w-iw*s)*ax,y+(h-ih*s)*ay,iw*s,ih*s)
}
const cache=new WeakMap()
function matte(c,src,w,h,o,fg){
  const mode=o.mode??'dark',cut=o.threshold??128,soft=o.softness??0
  if(!['dark','light','alpha'].includes(mode)||![cut,soft].every(v=>Number.isFinite(v)&&v>=0&&v<=255)) throw new RangeError('matte settings')
  let m=cache.get(c)
  if(!m){
    const canvas=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):document.createElement('canvas')
    m=canvas.getContext('2d',{willReadFrequently:true});cache.set(c,m)
  }
  if(m.canvas.width!==w||m.canvas.height!==h){m.canvas.width=w;m.canvas.height=h}
  m.clearRect(0,0,w,h);draw(m,src,0,0,w,h,1,.5,.5,o.fit==='contain')
  if(mode==='alpha'){
    m.globalCompositeOperation='source-in';m.fillStyle=fg;m.fillRect(0,0,w,h);m.globalCompositeOperation='source-over'
  }else{
    const frame=m.getImageData(0,0,w,h),d=frame.data,rgb=[1,3,5].map(i=>parseInt(fg.slice(i,i+2),16))
    for(let i=0;i<d.length;i+=4){
      const l=(54*d[i]+183*d[i+1]+19*d[i+2])/256
      const a=soft?smooth(.5+(l-cut)/soft):Number(l>=cut)
      d[i]=rgb[0];d[i+1]=rgb[1];d[i+2]=rgb[2];d[i+3]*=mode==='light'?a:1-a
    }
    m.putImageData(frame,0,0)
  }
  return m.canvas
}
export function renderShot(c,o){
  const {style,source,next,f,fps,palette,title='',reduced=false,anchor=[.5,.5]}=o
  const lite=o.quality==='lite'
  if(o.quality!==undefined&&!lite&&o.quality!=='full')throw new RangeError('quality')
  const q=shotInfo(style),t=theme(style,palette),n=o.frames??Math.max(2,Math.round(q.ms*fps/1000))
  if(!Number.isFinite(fps)||fps<=0||!Number.isFinite(f)||!Number.isInteger(n)||n<2||anchor.length!==2||!anchor.every(v=>Number.isFinite(v)&&v>=0&&v<=1))throw new RangeError('timeline or anchor')
  const w=c.canvas.width,h=c.canvas.height,u=Math.min(w,h),p=reduced?.6:clamp(f/(n-1)),k=q.family
  if(!u||!source||source===c.canvas||next===c.canvas)throw new TypeError('Use separate, decoded input and output frames')
  const {bg,ink,accent:a,alt:b,surface}=t.colors
  const landscape=w>=h,enter=smooth(p/.29),cx=w/2,cy=h/2
  let paper=bg,text=ink
  function block(color,x,y,W,H){c.fillStyle=color;c.fillRect(x,y,W,H)}
  function path(points,color,width=0){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}else if(color){c.fillStyle=color;c.fill()}else c.clip()}
  function oval(x,y,r,s,color,width=0){c.beginPath();c.ellipse(x,y,r,s,0,0,tau);if(width){c.lineWidth=width;c.strokeStyle=color;c.stroke()}else if(color){c.fillStyle=color;c.fill()}else c.clip()}
  function layer(fn){c.save();try{fn()}finally{c.restore()}}
  function photo(z=1){draw(c,source,0,0,w,h,z,.5,.5,o.fit==='contain')}
  function band(y,dy,color,H){path([[0,y],[w,y+dy],[w,y+dy+H],[0,y+H]],color)}
  let titleAt=[.07*w,.84*h,.84*w],caption=true
  layer(()=>{
    c.resetTransform();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.filter='none';c.shadowColor='transparent';c.clearRect(0,0,w,h);block(bg,0,0,w,h)
    switch(k){
      case 'blocks':{
        const W=.78*w,H=.63*h,depth=.045*u
        layer(()=>{
          c.translate(cx,.435*h);c.transform(1,.15*u/W,-.14*u/H,1,0,0)
          for(let i=0;i<3;i++)layer(()=>{
            const drop=1-smooth((p-i*.085)/.32),x=W*(i/3-.5),right=x+W/3-.008*u,y=H/2
            c.translate(0,-drop*.83*h)
            path([[x,y],[right,y],[right+depth,y+depth],[x+depth,y+depth]],a)
            path([[right,-y],[right+depth,-y+depth],[right+depth,y+depth],[right,y]],b)
            c.beginPath();c.rect(x,-y,right-x,H);c.clip()
            draw(c,source,-W/2,-y,W,H,1+.04*p)
            block('#ffffff8a',x,-y,right-x,.005*u)
          })
        })
        titleAt=[.07*w,.93*h,.86*w];caption=false;break
      }
      case 'cameo':{
        const r=.405*u,tilt=1-.58*(1-smooth(p/.39)),y=.45*h
        oval(cx,y+r*.96,r*.93,.06*u,'#39210f22')
        layer(()=>{
          c.translate(cx,y);c.scale(1,tilt)
          const light=c.createLinearGradient(-r,-r,r,r)
          for(const [at,color] of [[0,'#fff'],[.35,surface],[.75,bg],[1,'#806b57']])light.addColorStop(at,color)
          oval(0,.026*u,r,r,'#826f5e');oval(0,0,r,r,light)
          oval(0,0,r*.92,r*.92,'#ffffffbb',.005*u)
          oval(0,0,r*.83,r*.83,'#3f260e45',.022*u)
          const angle=p*2.3-3.4
          c.beginPath();c.arc(0,0,r*.958,angle,angle+.86);c.strokeStyle='#fff';c.lineWidth=.018*u;c.stroke()
          oval(0,0,r*.82,r*.82);draw(c,source,-r,-r,2*r,2*r,1+.06*p)
        })
        titleAt=[.07*w,.925*h,.86*w];caption=false;break
      }
      case 'prism':{
        const r=.38+.13*enter,vertex=(i,R)=>[cx+w*R*Math.cos(i*tau/6),cy+.97*h*R*Math.sin(i*tau/6)]
        const hex=Array.from({length:6},(_,i)=>vertex(i,r*.79))
        layer(()=>{path(hex);photo(1+.08*(1-enter))})
        for(let i=0;i<6;i++)layer(()=>{
          const gap=1-smooth((p-.03*i)/.31),v=(i+.5)*tau/6
          c.translate(w*.36*gap*Math.cos(v),h*.36*gap*Math.sin(v))
          const inner=hex[i],outer=vertex(i,r),tip=vertex(i+1,r)
          path([inner,outer,tip,hex[(i+1)%6]])
          photo(1.06+.12*(i%2)+.13*(1-p))
          path([inner,outer,tip],(i%2?a:b)+'65');path([inner,tip],'#ffffff99',.003*u)
        });break
      }
      case 'lens':{
        photo()
        const r=u*(.213+.044*Math.sin(p*Math.PI)),margin=.27*u
        const x=margin+(w-2*margin)*smooth(p),y=h*(.46-.07*Math.sin(p*tau))
        const rx=r*(1+.12*Math.sin(p*tau)),ry=r*r/rx
        layer(()=>{
          for(let i=0;i<10;i+=lite?3:1){
            const edge=1-.012*i-.0014*i*i,zoom=1.02+.205*smooth(i/9)
            oval(x,y,rx*edge,ry*edge)
            layer(()=>{c.translate(x,y);c.scale(zoom,zoom);c.translate(-x,-y);photo()})
          }
        })
        layer(()=>{
          c.translate(x,y);c.scale(rx,ry)
          const rim=c.createRadialGradient(0,0,.65,0,0,1)
          for(const [at,color] of [[0,'#ffffff00'],[.66,a+'22'],[.87,'#001a3866'],[1,'#ffffffab']])rim.addColorStop(at,color)
          oval(0,0,1,1,rim)
          for(const [radius,start,len,width,color] of [[.94,3.6,1.31,.036,'#ffffffef'],[.86,3.98,.56,.066,'#ffffff9c'],[.94,.3,1.3,.045,b+'c0']]){
            c.beginPath();c.arc(0,0,radius,start+.3*p,start+.3*p+len);c.strokeStyle=color;c.lineWidth=width;c.stroke()
          }
        });break
      }
      case 'relay':{
        const transition=!!next&&!reduced,back=transition&&p>=.5
        if(back!==!!o.invert){paper=ink;text=bg}
        const scale=lite?Math.min(1,320/Math.max(w,h)):1
        const m=matte(c,back?next:source,Math.max(1,Math.round(w*scale)),Math.max(1,Math.round(h*scale)),o,text)
        if(paper!==bg)block(paper,0,0,w,h)
        const s=transition?smooth((p-.28)/.21)*(1-smooth((p-.54)/.23)):0
        const [x,y]=anchor,z=1+(back?.35:7)*s*s
        if(back){
          const r=Math.hypot(w,h)*(1-smooth((p-.50)/.24))
          if(r<Math.hypot(w,h))layer(()=>{oval(x*w,y*h,Math.hypot(w,h)-r,Math.hypot(w,h)-r);draw(c,m,0,0,w,h,z,x,y)})
        }else{
          draw(c,m,0,0,w,h,z,x,y)
          if(s>.65){const r=Math.hypot(w,h)*smooth((s-.65)/.35);oval(x*w,y*h,r,r,text)}
        }
        caption=transition&&p>=.28&&p<=.77?null:true
        break
      }
      case 'burst':{
        const j=Math.floor(p*18)/18,L=.43*(1-smooth(j/.22)),d=.16*h
        block(ink,0,0,w,h)
        layer(()=>{path([[0,(.24+L)*h],[w,(.08+L)*h],[w,(.79-L)*h],[0,(.95-L)*h]]);photo(j<.12?1.46:j<.22?1.18:1.04)
          for(let i=0;i<(lite?36:108);i++){
            const v=i*2.39996,r=.23+.21*(i%13)/13+.07*enter,ray=(v,l)=>[cx+w*l*Math.cos(v),cy+h*l*Math.sin(v)]
            path([ray(v,.9),ray(v+.011,r),ray(v+.026,.9)],i%3?ink:bg)
          }
        })
        band(h*(.22+L),-d,a,h*.014);band(h*(.953-L),-d,b,h*.017)
        for(let i=0;i<17;i+=lite?2:1)for(let j=0;j<(lite?3:5);j++)oval(w*.03+i*u*.025,u*(.028+j*.022),u*(5-j)*.0016,u*(5-j)*.0016,b)
        break
      }
      case 'rose':{
        const R=.17+.28*enter
        oval(cx,cy,w*R+u*.02,h*R+u*.02,a,u*.002)
        layer(()=>{oval(cx,cy,w*R,h*R);photo(1+.05*p)})
        for(let i=0;i<26;i+=lite?2:1)layer(()=>{
          const v=tau*i/26+p*.51,r=u*(.012+.016*(i%4)/3)
          c.translate(cx+w*.435*Math.cos(v),cy+h*.427*Math.sin(v));c.rotate(v*3+p)
          if(i%3){c.beginPath();c.moveTo(0,r);c.bezierCurveTo(-r*1.7,-r,-r*.3,-r*1.8,0,-r);c.bezierCurveTo(r*.6,-r*2,r*1.4,0,0,r);c.fillStyle=i%2?a:b;c.fill()}
          else {c.rotate(-v*3-p);c.scale(1+.36*Math.cos(24*p+i),1);path([[0,-2*r],[.28*r,-.28*r],[1.5*r,0],[.28*r,.28*r],[0,2*r],[-.28*r,.28*r],[-1.5*r,0],[-.28*r,-.28*r]],surface)}
        });break
      }
      case 'launch':{
        const g=.045+.36*smooth((p-.14)/.26);photo(1+.06*(1-g))
        for(let i=0;i<2;i++)layer(()=>{
          if(i){c.translate(w,h);c.rotate(Math.PI)}
          const y=cy-g*h
          path([[0,0],[w,0],[w,y],[w*.64,y],[w*.58,y+.045*h],[w*.21,y+.045*h],[w*.15,y],[0,y]],bg)
          path([[0,y],[w*.15,y],[w*.21,y+.045*h],[w*.58,y+.045*h],[w*.64,y],[w,y]],b,.004*u)
          for(let j=0;j<18;j++)block(j<18*smooth(p/.32)?a:surface,w*(.22+j*.019),y+.014*h,w*.014,.016*h)
          for(let j=0;j<7;j++){let x=w*(.74+j*.028);path([[x,y-.03*h],[x+.013*w,y-.006*h]],a,u*.01)}
        });break
      }
      case 'rail':{
        photo(1.13);const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,b+'55');grad.addColorStop(.65,a+'36');grad.addColorStop(1,ink+'77');block(grad,0,0,w,h)
        const x=w*(.76-.09*p),y=h*.56,glow=c.createRadialGradient(x,y,0,x,y,u*.43);glow.addColorStop(0,'#fffbd6');glow.addColorStop(.12,'#ffd49099');glow.addColorStop(1,'#ff913000');block(glow,0,0,w,h)
        for(let i=0;i<3;i++)band(h*(.16+.041*i-.08*p),h*.16,ink,.002*u)
        for(let i=0;i<3;i++){const X=(i*.71+.58-1.8*p)*w;block(ink,X,0,u*.022,h);block(ink,X-u*.052,.13*h,u*.13,.012*u)}
        block(ink,(1.12-2.8*p)*w,0,u*.14,h);block(ink,0,h*.91,w,h*.09);break
      }
      case 'orbit':{
        photo(1+.12*(1-enter));block(bg+'55',0,0,w,h)
        layer(()=>{c.translate(cx,cy)
          for(let i=0;i<3;i++)layer(()=>{const R=u*(.42-i*.055+.14*(1-enter)),color=i===1?b:a
            c.rotate((i===1?-1:1)*(.8*p+1.2*enter));oval(0,0,R,R,color,u*.003)
            for(let j=0;j<48;j+=lite?2:1){c.rotate(tau/48*(lite?2:1));if(j%6===0)path([[0,-R-u*.03],[u*.012,-R],[0,-R+u*.03],[-u*.012,-R]],color);else block(color,0,-R,u*.002,u*.013)}
            if(i===2)path([[0,-R],[R,0],[0,R],[-R,0],[0,-R]],color,u*.002)
          })
        });break
      }
      case 'folio':{
        const x=landscape?w*.41:w*.065,y=h*.08,W=w-x-w*.065,H=h*(landscape?.84:.6)
        layer(()=>{c.beginPath();c.rect(x,y,W*enter,H);c.clip();draw(c,source,x,y,W,H,1+.06*p)})
        const Y=h*(landscape?.42:.758);block(a,w*.07,Y,w*.09*smooth((p-.16)/.18),.006*u)
        titleAt=[w*.07,Y+.088*u,w*(landscape?.30:.86)];caption=false;break
      }
      case 'scope':{
        photo();block(bg+'66',0,0,w,h);const y=h*enter,r=u*(.235+.28*(1-enter))
        if(enter<1){block(a+'44',0,y-.09*h,w,.09*h);block(a,0,y,w,.004*u)}
        for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){block(a,cx+i*r,cy+j*r,-i*.08*u,j*.006*u);block(a,cx+i*r,cy+j*r,i*.006*u,-j*.08*u)}
        for(let i=0;i<40;i++)block(i<40*enter?b:a+'55',w*(.08+i*.021),h*.078,.004*u,u*(i%5?.012:.028));break
      }
      case 'columns':{
        for(let i=0;i<5;i++)layer(()=>{const x=w*i/5,H=h*.74*smooth((p-.034*i)/.21);c.beginPath();c.rect(x,0,w/5-2*u/540,H);c.clip();photo(1+.07*p)})
        block(a,0,.74*h,w*enter,.017*h);caption=false;break
      }
      case 'print':{
        const j=Math.floor(p*12)/12
        for(const i of [-1,1])layer(()=>{c.translate(cx,cy);c.rotate(i*(.068+.17*(1-enter)));block(i<0?a:b,-w*.39+i*w*.06,-h*.38,w*.78,h*.76)})
        layer(()=>{c.translate(cx,cy);c.rotate(j<.1?-.15:j<.2?.07:-.025);block(surface,-w*.39,-h*.37,w*.78,h*.74);draw(c,source,-w*.37,-h*.35,w*.74,h*.70,1,.5,.5,true)})
        oval(w*.86,h*.19,u*.076*enter,u*.076*enter,a);break
      }
      case 'wash':case 'tide':{
        const wet=k==='wash',edge=[]
        for(let i=0;i<=120;i+=lite?3:1){
          const x=i/120,y=.04+.98*enter+.026*Math.sin(x*13+p*7)+.019*Math.sin(x*(wet?145:8)-p*9)+.045*Math.sin(x*5+p)
          edge.push(wet?[w*y,h*x]:[w*x,h*(1-y)])
        }
        layer(()=>{path(wet?[[0,0],...edge,[0,h]]:[[0,h],...edge,[w,h]]);photo(1+.05*p)})
        path(edge,a,u*.004)
        if(wet){block(a,w*.87,h*.11,u*.072,u*.08);block(bg,w*.87+.014*u,h*.11+.015*u,.044*u,.05*u);block(a,w*.87+.023*u,h*.11+.026*u,.026*u,.027*u)}
        else for(let i=1;i<=19;i++){const r=u*.006*(i%4+1);oval(w*((i*.618)%1),h*(1-((i*.17+p*.38)%1)),r,r,b+'99',.002*u)}
        break
      }
      case 'speed':{
        const x=w*(1.35*enter-.23);layer(()=>{path([[0,0],[x+w*.21,0],[x,h],[0,h]]);photo(1+.22*(1-enter)+.05*p)})
        for(let i=0;i<4;i++)path([[x+w*(.21+i*.042),0],[x+w*i*.042,h]],i%2?a:b,.025*w)
        for(let i=0;i<15;i++)block(i%2?a:b,w*(1.1-((p+i*.163)%1)*1.55),h*(i%2?.08+i*.006:.91+i*.004),w*.27,u*.004);break
      }
      case 'gate':{
        photo(1+.13*p);const H=h*(.49-.38*enter);block(bg,0,0,w,H);block(bg,0,h-H,w,H);titleAt=[w*.07,.938*h,.86*w];caption=false;break
      }
    }
    if(title&&caption!==null){
      const [x,y,max]=titleAt,size=u*(k==='burst'?.092:k==='gate'?.048:.061)
      layer(()=>{
        c.globalAlpha=caption?smooth((p-.055)/.14):smooth((p-.2)/.16)
        c.font=`${t.title.fontStyle??'normal'} ${t.title.fontWeight} ${size}px ${t.title.fontFamily}`;c.textBaseline='middle';c.textAlign='left'
        if('letterSpacing' in c)c.letterSpacing=t.title.letterSpacing
        const width=Math.min(c.measureText(title).width,max)
        if(k==='burst'){c.translate(x,y);c.rotate(-.08);c.lineJoin='round';c.lineWidth=.024*u;c.strokeStyle=ink;c.strokeText(title,0,0,max);c.fillStyle=surface;c.fillText(title,0,0,max)}
        else {if(caption)block(paper,x-.018*u,y-size*.76,width+.036*u,size*1.54);c.fillStyle=text;c.fillText(title,x,y,max)}
      })
    }
  })
}
