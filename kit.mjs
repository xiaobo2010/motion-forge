import {theme} from './themes.mjs'

export const kitParts=Object.freeze(['card','button','badge','input','meter','tab','dialog','nav','table','skeleton','notice','page','chart'])
const declarations=obj=>Object.entries(obj).map(([k,v])=>`${k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())}:${v};`).join('')

function details({id,colors:{surface:s,ink:i,accent:a,alt:b,onAccent:o,bg:g},stage,rule}){
  const cuts='polygon(10px 0,100% 0,100% calc(100% - 10px),calc(100% - 10px) 100%,0 100%,0 10px)'
  const bars=`repeating-linear-gradient(110deg,transparent 0 10px,${s} 10px 13px)`
  const dots=`radial-gradient(${i}55 1px,transparent 1.3px)`
  const leaf='border-radius:1.6em .15em'
  const book=`border:0;border-bottom:1px solid ${i};background:transparent;border-radius:0`
  const chrome='linear-gradient(#fff4,transparent 48%,#0002 50%,transparent)'
  const seat=`box-shadow:inset 0 -4px #0002,inset 0 3px #fff4,0 3px 0 ${i}44`
  const seal=`border:3px double ${o}`
  if(id==='isometric'){
    const wall=`box-shadow:1px 1px ${i},2px 2px ${i},3px 3px ${i},4px 4px ${i},5px 5px ${i}`
    const socket=`border:2px solid ${i};box-shadow:inset 3px 3px ${i}40`
    return {
      action:`border:2px solid ${i};${wall};margin:.4em .5em`,active:`translate:4px 4px;box-shadow:1px 1px ${i}`,
      mark:`width:1em;height:1.12em;clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%);background:conic-gradient(from 60deg,${i} 120deg,${b} 120deg 240deg,${s} 240deg)`,
      input:socket,meter:`${socket};height:18px;padding:2px;background:${g}`,fill:`repeating-linear-gradient(90deg,transparent 0 14px,${g} 14px 17px)`}
  }
  if(id==='porcelain'){
    const well='box-shadow:inset 0 3px 6px #45281047,inset 0 -2px #fff9,0 2px #fffaf1'
    const rim='border:2px solid #fffaf1;box-shadow:inset 0 -3px 4px #5f392735,0 2px 0 #877766,0 5px 8px #59352030'
    return {action:rim,active:well,badge:rim,input:`${well};border-color:#9e897c`,
      meter:`${well};height:15px;padding:3px;background:#91755735`,fill:'linear-gradient(#fff5,transparent 45%,#45281033)'}
  }
  if(id==='facets'){
    const bevel=`clip-path:polygon(11px 0,calc(100% - 11px) 0,100% 50%,calc(100% - 11px) 100%,11px 100%,0 50%);background-image:linear-gradient(65deg,#fff6 14px,transparent 14px),linear-gradient(-65deg,#0004 14px,transparent 14px)`
    return {action:`${bevel};padding-inline:1.5em`,focus:'clip-path:none',img:`clip-path:${cuts}`,
      mark:'width:.85em;height:.75em;background:currentColor;clip-path:polygon(50% 0,100% 100%,0 100%)',
      input:`border-color:${a};background-image:linear-gradient(-45deg,${b} 9px,transparent 9px)`,
      meter:`height:13px;${bevel}`,fill:`repeating-conic-gradient(from 45deg at 50% 100%,#fff4 0 45deg,transparent 45deg 90deg) 0 0/24px 100%,linear-gradient(110deg,${a} 30%,${o} 50%,${b} 70%)`}
  }
  if(id==='liquid-glass'){
    const lens=`border:1px solid #ffffff91;box-shadow:inset 0 2px 3px #fffa,inset 0 -3px 6px ${a}66,0 4px 10px #00133438;background-image:radial-gradient(ellipse 34% 8px at 36% 11px,transparent 72%,#fffc 76%,transparent 100%);background-position:0 0;background-size:100% 9px;background-repeat:no-repeat`
    const drop=`width:1em;height:1em;border-radius:55% 12% 55% 50%;rotate:-20deg;background:radial-gradient(circle at 32% 30%,white 9%,transparent 23%),radial-gradient(at 65% 80%,#fffc,${a}55 50%,#00133480);box-shadow:inset 1px 1px 2px white,0 1px 2px #00133488`
    return {action:lens,petal:drop,input:`${lens};border-color:${a}99`,active:'box-shadow:inset 0 3px 8px #00133466,inset 0 -2px 3px white',
      meter:`height:16px;padding:2px;box-shadow:inset 0 2px 4px #001334aa,inset 0 -1px 1px #fff9`,
      fill:`radial-gradient(circle at calc(100% - 6px) 35%,white 1px,transparent 4px),linear-gradient(#fff4,#fffd 20%,transparent 40%,#00133444 78%,#fffa)`}
  }
  const themes={
    anime:{
      card:`border:4px solid #090909;box-shadow:6px 6px #090909,10px 10px ${b};background:linear-gradient(105deg,${s} 57%,transparent),${dots} 0 0/5px 5px,${s}`,
      title:`font-weight:1000;padding-block:.12em`,
      img:`clip-path:polygon(0 7%,100% 0,100% 94%,0 100%);border-block:7px solid #090909;border-radius:0`,
      action:`border:3px solid #090909;border-radius:0;transform:skew(-11deg);font-weight:950;font-style:italic;box-shadow:3px 3px #090909,6px 6px ${b};margin:.25em .45em;background-image:radial-gradient(ellipse,transparent 45%,#0002),repeating-conic-gradient(from 8deg,transparent 0 12deg,#0002 12deg 13deg)`,
      badge:`background:#090909;color:white;border:0;border-radius:0;transform:rotate(-6deg) skew(-10deg);font:italic 950 1.05em/1.3 sans-serif;box-shadow:-4px 3px ${a};padding:.28em .8em`,
      input:`border:3px solid #090909;border-radius:0;box-shadow:3px 3px ${a}`,
      meter:`height:14px;border:2px solid #090909;border-radius:0`,fill:bars},
    shojo:{
      card:`border-radius:2.3em .8em;background:radial-gradient(circle at 50% 0,transparent 3px,${a}88 4px 5px,transparent 6px) 0 0/14px 10px repeat-x,radial-gradient(circle at 50% 100%,transparent 3px,${a}88 4px 5px,transparent 6px) 0 100%/14px 10px repeat-x,radial-gradient(ellipse at top right,${b}26,transparent 60%),${s}`,
      title:`font-family:"Songti SC",serif;text-shadow:0 2px ${a}40;font-weight:500`,
      img:`border-radius:50% 50% 1.2em 1.2em/20% 20% 1.2em 1.2em;outline:1px solid ${a};outline-offset:3px`,
      action:`border-radius:99px;box-shadow:0 0 0 2px ${s},0 0 0 3px ${a}88;letter-spacing:.1em;margin:4px`,
      mark:`width:.9em;height:.9em;background:currentColor;clip-path:polygon(50% 0,61% 39%,100% 50%,61% 61%,50% 100%,39% 61%,0 50%,39% 39%)`,
      badge:`background:${s};color:${i};border:1px solid ${a};padding:.5em 1.35em;font-family:serif;box-shadow:3px 3px ${a}33`,
      petal:`width:.8em;height:.85em;background:${a};border-radius:90% 0;rotate:20deg;box-shadow:.55em -.65em ${b}99`,
      input:`border-radius:99px;border:1px dotted ${a};padding-inline:1.2em`,fill:`radial-gradient(${o}70 1px,transparent 2px) 0 0/8px 100%`},
    mecha:{
      card:`border:2px solid ${i};border-radius:0;clip-path:${cuts};background:repeating-linear-gradient(120deg,${b} 0 6px,${i} 6px 12px) right top/38% 9px no-repeat,linear-gradient(135deg,transparent 72%,${i}60 72% calc(72% + 1px),${i}09 calc(72% + 1px)),${s};box-shadow:inset 0 0 0 6px ${g},inset 0 0 0 7px ${i}66`,
      title:`text-transform:uppercase;border-left:8px solid ${a};padding-left:.35em`,img:`clip-path:${cuts}`,
      action:`border-radius:0;border:2px solid ${i};font-weight:900;text-transform:uppercase;box-shadow:inset 0 -4px #0003;background-image:linear-gradient(135deg,${i} 8px,transparent 8px),linear-gradient(-45deg,${i} 8px,transparent 8px)`,
      mark:`width:1em;height:1em;background:repeating-linear-gradient(115deg,currentColor 0 2px,transparent 2px 4px)`,
      badge:`clip-path:${cuts};padding:.24em 1.1em;border:0;border-radius:0`,input:`border-radius:0;border-left:7px solid ${b};box-shadow:inset 0 3px ${i}33`,meter:`height:16px;border:2px solid ${i};padding:2px;border-radius:0`,fill:bars},
    'after-school':{
      card:`border-radius:2em 2em .4em .4em;border:5px double ${i}99;box-shadow:inset 0 -9px ${i}20,0 9px 0 ${i}33;background:linear-gradient(0deg,transparent 24%,${i}12 24% 26%,transparent 26% 28%,${i}12 28% 29%,transparent 29%),radial-gradient(ellipse at 90% 8%,${b}55,transparent 53%),${s}`,
      title:'font-family:"Songti SC",serif;font-weight:400;letter-spacing:.09em',img:`border-radius:1.2em;border:4px solid ${i}77;outline:1px solid ${s};outline-offset:-6px`,
      action:`font-family:"Songti SC",serif;font-weight:500;letter-spacing:.11em;border-radius:.2em;box-shadow:0 3px ${i}55`,
      mark:`height:.9em;width:.55em;border-right:1px dashed currentColor;background:radial-gradient(circle at left,currentColor 2px,transparent 3px)`,
      badge:`border-radius:0;padding:.3em 1.2em;background:radial-gradient(${s} 2px,transparent 2.5px) left center/7px 8px repeat-y,radial-gradient(${s} 2px,transparent 2.5px) right center/7px 8px repeat-y,${a}`,
      input:book,meter:'height:5px',fill:`linear-gradient(90deg,${a},${b})`},
    grimoire:{
      card:`border-radius:.25em;background:radial-gradient(circle,transparent 37%,${a}88 38% 39%,transparent 40% 55%,${a}99 56% 57%,transparent 58%) right -4em top -4em/15em 15em no-repeat,${s};isolation:isolate`,
      orbit:`position:absolute;z-index:-1;inset:0;border-radius:inherit;background:repeating-conic-gradient(${b}77 0 1deg,transparent 1deg 6deg) right -1em top -1em/9em 9em no-repeat;mask:radial-gradient(transparent 57%,black 58% 68%,transparent 69%) right -1em top -1em/9em 9em no-repeat`,
      title:`font-family:Georgia,"Songti SC",serif;font-weight:500`,img:`border-radius:50% 50% 0 0/35% 35% 0 0;outline:3px double ${a}`,
      action:`border-radius:1em 0;border:3px double currentColor;letter-spacing:.09em`,mark:`width:.55em;height:.55em;rotate:45deg;border:1px solid currentColor;outline:1px dotted currentColor;outline-offset:2px`,
      badge:`${seal};border-radius:0;padding:.25em 1.5em;clip-path:polygon(0 50%,.9em 0,calc(100% - .9em) 0,100% 50%,calc(100% - .9em) 100%,.9em 100%)`,input:`border:3px double ${a};border-radius:0`,meter:`border:1px solid ${b};padding:2px;height:11px`,fill:`linear-gradient(90deg,${a},${b},${a})`},
    'shadow-play':{
      card:`border-radius:0;border:1px solid ${i};box-shadow:7px 7px ${i};background:radial-gradient(circle at calc(100% - 1em) .8em,${s} 1.4em,transparent 1.45em),radial-gradient(circle at calc(100% - 1.6em) 1.45em,${i} 1.4em,transparent 1.45em),${s}`,
      title:`letter-spacing:.1em;padding-right:1em;text-shadow:none`,img:`filter:grayscale(1) contrast(2);border-radius:0;clip-path:polygon(0 0,100% 0,100% 100%,25% 94%,0 100%)`,
      action:`border-radius:0;border:1px solid ${i}`,button:`background:${i};color:${s}`,mark:`width:1em;height:1em;background:currentColor;border-radius:50%;mask:radial-gradient(circle at 72% 30%,transparent 44%,black 46%)`,
      badge:`background:${i};color:${s};border-radius:0;mask:radial-gradient(circle at 100% 50%,transparent 5px,black 6px);padding-right:1em`,input:`${book};border-bottom-width:3px`,meter:`height:7px;border-radius:0`,fill:`linear-gradient(${i},${i})`},
    claude:{action:'border-radius:.55em;font-family:Georgia,serif;font-weight:500',mark:`width:1em;height:2px;background:currentColor;rotate:-12deg`,input:book,meter:'height:3px'},
    'sci-fi':{action:`border-radius:0;box-shadow:inset 0 0 0 3px ${g};text-transform:uppercase`,mark:'width:.6em;height:.6em;border:1px solid currentColor;border-radius:50%;background:radial-gradient(currentColor 1px,transparent 2px)',input:`border-color:${a};border-right:5px solid ${b}`,fill:`repeating-linear-gradient(90deg,transparent 0 6px,${s} 6px 7px)`},
    swiss:{action:`border:0;border-top:4px solid ${i};justify-content:flex-start;min-width:min(8em,100%)`,input:`${book};border-bottom-width:2px`,meter:'border-radius:0;height:8px'},
    postmodern:{action:`border:2px solid ${i};border-radius:0 1em;box-shadow:4px -3px ${b};rotate:-2deg`,input:`box-shadow:-4px 4px ${a}`,badge:'rotate:4deg',meter:`box-shadow:3px 3px ${b}`},
    bauhaus:{action:'border-radius:0 3em 3em 0',mark:'width:.9em;height:.9em;border-radius:50%;background:currentColor',input:`border:0;border-left:10px solid ${b}`,meter:`height:12px;border-radius:0;border-right:1em solid ${b}`},
    brutalist:{action:`border:3px solid ${i};box-shadow:5px 5px ${i};text-transform:uppercase`,input:`border:3px solid ${i}`,meter:`height:18px;border:3px solid ${i};border-radius:0`},
    cyberpunk:{action:`box-shadow:3px 0 ${b},-3px 0 ${a};text-transform:uppercase;border-bottom:3px solid ${b}`,input:`border-color:${b};box-shadow:0 0 9px ${b}55`,fill:`linear-gradient(90deg,${a} 85%,${b} 85%)`},
    wabi:{action:'border-radius:1px 8px 3px 6px;font-weight:400;letter-spacing:.15em',input:`${book};border-color:${b}`,badge:`background:transparent;color:${i};border-bottom:1px solid ${a}`,meter:'height:1px'},
    ink:{action:`${seal};padding:.5em .8em;letter-spacing:.16em`,input:book,badge:'rotate:-4deg',meter:'height:4px;border-radius:70% 15%'},
    deco:{action:`${seal};letter-spacing:.16em;text-transform:uppercase`,mark:'width:1em;height:.8em;background:repeating-conic-gradient(from -45deg at 50% 100%,currentColor 0 6deg,transparent 6deg 18deg);clip-path:polygon(0 0,100% 0,50% 100%)',input:`border:3px double ${a};text-align:center`,fill:rule.backgroundImage},
    y2k:{action:`font-style:italic;border-radius:99px;background-image:${chrome};box-shadow:0 3px ${i}`,input:`border:3px double ${i};box-shadow:inset 0 3px 5px ${b}40`,fill:chrome},
    soft:{action:`border-radius:2em;${seat};padding-inline:1.4em`,input:`border:0;box-shadow:inset 0 3px 8px ${i}30`,meter:`height:14px;${seat}`},
    letterpress:{action:`border-block:4px double currentColor;font-family:Georgia,serif;text-transform:uppercase`,input:`${book};border-bottom:4px double ${i}`,img:'filter:grayscale(1)',meter:'height:2px;border-radius:0'},
    dream:{action:`border-radius:50%/1em;box-shadow:0 0 20px ${a}55;background-image:radial-gradient(at top right,${b}66,transparent 60%)`,input:`border-color:${a}99;background:${s}bb`,fill:`radial-gradient(ellipse,${b},${a})`},
    space:{action:`letter-spacing:.18em;border-radius:50px;padding-inline:1.4em`,mark:'width:.75em;height:.75em;border:1px solid currentColor;border-radius:50%;outline:1px dotted currentColor;outline-offset:3px',input:`border-bottom:2px solid ${b}`,meter:'height:2px',card:`background-image:${stage.backgroundImage};background-size:${stage.backgroundSize}`},
    botanical:{action:leaf,input:`${leaf};border-color:${a}`,img:leaf,mark:'width:.9em;height:.65em;border-radius:90% 0;background:currentColor',meter:'border-radius:100% 0'},
    terminal:{action:'border-radius:0',mark:'width:.45em;height:.45em;border:solid currentColor;border-width:2px 2px 0 0;rotate:45deg',card:`background-image:${stage.backgroundImage}`,input:`border-radius:0;border-color:${a};caret-color:${a}`,meter:'border-radius:0;height:1em',fill:`repeating-linear-gradient(90deg,transparent 0 .6em,${g} .6em .8em)`},
    kawaii:{action:`border:3px solid ${s};outline:1px solid ${i};box-shadow:2px 4px ${i};border-radius:1.3em .7em;rotate:-2deg`,input:`border:2px dashed ${a}`,badge:'rotate:5deg',meter:`border:2px dotted ${b};height:12px`},
    blueprint:{action:`outline:1px dashed ${a};outline-offset:3px;margin:4px`,mark:'width:.8em;height:.8em;background:linear-gradient(currentColor,currentColor) center/1px 100% no-repeat,linear-gradient(currentColor,currentColor) center/100% 1px no-repeat',input:`border:1px dashed ${a}`,fill:`repeating-linear-gradient(90deg,transparent 0 9px,${g} 9px 10px)`},
    couture:{action:'font-weight:400;font-style:italic;letter-spacing:.15em;padding-inline:1.6em',input:`${book};font-style:italic`,img:'aspect-ratio:3/4;object-position:50% 30%',meter:'height:1px'},
    rave:{action:`transform:skew(-9deg);font-style:italic;box-shadow:-5px 0 ${b};border-right:6px solid ${i}`,input:`border-left:6px solid ${a}`,fill:bars,meter:'height:12px;border-radius:0'},
    city:{action:`border-radius:.4em .4em 0 0;border-bottom:4px solid ${b}`,mark:'width:.8em;height:.8em;border-radius:50%;background:linear-gradient(currentColor 60%,transparent 60% 72%,currentColor 72%)',input:`border-bottom:3px solid ${a}`,meter:`height:6px;box-shadow:0 3px ${b}`},
    noir:{action:`border-block:5px solid #080808;letter-spacing:.12em`,img:'filter:grayscale(1) contrast(1.25);aspect-ratio:2.35',input:book,meter:`border-block:3px solid #080808;height:10px;border-radius:0`},
    memphis:{action:`border:2px solid ${i};box-shadow:4px 4px ${b};border-radius:1em 0 0`,mark:'width:.9em;height:.9em;background:currentColor;clip-path:polygon(0 0,100% 35%,20% 100%)',input:`padding-left:1.8em;background:${dots} left/7px 7px repeat-y,${s}`,fill:`${dots} 0 0/6px 6px`},
    ocean:{action:`border-radius:0 1.6em;background-image:linear-gradient(150deg,#fff3,transparent 55%)`,mark:'width:.65em;height:.65em;border-radius:50%;border:1px solid currentColor;box-shadow:.38em -.42em 0 -.18em currentColor',input:`border-radius:0 1.3em;border-bottom:2px solid ${a}`,meter:'border-radius:100%;height:9px'},
    riso:{action:`box-shadow:3px 2px ${b},-2px -2px ${a};background-image:${dots};background-size:4px 4px`,input:`box-shadow:2px -2px ${b}`,badge:`box-shadow:-2px 2px ${b}`,meter:`border-radius:0;box-shadow:2px 2px ${b}`},
    industrial:{action:`border:2px solid ${i};padding-inline:1.35em;background-image:radial-gradient(circle at 8px 50%,currentColor 2px,transparent 3px),radial-gradient(circle at calc(100% - 8px) 50%,currentColor 2px,transparent 3px)`,input:`border:2px inset ${a};font-variant-numeric:tabular-nums`,meter:`border:2px solid ${b};height:12px;border-radius:2px`},
    minimal:{action:`border-radius:.55em;font-weight:500;box-shadow:0 1px 3px ${i}15`,input:`border:1px solid ${i}40;border-radius:.55em`,meter:'height:3px'},
    motorsport:{action:`font-style:italic;text-transform:uppercase;transform:skew(-8deg);border-left:6px solid ${b};font-variant-numeric:tabular-nums`,mark:'width:1em;height:.9em;background:repeating-linear-gradient(110deg,currentColor 0 3px,transparent 3px 5px)',input:'text-align:right;font-variant-numeric:tabular-nums',meter:'height:11px;border-radius:0',fill:rule.backgroundImage},
    craft:{action:'outline:1px dashed currentColor;outline-offset:-5px;border-radius:0 .4em .4em 0',input:`border:1px dashed ${a};border-left:4px solid ${b}`,meter:`height:6px;border-radius:0`,fill:`repeating-linear-gradient(90deg,transparent 0 7px,${s} 7px 10px)`},
    pixel:{action:`box-shadow:0 -3px ${i},-3px 0 ${i},3px 0 ${i},0 5px ${i};margin:5px;text-transform:uppercase`,input:`border:3px solid ${i};caret-color:${a}`,img:'image-rendering:pixelated',meter:`height:16px;border-radius:0;border:3px solid ${i}`,fill:`repeating-linear-gradient(90deg,transparent 0 10px,${g} 10px 13px)`}
  }
  return themes[id]
}

function business(t,d,rule,scope,lite){
  const {id,colors:{ink:i,surface:s,accent:a,alt:b,onAccent:o},panel,title,body,pace}=t
  const stripe=(angle,step,width)=>`repeating-linear-gradient(${angle}deg,transparent 0 ${step-width}px,${s} ${step-width}px ${step}px)`
  const dot=(size,step)=>`radial-gradient(${s} ${size}px,transparent ${size+.4}px) 0 0/${step}px ${step}px`
  const [nav,table,entry,shape,texture]=({
    claude:['line','ledger','lift','2px 2px 0 0',`linear-gradient(${i} 2px,transparent 2px)`],
    'sci-fi':['rail','grid','scan','1px',stripe(0,7,1)],
    shojo:['pill','soft','bloom','80% 20% 4px 4px / 20px 14px 4px 4px',dot(1,9)],
    mecha:['rail','band','slide','0',`${stripe(120,13,3)},linear-gradient(${b} 6px,transparent 6px)`],
    'after-school':['ticket','ledger','slide','6px 6px 0 0',`linear-gradient(${b} 4px,${s} 4px 6px,transparent 6px)`],
    grimoire:['seal','double','bloom','50% 50% 0 0 / 19px 19px 0 0',`linear-gradient(90deg,transparent 42%,${b} 42% 58%,transparent 58%)`],
    'shadow-play':['block','band','veil','0 32px 0 0',`linear-gradient(${i},${i})`],
    anime:['block','band','punch','0',`${dot(1.2,5)},linear-gradient(164deg,${i} 10px,transparent 11px)`],
    swiss:['line','band','slide','0',`linear-gradient(${i} 5px,${s} 5px 8px,transparent 8px)`],
    postmodern:['block','soft','punch','0 18px 0 12px',`linear-gradient(135deg,${b} 14px,transparent 14px)`],
    bauhaus:['pill','band','lift','40px 40px 0 0',`linear-gradient(90deg,transparent 50%,${b} 50%)`],
    brutalist:['block','grid','punch','0',`linear-gradient(${i} 9px,transparent 9px)`],
    cyberpunk:['rail','band','scan','0',`linear-gradient(${b} 18%,transparent 18% 24%,${s} 24% 27%,transparent 27%)`],
    wabi:['line','ledger','veil','7px 1px 3px 1px',`linear-gradient(174deg,${i}80 6px,transparent 7px)`],
    ink:['seal','ledger','lift','70% 15% 30% 5% / 8px 3px 6px 4px',`linear-gradient(8deg,${i} 40%,transparent 92%)`],
    deco:['seal','double','bloom','0',`repeating-linear-gradient(90deg,${b} 0 1px,transparent 1px 5px)`],
    y2k:['pill','soft','punch','99px',`linear-gradient(105deg,transparent 10%,#fff9 35%,transparent 48%,#0003)`],
    soft:['pill','soft','bloom','16px',`linear-gradient(#fff7,transparent 9px 80%,#0003)`],
    letterpress:['line','double','lift','0',stripe(55,5,1)],
    dream:['pill','soft','veil','50% / 20%',`radial-gradient(ellipse at 50% 5%,${b},transparent 76%)`],
    space:['line','ledger','bloom','20px 20px 0 0',`linear-gradient(${b} 3px,transparent 4px 8px,${s} 8px 10px,transparent 11px)`],
    botanical:['pill','ledger','lift','24px 2px 20px 2px',`linear-gradient(74deg,transparent 48%,${s}88 49% 51%,transparent 52%)`],
    terminal:['block','grid','scan','0',stripe(0,10,2)],
    kawaii:['ticket','soft','punch','14px 8px 12px 7px',dot(1.5,8)],
    blueprint:['rail','grid','slide','0',`${stripe(0,12,1)},${stripe(90,12,1)}`],
    couture:['line','ledger','lift','0',`linear-gradient(90deg,transparent 46%,${s} 46% 54%,transparent 54%)`],
    rave:['block','band','slide','0',stripe(115,16,5)],
    city:['ticket','band','slide','9px 9px 0 0',`linear-gradient(transparent 65%,${s} 65% 70%,${b} 70%)`],
    noir:['line','double','veil','0',`linear-gradient(150deg,${i} 12px,${s} 13px 16px,transparent 16px)`],
    memphis:['block','grid','punch','18px 0 0',dot(2,9)],
    ocean:['pill','soft','lift','0 18px',`radial-gradient(circle at 25% 20%,transparent 2px,${s} 3px,transparent 4px),linear-gradient(165deg,${b},transparent 55%)`],
    riso:['ticket','ledger','slide','2px',`${dot(.8,4)},linear-gradient(90deg,${b} 4px,transparent 4px)`],
    industrial:['rail','grid','lift','3px',`radial-gradient(circle at 50% 6px,${i} 2px,transparent 3px),linear-gradient(90deg,#fff4,transparent 30%,#0003)`],
    minimal:['line','soft','veil','5px 5px 0 0','none'],
    motorsport:['rail','band','slide','0',`linear-gradient(110deg,transparent 58%,${s} 58% 64%,${b} 64%)`],
    craft:['ticket','ledger','lift','0 4px 4px 0',`repeating-linear-gradient(0deg,${s} 0 4px,transparent 4px 7px) 4px 0/1px 100% no-repeat`],
    pixel:['block','grid','scan','0',`${stripe(0,14,3)},${stripe(90,14,3)}`],
    isometric:['block','grid','punch','3px',`linear-gradient(150deg,${i} 6px,transparent 7px),linear-gradient(90deg,transparent 72%,${b} 72%)`],
    porcelain:['pill','soft','veil','12px',`linear-gradient(90deg,#0002,#fff8 18%,transparent 46%,#0003 94%,#fff8)`],
    facets:['rail','band','bloom','0',`conic-gradient(from 28deg at 42% 36%,${b} 65deg,transparent 66deg 152deg,#fff5 153deg 238deg,transparent 239deg)`],
    'liquid-glass':['pill','soft','bloom','99px',`radial-gradient(ellipse at 38% 5px,white 1px,transparent 4px),linear-gradient(90deg,#fff9,transparent 20% 72%,#0003 90%,#fff9)`]
  })[id]
  const current={
    line:`box-shadow:inset 0 -3px ${a};border-radius:0`,
    rail:`border-inline-start:5px solid ${b};box-shadow:inset 0 0 0 1px ${a};background:${a}16`,
    pill:`background:${a};color:${o};border-radius:${id==='botanical'?'2em .25em':'99px'}`,
    block:`background:${i};color:${s};border-radius:${panel.borderRadius}`,
    ticket:`background:${a}17;border-inline:2px dashed ${a};border-radius:.35em`,
    seal:`border:3px double ${a};background:${a}10;border-radius:${panel.borderRadius}`
  }[nav]
  const header={band:`background:${i};color:${s}`,grid:`background:${a}18`,double:`border-block:4px double ${i}`,ledger:`border-bottom:2px solid ${i}`,soft:`background:${a}13`}[table]
  const start={lift:'translateY(.65em)',slide:'translateX(-.85em)',bloom:'scale(.94)',punch:'scale(.96) rotate(-1deg)',scan:'translateY(-4px)',veil:'none'}[entry]
  const time=Math.round(270*pace)+'ms'
  const ease=entry==='scan'?'steps(5,end)':entry==='punch'?'cubic-bezier(.18,.98,.42,1.45)':'cubic-bezier(.2,.75,.25,1)'
  const paint=`background:${texture},${a};border-radius:${shape}`
  const link='.mf-nav > button'
  return [
    rule('.mf-dialog',`border:0;max-height:calc(100% - 2rem);width:min(30rem,100% - 2rem);overflow:auto;overscroll-behavior:contain;margin:auto;font-family:${body.fontFamily};line-height:1.55`,declarations(panel),d.card),
    rule('.mf-dialog::backdrop','background:#060915a8'),
    rule('.mf-dialog h2',declarations(title),'font-size:clamp(1.35rem,5vw,2rem);margin-block:0 .5em',d.title),
    rule('.mf-nav',`display:flex;flex-wrap:wrap;gap:.25rem;padding:.4rem;background:${s};color:${i};border-radius:${panel.borderRadius};border-bottom:1px solid ${i}38`),
    rule(link,`box-sizing:border-box;flex:1 1 auto;max-width:100%;min-width:44px;min-height:44px;padding:.5em .7em;overflow-wrap:anywhere;cursor:pointer;color:inherit;background:transparent;border:0;font:inherit;font-family:${title.fontFamily};font-style:${title.fontStyle||'normal'};letter-spacing:${title.letterSpacing};line-height:1.4`),
    rule(link+'[aria-current="page"]',current,'font-weight:700;text-decoration:underline;text-underline-offset:.24em'),
    d.mark&&rule(link+'[aria-current="page"]::before','content:"";display:inline-block;margin-inline-end:.55em',d.mark),
    rule(link+':not(:disabled,[aria-disabled="true"],[aria-current="page"]):hover',`background:${i}12;text-decoration:underline`),
    rule('.mf-table',`width:100%;table-layout:fixed;border-collapse:${table==='soft'?'separate':'collapse'};border-spacing:0 .18em;font-family:${body.fontFamily};font-variant-numeric:tabular-nums;color:${i};background:${s};line-height:1.45`),
    rule('.mf-table :is(th,td)',`padding:.6em clamp(.32em,2vw,.9em);text-align:start;overflow-wrap:anywhere;border-${table==='grid'?'inline':'bottom'}:1px solid ${i}30`,table==='grid'&&`border-block:1px solid ${i}30`),
    rule('.mf-table thead th',`font-family:${title.fontFamily};letter-spacing:${title.letterSpacing};font-weight:${Math.max(600,+title.fontWeight)}`,header),
    rule('.mf-table :is(td,th):last-child','text-align:end'),
    rule('.mf-table tbody tr:nth-child(even)',`background:${i}08`),
    rule('.mf-table tbody tr:is(:focus-within,:hover)',`background:${a}16`),
    table==='soft'&&rule('.mf-table tr > :first-child','border-radius:.8em 0 0 .8em'),
    table==='soft'&&rule('.mf-table tr > :last-child','border-radius:0 .8em .8em 0'),
    rule('.mf-skeleton',`position:relative;overflow:hidden;height:3.6em;padding-inline-start:min(4.5em,28%);background:linear-gradient(${a}44 0 0) left top/62% 28% no-repeat content-box,linear-gradient(${i}24 0 0) left 56%/100% 18% no-repeat content-box,linear-gradient(${i}24 0 0) left bottom/82% 18% no-repeat content-box`),
    rule('.mf-skeleton::before','content:"";position:absolute;inset-block:0;inset-inline-start:0;width:min(3.6em,23%);opacity:.32',paint),
    rule('.mf-notice',`font-family:${body.fontFamily};line-height:1.55`,declarations(panel),'position:relative;padding:1em 1.1em;padding-inline-start:2em'),
    rule('.mf-notice::before','content:"";position:absolute;inset-block:1em;inset-inline-start:.8em;width:.45em;pointer-events:none',paint),
    rule('.mf-page',`font-family:${body.fontFamily};color:${i};background:${s};line-height:1.55;display:flow-root`),
    rule('.mf-page::before','content:"";margin-block-end:.85em',declarations(t.rule)),
    rule('.mf-chart',`height:8rem;display:flex;align-items:flex-end;justify-content:space-evenly;gap:min(2%,.8rem);padding:.6rem .5rem 0;border-bottom:1px solid ${i}66;background:repeating-linear-gradient(to top,transparent 0 calc(25% - 1px),${i}20 calc(25% - 1px) 25%) content-box,${s}`),
    rule('.mf-chart > i','display:block;flex:1 1 0;min-width:0;max-width:3.2em;height:clamp(0%,var(--value,0%),100%);transform-origin:bottom',paint),
    rule(':is(.mf-page,.mf-chart,.mf-nav)[hidden]','display:none'),
    !lite&&`@media (prefers-reduced-motion:no-preference){
      @keyframes ${scope}-enter{from{opacity:0;transform:${start}}}
      @keyframes ${scope}-sweep{from{transform:translateX(-100%)}to{transform:translateX(100%)}}
      @keyframes ${scope}-grow{from{transform:scaleY(0)}}
      ${rule(':is(.mf-dialog[open],.mf-notice,.mf-page)',`animation:${scope}-enter ${time} ${ease}`)}
      ${rule('.mf-chart > i',`animation:${scope}-grow ${time} ease-out;transition:height ${time} ease-out`)}
      ${rule('.mf-skeleton::after',`content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 30%,${s}90 50%,transparent 70%);animation:${scope}-sweep ${Math.round(1250*pace)}ms ease-in-out 2`)}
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
  const d=details(t)
  const {ink:i,surface:s,accent:a,onAccent:o}=t.colors
  const radius=t.panel.borderRadius
  const action=':is(.mf-button,.mf-tab)'
  const interactive=':is(.mf-button,.mf-tab,.mf-input)'
  const enabled=':not(:disabled,[aria-disabled="true"])'
  const fill=`background:${d.fill?d.fill+',':''}${a};border-radius:inherit`
  const rule=(selector,...styles)=>`${root} ${selector}{${styles.filter(Boolean).join(';')}}\n`
  const controls=':is(.mf-button,.mf-tab,.mf-input,.mf-nav > button)'
  const panels=':is(.mf-card,.mf-dialog,.mf-notice)'
  const opaque=id==='liquid-glass'&&rule(panels,`background:${s};-webkit-backdrop-filter:none;backdrop-filter:none`)
  const css=[
    rule(`:is(${kitParts.map(p=>'.mf-'+p).join(',')})`,'box-sizing:border-box;min-width:0;max-width:100%;overflow-wrap:anywhere;vertical-align:middle'),
    rule('.mf-card',declarations(t.panel),`position:relative;font-family:${t.body.fontFamily};line-height:1.55`,d.card),
    rule('.mf-card h2',declarations(t.title),'margin-block:.35em',d.title),
    rule('.mf-card p',declarations(t.body),'margin-block:.7em 1em;overflow-wrap:anywhere'),
    rule('.mf-card img',`box-sizing:border-box;display:block;width:100%;height:auto;object-fit:cover;border-radius:${radius};margin-block:.5em 1em`,d.img),
    rule('.mf-badge',declarations(t.label),d.badge),
    rule(interactive,`appearance:none;min-height:44px;font:inherit;font-family:${t.title.fontFamily};font-size:1rem;line-height:1.35;color:${i};background:${s};border:1px solid ${i}99;border-radius:${radius};padding:.62em 1em;transition-property:translate,filter,background-color,color;transition-duration:${Math.round(155*t.pace)}ms`),
    rule('.mf-input',`width:100%;caret-color:${a}`,d.input),
    rule('.mf-input::placeholder',`color:${i};opacity:.7`),
    rule(action,`cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:.55em;max-width:calc(100% - 1em);margin:.33em .35em;font-weight:${Math.max(600,+t.title.fontWeight)};letter-spacing:${t.title.letterSpacing};white-space:normal`,d.action),
    rule('.mf-button',`background-color:${a};color:${o}`,d.button),
    rule('.mf-tab[aria-pressed="true"]',`background-color:${i};color:${s};text-decoration:underline;text-underline-offset:.2em`),
    d.mark&&rule(action+'::before','content:"";flex:none;display:inline-block',d.mark),
    d.petal&&rule('.mf-badge::before','content:"";display:inline-block;margin-right:.6em',d.petal),
    d.orbit&&rule('.mf-card::before','content:"";pointer-events:none',d.orbit),
    rule('.mf-meter',`appearance:none;display:block;width:100%;height:8px;border:0;border-radius:${radius};overflow:hidden;background:${i}25;color:${a};accent-color:${a};margin-block:.8em`,d.meter),
    rule('.mf-meter::-webkit-progress-bar','background:transparent'),
    rule('.mf-meter::-webkit-progress-value',fill),
    rule('.mf-meter::-moz-progress-bar',fill),
    `@media (hover:hover){${rule(action+enabled+':hover','translate:0 -2px;filter:brightness(1.08)',id==='shadow-play'?`background:${s};color:${i};border-color:${i}`:'')}${rule('.mf-input'+enabled+':hover',`border-color:${a}`)}}`,
    rule(action+enabled+':active','translate:0 2px;filter:brightness(.9)',d.active),
    business(t,d,rule,className,lite),
    rule(controls+':is(:disabled,[aria-disabled="true"])','opacity:.55;cursor:not-allowed;filter:grayscale(.65)'),
    rule(controls+':focus-visible',`outline:3px solid ${i};outline-offset:3px;box-shadow:0 0 0 3px ${s}`,d.focus),
    lite?rule(panels,`box-shadow:none;backdrop-filter:none;background-color:${s};background-image:none`)+rule(controls,'transition:none;filter:none!important;translate:none!important'):'',
    opaque?`@supports not (backdrop-filter:blur(1px)){${opaque}}@media (prefers-reduced-transparency:reduce){${opaque}${rule(interactive,'transition:none;translate:none!important')}}`:'',
    `@media (max-width:480px){${rule('.mf-card','padding:1.1em')}${rule('.mf-card h2','font-size:clamp(1.35rem,7vw,2rem)')}${rule(action,'padding-inline:.7em')}}`,
    `@media (prefers-reduced-motion:reduce){${rule(interactive,'transition:none;translate:none!important')}}`
  ].join('')
  return {css,className}
}
