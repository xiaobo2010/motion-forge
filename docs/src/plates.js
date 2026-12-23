;(() => {
  'use strict'

  const a = 'var(--mf-accent)', b = 'var(--mf-alt)', ink = 'var(--mf-ink)', paper = 'var(--mf-surface)', bg = 'var(--mf-bg)'
  const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('')
  const svg = (art, width=160, height=140) => `<svg aria-hidden="true" viewBox="0 0 ${width} ${height}" fill="none" stroke-linejoin="round" stroke-linecap="round">${art}</svg>`
  const path = (d, fill=a, opacity=1) => `<path d="${d}" fill="${fill}" opacity="${opacity}"/>`
  const line = (d, stroke=ink, width=1.5, opacity=1) => `<path d="${d}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`
  const dot = (x,y,r,fill=a,opacity=1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" opacity="${opacity}"/>`
  const ring = (x,y,r,stroke=a,width=1) => `<circle cx="${x}" cy="${y}" r="${r}" stroke="${stroke}" stroke-width="${width}"/>`
  const star = (x,y,r,c=b) => `<g transform="translate(${x} ${y}) scale(${r/10})">${path('M0-10Q1-1 9 0Q1 1 0 10Q-1 1-9 0Q-1-1 0-10',c)}</g>`
  const spokes = (n, shape, x=80,y=70) => repeat(n,i => `<g transform="rotate(${i*360/n} ${x} ${y})">${shape}</g>`)
  const slot = name => name ? ` data-seq="${name}"` : ''
  const box = (x,y,w,h,content,cls='',track='') => `<div class="mp-box ${cls}" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%"${slot(track)}>${content}</div>`
  const group = text => [...text].map(c => `<span>${c}</span>`).join('')
  const title = (text,track='title',split=true) => `<h3 data-theme="title"${slot(track)}>${split ? group(text) : text}</h3>`
  const tag = (text,track='') => `<span data-theme="label"${slot(track)}>${text}</span>`
  const copy = (text,track='') => `<div data-theme="body"${slot(track)}>${text}</div>`
  const rule = track => `<i data-theme="rule"${slot(track)}></i>`
  const pair = (first,last) => `<div class="mp-pair" data-seq="shots"><div>${first}</div><div>${last}</div></div>`
  const fx = (name,x=0,y=0,w=100,h=100) => box(x,y,w,h,'','mp-fx',name)
  const index = (text,track='number') => `<strong class="mp-index"${slot(track)}>${group(text)}</strong>`
  const art = (x,y,w,h,drawing,track='') => box(x,y,w,h,svg(drawing),'mp-art',track)
  const catalog = {
    brutalist: ['signal-red lemon news', () =>
      box(6,8,88,16,tag('快报  /  09') + '<b>城市版</b>','mp-row') +
      box(6,29,88,4,rule('rule')) +
      box(6,36,57,55,title('<span>旧厂房</span><span>开夜市</span>','headline',false),'mp-left') +
      box(64,36,32,55,pair(svg(path('M14 10H146V130H14Z',b)+dot(80,70,41,paper)),svg(repeat(3,i=>`<g transform="translate(0 ${i*39})">${path('M8 3H105L151 27H55ZM55 27H151L105 43H8Z',i===1?b:a)}</g>`))))],

    cyberpunk: ['ion laser reactor', () => {
      const street = (c,d) => svg(dot(150,49,43,d,.85) + repeat(5,i=>line(`M99 ${47+i*8}h102`,paper,2+i)) +
        repeat(14,i=>{const h=17+(i*31)%58;return path(`M${i*22} 96v-${h}h21V96`,bg)+line(`M${i*22+3} 94v-${h-3}h14`,c,1.4)+line(`M${i*22+9} 90v-${h-11}`,d,3,.56)}) +
        line('M0 96H300M0 123H300M0 105H300M0 138H300',d,1) + repeat(15,i=>line(`M150 96L${i*49-193} 141`,c,1)),300)
      return box(0,0,100,73,pair(street(a,b),street(b,a))) + fx('mark',12,1,76,72) +
        box(4,73,92,25,title('霓虹渡口')+tag('东区 · 接入'),'mp-row')
    }],

    wabi: ['flax seal clay', () => {
      const bowl = (c,x) => svg(dot(x,47,36,c,.12)+path('M9 117Q81 109 154 117Q99 124 9 117',ink,.13)+
        path('M27 72Q76 81 132 70Q126 102 97 110L96 116H64L62 110Q32 103 27 72',c)+
        path('M27 72Q73 60 132 70Q87 84 27 72',paper)+line('M28 72Q72 59 131 70Q85 84 28 72',ink,.9)+
        line('M46 89Q67 99 98 93M49 94Q69 103 89 99',paper,1,.6)+line('M74 60C48 42 99 39 70 13M89 58Q82 50 94 40',ink,1,.35))
      return box(35,2,63,88,pair(bowl(b,61),bowl(a,102))) + box(8,54,42,35,title('茶歇','headline',false)+rule()+copy('雨落在檐下'),'mp-left mp-stack')
    }],

    ink: ['tea flax news', () =>
      art(1,2,67,96,dot(62,36,21,a,.73)+path('M0 103L30 67L43 74L78 37L92 52L101 49L149 111Z',b,.18)+
        path('M8 107L28 84L41 88L68 66L88 84L98 80L138 104Q97 94 8 107',ink,.37)+
        path('M4 107L28 81L36 93L58 82L82 106L61 101L66 105Z',ink,.77)+
        line('M9 112H96M59 119H142M40 124H110M98 107H151',ink,.9,.48)+line('M83 109q12 9 24-1M94 111l1-13 6 12M105 28q6-2 8 3q4-6 9-5',ink,1.7)) +
      fx('flower',7,0,40,56)+box(69,7,21,66,title('江上雪','title',false),'mp-vertical')+box(70,74,19,18,tag('冬','seal'))],

    deco: ['ruby copper astral', () =>
      fx('rays',0,0,100,72) + art(0,1,100,60,repeat(13,i=>line(`M80 122L${12+i*11.3} ${20+Math.abs(6-i)*8}`,a,2))+
        path('M80 22L128 74L80 126L32 74Z',paper)+line('M80 22L128 74L80 126L32 74ZM80 30L120 74L80 118L40 74Z',a,2)+
        path('M80 40L94 76L80 108L66 76Z',a)+path('M80 40L80 108L66 76Z',b)+line('M9 82L47 122H113L151 82M17 78L51 115H109L143 78',a,2),'seal')+
      box(5,60,90,22,title('金穗剧院','name'))+box(15,84,70,10,rule()+copy('初夜场')+'<i></i>','mp-wings')],

    y2k: ['pool pearl sky', () =>
      fx('warp') + art(14,0,72,69,dot(80,70,51,b,.25)+ring(80,70,50,ink,2)+ring(80,70,47,paper,4)+
        path('M80 23L94 55L130 59L103 83L112 117L80 99L48 117L57 83L30 59L66 55Z',a)+
        path('M80 23V73L30 59L66 55ZM80 73L112 117L103 83L130 59Z',paper,.78)+
        line('M31 71C-61 164 219 32 131 54',b,5)+star(134,26,18,a)+star(19,105,11,ink),'mark') +
      fx('ring',6,0,88,70)+box(6,67,88,26,title('星闪挂件','caption',false)+tag('银色限定'),'mp-capsule')],

    soft: ['peach sorbet lilac', () =>
      fx('ribbon')+art(8,2,84,67,spokes(8,dot(80,30,23,b))+dot(80,74,45,ink,.13)+dot(80,69,44,a)+ring(80,68,37,paper,2)+
        dot(66,65,4,paper)+dot(94,65,4,paper)+line('M68 79Q80 93 92 79',paper,4)+path('M48 50Q52 34 75 31Q54 42 48 50',paper,.66)+star(14,40,10,a)+star(148,96,9,a),'badge')+
      box(3,69,94,24,title('笑脸勋章'))],

    letterpress: ['seal clay primary', () =>
      box(4,4,92,27,title('江城早报'))+box(5,31,90,13,'<b>周六</b>'+rule()+'<b>第 08 版</b>','mp-row')+
      art(4,45,42,50,path('M3 7H157V133H3Z',bg)+dot(109,51,29,b,.5)+path('M8 95H152V117H8ZM31 97V65H66V97M68 99V36H95V99M98 95V77H129V95',ink)+
        line('M6 80Q79 116 154 80M7 84Q80 120 154 84M8 107H152',paper,2)+repeat(6,i=>line(`M74 ${46+i*8}h14`,paper,2)),'art')+
      fx('edge',0,36,51,64)+box(49,45,49,50,'<b>江桥通车</b>'+copy('清晨六点，首班车<br>从南岸开往老城。'),'mp-left mp-stack')],

    dream: ['astral marine ruby', () =>
      box(3,8,94,24,title('入梦之前'))+art(2,28,96,57,dot(80,59,52,a,.15)+dot(80,59,42,a,.3)+dot(80,59,32,b)+dot(92,49,28,paper)+
        star(113,29,10)+star(54,17,6,ink)+star(29,71,11,a)+repeat(4,i=>`<ellipse cx="80" cy="${102+i*9}" rx="${73-i*13}" ry="${7-i}" stroke="${a}" opacity="${.9-i*.2}"/>`))+
      fx('water',0,27,100,66)+box(0,83,100,12,copy('月亮掉进了湖里','note'))],

    space: ['indigo ion film', () => {
      const planet = (c,d) => svg(ring(80,70,65,c,2)+ring(80,70,59,d,.7)+dot(80,70,42,c)+path('M64 31Q127 88 58 105A42 42 0 1 0 64 31',bg,.7)+
        line('M39 64C-54 150 211 30 120 67',d,4)+dot(119,32,4,d)+dot(43,99,2,d)+star(43,32,7,ink))
      return fx('tunnel')+box(1,3,98,70,pair(planet(b,a),planet(a,b)),'mp-window')+box(4,74,92,22,title('环星航线','name'))
    }],

    botanical: ['tea pool flax', () =>
      art(1,0,56,100,repeat(6,i=>`<g transform="translate(${39+i*13} ${110-i*15}) rotate(${i%2?84:-7})">${path('M0 0Q-46-9-28-46Q4-30 0 0',i%2?b:a,.6+i*.06)}${line('M0 0L-23-38M-10-17L-22-21M-14-24L-12-33',paper,1)}</g>`)+
        line('M19 135Q83 74 114 9',a,2)+path('M105 25Q102 4 137 2Q135 19 105 25',a))+
      fx('flower',5,1,48,62)+box(56,14,42,69,tag('图版 06','seal')+title('羽蕨','title',false)+copy('林下阴湿处<br>叶片成对舒展'),'mp-left mp-stack')],

    terminal: ['matrix carbon ion', () =>
      box(6,7,88,18,tag('存储器检测')+'<b>03 : 12</b>','mp-row')+
      box(6,29,88,36,copy('› 正在读取扇区<br>› 校验完成')+svg(repeat(9,i=>line(`M${20+i*14} 113v-${23+(i*53)%77}`,a,8))+line('M8 123H152',b,2)),'mp-row','screen')+
      fx('lock',58,15,41,59)+box(6,69,88,5,'','mp-gauge','gauge')+box(6,77,88,17,'<b>可用字节</b>'+index('065536','digits'),'mp-row')],

    kawaii: ['sakura pearl plum', () =>
      box(7,9,49,16,tag('周日计划','label'),'mp-left') + fx('shapes') +
      box(7,32,55,52,title('野餐日')+copy('带上草莓、面包<br>和一块小花布。'),'mp-left mp-stack')+
      art(59,19,39,67,path('M29 43Q76 11 130 43C168 80 103 133 80 135C54 133-7 71 29 43',a)+
        path('M82 36Q43 8 34 24L52 38L23 52L66 49L80 70L96 48L135 55L111 37L129 19Q98 14 82 36',b)+line('M80 38L86 8',b,7)+
        line('M43 67l2 6M112 66l-2 6M65 106l2 6M94 105l-2 6',paper,5)+dot(64,78,5,paper)+dot(96,78,5,paper)+line('M72 87Q80 95 88 87',paper,3)+star(145,92,12))],

    blueprint: ['marine ion copper', () =>
      art(3,5,62,82,path('M17 49L80 14L143 49V94L80 128L17 94Z',a,.12)+line('M17 49L80 14L143 49V94L80 128L17 94ZM17 49L80 83L143 49M80 83V128M17 72L80 106L143 72',a,2)+
        '<ellipse cx="80" cy="49" rx="30" ry="15" stroke="currentColor" stroke-width="2"/>'+line('M80 25V73M42 49H118M11 43V10H149V44M7 14L15 6M145 14L153 6',ink,.9),'device')+
      box(66,8,31,60,'<span>正视</span><span>侧视</span><span>俯视</span>','mp-tabs','cards')+
      box(5,78,90,18,'<b>轴承座</b>'+tag('孔径 30 毫米','label'),'mp-row')],

    couture: ['brass film orchid', () =>
      art(0,0,61,100,path('M15 0H145V140H15Z',a,.11)+dot(80,56,51,b,.2)+path('M62 17Q80 34 98 17L111 31L94 57Q103 96 143 124Q71 147 16 123Q57 90 66 57L49 31Z',a)+
        path('M62 17L80 48L98 17Q80 30 62 17M66 57L32 126L64 131L79 59L83 132L122 129L94 57Z',bg,.47)+path('M94 57L86 75L109 103L96 71L101 65Z',b)+line('M66 57Q80 62 94 57M49 31L80 48L111 31',b,2),'cover')+
      box(59,5,40,89,title('晚宴')+rule()+copy('秋冬系列<br>缎面长裙','credit'),'mp-stack mp-left')],

    rave: ['arcade lava carbon', () => {
      const disc = c => svg(dot(80,70,63,c,.12)+repeat(9,i=>ring(80,70,29+i*4,c,i%3?1:3))+dot(80,70,23,c)+dot(80,70,7,paper)+path('M80 70L19 46L42 17ZM80 70L141 94L118 123Z',ink,.24))
      return box(44,2,56,74,pair(disc(b),disc(a))) + fx('rays',42,0,58,81)+
        box(5,10,50,58,tag('地下二层')+title('低频场','title',false),'mp-left mp-stack')+
        box(5,70,90,21,rule()+index('23:00'),'mp-row')
    }],

    city: ['sunset pool sakura', () => {
      const view = (c,d) => svg(dot(208,67,48,c,.8)+line('M1 109H300M0 115H300M174 121H243M190 128H221',c,3)+
        repeat(13,i=>path(`M${i*24} 103v-${10+(i*47)%65}h22V103Z`,d,.22+.12*(i%5)))+path('M28 104V24H48V104M26 22H50L38 4ZM251 104V51H282V104Z',d)+
        repeat(5,i=>line(`M33 ${32+i*14}h8M258 ${57+i*9}h17`,paper,3))+line('M0 12Q120 60 300 8M0 21Q110 73 300 20',ink,1.3),300)
      return box(4,5,92,19,tag('滨海线','mark')+index('07'),'mp-row')+box(0,24,100,58,pair(view(a,b),view(b,a)))+box(0,78,100,19,title('下一站，海湾','',false))
    }],

    noir: ['brass marine ruby', () =>
      art(1,0,57,100,path('M30 23L46 21L150 132H5Z',a,.22)+path('M22 25L33 9H45L53 25Z',a)+line('M39 0V12',a,2)+
        path('M65 129L72 92L86 84L83 73L76 71L72 66H80L86 53H105L108 66H117L110 72L103 75L101 84L121 94L132 129Z',bg)+line('M65 129L72 92L86 84L83 73L76 71L72 66H80L86 53H105',a,2))+
      box(0,0,100,100,'','mp-blinds','photo')+box(52,9,45,79,title('夜访','',false)+rule()+copy('午夜场')+`<div data-seq="credit">${group('林川作品')}</div>`,'mp-stack')],

    memphis: ['sorbet primary pool', () =>
      art(1,1,43,94,dot(76,75,58,b)+path('M26 116L67 9L134 116Z',a)+path('M49 111L90 4L157 111Z',paper,.4)+line('M5 68L30 45L47 69L70 47L91 71L112 48L136 70',ink,7)+
        repeat(15,i=>dot(76+i%5*14,96+Math.floor(i/5)*14,4,ink))) + fx('shapes') +
      box(45,11,54,79,tag('周末限定','label')+title('跳色派对')+copy('圆点厅 · 下午三点'),'mp-left mp-stack')],

    ocean: ['marine indigo ion', () =>
      art(1,0,98,72,path('M8 0H39L97 140H80ZM51 0H69L116 140H105Z',a,.12)+path('M25 67Q33 9 80 10Q129 12 135 67Q114 56 103 74Q80 58 58 74Q47 58 25 67',a,.65)+
        line('M25 67Q33 9 80 10Q129 12 135 67M58 74Q53 33 80 10Q110 29 103 74',a,2)+repeat(5,i=>line(`M${40+i*19} 70q-12 14 0 27t-2 ${15+i*3}`,i%2?b:a,2))+
        ring(14,51,6)+ring(147,34,8,b)+ring(132,16,3)+dot(28,102,3,b)) + fx('water',0,7,100,68)+box(6,73,88,21,title('水母群')+copy('水深十二米','note'),'mp-row')],

    riso: ['sakura pool lemon', () => {
      const fruit = (c,x) => `<g transform="translate(${x} 0)">${dot(80,83,52,c,.72)}${path('M80 37Q87-1 135 9Q128 36 80 37',c)}${line('M81 43L68 6',c,5)}</g>`
      return art(1,2,58,96,fruit(a,-8)+fruit(b,8)+repeat(30,i=>dot(62+i%6*8,65+Math.floor(i/6)*8,1.8,paper,.8)),'art') + fx('edge',0,0,62,100)+
        box(61,8,38,84,title('果实季')+rule()+copy('双色孔版<br>第七印'),'mp-left mp-stack')
    }],

    industrial: ['reactor amber brass', () =>
      art(3,6,55,86,spokes(12,path('M70 5H90L94 24H66Z',a))+dot(80,70,53,a)+dot(80,70,43,bg)+ring(80,70,38,b,2)+spokes(6,dot(80,41,5,b))+dot(80,70,20,a)+dot(80,70,11,paper),'device')+
      box(59,11,38,50,tag('传动组','label')+title('主齿轮','',false),'mp-left mp-stack')+
      box(59,62,34,27,'<span>模数 2</span><span>齿数 12</span>','mp-tabs','cards')],

    minimal: ['pool lilac tea', () =>
      box(7,8,86,26,title('步行记录','',false)+copy('近七日'),'mp-row','lead') +
      box(6,34,88,36,svg(`<path d="M4 70C43 69 56 22 92 38S144 64 176 34S223 55 246 33L296 8" stroke="${a}" stroke-width="3" pathLength="1" data-seq="line"/>${dot(296,8,4,b)}`,302,80))+
      box(6,74,88,20,'<span>周一 4 千步</span><span>周四 6 千步</span><span>今天 8 千步</span>','mp-stats','cards')],

    motorsport: ['carbon reactor signal-red', () => {
      const coupe = c => svg(path('M10 83L28 74L69 69L116 37H183L225 66L284 80L295 106H4Z',c)+path('M89 67L123 43H145V67ZM153 43H180L211 67H153Z',bg)+
        line('M11 89L98 88L138 75M208 88H272M11 77L3 54H32',b,5)+[64,232].map(x=>dot(x,102,25,paper)+ring(x,102,20,ink,6)+dot(x,102,10,b)).join(''),300)
      return box(5,4,90,24,title('冲线','title',false)+tag('决赛 · 第三圈'),'mp-row') + box(6,23,88,54,pair(coupe(b),coupe(a)))+fx('rays',42,28,55,56)+
        box(5,74,90,19,rule()+index('1:24.06'),'mp-row')
    }],

    craft: ['clay tea seal', () =>
      box(6,3,8,94,'','mp-binding')+box(21,14,62,70,title('山行札记','title',false)+rule('rule')+copy('第三章 · 过松林'),'mp-left mp-stack')+
      box(73,0,17,39,tag('秋','note'),'mp-ribbon')+art(62,48,32,43,line('M14 128Q81 72 140 17',b,3)+repeat(4,i=>`<g transform="translate(${42+i*24} ${105-i*22})">${path('M0 0Q-23-15-13-48Q9-31 0 0M0 0Q24-9 44 5Q16 19 0 0',b,.78)}</g>`))],

    pixel: ['arcade carbon amber', () => {
      const sprite = ['00001110000','00012221000','00112221100','01111111110','01101110110','01101110110','01111111110','00110001100','00110001100','01110001110']
      const tiles = sprite.map(row=>`<div>${[...row].map(p=>`<i class="mp-px${p}"></i>`).join('')}</div>`).join('')
      return box(7,8,86,14,'<b>关卡 01</b><b>得分 00800</b>','mp-row')+box(20,27,60,42,tiles,'mp-sprite','tiles')+
        fx('stars',5,6,90,81)+box(5,72,90,21,title('准备起跳','title',false))
    }]
  }

  globalThis.makeThemePlate = function(style, index) {
    const [alternatives, draw] = catalog[style.id]
    const tracks = globalThis.MF.tracks(style.recipe).map(({slot,id}) => [slot,globalThis.MF.info(id).kind])
    const fx = Object.fromEntries(tracks.filter(([,kind]) => kind === 'fx').map(([slot]) => [slot,{size:slot === 'lock' ? 110 : slot === 'flower' ? 138 : 225}]))
    return {
      id: style.id,
      palettes: [style.palette,...alternatives.split(' ')],
      usage: style.usage,
      html: `<div class="mp-plate mp-${style.id}"><div class="mp-sheet" data-theme="panel">${draw()}</div></div>`,
      slots(root) {
        return Object.fromEntries(tracks.map(([slot,kind]) => {
          const host = root.querySelector(`[data-seq="${slot}"]`)
          return [slot,kind === 'group' || kind === 'pair' ? [...host.children] : host]
        }))
      },
      fx
    }
  }
})()
