import {kitParts,kit} from '../kit.mjs'
import {shots,shotInfo} from '../cinema.mjs'
import {styles,palettes,theme} from '../themes.mjs'
import {ids,info,sample,tracks,scores} from '../motion.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {validateAssets} from '../tests/assets.mjs'

const source=`
#game 游戏
game-draw 弧线抽牌 3M 65 抽卡 卡牌 入场|从右下牌堆斜抽一张，沿弧线抬起，越过中心再落定。|动外层卡框，牌背和牌面留在里面翻转。
game-flip 腾空翻牌 4M 45 卡牌 3D 揭晓|压低牌背再抛起，侧立时切到正面，落下前轻轻回摆。|依次传入等大重叠的牌背、牌面，顶部留出四分之一牌高。
game-rare 稀有光冠 4H 16 稀有度 揭示 抽卡|中心先亮，长短光束转开，外圈的菱晶随后散去。|光冠放在卡牌后，色彩取主题的 color 和 alt，稀有度另用文字标明。
game-hit 受击顿帧 5M 10 攻击 命中 战斗|目标受击时压扁、向右后仰，停一瞬再回摆卸力。|对齐碰撞帧，只动受击角色，血条和伤害数字留在外层。
game-cast 聚环施法 5H 56 技能 释放 战斗|双环逆向收紧，碎晶旋入中心，一束斜光刺穿圆心后光环扩散。|宿主中心对准施法点，出招声卡在双环最小的一帧。
game-status 状态获得 2L 32 增益 图标 状态变化|状态图标从下方弹起，略过目标位置，落下后横向撑开再收稳。|图标旁保留状态名和剩余时间，更新数值时不用重播。
#impact 冲击 2D
anvil 重锤落版 5L 23 标题 重拍 预告|把短标题从镜头前砸向基线，压扁后反弹一次。|下沿留半个字高，落点对鼓，不要再给字加弹簧。
piston 活塞冲压 5L 32 低音 封面|先蓄力，再往镜头顶；停住一瞬再回弹。|封面四周预留 14%，避开正在阅读的段落。
aftershock 余震 4L 6 震屏 相机 游戏|横纵错频，越靠后摆幅越小。|只震裁切框里面的镜头，素材四边多铺 16px。
skid 横冲急刹 5L 24 竞速 体育 标题|从左侧拉长冲入，冲过定位点后刹回。|左侧要有出发空间，下一镜沿同方向走。
rubber-drop 软糖落地 3L 36 卡通 物理|下落拉长，触地压扁，再弹两次。|让图形底边贴地，阴影另放一层。
stamp 偏心盖章 4L 26 拼贴 印章|斜角落印，左下先吃力，随后摆正。|用在有硬边的贴标，别盖住正文。
vacuum 真空抽离 4L 78 收束 标记|轻推后向右上角收成一条线。|给消失点留空，后续内容从同处接力。
catapult 弹射出画 5L 42 快切 退场|向反方向拽一下，短暂停住后甩向右上。|容器裁边，下一镜别逆着动势进来。
#edit 转场 快切
smash 硬切 5L 50 卡点 剪辑|中点直接换镜，前后各留半段给构图。|对齐两镜的视觉中心，不做亮暗交替连切。
whip 横向甩镜 5L 50 体育 动作|两张底片共用一条加速曲线，边缘相接。|铺满裁切框，地平线高度接近。
trapdoor 活板门 4L 50 竖屏 翻屏|旧镜后退，新镜从底部顶上来。|用不透明的新镜，框底色取自新镜。
match-zoom 匹配推进 5L 45 冲击 穿越|前镜急推，在近景硬接另一镜的变焦刹车。|主体中心在两镜中重合，保留脸部安全区。
shutter 机械闭幕 4M 50 电影 遮挡|上下黑边合拢，短暂停住再打开。|父层设纯色，要看清闭合就延长时长。
jump-print 跳印变焦 5L 50 定格 鼓点|阶梯裁近三次，换镜后分两次退回。|镜内运动要少，别叠在摇晃的手持镜头上。
slash 斜刃交接 4M 50 漫画 2D|斜切面从左扫过，两镜保持原始比例。|两张画面边沿要齐，避免高对比细线穿过切面。
crossfade 叠化 1L 50 舒缓 纪实|前镜维持满幅，后镜逐渐盖实。|新镜要不透明，否则最后一帧会露底。
iris 镜孔打开 3M 50 圆形 复古|从新镜中心打开圆孔，同时放松放大倍率。|主体先置中，前镜在末尾撤去。
buffer-tear 缓冲错行 4M 50 故障 数码|十级停格推进，三段扫描线错位咬合。|适合屏幕与夜景，避免连续闪切。
door-swing 双页摆门 3M 50 3D 透视|两扇面板从相反侧边绕轴旋转。|裁切框下放同色衬底，透视会露出边角。
flip-card 正反翻牌 3M 50 3D 卡牌|牌面后撤，侧对镜头时换面再贴回。|两面尺寸一致，侧面极薄时允许看见底色。
stack-pop 卡堆换顶 3L 50 编辑 卡片|老卡后退下沉，新卡从右下掀上来。|框底用卡片底色，保留层级投影。
page-peel 纸角翻场 3M 50 纸张 2D|从左上向右下揭开整页，旧纸略向上走。|衬底用纸色，适合纸纹和扫描图。
#mask 遮罩 2D
film-gate 宽银幕开闸 3M 41 电影 开场|先露中间窄带，边缘向上下打开。|中心横线上有信息即可，周围留纯色。
corner-bloom 左下扩圆 3M 50 圆形 色块|揭开左下角，圆弧扫至对角。|起点和上一镜按钮对齐。
diamond 菱形放射 3M 50 几何 标志|沿四条对角边扩开中心菱形。|适合正方形或中心构图。
paper-rip 毛边撕纸 4H 18 拼贴 纸张|不规则竖向毛边掠过纸面，后半拍放缓。|限单张中小图，低端换 wipe-label。
tide 潮汐漫入 2H 50 有机 水波|两种波长叠出浪尖，从下向上漫过画面。|大画幅离线优先，网页降级 film-gate。
crt-off 显像管熄屏 4M 54 复古 电子|画面压成水平线，再向中心缩短。|配深背景；别在末尾补白闪。
wipe-label 标签抽出 2M 24 字幕 下三分之一|文本小幅右移，露出边比文字走得快。|左对齐文字，上下留出字形溢出空间。
blade-out 斜切收场 3M 50 运动 海报|倾斜切口从左向右削掉画面。|下一镜先铺在下面。
#cinema 镜头 氛围
museum 展签就位 1L 35 奢侈品 编辑 极简|小幅升起，边缘几乎不动，留长尾给阅读。|文字与图像错开进入，别同时漂浮。
linen 薄纱收场 1L 50 纪实 退场|轻退一小步，渐隐时略向上走。|适合章末署名和引文。
rack-focus 拉焦 2H 29 景深 标题|近处的虚焦轮廓逐渐变实，尺寸回落。|只用在小图或短字，弱设备改 museum。
slow-push 呼吸推镜 1L 50 纪录片 图片|推进到画面偏左的位置，停稳后慢退。|长图停留镜头，半程截断可只取推进。
breath 轻呼吸 1L 50 待机 徽记|缓慢放大后原路回落。|只让一个焦点呼吸，别循环整段文字。
swell 水面浮标 1L 50 漂浮 插画|在小椭圆轨迹上浮沉，带少许侧倾。|背景静止，留足顶部余量。
pendulum 吊牌摆动 2L 25 物理 摇摆|固定上方系点，围绕中线来回摆。|让绳结贴在上边正中。
projector 胶片跳门 2L 8 复古 颗粒|十二次不等幅微位移，模拟胶片走片误差。|只套底图，字幕放在外面保持稳定。
#ui 网页 交互
press 指腹按压 2L 26 按钮 点击|按下时下沉并收窄，抬起时略过原位。|给内部视觉层播放，点击区域保持不动。
deny 拒绝反馈 3L 9 表单 错误|短促横摆三次，后两次快速衰减。|同时写清错误内容，焦点留在控件上。
toggle 拨片吸附 2L 54 开关 状态|拨片横移一个自身宽度，碰到尽头回弹。|最终位置由布局决定，先更新真实开关值。
underline 底线铺开 1L 28 导航 链接 hover|左侧不动，右端迅速铺满。|目标是一条有宽度的实线，别缩放链接文字。
toast 提示上弹 2L 52 通知 弹层|从底部升起，在阅读位置略停后归位。|不移动焦点，容器先占好位置。
fold-away 弹层收折 2L 62 浮层 关闭|向顶侧锚点收扁并淡出。|先关闭交互，动画结束再卸载。
focus-ring 聚焦回声 2L 50 高亮 引导|细框外扩，透明度先升后降。|独立装饰框，不能代替键盘焦点样式。
spinner 缺口转轮 1L 25 加载 圆形|一圈匀速旋转。|画一个有缺口的圆，另给状态文字。
meter 游动进度 2L 50 加载 进度|短条在中间拉长，两端收细。|条宽为轨道的三分之一，轨道裁切。
hover-lift 悬停抬升 1L 100 hover 卡片|卡面轻抬并略微放大。|把指针和键盘事件绑在不动的外壳上。
hover-lens 局部放大 2L 100 hover 缩略图|向图片偏上区域推近。|图框裁边，文字保持静止。
scroll-push 滚动推移 2L 50 scroll 视差|图像随进度向上滑动并推近。|用 scrub 接滚动进度，画框外裁切。
#depth 3D 透视
hangar 展台升起 3M 28 产品 空间|远处斜放的面板绕底边立起，落到正面。|上下留足空间，用在设备或产品正视图。
book-open 书脊展开 3M 56 翻页 编辑|绕左边展开书页，末端轻触回摆。|左侧对齐书脊或分隔线。
coin 硬币亮相 4M 37 标志 翻转|远处旋进一圈半，背面不可见，正面停住。|用轮廓清晰的徽记，不放长文。
fly-through 穿过镜头 4M 70 穿越 快切|沿视轴加速，近处从右上侧掠出。|镜头裁边，下一张素材垫在下方。
turntable 展品转台 2M 25 产品 待机|正面向左右小幅偏转，保持标签可读。|用平面包装图，不能代替模型背面。
lens-kick 镜头反冲 4M 17 冲击 游戏|向右偏转同时顶近，短暂停住后回正。|和实体碰撞同拍，不要叠震屏。
deck 斜向发牌 3M 33 卡组 列表|沿右下到左上的斜线依次摊平。|按阅读顺序传卡片，最多两行。
cascade-x 百叶翻落 3M 35 列表 机械|依次从上沿翻下来，每片自己绕轴。|相邻片要等宽或等高，避免阴影切边。
parallax 三景平移 2M 25 视差 插画|前景移动快，背景移动慢，始终同向。|远到近叠放透明层，裁边，自备抠图。
orbit-cards 环形陈列 3H 25 轮播 空间|卡片在椭圆轨道上换深度和遮挡顺序。|等宽卡绝对居中叠放，舞台至少四张卡宽；弱机用 fan。
exploded 分解视图 3M 100 scroll 产品 分层|沿纵轴分开零件，整体向后倾斜。|零件按后到前原位叠放，用 scrub 接进度。
fan 扇形摊牌 2L 100 hover 卡牌|绕底边以下的共同支点展开一手牌。|同尺寸卡片居中重叠，父层监听悬停。
#type 动态排版 文字
line-lift 行幕升起 2M 45 编辑 字幕|每行从自己的基线窗口升起，尾句略晚。|按实际行分块，给上下延伸的笔画留空间。
zip-type 拉链排字 4L 36 标题 速度|每个字从右边压窄再依次撑开。|适合等宽或粗体，整句不超过一行。
ink-type 色带打字 2L 44 复古 打字机|先印浅色，再分档加深，字面带微小歪斜。|用日期、案号或短引文，空格需保留。
squeeze-type 中心收字 3L 30 品牌 字距|从中心向外依次把松散大字距收回。|短词居中，容器两侧给首尾字留空间。
beat-type 字浪重音 3L 50 歌词 逐字|重音从左向右走，字身逐个弹起。|只挑一个关键词，其他字不动。
ransom 剪报落字 4L 40 拼贴 定格|纸片从上下两侧跳入，六级定格归整。|先给每个字配独立纸底和少量角度差。
split-lines 对开行 4L 30 新闻 海报|奇偶行从相反方向滑进，落点对齐。|两到四行，大字号，外框裁边。
type-evaporate 倒序抽字 3L 68 字幕 退场|从末字向前，逐个打旋升走。|读完再退，勿用在长句。
#layout 2D 编排
blinds 交错开栅 3M 50 拼片 遮罩|相邻列分别从上下打开。|传已裁成竖条的图片列或独立色条，不复制交互节点。
bento 对角波 2L 46 网格 卡片|从左上到右下按对角线逐排落定。|columns 对应实际列数，节点按行优先。
scatter 归拢碎片 3M 36 散点 拼图|各碎片从不同方向飞回排版位置。|让终点构图先成立，seed 固定来向。
shuffle-out 抽牌退场 3L 60 卡片 退场|第一张先走，后面的牌沿同一方向跟出。|预留右上出口，别让残影遮住下一行。
equalizer 节拍柱 2L 25 音乐 循环|每根柱以不同相位和频率伸缩。|只作装饰，不表示真实音量。
ticker 数码翻落 3M 35 数字 计分|数字从上翻入，短促越过基线再吸附。|等宽数字，按最终读数传入，不模拟数据变化。
scan-dot 三点传递 1L 25 加载 状态|亮度和高度沿一排圆点传递。|另写状态文本，点只作装饰。
#vector 2D 图表
draw-path 单笔描线 2M 26 SVG 线稿|沿路径从起点落笔，越接近终点越慢。|SVG path 设 pathLength=1、fill=none 和可见 stroke。
march-path 行进虚线 1M 50 SVG 连线|短划沿路径连续流动，每周期走两格。|SVG path 设 pathLength=1、fill=none 和可见 stroke。
plot-bar 柱形生长 2L 28 数据 柱状图|从零基线长到真实高度，尾段慢收。|目标高度先由数据决定，坐标轴别动。
#burst 冲击 2D 特效
shock-ring 冲击波 4M 12 环形 重拍|三道同心细环先密后疏，短促扩散。|圆心放在撞击处，靠暗底衬出线条。
speed-lines 速度放射 5H 14 漫画 快切|长短不同的尖线从中心向四周射出。|叠在标题下方；小屏改 shock-ring。
chips 碎片抛射 4M 34 物理 庆祝|纸片沿抛物线飞散，翻面时变成细线。|锚点在屏幕下半部，留出横向散落空间。
spark-cross 星芒点亮 3M 42 庆祝 精致|四角星在外圈依次旋转亮起。|中间留给勾号或标志，size 约主体两倍。
light-pass 斜面扫光 2M 50 产品 金属|一道宽光带后拖一条锐边。|把宿主裁成产品轮廓，size 取外框长边。
registration 套准框 3L 28 相机 工业|四个折角向主体锁紧，松开后消失。|不要套在人脸或正文上，框住物件即可。
ink-spray 飞墨 4H 22 拼贴 涂鸦|大小不同的墨滴沿固定射线散开。|浅纸底配深墨，低端改 spark-cross。
cel-bolt 手绘电光 5M 42 漫画 定格|三道折线闪电分档劈下。|单次短击，避免重复闪烁。
film-burn 胶片漏光 3H 50 复古 镜头|左右两团光晕先后擦过画边。|用暖色且只压在转场，弱机删去。
sprocket 齿孔走片 2M 50 复古 胶片|一列齿孔以停格方式向上走。|宿主宽度接近 size，贴画面左侧。
warp-field 星点跃迁 5H 62 3D 穿越|散点沿视轴冲出，接近镜头时拉成长线。|深底留白，弱机改 shock-ring。
#space 3D 几何 特效
wire-cube 投影线框 2M 25 科技 线框|八个顶点绕两轴旋转，按深度投影十二条边。|正方形宿主，色差区分两组边。
double-helix 双螺旋 2H 25 粒子 科学|两列圆点反相转动，前后景交替。|横向宿主，弱机改 gyroscope。
globe 球面星图 2H 25 粒子 星球|等面积采点后绕倾斜球轴旋转，以明暗刻画纵深。|暗底大留白，弱机改 wire-cube 或静帧。
gyroscope 万向环 2M 25 轨道 机械|五个环各自进动，轴向缓慢变化。|不加模糊，中心放静止标记。
paper-orbit 纸片公转 3M 25 拼贴 轨道|纸片公转同时自转，近大远小。|两种颜色明度拉开，中间保持干净。
#ambient 氛围 2D 特效
dust 浮尘 1M 40 有机 微粒|光点缓慢向上漂移，进出画面时淡化。|配逆光底图，别盖住正文。
sonar 声呐涟漪 2L 25 雷达 水波|等速扩散的线圈越远越淡。|放在定位点后，禁止拿它代替告警文本。
contours 等高线 2M 25 有机 等高线|九层不对称轮廓反向伸缩并旋转。|留一侧负空间，别用细密条纹作底。
halftone 网点涌浪 3H 50 波普 印刷|方阵从中心向四角点亮再缩成针尖。|单次点缀，占画面一角，弱机改 sonar。
#folio 编辑 排版 2D
quill 纸上起笔 2L 42 写作 标题|文字从左向右显现，整行轻抬后落在基线上。|给短句留出行间空隙，不拆连写文字。
margin-note 页边批注 2M 36 引文 批注|细长边签先展开高度，再向正文方向揭开。|靠左放在书页边，留出边注宽度。
bookmark 抽出书签 2L 28 退场 导航|向下拉出一截，随后沿装订线抽走。|上缘裁切，退出后禁用交互。
proof-line 校样标线 2L 55 标记 强调|从左侧拉满，停一拍，右端带走整条线。|空色条贴在关键词下，不承载文字。
column-set 分栏对齐 2L 52 杂志 网格|栏首错落进入，逐栏回到同一基准线。|每栏一个节点，左对齐。
footnotes 脚注递送 1M 60 注释 文献|小字逐行从底部揭出，行尾最后显现。|用在署名与来源，行数控制在五行内。
#splice 快切 转场 2D
stair-cut 梯级剪切 4M 50 建筑 几何|五道阶梯从右下往左上接管画面。|新镜铺满，台阶边界对齐建筑横线。
hourglass 沙漏交接 4M 50 对称 几何|上下两端先张开，中间的窄腰随后撑满。|人物放正中，避开穿过眼睛的边线。
clock-cut 钟摆扇扫 3M 50 时间 钟面|从十二点起顺时针扫过四角。|适合时间跨度，中心对齐地标。
rail-cut 轨道狭缝 4M 43 列车 速度|倾斜狭缝冲入，顿一下再向两侧张满。|运动素材朝左，下一镜亮度接近。
comb-cut 梳齿切换 4M 48 数码 交错|细齿先后穿过镜头，齿间缝隙随即填平。|新镜用实底，窄屏避免高频纹理。
corner-fold 折角翻面 3M 50 纸张 翻页|右上三角沿对角线翻到左下，旧镜轻微推近。|纸张或海报铺底，别放透明前景。
#cel 二次元 手绘 动作
smear-run 拖影突进 5L 34 速度 冲击|拉成长条冲进，压成一团定两拍，再恢复轮廓。|短拟声词或原创图标，容器裁边。
wind-up 蓄力抡击 5L 45 重拍 打击|绕下角后仰蓄力，快速甩过重心再回摆。|给上方和右侧留空间。
cel-hop 跳格蹦出 4L 56 卡通 定格|分十二格走弧线，落地时压平底边。|适合低帧感贴纸，别用于正文。
manga-panel 斜格开窗 4M 44 漫画 分镜|窄斜带先划过画面，随后扩成整幅分镜。|给主体眼部留在横向中带。
comic-punch 拟声齐击 5L 47 文字 漫画|两侧字先落，中间大字稍晚砸下。|奇数个短字，中心字留大一点。
vanish-poof 烟团缩走 4L 32 退场 卡通|先胀一圈，旋成小点，然后向上弹走。|短提示退场，文字先读完。
#axis 3D 透视 机械
hinge-top 顶轴放下 3L 41 面板 折叠|沿上沿放下，越过垂直面再收住。|外框保持静止，透视层不带裁切。
iso-land 等轴着陆 3L 50 建筑 产品|从等轴俯视拉回正面，最后下降一点。|产品俯拍或方形卡片，四周留白。
screw-in 螺旋入座 4L 62 机械 标志|沿深度旋入，最后八度拧紧。|圆形徽章居中，避免长文字。
pendant 悬牌扭转 2L 25 循环 吊牌|顶端固定，牌面扭转叠加小幅摆动。|吊点设在中心上方，别让文字翻面。
concertina 风琴展板 3L 60 折页 画册|相邻面板沿相反边缘立起，依次展开。|分栏贴边，避免空隙太大。
slot-eject 逐片弹仓 4L 65 退场 机械|从末片开始逐个向前翻出并离场。|外壳裁切，切勿遮挡其他控件。
#signal 科幻未来风 HUD 数据
boot-bar 自检条 3L 72 系统 加载|细线从左向右铺开，逐渐增厚到满幅。|仅用作开场装饰，真实进度由数据驱动。
range-lock 测距锁定 3L 57 瞄准 检测|从偏离中心的位置试探两次后贴合目标。|用在目标框上，读数另排。
scan-window 扫描开窗 3M 40 数码 扫描|窗口从底边向上展开，画面由斜转正。|监看画面单次触发，旁边留状态文字。
packet 数据包列 3L 50 网络 循环|信号沿一排短块滚动，块体依次点亮抬升。|用作等候标记，不替代状态说明。
bit-build 二进制拼装 3L 57 数码 网格|像素块以离散次序从细线拼成实面。|网格尺寸固定，避免排版跳动。
radix 位权落数 3L 64 数字 读数|数字从左到右依次升起，在基线上排齐。|单个数字一个节点，使用等宽数字。
#kinetic 动态排版 文字
bounce-type 跳球字 3L 55 弹跳 俏皮|按阅读顺序落下，每个字有独立的二次弹跳。|短标题使用，底部对齐。
reel-type 滚筒字 3M 52 机械 翻牌|从下向上翻过圆筒边缘，逐字露出正面。|字外保留少量空间，最长一行。
knit-type 穿针引线 3L 50 交织 工艺|奇偶字上下穿插，交织后落到基线。|留出一个字高，不适合连写体。
arch-type 拱顶收字 2L 60 曲线 海报|一行字沿弧顶散开，再合成平直标题。|标题居中，左右留半个字宽。
wave-type 波峰逐字 2L 25 循环 音乐|一个窄波峰沿基线从左到右循环。|限定短标语，长文保持静止。
fold-type 对折收字 3L 63 退场 字幕|字形从右往左沿垂直中线折薄消失。|下一行等当前末字折完再进。
#gesture 交互 网页
hover-tab 掀起页签 1L 55 hover 标签|左下固定，右角像纸片一样掀起。|用固定链接作 host，动画只给内层。
hover-magnet 磁吸按钮 2L 50 hover 按钮|向右上靠近，轻微拉宽后吸在终点。|按钮外框保持原位，文字留出两侧边距。
hover-depth 透视探身 2L 64 hover 卡片|近侧向前抬起，远端向后压。|只给媒体图层，避免正文倾斜。
switch-pop 开关弹扣 2L 48 确认 反馈|先横向压缩，放开时向上顶一下。|只给手柄，选中状态由外层控制。
notify-bell 摇铃提示 3L 24 通知 提醒|以挂点为轴，摆幅逐次减小。|有新消息时播一次，不要持续摇动。
scroll-horizon 地平线拉平 2L 50 scroll 滚动|随滚动把俯视图从透视平面抬正。|给固定外壳绑定滚动，内容层单独取样。
#botanic 自然 有机 特效
petal-fall 花瓣飘落 2M 34 樱花 循环|花瓣各有侧风，翻面时短暂变薄。|竖向容器，放在人物后方。
reed 芦苇风场 1M 25 植物 循环|多根长叶沿底边固定，风从一侧扫过。|贴底铺开，不压标题。
seed-bloom 种子开花 3M 52 花朵 绽放|两层花瓣从花心展开，外圈晚半拍消散。|空白处点缀一次，避开人脸。
fireflies 萤火明灭 1M 30 夜景 循环|微光在小范围绕行，明灭周期各不相同。|暗底局部使用，低配换静态星点。
deep-bubbles 深水气泡 2M 38 水下 循环|环形气泡摇摆上浮，接近水面时消失。|竖幅留出上升通道。
pond-drop 落雨水痕 2M 45 水纹 雨|几个不同落点依次激起扁平水纹。|放在画面下半部，保留反射留白。
#instrument 科幻 特效 仪表
reticle 四角收准 4M 55 HUD 瞄准|四枚圆环从四角向中心收拢，回弹后淡出。|目标居中，文字放框外。
radar-sweep 雷达余辉 2M 25 HUD 循环|旋臂扫过后留下一串递减的短线。|圆形区域，不叠相似条纹。
dial-ticks 刻度装配 3M 56 仪表 环形|主次刻度从中间向两侧排成弧形。|读数置中，低配减少同时开启的仪表。
phase-plot 相位示波 2M 25 波形 循环|采样点描出两条交叠的正弦波。|宽幅容器，数据图表用真实采样替代。
launch-grid 透视跑道 3M 35 3D 循环|横桁线从消失点向脚下加速掠过。|下半屏铺底，远端对准地平线。
prism-tunnel 棱镜隧道 4M 32 3D 穿越|套叠方框旋转扩张，从镜头外掠过。|用于短过场，不循环震屏。
#graphic 平面 特效 海报
bauhaus-pack 构成聚合 3M 47 包豪斯 几何|圆、方、半月沿正交轴汇入一个色块矩阵。|把标志放在矩阵前面，避免压字。
memphis-pop 孟菲斯散点 4M 43 后现代 波普|斜线、圆环和三角沿不同方向弹散。|搭配大色块，背景不要再加密纹。
sun-rays 放射扇骨 3M 50 装饰艺术 光芒|金属长短线由中央依次向两边打开。|底部对齐徽章中心，避免当作常亮光源。
print-drift 套印错位 2L 48 印刷 复古|两张透明线框偏移后重新套准。|套在画幅边缘，底色保持单纯。
star-cut 星芒切片 4M 36 二次元 闪耀|十字星在不同半径依次绽开，星尖错向旋转。|亮部留白使用，勿连续触发。
ribbon-rain 彩带雨 4M 37 庆祝 纸屑|扁长彩带抛向半空，翻滚着向两侧落下。|成功提示后单次触发，前景文字置顶。
`

const arrangements={
  'game-reveal':'稀有卡揭晓|游戏 抽卡 翻牌|card 包住 faces 的牌背和牌面，aura 在卡框后方，badge 在牌面落定时标出稀有度。',
  'essay-open':'随笔开篇|写作 编辑|让线条在标题下走完，正文保持静止，旁注最后展开。',
  'orbit-boot':'星舰自检|科幻 HUD|监视器先开窗，再对准目标，数值放在框外。',
  'cel-break':'分镜突入|二次元 热血|横向分镜中放主体，短标题冲入后才打拟声词。',
  'grid-edition':'网格刊头|瑞士 排版|细线贴左端，标题与首栏共用竖轴。',
  'odd-party':'错拍派对|后现代 孟菲斯|标签先跳入空角，图形向外散，标题穿插进来。',
  'blue-hour':'蓝调时刻|自然 清新|水面留在下半幅，弧形标题在水纹上方展开。',
  'sun-medal':'日轮奖章|金色 复古|扇骨在后，徽章向内拧紧，得主名字压在下方。',
  'iso-kit':'立体样机|3D 产品|设备从俯视落下，配件按折页顺序排在下沿。',
  'print-desk':'套色工坊|印刷 复古|画幅从顶轴落下，边线套准后报刊名。',
  'metro-run':'地铁穿行|快切 城市|车窗对齐站点，站名定住后门牌翻入。',
  'shape-study':'形态习作|包豪斯 几何|几何形先拼好，文字分列在图形旁，标签靠下。',
  'pixel-start':'像素启动|游戏 数码|网格铺满后标题跳入，星光只用一次。',
  'night-flight':'夜航穿越|太空 3D|框线向画外飞，镜头换好再读舷号。',
  'confetti-win':'彩带报喜|庆祝 网页|奖牌压住彩带起点，下方用短句报喜。',
  'index-roll':'索引快翻|编辑 快切|台阶扫完，编号放在左侧，注释沿右栏递进。',
  'ink-garden':'花笺题字|自然 东方|花形在留白处展开，标题落笔后压一枚小印。',
  'title-strike':'重击片头|冲击 预告 漫画|镜头层包住标题和射线，标题落地时启动余震，副标等震幅变小再进。',
  'sports-cut':'冲线计分|体育 快切 数字|跑动方向向左，镜头甩开后让反向急刹的词卡拦住视线，最后报分。',
  'arcade-ko':'终局定格|游戏 定格 漫画|换镜那帧盖章，电光在印章后，碎纸在前。',
  'hard-news':'快讯标题|新闻 快切 文字|切画面时拉出横线，两行标题从两侧汇合，声轨保留环境音。',
  'analog-file':'卷宗归档|复古 纸张 纪实|照片揭开后对焦，案号逐字出现，章盖在边角。',
  'gallery-cover':'杂志开篇|编辑 极简 奢侈品|先露封面中带，标题分行升起，署名放在照片暗面。',
  'product-stage':'硬件亮相|3D 产品 网页|固定底边，产品抬起后反光扫过，品牌字留在旁边。',
  'paper-cut':'剪贴转场|拼贴 转场 2D|刀口过中线时甩墨，纸字落在空白处。',
  'neon-link':'信号重连|数码 故障 快切|错行换镜，窄体字从边缘撑开，再用方框锁住图标。',
  'case-study':'案例拆解|网页 3D 卡片|翻开主面板，描线连接到下方网格。',
  'chart-read':'读数揭示|数据 图表 网页|先画轴，再落等宽数据条，最后揭晓总数。',
  'thank-you':'操作完成|微交互 网页 成功|提示卡中放 SVG 勾号，最后一笔旁留少量星芒。',
  'studio-exit':'署名熄屏|退场 复古 字幕|署名在画面上方先走，最后一字将离场时关闭底图。',
  'orbital-id':'轨道台标|3D 冲击 标志|跃迁线后接旋转徽记，圆环从标记下方向外扩散。',
  'quiet-swap':'静场交接|纪实 编辑 转场|两张光线相近的照片叠化，短引文慢半拍出现。',
  'split-reel':'竖屏分幕|竖屏 快切 海报|闸门合拢时两行标题对开，最后用短线锚定底边。'
}
const levels={L:'low',M:'medium',H:'high'}
const effects=[]
let family,keywords
for(const row of source.trim().split('\n')) {
  if(row.startsWith('#')) { [family,...keywords]=row.slice(1).split(' ');continue }
  const [head,motion,usage]=row.split('|')
  const [id,name,rank,beat,...tags]=head.split(' ')
  const e=info(id), {kind,phase,ms,count}=e
  const target={one:'el',pair:'[outgoing, incoming]',group:'items',fx:'host'}[kind]
  const loop=phase==='loop', hover=tags.includes('hover'), scroll=tags.includes('scroll')
  const web=family==='game'?`play('${id}', ${target}, {quality:'lite'${kind==='fx'?', color, alt':''}})`:hover?`hover('${id}', ${target}, {host})`:scroll?`scrub('${id}', ${target})`:loop?`inView('${id}', ${target}${kind==='group'?', {host}':''})`:`play('${id}', ${target})`
  const video=`frame('${id}', f, fps${loop?(kind==='group'?', {loop:true,count:items.length}':', {loop:true}'):kind==='group'?', {count:items.length}':''})${kind==='one'?'[0]':''}`
  const reduced=kind==='fx'||phase==='exit'?'hidden':kind==='pair'?'incoming':loop||phase==='accent'||id.startsWith('hover-')||id==='scroll-push'?'first':'last'
  const properties=[...new Set(sample(id,0).flatMap(Object.keys))]
  const text=(family==='type'||family==='kinetic'||id==='comic-punch')&&!['line-lift','split-lines'].includes(id)
  const params=['duration','reduced','quality',...(loop?['loop']:[]),...(kind==='group'?['count']:[]),...(kind==='fx'?['size','color']:[]),...(kind==='fx'&&!['registration','halftone'].includes(id)?['alt']:[]),...(['dust','chips','speed-lines','ink-spray','warp-field','scatter','spark-cross','game-rare','game-cast'].includes(id)?['seed']:[]),...(id==='bento'?['columns']:[])]
  effects.push({...e,name,family,tags:[...new Set([...keywords,...tags])],energy:Number(rank[0]),cost:levels[rank[1]],cueMs:Math.round(ms*Number(beat)/100),motion,usage,target,properties,params,reduced,web,video,...(text?{plainText:`lettering('${id}', el)`}:{})})
}
assert.deepEqual(effects.map(e=>e.id).sort(),[...ids].sort())
const recipes=Object.keys(scores).map(id=>{
  const [name,tags,usage]=arrangements[id].split('|'), timeline=tracks(id)
  const list=timeline.map(t=>effects.find(e=>e.id===t.id))
  const ms=Math.max(...timeline.map(t=>t.at+t.duration))
  return {id,name,kind:'recipe',family:'score',tags:tags.split(' '),ms,usage,tracks:timeline.map((t,i)=>({...t,kind:list[i].kind,target:list[i].target})),web:`sequence('${id}', {${timeline.map(t=>t.slot).join(', ')}})`,video:`scene('${id}', f*1000/fps, {slots:{${timeline.filter((t,i)=>list[i].kind==='group').map(t=>`${t.slot}:{count:${t.slot}.length}`).join(', ')}}})`}
})
const modules=[
  {id:'glass-pro',kind:'module',name:'液态玻璃工作台',tags:['canary-pro','liquid-glass','面板','浮层','磨砂按钮','气泡','拖动','标签栏','轻量'],files:['glass.css','glass.mjs','LICENSE.glass'],usage:'引入 glass.css，给容器加 mf-glass。标签栏和触屏按压用 mountGlass，卸载时调用返回的清理函数。见 references/glass.md。',web:"import {mountGlass} from './glass.mjs'; const dispose = mountGlass(document.querySelector('.mf-glass'))"},
  {id:'model-3d',kind:'module',name:'真 3D 网格建模',tags:['WebGL','card','gem','orrery','轻量'],files:['model.mjs','themes.mjs'],web:"const view = createModel(canvas,{style:'facets',model:'gem',quality:'full'}); view.draw(ms)"},
  {id:'timeline',kind:'module',name:'逐帧时间轴',tags:['节拍','卡点','字幕','BPM'],files:['timeline.mjs','motion.mjs'],video:'timelineFrame(plan, f)'}
]
const keys=[...effects,...recipes,...styles,...palettes,...modules].map(e=>e.id)
assert.equal(new Set(keys).size,keys.length,keys.filter((v,i)=>keys.indexOf(v)!==i).join(','))
for(const style of styles){
  assert.ok(Object.hasOwn(scores,style.recipe),style.id)
  for(const id of style.effects) info(id)
  theme(style.id)
}
const manifest={styles:styles.map(s=>({...s,web:`paint({stage,panel,title,body,label,rule},theme('${s.id}'))`,video:`theme('${s.id}')`})),palettes,themeEntry:'themes.mjs',version:1,entry:'motion.mjs',manual:'MANUAL.md',timeUnit:'ms',effects,recipes,modules}
const partNames={card:'卡片',button:'按钮',badge:'徽标',input:'输入框',meter:'进度条',tab:'切换按钮',dialog:'弹窗',nav:'导航',table:'表格',skeleton:'骨架屏',notice:'通知',page:'页面切换',chart:'图表更新'}
const kitUsage=`把 className 加到外层容器，css 写入样式表。${kitParts.length} 类控件：${kitParts.map(p=>`${partNames[p]} .mf-${p}`).join('、')}。交互和焦点由页面管理。`
const kits=styles.map(s=>({id:'kit-'+s.id,kind:'kit',style:s.id,name:s.name,palette:s.palette,tags:s.tags,parts:kitParts,usage:kitUsage,className:kit(s.id).className,web:`const {css, className} = kit('${s.id}'); root.classList.add(className); sheet.textContent = css`}))
const films=styles.map(s=>{
  const {family,name,ms,usage,tags}=shotInfo(s.id)
  return {id:'film-'+s.id,kind:'film',style:s.id,name:s.name+' · '+name,family,ms,usage,palette:s.palette,tags:[...new Set([...s.tags,...tags])],inputs:family==='relay'?['source','next?']:['source'],video:`renderShot(ctx,{style:'${s.id}',source,f,fps})`,cli:`node scripts/render.mjs ${s.id} in.mp4 out.mp4`}
})
assert.deepEqual(shots.flatMap(s=>s.styles).sort(),styles.map(s=>s.id).sort())
const occupied=[...keys,...kits.map(k=>k.id),...films.map(f=>f.id)]
assert.equal(new Set(occupied).size,keys.length+kits.length+films.length)
const assetManifest=JSON.parse(readFileSync(new URL('../asset.manifest.json',import.meta.url),'utf8'))
const assets=validateAssets(assetManifest,occupied,styles)
const catalogs={'manifest.json':manifest,'kit.manifest.json':{version:1,entry:'kit.mjs',imports:['themes.mjs'],manual:'MANUAL.md#web-kit',kits},'video.manifest.json':{version:1,entry:'cinema.mjs',imports:['themes.mjs'],manual:'MANUAL.md#cinema',timeUnit:'ms',films}}
for(const [name,content] of Object.entries(catalogs)){
  const url=new URL('../'+name,import.meta.url),json=JSON.stringify(content,null,2)+'\n'
  if(process.argv.includes('--write')) writeFileSync(url,json)
  else assert.equal(readFileSync(url,'utf8'),json,name+' out of sync')
}
console.log(`${effects.length} effects, ${recipes.length} scores, ${styles.length} styles, ${palettes.length} palettes, ${kits.length} kits, ${films.length} films, ${shots.length} shot families, ${assets.assets} assets (${assets.scenes} scenes, ${assets.webp} webp)`)
