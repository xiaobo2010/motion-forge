import {theme} from './themes.mjs'

export const kitParts=Object.freeze(['card','button','badge','input','meter','tab','dialog','nav','table','skeleton','notice','page','chart'])

const FONT_BOOK='Georgia,"Source Han Serif SC","Songti SC",serif'
const FONT_SONG='"Songti SC","Noto Serif CJK SC",Georgia,serif'
const FONT_MONO='ui-monospace,SFMono-Regular,Consolas,"Courier New",monospace'
const FONT_NEO='"Helvetica Neue",Arial,"PingFang SC",sans-serif'
const FONT_ROUND='ui-rounded,"Arial Rounded MT Bold","PingFang SC",sans-serif'

const decl=obj=>Object.entries(obj).map(([k,v])=>`${k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())}:${v}`).join(';')
const hexRgb=h=>[1,3,5].map(k=>parseInt(h.slice(k,k+2),16))
const alpha=(h,a)=>`${h}${Math.round(Math.max(0,Math.min(1,a))*255).toString(16).padStart(2,'0')}`
const lum=h=>{
  const [r,g,b]=hexRgb(h).map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
  return .2126*r+.7152*g+.0722*b
}
const on=h=>lum(h)>Math.sqrt(.0525)-.05?'#000000':'#ffffff'
const mix=(a,b,t)=>{
  const A=hexRgb(a),B=hexRgb(b)
  return '#'+A.map((v,k)=>Math.round(v+(B[k]-v)*t).toString(16).padStart(2,'0')).join('')
}

const chamfer=(n=10)=>`polygon(${n}px 0,100% 0,100% calc(100% - ${n}px),calc(100% - ${n}px) 100%,0 100%,0 ${n}px)`
const bevel=(n=10)=>`polygon(${n}px 0,calc(100% - ${n}px) 0,100% 50%,calc(100% - ${n}px) 100%,${n}px 100%,0 50%)`
const diag=(ang,c,solid,step)=>`repeating-linear-gradient(${ang}deg,${c} 0 ${solid}px,transparent ${solid}px ${step}px)`
const dots=(c,r,step)=>`radial-gradient(${c} ${r}px,transparent ${r+.45}px) 0 0/${step}px ${step}px`
const hudTicks=(c,len=14,w=2)=>[
  `linear-gradient(${c},${c}) 0 0/${len}px ${w}px no-repeat`,
  `linear-gradient(${c},${c}) 0 0/${w}px ${len}px no-repeat`,
  `linear-gradient(${c},${c}) 100% 0/${len}px ${w}px no-repeat`,
  `linear-gradient(${c},${c}) 100% 0/${w}px ${len}px no-repeat`,
  `linear-gradient(${c},${c}) 0 100%/${len}px ${w}px no-repeat`,
  `linear-gradient(${c},${c}) 0 100%/${w}px ${len}px no-repeat`,
  `linear-gradient(${c},${c}) 100% 100%/${len}px ${w}px no-repeat`,
  `linear-gradient(${c},${c}) 100% 100%/${w}px ${len}px no-repeat`
].join(',')
const lace=c=>[
  `radial-gradient(circle at 50% 0,transparent 3px,${c} 3.6px 4.6px,transparent 5.2px) 0 0/14px 9px repeat-x`,
  `radial-gradient(circle at 50% 100%,transparent 3px,${c} 3.6px 4.6px,transparent 5.2px) 0 100%/14px 9px repeat-x`
].join(',')
const cornerSun=c=>[
  `repeating-conic-gradient(from 90deg at 0 0,${c} 0 5deg,transparent 5deg 14deg) 0 0/3.4em 3.4em no-repeat`,
  `repeating-conic-gradient(from 180deg at 100% 0,${c} 0 5deg,transparent 5deg 14deg) 100% 0/3.4em 3.4em no-repeat`
].join(',')
const rivets=(c,r=2,off=9)=>[
  `${off}px ${off}px`,`calc(100% - ${off}px) ${off}px`,
  `${off}px calc(100% - ${off}px)`,`calc(100% - ${off}px) calc(100% - ${off}px)`
].map(pos=>`radial-gradient(circle at ${pos},${c} ${r}px,transparent ${r+.6}px)`).join(',')

const SPECS=Object.freeze({
  claude:c=>({
    layout:'sidebar',nav:'line',table:'ledger',entry:'lift',chartShape:'2px 2px 0 0',
    chartTex:`linear-gradient(to bottom,${alpha(c.s,.3)} 0 3px,transparent 3px),linear-gradient(${c.i} 2px,transparent 2px)`,
    card:`border:1px solid ${alpha(c.i,.18)};border-left:4px solid ${c.a};border-radius:3px 14px 14px 3px;background:linear-gradient(180deg,${alpha(c.b,.05)},transparent 55%),${c.s};box-shadow:0 2px 14px ${alpha(c.i,.07)};padding:1.35em 1.45em 1.25em 1.3em`,
    railTone:alpha(c.a,.06),railEdge:`1px solid ${alpha(c.i,.15)}`,
    dialog:`border:1px solid ${alpha(c.i,.22)};border-top:4px solid ${c.a};border-radius:4px 4px 12px 12px;background:${c.s};box-shadow:0 18px 42px ${c.lo}`,
    notice:`border:1px solid ${alpha(c.i,.16)};border-left:3px solid ${c.b};border-radius:2px 10px 10px 2px;background:linear-gradient(90deg,${alpha(c.b,.09)},transparent 45%),${c.s}`,
    title:`font-family:${FONT_BOOK};font-weight:500;letter-spacing:-.01em;border-bottom:1px solid ${alpha(c.i,.16)};padding-bottom:.26em`,
    badge:`background:${alpha(c.a,.12)};color:${c.i};border:1px solid ${alpha(c.a,.42)};border-radius:3px;font-family:${FONT_BOOK};font-weight:600;letter-spacing:.08em;padding:.24em .55em`,
    img:`border-radius:6px;border:1px solid ${alpha(c.i,.16)}`,
    action:`border-radius:7px;border:1px solid ${alpha(c.i,.28)};font-family:${FONT_BOOK};font-weight:500;letter-spacing:.02em;padding-inline:1.2em`,
    button:`background:${c.a};color:${c.o};border-color:${c.a};box-shadow:0 2px 0 ${alpha(c.i,.22)}`,
    active:'translate:0 1px;box-shadow:none',
    mark:'width:.85em;height:2px;background:currentColor;rotate:-12deg',
    input:`${c.ruleLine};border-bottom:1.5px solid ${alpha(c.i,.5)};font-family:${FONT_BOOK};background:linear-gradient(to top,${alpha(c.a,.08)},transparent 30%)`,
    meter:`height:4px;border-radius:99px;background:${alpha(c.i,.14)}`,
    fill:`linear-gradient(90deg,${c.a},${mix(c.a,c.b,.45)})`,
    skel:`border-radius:4px;background-color:${alpha(c.i,.05)}`,
    pageRule:`height:2px;width:3.2em;background:linear-gradient(90deg,${c.a} 72%,${c.b} 72%);border-radius:2px`,
    liteCard:`border:1px solid ${alpha(c.i,.28)};border-left:4px solid ${c.a};border-radius:3px 14px 14px 3px`,
    backdrop:alpha(c.g,.64)
  }),
  'sci-fi':c=>({
    layout:'split-header',nav:'rail',table:'grid',entry:'scan',chartShape:'0',
    chartTex:`${diag(0,alpha(c.s,.55),1,6)},linear-gradient(180deg,${c.b} 0 4px,transparent 4px)`,
    card:`border:1px solid ${alpha(c.a,.48)};border-radius:0;clip-path:${chamfer(14)};background:${hudTicks(c.a,18,2)},linear-gradient(180deg,${alpha(c.a,.07)},transparent 42%),${c.s};box-shadow:inset 0 0 0 4px ${alpha(c.g,.55)},inset 0 0 0 5px ${alpha(c.a,.22)}`,
    splitEdge:`1px solid ${alpha(c.a,.32)}`,
    dialog:`border:1px solid ${c.a};border-radius:0;clip-path:${chamfer(16)};background:${hudTicks(c.b,20,2)},${c.s};box-shadow:0 0 0 1px ${alpha(c.a,.35)}`,
    notice:`border:1px solid ${alpha(c.a,.42)};border-radius:0;clip-path:${chamfer(9)};background:${hudTicks(c.b,10,2)},linear-gradient(90deg,${alpha(c.a,.12)},transparent 38%),${c.s}`,
    title:`font-family:${FONT_MONO};font-weight:700;letter-spacing:.06em;text-transform:uppercase;font-variant-numeric:tabular-nums;border-left:3px solid ${c.b};padding-left:.45em`,
    badge:`background:transparent;color:${c.i};border:1px solid ${c.a};border-left:5px solid ${c.b};border-radius:0;font-family:${FONT_MONO};letter-spacing:.1em;padding:.2em .6em;text-transform:uppercase`,
    img:`clip-path:${chamfer(10)};border:1px solid ${alpha(c.a,.6)};border-radius:0`,
    action:`border-radius:0;clip-path:${chamfer(7)};border:1px solid ${c.a};font-family:${FONT_MONO};font-weight:700;letter-spacing:.07em;text-transform:uppercase;background-image:linear-gradient(135deg,${alpha(c.b,.35)} 6px,transparent 6px)`,
    button:`background:${c.a};color:${c.o};border-color:${c.a}`,
    focus:'clip-path:none',
    mark:'width:.65em;height:.65em;border:1.5px solid currentColor;border-radius:50%;background:radial-gradient(currentColor 1.2px,transparent 1.8px)',
    input:`border-radius:0;border:1px solid ${alpha(c.a,.65)};border-right:5px solid ${c.b};font-family:${FONT_MONO};background:${alpha(c.g,.45)};font-variant-numeric:tabular-nums`,
    meter:`height:12px;border-radius:0;border:1px solid ${alpha(c.a,.7)};padding:2px;background:${alpha(c.g,.6)}`,
    fill:`repeating-linear-gradient(90deg,transparent 0 6px,${c.s} 6px 8px),linear-gradient(90deg,${c.a} 78%,${c.b} 78%)`,
    skel:`border:1px solid ${alpha(c.a,.28)};background-color:${alpha(c.g,.35)}`,
    pageRule:`height:3px;width:100%;background:linear-gradient(90deg,${c.a} 0 18%,transparent 18% 21%,${c.b} 21% 25%,${alpha(c.a,.35)} 25%)`,
    liteCard:`border:1px solid ${c.a};border-left:4px solid ${c.b};border-radius:0;clip-path:${chamfer(14)}`,
    backdrop:alpha('#020812',.78)
  }),
  shojo:c=>({
    layout:'centered-archive',nav:'pill',table:'soft',entry:'bloom',chartShape:'99px 99px 4px 4px',
    chartTex:`${dots(alpha(c.o,.62),1.1,8)},linear-gradient(180deg,${c.b} 0 5px,transparent 5px)`,
    card:`border:2px solid ${alpha(c.a,.55)};border-radius:2.2em .8em 2.2em .8em;background:${lace(alpha(c.a,.6))},radial-gradient(ellipse at 92% 6%,${alpha(c.b,.28)},transparent 50%),radial-gradient(ellipse at 4% 96%,${alpha(c.a,.16)},transparent 46%),${c.s};box-shadow:0 0 0 4px ${c.s},0 0 0 5px ${alpha(c.b,.55)},0 10px 24px ${alpha(c.a,.14)};padding:1.55em 1.35em`,
    dialog:`border:2px solid ${alpha(c.a,.62)};border-radius:2.4em .9em;background:${lace(alpha(c.b,.58))},${c.s};box-shadow:0 0 0 5px ${c.s},0 0 0 6px ${alpha(c.a,.5)}`,
    notice:`border:1.5px solid ${alpha(c.a,.5)};border-radius:1.6em .5em;background:radial-gradient(circle at 100% 0,${alpha(c.b,.22)},transparent 55%),${c.s}`,
    title:`font-family:${FONT_SONG};font-weight:500;text-align:center;letter-spacing:.08em;text-shadow:0 2px 0 ${alpha(c.a,.28)}`,
    badge:`background:${c.s};color:${c.i};border:1.5px solid ${c.a};border-radius:99px;padding:.28em 1.1em;font-family:${FONT_SONG};font-weight:600;box-shadow:0 2px 0 ${alpha(c.b,.45)}`,
    petal:`width:.75em;height:.75em;background:${c.a};clip-path:polygon(50% 0,63% 37%,100% 50%,63% 63%,50% 100%,37% 63%,0 50%,37% 37%)`,
    img:`border-radius:48% 48% 1.1em 1.1em/22% 22% 1.1em 1.1em;border:2px solid ${alpha(c.a,.7)};box-shadow:0 0 0 3px ${c.s},0 0 0 4px ${alpha(c.b,.55)}`,
    action:`border-radius:99px;border:1.5px solid ${alpha(c.a,.7)};font-family:${FONT_SONG};letter-spacing:.08em;padding-inline:1.25em;box-shadow:0 0 0 2px ${c.s},0 0 0 3px ${alpha(c.b,.6)}`,
    button:`background:linear-gradient(135deg,${c.a},${mix(c.a,c.b,.32)});color:${c.o};border-color:${c.s}`,
    mark:'width:.85em;height:.85em;background:currentColor;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%)',
    input:`border-radius:99px;border:1.5px dotted ${c.a};background:${alpha(c.b,.07)};padding-inline:1.15em;font-family:${FONT_SONG};text-align:center`,
    meter:`height:10px;border-radius:99px;border:1px solid ${alpha(c.a,.5)};padding:2px;background:${alpha(c.b,.12)}`,
    fill:`radial-gradient(${alpha(c.o,.75)} 1px,transparent 1.8px) 0 0/9px 100%,linear-gradient(90deg,${c.a},${c.b})`,
    skel:`border-radius:1.3em .5em;border:1px dashed ${alpha(c.a,.4)}`,
    pageRule:`height:4px;width:72%;margin-inline:auto;border-radius:99px;background:radial-gradient(circle at 50% 50%,${c.b} 0 4px,transparent 4.5px),linear-gradient(90deg,transparent,${alpha(c.a,.75)},transparent)`,
    liteCard:`border:2px solid ${c.a};border-radius:2.2em .8em 2.2em .8em`,
    backdrop:alpha(c.b,.34)
  }),
  mecha:c=>({
    layout:'sidebar',nav:'rail',table:'band',entry:'slide',chartShape:'0',
    chartTex:`${diag(120,alpha(c.s,.55),3,12)},linear-gradient(180deg,${c.b} 0 6px,transparent 6px)`,
    card:`border:2px solid ${c.i};border-inline-width:5px;border-radius:0;clip-path:${chamfer(15)};background:${diag(120,c.b,7,14)} right top/40% 10px no-repeat,linear-gradient(135deg,transparent 74%,${alpha(c.i,.18)} 74% calc(74% + 1.5px),${alpha(c.i,.05)} calc(74% + 1.5px)),${c.s};box-shadow:inset 0 0 0 5px ${c.g},inset 0 0 0 6px ${alpha(c.i,.5)};padding:1.35em 1.25em`,
    railTone:alpha(c.i,.08),railEdge:`2px solid ${c.b}`,
    dialog:`border:2px solid ${c.i};border-top:6px solid ${c.b};border-radius:0;clip-path:${chamfer(16)};background:${diag(120,c.b,6,12)} right top/34% 8px no-repeat,${c.s}`,
    notice:`border:2px solid ${c.i};border-left:7px solid ${c.b};border-radius:0;clip-path:${chamfer(8)};background:${diag(120,alpha(c.b,.22),6,12)} right bottom/30% 7px no-repeat,${c.s}`,
    title:`font-family:${FONT_MONO};font-weight:900;font-style:italic;letter-spacing:.04em;text-transform:uppercase;border-left:6px solid ${c.a};padding-left:.38em`,
    badge:`background:${c.b};color:${c.onB};border:0;border-radius:0;clip-path:${chamfer(6)};padding:.26em .75em;font-family:${FONT_MONO};font-weight:900;text-transform:uppercase;letter-spacing:.06em`,
    img:`clip-path:${chamfer(12)};border-inline:4px solid ${c.b};border-radius:0`,
    action:`border-radius:0;clip-path:${chamfer(6)};border:2px solid ${c.i};font-family:${FONT_MONO};font-weight:900;text-transform:uppercase;letter-spacing:.05em;box-shadow:inset 0 -4px 0 ${c.loSoft}`,
    button:`background:${c.a};color:${c.o};background-image:linear-gradient(135deg,${c.i} 7px,transparent 7px),linear-gradient(-45deg,${c.i} 7px,transparent 7px)`,
    active:`translate:0 2px;box-shadow:inset 0 2px 0 ${c.loSoft}`,
    focus:'clip-path:none',
    mark:'width:.9em;height:.9em;background:repeating-linear-gradient(118deg,currentColor 0 2px,transparent 2px 4.5px)',
    input:`border-radius:0;border:2px solid ${c.i};border-left:6px solid ${c.b};font-family:${FONT_MONO};box-shadow:inset 0 2px 0 ${alpha(c.i,.18)}`,
    meter:`height:15px;border-radius:0;border:2px solid ${c.i};padding:2px;background:${alpha(c.g,.6)}`,
    fill:`repeating-linear-gradient(118deg,transparent 0 9px,${c.s} 9px 12px),linear-gradient(90deg,${c.a},${c.b})`,
    skel:`border:2px solid ${alpha(c.i,.38)};background-color:${alpha(c.i,.04)}`,
    pageRule:`height:7px;width:100%;background:repeating-linear-gradient(120deg,${c.b} 0 8px,${c.i} 8px 16px)`,
    liteCard:`border:2px solid ${c.i};border-inline-width:5px;border-radius:0;clip-path:${chamfer(15)}`,
    backdrop:alpha('#070b10',.8)
  }),
  'after-school':c=>({
    layout:'ticket',nav:'ticket',table:'ledger',entry:'slide',chartShape:'6px 6px 0 0',
    chartTex:`linear-gradient(180deg,${c.b} 0 4px,${c.s} 4px 6px,transparent 6px),linear-gradient(180deg,transparent 55%,${alpha(c.b,.65)})`,
    card:`border:4px double ${alpha(c.i,.72)};border-top:5px solid ${c.b};border-radius:1.8em 1.8em .35em .35em;background:linear-gradient(173deg,transparent 24%,${alpha(c.i,.12)} 24% 25%,transparent 25%),linear-gradient(0deg,${alpha(c.b,.18)},transparent 32%),radial-gradient(ellipse at 90% 8%,${alpha(c.b,.3)},transparent 46%),${c.s};box-shadow:inset 0 -7px 0 ${alpha(c.i,.1)},0 7px 0 ${alpha(c.i,.2)}`,
    stubEdge:`2px dashed ${alpha(c.i,.46)}`,stubTone:alpha(c.b,.09),
    dialog:`border:4px double ${alpha(c.i,.72)};border-top:6px solid ${c.b};border-radius:1.6em 1.6em .4em .4em;background:linear-gradient(0deg,${alpha(c.b,.16)},transparent 28%),${c.s}`,
    notice:`border-block:2px dashed ${alpha(c.i,.55)};border-inline:4px solid ${c.b};border-radius:.3em;background:linear-gradient(90deg,${alpha(c.b,.16)},transparent 35%),${c.s}`,
    title:`font-family:${FONT_SONG};font-weight:500;letter-spacing:.08em`,
    badge:`border:0;border-radius:0;padding:.26em .95em;font-family:${FONT_SONG};letter-spacing:.08em;background:radial-gradient(circle at 0 50%,${c.s} 3px,transparent 3.5px) 0 50%/7px 10px no-repeat,radial-gradient(circle at 100% 50%,${c.s} 3px,transparent 3.5px) 100% 50%/7px 10px no-repeat,${c.a};color:${c.o}`,
    img:`border-radius:1.2em 1.2em .4em .4em;border:3px solid ${alpha(c.i,.55)};outline:1px solid ${c.s};outline-offset:-5px`,
    action:`font-family:${FONT_SONG};font-weight:600;letter-spacing:.08em;border-radius:.3em;border:1.5px solid ${alpha(c.i,.55)};box-shadow:0 3px 0 ${alpha(c.i,.34)}`,
    button:`background:${c.a};color:${c.o};border-color:${c.i}`,
    active:`translate:0 2px;box-shadow:0 1px 0 ${alpha(c.i,.34)}`,
    mark:'height:.85em;width:.55em;border-right:1.5px dashed currentColor;background:radial-gradient(circle at 25% 50%,currentColor 1.8px,transparent 2.4px)',
    input:`${c.ruleLine};border-bottom:1.5px dashed ${alpha(c.i,.65)};font-family:${FONT_SONG};background:linear-gradient(to top,${alpha(c.b,.14)},transparent 36%)`,
    meter:`height:6px;border-radius:99px;background:${alpha(c.i,.18)}`,
    fill:`linear-gradient(90deg,${c.a},${c.b})`,
    skel:`border-top:2px dashed ${alpha(c.i,.3)};border-bottom:2px dashed ${alpha(c.i,.3)}`,
    pageRule:`height:6px;width:100%;background:linear-gradient(${c.i} 0 1.5px,transparent 1.5px 4.5px,${c.b} 4.5px 6px)`,
    liteCard:`border:4px double ${c.i};border-top:5px solid ${c.b};border-radius:1.8em 1.8em .35em .35em`,
    backdrop:alpha(c.b,.38)
  }),
  grimoire:c=>({
    layout:'centered-archive',nav:'seal',table:'double',entry:'bloom',chartShape:'50% 50% 0 0 / 18px 18px 0 0',
    chartTex:`linear-gradient(90deg,transparent 47%,${alpha(c.o,.48)} 47% 53%,transparent 53%),linear-gradient(180deg,${c.b} 0 4px,transparent 4px)`,
    card:`border:4px double ${c.a};outline:1px solid ${alpha(c.b,.72)};outline-offset:4px;border-radius:4px;background:radial-gradient(circle,transparent 37%,${alpha(c.a,.28)} 38% 39.2%,transparent 40.2% 54%,${alpha(c.a,.34)} 55% 56.2%,transparent 57.2%) right -4.4em top -4.4em/13em 13em no-repeat,${c.s};isolation:isolate`,
    orbit:`position:absolute;z-index:-1;inset:0;border-radius:inherit;background:repeating-conic-gradient(${alpha(c.b,.42)} 0 1.2deg,transparent 1.2deg 6deg) right -1.4em top -1.4em/8.6em 8.6em no-repeat;mask:radial-gradient(transparent 57%,black 58% 68%,transparent 69%) right -1.4em top -1.4em/8.6em 8.6em no-repeat`,
    dialog:`border:4px double ${c.a};outline:1px solid ${c.b};outline-offset:4px;border-radius:4px;background:radial-gradient(circle at 100% 0,${alpha(c.b,.18)},transparent 45%),${c.s}`,
    notice:`border:3px double ${c.a};border-radius:4px;background:linear-gradient(90deg,${alpha(c.a,.12)},transparent 30%,transparent 70%,${alpha(c.b,.12)}),${c.s}`,
    title:`font-family:${FONT_BOOK};font-weight:600;text-align:center;letter-spacing:.08em`,
    badge:`${c.sealBorder};border-radius:0;padding:.24em 1.35em;font-family:${FONT_BOOK};letter-spacing:.12em;clip-path:polygon(0 50%,.7em 0,calc(100% - .7em) 0,100% 50%,calc(100% - .7em) 100%,.7em 100%)`,
    img:`border-radius:50% 50% 0 0/30% 30% 0 0;outline:3px double ${c.a};outline-offset:3px`,
    action:`border-radius:1.1em 0;border:3px double currentColor;font-family:${FONT_BOOK};letter-spacing:.09em;padding-inline:1.2em`,
    button:`background:${c.a};color:${c.o}`,
    focus:'clip-path:none',
    mark:'width:.55em;height:.55em;rotate:45deg;border:1.5px solid currentColor;outline:1px dotted currentColor;outline-offset:2px',
    input:`border:3px double ${alpha(c.a,.85)};border-radius:2px;font-family:${FONT_BOOK};background:${alpha(c.a,.06)};text-align:center`,
    meter:`border:1.5px solid ${c.b};padding:2px;height:11px;border-radius:2px;background:${alpha(c.g,.5)}`,
    fill:`linear-gradient(90deg,${c.a},${c.b},${c.a})`,
    skel:`border:3px double ${alpha(c.a,.42)}`,
    pageRule:`height:9px;width:68%;margin-inline:auto;background:linear-gradient(90deg,transparent,${c.a},${c.b},${c.a},transparent);clip-path:polygon(0 50%,45% 38%,50% 0,55% 38%,100% 50%,55% 62%,50% 100%,45% 62%)`,
    liteCard:`border:4px double ${c.a};outline:1px solid ${c.b};outline-offset:4px;border-radius:4px;isolation:isolate`,
    backdrop:alpha('#0b0618',.76)
  }),
  'shadow-play':c=>({
    layout:'dock',nav:'block',table:'band',entry:'veil',chartShape:'0 22px 0 0',
    chartTex:`linear-gradient(135deg,${alpha(c.s,.35)} 0 18%,transparent 18%),linear-gradient(${c.i},${c.i})`,
    card:`border-radius:0;border:1.5px solid ${c.i};border-left:10px solid ${c.i};box-shadow:6px 6px 0 ${c.i};background:radial-gradient(circle at calc(100% - 1.1em) 1.1em,${c.s} 1.25em,transparent 1.3em),radial-gradient(circle at calc(100% - 1.62em) 1.56em,${c.i} 1.3em,transparent 1.35em),${c.s}`,
    dockTone:alpha(c.i,.09),dockEdge:`2px solid ${c.i}`,
    dialog:`border-radius:0;border:2px solid ${c.i};border-left:12px solid ${c.i};box-shadow:10px 10px 0 ${c.i};background:${c.s}`,
    notice:`border-radius:0;border:1.5px solid ${c.i};border-left:9px solid ${c.i};background:linear-gradient(112deg,transparent 84%,${alpha(c.i,.14)} 84%),${c.s}`,
    title:`font-family:${FONT_SONG};font-weight:700;letter-spacing:.12em;padding-right:1.8em`,
    badge:`background:${c.i};color:${c.s};border-radius:0;font-family:${FONT_SONG};letter-spacing:.1em;padding:.24em 1.2em .24em .68em;mask:radial-gradient(circle at 100% 50%,transparent 5px,black 5.6px)`,
    img:'filter:grayscale(1) contrast(1.9);border-radius:0;clip-path:polygon(0 0,100% 0,100% 100%,24% 92%,0 100%)',
    action:`border-radius:0;border:1.5px solid ${c.i};font-family:${FONT_SONG};letter-spacing:.12em;padding-inline:1.1em`,
    button:`background:${c.i};color:${c.s}`,
    mark:'width:.95em;height:.95em;background:currentColor;border-radius:50%;mask:radial-gradient(circle at 72% 30%,transparent 43%,black 46%)',
    input:`${c.ruleLine};border-bottom:3px solid ${c.i};font-family:${FONT_SONG}`,
    meter:`height:7px;border-radius:0;background:${alpha(c.i,.18)}`,
    fill:`linear-gradient(${c.i},${c.i})`,
    skel:`border-left:8px solid ${alpha(c.i,.55)};border-radius:0`,
    pageRule:`height:2px;width:100%;background:linear-gradient(90deg,${c.i} 0 65%,transparent 65% 70%,${c.i} 70%)`,
    liteCard:`border:1.5px solid ${c.i};border-left:10px solid ${c.i};border-radius:0`,
    backdrop:alpha(c.i,.72)
  }),
  anime:c=>({
    layout:'poster-band',nav:'block',table:'band',entry:'punch',chartShape:'0',
    chartTex:`${dots(alpha(c.s,.55),1.2,5)},linear-gradient(162deg,${c.i} 9px,transparent 10px)`,
    card:`border:3px solid ${c.i};border-radius:0;box-shadow:5px 5px 0 ${c.i},8px 8px 0 ${c.b};background:linear-gradient(167deg,${c.a} 0 5px,transparent 5.5px calc(100% - 6px),${c.i} calc(100% - 5.5px)),${dots(alpha(c.i,.14),1,6)} right bottom/46% 38% no-repeat,${c.s}`,
    copyBar:`3px solid ${c.a}`,
    dialog:`border:3px solid ${c.i};border-radius:0;box-shadow:7px 7px 0 ${c.i},12px 12px 0 ${c.b};background:linear-gradient(170deg,${c.a} 0 6px,transparent 6.5px),${c.s}`,
    notice:`border:3px solid ${c.i};border-radius:0;box-shadow:4px 4px 0 ${c.b};background:linear-gradient(115deg,${alpha(c.a,.12)} 0 18%,transparent 18%),${c.s}`,
    title:`font-family:"Noto Sans CJK SC",Impact,${FONT_NEO};font-weight:900;font-style:italic;letter-spacing:-.02em;text-shadow:2px 2px 0 ${c.s},4px 4px 0 ${alpha(c.a,.58)}`,
    badge:`background:${c.i};color:${c.s};border:2px solid ${c.i};border-radius:0;transform:skew(-10deg) rotate(-2deg);font:italic 900 .86em/1.35 ${FONT_NEO};box-shadow:-3px 3px 0 ${c.a};padding:.22em .78em;margin-inline:3px`,
    img:`clip-path:polygon(0 6%,100% 0,100% 94%,0 100%);border-block:5px solid ${c.i};border-radius:0`,
    action:`border:3px solid ${c.i};border-radius:0;transform:skew(-6deg);font-weight:900;font-style:italic;box-shadow:3px 3px 0 ${c.i},5px 5px 0 ${c.b};padding-inline:.95em`,
    button:`background:${c.a};color:${c.o};background-image:repeating-conic-gradient(from 12deg,transparent 0 16deg,${alpha(c.o,.1)} 16deg 18deg)`,
    active:`translate:2px 2px;box-shadow:1px 1px 0 ${c.i}`,
    focus:'transform:none',
    input:`border:3px solid ${c.i};border-radius:0;box-shadow:3px 3px 0 ${c.a};font-weight:700`,
    meter:`height:14px;border:2px solid ${c.i};border-radius:0;transform:skew(-6deg)`,
    fill:`repeating-linear-gradient(112deg,transparent 0 10px,${c.s} 10px 13px)`,
    skel:`border:2px solid ${c.i}`,
    skelBg:dots(alpha(c.i,.12),1,7),
    pageRule:`height:9px;width:100%;background:repeating-linear-gradient(116deg,${c.i} 0 8px,${c.s} 8px 11px,${c.a} 11px 17px,transparent 17px 22px)`,
    liteCard:`border:3px solid ${c.i};border-radius:0`,
    backdrop:alpha(c.i,.68)
  }),
  swiss:c=>({
    layout:'masthead',nav:'line',table:'band',entry:'slide',chartShape:'0',
    chartTex:`linear-gradient(180deg,${c.i} 0 5px,${c.s} 5px 8px,transparent 8px)`,
    card:`border:0;border-top:8px solid ${c.i};border-bottom:2px solid ${c.i};border-radius:0;background:linear-gradient(90deg,${alpha(c.i,.12)} 1px,transparent 1px) 1.1em 0/1px 100% no-repeat,${c.s};padding:1.3em 1.25em 1.25em 1.55em`,
    headEdge:`2px solid ${c.i}`,footEdge:`1.5px solid ${alpha(c.i,.32)}`,
    dialog:`border:0;border-top:10px solid ${c.i};border-bottom:3px solid ${c.a};border-radius:0;background:${c.s};box-shadow:0 24px 60px ${c.lo}`,
    notice:`border:0;border-top:6px solid ${c.a};border-bottom:1px solid ${c.i};border-radius:0;background:${c.s}`,
    title:`font-family:${FONT_NEO};font-weight:900;letter-spacing:-.045em;line-height:1.05;text-align:start`,
    badge:`background:${c.i};color:${c.s};border:0;border-radius:0;font-family:${FONT_NEO};font-weight:800;letter-spacing:.08em;text-transform:uppercase;padding:.24em .65em`,
    img:`border-radius:0;border-top:4px solid ${c.a}`,
    action:`border:0;border-top:4px solid ${c.i};border-radius:0;justify-content:flex-start;min-width:min(7.2em,100%);font-family:${FONT_NEO};font-weight:800;letter-spacing:-.01em;padding:.6em .8em`,
    button:`background:${c.a};color:${c.o};border-top-color:${c.i}`,
    input:`${c.ruleLine};border-bottom:2.5px solid ${c.i};font-family:${FONT_NEO};font-weight:500`,
    meter:`height:8px;border-radius:0;background:${alpha(c.i,.16)}`,
    fill:`linear-gradient(90deg,${c.a} 0 92%,${c.i} 92%)`,
    skel:`border-top:4px solid ${alpha(c.i,.65)};border-radius:0`,
    pageRule:`height:7px;width:100%;background:linear-gradient(90deg,${c.i} 0 36%,${c.a} 36% 100%)`,
    liteCard:`border:0;border-top:8px solid ${c.i};border-bottom:2px solid ${c.i};border-radius:0`,
    backdrop:alpha(c.i,.6)
  }),
  postmodern:c=>({
    layout:'poster-band',nav:'block',table:'soft',entry:'punch',chartShape:'0 16px 0 10px',
    chartTex:`linear-gradient(135deg,${c.b} 10px,transparent 10px),${dots(alpha(c.o,.3),1,7)}`,
    card:`border:2.5px solid ${c.i};border-radius:0 1.4em 0 .6em;box-shadow:-6px 6px 0 ${c.a},6px -6px 0 ${c.b};background:linear-gradient(135deg,${alpha(c.b,.22)} 0 16px,transparent 16px) right top/42px 26px no-repeat,${c.s}`,
    copyBar:`4px solid ${c.b}`,
    dialog:`border:2.5px solid ${c.i};border-radius:0 1.6em 0 .8em;box-shadow:-8px 8px 0 ${c.a},8px -8px 0 ${c.b};background:${c.s}`,
    notice:`border:2px solid ${c.i};border-radius:.8em 0 .8em 0;box-shadow:5px 5px 0 ${c.b};background:${c.s}`,
    title:`font-family:${FONT_NEO};font-weight:900;letter-spacing:-.03em;box-shadow:inset 0 -.32em 0 ${alpha(c.b,.45)};display:block;width:fit-content;max-width:100%`,
    badge:`background:${c.b};color:${c.onB};border:2px solid ${c.i};border-radius:0 10px 0 10px;transform:rotate(3deg);box-shadow:2px 2px 0 ${c.i};font-weight:900;margin-inline:3px`,
    img:`border:2.5px solid ${c.i};border-radius:0 1.2em;box-shadow:5px 5px 0 ${c.a}`,
    action:`border:2.5px solid ${c.i};border-radius:0 1em 0 .5em;box-shadow:3px -3px 0 ${c.b};transform:rotate(-1.2deg);font-weight:900`,
    button:`background:${c.a};color:${c.o}`,
    focus:'transform:none',
    input:`border:2.5px solid ${c.i};border-radius:0 .8em 0 .4em;box-shadow:-3px 3px 0 ${c.a}`,
    meter:`height:13px;border:2px solid ${c.i};border-radius:0 8px;box-shadow:3px 3px 0 ${c.b}`,
    fill:`linear-gradient(125deg,${c.a} 60%,${c.b} 60%)`,
    skel:`border:2px solid ${c.i};border-radius:0 1em 0 .5em;box-shadow:4px 4px 0 ${alpha(c.b,.5)}`,
    pageRule:`height:10px;width:100%;background:linear-gradient(90deg,${c.b} 0 22%,transparent 22% 26%,${c.i} 26% 70%,${c.a} 70%);clip-path:polygon(0 30%,100% 0,100% 70%,0 100%)`,
    liteCard:`border:2.5px solid ${c.i};border-radius:0 1.4em 0 .6em`,
    backdrop:alpha(c.b,.42)
  }),
  bauhaus:c=>({
    layout:'sidebar',nav:'pill',table:'band',entry:'lift',chartShape:'36px 36px 0 0',
    chartTex:`linear-gradient(90deg,transparent 50%,${alpha(c.b,.75)} 50%)`,
    card:`border:2px solid ${c.i};border-left:14px solid ${c.b};border-radius:0;background:radial-gradient(circle at 100% 100%,${alpha(c.a,.2)} 0 40px,transparent 40.5px),${c.s};padding:1.25em`,
    railTone:alpha(c.b,.11),railEdge:`2px solid ${c.i}`,
    dialog:`border:2px solid ${c.i};border-left:16px solid ${c.a};border-radius:0;background:radial-gradient(circle at 100% 0,${alpha(c.b,.28)} 0 38px,transparent 38.5px),${c.s}`,
    notice:`border:2px solid ${c.i};border-left:12px solid ${c.b};border-radius:0;background:${c.s}`,
    title:`font-family:${FONT_NEO};font-weight:800;letter-spacing:-.04em;border-bottom:3px solid ${c.i};padding-bottom:.22em`,
    badge:`background:${c.b};color:${c.onB};border:0;border-radius:99px 99px 0 0;padding:.3em .78em .2em;font-weight:800;letter-spacing:.04em`,
    img:`border-radius:0 3em 0 0;border:2px solid ${c.i}`,
    action:`border:2px solid ${c.i};border-radius:0 99px 99px 0;font-weight:800;padding-inline:1.15em`,
    button:`background:${c.a};color:${c.o}`,
    mark:'width:.85em;height:.85em;border-radius:50%;background:currentColor',
    input:`border:2px solid ${c.i};border-left:9px solid ${c.b};border-radius:0`,
    meter:`height:14px;border:2px solid ${c.i};border-radius:0;border-right:12px solid ${c.b}`,
    fill:`linear-gradient(90deg,${c.a},${c.a})`,
    skel:`border-left:12px solid ${alpha(c.b,.55)};border-radius:0`,
    pageRule:`height:12px;width:62%;background:linear-gradient(90deg,${c.b} 0 30%,${c.i} 30% 62%,${c.a} 62%)`,
    liteCard:`border:2px solid ${c.i};border-left:14px solid ${c.b};border-radius:0`,
    backdrop:alpha(c.i,.62)
  }),
  brutalist:c=>({
    layout:'panel-grid',nav:'block',table:'grid',entry:'punch',chartShape:'0',
    chartTex:`linear-gradient(180deg,${c.i} 0 8px,transparent 8px)`,
    card:`border:4px solid ${c.i};border-radius:0;box-shadow:6px 6px 0 ${c.a};background:${c.s};padding:.95em`,
    cellEdge:`2.5px solid ${c.i}`,cellTone:alpha(c.i,.04),
    dialog:`border:4px solid ${c.i};border-radius:0;box-shadow:10px 10px 0 ${c.a};background:${c.s}`,
    notice:`border:3px solid ${c.i};border-radius:0;box-shadow:5px 5px 0 ${c.i};background:${c.s}`,
    title:`font-family:${FONT_MONO};font-weight:900;letter-spacing:-.04em;text-transform:uppercase;line-height:1.08`,
    badge:`background:${c.i};color:${c.s};border:2px solid ${c.i};border-radius:0;font-family:${FONT_MONO};font-weight:900;box-shadow:3px 3px 0 ${c.a};text-transform:uppercase;padding:.22em .62em`,
    img:`border:4px solid ${c.i};border-radius:0;box-shadow:5px 5px 0 ${c.b}`,
    action:`border:3px solid ${c.i};border-radius:0;box-shadow:3px 3px 0 ${c.i};font-family:${FONT_MONO};font-weight:900;text-transform:uppercase`,
    button:`background:${c.a};color:${c.o}`,
    active:`translate:2px 2px;box-shadow:1px 1px 0 ${c.i}`,
    input:`border:3px solid ${c.i};border-radius:0;font-family:${FONT_MONO};font-weight:700`,
    meter:`height:18px;border:3px solid ${c.i};border-radius:0;background:${c.s}`,
    fill:`linear-gradient(90deg,${c.a},${c.a})`,
    skel:`border:3px solid ${c.i};border-radius:0`,
    pageRule:`height:10px;width:100%;background:${c.i};box-shadow:0 4px 0 ${c.a}`,
    liteCard:`border:4px solid ${c.i};border-radius:0`,
    backdrop:alpha(c.i,.76)
  }),
  cyberpunk:c=>({
    layout:'split-header',nav:'rail',table:'band',entry:'scan',chartShape:'0',
    chartTex:`linear-gradient(180deg,${c.b} 0 14%,transparent 14% 22%,${c.s} 22% 26%,transparent 26%)`,
    card:`border:1px solid ${alpha(c.a,.5)};border-bottom:3px solid ${c.a};border-right:3px solid ${c.b};border-radius:0;clip-path:${chamfer(12)};background:repeating-linear-gradient(0deg,transparent 0 4px,${alpha(c.a,.05)} 4px 5px),${c.s}`,
    splitEdge:`1px solid ${alpha(c.b,.45)}`,
    dialog:`border:1px solid ${c.a};border-bottom:4px solid ${c.b};border-right:4px solid ${c.a};border-radius:0;clip-path:${chamfer(14)};background:${c.s}`,
    notice:`border:1px solid ${alpha(c.b,.55)};border-left:5px solid ${c.a};border-bottom:2px solid ${c.b};border-radius:0;clip-path:${chamfer(8)};background:repeating-linear-gradient(0deg,transparent 0 5px,${alpha(c.b,.05)} 5px 6px),${c.s}`,
    title:`font-family:${FONT_MONO};font-weight:900;letter-spacing:.03em;text-transform:uppercase;text-shadow:2px 0 0 ${alpha(c.a,.75)},-2px 0 0 ${alpha(c.b,.75)}`,
    badge:`background:${c.b};color:${c.onB};border:0;border-radius:0;clip-path:polygon(7px 0,100% 0,calc(100% - 7px) 100%,0 100%);font-family:${FONT_MONO};font-weight:900;padding:.22em .9em;text-transform:uppercase`,
    img:`clip-path:${chamfer(10)};border-bottom:3px solid ${c.b};border-radius:0`,
    action:`border-radius:0;border:1.5px solid ${c.a};border-bottom:3px solid ${c.b};box-shadow:2px 0 0 ${alpha(c.b,.65)},-2px 0 0 ${alpha(c.a,.65)};font-family:${FONT_MONO};font-weight:900;text-transform:uppercase`,
    button:`background:${c.a};color:${c.o}`,
    input:`border-radius:0;border:1.5px solid ${c.b};box-shadow:inset 0 -2px 0 ${c.a};font-family:${FONT_MONO}`,
    meter:`height:10px;border-radius:0;border:1px solid ${alpha(c.b,.7)};background:${alpha(c.g,.55)}`,
    fill:`linear-gradient(90deg,${c.a} 80%,${c.b} 80%)`,
    skel:`border-left:4px solid ${c.b};border-right:4px solid ${c.a}`,
    skelBg:diag(0,alpha(c.b,.09),1,5),
    pageRule:`height:4px;width:100%;background:linear-gradient(90deg,${c.a} 0 42%,${c.b} 42% 82%,transparent 82% 86%,${c.a} 86%)`,
    liteCard:`border:1px solid ${c.a};border-bottom:3px solid ${c.a};border-right:3px solid ${c.b};border-radius:0;clip-path:${chamfer(12)}`,
    backdrop:alpha('#070416',.82)
  }),
  wabi:c=>({
    layout:'sidebar',nav:'line',table:'ledger',entry:'veil',chartShape:'8px 1px 4px 1px',
    chartTex:`linear-gradient(174deg,${alpha(c.i,.38)} 5px,transparent 6px)`,
    card:`border:1px solid ${alpha(c.b,.26)};border-bottom:1.5px solid ${alpha(c.b,.65)};border-radius:2px 14px 4px 12px;background:radial-gradient(ellipse at 92% 94%,${alpha(c.b,.09)},transparent 56%),${c.s};padding:1.5em 1.4em`,
    railTone:'transparent',railEdge:`1px solid ${alpha(c.b,.38)}`,
    dialog:`border:1px solid ${alpha(c.b,.35)};border-bottom:2px solid ${alpha(c.b,.7)};border-radius:3px 16px 4px 14px;background:${c.s}`,
    notice:`border:0;border-left:2px solid ${alpha(c.b,.75)};border-bottom:1px solid ${alpha(c.i,.12)};border-radius:1px 10px 2px 6px;background:${c.s}`,
    title:`font-family:${FONT_SONG};font-weight:400;letter-spacing:.12em;line-height:1.3`,
    badge:`background:transparent;color:${c.i};border:0;border-bottom:1.5px solid ${c.a};border-radius:0;font-family:${FONT_SONG};font-weight:400;letter-spacing:.14em;padding:.14em .2em`,
    img:'border-radius:3px 18px 4px 12px;filter:saturate(.85)',
    action:`border:1px solid ${alpha(c.i,.28)};border-radius:2px 10px 3px 8px;font-family:${FONT_SONG};font-weight:400;letter-spacing:.14em;padding-inline:1.2em`,
    button:`background:${c.a};color:${c.o};border-color:${c.a}`,
    input:`${c.ruleLine};border-bottom:1px solid ${alpha(c.b,.8)};font-family:${FONT_SONG}`,
    meter:`height:2px;border-radius:99px;background:${alpha(c.i,.15)}`,
    fill:`linear-gradient(90deg,${c.b},${c.a})`,
    skel:`border-bottom:1px solid ${alpha(c.b,.45)};border-radius:2px 10px`,
    pageRule:`height:1.5px;width:36%;background:linear-gradient(90deg,${alpha(c.i,.65)},${alpha(c.b,.45)},transparent)`,
    liteCard:`border:1px solid ${alpha(c.b,.45)};border-radius:2px 14px 4px 12px`,
    backdrop:alpha(c.g,.68)
  }),
  ink:c=>({
    layout:'split-header',nav:'seal',table:'ledger',entry:'lift',chartShape:'70% 15% 30% 5% / 8px 3px 6px 4px',
    chartTex:`linear-gradient(180deg,${alpha(c.i,.55)} 0 18%,transparent 65%)`,
    card:`border:1px solid ${alpha(c.i,.3)};border-block:2.5px solid ${alpha(c.i,.78)};border-radius:2px;background:linear-gradient(90deg,${alpha(c.i,.08)} 1px,transparent 1px) 10px 0/1px 100% no-repeat,radial-gradient(ellipse at 95% 6%,${alpha(c.i,.08)},transparent 44%),${c.s};padding:1.45em 1.35em 1.35em 1.65em`,
    splitEdge:`1px solid ${alpha(c.i,.24)}`,
    dialog:`border-block:3px solid ${c.i};border-inline:1px solid ${alpha(c.i,.3)};border-radius:2px;background:${c.s}`,
    notice:`border:1px solid ${alpha(c.i,.22)};border-left:4px solid ${c.a};border-radius:1px;background:linear-gradient(90deg,${alpha(c.a,.08)},transparent 32%),${c.s}`,
    title:`font-family:${FONT_SONG};font-weight:600;letter-spacing:.13em;line-height:1.25`,
    badge:`${c.sealBorder};border-radius:2px;transform:rotate(-3deg);font-family:${FONT_SONG};font-weight:700;letter-spacing:.14em;padding:.24em .62em;margin-inline:3px`,
    img:`border-radius:1px;border:1px solid ${alpha(c.i,.42)};outline:1px solid ${alpha(c.i,.2)};outline-offset:4px`,
    action:`${c.sealBorder};border-radius:2px;font-family:${FONT_SONG};font-weight:600;letter-spacing:.14em;padding:.5em .95em`,
    button:`background:${c.a};color:${c.o}`,
    mark:`width:.55em;height:.55em;border:1.5px solid currentColor;border-radius:1px;background:currentColor;box-shadow:inset 0 0 0 1.5px ${c.s}`,
    input:`${c.ruleLine};border-bottom:1.5px solid ${c.i};font-family:${FONT_SONG}`,
    meter:`height:5px;border-radius:70% 15% 45% 15%;background:${alpha(c.i,.18)}`,
    fill:`linear-gradient(90deg,${c.i},${c.a})`,
    skel:`border-block:1px solid ${alpha(c.i,.3)}`,
    pageRule:`height:4px;width:2.6em;border-radius:60% 20%;background:${c.a}`,
    liteCard:`border:1px solid ${alpha(c.i,.4)};border-block:2.5px solid ${c.i};border-radius:2px`,
    backdrop:alpha(c.i,.64)
  }),
  deco:c=>({
    layout:'centered-archive',nav:'seal',table:'double',entry:'bloom',chartShape:'0',
    chartTex:`repeating-linear-gradient(90deg,${alpha(c.o,.42)} 0 1.5px,transparent 1.5px 6px),linear-gradient(180deg,${c.b} 0 4px,transparent 4px)`,
    card:`border:5px double ${c.a};outline:1px solid ${alpha(c.b,.6)};outline-offset:-9px;border-radius:0;background:${cornerSun(alpha(c.b,.22))},${c.s};padding:1.65em 1.45em`,
    dialog:`border:5px double ${c.a};outline:1px solid ${alpha(c.b,.6)};outline-offset:-9px;border-radius:0;background:${cornerSun(alpha(c.b,.18))},${c.s}`,
    notice:`border:4px double ${c.a};border-radius:0;background:${c.s}`,
    title:`font-family:${FONT_BOOK};font-weight:600;text-align:center;letter-spacing:.14em;text-transform:uppercase`,
    badge:`${c.sealBorder};border-radius:0;clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,10px 100%,0 50%);padding:.24em 1.25em;font-family:${FONT_BOOK};letter-spacing:.14em;text-transform:uppercase`,
    img:`border-radius:0;border:4px double ${c.a}`,
    action:'border:3px double currentColor;border-radius:0;font-family:Georgia,"Source Han Serif SC","Songti SC",serif;letter-spacing:.13em;text-transform:uppercase;padding-inline:1.2em',
    button:`background:${c.a};color:${c.o}`,
    focus:'clip-path:none',
    mark:'width:.95em;height:.75em;background:repeating-conic-gradient(from -45deg at 50% 100%,currentColor 0 7deg,transparent 7deg 18deg);clip-path:polygon(0 0,100% 0,50% 100%)',
    input:`border:3px double ${c.a};border-radius:0;text-align:center;font-family:${FONT_BOOK}`,
    meter:`height:10px;border:1.5px solid ${c.a};padding:2px;border-radius:0`,
    fill:`linear-gradient(90deg,${c.b},${c.a},${c.b})`,
    skel:`border:3px double ${alpha(c.a,.45)}`,
    pageRule:`height:3px;width:100%;background:linear-gradient(90deg,transparent,${c.b} 20%,${c.a} 50%,${c.b} 80%,transparent)`,
    liteCard:`border:5px double ${c.a};border-radius:0`,
    backdrop:alpha('#0d0b08',.78)
  }),
  y2k:c=>({
    layout:'dock',nav:'pill',table:'soft',entry:'punch',chartShape:'99px',
    chartTex:`linear-gradient(105deg,transparent 14%,${c.hiStrong} 36%,transparent 48%,${c.loSoft})`,
    card:`border:3px double ${c.i};border-radius:28px;background:linear-gradient(180deg,${alpha(c.b,.22)} 0,transparent 42%),linear-gradient(135deg,${c.hi} 0 18%,transparent 44%),${c.s};box-shadow:inset 0 4px 0 ${c.hiStrong},inset 0 -6px 12px ${alpha(c.b,.24)},0 5px 0 ${c.i}`,
    dockTone:alpha(c.b,.14),dockEdge:`2px double ${alpha(c.i,.6)}`,
    dialog:`border:3px double ${c.i};border-radius:28px;background:linear-gradient(180deg,${alpha(c.b,.2)},transparent 38%),${c.s};box-shadow:inset 0 4px 0 ${c.hiStrong},0 8px 0 ${c.i}`,
    notice:`border:2.5px double ${c.i};border-radius:22px;background:linear-gradient(180deg,${c.hi},transparent 48%),${c.s};box-shadow:0 4px 0 ${c.i}`,
    title:`font-family:${FONT_NEO};font-weight:900;font-style:italic;letter-spacing:-.05em;text-shadow:0 2px 0 ${c.hiStrong}`,
    badge:`background-image:${c.chrome};background-color:${c.a};color:${c.o};border:2px solid ${c.i};border-radius:99px;font-style:italic;font-weight:900;padding:.24em .9em;box-shadow:0 2px 0 ${c.i}`,
    img:`border-radius:22px;border:3px double ${c.i}`,
    action:`font-style:italic;font-weight:900;border-radius:99px;border:2px solid ${c.i};background-image:${c.chrome};box-shadow:inset 0 2px 1px ${c.hiStrong},0 3px 0 ${c.i};padding-inline:1.15em`,
    button:`background-color:${c.a};color:${c.o}`,
    active:`translate:0 2px;box-shadow:inset 0 2px 5px ${c.loSoft},0 1px 0 ${c.i}`,
    input:`border-radius:99px;border:3px double ${c.i};box-shadow:inset 0 3px 6px ${alpha(c.b,.34)};padding-inline:1.05em`,
    meter:`height:14px;border-radius:99px;border:2px solid ${c.i};background:${alpha(c.b,.2)}`,
    fill:c.chrome,
    skel:`border-radius:18px;border:2px solid ${alpha(c.i,.38)}`,
    pageRule:`height:8px;width:100%;border-radius:99px;background:${c.chrome},${c.a};border:1.5px solid ${c.i}`,
    liteCard:`border:3px double ${c.i};border-radius:28px`,
    backdrop:alpha(c.b,.36)
  }),
  soft:c=>({
    layout:'dock',nav:'pill',table:'soft',entry:'bloom',chartShape:'99px',
    chartTex:`linear-gradient(180deg,${c.hiStrong} 0,transparent 14px 78%,${c.loSoft})`,
    card:`border:0;border-radius:26px;background:${c.s};box-shadow:inset 2px 4px 0 ${c.hi},inset -2px -7px 0 ${alpha(c.a,.14)},0 12px 26px ${alpha(c.i,.14)}`,
    dockTone:alpha(c.i,.05),dockEdge:`1px solid ${alpha(c.i,.1)}`,
    dialog:`border:0;border-radius:28px;background:${c.s};box-shadow:inset 2px 4px 0 ${c.hi},inset -2px -7px 0 ${alpha(c.a,.14)},0 18px 42px ${c.lo}`,
    notice:`border:0;border-radius:20px;background:${c.s};box-shadow:inset 1px 3px 0 ${c.hi},inset -1px -4px 0 ${alpha(c.b,.18)},0 6px 14px ${alpha(c.i,.1)}`,
    title:`font-family:${FONT_ROUND};font-weight:800;letter-spacing:-.01em`,
    badge:`border:0;border-radius:99px;padding:.3em .95em;font-family:${FONT_ROUND};font-weight:800;box-shadow:inset 0 2px 0 ${c.hi},inset 0 -3px 0 ${c.loSoft},0 3px 8px ${alpha(c.a,.25)}`,
    img:`border-radius:20px;box-shadow:0 6px 16px ${alpha(c.i,.14)}`,
    action:`border:0;border-radius:99px;font-family:${FONT_ROUND};font-weight:800;padding-inline:1.2em;box-shadow:inset 0 3px 0 ${c.hi},inset 0 -4px 0 ${c.loSoft},0 4px 0 ${alpha(c.i,.2)}`,
    button:`background:${c.a};color:${c.o}`,
    active:`translate:0 2px;box-shadow:inset 0 3px 6px ${c.loSoft},inset 0 -2px 0 ${c.hi}`,
    input:`border:0;border-radius:18px;box-shadow:inset 0 3px 8px ${alpha(c.i,.22)},inset 0 -2px 0 ${c.hi};padding-inline:1em`,
    meter:`height:14px;border-radius:99px;box-shadow:inset 0 3px 5px ${alpha(c.i,.22)};background:${alpha(c.i,.09)}`,
    fill:`linear-gradient(180deg,${c.hi},transparent 50%,${c.loSoft})`,
    skel:`border-radius:18px;box-shadow:inset 0 2px 5px ${alpha(c.i,.12)}`,
    pageRule:`height:8px;width:48%;border-radius:99px;background:linear-gradient(90deg,${c.a},${c.b});box-shadow:inset 0 2px 0 ${c.hi}`,
    liteCard:`border:2px solid ${alpha(c.i,.2)};border-radius:26px`,
    backdrop:alpha(c.i,.34)
  }),
  letterpress:c=>({
    layout:'masthead',nav:'line',table:'double',entry:'lift',chartShape:'0',
    chartTex:`${diag(55,alpha(c.s,.48),1,5)},linear-gradient(180deg,${c.i} 0 3px,transparent 3px)`,
    card:`border-block:5px double ${c.i};border-inline:1px solid ${alpha(c.i,.28)};border-radius:0;background:repeating-linear-gradient(90deg,transparent 0 calc(50% - .5px),${alpha(c.i,.07)} calc(50% - .5px) 50%,transparent 50%),${c.s}`,
    headEdge:`3px double ${c.i}`,footEdge:`1.5px solid ${alpha(c.i,.55)}`,
    dialog:`border-block:6px double ${c.i};border-inline:1px solid ${alpha(c.i,.35)};border-radius:0;background:${c.s}`,
    notice:`border-block:3px double ${c.i};border-inline:1px solid ${alpha(c.i,.24)};border-radius:0;background:${c.s}`,
    title:`font-family:${FONT_BOOK};font-weight:800;letter-spacing:-.025em`,
    badge:`background:${c.s};color:${c.i};border:1.5px solid ${c.i};border-radius:0;font-family:${FONT_MONO};font-size:.75em;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:.2em .6em`,
    img:`filter:grayscale(1) contrast(1.1);border-radius:0;border:1px solid ${c.i}`,
    action:`border:0;border-block:4px double currentColor;border-radius:0;font-family:${FONT_BOOK};font-weight:800;text-transform:uppercase;letter-spacing:.08em;padding:.5em 1.05em`,
    button:`background:${c.i};color:${c.s}`,
    input:`${c.ruleLine};border-bottom:4px double ${c.i};font-family:${FONT_BOOK}`,
    meter:`height:4px;border-radius:0;background:${alpha(c.i,.2)}`,
    fill:`linear-gradient(${c.i},${c.i})`,
    skel:`border-block:2px double ${alpha(c.i,.42)}`,
    skelBg:diag(55,alpha(c.i,.06),1,6),
    pageRule:`height:5px;width:100%;border-block:1.5px solid ${c.i};background:transparent`,
    liteCard:`border-block:5px double ${c.i};border-inline:1px solid ${alpha(c.i,.4)};border-radius:0`,
    backdrop:alpha(c.i,.68)
  }),
  dream:c=>({
    layout:'centered-archive',nav:'pill',table:'soft',entry:'veil',chartShape:'50% 50% 6px 6px / 20px 20px 6px 6px',
    chartTex:`radial-gradient(ellipse at 50% 8%,${alpha(c.o,.72)},transparent 72%)`,
    card:`border:1px solid ${alpha(c.a,.46)};border-radius:30px;background:radial-gradient(ellipse at 92% 6%,${alpha(c.a,.34)},transparent 52%),radial-gradient(ellipse at 8% 92%,${alpha(c.b,.28)},transparent 54%),${c.s};box-shadow:0 12px 34px ${alpha(c.a,.18)},inset 0 1px 0 ${c.hi}`,
    dialog:`border:1px solid ${alpha(c.a,.5)};border-radius:32px;background:radial-gradient(ellipse at 85% 10%,${alpha(c.b,.28)},transparent 55%),${c.s};box-shadow:0 16px 46px ${alpha(c.a,.28)}`,
    notice:`border:1px solid ${alpha(c.b,.45)};border-radius:24px;background:radial-gradient(ellipse at 10% 50%,${alpha(c.a,.2)},transparent 65%),${c.s}`,
    title:`font-family:${FONT_BOOK};font-weight:500;text-align:center;letter-spacing:.07em`,
    badge:`background:linear-gradient(90deg,${alpha(c.a,.2)},${alpha(c.b,.24)});color:${c.i};border:1px solid ${alpha(c.a,.48)};border-radius:99px;font-family:${FONT_BOOK};padding:.25em 1.05em`,
    img:`border-radius:24px;box-shadow:0 8px 24px ${alpha(c.a,.24)}`,
    action:`border:1px solid ${alpha(c.a,.55)};border-radius:99px;font-family:${FONT_BOOK};letter-spacing:.06em;box-shadow:0 0 18px ${alpha(c.a,.32)};padding-inline:1.35em`,
    button:`background:linear-gradient(125deg,${c.a},${mix(c.a,c.b,.42)});color:${c.o};border-color:${alpha('#ffffff',.5)}`,
    input:`border-radius:99px;border:1px solid ${alpha(c.a,.55)};background:${alpha(c.s,.7)};padding-inline:1.15em;text-align:center`,
    meter:`height:8px;border-radius:99px;background:${alpha(c.a,.18)}`,
    fill:`radial-gradient(ellipse,${c.b},${c.a})`,
    skel:'border-radius:22px',
    skelBg:`radial-gradient(ellipse at 20% 20%,${alpha(c.b,.16)},transparent 65%)`,
    pageRule:`height:3px;width:62%;margin-inline:auto;border-radius:99px;background:linear-gradient(90deg,transparent,${c.a},${c.b},transparent)`,
    liteCard:`border:1.5px solid ${alpha(c.a,.65)};border-radius:30px`,
    backdrop:alpha(c.a,.28)
  }),
  space:c=>({
    layout:'centered-archive',nav:'line',table:'ledger',entry:'bloom',chartShape:'99px 99px 0 0',
    chartTex:`linear-gradient(180deg,${c.b} 0 3px,transparent 4px 8px,${c.s} 8px 10px,transparent 11px)`,
    card:`border:1px solid ${alpha(c.b,.4)};border-radius:16px;background:radial-gradient(${alpha(c.b,.45)} 1px,transparent 1.4px) 0 0/28px 28px,radial-gradient(ellipse at 85% 15%,${alpha(c.a,.16)},transparent 46%),${c.s};box-shadow:inset 0 0 0 1px ${alpha(c.s,.4)}`,
    dialog:`border:1px solid ${alpha(c.b,.55)};border-radius:18px;background:radial-gradient(${alpha(c.b,.4)} 1px,transparent 1.4px) 0 0/24px 24px,${c.s}`,
    notice:`border:1px solid ${alpha(c.a,.38)};border-left:3px solid ${c.b};border-radius:12px;background:${c.s}`,
    title:`font-family:${FONT_NEO};font-weight:500;text-align:center;letter-spacing:.15em;text-transform:uppercase`,
    badge:`background:transparent;color:${c.i};border:1px solid ${alpha(c.b,.75)};border-radius:99px;letter-spacing:.16em;padding:.24em .95em;font-size:.74em`,
    img:`border-radius:14px;border:1px solid ${alpha(c.b,.45)}`,
    action:`border:1px solid ${alpha(c.b,.65)};border-radius:99px;letter-spacing:.14em;text-transform:uppercase;padding-inline:1.25em`,
    button:`background:${c.a};color:${c.o};border-color:${c.b}`,
    mark:'width:.75em;height:.75em;border:1.5px solid currentColor;border-radius:50%;outline:1px dotted currentColor;outline-offset:2px',
    input:`${c.ruleLine};border-bottom:2px solid ${c.b};letter-spacing:.06em;text-align:center`,
    meter:`height:3px;border-radius:99px;background:${alpha(c.b,.22)}`,
    fill:`linear-gradient(90deg,${c.a},${c.b})`,
    skel:`border:1px solid ${alpha(c.b,.3)};border-radius:12px`,
    pageRule:`height:2px;width:78%;margin-inline:auto;background:linear-gradient(90deg,transparent,${c.b} 50%,transparent)`,
    liteCard:`border:1px solid ${c.b};border-radius:16px`,
    backdrop:alpha('#020714',.82)
  }),
  botanical:c=>({
    layout:'ticket',nav:'pill',table:'ledger',entry:'lift',chartShape:'24px 2px 20px 2px',
    chartTex:`linear-gradient(74deg,transparent 46%,${alpha(c.o,.42)} 48% 52%,transparent 54%)`,
    card:`border:1.5px solid ${alpha(c.a,.42)};border-bottom:3.5px solid ${c.a};border-radius:2.4em .4em 2em .4em;background:radial-gradient(ellipse at 95% 95%,${alpha(c.a,.14)},transparent 50%),${c.s}`,
    stubEdge:`1.5px dashed ${alpha(c.a,.52)}`,stubTone:alpha(c.a,.07),
    dialog:`border:1.5px solid ${alpha(c.a,.45)};border-bottom:4px solid ${c.a};border-radius:2.2em .4em`,
    notice:`border:1px solid ${alpha(c.a,.36)};border-left:4px solid ${c.a};border-radius:1.4em .3em`,
    title:`font-family:${FONT_SONG};font-weight:500;letter-spacing:.06em`,
    badge:`border-radius:1.4em 0;padding:.24em .85em;font-family:${FONT_SONG}`,
    img:'border-radius:2em .3em',
    action:`border-radius:1.6em .2em;border:1.5px solid ${alpha(c.a,.7)};font-family:${FONT_SONG};letter-spacing:.05em`,
    button:`background:${c.a};color:${c.o}`,
    mark:'width:.85em;height:.6em;border-radius:90% 0;background:currentColor',
    input:`border-radius:1.3em .2em;border:1.5px solid ${alpha(c.a,.65)};font-family:${FONT_SONG}`,
    meter:`height:7px;border-radius:100% 0;background:${alpha(c.a,.18)}`,
    fill:`linear-gradient(90deg,${c.a},${c.b})`,
    skel:'border-radius:1.6em .3em',
    pageRule:`height:3px;width:54%;border-radius:100% 0;background:${c.a}`,
    liteCard:`border:1.5px solid ${c.a};border-radius:2.4em .4em 2em .4em`,
    backdrop:alpha('#0a1b12',.68)
  }),
  terminal:c=>({
    layout:'sidebar',nav:'block',table:'grid',entry:'scan',chartShape:'0',
    chartTex:`${diag(0,alpha(c.s,.6),2,9)},linear-gradient(${c.a},${c.a})`,
    card:`border:1.5px solid ${c.a};border-radius:0;background:repeating-linear-gradient(0deg,transparent 0 3px,${alpha(c.a,.08)} 3px 4px),${c.s};box-shadow:inset 0 0 18px ${alpha(c.a,.12)};padding:1.25em`,
    railTone:alpha(c.a,.08),railEdge:`1.5px dashed ${alpha(c.a,.55)}`,
    dialog:`border:1.5px solid ${c.a};border-radius:0;background:repeating-linear-gradient(0deg,transparent 0 3px,${alpha(c.a,.08)} 3px 4px),${c.s}`,
    notice:`border:1px solid ${c.a};border-left:4px solid ${c.a};border-radius:0;background:repeating-linear-gradient(0deg,transparent 0 3px,${alpha(c.a,.07)} 3px 4px),${c.s}`,
    title:`font-family:${FONT_MONO};font-weight:700;letter-spacing:.02em`,
    badge:`background:${c.a};color:${c.o};border-radius:0;font-family:${FONT_MONO};font-weight:700;padding:.22em .55em`,
    img:`border:1px solid ${c.a};border-radius:0`,
    action:`border-radius:0;border:1.5px solid ${c.a};font-family:${FONT_MONO};font-weight:700`,
    button:`background:${c.a};color:${c.o}`,
    mark:'width:.42em;height:.42em;border:solid currentColor;border-width:2px 2px 0 0;rotate:45deg',
    input:`border-radius:0;border:1.5px solid ${c.a};font-family:${FONT_MONO};background:${alpha(c.g,.45)}`,
    meter:`border-radius:0;height:14px;border:1.5px solid ${c.a};padding:2px;background:${alpha(c.g,.45)}`,
    fill:`repeating-linear-gradient(90deg,transparent 0 .55em,${c.s} .55em .75em)`,
    skel:`border:1px solid ${alpha(c.a,.5)}`,
    skelBg:diag(0,alpha(c.a,.08),1,5),
    pageRule:`height:10px;width:100%;background:repeating-linear-gradient(90deg,${c.a} 0 8px,transparent 8px 14px)`,
    liteCard:`border:1.5px solid ${c.a};border-radius:0`,
    backdrop:alpha('#020a04',.84)
  }),
  kawaii:c=>({
    layout:'ticket',nav:'ticket',table:'soft',entry:'punch',chartShape:'14px 8px 12px 7px',
    chartTex:dots(alpha(c.o,.58),1.4,8),
    card:`border:3px dashed ${c.a};border-radius:20px 26px 18px 24px;background:radial-gradient(${alpha(c.b,.18)} 2px,transparent 2.5px) right bottom/18px 18px no-repeat,${c.s};box-shadow:0 6px 0 ${alpha(c.b,.28)}`,
    stubEdge:`2.5px dotted ${alpha(c.b,.72)}`,stubTone:alpha(c.b,.08),
    dialog:`border:3px dashed ${c.a};border-radius:22px 28px 20px 26px;background:${c.s}`,
    notice:`border:2.5px dashed ${c.b};border-radius:16px 20px 14px 18px;background:${c.s}`,
    title:`font-family:${FONT_ROUND};font-weight:800;letter-spacing:.03em;text-shadow:2px 2px 0 ${alpha(c.b,.45)}`,
    badge:`border:2px solid ${c.s};outline:1.5px solid ${c.i};box-shadow:2px 3px 0 ${c.i};border-radius:12px;transform:rotate(3deg);font-family:${FONT_ROUND};margin-inline:3px`,
    img:`border-radius:18px;border:3px dashed ${c.b}`,
    action:`border:3px solid ${c.s};outline:1.5px solid ${c.i};box-shadow:2px 3px 0 ${c.i};border-radius:1.4em .8em;font-family:${FONT_ROUND};font-weight:800`,
    button:`background:${c.a};color:${c.o}`,
    active:`translate:1px 2px;box-shadow:1px 2px 0 ${c.i}`,
    input:`border-radius:14px;border:2px dashed ${c.a};font-family:${FONT_ROUND}`,
    meter:`border:2px dotted ${c.b};border-radius:99px;height:12px`,
    fill:dots(alpha(c.o,.5),1.2,7),
    skel:`border:2px dashed ${alpha(c.a,.45)};border-radius:16px`,
    pageRule:`height:6px;width:72%;border-radius:99px;background:radial-gradient(circle,${c.b} 2px,transparent 2.6px) 0 50%/12px 6px repeat-x`,
    liteCard:`border:3px dashed ${c.a};border-radius:20px 26px 18px 24px`,
    backdrop:alpha(c.b,.34)
  }),
  blueprint:c=>({
    layout:'split-header',nav:'rail',table:'grid',entry:'slide',chartShape:'0',
    chartTex:`${diag(0,alpha(c.s,.32),1,10)},${diag(90,alpha(c.s,.32),1,10)}`,
    card:`border:1px solid ${alpha(c.a,.75)};outline:1px dashed ${alpha(c.a,.5)};outline-offset:-6px;border-radius:0;background:linear-gradient(${alpha(c.a,.12)} 1px,transparent 1px) 0 0/22px 22px,linear-gradient(90deg,${alpha(c.a,.12)} 1px,transparent 1px) 0 0/22px 22px,${c.s}`,
    splitEdge:`1px dashed ${alpha(c.a,.55)}`,
    dialog:`border:1px solid ${c.a};outline:1px dashed ${alpha(c.a,.55)};outline-offset:-6px;border-radius:0;background:${c.s}`,
    notice:`border:1px dashed ${c.a};border-left:4px solid ${c.a};border-radius:0;background:${c.s}`,
    title:`font-family:${FONT_MONO};font-weight:600;letter-spacing:.05em;text-transform:uppercase`,
    badge:`background:transparent;color:${c.i};border:1px dashed ${c.a};border-radius:0;font-family:${FONT_MONO};letter-spacing:.1em`,
    img:`border:1px dashed ${c.a};outline:1px solid ${alpha(c.a,.4)};outline-offset:3px;border-radius:0`,
    action:`border:1px solid ${c.a};outline:1px dashed ${alpha(c.a,.65)};outline-offset:2px;border-radius:0;font-family:${FONT_MONO}`,
    button:`background:${c.a};color:${c.o}`,
    mark:'width:.8em;height:.8em;background:linear-gradient(currentColor,currentColor) center/1px 100% no-repeat,linear-gradient(currentColor,currentColor) center/100% 1px no-repeat',
    input:`border:1px dashed ${c.a};border-radius:0;font-family:${FONT_MONO}`,
    meter:`height:10px;border:1px solid ${c.a};border-radius:0;background:${alpha(c.a,.1)}`,
    fill:`repeating-linear-gradient(90deg,transparent 0 9px,${c.s} 9px 10px)`,
    skel:`border:1px dashed ${alpha(c.a,.5)}`,
    skelBg:`linear-gradient(90deg,${alpha(c.a,.1)} 1px,transparent 1px) 0 0/16px 100%`,
    pageRule:`height:1px;width:100%;background:${c.a};box-shadow:0 4px 0 ${alpha(c.a,.28)}`,
    liteCard:`border:1px dashed ${c.a};border-radius:0`,
    backdrop:alpha('#041538',.76)
  }),
  couture:c=>({
    layout:'centered-archive',nav:'line',table:'ledger',entry:'lift',chartShape:'0',
    chartTex:`linear-gradient(90deg,transparent 46%,${alpha(c.o,.5)} 46% 54%,transparent 54%)`,
    card:`border:1px solid ${alpha(c.i,.14)};border-inline-start:2px solid ${c.a};border-radius:0;background:${c.s};padding:1.75em 1.5em`,
    dialog:`border:1px solid ${alpha(c.i,.2)};border-top:2px solid ${c.a};border-radius:0;background:${c.s}`,
    notice:`border:0;border-inline-start:2px solid ${c.a};border-bottom:1px solid ${alpha(c.i,.12)};border-radius:0;background:${c.s}`,
    title:`font-family:${FONT_BOOK};font-weight:400;font-style:italic;letter-spacing:.08em;line-height:1.15;text-align:center`,
    badge:`background:transparent;color:${c.i};border:1px solid ${alpha(c.i,.38)};border-radius:0;font-family:${FONT_BOOK};font-size:.72em;letter-spacing:.18em;text-transform:uppercase;padding:.24em .8em`,
    img:'border-radius:0;aspect-ratio:3/4;object-position:50% 30%',
    action:`border:1px solid ${alpha(c.i,.5)};border-radius:0;font-family:${FONT_BOOK};font-weight:400;font-style:italic;letter-spacing:.15em;padding-inline:1.5em`,
    button:`background:${c.i};color:${c.s};border-color:${c.i}`,
    input:`${c.ruleLine};border-bottom:1px solid ${alpha(c.i,.42)};font-style:italic;font-family:${FONT_BOOK};text-align:center`,
    meter:`height:1px;border-radius:0;background:${alpha(c.i,.2)}`,
    fill:`linear-gradient(${c.a},${c.a})`,
    skel:`border-bottom:1px solid ${alpha(c.i,.22)}`,
    pageRule:`height:1px;width:22%;background:${c.a};margin-inline:auto`,
    liteCard:`border:1px solid ${alpha(c.i,.24)};border-inline-start:2px solid ${c.a};border-radius:0`,
    backdrop:alpha('#1a050c',.74)
  }),
  rave:c=>({
    layout:'poster-band',nav:'block',table:'band',entry:'slide',chartShape:'0',
    chartTex:diag(115,alpha(c.s,.55),4,14),
    card:`border:2px solid ${c.i};border-radius:0;box-shadow:-6px 0 0 ${c.a};background:${diag(115,c.b,8,16)} right top/44% 11px no-repeat,${c.s}`,
    copyBar:`4px solid ${c.b}`,
    dialog:`border:2px solid ${c.i};border-radius:0;box-shadow:-9px 0 0 ${c.a},9px 0 0 ${c.b};background:${c.s}`,
    notice:`border:2px solid ${c.i};border-left:8px solid ${c.b};border-radius:0;background:${c.s}`,
    title:`font-family:${FONT_NEO};font-weight:900;font-style:italic;letter-spacing:-.05em;text-transform:uppercase`,
    badge:`background:${c.b};color:${c.onB};border-radius:0;transform:skew(-10deg);font-style:italic;font-weight:900;margin-inline:3px`,
    img:`border-radius:0;border-right:6px solid ${c.b}`,
    action:`border:2px solid ${c.i};border-right:5px solid ${c.i};border-radius:0;transform:skew(-5deg);box-shadow:-3px 0 0 ${c.b};font-weight:900;font-style:italic;text-transform:uppercase`,
    button:`background:${c.a};color:${c.o}`,
    focus:'transform:none',
    input:`border:2px solid ${c.i};border-left:6px solid ${c.a};border-radius:0`,
    meter:`height:12px;border-radius:0;border:2px solid ${c.i}`,
    fill:diag(112,alpha(c.s,.6),3,12),
    skel:`border-left:6px solid ${c.b}`,
    skelBg:diag(115,alpha(c.a,.1),4,14),
    pageRule:`height:9px;width:100%;background:${diag(115,c.b,8,18)}`,
    liteCard:`border:2px solid ${c.i};border-left:7px solid ${c.a};border-radius:0`,
    backdrop:alpha('#08041c',.82)
  }),
  city:c=>({
    layout:'masthead',nav:'ticket',table:'band',entry:'slide',chartShape:'9px 9px 0 0',
    chartTex:`linear-gradient(180deg,transparent 58%,${alpha(c.s,.45)} 58% 64%,${c.b} 64%)`,
    card:`border:1.5px solid ${alpha(c.i,.26)};border-bottom:6px solid ${c.b};border-radius:14px 14px 4px 4px;background:linear-gradient(0deg,${alpha(c.b,.18)},transparent 26%),${c.s}`,
    headEdge:`2px solid ${c.b}`,footEdge:`1.5px dashed ${alpha(c.i,.28)}`,
    dialog:`border:1.5px solid ${alpha(c.i,.32)};border-bottom:7px solid ${c.b};border-radius:14px 14px 4px 4px;background:${c.s}`,
    notice:`border:1px solid ${alpha(c.i,.22)};border-bottom:4px solid ${c.a};border-radius:10px 10px 2px 2px;background:${c.s}`,
    title:`font-family:${FONT_NEO};font-weight:800;letter-spacing:.03em`,
    badge:`border-radius:99px;padding:.24em .85em;background:${c.b};color:${c.onB};font-weight:800`,
    img:`border-radius:10px 10px 2px 2px;border-bottom:4px solid ${c.a}`,
    action:`border-radius:.45em .45em 0 0;border:1.5px solid ${alpha(c.i,.45)};border-bottom:4px solid ${c.b};font-weight:700`,
    button:`background:${c.a};color:${c.o}`,
    mark:'width:.8em;height:.8em;border-radius:50%;background:linear-gradient(currentColor 58%,transparent 58% 72%,currentColor 72%)',
    input:`${c.ruleLine};border-bottom:3px solid ${c.a}`,
    meter:`height:7px;border-radius:99px;box-shadow:0 3px 0 ${c.b}`,
    fill:`linear-gradient(90deg,${c.a},${c.b})`,
    skel:`border-radius:10px 10px 2px 2px;border-bottom:4px solid ${alpha(c.b,.55)}`,
    pageRule:`height:6px;width:100%;background:linear-gradient(90deg,${c.b} 0 40%,${c.a} 40%)`,
    liteCard:`border:1.5px solid ${alpha(c.i,.35)};border-bottom:6px solid ${c.b};border-radius:14px 14px 4px 4px`,
    backdrop:alpha(c.b,.38)
  }),
  noir:c=>({
    layout:'masthead',nav:'line',table:'double',entry:'veil',chartShape:'0',
    chartTex:`linear-gradient(150deg,${c.i} 10px,${alpha(c.s,.55)} 11px 14px,transparent 14px)`,
    card:`border-block:12px solid ${c.i};border-inline:1px solid ${alpha(c.i,.28)};border-radius:0;background:linear-gradient(112deg,transparent 74%,${alpha(c.i,.09)} 74%),${c.s}`,
    headEdge:`2px solid ${c.i}`,footEdge:`1.5px solid ${alpha(c.i,.45)}`,
    dialog:`border-block:14px solid ${c.i};border-inline:1px solid ${alpha(c.i,.3)};border-radius:0;background:${c.s}`,
    notice:`border-block:6px solid ${c.i};border-radius:0;background:${c.s}`,
    title:`font-family:${FONT_BOOK};font-weight:600;letter-spacing:.1em`,
    badge:`background:${c.i};color:${c.s};border-radius:0;font-family:${FONT_BOOK};letter-spacing:.14em;text-transform:uppercase;padding:.22em .72em`,
    img:'filter:grayscale(1) contrast(1.25);aspect-ratio:2.35;border-radius:0',
    action:`border:1px solid ${alpha(c.i,.35)};border-block:4px solid ${c.i};border-radius:0;font-family:${FONT_BOOK};letter-spacing:.1em`,
    button:`background:${c.i};color:${c.s}`,
    input:`${c.ruleLine};border-bottom:2px solid ${c.i};font-family:${FONT_BOOK}`,
    meter:`border-block:3px solid ${c.i};height:11px;border-radius:0;background:${c.s}`,
    fill:`linear-gradient(${c.i},${c.i})`,
    skel:`border-block:4px solid ${alpha(c.i,.55)}`,
    pageRule:`height:4px;width:100%;background:repeating-linear-gradient(115deg,${c.i} 0 14px,transparent 14px 20px)`,
    liteCard:`border-block:12px solid ${c.i};border-inline:1px solid ${alpha(c.i,.4)};border-radius:0`,
    backdrop:alpha('#050506',.82)
  }),
  memphis:c=>({
    layout:'poster-band',nav:'block',table:'grid',entry:'punch',chartShape:'16px 0 0 0',
    chartTex:dots(alpha(c.o,.58),1.7,9),
    card:`border:3px solid ${c.i};border-radius:4px;box-shadow:6px 6px 0 ${c.b};background:${dots(alpha(c.i,.24),1.4,12)} 0 100%/100% 20px no-repeat,${c.s};padding-bottom:1.85em`,
    copyBar:`4px solid ${c.a}`,
    dialog:`border:3px solid ${c.i};border-radius:4px;box-shadow:8px 8px 0 ${c.b};background:${c.s}`,
    notice:`border:3px solid ${c.i};border-radius:14px 0 14px 0;box-shadow:4px 4px 0 ${c.a};background:${c.s}`,
    title:`font-family:${FONT_ROUND};font-weight:900;letter-spacing:-.02em`,
    badge:`background:${c.b};color:${c.onB};border:2px solid ${c.i};border-radius:0 12px;transform:rotate(-3deg);font-weight:900;margin-inline:3px`,
    img:`border:3px solid ${c.i};border-radius:12px 0;box-shadow:4px 4px 0 ${c.a}`,
    action:`border:2.5px solid ${c.i};border-radius:1.1em 0 0 0;box-shadow:3px 3px 0 ${c.b};font-weight:900`,
    button:`background:${c.a};color:${c.o}`,
    mark:'width:.85em;height:.85em;background:currentColor;clip-path:polygon(0 0,100% 35%,20% 100%)',
    input:`border:2.5px solid ${c.i};border-radius:0;padding-left:1.35em;background:${dots(alpha(c.i,.38),1.2,7)} left/7px 7px repeat-y,${c.s}`,
    meter:`height:13px;border:2.5px solid ${c.i};border-radius:0`,
    fill:dots(alpha(c.o,.6),1.3,6),
    skel:`border:2.5px solid ${c.i}`,
    skelBg:dots(alpha(c.i,.13),1.2,10),
    pageRule:`height:8px;width:100%;background:${dots(c.b,2.8,12)}`,
    liteCard:`border:3px solid ${c.i};border-radius:4px`,
    backdrop:alpha(c.b,.45)
  }),
  ocean:c=>({
    layout:'ticket',nav:'pill',table:'soft',entry:'lift',chartShape:'0 18px 0 0',
    chartTex:`radial-gradient(circle at 28% 22%,transparent 2px,${alpha(c.o,.62)} 3px,transparent 4px),linear-gradient(165deg,${c.b},transparent 58%)`,
    card:`border:1px solid ${alpha(c.a,.38)};border-radius:4px 2.2em 4px 2.2em;background:linear-gradient(155deg,${alpha(c.b,.18)},transparent 48%),radial-gradient(ellipse at 88% 12%,${alpha(c.a,.2)},transparent 45%),${c.s}`,
    stubEdge:`1.5px dashed ${alpha(c.a,.45)}`,stubTone:alpha(c.b,.09),
    dialog:`border:1px solid ${alpha(c.a,.42)};border-radius:6px 2.4em`,
    notice:`border:1px solid ${alpha(c.b,.4)};border-radius:2px 1.6em;background:linear-gradient(145deg,${alpha(c.b,.14)},transparent 55%),${c.s}`,
    title:`font-family:${FONT_NEO};font-weight:600;letter-spacing:.04em`,
    badge:'border-radius:0 99px 99px 99px;padding:.24em .85em',
    img:'border-radius:4px 1.8em',
    action:`border-radius:0 1.6em;border:1px solid ${alpha(c.a,.5)};background-image:linear-gradient(150deg,${c.hi},transparent 56%);padding-inline:1.15em`,
    button:`background:${c.a};color:${c.o}`,
    mark:'width:.6em;height:.6em;border-radius:50%;border:1.5px solid currentColor;box-shadow:.36em -.38em 0 -.16em currentColor',
    input:`border-radius:0 1.3em;border:1px solid ${alpha(c.a,.4)};border-bottom:2px solid ${c.a};padding-inline:1em`,
    meter:`border-radius:99px;height:10px;background:${alpha(c.a,.18)}`,
    fill:`linear-gradient(90deg,${c.a},${c.b})`,
    skel:'border-radius:2px 1.5em',
    pageRule:`height:4px;width:64%;border-radius:99px;background:linear-gradient(90deg,${c.b},${c.a},transparent)`,
    liteCard:`border:1.5px solid ${c.a};border-radius:4px 2.2em 4px 2.2em`,
    backdrop:alpha('#021e25',.72)
  }),
  riso:c=>({
    layout:'ticket',nav:'ticket',table:'ledger',entry:'slide',chartShape:'2px',
    chartTex:`${dots(alpha(c.o,.42),1,4)},linear-gradient(90deg,${c.b} 5px,transparent 5px)`,
    card:`border:1.5px solid ${alpha(c.i,.42)};border-radius:2px;box-shadow:5px 4px 0 ${c.a},-4px -3px 0 ${c.b};background:${dots(alpha(c.a,.16),1,5)} 0 0/100% 16px no-repeat,${c.s};padding-top:1.6em`,
    stubEdge:`2px dashed ${alpha(c.a,.6)}`,stubTone:alpha(c.a,.06),
    dialog:`border:1.5px solid ${alpha(c.i,.5)};border-radius:2px;box-shadow:6px 5px 0 ${c.a},-5px -4px 0 ${c.b};background:${c.s}`,
    notice:`border:1.5px solid ${alpha(c.i,.4)};border-radius:2px;box-shadow:4px 3px 0 ${c.b};background:${c.s}`,
    title:`font-family:${FONT_SONG};font-weight:800;letter-spacing:.02em;text-shadow:2px -1px 0 ${alpha(c.b,.55)}`,
    badge:`box-shadow:-3px 2px 0 ${c.b};border-radius:2px;font-weight:800`,
    img:`border-radius:2px;box-shadow:4px 3px 0 ${c.a},-3px -2px 0 ${c.b}`,
    action:`border:1.5px solid ${c.i};border-radius:2px;box-shadow:2px 2px 0 ${c.b},-2px -2px 0 ${c.a};background-image:${dots(alpha(c.o,.18),1,4)}`,
    button:`background:${c.a};color:${c.o}`,
    input:`border:1.5px solid ${c.i};border-radius:2px;box-shadow:2px -2px 0 ${c.b}`,
    meter:`border-radius:0;height:10px;border:1.5px solid ${c.i};box-shadow:2px 2px 0 ${c.b}`,
    fill:dots(alpha(c.o,.45),1,4),
    skel:`border:1px solid ${alpha(c.i,.35)}`,
    skelBg:dots(alpha(c.a,.12),1,5),
    pageRule:`height:6px;width:100%;background:${dots(c.a,1.5,6)};box-shadow:2px 2px 0 ${c.b}`,
    liteCard:`border:2px solid ${c.a};border-radius:2px`,
    backdrop:alpha(c.a,.42)
  }),
  industrial:c=>({
    layout:'split-header',nav:'rail',table:'grid',entry:'lift',chartShape:'3px',
    chartTex:`radial-gradient(circle at 50% 6px,${alpha(c.o,.72)} 2px,transparent 2.8px),linear-gradient(90deg,${c.hi},transparent 30%,${c.loSoft})`,
    card:`border:2px solid ${c.a};border-radius:4px;background:${rivets(c.b,2.4,9)},linear-gradient(155deg,${c.hi},transparent 36%,${c.loSoft} 95%),${c.s};padding:1.5em 1.35em`,
    splitEdge:`1.5px solid ${alpha(c.a,.4)}`,
    dialog:`border:2px solid ${c.a};border-radius:4px;background:${rivets(c.b,2.5,10)},${c.s}`,
    notice:`border:2px solid ${c.a};border-left:6px solid ${c.b};border-radius:3px;background:${rivets(c.b,1.8,7)},${c.s}`,
    title:`font-family:${FONT_MONO};font-weight:700;letter-spacing:.05em;text-transform:uppercase;font-variant-numeric:tabular-nums`,
    badge:`border:1.5px solid ${c.b};border-radius:2px;font-family:${FONT_MONO};font-variant-numeric:tabular-nums;padding:.2em .62em`,
    img:`border:2px solid ${c.a};border-radius:3px`,
    action:`border:2px solid ${c.i};border-radius:3px;font-family:${FONT_MONO};font-weight:700;padding-inline:1.65em;background-image:radial-gradient(circle at 8px 50%,currentColor 2px,transparent 2.8px),radial-gradient(circle at calc(100% - 8px) 50%,currentColor 2px,transparent 2.8px)`,
    button:`background:${c.a};color:${c.o};border-color:${c.i}`,
    input:`border:2px solid ${c.a};border-radius:3px;box-shadow:inset 0 2px 5px ${c.loSoft};font-family:${FONT_MONO};font-variant-numeric:tabular-nums`,
    meter:`border:2px solid ${c.b};height:13px;border-radius:2px;padding:1.5px`,
    fill:`linear-gradient(180deg,${c.hi},transparent 45%,${c.loSoft})`,
    skel:`border:2px solid ${alpha(c.a,.38)};border-radius:3px`,
    pageRule:`height:6px;width:100%;border-radius:2px;background:radial-gradient(circle at 8px 50%,${c.b} 2px,transparent 2.6px),radial-gradient(circle at calc(100% - 8px) 50%,${c.b} 2px,transparent 2.6px),${c.a}`,
    liteCard:`border:2px solid ${c.a};border-radius:4px`,
    backdrop:alpha('#140d08',.78)
  }),
  minimal:c=>({
    layout:'masthead',nav:'line',table:'soft',entry:'veil',chartShape:'5px 5px 0 0',
    chartTex:'none',
    card:`border:1px solid ${alpha(c.i,.14)};border-radius:12px;background:${c.s};box-shadow:0 4px 20px ${alpha(c.i,.05)};padding:1.45em`,
    headEdge:`1px solid ${alpha(c.i,.14)}`,footEdge:`1px solid ${alpha(c.i,.1)}`,
    dialog:`border:1px solid ${alpha(c.i,.16)};border-radius:14px;background:${c.s};box-shadow:0 16px 40px ${alpha(c.i,.12)}`,
    notice:`border:1px solid ${alpha(c.i,.14)};border-radius:10px;background:${c.s}`,
    title:`font-family:${FONT_NEO};font-weight:500;letter-spacing:-.025em`,
    badge:`background:${alpha(c.i,.06)};color:${c.i};border:1px solid ${alpha(c.i,.12)};border-radius:99px;font-family:${FONT_NEO};font-weight:500;padding:.2em .7em`,
    img:`border-radius:8px;border:1px solid ${alpha(c.i,.1)}`,
    action:`border:1px solid ${alpha(c.i,.2)};border-radius:8px;font-family:${FONT_NEO};font-weight:500;box-shadow:0 1px 2px ${alpha(c.i,.06)}`,
    button:`background:${c.a};color:${c.o};border-color:${c.a}`,
    input:`border:1px solid ${alpha(c.i,.22)};border-radius:8px`,
    meter:`height:3px;border-radius:99px;background:${alpha(c.i,.12)}`,
    fill:`linear-gradient(${c.a},${c.a})`,
    skel:`border-radius:8px;background-color:${alpha(c.i,.04)}`,
    pageRule:`height:1px;width:100%;background:${alpha(c.i,.18)}`,
    liteCard:`border:1px solid ${alpha(c.i,.24)};border-radius:12px`,
    backdrop:alpha(c.i,.34)
  }),
  motorsport:c=>({
    layout:'split-header',nav:'rail',table:'band',entry:'slide',chartShape:'0',
    chartTex:`linear-gradient(110deg,transparent 56%,${alpha(c.s,.55)} 56% 64%,${c.b} 64%)`,
    card:`border:1.5px solid ${alpha(c.i,.3)};border-left:9px solid ${c.a};border-radius:0;background:linear-gradient(115deg,transparent 74%,${alpha(c.b,.18)} 74% 80%,${alpha(c.a,.14)} 80%),${c.s}`,
    splitEdge:`2px solid ${alpha(c.b,.6)}`,
    dialog:`border:2px solid ${c.i};border-left:10px solid ${c.a};border-radius:0;background:${c.s}`,
    notice:`border:1.5px solid ${alpha(c.i,.3)};border-left:8px solid ${c.b};border-radius:0;background:${c.s}`,
    title:`font-family:${FONT_NEO};font-weight:900;font-style:italic;letter-spacing:-.04em;text-transform:uppercase;font-variant-numeric:tabular-nums`,
    badge:`background:${c.i};color:${c.s};border-left:5px solid ${c.b};border-radius:0;transform:skew(-8deg);font-variant-numeric:tabular-nums;margin-inline:3px`,
    img:`border-radius:0;border-left:6px solid ${c.a}`,
    action:`border:2px solid ${c.i};border-left:5px solid ${c.b};border-radius:0;font-style:italic;font-weight:900;text-transform:uppercase;transform:skew(-5deg);font-variant-numeric:tabular-nums`,
    button:`background:${c.a};color:${c.o}`,
    focus:'transform:none',
    mark:'width:.95em;height:.85em;background:repeating-linear-gradient(110deg,currentColor 0 3px,transparent 3px 5.5px)',
    input:`border:2px solid ${c.i};border-radius:0;text-align:right;font-variant-numeric:tabular-nums`,
    meter:`height:11px;border-radius:0;border:1.5px solid ${c.i}`,
    fill:`linear-gradient(110deg,${c.a} 66%,${c.b} 66% 74%,${c.i} 74%)`,
    skel:`border-left:8px solid ${alpha(c.a,.65)}`,
    pageRule:`height:6px;width:100%;background:linear-gradient(110deg,${c.a} 0 60%,${c.b} 60% 68%,${c.i} 68%)`,
    liteCard:`border:1.5px solid ${c.i};border-left:9px solid ${c.a};border-radius:0`,
    backdrop:alpha('#140808',.78)
  }),
  craft:c=>({
    layout:'sidebar',nav:'ticket',table:'ledger',entry:'lift',chartShape:'0 5px 5px 0',
    chartTex:`repeating-linear-gradient(0deg,${alpha(c.o,.5)} 0 4px,transparent 4px 7px) 4px 0/1.5px 100% no-repeat`,
    card:`border:1px solid ${alpha(c.i,.24)};border-left:7px solid ${c.b};border-radius:0 8px 8px 0;outline:1px dashed ${alpha(c.a,.7)};outline-offset:-7px;background:${c.s};padding:1.45em 1.35em`,
    railTone:alpha(c.b,.08),railEdge:`1.5px dashed ${alpha(c.a,.58)}`,
    dialog:`border:1px solid ${alpha(c.i,.28)};border-left:8px solid ${c.b};border-radius:0 8px 8px 0;outline:1px dashed ${c.a};outline-offset:-7px;background:${c.s}`,
    notice:`border:1px dashed ${alpha(c.a,.7)};border-left:5px solid ${c.b};border-radius:0 6px 6px 0;background:${c.s}`,
    title:`font-family:${FONT_SONG};font-weight:600;letter-spacing:.04em`,
    badge:`border-inline:3px solid ${c.b};border-radius:0;font-family:${FONT_SONG}`,
    img:`border-radius:2px;outline:1px dashed ${c.a};outline-offset:-5px`,
    action:`outline:1px dashed currentColor;outline-offset:-5px;border:1px solid ${alpha(c.i,.45)};border-radius:0 6px 6px 0;font-family:${FONT_SONG}`,
    button:`background:${c.a};color:${c.o}`,
    input:`border:1px dashed ${c.a};border-left:4px solid ${c.b};border-radius:0 4px 4px 0;font-family:${FONT_SONG}`,
    meter:`height:7px;border-radius:0;background:${alpha(c.b,.2)}`,
    fill:`repeating-linear-gradient(90deg,transparent 0 7px,${c.s} 7px 10px)`,
    skel:`outline:1px dashed ${alpha(c.a,.4)};outline-offset:-4px`,
    pageRule:`height:2px;width:100%;background:repeating-linear-gradient(90deg,${c.a} 0 8px,transparent 8px 13px)`,
    liteCard:`border:1px dashed ${c.a};border-left:7px solid ${c.b};border-radius:0 8px 8px 0`,
    backdrop:alpha(c.b,.38)
  }),
  pixel:c=>({
    layout:'panel-grid',nav:'block',table:'grid',entry:'scan',chartShape:'0',
    chartTex:`${diag(0,alpha(c.s,.45),2,12)},${diag(90,alpha(c.s,.45),2,12)}`,
    card:`border:0;border-radius:0;box-shadow:0 -3px 0 ${c.i},0 3px 0 ${c.i},-3px 0 0 ${c.i},3px 0 0 ${c.i},6px 6px 0 ${alpha(c.a,.55)};margin:3px;background:${c.s};padding:1em`,
    cellEdge:`2px solid ${c.i}`,cellTone:alpha(c.a,.07),
    dialog:`border:0;border-radius:0;box-shadow:0 -4px 0 ${c.i},0 4px 0 ${c.i},-4px 0 0 ${c.i},4px 0 0 ${c.i},8px 8px 0 ${c.a};background:${c.s}`,
    notice:`border:0;border-radius:0;box-shadow:0 -3px 0 ${c.i},0 3px 0 ${c.i},-3px 0 0 ${c.i},3px 0 0 ${c.i};margin:3px;background:${c.s}`,
    title:`font-family:${FONT_MONO};font-weight:900;letter-spacing:.03em;text-transform:uppercase;text-shadow:2px 2px 0 ${alpha(c.b,.6)}`,
    badge:`border:0;border-radius:0;box-shadow:3px 3px 0 ${c.i};font-family:${FONT_MONO};font-weight:900;text-transform:uppercase`,
    img:`image-rendering:pixelated;border-radius:0;box-shadow:0 0 0 3px ${c.i}`,
    action:`border:0;border-radius:0;box-shadow:0 -3px 0 ${c.i},-3px 0 0 ${c.i},3px 0 0 ${c.i},0 4px 0 ${c.i};margin:3px;font-family:${FONT_MONO};font-weight:900;text-transform:uppercase`,
    button:`background:${c.a};color:${c.o}`,
    active:`translate:0 2px;box-shadow:0 -2px 0 ${c.i},-3px 0 0 ${c.i},3px 0 0 ${c.i},0 2px 0 ${c.i}`,
    input:`border:3px solid ${c.i};border-radius:0;font-family:${FONT_MONO}`,
    meter:`height:16px;border-radius:0;border:3px solid ${c.i};padding:2px`,
    fill:`repeating-linear-gradient(90deg,transparent 0 10px,${c.g} 10px 13px)`,
    skel:`border:3px solid ${c.i};border-radius:0`,
    pageRule:`height:6px;width:100%;background:repeating-linear-gradient(90deg,${c.a} 0 10px,${c.b} 10px 20px)`,
    liteCard:`border:3px solid ${c.i};border-radius:0`,
    backdrop:alpha('#041008',.8)
  }),
  isometric:c=>({
    layout:'panel-grid',nav:'block',table:'grid',entry:'punch',chartShape:'3px',
    chartTex:`linear-gradient(150deg,${alpha(c.o,.35)} 6px,transparent 7px),linear-gradient(90deg,transparent 70%,${alpha(c.b,.6)} 70%)`,
    card:`border:2px solid ${c.i};border-radius:4px;box-shadow:0 7px 0 ${c.a},7px 0 0 ${c.b},7px 7px 0 ${c.i},10px 13px 16px ${c.loSoft};background:repeating-linear-gradient(30deg,${alpha(c.a,.08)} 0 1px,transparent 1px 22px),repeating-linear-gradient(150deg,${alpha(c.b,.08)} 0 1px,transparent 1px 22px),${c.s};padding:1.05em`,
    cellEdge:`1.5px solid ${alpha(c.i,.5)}`,cellTone:alpha(c.b,.07),
    dialog:`border:2px solid ${c.i};border-radius:4px;box-shadow:0 8px 0 ${c.a},8px 0 0 ${c.b},8px 8px 0 ${c.i};background:${c.s}`,
    notice:`border:2px solid ${c.i};border-radius:3px;box-shadow:4px 4px 0 ${c.a},6px 6px 0 ${c.i};background:${c.s}`,
    title:`font-family:${FONT_MONO};font-weight:800;letter-spacing:-.02em;text-shadow:1px 1px 0 ${c.s},3px 3px 0 ${alpha(c.a,.55)}`,
    badge:`box-shadow:3px 3px 0 ${c.i};border:1.5px solid ${c.i};border-radius:2px;font-family:${FONT_MONO}`,
    img:`border:2px solid ${c.i};box-shadow:4px 4px 0 ${c.b};border-radius:2px`,
    action:`border:2px solid ${c.i};border-radius:3px;box-shadow:1px 1px 0 ${c.i},2px 2px 0 ${c.i},3px 3px 0 ${c.i},4px 4px 0 ${c.i};margin:3px 4px 4px 2px;font-family:${FONT_MONO};font-weight:800`,
    button:`background:${c.a};color:${c.o}`,
    active:`translate:3px 3px;box-shadow:1px 1px 0 ${c.i}`,
    mark:`width:.95em;height:1.05em;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:conic-gradient(from 60deg,${c.i} 120deg,${c.b} 120deg 240deg,${c.s} 240deg)`,
    input:`border:2px solid ${c.i};border-radius:3px;box-shadow:inset 3px 3px 0 ${alpha(c.i,.2)}`,
    meter:`border:2px solid ${c.i};border-radius:3px;box-shadow:inset 3px 3px 0 ${alpha(c.i,.2)};height:17px;padding:2px;background:${c.g}`,
    fill:`repeating-linear-gradient(90deg,transparent 0 13px,${c.g} 13px 16px)`,
    skel:`border:2px solid ${alpha(c.i,.45)};box-shadow:4px 4px 0 ${alpha(c.b,.5)}`,
    pageRule:`height:6px;width:100%;background:${c.a};box-shadow:3px 3px 0 ${c.i}`,
    liteCard:`border:2px solid ${c.i};border-bottom:6px solid ${c.a};border-right:6px solid ${c.b};border-radius:4px`,
    backdrop:alpha('#072c2e',.62)
  }),
  porcelain:c=>({
    layout:'dock',nav:'pill',table:'soft',entry:'veil',chartShape:'12px',
    chartTex:`linear-gradient(90deg,${c.loSoft},${c.hiStrong} 20%,transparent 48%,${c.lo} 92%,${c.hi})`,
    card:`border:1.5px solid ${c.hiStrong};border-radius:24px;background:linear-gradient(145deg,${c.hi},transparent 36%,${c.loSoft}),${c.s};box-shadow:inset 2px 3px 4px ${c.hiStrong},inset -3px -4px 7px ${c.loSoft},0 3px 0 ${mix(c.s,c.i,.24)},6px 14px 24px ${c.lo}`,
    dockTone:alpha(c.i,.05),dockEdge:`1px solid ${c.hiStrong}`,
    dialog:`border:1.5px solid ${c.hiStrong};border-radius:26px;background:linear-gradient(145deg,${c.hi},transparent 40%),${c.s};box-shadow:inset 2px 3px 4px ${c.hiStrong},0 16px 38px ${c.lo}`,
    notice:`border:1.5px solid ${c.hiStrong};border-radius:20px;background:linear-gradient(145deg,${c.hi},transparent 46%),${c.s};box-shadow:inset 1px 2px 3px ${c.hiStrong},0 6px 14px ${c.loSoft}`,
    title:`font-family:${FONT_BOOK};font-weight:500;letter-spacing:.05em;text-shadow:0 1.5px 1px ${c.hiStrong}`,
    badge:`border:2px solid ${c.hiStrong};border-radius:99px;box-shadow:inset 0 -2px 3px ${c.loSoft},0 2px 0 ${mix(c.s,c.i,.28)},0 4px 8px ${c.loSoft};padding:.24em .92em`,
    img:`border-radius:18px;border:2px solid ${c.hiStrong};box-shadow:0 5px 14px ${c.loSoft}`,
    action:`border:2px solid ${c.hiStrong};border-radius:99px;font-family:${FONT_BOOK};box-shadow:inset 0 -3px 4px ${c.loSoft},0 2px 0 ${mix(c.s,c.i,.28)},0 5px 9px ${c.loSoft};padding-inline:1.15em`,
    button:`background:${c.a};color:${c.o}`,
    active:`box-shadow:inset 0 3px 6px ${c.lo},inset 0 -2px 0 ${c.hiStrong},0 1px 0 ${c.hiStrong}`,
    input:`border:1.5px solid ${alpha(c.i,.22)};border-radius:16px;box-shadow:inset 0 3px 6px ${c.lo},inset 0 -2px 0 ${c.hiStrong},0 1px 0 ${c.hiStrong}`,
    meter:`height:15px;border-radius:99px;padding:3px;background:${alpha(c.i,.1)};box-shadow:inset 0 3px 6px ${c.lo},inset 0 -2px 0 ${c.hiStrong}`,
    fill:`linear-gradient(180deg,${c.hi},transparent 45%,${c.loSoft})`,
    skel:`border-radius:16px;box-shadow:inset 0 2px 5px ${c.loSoft},inset 0 -1px 0 ${c.hiStrong}`,
    pageRule:`height:4px;width:54%;border-radius:99px;background:${c.g};box-shadow:inset 0 2px 2px ${c.lo},0 1px 1px ${c.hiStrong}`,
    liteCard:`border:2px solid ${alpha(c.i,.22)};border-radius:24px`,
    backdrop:alpha('#2a1f16',.46)
  }),
  facets:c=>({
    layout:'panel-grid',nav:'rail',table:'band',entry:'bloom',chartShape:'0',
    chartTex:`linear-gradient(128deg,${alpha(c.b,.68)} 0 42%,transparent 42.5%),linear-gradient(-42deg,${alpha('#ffffff',.28)} 0 36%,transparent 36.5%),linear-gradient(180deg,transparent 58%,${alpha('#000000',.16)} 58.5%)`,
    card:`border:1px solid ${alpha(c.a,.55)};border-radius:0;clip-path:${chamfer(18)};background:linear-gradient(142deg,${alpha(c.a,.26)} 28px,transparent 29px),linear-gradient(-38deg,${alpha(c.b,.24)} 30px,transparent 31px),linear-gradient(116deg,transparent 66%,${alpha(c.a,.1)} 66%),${c.s}`,
    cellEdge:`1px solid ${alpha(c.a,.36)}`,cellTone:alpha(c.a,.06),
    dialog:`border:1px solid ${alpha(c.a,.6)};border-radius:0;clip-path:${chamfer(20)};background:linear-gradient(142deg,${alpha(c.a,.22)} 32px,transparent 33px),${c.s}`,
    notice:`border:1px solid ${alpha(c.b,.5)};border-radius:0;clip-path:${chamfer(10)};background:linear-gradient(-38deg,${alpha(c.b,.18)} 22px,transparent 23px),${c.s}`,
    title:`font-family:${FONT_NEO};font-weight:800;letter-spacing:.06em;text-transform:uppercase`,
    badge:'clip-path:polygon(.55em 0,100% 0,calc(100% - .55em) 100%,0 100%);padding:.24em 1.05em;border:0;border-radius:0',
    img:`clip-path:${chamfer(12)};border-radius:0`,
    action:`border:1px solid ${alpha(c.a,.6)};border-radius:0;clip-path:${bevel(10)};padding-inline:1.35em;background-image:linear-gradient(65deg,${alpha('#ffffff',.28)} 12px,transparent 12px),linear-gradient(-65deg,${alpha('#000000',.18)} 12px,transparent 12px)`,
    button:`background:${c.a};color:${c.o}`,
    focus:'clip-path:none',
    mark:'width:.8em;height:.72em;background:currentColor;clip-path:polygon(50% 0,100% 100%,0 100%)',
    input:`border-radius:0;border:1.5px solid ${c.a};background-image:linear-gradient(-45deg,${alpha(c.b,.55)} 9px,transparent 9px)`,
    meter:`height:13px;border-radius:0;clip-path:${bevel(8)}`,
    fill:`repeating-conic-gradient(from 45deg at 50% 100%,${c.hi} 0 45deg,transparent 45deg 90deg) 0 0/22px 100%,linear-gradient(110deg,${c.a} 30%,${c.o} 50%,${c.b} 70%)`,
    skel:`clip-path:${chamfer(10)};border:1px solid ${alpha(c.a,.3)}`,
    pageRule:`height:4px;width:100%;background:linear-gradient(100deg,${c.a},${c.hiStrong} 36%,${c.b} 37%,${c.a})`,
    liteCard:`border:1.5px solid ${c.a};border-radius:0;clip-path:${chamfer(18)}`,
    backdrop:alpha('#0c0724',.76)
  }),
  'liquid-glass':c=>({
    layout:'dock',nav:'pill',table:'soft',entry:'bloom',chartShape:'99px',
    chartTex:`radial-gradient(ellipse at 38% 5px,#ffffff 1px,transparent 4px),linear-gradient(90deg,${c.hiStrong},transparent 22% 72%,${c.loSoft} 90%,${c.hi})`,
    card:`background:${alpha(c.s,.74)};-webkit-backdrop-filter:blur(14px) saturate(145%);backdrop-filter:blur(14px) saturate(145%);border:1px solid ${alpha('#ffffff',.55)};border-radius:28px;background-image:radial-gradient(ellipse 68% 22px at 38% 0,${c.hiStrong},transparent),linear-gradient(125deg,${alpha('#ffffff',.18)},transparent 28% 72%,${alpha('#ffffff',.12)});box-shadow:inset 1px 2px 2px ${c.hiStrong},inset -2px -3px 5px ${alpha(c.a,.42)},inset 0 0 0 4px ${alpha('#ffffff',.08)},0 14px 30px ${c.lo}`,
    dockTone:alpha('#ffffff',.18),dockEdge:`1px solid ${alpha('#ffffff',.52)}`,
    dialog:`background:${alpha(c.s,.82)};-webkit-backdrop-filter:blur(16px) saturate(150%);backdrop-filter:blur(16px) saturate(150%);border:1px solid ${alpha('#ffffff',.6)};border-radius:28px;box-shadow:inset 1px 2px 2px ${c.hiStrong},0 18px 42px ${c.lo}`,
    notice:`background:${alpha(c.s,.76)};-webkit-backdrop-filter:blur(12px) saturate(140%);backdrop-filter:blur(12px) saturate(140%);border:1px solid ${alpha('#ffffff',.5)};border-radius:22px;box-shadow:inset 1px 2px 2px ${c.hiStrong},0 8px 20px ${c.loSoft}`,
    title:`font-family:${FONT_NEO};font-weight:600;letter-spacing:-.02em`,
    badge:`border-radius:99px;border:1px solid ${alpha('#ffffff',.65)};box-shadow:inset 0 1px 2px #ffffff,inset 0 -2px 3px ${c.loSoft};padding:.25em .95em`,
    petal:`width:.95em;height:.95em;border-radius:55% 12% 55% 50%;rotate:-20deg;background:radial-gradient(circle at 32% 30%,#ffffff 12%,transparent 28%),radial-gradient(at 65% 80%,${c.hiStrong},${alpha(c.a,.45)} 55%,${c.lo});box-shadow:inset 1px 1px 2px #ffffff,0 1px 2px ${c.lo}`,
    img:`border-radius:20px;border:1px solid ${alpha('#ffffff',.5)}`,
    action:`border-radius:99px;border:1px solid ${alpha('#ffffff',.62)};box-shadow:inset 0 2px 3px ${c.hiStrong},inset 0 -3px 6px ${alpha(c.a,.4)},0 4px 12px ${c.loSoft};background-image:radial-gradient(ellipse 68% 42% at 42% 0,${alpha('#ffffff',.62)},transparent 72%),linear-gradient(180deg,${alpha('#ffffff',.34)} 0%,${alpha('#ffffff',.08)} 40%,transparent 52%,${alpha('#000000',.12)} 100%);padding-inline:1.2em`,
    button:`background-color:${c.a};color:${c.o}`,
    active:`box-shadow:inset 0 3px 8px ${c.lo},inset 0 -2px 3px ${c.hiStrong}`,
    input:`border-radius:99px;border:1px solid ${alpha(c.a,.6)};box-shadow:inset 0 2px 3px ${c.hiStrong},inset 0 -3px 6px ${alpha(c.a,.32)},0 4px 10px ${c.loSoft};background-image:radial-gradient(ellipse 64% 38% at 32% 0,${alpha('#ffffff',.58)},transparent 72%),linear-gradient(180deg,${alpha('#ffffff',.28)} 0%,transparent 48%,${alpha('#000000',.05)} 100%);padding-inline:1.05em`,
    meter:`height:15px;border-radius:99px;padding:2px;box-shadow:inset 0 2px 4px ${c.lo},inset 0 -1px 1px ${c.hiStrong};background:${alpha(c.i,.12)}`,
    fill:`radial-gradient(circle at calc(100% - 6px) 35%,#ffffff 1px,transparent 4px),linear-gradient(180deg,${c.hi},${c.hiStrong} 22%,transparent 42%,${c.loSoft} 78%,${c.hi})`,
    skel:`border-radius:18px;border:1px solid ${alpha('#ffffff',.35)}`,
    pageRule:`height:4px;width:100%;border-radius:99px;background:linear-gradient(90deg,${c.a},#ffffff,${c.b})`,
    liteCard:`border:1.5px solid ${alpha(c.a,.65)};border-radius:28px`,
    backdrop:alpha(c.i,.3)
  })
})

function specFor(t){
  const {id,colors:{bg:g,surface:s,ink:i,accent:a,alt:b,onAccent:o}}=t
  const dark=lum(s)<.25
  const hi=dark?alpha('#ffffff',.18):alpha('#ffffff',.78)
  const hiStrong=dark?alpha('#ffffff',.34):alpha('#ffffff',.94)
  const lo=dark?alpha('#000000',.56):alpha('#000000',.18)
  const loSoft=dark?alpha('#000000',.34):alpha('#000000',.1)
  const ctx={
    g,s,i,a,b,o,dark,hi,hiStrong,lo,loSoft,onB:on(b),
    ruleLine:`border:0;border-bottom:1.5px solid ${i};background:transparent;border-radius:0;padding-inline:0`,
    sealBorder:`border:3px double ${o}`,
    chrome:`linear-gradient(180deg,${hiStrong} 0%,${alpha('#ffffff',.2)} 45%,${loSoft} 49%,transparent 65%,${hi} 100%)`
  }
  return SPECS[id](ctx)
}

function layoutRules(sp,t,rule){
  const {accent:a}=t.colors
  const actWrap='.mf-card > div:has(.mf-button,.mf-tab)'
  const acts='.mf-card > :is(.mf-button,.mf-tab)'
  const base=[
    rule('.mf-card','container-type:inline-size;container-name:mf-card;display:grid;grid-template-columns:minmax(0,1fr);gap:.65em .85em;align-items:start'),
    rule('.mf-card > *','grid-column:1 / -1;min-width:0;max-width:100%;margin-block:0'),
    rule('.mf-card > label','display:flex;flex-direction:column;gap:.3em;font-size:.86rem;line-height:1.35;min-width:0'),
    rule(actWrap,'display:flex;flex-wrap:wrap;gap:.45em;align-items:stretch'),
    rule(`${actWrap} > :is(.mf-button,.mf-tab)`,'margin:0')
  ]
  const cWide=body=>`@container mf-card (min-width:340px){${body}}`
  switch(sp.layout){
    case 'masthead':{
      const isSwiss=t.id==='swiss'
      return [
        ...base,
        rule('.mf-card',isSwiss?'grid-template-columns:repeat(3,minmax(0,1fr));gap:.6em .75em':'grid-template-columns:minmax(0,1.75fr) minmax(0,1fr);gap:.6em .75em'),
        rule('.mf-card > .mf-badge','justify-self:start;align-self:center;max-width:100%'),
        rule('.mf-card > h2',`border-bottom:${sp.headEdge};padding-bottom:.3em;margin-block:0;font-size:clamp(1.25rem,6.4cqi,2.05rem);line-height:1.12`),
        rule('.mf-card > p','padding-block:.1em .25em'),
        rule(actWrap,`justify-content:flex-start;border-top:${sp.footEdge};padding-top:.7em;margin-top:.15em`),
        rule(`${actWrap} > :is(.mf-button,.mf-tab)`,'flex:0 1 auto'),
        rule(acts,'justify-self:start;margin:0'),
        rule('.mf-dialog h2',`border-bottom:${sp.headEdge};padding-bottom:.35em;margin-bottom:.65em`),
        cWide([
          rule('.mf-card > .mf-badge',isSwiss?'grid-column:1 / 2;grid-row:1;justify-self:start':'grid-column:2 / 3;grid-row:1;justify-self:end'),
          rule('.mf-card > h2',isSwiss?'grid-column:2 / -1;grid-row:1;align-self:center':'grid-column:1 / 2;grid-row:1;align-self:center'),
          rule('.mf-card:not(:has(> .mf-badge)) > h2','grid-column:1 / -1'),
          rule('.mf-card:has(> label):has(> .mf-meter) > label',isSwiss?'grid-column:1 / 3;align-self:end':'grid-column:1 / 2;align-self:end'),
          rule('.mf-card:has(> label):has(> .mf-meter) > .mf-meter',isSwiss?'grid-column:3 / 4;align-self:end;width:100%;margin-bottom:.95em':'grid-column:2 / 3;align-self:end;width:100%;margin-bottom:.95em'),
          rule(actWrap,'grid-column:1 / -1;justify-content:flex-end'),
          rule(acts,'grid-column:1 / -1;justify-self:end')
        ].join(''))
      ]
    }
    case 'split-header':
      return [
        ...base,
        rule('.mf-card','grid-template-columns:minmax(0,1.18fr) minmax(0,.92fr);gap:.6em .9em'),
        rule('.mf-card > .mf-badge','justify-self:start;align-self:start;max-width:100%'),
        rule('.mf-card > h2','margin-block:0;font-size:clamp(1.24rem,5.8cqi,1.76rem);line-height:1.14'),
        rule(actWrap,`justify-content:flex-start;border-top:${sp.splitEdge};padding-top:.65em`),
        rule(acts,'margin:0'),
        cWide([
          rule('.mf-card > h2','grid-column:1;grid-row:1;align-self:center'),
          rule('.mf-card > .mf-badge','grid-column:2;grid-row:1;justify-self:end'),
          rule('.mf-card:not(:has(> .mf-badge)) > h2','grid-column:1 / -1'),
          rule('.mf-card:has(> p):has(> label,> .mf-meter) > p','grid-column:1;grid-row:2 / span 2;align-self:start;margin-block:0'),
          rule('.mf-card:has(> p):has(> label,> .mf-meter) > label',`grid-column:2;grid-row:2;padding-inline-start:.8em;border-inline-start:${sp.splitEdge}`),
          rule('.mf-card:has(> p):has(> label,> .mf-meter) > .mf-meter','grid-column:2;grid-row:3;align-self:end;width:calc(100% - .8em);margin-inline-start:.8em;margin-block:0'),
          rule(actWrap,'grid-column:1 / -1;justify-content:flex-end'),
          rule(acts,'grid-column:1 / -1')
        ].join(''))
      ]
    case 'sidebar':
      return [
        ...base,
        rule('.mf-card:has(> .mf-badge)','grid-template-columns:minmax(0,.38fr) minmax(0,1fr);column-gap:.9em'),
        rule('.mf-card::after','content:none'),
        rule('.mf-card > .mf-badge','justify-self:start;align-self:start;max-width:100%'),
        rule('.mf-card > h2','margin-block:0;font-size:clamp(1.26rem,6cqi,1.95rem)'),
        rule('.mf-card > p','margin-block:0'),
        rule(actWrap,'justify-content:flex-start;padding-top:.2em'),
        rule('.mf-notice',`border-inline-start:4px solid ${a}`),
        cWide([
          rule('.mf-card:has(> .mf-badge)::after',`content:"";grid-column:1;grid-row:1 / span 5;align-self:stretch;justify-self:stretch;border-inline-end:${sp.railEdge};background:${sp.railTone};pointer-events:none;z-index:0`),
          rule('.mf-card > .mf-badge','grid-column:1;grid-row:1;position:relative;z-index:1;align-self:start;justify-self:center;text-align:center;margin:.1em .45em 0 0;max-width:calc(100% - .55em)'),
          rule('.mf-card:has(> .mf-badge) > :is(h2,p,label,.mf-meter,img,div)','grid-column:2;position:relative;z-index:1'),
          rule('.mf-card:has(> .mf-badge) > :is(.mf-button,.mf-tab)','grid-column:2;justify-self:start;margin:0;position:relative;z-index:1')
        ].join(''))
      ]
    case 'ticket':
      return [
        ...base,
        rule('.mf-card','grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);gap:.55em 0;padding:0;overflow-x:visible'),
        rule('.mf-card::after','content:none'),
        rule('.mf-card > .mf-badge','justify-self:start;margin:.95em 1.1em .1em'),
        rule('.mf-card > :is(h2,p,label,img)','padding-inline:1.1em'),
        rule('.mf-card > h2','padding-top:.2em;margin-block:0;font-size:clamp(1.24rem,5.4cqi,1.72rem)'),
        rule('.mf-card > p','margin-block:0'),
        rule('.mf-card > label','margin-block:0'),
        rule('.mf-card > .mf-meter','width:calc(100% - 2.2em);margin:.1em 1.1em .3em'),
        rule(actWrap,`flex-direction:row;flex-wrap:wrap;justify-content:stretch;padding:.75em 1.1em 1em;border-top:${sp.stubEdge}`),
        rule(`${actWrap} > :is(.mf-button,.mf-tab)`,'flex:1 1 6.4em;min-width:0;padding-inline:.6em;gap:.3em;word-break:keep-all'),
        rule(acts,'margin:.2em 1.1em .5em;padding-inline:.6em;gap:.3em;word-break:keep-all'),
        rule('.mf-notice',`border-inline-end:${sp.stubEdge}`),
        cWide([
          rule('.mf-card::after',`content:"";grid-column:2;grid-row:1 / span 5;align-self:stretch;justify-self:stretch;border-inline-start:${sp.stubEdge};background:${sp.stubTone};pointer-events:none;z-index:0`),
          rule('.mf-card > :is(h2,p,label,img)','grid-column:1;padding-inline:1.1em'),
          rule('.mf-card > h2','padding-top:.95em'),
          rule('.mf-card > .mf-meter','grid-column:1;width:calc(100% - 2.2em);margin:.1em 1.1em 1.15em'),
          rule('.mf-card > .mf-badge','grid-column:2;grid-row:1;align-self:start;justify-self:stretch;text-align:center;margin:1em .65em .3em;position:relative;z-index:1'),
          rule(actWrap,'grid-column:2;grid-row:2 / span 4;align-self:stretch;flex-direction:column;justify-content:flex-end;gap:.45em;padding:.5em .65em 1.05em;border-top:0;position:relative;z-index:1'),
          rule(`${actWrap} > :is(.mf-button,.mf-tab)`,'width:100%;flex:none;padding-inline:.45em;gap:.28em;font-size:.92rem'),
          rule('.mf-card > .mf-tab','grid-column:2;grid-row:2;width:calc(100% - 1.3em);margin:.25em .65em 0;justify-self:stretch;position:relative;z-index:1;padding-inline:.45em;font-size:.92rem'),
          rule('.mf-card > .mf-button','grid-column:2;grid-row:3;width:calc(100% - 1.3em);margin:.15em .65em 1em;justify-self:stretch;position:relative;z-index:1;padding-inline:.45em;font-size:.92rem'),
          rule('.mf-card:not(:has(> .mf-badge)) > h2','grid-row:1')
        ].join(''))
      ]
    case 'centered-archive':
      return [
        ...base,
        rule('.mf-card','justify-items:center;text-align:center;gap:.7em'),
        rule('.mf-card > .mf-badge','justify-self:center'),
        rule('.mf-card > h2',`text-align:center;margin-block:.05em;padding-bottom:.25em;border-bottom:1px solid ${alpha(a,.34)};width:min(100%,14em);font-size:clamp(1.26rem,6cqi,2rem)`),
        rule('.mf-card > p','max-width:34ch;margin-inline:auto;text-align:center'),
        rule('.mf-card > label','width:min(100%,20em);align-items:center;text-align:center'),
        rule('.mf-card > .mf-meter','width:min(82%,18em);margin-inline:auto'),
        rule(actWrap,'justify-content:center;width:100%'),
        rule(acts,'justify-self:center;margin:0'),
        rule('.mf-dialog','text-align:center'),
        rule('.mf-dialog h2','text-align:center'),
        rule('.mf-dialog .mf-button','margin-inline:auto')
      ]
    case 'dock':
      return [
        ...base,
        rule('.mf-card','grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:.65em .75em;padding:0;overflow-x:visible'),
        rule('.mf-card > :is(.mf-badge,h2,p,img,label)','padding-inline:1.15em'),
        rule('.mf-card > .mf-badge','margin-top:1.15em;justify-self:start'),
        rule('.mf-card > h2','margin-block:0;font-size:clamp(1.28rem,6.2cqi,1.95rem)'),
        rule('.mf-card:not(:has(> .mf-badge)) > h2','margin-top:1.15em'),
        rule('.mf-card > p','margin-block:0'),
        rule('.mf-card > .mf-meter','width:calc(100% - 2.3em);margin:0 1.15em'),
        rule(actWrap,`background:${sp.dockTone};border-top:${sp.dockEdge};padding:.7em 1em;border-bottom-left-radius:inherit;border-bottom-right-radius:inherit;gap:.55em`),
        rule(`${actWrap} > :is(.mf-button,.mf-tab)`,'flex:1 1 100%;min-width:0;max-width:100%;white-space:nowrap;word-break:keep-all;padding-inline:.55em'),
        rule(acts,'margin:0 1.15em .85em'),
        rule('.mf-dialog .mf-button','width:100%;margin:0'),
        cWide([
          rule('.mf-card > :is(.mf-badge,h2,p,img)','grid-column:1 / -1;padding-inline:1.25em'),
          rule('.mf-card > label','grid-column:1;padding-inline:1.25em 0;align-self:end'),
          rule('.mf-card > .mf-meter','grid-column:2;width:calc(100% - 1.25em);margin:0 1.25em .8em 0;align-self:end'),
          rule('.mf-card:not(:has(> label)) > .mf-meter','grid-column:1 / -1;width:calc(100% - 2.5em);margin:0 1.25em'),
          rule('.mf-card:not(:has(> .mf-meter)) > label','grid-column:1 / -1;padding-inline:1.25em'),
          rule(actWrap,'grid-column:1 / -1;padding:.75em 1.15em'),
          rule(`${actWrap} > :is(.mf-button,.mf-tab)`,'flex:1 1 0;min-width:0;white-space:nowrap;word-break:keep-all;padding-inline:.65em'),
          rule(acts,'grid-column:1 / -1')
        ].join(''))
      ]
    case 'poster-band':
      return [
        ...base,
        rule('.mf-card','grid-template-columns:minmax(0,1.28fr) minmax(0,.72fr);gap:.65em .75em'),
        rule('.mf-card > .mf-badge','justify-self:start'),
        rule('.mf-card > h2','font-size:clamp(1.38rem,7cqi,2.25rem);line-height:1.06;margin-block:0'),
        rule('.mf-card > p',`border-inline-start:${sp.copyBar};padding-inline-start:.8em;margin-block:0`),
        rule(actWrap,'gap:.55em;padding-top:.15em'),
        rule(`${actWrap} > .mf-tab`,'flex:1 1 auto'),
        rule(`${actWrap} > .mf-button`,'flex:1.45 1 auto'),
        rule(acts,'margin:0'),
        cWide([
          rule('.mf-card > label','grid-column:1;align-self:end'),
          rule('.mf-card > .mf-meter','grid-column:2;align-self:end;margin-bottom:.75em;width:100%'),
          rule('.mf-card:not(:has(> label)) > .mf-meter','grid-column:1 / -1;margin-bottom:0'),
          rule('.mf-card:not(:has(> .mf-meter)) > label','grid-column:1 / -1')
        ].join(''))
      ]
    case 'panel-grid':
      return [
        ...base,
        rule('.mf-card','grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:.55em'),
        rule('.mf-card > .mf-badge','justify-self:start'),
        rule('.mf-card > h2',`padding:.45em .65em;border:${sp.cellEdge};background:${sp.cellTone};margin-block:0;font-size:clamp(1.26rem,5.8cqi,1.88rem)`),
        rule('.mf-card > p',`padding:.5em .65em;border:${sp.cellEdge};margin-block:0;max-width:none;justify-self:stretch`),
        rule('.mf-card > label',`padding:.5em .6em;border:${sp.cellEdge};background:${sp.cellTone}`),
        rule('.mf-card > .mf-meter','margin-block:0'),
        rule(actWrap,`gap:.5em;border-top:${sp.cellEdge};padding-top:.55em`),
        rule(`${actWrap} > :is(.mf-button,.mf-tab)`,'flex:1 1 100%;min-width:0;max-width:100%;white-space:nowrap;word-break:keep-all;padding-inline:.55em'),
        rule(acts,'margin:0'),
        rule('.mf-dialog h2',`padding:.38em .6em;border:${sp.cellEdge};background:${sp.cellTone}`),
        cWide([
          rule('.mf-card > label','grid-column:1'),
          rule('.mf-card > .mf-meter','grid-column:2;align-self:end;margin-block:0 1.05em'),
          rule('.mf-card:not(:has(> label)) > .mf-meter','grid-column:1 / -1;margin-block:0'),
          rule('.mf-card:not(:has(> .mf-meter)) > label','grid-column:1 / -1')
        ].join('')),
        `@container mf-card (min-width:300px){${rule(`${actWrap} > :is(.mf-button,.mf-tab)`,'flex:1 1 0;min-width:0;white-space:nowrap;word-break:keep-all;padding-inline:.65em')}}`
      ]
  }
}

function renderBusiness(t,sp,rule,scope,lite){
  const {id,colors:{surface:s,ink:i,accent:a,alt:b,onAccent:o},panel,title,body,pace}=t
  const paint=`background:${sp.chartTex && sp.chartTex!=='none'?sp.chartTex+',':''}${a};border-radius:${sp.chartShape}`
  const link='.mf-nav > button'
  const current={
    line:`box-shadow:inset 0 -3px 0 ${a};border-radius:0`,
    rail:`border-inline-start:5px solid ${b};box-shadow:inset 0 0 0 1px ${alpha(a,.75)};background:${alpha(a,.12)}`,
    pill:`background:${a};color:${o};border-radius:${id==='botanical'?'2em .25em':'99px'}`,
    block:`background:${i};color:${s};border-radius:${panel.borderRadius}`,
    ticket:`background:${alpha(a,.12)};border-inline:2px dashed ${a};border-radius:.35em`,
    seal:`border:3px double ${a};background:${alpha(a,.08)};border-radius:${panel.borderRadius}`
  }[sp.nav]
  const head={
    band:`background:${i};color:${s}`,
    grid:`background:${alpha(a,.15)}`,
    double:`border-block:4px double ${i};background:${alpha(i,.04)}`,
    ledger:`border-bottom:2px solid ${i}`,
    soft:`background:${alpha(a,.11)}`
  }[sp.table]
  const navBorder={
    line:`border-bottom:1.5px solid ${alpha(i,.28)};border-radius:0`,
    rail:`border-inline-start:2px solid ${alpha(a,.45)};border-block:1px solid ${alpha(i,.18)}`,
    pill:`border:1px solid ${alpha(i,.14)};border-radius:99px`,
    block:`border:2px solid ${i}`,
    ticket:`border-block:1.5px dashed ${alpha(i,.45)}`,
    seal:`border:3px double ${alpha(a,.55)}`
  }[sp.nav]
  const start={lift:'translateY(.65em)',slide:'translateX(-.85em)',bloom:'scale(.94)',punch:'scale(.96) rotate(-1deg)',scan:'translateY(-4px)',veil:'none'}[sp.entry]
  const time=Math.round(270*pace)+'ms'
  const ease=sp.entry==='scan'?'steps(5,end)':sp.entry==='punch'?'cubic-bezier(.18,.98,.42,1.45)':'cubic-bezier(.2,.75,.25,1)'
  const isGlass=id==='liquid-glass'
  return [
    rule('.mf-dialog',`border:0;max-height:calc(100% - 2rem);width:min(30rem,100% - 2rem);overflow:auto;overscroll-behavior:contain;margin:auto;font-family:${body.fontFamily};color:${i};background:${s};padding:1.45em;line-height:1.55`,sp.dialog),
    rule('.mf-dialog::backdrop',`background:${sp.backdrop||alpha('#060915',.66)}`,isGlass&&!lite&&'backdrop-filter:blur(4px)'),
    rule('.mf-dialog h2',decl(title),'font-size:clamp(1.3rem,5vw,1.95rem);margin-block:0 .5em',sp.title),
    rule('.mf-nav',`display:flex;flex-wrap:wrap;gap:.25rem;padding:.38rem;background:${s};color:${i};border-radius:${panel.borderRadius}`,navBorder),
    rule(link,`box-sizing:border-box;flex:1 1 auto;max-width:100%;min-width:44px;min-height:44px;padding:.5em .7em;overflow-wrap:anywhere;cursor:pointer;color:inherit;background:transparent;border:0;font:inherit;font-family:${title.fontFamily};font-style:${title.fontStyle||'normal'};letter-spacing:${title.letterSpacing};line-height:1.35`),
    rule(link+'[aria-current="page"]',current,'font-weight:700;text-decoration:underline;text-underline-offset:.24em'),
    sp.mark&&rule(link+'[aria-current="page"]::before','content:"";display:inline-block;margin-inline-end:.5em;vertical-align:middle',sp.mark),
    rule(link+':not(:disabled,[aria-disabled="true"],[aria-current="page"]):hover',`background:${alpha(i,.09)};text-decoration:underline`),
    rule('.mf-table',`width:100%;table-layout:fixed;border-collapse:${sp.table==='soft'?'separate':'collapse'};border-spacing:0 .2em;font-family:${body.fontFamily};font-variant-numeric:tabular-nums;color:${i};background:${s};line-height:1.45`),
    rule('.mf-table :is(th,td)',`padding:.58em clamp(.3em,2vw,.85em);text-align:start;overflow-wrap:anywhere;border-${sp.table==='grid'?'inline':'bottom'}:1px solid ${alpha(i,.2)}`,sp.table==='grid'&&`border-block:1px solid ${alpha(i,.2)}`),
    rule('.mf-table thead th',`font-family:${title.fontFamily};letter-spacing:${title.letterSpacing};font-weight:${Math.max(600,+title.fontWeight)}`,head),
    rule('.mf-table :is(td,th):last-child','text-align:end'),
    rule('.mf-table tbody tr:nth-child(even)',`background:${alpha(i,.04)}`),
    rule('.mf-table tbody tr:is(:focus-within,:hover)',`background:${alpha(a,.12)}`),
    sp.table==='soft'&&rule('.mf-table tr > :first-child','border-radius:.75em 0 0 .75em'),
    sp.table==='soft'&&rule('.mf-table tr > :last-child','border-radius:0 .75em .75em 0'),
    rule('.mf-skeleton',`position:relative;overflow:hidden;height:3.8em;padding:.55em .7em .55em min(4.3em,28%);background:linear-gradient(${alpha(a,.32)} 0 0) left top/60% 24% no-repeat content-box,linear-gradient(${alpha(i,.18)} 0 0) left 56%/100% 17% no-repeat content-box,linear-gradient(${alpha(i,.16)} 0 0) left bottom/80% 17% no-repeat content-box${sp.skelBg?','+sp.skelBg:''},${s}`,sp.skel),
    rule('.mf-skeleton::before','content:"";position:absolute;inset-block:.5em;inset-inline-start:.5em;width:min(3em,20%);opacity:.34',paint),
    rule('.mf-notice',`position:relative;font-family:${body.fontFamily};color:${i};background:${s};line-height:1.55;padding:.95em 1.1em .95em 1.85em`,sp.notice),
    rule('.mf-notice::before','content:"";position:absolute;inset-block:.9em;inset-inline-start:.72em;width:.36em;pointer-events:none',`background:${id==='minimal'||id==='wabi'||id==='couture'?a:`linear-gradient(180deg,${a},${b})`};border-radius:${sp.chartShape}`),
    rule('.mf-page',`font-family:${body.fontFamily};color:${i};background:${s};line-height:1.55;display:flow-root;padding:.25em 0`),
    rule('.mf-page::before','content:"";display:block;margin-block-end:.85em',sp.pageRule),
    rule('.mf-chart',`height:8.2rem;display:flex;align-items:flex-end;justify-content:space-evenly;gap:min(2.2%,.85rem);padding:.65rem .55rem 0;border-bottom:1.5px solid ${alpha(i,.48)};background:repeating-linear-gradient(to top,transparent 0 calc(25% - 1px),${alpha(i,.13)} calc(25% - 1px) 25%) content-box,${s}`),
    rule('.mf-chart > i','display:block;flex:1 1 0;min-width:0;max-width:3.2em;height:clamp(0%,var(--value,0%),100%);transform-origin:bottom',paint),
    id==='bauhaus'&&rule('.mf-chart > i:nth-child(3n+2)',`background:${b}`)+rule('.mf-chart > i:nth-child(3n)',`background:${i}`),
    rule(':is(.mf-page,.mf-chart,.mf-nav)[hidden]','display:none'),
    !lite&&`@media (prefers-reduced-motion:no-preference){
      @keyframes ${scope}-enter{from{opacity:0;transform:${start}}}
      @keyframes ${scope}-sweep{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
      @keyframes ${scope}-grow{from{transform:scaleY(0)}}
      ${rule(':is(.mf-dialog[open],.mf-notice,.mf-page)',`animation:${scope}-enter ${time} ${ease}`)}
      ${rule('.mf-chart > i',`animation:${scope}-grow ${time} ease-out;transition:height ${time} ease-out`)}
      ${rule('.mf-skeleton::after',`content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 30%,${alpha(s,.75)} 50%,transparent 70%);animation:${scope}-sweep ${Math.round(1250*pace)}ms ease-in-out 2`)}
      ${rule(link,'transition:background-color .16s,color .16s')}
    }`,
    `@media (forced-colors:active){${rule('.mf-chart > i','background:CanvasText;forced-color-adjust:none')}${rule(link+'[aria-current="page"]','outline:2px solid Highlight;outline-offset:-3px')}}`
  ].filter(Boolean).join('')
}

export function kit(id,palette,{quality='full'}={}){
  if(!['full','lite'].includes(quality))throw new RangeError(`Unknown kit quality: ${quality}`)
  const lite=quality==='lite'
  const t=theme(id,palette)
  const className=`mf-kit-${t.id}--${t.palette}${lite?'--lite':''}`
  const root=`.${className}`
  const sp=specFor(t)
  const {ink:i,surface:s,accent:a,onAccent:o}=t.colors
  const radius=t.panel.borderRadius
  const action=':is(.mf-button,.mf-tab)'
  const interactive=':is(.mf-button,.mf-tab,.mf-input)'
  const enabled=':not(:disabled,[aria-disabled="true"])'
  const fill=`background:${sp.fill?sp.fill+',':''}${a};border-radius:inherit`
  const rule=(selector,...styles)=>`${root} ${selector}{${styles.filter(Boolean).join(';')}}\n`
  const controls=':is(.mf-button,.mf-tab,.mf-input,.mf-nav > button)'
  const panels=':is(.mf-card,.mf-dialog,.mf-notice)'
  const opaque=id==='liquid-glass'&&rule(panels,`background:${s};-webkit-backdrop-filter:none;backdrop-filter:none`)
  const css=[
    rule(`:is(${kitParts.map(p=>'.mf-'+p).join(',')})`,'box-sizing:border-box;min-width:0;max-width:100%;overflow-wrap:anywhere;vertical-align:middle'),
    rule('.mf-card',`position:relative;color:${i};background:${s};padding:1.3em;font-family:${t.body.fontFamily};line-height:1.55`,sp.card),
    rule('.mf-card h2',decl(t.title),'margin-block:.42em .32em',sp.title),
    rule('.mf-card p',decl(t.body),'margin-block:.65em .95em;overflow-wrap:anywhere'),
    rule('.mf-card img',`box-sizing:border-box;display:block;width:100%;height:auto;object-fit:cover;border-radius:${radius};margin-block:.4em .8em`,sp.img),
    rule('.mf-badge',decl(t.label),'vertical-align:middle',sp.badge),
    rule(interactive,`appearance:none;min-height:44px;font:inherit;font-family:${t.title.fontFamily};font-size:1rem;line-height:1.3;color:${i};background:${s};border:1px solid ${alpha(i,.55)};border-radius:${radius};padding:.56em .95em;transition-property:translate,filter,background-color,color,box-shadow;transition-duration:${Math.round(155*t.pace)}ms`),
    rule('.mf-input',`width:100%;caret-color:${a}`,sp.input),
    rule('.mf-input::placeholder',`color:${i};opacity:.68`),
    rule(action,`cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:.45em;max-width:100%;margin:.25em .28em;font-weight:${Math.max(600,+t.title.fontWeight)};letter-spacing:${t.title.letterSpacing};white-space:normal`,sp.action),
    rule('.mf-button',`background-color:${a};color:${o}`,sp.button),
    rule('.mf-tab[aria-pressed="true"]',`background-color:${i};color:${s};border-color:${i};text-decoration:underline;text-underline-offset:.2em`),
    sp.mark&&rule(action+'::before','content:"";flex:none;display:inline-block',sp.mark),
    sp.petal&&rule('.mf-badge::before','content:"";display:inline-block;margin-inline-end:.42em;vertical-align:middle',sp.petal),
    sp.orbit&&rule('.mf-card::before','content:"";pointer-events:none',sp.orbit),
    rule('.mf-meter',`appearance:none;display:block;width:100%;height:8px;border:0;border-radius:${radius};overflow:hidden;background:${alpha(i,.16)};color:${a};accent-color:${a};margin-block:.5em`,sp.meter),
    rule('.mf-meter::-webkit-progress-bar','background:transparent'),
    rule('.mf-meter::-webkit-progress-value',fill),
    rule('.mf-meter::-moz-progress-bar',fill),
    ...layoutRules(sp,t,rule),
    `@media (hover:hover){${rule(action+enabled+':hover','translate:0 -1.5px;filter:brightness(1.07)',id==='shadow-play'?`background:${s};color:${i};border-color:${i}`:'')}${rule('.mf-input'+enabled+':hover',`border-color:${a}`)}}`,
    rule(action+enabled+':active','translate:0 1.5px;filter:brightness(.92)',sp.active),
    renderBusiness(t,sp,rule,className,lite),
    rule(controls+':is(:disabled,[aria-disabled="true"])','opacity:.54;cursor:not-allowed;filter:grayscale(.6)'),
    rule(controls+':focus-visible',`outline:3px solid ${i};outline-offset:3px;box-shadow:0 0 0 3px ${s}`,sp.focus),
    lite?rule(panels,`box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none;background-color:${s};background-image:none`)+rule('.mf-card',sp.liteCard)+rule(controls,'transition:none;filter:none!important;translate:none!important'):'',
    opaque?`@supports not (backdrop-filter:blur(1px)){${opaque}}@media (prefers-reduced-transparency:reduce){${opaque}${rule(interactive,'transition:none;translate:none!important')}}`:'',
    `@media (max-width:480px){${rule('.mf-card h2','font-size:clamp(1.28rem,6.6vw,1.9rem)')}${rule(action,'padding-inline:.68em')}}`,
    `@media (prefers-reduced-motion:reduce){${rule(interactive,'transition:none;translate:none!important')}}`
  ].join('')
  return {css,className}
}
