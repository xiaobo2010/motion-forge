import {styles,theme} from './themes.mjs'

const modelTau=2*Math.PI
const modelPoint=(r,a,z=0)=>[r*Math.cos(a),r*Math.sin(a),z]
const modelLoop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*modelTau/n,i))
const modelDisc=(r,n=48,a=0)=>modelLoop(n,t=>modelPoint(r,t+a))
const modelBox=(x,y,w,h,a=0)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[
  x+(u*w*Math.cos(a)-v*h*Math.sin(a))/2,y+(u*w*Math.sin(a)+v*h*Math.cos(a))/2])

function modelSeal(motif){
  const shapes=[]
  const add=(points,c=0,h=.04)=>shapes.push({points,c,h})
  const bar=(x,y,w,h,a=0,c=0)=>add(modelBox(x,y,w,h,a),c)
  const dot=(x,y,r,c=0,n=20)=>add(modelDisc(r,n).map(([u,v])=>[u+x,v+y]),c,.06)
  const spoke=(a,r,w,l,c=0)=>bar(r*Math.cos(a),r*Math.sin(a),l,w,a,c)
  const rays=(n,r,w,l,c=0,off=0)=>modelLoop(n,t=>spoke(t+off,r,w,l,c))
  const petals=(n,r,w,l,c=0)=>modelLoop(n,t=>add(modelLoop(12,a=>{
    const x=r+l*Math.cos(a),y=w*Math.sin(a)
    return [x*Math.cos(t)-y*Math.sin(t),x*Math.sin(t)+y*Math.cos(t)]
  }),c))
  const arc=(r,w,c=0,start=0,end=modelTau,n=24)=>{
    for(let i=0;i<n;i++){
      const a=start+(end-start)*i/n,b=a+(end-start)/n
      add([modelPoint(r-w,a),modelPoint(r,a),modelPoint(r,b),modelPoint(r-w,b)],c)
    }
  }
  const zig=(x,y,s,c=0)=>{for(let i=0;i<4;i++)bar(x+i*s,y,s*1.46,s*.28,i%2?-.78:.78,c)}
  switch(motif){
    case 'book': bar(-.04,0,.085,1.55,-.62);for(let i=0;i<4;i++)bar(i*.12-.13,i*.16-.06,.48,.11,.34,1);bar(.36,-.62,.81,.055);break
    case 'scope': arc(.57,.045);rays(4,.66,.08,.48,1);dot(0,0,.105);break
    case 'petal': petals(5,.41,.21,.38);dot(0,0,.2,1);break
    case 'armor': for(const s of [-1,1]){bar(s*.34,0,.26,1.32,-s*.42);bar(s*.64,.16,.1,.78,-s*.42,1)}dot(0,.28,.17,1,4);break
    case 'ticket': bar(0,.11,1.42,.85);for(const s of [-1,1]){bar(s*.33,.2,.52,.43,0,2);bar(s*.39,-.47,.1,.52,-s*.6,1)}break
    case 'sigil': arc(.82,.035);rays(8,.39,.055,.78,0,.39);dot(0,0,.35,1,4);dot(0,0,.18,2,4);break
    case 'eclipse': dot(0,0,.77,0,40);dot(.17,.09,.59,2,40);break
    case 'cel': rays(7,.45,.16,.82);dot(0,0,.44,1,7);bar(0,0,1.7,.105,.6,2);break
    case 'rule': bar(-.43,0,.35,1.46);bar(.23,.47,.85,.35);bar(.23,-.16,.85,.83,0,3);break
    case 'offset': bar(-.15,-.1,1.04,1.03,-.2,1);bar(.13,.1,1,1,.24);dot(.49,.48,.28,3);break
    case 'block': dot(-.32,.31,.39);bar(.39,.31,.53,.74,0,1);add([[-.74,-.63],[.65,-.63],[.65,-.12]],3);break
    case 'hard': bar(0,0,1.38,1.3);bar(0,0,.82,.75,0,2);bar(0,0,1.72,.23,.67);break
    case 'neon': for(let i=-2;i<=2;i++)bar(i%2?.16:-.16,i*.27,1.23,.17,.1,i%2?1:0);break
    case 'wash': arc(.77,.12,0,.52,5.96,32);dot(.54,-.47,.17,1);break
    case 'stamp': bar(0,0,1.34,1.34);bar(0,0,1.2,1.19,0,2);bar(0,0,.13,1);for(const s of [-1,1])bar(s*.23,s*.19,.52,.13);break
    case 'gilt': for(let i=-5;i<=5;i++)spoke(1.57+i*.27,.49,.065,.83-Math.abs(i)*.055);for(let i=0;i<3;i++)bar(0,-.13-i*.17,.35+i*.29,.11,0,1);break
    case 'chrome': rays(4,.38,.17,.94,0,.33);dot(0,0,.48,1,4);dot(0,0,.25,2,4);break
    case 'soft': petals(4,.35,.35,.39);dot(0,0,.33,1);break
    case 'press': for(const s of [-1,1])bar(0,.55*s,1.38,.07);bar(-.36,0,.58,.81);for(let i=-2;i<=2;i++)bar(.35,i*.18,.59,.08,0,1);break
    case 'halo': arc(.8,.07);arc(.54,.08,1);dot(0,0,.29);break
    case 'star': rays(4,.45,.06,.89);rays(4,.28,.09,.56,1,.785);dot(0,0,.27);break
    case 'leaf': bar(0,0,.05,1.51);for(const s of [-1,1])for(let i=0;i<3;i++)bar(s*.27,i*.37-.41,.59-i*.06,.19,s*.6,i%2);break
    case 'scan': for(const s of [-1,1])bar(-.29,s*.21,.66,.16,-s*.7);bar(.42,-.39,.58,.16,0,1);break
    case 'sticker': dot(-.28,.21,.42);dot(.28,.21,.42);add([[-.64,.02],[0,-.73],[.64,.02]]);dot(.39,.36,.1,2);break
    case 'grid': for(let i=-2;i<=2;i++){bar(i*.31,0,.034,1.39);bar(0,i*.31,1.39,.034)}bar(0,0,1.68,.07,.78,1);break
    case 'couture': for(const s of [-1,1]){bar(s*.22,0,.083,1.51,s*.29);bar(s*.42,.66,.4,.06,0,1)}dot(0,-.58,.17,1,4);break
    case 'stripe': for(let i=-3;i<=3;i++)bar(i*.21,0,.13,.32+Math.abs(Math.cos(i*1.3))*1.03,-.25,(i+3)%2);break
    case 'horizon': dot(0,.14,.59,1);for(let i=0;i<4;i++)bar(0,-i*.17,1.62-i*.15,.105,0,i%2?0:2);break
    case 'letterbox': bar(0,0,1.59,1.1);bar(0,0,1.44,.62,0,2);bar(0,0,.11,.72,-.49,1);break
    case 'dots': for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)dot(i*.45,j*.43,.14,(i+j+2)%2);zig(-.45,.08,.28,3);break
    case 'tide': for(let i=0;i<3;i++)arc(.49,.095,i%2,.28,2.86,12),shapes.slice(-12).forEach(p=>p.points.forEach(v=>v[1]-=.64-i*.38));break
    case 'riso': dot(-.18,.09,.57);dot(.18,-.09,.57,1);arc(.32,.06,2);break
    case 'rivet': dot(0,0,.83,0,6);dot(0,0,.52,2);dot(0,0,.37,1);bar(0,0,.68,.095,.7,3);break
    case 'hair': arc(.63,.04);dot(.45,.45,.115,1);break
    case 'race': for(let i=-1;i<2;i++)bar(i*.43,0,.26,1.23,-.4,i===1?1:0);break
    case 'stitch': for(let i=-2;i<=2;i++)for(const s of [-1,1])bar(i*.31,s*.27,.14,.42,s*.55,s>0?0:1);break
    case 'pixel': for(const [i,row] of ['01010','11111','10101','01110','10001'].entries())for(let j=0;j<5;j++)if(row[j]==='1')bar((j-2)*.3,(2-i)*.3,.288,.288);break
    case 'extrusion': for(let i=0;i<3;i++){const a=i*modelTau/3+.52;add([[0,0],modelPoint(.8,a),modelPoint(.8,a+1.047),modelPoint(.8,a+2.094)],i===2?3:i)}break
    case 'relief': petals(9,.46,.12,.4);petals(6,.21,.1,.19,2);dot(0,0,.13,1);break
    case 'crystal': for(let i=0;i<6;i++)add([[-.17,.11],modelPoint(.85,i*modelTau/6),modelPoint(.85,(i+1)*modelTau/6)],i%3);break
    case 'meniscus': dot(0,0,.78);dot(.02,-.03,.68,2);arc(.56,.09,1,.93,2.77,12);dot(.33,-.33,.12);break
    default: throw new RangeError(motif)
  }
  return shapes
}

function modelMesh(model,style,seal,colors){
  const data=[]
  let part=0
  const tri=(a,b,c,tint,gloss=.6,normals)=>{
    const [x,y,z]=b.map((v,i)=>v-a[i]),[u,v,w]=c.map((v,i)=>v-a[i])
    const normal=[y*w-z*v,z*u-x*w,x*v-y*u]
    const length=Math.hypot(...normal)
    if(length<1e-9)return
    for(const [i,p] of [a,b,c].entries())data.push(...p,...(normals?.[i]||normal.map(k=>k/length)),...colors[tint],gloss,part)
  }
  const bridge=(a,b,tint,gloss)=>a.forEach((p,i)=>{
    const j=(i+1)%a.length
    tri(p,a[j],b[j],tint,gloss);tri(p,b[j],b[i],tint,gloss)
  })
  const level=(points,z,s=1)=>points.map(([x,y])=>[x*s,y*s,z])
  const cap=(points,c,g)=>{for(let i=2;i<points.length;i++)tri(points[0],points[i-1],points[i],c,g)}
  const solid=(points,z,h,c,edge=c,g=.65,bevel=.025)=>{
    const base=level(points,z),mid=level(points,z+h*.78)
    const [cx,cy]=points.reduce(([a,b],[x,y])=>[a+x/points.length,b+y/points.length],[0,0])
    const top=points.map(([x,y])=>[x+(cx-x)*bevel,y+(cy-y)*bevel,z+h])
    cap(base,c,g);bridge(base,mid,edge,g);bridge(mid,top,edge,.98);cap(top,c,g)
  }
  const hoop=(r,w,z,c,n=96)=>{
    const path=[[r-w,-.65],[r,-.65],[r+w,0],[r,.65],[r-w,.65],[r-w*1.3,0]]
    const loops=path.map(([radius,h])=>level(modelDisc(radius,n),z+h*w))
    loops.forEach((p,i)=>bridge(p,loops[(i+1)%loops.length],c,.96))
  }
  const ball=(center,r,c)=>{
    const normal=(a,b)=>[Math.cos(a)*Math.cos(b),Math.sin(a)*Math.cos(b),Math.sin(b)]
    const surface=n=>n.map((v,i)=>center[i]+r*v)
    const face=(...ns)=>tri(...ns.map(surface),c,.91,ns)
    for(let k=-5;k<5;k++)modelLoop(20,a=>{
      const step=Math.PI/10,b=k*step
      const A=normal(a,b),B=normal(a+step,b),C=normal(a+step,b+step),D=normal(a,b+step)
      face(A,B,C);face(A,C,D)
    })
  }
  const angular=style.radius<6
  const gloss=style.font==='song'||style.motif==='book'?.22:angular?.55:.87
  const rounded=(w,h,r)=>Array.from({length:4},(_,k)=>{
    const a=k*Math.PI/2
    return Array.from({length:9},(_,i)=>[(w-r)*(k===0||k===3?1:-1)+r*Math.cos(a+i*Math.PI/16),(h-r)*(k<2?1:-1)+r*Math.sin(a+i*Math.PI/16)])
  }).flat()
  let scale,z
  if(model==='card'){
    const contour=rounded(.73,1.01,.045+style.radius*.006)
    solid(contour,-.106,.185,2,0,gloss,.045)
    solid(level(contour,0,.916),.079,.02,2,1,gloss)
    bridge(level(contour,.101,.89),level(contour,.101,.905),0,.99)
    for(const s of [-1,1]){
      solid(modelBox(0,s*.78,.73,.013),.102,.015,0)
      for(const k of [-1,1])solid(modelDisc(.042,4).map(([x,y])=>[x+k*.46,y+s*.78]),.103,.038,1)
    }
    if(style.motif==='stitch'||style.motif==='grid'||style.motif==='press')for(let i=-8;i<=8;i++)solid(modelBox(-.604,i*.094,.03,.053),.102,.02,0)
    scale=.57;z=.102
  }else if(model==='gem'){
    const n=angular?8:style.radius>15?16:12
    const ring=(r,z,a=0)=>level(modelDisc(r,n,a),z)
    const girdle=ring(.925,-.06),rim=ring(.925,.012),crown=ring(.728,.314,Math.PI/n),table=ring(.444,.485)
    for(let i=0;i<n;i++){
      const j=(i+1)%n
      tri(girdle[i],girdle[j],[0,0,-.99],i%3?0:1,1)
      tri(rim[i],rim[j],crown[i],i%3?1:0,1)
      tri(rim[j],crown[i],crown[j],i%2?0:3,.97)
      tri(crown[i],crown[j],table[j],i%2?1:0,1)
      tri(crown[i],table[i],table[j],i%3?0:2,.94)
    }
    bridge(girdle,rim,2,1);cap(table,2,.97);hoop(.401,.013,.49,1,n)
    scale=.41;z=.492
  }else{
    solid(modelDisc(.392),-.16,.32,2,0,.94,.08)
    hoop(.35,.02,.16,1)
    scale=.35;z=.162
    for(part=1;part<=3;part++){
      const r=.395+part*.205,c=part===2?1:0
      hoop(r,part===3?.033:.024,0,c,angular?48:96)
      if(part===3){
        hoop(r-.098,.009,0,1)
        modelLoop(style.font==='mono'?60:48,(a,i)=>{
          const [x,y]=modelPoint(r-.06,a)
          solid(modelBox(x,y,i%4?.034:.084,i%4?.011:.024,a),-.008,.028,i%4?c:1)
        })
      }
      for(const a of [0,Math.PI])ball(modelPoint(r,a),a?.046:.085,a?c:1)
    }
    part=0
  }
  seal.forEach(({points,c,h},i)=>solid(level(points,0,scale),z,h*scale+.006+i*.00055,c,c===2?0:c,gloss,.055))
  return new Float32Array(data)
}

const modelVertex=`
attribute vec3 pos,normal,color;
attribute vec2 props;
uniform vec2 fit;
uniform vec3 angle;
uniform float time;
varying vec3 N,P,C;
varying float gloss;
mat3 rot(vec3 a){
  vec3 c=cos(a),s=sin(a);
  return mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)*
    mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y)*
    mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x);
}
void main(){
  mat3 m=rot(angle);
  if(props.y>2.5)m*=rot(vec3(.18,.15,time*.32));
  else if(props.y>1.5)m*=rot(vec3(.89,.38*sin(time),-time*.81));
  else if(props.y>.5)m*=rot(vec3(-.36,.94,time*1.17));
  P=m*pos;
  N=m*normal;
  C=color;
  gloss=props.x;
  gl_Position=vec4(P.xy*fit*4.,-P.z,4.-P.z);
}`
const modelFragment=`
precision mediump float;
varying vec3 N,P,C;
varying float gloss;
uniform vec3 bounce;
void main(){
  vec3 V=normalize(vec3(0.,0.,4.)-P);
  vec3 n=normalize(N);
  if(dot(n,V)<0.)n=-n;
  vec3 L=normalize(vec3(-.67,.88,.75));
  vec3 R=reflect(-V,n);
  float edge=pow(1.-clamp(dot(n,V),0.,1.),3.);
  float key=max(dot(n,L),0.);
  float highlight=pow(max(dot(n,normalize(L+V)),0.),12.+gloss*76.);
  float strip=smoothstep(.86,.99,abs(R.x+.27*R.y));
  float sky=smoothstep(.24,.37,R.y)*(1.-smoothstep(.38,.86,R.y));
  float fill=.48*smoothstep(.42,.94,dot(n,V))*(1.-smoothstep(.0,.8,key));
  vec3 base=C*(.38+.65*key+.13*n.y+fill)+bounce*(.065+.17*edge);
  vec3 light=vec3(1.,.96,.88)*highlight*.76+vec3(.8,.91,1.)*(strip*.43+sky*.21+edge*.4);
  gl_FragColor=vec4(base+light*gloss,.76+.175*P.z);
}`

const modelFocus=`
precision mediump float;
uniform sampler2D frame;
uniform vec2 pixel;
void main(){
  vec2 uv=gl_FragCoord.xy*pixel;
  vec4 center=texture2D(frame,uv);
  if(center.a<.01){gl_FragColor=vec4(0.);return;}
  float blur=smoothstep(.05,.2,abs(center.a-.8));
  float cover=clamp(center.a/.58,0.,1.);
  float occlusion=0.;
  vec3 sum=center.rgb;
  float count=1.;
  for(int i=0;i<8;i++){
    float a=float(i)*.785398;
    vec2 dir=vec2(cos(a),sin(a));
    vec4 tap=texture2D(frame,uv+dir*blur*.006);
    float weight=step(.5,tap.a);
    sum+=tap.rgb*weight;count+=weight;
    float dz=texture2D(frame,uv+vec2(-.006,.008)+dir*.004).a-center.a;
    occlusion+=smoothstep(.004,.017,dz);
  }
  gl_FragColor=vec4(sum/count*(1.-.035*occlusion),cover);
}`

const modelSurfaces=new WeakMap()
function modelRenderer(canvas,build,bounce,scale){
  let surface=modelSurfaces.get(canvas)
  if(!surface){
    surface=canvas.ownerDocument.createElement('canvas')
    modelSurfaces.set(canvas,surface)
  }
  let gl
  try{gl=surface.getContext('webgl',{premultipliedAlpha:false,alpha:true,depth:true,antialias:true})}catch{return null}
  if(!gl||gl.isContextLost())return null
  const mesh=build(),count=mesh.length/11
  const release=[]
  const dispose=()=>{
    gl.useProgram(null)
    gl.bindBuffer(gl.ARRAY_BUFFER,null)
    gl.bindTexture(gl.TEXTURE_2D,null)
    for(const drop of release.splice(0))drop()
    surface.width=surface.height=1
  }
  function program(vertex,fragment){
    const p=gl.createProgram()
    release.push(()=>gl.deleteProgram(p))
    for(const [kind,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(kind)
      gl.shaderSource(shader,source);gl.compileShader(shader)
      gl.attachShader(p,shader);gl.deleteShader(shader)
    }
    gl.linkProgram(p)
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
    return p
  }
  function buffer(data){
    const b=gl.createBuffer()
    release.push(()=>gl.deleteBuffer(b))
    gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
    return b
  }
  try{
    const main=program(modelVertex,modelFragment)
    const focus=program('attribute vec2 xy;void main(){gl_Position=vec4(xy,0.,1.);}',modelFocus)
    const positions=buffer(mesh),screen=buffer(new Float32Array([-1,-1,3,-1,-1,3]))
    const texture=gl.createTexture()
    release.push(()=>gl.deleteTexture(texture))
    gl.bindTexture(gl.TEXTURE_2D,texture)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    for(const wrap of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,wrap,gl.CLAMP_TO_EDGE)
    const fields=['pos','normal','color','props'].map(name=>gl.getAttribLocation(main,name))
    const xy=gl.getAttribLocation(focus,'xy'),pixel=gl.getUniformLocation(focus,'pixel')
    const [angle,fit,time,tint]=['angle','fit','time','bounce'].map(name=>gl.getUniformLocation(main,name))
    function paint(ctx,size,t,rotation){
      if(gl.isContextLost())return false
      const n=Math.min(1536,Math.ceil(size))
      if(surface.width!==n||surface.height!==n)surface.width=surface.height=n
      gl.viewport(0,0,n,n)
      gl.enable(gl.DEPTH_TEST);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.useProgram(main);gl.bindBuffer(gl.ARRAY_BUFFER,positions)
      fields.forEach((id,i)=>{
        gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,i===3?2:3,gl.FLOAT,false,44,i*12)
      })
      gl.uniform3fv(angle,rotation);gl.uniform3fv(tint,bounce)
      gl.uniform2f(fit,scale,scale);gl.uniform1f(time,t)
      gl.drawArrays(gl.TRIANGLES,0,count)
      for(const id of fields)gl.disableVertexAttribArray(id)
      gl.bindTexture(gl.TEXTURE_2D,texture)
      gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGBA,0,0,n,n,0)
      gl.disable(gl.DEPTH_TEST);gl.useProgram(focus)
      gl.bindBuffer(gl.ARRAY_BUFFER,screen);gl.enableVertexAttribArray(xy)
      gl.vertexAttribPointer(xy,2,gl.FLOAT,false,0,0);gl.uniform2f(pixel,1/n,1/n)
      gl.drawArrays(gl.TRIANGLES,0,3);gl.disableVertexAttribArray(xy)
      ctx.drawImage(surface,-.5,-.5,1,1)
      return true
    }
    return {paint,dispose}
  }catch{dispose();return null}
}

function modelLite(ctx,model,seal,colors,t,[rx,ry,rz]){
  const [a,b,base,ink]=colors
  const path=(points,color)=>{
    ctx.beginPath()
    for(const [x,y] of points)ctx.lineTo(x,y)
    ctx.closePath();ctx.fillStyle=color;ctx.fill()
  }
  const ellipse=(x,y,w,h,color,line=0,angle=0)=>{
    ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,modelTau)
    if(line){ctx.strokeStyle=color;ctx.lineWidth=line;ctx.stroke()}
    else{ctx.fillStyle=color;ctx.fill()}
  }
  ctx.scale(.385,-.385);ctx.rotate(rz)
  let scale
  if(model==='card'){
    ctx.transform(Math.cos(ry),Math.sin(ry)*.1,0,Math.cos(rx),0,0)
    for(const [z,c] of [[-.075,b],[0,a],[.034,base]]){
      ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(-.72+z*.5,-1+z,1.44-z,2-z*2,.13);ctx.fill()
    }
    for(const s of [-1,1])path(modelBox(0,s*.78,.87,.025),a)
    scale=.6
  }else if(model==='gem'){
    const sway=Math.sin(t*.83),depth=.43+.05*Math.cos(t*.61)
    const rim=modelLoop(12,u=>[.95*Math.cos(u)+.08*sway*Math.sin(u),.17+depth*Math.sin(u)])
    const table=modelLoop(12,u=>[.46*Math.cos(u+.18*sway)-.06*sway,.22+.27*Math.sin(u+.18*sway)])
    const tip=[.18*sway,-.95]
    path([rim[6],tip,rim[0]],a)
    for(let i=6;i<12;i++)path([rim[i],rim[(i+1)%12],tip],i%3===0?ink:i%2?a:b)
    path(rim,b)
    for(let i=0;i<12;i++){
      const j=(i+1)%12
      path([rim[i],rim[j],table[i]],i%2?a:b)
      path([rim[j],table[j],table[i]],i%3?i%2?b:a:ink)
    }
    path(table,base);ctx.translate(-.06*sway,.22);scale=.29
  }else{
    ellipse(0,0,1,.95,a,.05)
    for(let i=0;i<3;i++){
      const angle=t*.35+i*1.1
      ellipse(0,0,.91,.32+i*.07,i%2?b:a,.024,angle)
      ellipse(...modelPoint(.91,angle).slice(0,2),.078,.078,i%2?a:b)
    }
    ellipse(0,0,.43,.43,a);ellipse(0,0,.4,.4,base);scale=.41
  }
  ctx.scale(scale,scale)
  for(const {points,c} of seal)path(points,colors[c])
}

export function createModel(canvas,{style='deco',palette,quality='full',model='orrery'}={}){
  if(!['card','gem','orrery'].includes(model)||!['full','lite'].includes(quality))throw new RangeError('Unknown model or quality')
  const {colors:{accent,alt,surface,ink},pace}=theme(style,palette)
  const direction=styles.find(item=>item.id===style)
  const seal=modelSeal(direction.motif),colors=[accent,alt,surface,ink]
  const ctx=canvas.getContext('2d')
  if(!ctx)throw new TypeError('Expected a 2D canvas')
  let gpu=null,disposed=false
  if(quality==='full'){
    const rgb=colors.map(hex=>hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255))
    gpu=modelRenderer(canvas,()=>modelMesh(model,direction,seal,rgb),rgb[1],model==='card'?.70:.77)
  }
  function draw(ms){
    if(disposed)return
    if(!Number.isFinite(ms))throw new TypeError('Expected finite milliseconds')
    const {width,height}=canvas,size=Math.min(width,height)
    if(!size)return
    const t=ms*.001/pace
    const rotation=model==='gem'?[-1+.25*Math.sin(t*.56),.28*Math.cos(t*.62),.26*Math.sin(t*.8)]:
      [.18+.21*Math.sin(t*.7),.58*Math.cos(t*.81),-.12+.14*Math.sin(t*.6)]
    ctx.save()
    try{
      ctx.resetTransform();ctx.clearRect(0,0,width,height)
      ctx.translate(width/2,height/2);ctx.scale(size,size)
      ctx.save();ctx.translate(0,.438);ctx.scale(.31-.018*Math.sin(t),.038)
      const shadow=ctx.createRadialGradient(0,0,0,0,0,1)
      shadow.addColorStop(0,'#09051655');shadow.addColorStop(1,'#09051600')
      ctx.fillStyle=shadow;ctx.fillRect(-1,-1,2,2);ctx.restore()
      ctx.translate(0,-.021-.016*Math.sin(t))
      if(gpu&&!gpu.paint(ctx,size,t,rotation)){gpu.dispose();gpu=null}
      if(!gpu)modelLite(ctx,model,seal,colors,t,rotation)
    }finally{ctx.restore()}
  }
  function dispose(){if(!disposed){disposed=true;gpu?.dispose();gpu=null}}
  return {draw,dispose,get backend(){return gpu?'webgl':'canvas2d'}}
}
