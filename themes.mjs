const swatches=`
clay 赤陶米纸 light f8f5ed fffdf8 302d28 be5432 43756c 暖橙 米白
ion 离子冰蓝 dark 071420 102638 e1faff 46f6fa ffa357 冰蓝 青橙
sakura 樱桃汽水 light fff1f3 fffbfd 291b41 e62667 3662db 樱粉 蓝紫
signal-red 信号红 light f7f6f1 ffffff 141414 e52317 1758b2 红黑 白
sorbet 果汁撞色 light fff5be fffbea 261b43 7341ea fe487d 黄色 紫粉
primary 原色纸 light f7eed8 fffaf0 151616 ce2c1d 1844af 红蓝 米黄
carbon 碳黑荧光 dark 131414 222624 f7ffed c4ff24 ff6238 荧光绿 黑
arcade 电玩霓虹 dark 180e36 2a1951 fff4fd ff5fd1 49efff 霓虹 粉蓝
tea 茶烟 light e9e6da f7f4eb 2d352a 657249 ae462e 橄榄绿 沙色
seal 宣纸朱砂 light f3f1e8 fffdf6 202524 ad2d21 466657 水墨 朱红
brass 黄铜夜幕 dark 171512 27231e fff4d7 e8bd69 b57752 黑金 棕色
lilac 雾紫银 light f0edff fafaff 211c44 6648cb 17799e 紫色 银蓝
pool 泳池薄荷 light dffcf3 f7fffd 073e42 008477 f06343 薄荷 绿橙
news 铅印灰 light f2f0eb faf9f7 17191b 41494c 787572 黑白 灰
orchid 兰夜 dark 1c122b 312041 fbf0ff d09bff ff877b 葡萄紫 珊瑚
marine 远洋靛蓝 dark 081934 14294b eaf6ff 69b2ff f4dc74 蓝黄 深蓝
fern 苔藓 dark 102319 193626 e8fae2 b2e47b fbb87b 森林绿 杏黄
amber 琥珀终端 dark 170e06 2d1d0d ffe9c0 ffb23c e97c36 橙黄 琥珀
peach 蜜桃奶油 light ffece0 fff9ed 4b2726 c44039 277f80 蜜桃 甜橘
indigo 蓝晒 dark 062763 103779 f0f7ff 9ce9ff f7fbff 钴蓝 蓝白
ruby 酒红丝绒 dark 310d19 4a162c fff1ec ff9d90 f5d88e 酒红 金粉
laser 激光夜场 dark 100e23 201b3d f8f7ff 9c93ff b1ff70 紫绿 激光
sky 夏日天光 light e3f5ff f9fdff 182849 1361da d94e2b 天蓝 橙红
film 银幕黑 dark 111316 212326 f5f1e9 e5dfd6 969fae 黑白 银灰
lemon 柠檬油墨 light fcf793 fffbc9 221f15 1a45d3 cc3529 明黄 群青
lagoon 深海孔雀 dark 00272e 093940 defaf5 48e5bc ffa889 蓝绿 珊瑚
plum 梅染 light fbe9f4 fff7fd 351e37 9b315f 6251bb 玫红 紫
copper 氧化铜 dark 152325 213335 edf9fb f4a677 73e3ca 铜橙 青绿
snow 极地雪光 light f4f7fe ffffff 182335 245ad7 107876 冷白 蓝绿
lava 火山熔岩 dark 1a0e10 2b191c fff6f0 ff6145 ffcb58 火红 黄色
flax 亚麻裸棕 light f1e6d7 fff8ec 413528 925033 546c33 咖啡 卡其
pearl 珠光蔷薇 light fff5fa fffdf9 532342 b12465 8862bb 蔷薇 丁香
reactor 反应炉 dark 09131c 142635 f2f8f7 ff9426 41f2da 钢蓝 警橙
sunset 放学电车 light ffeddc fff8ef 302747 ac3e24 516fb4 霞橙 群青
astral 星屑金 dark 180d32 29154c fff5d6 ffdd8a c28bff 紫金 月光
binary 影绘白纸 light ffffff ffffff 000000 000000 000000 黑白 剪影
matrix 磷光暗绿 dark 06140d 0c291a dbffe3 62fa8e cfff81 绿黑 荧光
`
function luminance(hex){
  const [r,g,b]=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4)
  return .2126*r+.7152*g+.0722*b
}
export const palettes=Object.freeze(swatches.trim().split('\n').map(row=>{
  const [id,name,tone,...parts]=row.split(' ')
  const [bg,surface,ink,accent,alt]=parts.slice(0,5).map(x=>'#'+x)
  const onAccent=luminance(accent)>Math.sqrt(.0525)-.05?'#000000':'#ffffff'
  return Object.freeze({kind:'palette',id,name,tone,tags:Object.freeze([tone,tone==='light'?'浅色':'深色',...parts.slice(5)]),colors:Object.freeze({bg,surface,ink,accent,alt,onAccent})})
}))
const directions=`
claude Claude暖纸 clay essay-open book 500 -2 14 book 1.08 Claude 人文 写作|quill margin-note proof-line footnotes hover-tab|短标题用衬线，正文窄栏；陶色只给批注和起笔线。落笔后停一拍再开旁注。
sci-fi 科幻未来风 ion orbit-boot mono 700 6 2 scope .82 sci-fi 未来 HUD|scan-window reticle radix radar-sweep|角标对齐取景框，数字按位落下。准星消失后再读第二组数据。
shojo 少女漫扉页 pearl blue-hour song 600 9 30 petal 1.22 anime 二次元 少女 漫画|arch-type petal-fall star-cut|对白沿椭圆留白安放，花瓣从侧边掠过，星芒不要挡住眼睛。
mecha 机甲出击 reactor orbit-boot mono 900 3 0 armor .74 anime 二次元 机甲 战术|range-lock boot-bar reticle rail-cut|舱门留一道狭缝，能源条到位后上下装甲错开，停在驾驶员视线。
after-school 黄昏电车 sunset quiet-swap song 500 10 3 ticket 1.24 anime 二次元 日常 校园|slow-push quill rail-cut reed|电线比远处云层移动得快，车窗柱经过时换景。空侧放一行歌名。
grimoire 星轨魔法阵 astral sun-medal book 600 11 2 sigil 1.08 anime 二次元 奇幻 魔法少女|gyroscope dial-ticks star-cut|内外刻环反转，菱形合拢时停住中心印记。字幕留在环外。
shadow-play 黑白影绘 binary studio-exit song 700 5 0 eclipse 1 anime 二次元 MV 剪影 黑白|film-gate crossfade slow-push crt-off|让前景的大块轮廓填满视野，下一镜从反色负形里出现。歌词在静止段读完。
anime 少年漫爆格 sakura cel-break neo 900 -4 0 cel .84 anime 漫画 动漫 二次元 少年漫|manga-panel smear-run star-cut comic-punch wind-up|横长斜格切眼神，拟声词压在角上。冲入后留两格定姿，星光只打一轮。
swiss 瑞士国际主义 signal-red grid-edition neo 800 -5 0 rule .94 Swiss 瑞士风格 网格|column-set boot-bar scan-window underline stair-cut|标题贴左，编号独占一栏，横线跨栏。按基线推进，不给字加回弹。
postmodern 后现代拼贴 sorbet odd-party neo 900 -3 18 offset .9 后现代风 拼贴 postmodern|knit-type ransom scatter|主字块压住偏移色纸的一角，让角标签先跳，正文字距保持规整。
bauhaus 包豪斯 primary shape-study neo 800 -4 0 block 1 构成 Bauhaus|bauhaus-pack column-set quill concertina|圆形和矩形各占一格，共用一条水平轴。图形拼完再摆上栏名。
brutalist 新粗野主义 carbon hard-news mono 900 -5 0 hard .72 brutalism 粗野|smash underline split-lines stamp hover-magnet|紧贴粗边框放大号标题，荧光条只给索引。每次硬切换一个信息层级。
cyberpunk 赛博朋克 arcade neon-link mono 800 3 0 neon .8 cyberpunk 霓虹|buffer-tear range-lock packet prism-tunnel smear-run|深色信息带跨过画面下沿，品红指令和青色刻度交替，故障只在换镜瞬间出现。
wabi 侘寂茶室 tea quiet-swap song 400 9 3 wash 1.42 侘寂 日式|quill reed crossfade breath|把小字放在画幅偏下处，边缘保留纸色。叶影比换景更慢，空处不加纹理。
ink 东方水墨 seal ink-garden song 500 14 0 stamp 1.25 国风 水墨 东方|seed-bloom quill stamp ink-spray|题字沿一侧留白排布，朱印跟在末字下方。先收笔再落印。
deco 装饰艺术 brass sun-medal book 600 12 0 gilt 1.13 ArtDeco 奢华|sun-rays screw-in squeeze-type gyroscope|中轴对称，内外两道细框相差半个字宽。扇骨打开后才拧紧徽章。
y2k 千禧银饰 lilac orbital-id neo 900 -6 32 chrome .89 Y2K 千禧|warp-field screw-in paper-orbit star-cut|银色胶囊包住斜体粗字，把星形高光留在最远端，近景旋入只转一轮。
soft 柔形玩具 pool confetti-win round 800 0 30 soft 1.05 软糖 黏土|hinge-top ribbon-rain bounce-type rubber-drop|圆润面板里放一枚大徽章，底部留出弹跳空间，彩带落到字后面。
letterpress 报刊铅字 news print-desk book 800 -4 0 press 1.06 报纸 印刷|hinge-top print-drift reel-type footnotes|报头与正文间用双线隔开，日期小一号。刊名翻入前先把边框套准。
dream 幻梦流体 orchid blue-hour book 500 7 36 halo 1.34 梦核 渐变|pond-drop arch-type quill contours|弧形标题靠上，柔光只照角落。水纹让出标题所在的区域。
space 深空航行 marine night-flight neo 500 15 4 star 1.12 星空 宇宙|prism-tunnel hourglass arch-type globe|把消失点对准舷窗中心，舷号沿下沿宽排，穿越后切到静态星图。
botanical 植物图鉴 fern ink-garden song 500 4 20 leaf 1.19 森系 自然|seed-bloom reed fireflies|叶片形底板贴边裁，物种名在最长叶脉的延长线上，花形只开一次。
terminal 复古终端 amber orbit-boot mono 600 0 6 scan .86 CRT 终端|packet bit-build boot-bar|保留左侧提示符列，数字等宽。细扫描线放在背景，启动后保持读数稳定。
kawaii 奶油手帐 peach odd-party round 800 4 24 sticker 1.06 可爱 手账|cel-hop switch-pop bookmark|手帐标签错开一个角，正文区铺纯色。贴纸只弹一次，确认按钮轻压。
blueprint 工程蓝图 indigo iso-kit mono 500 4 0 grid 1.1 工程 蓝图|iso-land concertina margin-note wire-cube|细网格压在图纸背面，零件与编号共用投影轴。最后展开尺寸批注。
couture 高定画册 ruby gallery-cover book 400 9 0 couture 1.28 时尚 杂志|film-gate line-lift slow-push quill|竖向照片吃掉三分之二画幅，署名贴在空侧。镜头轻推，单行字缓升。
rave 地下舞场 laser sports-cut neo 900 -6 1 stripe .69 音乐 派对|equalizer shock-ring phase-plot|斜边色带指向下一镜，粗斜体压住切点。每小节只让一处反冲。
city 城市流行 sky metro-run neo 700 3 10 horizon .95 CityPop 都市|rail-cut range-lock radix pendant|把地平线压低，站牌沿车窗上边对齐。横移结束再翻门牌数字。
noir 黑色电影 film studio-exit book 600 6 0 letterbox 1.22 电影 黑白|film-gate type-evaporate crt-off rack-focus|上下黑边围住中景，片名贴近光源一侧。先退署名再收画幅。
memphis 孟菲斯 lemon odd-party round 900 -2 8 dots .88 波普 孟菲斯|memphis-pop halftone bounce-type|圆点放在边带，正文留实底。色块与三角形反向错开半拍。
ocean 水下微光 lagoon blue-hour neo 500 5 26 tide 1.31 海洋 水下|tide deep-bubbles swell|上方留透光区，底部横排浅色字。气泡避开字面，波纹从下方进入。
riso 孔版双色 plum print-desk song 800 1 2 riso .99 Riso 孔版|print-drift scatter ink-spray|同一轮廓偏开两层油墨，文字保持单版。图像套准后才出现版次。
industrial 工业铭牌 copper iso-kit mono 700 5 3 rivet .91 工业 机械|exploded screw-in concertina|铆点只在四角，序号沿窄边排。产品落座后分步打开结构片。
minimal 极简白盒 snow case-study neo 500 -3 12 hair 1.14 极简 产品|hover-depth bento underline quill|留出比内容更宽的边距，细边分隔，不给每块都做入场。只动当前焦点。
motorsport 竞速赛道 lava sports-cut neo 900 -4 0 race .68 竞速 体育|whip shock-ring skid ticker|把计时数字对齐最右侧，方向条与运动方向相同。甩镜后刹住标题。
craft 手工装帧 flax essay-open song 600 4 5 stitch 1.16 手工 纸本|book-open bookmark knit-type|虚线标装订边，栏外留一枚纸签。翻到下一节时先抽走旧签。
pixel 像素街机 matrix pixel-start mono 900 2 0 pixel .76 像素 游戏|bit-build cel-hop star-cut packet|标题和指示灯对齐方格，硬边阴影按整格偏移。拼完一屏再跳入标题。
isometric 轴测积木 pool iso-kit mono 800 -3 4 extrusion .93 3D 立体 轴测 拼装|iso-land exploded hover-depth|让拼块按对角线落座。顶面保留完整图像，侧壁只用两级明暗。
porcelain 浮雕瓷 snow product-stage book 500 6 24 relief 1.18 3D 立体 陶瓷 浮雕|museum turntable press|侧光照亮瓷沿，图案嵌在盘心。按钮凸起，输入区内凹。
facets 折面棱镜 laser split-reel neo 800 8 0 crystal .86 3D 立体 棱镜 晶体|diamond concertina corner-fold|沿棱线合拢三角切面，分光只落在外沿，中心留给主体。
liquid-glass 液态玻璃 marine quiet-swap neo 600 -2 28 meniscus 1.1 3D 立体 液态 玻璃 liquid glass 透镜 折射|hover-lens swell pond-drop|把弧光留在玻璃边缘。透镜移过背景，文字和操作区保持清楚。
`
export const styles=Object.freeze(directions.trim().split('\n').map(row=>{
  const [head,list,usage]=row.split('|')
  const [id,name,palette,recipe,font,weight,tracking,radius,motif,pace,...tags]=head.split(' ')
  return Object.freeze({kind:'style',id,name,palette,recipe,font,weight:+weight,tracking:+tracking/100,radius:+radius,motif,pace:+pace,tags:Object.freeze(tags),effects:Object.freeze(list.split(' ')),usage})
}))
const fonts={neo:'"Helvetica Neue", Arial, "PingFang SC", sans-serif',mono:'ui-monospace, Consolas, "Courier New", monospace',book:'Georgia, "Source Han Serif SC", "Songti SC", serif',song:'"Songti SC", "Noto Serif CJK SC", serif',round:'ui-rounded, "Arial Rounded MT Bold", "PingFang SC", sans-serif'}
function lookup(rows,id){
  const item=rows.find(x=>x.id===id)
  if(!item) throw new RangeError(`Unknown ${rows[0].kind}: ${id}`)
  return item
}
export function theme(id,palette){
  const s=lookup(styles,id), p=lookup(palettes,palette??s.palette)
  const {bg,surface,ink,accent:a,alt:b,onAccent}=p.colors
  const stage={backgroundColor:bg,color:ink,fontFamily:fonts.neo,lineHeight:1.55}
  const panel={backgroundColor:surface,color:ink,borderRadius:`${s.radius}px`,boxSizing:'border-box',padding:'1.25em'}
  const title={color:ink,fontFamily:fonts[s.font],fontWeight:String(s.weight),letterSpacing:`${s.tracking}em`,lineHeight:1.14,fontSize:'2.5em',margin:0,overflowWrap:'anywhere'}
  const label={backgroundColor:a,color:onAccent,display:'inline-block',fontFamily:fonts.mono,fontWeight:'700',fontSize:'.8em',letterSpacing:'.06em',lineHeight:1.5,padding:'.17em .55em',borderRadius:`${s.radius/2}px`}
  const rule={backgroundColor:a,width:'100%',height:'3px',display:'block'}
  const body={color:ink,lineHeight:1.65,maxWidth:'62ch',fontFamily:fonts.neo}
  const shadow=(x,y,c)=>`${x}px ${y}px 0 ${c}`
  const edge=(w,c=ink)=>`${w}px solid ${c}`
  const grid=`linear-gradient(${a}18 1px,transparent 1px),linear-gradient(90deg,${a}18 1px,transparent 1px)`
  switch(s.motif){
    case 'extrusion':
      stage.backgroundImage=[30,150].map(deg=>`repeating-linear-gradient(${deg}deg,${a}25 0 1px,transparent 1px 24px)`).join(',')
      panel.border=edge(2);panel.boxShadow=`${shadow(0,8,a)},${shadow(8,0,b)},${shadow(8,8,ink)},12px 16px 18px ${ink}24`
      title.textShadow=`${shadow(1,1,surface)},${shadow(3,3,a+'80')}`;label.boxShadow=shadow(3,3,ink)
      rule.height='6px';rule.boxShadow=shadow(3,3,ink);break
    case 'relief':
      stage.backgroundImage=`linear-gradient(140deg,#fffb,transparent 42%,#8e79662b)`
      panel.backgroundImage=`linear-gradient(145deg,#fff3,transparent 35%,#a16b3c14)`
      panel.boxShadow='inset 2px 3px 3px #fffc,inset -3px -4px 6px #6043272b,0 3px 0 #998976,7px 14px 24px #44332338,-6px -6px 15px #fff8'
      title.textShadow='0 2px 1px #fff8';label.borderRadius='2em'
      rule.backgroundColor=bg;rule.boxShadow='inset 0 2px 2px #54361950,0 1px 1px #fff';break
    case 'crystal':
      stage.backgroundImage=`conic-gradient(from 20deg at 77% 30%,${a}46 0 43deg,transparent 43deg 86deg,${b}30 86deg 131deg,transparent 131deg 202deg,${a}32 202deg 270deg,${b}12 270deg)`
      panel.border=edge(1,a+'99');panel.backgroundImage=`linear-gradient(143deg,${a}55 28px,transparent 29px),linear-gradient(-34deg,${b}45 30px,transparent 31px),linear-gradient(116deg,transparent 68%,${a}18 68%)`
      title.textTransform='uppercase';label.clipPath='polygon(.6em 0,100% 0,calc(100% - .6em) 100%,0 100%)';label.paddingInline='1.2em'
      rule.backgroundImage=`linear-gradient(100deg,${a},${surface} 36%,${b} 37%,${a})`;break
    case 'meniscus':
      stage.backgroundImage=`radial-gradient(ellipse at 83% 16%,${b}d0,transparent 37%),radial-gradient(ellipse at 14% 70%,${a},transparent 53%),linear-gradient(125deg,transparent 54%,${a}66 54%,transparent 85%)`
      panel.backgroundColor=surface+'bf';panel.backdropFilter='blur(14px) saturate(145%)';panel.border=edge(1,'#ffffff80')
      panel.backgroundImage='radial-gradient(ellipse 65% 22px at 40% 0%,#fff5,transparent),linear-gradient(125deg,#ffffff1a,transparent 25% 75%,#ffffff16)'
      panel.boxShadow=`inset 1px 2px 2px #fffa,inset -2px -3px 5px ${a}70,inset 0 0 0 5px #ffffff0c,0 12px 28px #06172b40`
      label.borderRadius='99px';label.boxShadow='inset 0 1px 2px white,inset 0 -2px 3px #0003'
      rule.borderRadius='100%';rule.backgroundImage=`linear-gradient(90deg,${a},white,${b})`;break
    case 'book': body.fontFamily=fonts.book;panel.borderLeft=edge(3,a);rule.width='2.6em';break
    case 'scope': panel.border=edge(1,a);panel.boxShadow=`inset 0 0 0 5px ${bg},inset 0 0 0 6px ${a}55`;label.borderRight=edge(6,b);title.fontVariantNumeric='tabular-nums';break
    case 'cel':
      stage.backgroundImage=`repeating-conic-gradient(from 9deg at 72% 47%,${ink}29 0 .7deg,transparent .8deg 5deg),radial-gradient(${a}55 1px,transparent 1.4px)`
      stage.backgroundSize='100% 100%,6px 6px'
      panel.border=edge(4);panel.boxShadow=`${shadow(5,5,ink)},${shadow(10,10,b)}`
      panel.backgroundImage=`linear-gradient(165deg,${a} 0 4%,transparent 4.1% 94%,${ink} 94.2%)`
      title.fontStyle='italic';title.textShadow=`${shadow(2,2,surface)},${shadow(4,4,a)}`;title.fontFamily='"Noto Sans CJK SC", Impact, sans-serif'
      label.clipPath='polygon(7% 0,100% 0,93% 100%,0 100%)';label.paddingInline='1em';label.fontStyle='italic'
      rule.height='10px';rule.backgroundImage=`repeating-linear-gradient(117deg,${ink} 0 6px,${surface} 6px 9px,transparent 9px 17px)`;break
    case 'petal':
      stage.backgroundImage=`radial-gradient(ellipse at 0 0,${a}44,transparent 55%),radial-gradient(${b}44 2px,transparent 3px)`;stage.backgroundSize='100% 100%,22px 22px'
      panel.border=`4px double ${a}`;panel.borderRadius='3em .6em';panel.boxShadow=`0 0 0 5px ${surface},0 0 0 6px ${b}`
      title.textAlign='center';title.textShadow=shadow(2,2,b+'40');label.borderRadius='50%';label.padding='.45em 1.3em';rule.borderRadius='100%';break
    case 'armor':
      stage.backgroundImage=`repeating-linear-gradient(120deg,${b}15 0 1px,transparent 1px 24px)`;panel.borderInline=edge(5,b);panel.borderTop=edge(2,a)
      panel.clipPath='polygon(18px 0,100% 0,100% calc(100% - 18px),calc(100% - 18px) 100%,0 100%,0 18px)'
      title.fontStyle='italic';label.borderRight=edge(8,b);rule.height='8px';rule.backgroundImage=`repeating-linear-gradient(90deg,transparent 0 14px,${surface} 14px 17px)`;break
    case 'ticket':
      stage.backgroundImage=`linear-gradient(${b}55,transparent 45%,${a}55 90%),linear-gradient(172deg,transparent 24%,${ink}55 24.1% 24.3%,transparent 24.4%)`
      panel.borderTop=edge(5,b);panel.borderBottom=`2px dashed ${ink}`;body.fontFamily=fonts.song;label.borderInline=`3px dotted ${surface}`;rule.height='1px';break
    case 'sigil':
      stage.backgroundImage=`repeating-radial-gradient(circle at 78% 40%,transparent 0 45px,${a}55 46px,transparent 47px 50px,${b}66 51px,transparent 52px 90px)`
      panel.border=`4px double ${a}`;panel.outline=`1px solid ${b}`;panel.outlineOffset='5px';title.textAlign='center';label.borderRadius='50% 0';rule.height='8px';rule.clipPath='polygon(0 50%,50% 0,100% 50%,50% 100%)';break
    case 'eclipse':
      stage.backgroundImage=`radial-gradient(circle at 78% 12%,${bg} 0 11%,transparent 11.2%),radial-gradient(circle at 72% 14%,${ink} 0 15%,transparent 15.2%),linear-gradient(117deg,transparent 72%,${ink} 72.1%)`
      panel.borderLeft=edge(12);title.letterSpacing='.16em';rule.backgroundColor=ink;rule.height='2px';label.borderRadius='0 2em 2em 0';break
    case 'rule': panel.borderTop=edge(7);title.fontSize='3.25em';rule.height='8px';body.maxWidth='42ch';break
    case 'offset': panel.border=edge(2);panel.boxShadow=`${shadow(-7,6,a)},${shadow(7,-6,b)}`;label.borderRadius='0 14px 0 14px';break
    case 'block': panel.borderLeft=edge(14,b);label.borderRadius='2em 2em 0 0';rule.width='50%';rule.height='12px';break
    case 'hard': panel.border=edge(4);panel.boxShadow=shadow(8,8,a);title.textTransform='uppercase';label.border=edge(2);break
    case 'neon': title.textShadow=`2px 0 ${a},-2px 0 ${b}`;panel.borderBottom=edge(3,a);panel.borderRight=edge(3,b);break
    case 'wash': panel.borderBottom=edge(1,b);body.fontFamily=fonts.song;rule.height='1px';rule.width='32%';break
    case 'stamp': label.border=`3px double ${onAccent}`;body.fontFamily=fonts.song;rule.width='1.8em';break
    case 'gilt': panel.border=`5px double ${a}`;title.textAlign='center';rule.backgroundImage=`linear-gradient(90deg,${b},${a},${b})`;break
    case 'chrome': panel.border=`3px double ${ink}`;panel.boxShadow=`inset 0 4px ${b}40,0 3px ${ink}`;title.fontStyle='italic';label.borderRadius='99px';break
    case 'soft': panel.boxShadow=`0 10px 25px ${ink}21,inset 0 -5px ${a}22`;label.borderRadius='99px';break
    case 'press': panel.borderBlock=`4px double ${ink}`;title.textAlign='center';body.fontFamily=fonts.book;rule.height='1px';break
    case 'halo': stage.backgroundImage=`radial-gradient(ellipse at 95% 0,${a}30,transparent 45%),radial-gradient(at 0 100%,${b}22,transparent 60%)`;panel.border=edge(1,a+'99');break
    case 'star': stage.backgroundImage=`radial-gradient(${b}55 1px,transparent 1px)`;stage.backgroundSize='37px 37px';title.textAlign='center';rule.height='1px';break
    case 'leaf': panel.borderRadius='3em .25em';panel.borderBottom=edge(3,a);label.borderRadius='1em 0';break
    case 'scan': panel.border=edge(1,a);body.fontFamily=fonts.mono;stage.backgroundImage=`repeating-linear-gradient(transparent 0 3px,${a}12 3px 4px)`;rule.width='1em';rule.height='1em';break
    case 'sticker': panel.border=`3px dashed ${a}`;label.boxShadow=shadow(2,3,ink);title.textShadow=shadow(2,2,b+'66');break
    case 'grid': stage.backgroundImage=grid;stage.backgroundSize='24px 24px';panel.outline=`1px dashed ${a}`;panel.outlineOffset='4px';rule.height='1px';break
    case 'couture': panel.borderInlineStart=edge(1,a);title.fontStyle='italic';title.fontSize='3em';rule.width='18%';break
    case 'stripe': panel.boxShadow=shadow(-8,0,a);title.fontStyle='italic';rule.height='8px';rule.backgroundImage=`repeating-linear-gradient(115deg,transparent 0 9px,${b} 9px 15px)`;break
    case 'horizon': stage.backgroundImage=`linear-gradient(transparent 72%,${b}30 72%,${a}22)`;panel.borderBottom=edge(5,b);break
    case 'letterbox': panel.borderBlock=edge(14,'#080808');title.textAlign='center';body.fontFamily=fonts.book;break
    case 'dots': stage.backgroundImage=`radial-gradient(${ink}44 2px,transparent 2px)`;stage.backgroundSize='15px 15px';panel.border=edge(3);panel.boxShadow=shadow(5,6,b);break
    case 'tide': stage.backgroundImage=`linear-gradient(150deg,${a}26,transparent 55%)`;panel.borderRadius='0 2.5em';rule.borderRadius='100%';break
    case 'riso': panel.boxShadow=`${shadow(5,4,a)},${shadow(-4,-3,b)}`;title.textShadow=shadow(2,-1,b+'88');break
    case 'rivet': panel.border=edge(2,a);panel.backgroundImage=['8px 8px','calc(100% - 8px) 8px','8px calc(100% - 8px)','calc(100% - 8px) calc(100% - 8px)'].map(x=>`radial-gradient(circle at ${x},${b} 2px,transparent 3px)`).join(',');title.fontVariantNumeric='tabular-nums';break
    case 'hair': panel.border=edge(1,ink+'25');panel.boxShadow=`0 4px 18px ${ink}0d`;rule.height='1px';break
    case 'race': title.fontStyle='italic';panel.borderLeft=edge(9,a);label.fontVariantNumeric='tabular-nums';rule.backgroundImage=`linear-gradient(110deg,${a} 65%,${b} 65% 70%,${ink} 70%)`;break
    case 'stitch': panel.outline=`1px dashed ${a}`;panel.outlineOffset='-7px';body.fontFamily=fonts.song;label.borderInline=edge(3,b);break
    case 'pixel': panel.boxShadow=`0 4px ${a},0 -4px ${a},4px 0 ${a},-4px 0 ${a}`;title.textShadow=shadow(3,3,b+'70');label.boxShadow=shadow(4,4,ink);break
    default: throw new RangeError(s.motif)
  }
  return {id,palette:p.id,recipe:s.recipe,pace:s.pace,colors:p.colors,stage,panel,title,body,label,rule,fx:{color:a,alt:b,themeId:id}}
}
export function paint(nodes,design){
  const entries=Object.entries(nodes)
  for(const [slot,node] of entries){
    if(!['stage','panel','title','body','label','rule'].includes(slot)||!node?.style||!design?.[slot]) throw new TypeError(`Invalid theme slot: ${slot}`)
  }
  const saved=new Map(entries.map(([,node])=>[node,node.getAttribute('style')]))
  function undo(){
    for(const [node,original] of saved){
      node.style.cssText=''
      node.setAttribute('style',original??'')
      if(original===null) node.removeAttribute('style')
    }
    saved.clear()
  }
  try {
    for(const [slot,node] of entries) Object.assign(node.style,design[slot])
  } catch(error){undo();throw error}
  return undo
}
