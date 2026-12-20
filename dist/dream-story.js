export const DREAM_SAVE_KEY = 'tougaigu.dream.v1';
export const DREAM_TITLE = '掀起你的头盖骨';

export const CAST = {
  ashi: { name: '阿拾', role: '晨星白金邮差 · 头顶有座小剧场', portrait: './assets/portrait-hero.svg', color: '#ffd978' },
  light: { name: '拾光', role: '住在脑洞里的勇气 · 兼任追光', portrait: './assets/portrait-soul.svg', color: '#ffe49c' },
  moth: { name: '绒绒', role: '夜班检票员 · 月光剧场兼职', portrait: './assets/portrait-moth.svg', color: '#9ecfff' },
  keeper: { name: '归先生', role: '黎明邮局 · 守钟人', portrait: './assets/portrait-keeper.svg', color: '#8ec8ff' },
  whale: { name: '蓝页', role: '鲸落图书馆 · 记忆保管员', portrait: './assets/portrait-whale.svg', color: '#8fb8ff' },
};

export const CHAPTERS = [
  {
    id: 'platform', title: '苔灯站台', subtitle: '给明天的一封信', stamp: '第一声汽笛', color: '#92c4ff', icon: 'station',
    summary: '寄自明天的信，让阿拾头盖骨里的小火车第一次鸣笛。',
    hint: '掀盖放出拾光，穿过帘幕点亮两盏灯；带回念头，再让阿拾走向出口。',
    intro: [
      { speaker: 'moth', text: '阿拾！你寄给自己的信，邮戳是“明天”。这地方三百年没营业了。' },
      { speaker: 'ashi', text: '我的头顶怎么在鸣笛？忘了带车票，总不会被自己的脑袋赶下车吧。', mood: 'curious' },
      { speaker: 'light', text: '掀盖看看！你把没说完的话搭成了小剧场。今晚，候车室终于开窗了。', mood: 'peek' },
    ],
    outro: [
      { speaker: 'moth', text: '站牌亮了：“请在这里等一个人。”下面还有小字：也可以一起出发。' },
      { speaker: 'ashi', text: '信上写着：“又忘了回家的路，就送完这六封信。”原来我给自己留了班次。', mood: 'open' },
      { speaker: 'light', text: '小火车已经听见发车铃。还没带回的念头会留在站台，愿意时再来接它。', mood: 'joy' },
    ],
    letterTitle: '没有发车的车票',
    memories: [
      '站台上方挂着一张去程票。小火车给它留了位子：远方不是忘记回家的理由。',
      '回程票背面画着一扇头顶小窗：“想不明白的时候，先让念头出去转一圈。”',
      '绒绒把站钟调快一分钟。头里的候车室响起广播：“明天，请别再误车。”',
    ],
  },
  {
    id: 'greenhouse', title: '倒流温室', subtitle: '让没有开过的花开一次', stamp: '一朵迟开的花', color: '#ffa6c2', icon: 'flower',
    summary: '雨往天上落，一句没说出的约定，却在头盖骨里长了芽。',
    hint: '让阿拾留在稳固的高台，拾光去找高处的灯。弹跳蘑菇会把身体送得更远。',
    intro: [
      { speaker: 'ashi', text: '这里连雨都往回走。头里的小盆倒是空着，像在等一粒种子。', mood: 'curious' },
      { speaker: 'keeper', text: '温室主人天天把花变回种子。孩子答应陪她看花，她怕错过那一天。' },
      { speaker: 'light', text: '高处旧靴子里有位小客人。身体借蘑菇站稳，我去看看它愿不愿意同行。', mood: 'brave' },
    ],
    outro: [
      { speaker: 'ashi', text: '孩子的信在这里：“妈妈，第一朵花开时，替我留个位置。”我们来晚了。', mood: 'tender' },
      { speaker: 'keeper', text: '我们不知道他何时回来。信可以送出去，也可以再保管一晚；让她自己选花期。' },
      { speaker: 'light', text: '温室亮了，头里的小盆还空着。旧靴子里的种子，等愿意时再来接。', mood: 'joy' },
    ],
    choice: 'letter', letterTitle: '温室里的小纸条',
    memories: [
      '花盆标签上的“明天”被改成“一起”。拾光添了一行小字：“窗户朝上。”',
      '旧靴子里藏着最后一粒种子。它想住进阿拾的脑洞，先问了一句：有没有朝上的窗？',
      '温室主人画下第一片新叶，准备夹进回信。头里的小芽也挺了挺腰。',
    ],
  },
  {
    id: 'theater', title: '借月剧场', subtitle: '最后一排还有观众', stamp: '谢幕之前', color: '#d5b1ec', icon: 'moon',
    summary: '纸月亮挂进脑内小剧场，最后一排等着一句迟到的台词。',
    hint: '身体留在移动舞台上，拾光飞去借月光；回盖时，把找到的台词一起带上。',
    intro: [
      { speaker: 'moth', text: '今晚第一千零一次首演！演员卡在“我想回家”，家人卡在最后一排。' },
      { speaker: 'ashi', text: '我头里的舞台也搭好了，还吊着纸月亮。麻烦大家别把我的鼻孔当检票口。', mood: 'open' },
      { speaker: 'light', text: '身体替我压住幕布，我去当追光。先照见最后一排，台词就有地方落下了。', mood: 'brave' },
    ],
    outro: [
      { speaker: 'moth', text: '“我听见了。”最后一排的声音很轻，演员却终于肯谢幕。今晚可以下班了。' },
      { speaker: 'ashi', text: '纸月亮照见一双缝围巾的手。那个人笑我：骨头咯咯响，都替乐队省钱了。', mood: 'tender' },
      { speaker: 'light', text: '围巾里缝着“小满”。这回把名字带回头里吧，给她留个看得见舞台的位置。', mood: 'peek' },
    ],
    letterTitle: '不需要完美的谢幕',
    memories: [
      '剧本最后一页只有“我想回家”。纸月亮悄悄把追光挪向了那几个字。',
      '票根上写着：“演砸了也来接你。”阿拾把它放在脑内剧场最好的座位上。',
      '围巾角有小满绣的歪月亮。头里的纸月亮照着它，第一次不必借别人的光。',
    ],
  },
  {
    id: 'library', title: '鲸落图书馆', subtitle: '记忆不是一座牢房', stamp: '鲸的回信', color: '#9dcee4', icon: 'whale',
    summary: '忘掉的名字藏在鲸腹；拾光想把一小片海，搬回阿拾头里。',
    hint: '身体在书页间落脚，拾光绕过书架找灯；找到的记忆，可以一起带回脑洞。',
    intro: [
      { speaker: 'whale', text: '借书可以，借鲸也行。你头里那条小的，请别拿书签喂它；我还得对账。' },
      { speaker: 'ashi', text: '它一碰旧书就打嗝，吐出“小满”。这个名字，我是不是故意忘记过？', mood: 'curious' },
      { speaker: 'whale', text: '上回你求我藏好她的名字，怕想起就走不动。今天，头顶的窗总算开着。' },
    ],
    outro: [
      { speaker: 'whale', text: '归先生在女儿离开的那天拧停了钟。后来，全镇的人都把不敢碰的明天交给他。' },
      { speaker: 'ashi', text: '原来我的头盖骨也锁着一小段昨天。小鲸，把这一页带上，我们边走边读。', mood: 'tender' },
      { speaker: 'light', text: '归先生的记忆，要还给钟声，还是留一页灯光？两条路，都不用把门锁回去。', mood: 'brave' },
    ],
    choice: 'clock', letterTitle: '鲸腹中的借阅卡',
    memories: [
      '旧借阅卡写着：“先借一个不疼的晚上。”小鲸叼住卡角，等阿拾亲手接回。',
      '一滴想念落进脑洞，小鲸便有了海。它转了半圈，发现这里还容得下明天。',
      '蓝页把催还章改成“路上慢读”。小鲸缩成一枚书签，终于肯陪阿拾出门。',
    ],
  },
  {
    id: 'coast', title: '钟摆海岸', subtitle: '走过一秒钟的距离', stamp: '向前一秒', color: '#e4ba98', icon: 'clock',
    summary: '一只怀表在头里等了太久；小满的名字，让它重新响了一声。',
    hint: '留意钟摆的节奏。身体守住落脚点，拾光的脉冲能让危险短暂停顿。',
    intro: [
      { speaker: 'keeper', text: '每送一封信，钟就多走一点。你头里那只怀表，也准备跟着走了吗？' },
      { speaker: 'ashi', text: '是小满放进去的。她说我的脑袋太爱堵车，掀个盖，念头就能换条路。', mood: 'tender' },
      { speaker: 'keeper', text: '小满是我的女儿。她把最后一封信交给你；我锁住钟，你锁住头顶，谁也没送到。' },
    ],
    outro: [
      { speaker: 'keeper', text: '我把发条拧得那么紧，楼梯却一直没响。刚才听见脚步，才发现是我自己。' },
      { speaker: 'ashi', text: '怀表走了一格，我的头盖骨也松了一格。归先生，最后一封信，我们一起送。', mood: 'open' },
      { speaker: 'light', text: '身体替我站住，我替你们停一阵风。那一步不必很远，能迈出去就好。', mood: 'brave' },
    ],
    letterTitle: '停在一秒前的潮汐',
    memories: [
      '怀表里夹着一张便条：“阿拾，别把脑袋上成发条。——小满，今日修表员”',
      '钟摆背面刻着小满的身高，每年都偷偷多一厘米。归先生一直没有擦掉。',
      '旧木板上多了一步新脚印。头里的怀表轻轻响起，像有人敲了敲门。',
    ],
  },
  {
    id: 'postoffice', title: '黎明邮局', subtitle: '收件人：明天', stamp: '终于寄出的明天', color: '#f6ca88', icon: 'sun',
    summary: '六扇小窗都打开了。阿拾头里的日出，终于有了投递地址。',
    hint: '点亮最后两盏灯，收好小满的信；让拾光回到头顶，和阿拾一起走进邮局。',
    intro: [
      { speaker: 'ashi', text: '寄给自己的信，原来是提醒我掀盖。火车、嫩芽、小鲸……都挤来等头里的日出。', mood: 'joy' },
      { speaker: 'light', text: '我就是小满留下的那一点勇气。你叫我拾光；每次开窗，我就敢再飞远一点。', mood: 'brave' },
      { speaker: 'keeper', text: '邮局还差两盏灯。你们轮流替彼此站稳那么久，这一回，我来替你们留门。' },
    ],
    outro: [
      { speaker: 'ashi', text: '“爸爸，我要是没赶回来，你先去看日出。记得带茶，别只带怀表。”', mood: 'tender' },
      { speaker: 'light', text: '“阿拾，头顶扣好也别上锁。还没说完的话，明天可以接着说。”', mood: 'joy' },
      { speaker: 'keeper', text: '我收到了，小满。阿拾，给我也留个座位吧；我想看看你头里那场日出。' },
    ],
    letterTitle: '小满写给所有人的信',
    memories: [
      '“阿拾，掀起你的头盖骨。里面有没讲完的故事，也该有没见过的风景。”',
      '“爸爸，你欠我一次日出。先替我看吧，颜色记不住也没关系，再看一次。”',
      '信尾画着一个小太阳，旁边留了空白。拾光把它挂上头顶，等明天续写。',
    ],
  },
];

export const STORY_CHOICES = {
  letter: {
    chapterIndex: 1, title: '这封信，交给谁？', lead: '温室的窗开着。这句迟到的约定，也该有个能进出的位置。',
    options: [
      { id: 'send', title: '让风把它送出去', text: '窗开着，让信去找愿意接住它的人。', reply: '信乘着掀盖时的风飞走。温室的第一朵花，朝着打开的窗轻轻点头。' },
      { id: 'keep', title: '先替她好好保管', text: '信先住下，靠窗的位置给它留着。', reply: '阿拾把信收好，头顶留了一道缝。还没说完的约定，有了靠窗的位置。' },
    ],
  },
  clock: {
    chapterIndex: 3, title: '记忆，应该留在哪里？', lead: '小鲸叼来归先生的昨天。阿拾想给它一个能进出、不会落锁的位置。',
    options: [
      { id: 'release', title: '把它还给钟声', text: '让想念跟着钟，去下一秒看看。', reply: '小鲸从头顶跃出，把记忆放进钟声。归先生的昨天，第一次经过了明天。' },
      { id: 'hold', title: '留下一页安静的地方', text: '给想念留一盏灯，也给明天留扇门。', reply: '阿拾在书页画了扇小窗。归先生随时能回来看，小鲸负责守灯，不负责上锁。' },
    ],
  },
};

export const ENDINGS = {
  dawn: { id: 'dawn', eyebrow: 'ENDING 01 · 一起向前', title: '天亮了。你也还在。', color: '#f7cc8c', text: ['第一班列车带来晨风。归先生捧着茶走下楼梯，终于赶上答应小满的日出。', '阿拾轻扣头盖骨。小火车载着嫩芽、纸月亮和小鲸，绕那轮太阳开了整整一圈。', '拾光把“未完待续”挂在脑内剧场门口。阿拾收好小满的信，又接过一封新的。'], lastLine: '头盖骨不再锁住明天。下一封信，出发。' },
  tender: { id: 'tender', eyebrow: 'ENDING 02 · 慢慢天亮', title: '不用一下子，走出长夜。', color: '#cfb5ec', text: ['黎明先落在窗沿。归先生让钟多走一秒，阿拾就把头顶的窗再推开一点。', '还没寄出的信住在靠窗的位置。小鲸替它压住折角，嫩芽负责每天报一次天气。', '拾光没催谁出发。它陪阿拾把小满的字读完，再给明天留出一张空白信纸。'], lastLine: '盖子可以慢慢开，明天不必再锁着。' },
  lanterns: { id: 'lanterns', eyebrow: 'ENDING 03 · 长夜有灯', title: '这一夜，不再只有你。', color: '#9ec8ff', text: ['太阳还没升起，小镇已经摆好长桌。归先生把守钟的椅子搬来，坐在朋友中间。', '阿拾掀起头盖骨，请大家看脑内小剧场。纸月亮亮着，小鲸笨拙地谢了三次幕。', '小满的信放在空座旁。拾光替还没准备出发的人留灯，也替想去远方的人开窗。'], lastLine: '头顶的窗开着。明天，随时可以进来。' },
};

export const STAMPS = [
  { id: 'first', title: '第一封回信', text: '完成苔灯站台', icon: 'letter' },
  { id: 'gentle', title: '骨头很稳', text: '任意一章零次跌落完成', icon: 'star' },
  { id: 'pages', title: '拾光收藏家', text: '收集至少 9 片记忆', icon: 'spark' },
  { id: 'constellation', title: '半空的星图', text: '获得至少 12 颗章节星星', icon: 'moon' },
  { id: 'letters', title: '没有遗失的信', text: '收齐 18 片记忆', icon: 'letter' },
  { id: 'tomorrow', title: '明天的邮差', text: '完成最后一章', icon: 'sun' },
];

export const STORY_ITEMS = [
  { title: '风铃钥匙', icon: 'key', color: '#92c4ff', text: '不负责开锁，负责提醒你：站台还有人等你回来。', chapterIndex: 0 },
  { title: '青芽瓶', icon: 'flower', color: '#ffa6c2', text: '一粒终于愿意发芽的种子。小小的明天，也值得随身带着。', chapterIndex: 1 },
  { title: '借月镜', icon: 'moon', color: '#d5b1ec', text: '演员留下的化妆镜。照见的不是完美，而是愿意登台的自己。', chapterIndex: 2 },
  { title: '留白书签', icon: 'letter', color: '#9dcee4', text: '蓝页送来的空白页。过去可以被珍藏，未来仍然可以续写。', chapterIndex: 3 },
  { title: '停摆怀表', icon: 'clock', color: '#e4ba98', text: '归先生重新上好的旧表。它走得不快，但确实在向前。', chapterIndex: 4 },
  { title: '黎明邮票', icon: 'sun', color: '#f6ca88', text: '最后一枚邮票上没有面额，只有小满画的一轮小太阳。', chapterIndex: 5 },
];

export const PUZZLES = [
  {
    id: 'platform-0', chapterIndex: 0, sealIndex: 0, type: '原创灯谜', title: '站台的第一盏灯', speaker: 'moth',
    scene: '绒绒把一枚邮戳按在灯罩上：“灯认得回信，可它把装信的东西忘了。帮它想起来？”',
    question: '小小一间房，没有门和窗。装下心里话，跟风去远方。猜一件物品。',
    options: ['信封', '行李箱', '鸟笼'], answer: 0,
    hints: ['它常常是一张纸折出来的，能放进口袋。', '写好信以后，要把信纸装进它里面。'],
    explanation: '谜底是“信封”。信封把想说的话妥帖装好，也把远方变成一个可以抵达的地址。风铃钥匙上的第一个音，回来了。',
  },
  {
    id: 'platform-1', chapterIndex: 0, sealIndex: 1, type: '歇后语', title: '各有各的过海办法', speaker: 'moth',
    scene: '站台旧画上，八位旅客正用不同的法宝过海。绒绒笑了：“身体和拾光，也该各用各的本事。”',
    question: '八仙过海——？',
    options: ['一场空', '各显神通', '节节高'], answer: 1,
    hints: ['画中每一位都用自己的法宝，没有统一的渡船。', '这句歇后语形容：每个人拿出各自的本领。'],
    explanation: '“八仙过海——各显神通”。阿拾负责站稳、跳跃，拾光负责飞行、穿过回声帘幕。解开机关，也需要各自发挥所长。',
  },
  {
    id: 'greenhouse-0', chapterIndex: 1, sealIndex: 0, type: '诗词 · 贺知章《咏柳》', title: '给春风一把工具', speaker: 'light',
    scene: '温室的柳枝卡在玻璃里。灯罩上浮出半句诗：“不知细叶谁裁出……”后面的字，被倒流的雨水洗淡了。',
    question: '诗中把二月的春风，比作什么？',
    options: ['一架织布机', '一盏灯笼', '一把剪刀'], answer: 2,
    hints: ['注意“裁出”和“似”这两个词。', '这件工具有两片刀刃，合在一起能裁剪东西。'],
    explanation: '“不知细叶谁裁出，二月春风似剪刀。”出自贺知章《咏柳》。答案是“一把剪刀”。诗人把春风想象成巧手，裁出细细的柳叶。温室的春天，终于有了形状。',
  },
  {
    id: 'greenhouse-1', chapterIndex: 1, sealIndex: 1, type: '歇后语', title: '一节一节长大的明天', speaker: 'light',
    scene: '一株芝麻把花开在不同高度的枝节上。拾光想给它一句祝福，帮它够到窗外。',
    question: '芝麻开花——？',
    options: ['节节高', '一场空', '各显神通'], answer: 0,
    hints: ['芝麻的花会随着茎秆生长，逐渐向上开放。', '这句歇后语常被用来祝愿日子或进步越来越好。'],
    explanation: '“芝麻开花——节节高”。向前不一定需要很大的跨越，也可以像一株植物，一节一节地长高。',
  },
  {
    id: 'theater-0', chapterIndex: 2, sealIndex: 0, type: '诗词 · 李白《静夜思》', title: '演员说不出口的下一句', speaker: 'moth',
    scene: '舞台上的月亮照向最后一排。演员念到“举头望明月”，却忘了那句想说给家人听的话。',
    question: '“举头望明月”的下一句是什么？',
    options: ['闭目听风响', '低头思故乡', '转身看烛光'], answer: 1,
    hints: ['这首诗把月光和游子的思乡连在了一起。', '与“举头”相对的是“低头”；他想起的是家乡。'],
    explanation: '“举头望明月，低头思故乡。”出自李白《静夜思》。月光照在远方，也照在故乡；演员终于把想念说出了口。',
  },
  {
    id: 'theater-1', chapterIndex: 2, sealIndex: 1, type: '原创灯谜', title: '借来的追光', speaker: 'moth',
    scene: '剧场管理员拿来三样道具。只有找回真正的“借光者”，舞台上的追光才会归位。',
    question: '我不自己点灯，却把夜空照亮；有时像弯弯小船，有时像圆圆银盘。我是谁？',
    options: ['路灯', '影子', '月亮'], answer: 2,
    hints: ['它的形状看上去会在一个月里变化。', '它反射太阳的光，常被写进思乡的诗里。'],
    explanation: '谜底是“月亮”。月亮反射太阳的光，才有我们看见的明亮。剧场借来的月光，现在也愿意照一照最后一排。',
  },
  {
    id: 'library-0', chapterIndex: 3, sealIndex: 0, type: '诗词 · 王之涣《登鹳雀楼》', title: '再高一层的视野', speaker: 'whale',
    scene: '蓝页把一册书放上漂浮书架：“不是为了站得比谁高，是为了看见原先看不见的路。”',
    question: '“欲穷千里目”的下一句是什么？',
    options: ['更上一层楼', '且听一夜风', '再翻千页书'], answer: 0,
    hints: ['想把更远的景色看在眼里，可以换一个更高的观察位置。', '这首诗的场景是一座楼。答案里有“上一层”。'],
    explanation: '“欲穷千里目，更上一层楼。”出自王之涣《登鹳雀楼》。换一个位置看世界，有时也能换一个办法面对记忆。',
  },
  {
    id: 'library-1', chapterIndex: 3, sealIndex: 1, type: '故事推理', title: '给昨天留一个位置', speaker: 'whale',
    scene: '蓝页需要一件东西：既不把书锁起来，也不把书页撕掉，却能让读者下次找到停下的地方。',
    question: '阿拾应该把哪件物品放到书里？',
    options: ['一把锁', '一枚书签', '一根蜡烛'], answer: 1,
    hints: ['这件物品通常很薄，不会妨碍合上书。', '它帮你标记读到哪一页，想继续时再回来。'],
    explanation: '答案是“书签”。珍藏昨天不必封住明天。蓝页把留白书签交给阿拾：过去有位置，新的故事也有。',
  },
  {
    id: 'coast-0', chapterIndex: 4, sealIndex: 0, type: '歇后语', title: '留不住的潮水', speaker: 'keeper',
    scene: '归先生试着用一只竹篮留住退去的潮水。每一滴都从缝隙流走，灯却在等待他说出原因。',
    question: '竹篮打水——？',
    options: ['节节高', '各显神通', '一场空'], answer: 2,
    hints: ['竹篮的编织缝隙会漏水。', '忙了一阵，却没有把水留住。这句歇后语形容白费力气。'],
    explanation: '“竹篮打水——一场空”。归先生发现，留住每一秒并不能留住一个人；但那些一起度过的日子，并没有因此消失。',
  },
  {
    id: 'coast-1', chapterIndex: 4, sealIndex: 1, type: '原创灯谜', title: '世界最轻的脚步', speaker: 'keeper',
    scene: '旧怀表终于开始走动。它每向前一点，海边就多响起一次很轻的脚步声。',
    question: '看不见，也摸不着；人人都拥有，却谁也留不牢。走过昨天，还要走向明朝。猜一个词。',
    options: ['时间', '沙滩', '邮票'], answer: 0,
    hints: ['钟表记录的是它的流逝。', '过去、现在、未来，都是我们谈论它时会用到的词。'],
    explanation: '谜底是“时间”。时间不能倒流，但人可以带着想念向前。怀表走过的一秒，给海岸留出了一条新的路。',
  },
  {
    id: 'postoffice-0', chapterIndex: 5, sealIndex: 0, type: '故事推理', title: '最后一封信的收件人', speaker: 'ashi',
    scene: '小满在信封上写着：“如果我没能赶回来，也请替我过一个很好的明天。”下面没有一户人家的地址。',
    question: '这封信，应该送给谁？',
    options: ['只送给守钟人', '所有愿意继续生活的人', '只送给过去的自己'], answer: 1,
    hints: ['信封的背面，画着站台、花、舞台、鲸、海岸和邮局。', '小满想把勇气留给整座小镇，而不只是一位收件人。'],
    explanation: '答案是“所有愿意继续生活的人”。这封信沿路抵达每一盏灯，也在阿拾走过的每一段路上，被一遍遍读懂。',
  },
  {
    id: 'postoffice-1', chapterIndex: 5, sealIndex: 1, type: '原创字谜', title: '为新的日子盖章', speaker: 'light',
    scene: '最后一枚邮票还空着一个字。拾光把一路借来的月亮，与小满画下的太阳，放在了一起。',
    question: '日与月，肩并肩；合成一字，照亮前面。猜一个汉字。',
    options: ['林', '休', '明'], answer: 2,
    hints: ['把谜面里的两个偏旁，按左右结构放在一起。', '左边是“日”，右边是“月”。它也在“明天”这个词里。'],
    explanation: '谜底是“明”。日与月组成“明”，昨天的月光和明天的太阳，终于在一封信上相逢。',
  },
];

/** getPuzzle：根据查询条件与状态安全解析并返回目标数据。 */
export function getPuzzle(chapterIndex, sealIndex) {
  return PUZZLES.find(puzzle => puzzle.chapterIndex === chapterIndex && puzzle.sealIndex === sealIndex) || null;
}

/** checkPuzzleAnswer：校验输入值或运行状态是否满足业务与安全边界约束。 */
export function checkPuzzleAnswer(puzzleId, answer) {
  const puzzle = PUZZLES.find(item => item.id === puzzleId);
  return Boolean(puzzle && Number.isInteger(answer) && answer === puzzle.answer);
}

/** recordPuzzleSolve：记录玩家交互事件并幂等推进存档进度状态。 */
export function recordPuzzleSolve(save, puzzleId, assisted = false) {
  const puzzle = PUZZLES.find(item => item.id === puzzleId);
  if (!puzzle || puzzle.chapterIndex > getUnlockedChapter(save)) return false;
  const previous = save.riddles[puzzleId];
  save.riddles[puzzleId] = { solved: true, assisted: previous?.solved ? previous.assisted && assisted === true : assisted === true };
  return true;
}

const int = (value, low, high, fallback = low) => Number.isFinite(Number(value)) ? Math.min(high, Math.max(low, Math.floor(Number(value)))) : fallback;
const plain = value => value && typeof value === 'object' && !Array.isArray(value);
const emptyChapter = () => ({ completed: false, bestStars: 0, bestMemories: 0, bestTime: 0, bestDeaths: 0, runs: 0 });

/** createDreamSave：创建并初始化模块实例或结构化数据对象。 */
export function createDreamSave() {
  return { version: 1, chapters: CHAPTERS.map(emptyChapter), choices: { letter: null, clock: null }, lastChapter: 0, settings: { sound: true, reducedMotion: false }, discoveredEndings: [], riddles: {} };
}

/** validateDreamSave：校验输入值或运行状态是否满足业务与安全边界约束。 */
export function validateDreamSave(value) {
  const clean = createDreamSave();
  if (!plain(value) || value.version !== 1) return clean;
  if (Array.isArray(value.chapters)) value.chapters.slice(0, 6).forEach((chapter, index) => {
    if (!plain(chapter)) return;
    const completed = chapter.completed === true;
    clean.chapters[index] = {
      completed,
      bestStars: completed ? int(chapter.bestStars, 1, 3, 1) : 0,
      bestMemories: completed ? int(chapter.bestMemories, 0, 3) : 0,
      bestTime: completed ? int(chapter.bestTime, 1, 7200, 1) : 0,
      bestDeaths: completed ? int(chapter.bestDeaths, 0, 999) : 0,
      runs: completed ? int(chapter.runs, 1, 999999, 1) : 0,
    };
  });
  // A corrupted future chapter must not unlock a route through unsolved chapters.
  for (let i = 1; i < 6; i++) if (!clean.chapters[i - 1].completed) clean.chapters[i] = emptyChapter();
  if (plain(value.choices)) for (const key of Object.keys(STORY_CHOICES)) {
    const spec = STORY_CHOICES[key];
    if (clean.chapters[spec.chapterIndex].completed && spec.options.some(option => option.id === value.choices[key])) clean.choices[key] = value.choices[key];
  }
  clean.lastChapter = int(value.lastChapter, 0, getUnlockedChapter(clean));
  if (plain(value.settings)) {
    clean.settings.sound = typeof value.settings.sound === 'boolean' ? value.settings.sound : true;
    clean.settings.reducedMotion = value.settings.reducedMotion === true;
  }
  if (clean.chapters[5].completed && Array.isArray(value.discoveredEndings)) clean.discoveredEndings = [...new Set(value.discoveredEndings.filter(id => Object.hasOwn(ENDINGS, id)))];
  if (plain(value.riddles)) for (const puzzle of PUZZLES) {
    const entry = value.riddles[puzzle.id];
    if (puzzle.chapterIndex <= getUnlockedChapter(clean) && plain(entry) && entry.solved === true) clean.riddles[puzzle.id] = { solved: true, assisted: entry.assisted === true };
  }
  return clean;
}

/** loadDreamSave：读取并解析持久化数据，遇到异常输入时安全降级。 */
export function loadDreamSave(storage) {
  try {
    const target = storage === undefined ? globalThis.localStorage : storage;
    const raw = target?.getItem(DREAM_SAVE_KEY);
    if (!raw || raw.length > 32000) return createDreamSave();
    return validateDreamSave(JSON.parse(raw));
  } catch { return createDreamSave(); }
}

/** persistDreamSave：校验并持久化当前进度数据到本地存储或导出结构。 */
export function persistDreamSave(save, storage) {
  try {
    const target = storage === undefined ? globalThis.localStorage : storage;
    if (!target) return false;
    target.setItem(DREAM_SAVE_KEY, JSON.stringify(validateDreamSave(save)));
    return true;
  } catch { return false; }
}

/** getUnlockedChapter：根据查询条件与状态安全解析并返回目标数据。 */
export function getUnlockedChapter(save) {
  const first = save.chapters.findIndex(chapter => !chapter.completed);
  return first === -1 ? 5 : first;
}

/** getJourneyStats：根据查询条件与状态安全解析并返回目标数据。 */
export function getJourneyStats(save) {
  const completed = save.chapters.filter(chapter => chapter.completed).length;
  const memories = save.chapters.reduce((sum, chapter) => sum + chapter.bestMemories, 0);
  const stars = save.chapters.reduce((sum, chapter) => sum + chapter.bestStars, 0);
  return { completed, memories, stars, endings: save.discoveredEndings.length, riddles: Object.keys(save.riddles).length };
}

/** earnedStampIds：封装当前模块的子流程逻辑并维护边界安全。 */
export function earnedStampIds(save) {
  const stats = getJourneyStats(save);
  return STAMPS.filter(stamp => ({
    first: save.chapters[0].completed,
    gentle: save.chapters.some(chapter => chapter.completed && chapter.bestDeaths === 0),
    pages: stats.memories >= 9,
    constellation: stats.stars >= 12,
    letters: stats.memories === 18,
    tomorrow: save.chapters[5].completed,
  })[stamp.id]).map(stamp => stamp.id);
}

/** completeDreamChapter：记录玩家交互事件并幂等推进存档进度状态。 */
export function completeDreamChapter(save, result) {
  const index = result?.chapterIndex;
  if (!Number.isInteger(index) || index < 0 || index >= 6 || index > getUnlockedChapter(save)) return { ok: false, newStamps: [] };
  if (!Number.isFinite(result.time) || result.time < 0 || !Number.isFinite(result.memories) || !Number.isFinite(result.deaths)) return { ok: false, newStamps: [] };
  const before = new Set(earnedStampIds(save));
  const chapter = save.chapters[index];
  const time = int(result.time, 1, 7200, 1);
  const deaths = int(result.deaths, 0, 999);
  const stars = int(result.stars, 1, 3, 1);
  chapter.bestTime = chapter.completed ? Math.min(chapter.bestTime, time) : time;
  chapter.bestDeaths = chapter.completed ? Math.min(chapter.bestDeaths, deaths) : deaths;
  chapter.bestStars = Math.max(chapter.bestStars, stars);
  chapter.bestMemories = Math.max(chapter.bestMemories, int(result.memories, 0, 3));
  chapter.completed = true;
  chapter.runs = Math.min(999999, chapter.runs + 1);
  save.lastChapter = Math.min(5, index + 1);
  return { ok: true, newStamps: earnedStampIds(save).filter(id => !before.has(id)) };
}

/** chooseStoryReply：记录玩家交互事件并幂等推进存档进度状态。 */
export function chooseStoryReply(save, key, id) {
  if (!Object.hasOwn(STORY_CHOICES, key)) return false;
  const choice = STORY_CHOICES[key];
  if (!save.chapters[choice.chapterIndex].completed || !choice.options.some(option => option.id === id)) return false;
  save.choices[key] = id;
  return true;
}

/** getEnding：根据查询条件与状态安全解析并返回目标数据。 */
export function getEnding(save) {
  if (!save?.chapters?.[5]?.completed || !save?.choices?.letter || !save?.choices?.clock) return null;
  if (save.choices.letter === 'send' && save.choices.clock === 'release') return ENDINGS.dawn;
  if (save.choices.letter === 'keep' && save.choices.clock === 'hold') return ENDINGS.lanterns;
  return ENDINGS.tender;
}

/** rememberEnding：封装当前模块的子流程逻辑并维护边界安全。 */
export function rememberEnding(save) {
  const ending = getEnding(save);
  if (ending && !save.discoveredEndings.includes(ending.id)) save.discoveredEndings.push(ending.id);
  return ending;
}

/** nextPendingChoice：封装当前模块的子流程逻辑并维护边界安全。 */
export function nextPendingChoice(save) {
  return Object.keys(STORY_CHOICES).find(key => save.chapters[STORY_CHOICES[key].chapterIndex].completed && !save.choices[key]) || null;
}

export const CHAPTER_LETTER_NOTES = Object.freeze([
  Object.freeze({
    signer: '阿拾 · 站台批注',
    note: '三张残页拼齐时，背面的铅笔印刚好连成那枚去程站台章——原来你并不是迷路，只是在等一盏敢先亮起来的灯。',
  }),
  Object.freeze({
    signer: '阿拾 · 温室批注',
    note: '夹在信封折痕里的干花瓣还带着潮湿的苔香。把眼泪种回泥土里，明天真的会长出不必低头的芽。',
  }),
  Object.freeze({
    signer: '拾光 · 幕后批注',
    note: '不用再借别人的月亮演完一整场戏啦。把面具摘下来透气的时候，连追光灯都会替你放轻脚步。',
  }),
  Object.freeze({
    signer: '阿拾 · 书脊批注',
    note: '深海替你说不出口的话留了一整排书架。那些被划掉又重写的心事，每一笔都算数。',
  }),
  Object.freeze({
    signer: '拾光 · 潮汐批注',
    note: '钟摆停住或重新走动都没关系，海风已经把最咸的那一页吹干了。往后每一次涨潮，都是新的出发。',
  }),
  Object.freeze({
    signer: '阿拾与拾光 · 黎明附言',
    note: '六封夜信终于在晨光里排齐了邮戳。收信人是你，寄信人也是你——愿你在每一个天亮时分，都喜欢正在赶路的自己。',
  }),
]);

export const JOURNEY_ECHO_STAGES = Object.freeze([
  Object.freeze({
    minCompleted: 0,
    badge: '起程 · 第一夜',
    title: '雾中站台的煤油灯刚刚点亮',
    lead: '邮包里躺着六封还没干透的夜信。掀开头盖骨，让拾光替你去够高处的微光吧。',
  }),
  Object.freeze({
    minCompleted: 1,
    badge: '夜航 · 渐入微光',
    title: '列车驶过苔灯，倒流的水珠开始往上飞',
    lead: '你已经学会把身体留在踏板上，让念头飞去更远的地方。那些散落的字句正在一页页回到信封里。',
  }),
  Object.freeze({
    minCompleted: 3,
    badge: '半途 · 借月听潮',
    title: '卸下剧场的纸月亮，深海书页正替你保管姓名',
    lead: '旅途过半，沉默不再是空荡荡的房间。每一盏被共鸣点亮的诗灯，都在替明天的回信温热墨水。',
  }),
  Object.freeze({
    minCompleted: 5,
    badge: '将晓 · 海岸黎明前',
    title: '潮声漫过停摆的钟塔，黎明邮局的铜顶已在天边发亮',
    lead: '只差最后一程就能把整夜的心事投进晨光。无论你想立刻寄出还是再留一晚，这封信都会被温柔收妥。',
  }),
  Object.freeze({
    minCompleted: 6,
    badge: '天明 · 信已抵岸',
    title: '六座夜晚的灯火都已收进邮包，晨光正落在你的肩头',
    lead: '所有未曾寄出的话都找到了归处。你随时可以重访任意一站，拼齐遗落的残页，或写下另一种天色的回音。',
  }),
]);

/** getJourneyEchoSummary：根据查询条件与状态安全解析并返回目标数据。 */
export function getJourneyEchoSummary(save, facts = {}) {
  const stats = getJourneyStats(save);
  let stage = JOURNEY_ECHO_STAGES[0];
  for (const candidate of JOURNEY_ECHO_STAGES) {
    if (stats.completed >= candidate.minCompleted) stage = candidate;
  }
  const whispers = [];
  if (facts.firstTicketCollected) {
    whispers.push('去程票已夹进手账扉页，站台风铃认得你的脚步');
  }
  if (facts.greenhouseBloomed) {
    whispers.push('倒流温室里的最后一粒种子已经开成晨光色');
  }
  if (save?.choices?.letter === 'send') {
    whispers.push('第三章回信：把泪痕模糊的信郑重寄向黎明邮局');
  } else if (save?.choices?.letter === 'keep') {
    whispers.push('第三章回信：把未干透的信先收进贴身口袋慢慢烘暖');
  }
  if (save?.choices?.clock === 'release') {
    whispers.push('第五章回信：松开海岸钟摆，让潮汐与明天重新流动');
  } else if (save?.choices?.clock === 'hold') {
    whispers.push('第五章回信：替疲惫的夜晚多留三分钟安静的停泊');
  }
  if ((save?.discoveredEndings?.length || 0) > 0) {
    whispers.push(`已见证 ${save.discoveredEndings.length} / 3 种破晓天色`);
  }
  if (!whispers.length) {
    whispers.push(`已寻回 ${stats.memories} / 18 片记忆残页 · 点亮 ${stats.riddles} / 12 盏回声谜灯`);
  }
  return {
    badge: stage.badge,
    title: stage.title,
    lead: stage.lead,
    whispers,
    completed: stats.completed,
    memories: stats.memories,
  };
}

export const KEEPSAKE_WHISPERS = Object.freeze([
  '站台风铃在邮包里轻轻晃了一下：从今往后，每一次出发都算回家路上的一站。',
  '玻璃瓶里的晨露折射着微光：不必催促花期，肯扎根的心事早晚会破土。',
  '纸月亮的折角还留着体温：最动人的谢幕，是终于敢在灯光下做回自己。',
  '小鲸书签贴着信封轻轻呼吸：那些曾让你害怕想起的名字，如今都成了温柔的潮声。',
  '黄铜怀表贴近胸口微微发暖：时间不再追赶你了，它正并肩陪你慢慢走。',
  '黎明邮戳的墨香散在晨风里：谢谢你走过整片长夜，把这封信亲手交到明天手里。',
]);

export const COMPANION_BONDS = Object.freeze([
  Object.freeze({
    id: 'ashi',
    name: '阿拾',
    role: '黎明邮局 · 第拾号夜班邮差',
    portrait: './assets/portrait-hero.svg',
    color: '#ffbd7a',
    unlockChapter: 0,
    bio: '总把别人的回信护在怀里，却把寄给自己的那封忘了拆。头盖骨里搭着十六座小剧场，装着一路没说出口的温柔。',
    defaultEcho: '左胸袋的手账正一页页记下沿途的灯火。',
  }),
  Object.freeze({
    id: 'light',
    name: '拾光',
    role: '住在脑洞里的勇气 · 兼任追光',
    portrait: './assets/portrait-soul.svg',
    color: '#ffe49c',
    unlockChapter: 0,
    bio: '系着红围巾与新月金胸针的灵光少女。每当阿拾站在原地犹豫时，她总是第一个飞出天窗，替阿拾去够高处的诗灯。',
    defaultEcho: '长发末梢的星尘正随着你的每一次共鸣轻轻闪烁。',
  }),
  Object.freeze({
    id: 'moth',
    name: '绒绒',
    role: '苔灯站台检票员 · 借月剧场领位',
    portrait: './assets/portrait-moth.svg',
    color: '#cfb7ef',
    unlockChapter: 0,
    bio: '提着棱镜黄铜灯笼值夜班的绒蛾朋友。白天怕吵，夜里却愿意替每一个误车的旅人把站钟悄悄拨慢一分钟。',
    defaultEcho: '正提着暖灯在站台与剧场之间巡夜。',
  }),
  Object.freeze({
    id: 'keeper',
    name: '归先生',
    role: '倒流温室园丁 · 海岸守钟人',
    portrait: './assets/portrait-keeper.svg',
    color: '#9ac4e3',
    unlockChapter: 1,
    bio: '怀表链上挂着黄铜印章的守钟老人。曾在离别那天拧停了全镇的钟摆，直到遇见阿拾，才重新听见潮水向前流动的声音。',
    defaultEcho: '正擦拭着温室铜壶与海崖钟摆上的盐霜。',
  }),
  Object.freeze({
    id: 'moss_cat',
    name: '橘球',
    role: '随行橘奶邮差猫 · 拾光的头号观众',
    portrait: './assets/portrait-hero-open.svg',
    color: '#ffaa64',
    unlockChapter: 2,
    bio: '背着迷你邮票皮挎包、系着珊瑚红领巾的暖橘奶白邮差小猫。只要拾光飞向半空，它的耳朵就会跟着星光转来转去。',
    defaultEcho: '颈间的小金铃正随着你的脚步叮当作响。',
  }),
  Object.freeze({
    id: 'whale',
    name: '蓝页',
    role: '鲸落图书馆 · 深海记忆保管员',
    portrait: './assets/portrait-whale.svg',
    color: '#9fd8e1',
    unlockChapter: 3,
    bio: '戴着黄铜单片眼镜游弋在书架间的星光小鲸。替全镇保管那些暂时不敢翻开的旧信，把“逾期催还”悄悄改成“路上慢读”。',
    defaultEcho: '书脊间的星图卷轴正替你留着安静的座位。',
  }),
]);

export const COMPANION_PERSONAL_LETTERS = Object.freeze({
  ashi: '同行私信 · 阿拾：「以前我总怕把别人的期盼寄晚了，后来拾光在邮包上别了一枚响铃——原来慢慢走完黑夜的人，本身就是明天的回音。」',
  light: '同行私信 · 拾光：「每次从你的帽檐飞出去点灯，回头都能看见你抬头等我的眼睛。别怕高处的风，我永远系着你的那根灵丝。」',
  moth: '同行私信 · 绒绒：「站台长椅底下我留了一盏不灭的柑橘暖灯，要是哪天你在露天剧场演累了，随时回来喝杯热麦茶。」',
  keeper: '同行私信 · 归先生：「温室花架第三格的新芽今天又长高了一寸。谢谢你让我明白，时间不是拿来追悔的，是拿来等花开的。」',
  moss_cat: '同行私信 · 橘球：「喵呜！（皮挎包里塞着两枚沾着晨露的四叶草邮票，一枚贴在拾光裙角，一枚悄悄按在你的手背上。）」',
  whale: '同行私信 · 蓝页：「鲸落书库最顶层那册《未寄出的歌》我已经替你掸去灰尘啦，空白的最后一页只等你和明天一起落笔。」',
});

/** getCompanionBonds：根据查询条件与状态安全解析并返回目标数据。 */
export function getCompanionBonds(save, facts = {}) {
  const unlocked = getUnlockedChapter(save);
  return COMPANION_BONDS.map(entry => {
    const met = unlocked >= entry.unlockChapter || Boolean(save?.chapters?.[entry.unlockChapter]?.completed);
    let echo = entry.defaultEcho;
    if (entry.id === 'moth' && facts.firstTicketCollected) {
      echo = '羁绊回音：已为你剪下那张去程车票的星形检票孔。';
    } else if (entry.id === 'keeper') {
      if (save?.choices?.clock === 'release') echo = '羁绊回音：听从你的回信松开了钟摆，海崖钟声重新迎向晨光。';
      else if (save?.choices?.clock === 'hold') echo = '羁绊回音：与你一同替疲惫的夜晚多留了三分钟温柔的停泊。';
      else if (facts.greenhouseBloomed) echo = '羁绊回音：见证了旧靴子里的最后一粒种子在温室盛放。';
    } else if (entry.id === 'light') {
      if (save?.choices?.letter === 'send') echo = '羁绊回音：正陪你把那封字迹模糊的信郑重送往黎明。';
      else if (save?.choices?.letter === 'keep') echo = '羁绊回音：把未干透的信贴在红围巾旁替你慢慢烘暖。';
    } else if (entry.id === 'ashi' && (save?.discoveredEndings?.length || 0) > 0) {
      echo = `羁绊回音：已在破晓晨光中收齐 ${save.discoveredEndings.length} 种天色的回信。`;
    } else if (entry.id === 'whale' && save?.chapters?.[3]?.completed) {
      echo = '羁绊回音：化作一枚发光小鲸书签，安心陪在你的邮包里边走边读。';
    }
    return {
      id: entry.id,
      name: entry.name,
      role: entry.role,
      portrait: entry.portrait,
      color: entry.color,
      unlocked: met,
      unlockChapterTitle: CHAPTERS[entry.unlockChapter]?.title || '前方车站',
      bio: entry.bio,
      echo,
      letter: COMPANION_PERSONAL_LETTERS[entry.id] || '',
    };
  });
}

export const ENDING_CONSTELLATION_GUIDE = Object.freeze([
  Object.freeze({
    id: 'dawn',
    badge: '天色 · 壹',
    name: '破晓同程',
    routeHint: '回信线索：寄出温室来信 + 松开海岸钟摆',
  }),
  Object.freeze({
    id: 'tender',
    badge: '天色 · 贰',
    name: '半明微光',
    routeHint: '回信线索：一处勇敢寄出，一处温柔留存',
  }),
  Object.freeze({
    id: 'lanterns',
    badge: '天色 · 叁',
    name: '长夜留灯',
    routeHint: '回信线索：收好温室来信 + 替夜晚留住钟声',
  }),
]);

export const ENDING_MORNING_LETTERS = Object.freeze({
  dawn: '破晓晨信：「清晨六点零一分，黎明邮局铜顶升起第一缕金橘晨雾。阿拾与拾光并肩坐在台阶上喝热牛奶，橘球把盖满太阳邮戳的回信轻轻推到你面前。」',
  tender: '破晓晨信：「半明的天色像一封折好一半的淡紫信笺。绒绒替温室与剧场留着两盏小夜灯，允许一部分心事勇敢出发，也允许另一部分慢慢醒来。」',
  lanterns: '破晓晨信：「海崖钟声替疲惫的旅人多停泊了片刻，整座小镇的苔灯与书库星火彻夜温热。原来在天亮之前，陪自己安稳坐一会儿也是一种抵达。」',
});

/** getEndingConstellationView：根据查询条件与状态安全解析并返回目标数据。 */
export function getEndingConstellationView(save) {
  const discovered = new Set(Array.isArray(save?.discoveredEndings) ? save.discoveredEndings : []);
  const activeEnding = getEnding(save);
  return ENDING_CONSTELLATION_GUIDE.map(guide => {
    const spec = ENDINGS[guide.id];
    const seen = discovered.has(guide.id);
    return {
      id: guide.id,
      badge: guide.badge,
      name: guide.name,
      color: spec?.color || '#f7cc8c',
      discovered: seen,
      current: activeEnding?.id === guide.id,
      title: seen ? spec.title : '尚未翻开的破晓信笺',
      summary: seen ? spec.lastLine : guide.routeHint,
      morningLetter: seen ? (ENDING_MORNING_LETTERS[guide.id] || '') : '',
    };
  });
}

export const PUZZLE_ECHO_REFLECTIONS = Object.freeze({
  'platform-0': '灯芯私语：风雪再吵，总有一盏站台煤油灯替归人温着热汤。',
  'platform-1': '灯芯私语：车票记住的从来不是距离，而是你想见到的那张脸。',
  'greenhouse-0': '灯芯私语：春雨从不催促种子，它只是安静地把泥土捂暖。',
  'greenhouse-1': '灯芯私语：向下扎进黑夜的根，终会托起朝向晨光的花。',
  'theater-0': '灯芯私语：抬头看见同一轮月亮时，远行的人就已经回到了家门口。',
  'theater-1': '灯芯私语：借来的月光也是光，照见真心便算圆满谢幕。',
  'library-0': '灯芯私语：往高处多迈一级台阶，昨日的迷雾就成了脚下的风景。',
  'library-1': '灯芯私语：夹一枚书签而非上一把锁，故事才能在明天继续翻页。',
  'coast-0': '灯芯私语：潮水虽然留不住，但海风替你记住了每一次并肩看海。',
  'coast-1': '灯芯私语：时间最轻的脚步，正陪你把想念慢慢走成前路。',
  'postoffice-0': '灯芯私语：这封信寄给整座小镇，也寄给每一个仍在认真生活的清晨。',
  'postoffice-1': '灯芯私语：日与月终于并肩，长夜与晨光合成了崭新的“明”天。',
});

export const PUZZLE_LANTERN_POSTSCRIPTS = Object.freeze({
  'platform-0': '灯笺回音：「绒绒把第一枚点灯火柴盒留在了站台长椅，盒背写着：怕黑的人，往往最懂得替别人留灯。」',
  'platform-1': '灯笺回音：「检票口的铜铃轻响了一声，原来每一张旧车票的背面都印着重逢时的站名。」',
  'greenhouse-0': '灯笺回音：「玻璃天窗滴落一粒温热春雨，归先生笑着在花盆标签旁画了一柄小雨伞。」',
  'greenhouse-1': '灯笺回音：「橘球用鼻尖轻轻碰了碰新抽出的嫩叶，薄荷香顺着灯影漫满了整条走廊。」',
  'theater-0': '灯笺回音：「追光灯在绒幕边停了一秒，替所有不好意思开口的想念补上了一句台词。」',
  'theater-1': '灯笺回音：「纸月亮背面贴着演员们的签名，每一笔都在说：不完美但真诚的登场最动人。」',
  'library-0': '灯笺回音：「蓝页摇了摇挂满银铃的尾鳍，最高一排书架自动滑开了一条通往星光的木梯。」',
  'library-1': '灯笺回音：「夹进扉页的羽毛书签微微发亮，替未写完的明天留出了宽敞的空白行。」',
  'coast-0': '灯笺回音：「海崖风铃与浪花合奏出慢拍摇篮曲，连礁石缝里的贝壳都盛满了柔光。」',
  'coast-1': '灯笺回音：「停摆怀表的分针轻轻跳动一格，像有人在海风里温柔拍了拍你的肩膀。」',
  'postoffice-0': '灯笺回音：「黎明邮筒的黄铜投信口泛起暖金微光，整座小镇的早安都在这一封信里醒来。」',
  'postoffice-1': '灯笺回音：「当天边第一抹橘光漫过屋脊，阿拾与拾光的影子终于在晨风里叠成了圆满的一笔。」',
});

/** getSolvedRiddleArchive：根据查询条件与状态安全解析并返回目标数据。 */
export function getSolvedRiddleArchive(save) {
  return PUZZLES.map((puzzle, index) => {
    const solved = Boolean(save?.riddles?.[puzzle.id]?.solved);
    const chapter = CHAPTERS[puzzle.chapterIndex];
    return {
      id: puzzle.id,
      index,
      chapterTitle: chapter?.title || '',
      title: puzzle.title,
      type: puzzle.type,
      solved,
      answer: puzzle.options[puzzle.answer],
      reflection: PUZZLE_ECHO_REFLECTIONS[puzzle.id] || puzzle.explanation,
      postscript: solved ? (PUZZLE_LANTERN_POSTSCRIPTS[puzzle.id] || '') : '',
    };
  });
}

export const LANTERN_KEEPER_POET_RANKS = Object.freeze([
  Object.freeze({
    id: 'lantern-poet-laureate',
    rank: '十二诗灯掌灯大诗宗',
    motto: '司灯勋阶：十二盏章节诗灯与灯笺回音尽数点亮，长夜每一处转角都流淌着温柔诗行。',
  }),
  Object.freeze({
    id: 'lantern-star-steward',
    rank: '八盏星火司灯官',
    motto: '司灯勋阶：大半旅途的诗灯已在夜色中次第绽放，找齐剩余灯座即可编成完整灯笺诗集。',
  }),
  Object.freeze({
    id: 'lantern-wick-lighter',
    rank: '四韵初明挑灯人',
    motto: '司灯勋阶：已用拾光的微光唤醒数盏诗灯，每一道谜底都在手账里留下了灯笺回音。',
  }),
  Object.freeze({
    id: 'lantern-night-seeker',
    rank: '静候灯谜寻光客',
    motto: '司灯勋阶：旅途各章藏着十二盏待共鸣的诗灯，切换拾光靠近灯座即可听见灯芯与灯笺私语。',
  }),
]);

/** getLanternKeeperPoetRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getLanternKeeperPoetRank({ solvedRiddles = 0, completedChapters = 0, memories = 0 } = {}) {
  const rid = Math.max(0, Math.floor(Number(solvedRiddles) || 0));
  const chs = Math.max(0, Math.floor(Number(completedChapters) || 0));
  const mem = Math.max(0, Math.floor(Number(memories) || 0));
  if (rid >= 12) return LANTERN_KEEPER_POET_RANKS[0];
  if (rid >= 8 || (rid >= 6 && chs >= 5)) return LANTERN_KEEPER_POET_RANKS[1];
  if (rid >= 3 || mem >= 6) return LANTERN_KEEPER_POET_RANKS[2];
  return LANTERN_KEEPER_POET_RANKS[3];
}

export const CHAPTER_PAUSE_WHISPERS = Object.freeze({
  station: '拾光正坐在雾灯栏杆上替你温着车票，风再急也不催你。',
  greenhouse: '橘球把小爪子揣在玻璃花房的暖雾里，陪你等雨声慢下来。',
  theater: '剧场的绒幕先替你挡住夜风，借来的月光一直亮在台口。',
  library: '蓝页先生替你夹好了这一页书签，歇一口气再往高处翻页。',
  coast: '潮水正轻拍停钟礁石，拾光把海风折成纸船放在你脚边。',
  postoffice: '晨光已经在邮筒檐角候场，你写给明天的信随时可以投递。',
});

/** getPauseCompanionshipWhisper：根据查询条件与状态安全解析并返回目标数据。 */
export function getPauseCompanionshipWhisper(chapterIndex = 0, festival = null) {
  if (festival && festival.title) {
    const host = festival.npc?.name || '老朋友';
    return `${festival.title} · 拾光与${host}正替你守着街口暖灯，歇够了再接着走。`;
  }
  const ch = CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, Number(chapterIndex) || 0))] || CHAPTERS[0];
  const note = CHAPTER_PAUSE_WHISPERS[ch.id] || '拾光与橘球正安静陪在你身边。';
  return `${ch.title} · ${note}`;
}

export const CHOICE_HEART_ECHOES = Object.freeze({
  'letter:send': '回信心声：乘风出发的约定，会在温室窗外开成不惧风雨的花。',
  'letter:keep': '回信心声：留在靠窗处的信笺，正陪着还没准备好的人慢慢变暖。',
  'clock:release': '回信心声：当钟摆重新向前走动，昨日的思念也终于看见了晨光。',
  'clock:hold': '回信心声：不落锁的安静书页，替守钟人留住了一盏随时能回来看的灯。',
});

/** getStoryChoiceEcho：根据查询条件与状态安全解析并返回目标数据。 */
export function getStoryChoiceEcho(key, optionId) {
  if (!key || !optionId) return '';
  return CHOICE_HEART_ECHOES[`${key}:${optionId}`] || '';
}

export const CHOICE_MORNING_AFTERMATH_NOTES = Object.freeze({
  'letter:send': '回信余响：「信鸽飞过雾港清晨的第一班渡轮，花房窗外新栽的迎春藤顺着邮筒攀上了屋檐。」',
  'letter:keep': '回信余响：「收进木匣的信笺替书桌留住了一盏长明小台灯，绒绒每隔两晚都会添一朵干花进去。」',
  'clock:release': '回信余响：「海崖钟楼重新报时的那一刻，归先生把停摆多年的旧齿轮擦亮，挂成了迎风轻响的门铃。」',
  'clock:hold': '回信余响：「没有上锁的书库长窗彻夜敞向星海，蓝页把那段安静时光编进了随时可翻阅的留白页。」',
});

/** getStoryChoiceAftermath：根据查询条件与状态安全解析并返回目标数据。 */
export function getStoryChoiceAftermath(key, optionId) {
  if (!key || !optionId) return '';
  return CHOICE_MORNING_AFTERMATH_NOTES[`${key}:${optionId}`] || '';
}

export const HEART_CORRESPONDENT_RANKS = Object.freeze([
  Object.freeze({
    id: 'correspondent-laureate',
    rank: '双笺定晓知心大主笔',
    motto: '执笺勋阶：两封关键分岔回信与三色破晓结局尽皆亲笔书写，每一句心声都在明天得到了温柔回响。',
  }),
  Object.freeze({
    id: 'correspondent-envoy',
    rank: '折信寄晨司笺官',
    motto: '执笺勋阶：已完成两封核心回信抉择并迎来破晓，重拟不同心意还可品读另一重回信余响。',
  }),
  Object.freeze({
    id: 'correspondent-scribe',
    rank: '提笔回音执笺人',
    motto: '执笺勋阶：已在旅途中段写下第一封回信，继续前往终章即可完满整段书信约定。',
  }),
  Object.freeze({
    id: 'correspondent-novice',
    rank: '展纸候墨见习生',
    motto: '执笺勋阶：信纸与火漆已在邮包备妥，推进章节即可在分岔回信栏写下属于你的回答。',
  }),
]);

/** getHeartCorrespondentRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getHeartCorrespondentRank({ repliedChoices = 0, discoveredEndings = 0, memories = 0 } = {}) {
  const rep = Math.max(0, Math.floor(Number(repliedChoices) || 0));
  const end = Math.max(0, Math.floor(Number(discoveredEndings) || 0));
  const mem = Math.max(0, Math.floor(Number(memories) || 0));
  if (rep >= 2 && end >= 3) return HEART_CORRESPONDENT_RANKS[0];
  if (rep >= 2 || end >= 1) return HEART_CORRESPONDENT_RANKS[1];
  if (rep >= 1 || mem >= 6) return HEART_CORRESPONDENT_RANKS[2];
  return HEART_CORRESPONDENT_RANKS[3];
}

export const STAMP_POSTMARK_INSCRIPTIONS = Object.freeze({
  first: '邮戳铭文：雾气散开的第一站，去程票根替你记下了再次出发的勇气。',
  gentle: '邮戳铭文：一次也没有惊落夜露的脚步，是长夜留给温柔旅人的最高褒奖。',
  pages: '邮戳铭文：六盏心灯全部解开，停摆的钟页与温室花叶都在轻声同唱。',
  constellation: '邮戳铭文：二十四枚散落思念尽数归位，连成横跨六个夜晚的完整星河。',
  letters: '邮戳铭文：六封亲笔长信一字不落，折痕里盛满旧日与明天的双向回音。',
  tomorrow: '邮戳铭文：穿过最后一扇月亮门，天亮后的第一班邮差正向你挥手致意。',
});

/** getStampInscription：根据查询条件与状态安全解析并返回目标数据。 */
export function getStampInscription(stampId) {
  if (!stampId) return '';
  return STAMP_POSTMARK_INSCRIPTIONS[stampId] || '';
}

export const STAMP_ORIGIN_VIGNETTES = Object.freeze({
  first: '盖戳往事：「绒绒第一次替阿拾盖下站台铜印时，特意往金粉印泥里兑了一滴热可可香。」',
  gentle: '盖戳往事：「橘球全程蹲在邮包盖上数步子，确认一朵夜露都没踩碎后，得意地按下了梅花爪印。」',
  pages: '盖戳往事：「拾光把收集回来的残页按月色深浅排好，书脊折痕在台灯下连成了一座纸拱桥。」',
  constellation: '盖戳往事：「归先生用钟楼望远镜核对过，你收入囊中的章节晨星刚好拼出黎明邮局的屋顶轮廓。」',
  letters: '盖戳往事：「十八片记忆一页不少地归档那晚，蓝页在书库穹顶吹起了一串发光的银铃泡泡。」',
  tomorrow: '盖戳往事：「小满把亲手画的小太阳刻成了最后一枚橡胶章，盖下去时整座邮局都闻到了橘子晨风。」',
});

/** getStampOriginVignette：根据查询条件与状态安全解析并返回目标数据。 */
export function getStampOriginVignette(stampId = '') {
  if (!stampId) return '';
  return STAMP_ORIGIN_VIGNETTES[stampId] || '';
}

export const POSTMARK_HISTORIAN_RANKS = Object.freeze([
  Object.freeze({
    id: 'postmark-grand-archivist',
    rank: '六印全收掌印大史官',
    motto: '掌印勋阶：六枚旅途纪念邮戳与盖戳往事尽数典藏，每一页手账都闪耀着温热的金粉印记。',
  }),
  Object.freeze({
    id: 'postmark-seal-keeper',
    rank: '四戳映晓司印官',
    motto: '掌印勋阶：多枚关键邮戳已稳稳落印，补齐剩余章节挑战即可集满整页掌印史册。',
  }),
  Object.freeze({
    id: 'postmark-collector',
    rank: '双印初成集戳人',
    motto: '掌印勋阶：邮差手账已留下清晰的火漆与铜印，每解锁一枚邮戳都能读到一段盖戳往事。',
  }),
  Object.freeze({
    id: 'postmark-novice',
    rank: '初备印泥候信生',
    motto: '掌印勋阶：黄铜邮戳与暖金印泥已在案头备妥，完成章节与收集目标即可盖下纪念邮戳。',
  }),
]);

/** getPostmarkHistorianRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getPostmarkHistorianRank({ earnedStamps = 0, completedChapters = 0, festivalCompleted = 0 } = {}) {
  const st = Math.max(0, Math.floor(Number(earnedStamps) || 0));
  const chs = Math.max(0, Math.floor(Number(completedChapters) || 0));
  const fest = Math.max(0, Math.floor(Number(festivalCompleted) || 0));
  if (st >= 6) return POSTMARK_HISTORIAN_RANKS[0];
  if (st >= 4 || (st >= 3 && fest >= 4)) return POSTMARK_HISTORIAN_RANKS[1];
  if (st >= 2 || chs >= 2) return POSTMARK_HISTORIAN_RANKS[2];
  return POSTMARK_HISTORIAN_RANKS[3];
}

export const ENDING_EPILOGUE_POSTSCRIPTS = Object.freeze({
  dawn: '破晓附言：风已经把信送往远方，窗台上的新芽正朝着第一缕晨光舒展叶片。',
  tender: '破晓附言：慢慢走也算数，留在案头的暖灯会陪着每一句未说出口的话静静发芽。',
  lanterns: '破晓附言：长街与桥头亮起的每一盏诗灯，都成了随时欢迎你回来看看的故乡路标。',
});

/** getEndingPostscript：根据查询条件与状态安全解析并返回目标数据。 */
export function getEndingPostscript(endingId) {
  if (!endingId) return '';
  return ENDING_EPILOGUE_POSTSCRIPTS[endingId] || '';
}

export const CHAPTER_POSTCARD_EPIGRAPHS = Object.freeze([
  '信封题记：站台雾灯替迟到的人温着车票，只要迈步就不算晚。',
  '信封题记：温室玻璃窗上凝着夜露，肯等待的种子终会顶开旧泥。',
  '信封题记：绒幕拉开的纸月亮下，没说出口的台词也有人认真倾听。',
  '信封题记：长夜书架间的潮声很轻，每一页褶皱都被温柔抚平。',
  '信封题记：海崖钟摆重新走动的那一刻，旧时光便与明天握手言和。',
  '信封题记：穿过月亮门前的第一缕晨风，寄给自己的信终于抵达掌心。',
]);

/** getChapterPostcardEpigraph：根据查询条件与状态安全解析并返回目标数据。 */
export function getChapterPostcardEpigraph(chapterIndex = 0) {
  const idx = Math.floor(Number(chapterIndex));
  if (!Number.isFinite(idx) || idx < 0 || idx >= CHAPTER_POSTCARD_EPIGRAPHS.length) return '';
  return CHAPTER_POSTCARD_EPIGRAPHS[idx] || '';
}

export const LETTER_FRAGMENT_TRAIL_HINTS = Object.freeze([
  '寻信线索：顺着站台高处的信号灯与薄雾风口望去，没吹远的车票页角正泛着暖光。',
  '寻信线索：借着温室弹跳蘑菇与上升暖风跃上藤架，露珠替你护着散落的信笺。',
  '寻信线索：穿过灵界丝绒帷幕与舞台高梁，幕后还留着一页没来得及念完的对白。',
  '寻信线索：乘着上下浮动的书页与纸鲸潮声登高，夹在书脊里的旧信正等你翻开。',
  '寻信线索：沿着海崖齿轮平台与钟摆长桥拾级而上，海风没有吹散守钟人的字迹。',
  '寻信线索：在终章交汇的书页、蘑菇与月亮门之间回望，最后一片心声就在晨光近处。',
]);

/** getLetterTrailHint：根据查询条件与状态安全解析并返回目标数据。 */
export function getLetterTrailHint(chapterIndex = 0) {
  const idx = Math.floor(Number(chapterIndex));
  if (!Number.isFinite(idx) || idx < 0 || idx >= LETTER_FRAGMENT_TRAIL_HINTS.length) return '';
  return LETTER_FRAGMENT_TRAIL_HINTS[idx] || '';
}

/** getChapterPerformancePraise：根据查询条件与状态安全解析并返回目标数据。 */
export function getChapterPerformancePraise(stars = 0, deaths = 0) {
  const s = Math.max(0, Math.floor(Number(stars) || 0));
  const d = Math.max(0, Math.floor(Number(deaths) || 0));
  if (s >= 3 && d === 0) {
    return '投递评语：满星无伤送达！拾光与橘球一路轻步相随，连一滴夜露都没有惊落。';
  }
  if (d === 0) {
    return '投递评语：稳健无伤抵达！每一步起落都恰到好处，长夜为你留住了最安静的灯火。';
  }
  if (s >= 3) {
    return '投递评语：三颗晨星尽数收齐！跌倒过也没关系，重要的是你把每一缕微光都带到了终点。';
  }
  return '投递评语：平安抵达下一站！重访章节还能继续找回散落的星星与残页。';
}

export const CHAPTER_MAP_LANTERN_MOTTOES = Object.freeze([
  '驿站灯语：哪怕只有一粒火种醒着，檐角风铃也会替你记住出发的方向。',
  '驿站灯语：被夜雾打湿的旧车票不会失效，它只是在等一双愿意重读它的眼睛。',
  '驿站灯语：玻璃温室里最慢的一朵花，往往把最暖的春意留给晚归的邮差。',
  '驿站灯语：钟楼齿轮每一次咬合，都在替犹豫不决的人把勇气往前推一格。',
  '驿站灯语：星桥并不连接遥远的彼岸，它连接的是昨夜叹息与明晨微笑。',
  '驿站灯语：当信封终于越过天际线，你会发现收信人一直住在你抬头望见的光里。',
]);

/** getChapterMapMotto：根据查询条件与状态安全解析并返回目标数据。 */
export function getChapterMapMotto(chapterIndex) {
  const idx = Math.floor(Number(chapterIndex));
  if (!Number.isFinite(idx) || idx < 0 || idx >= CHAPTER_MAP_LANTERN_MOTTOES.length) return '';
  return CHAPTER_MAP_LANTERN_MOTTOES[idx];
}

export const CHAPTER_RETURN_VISIT_NOTES = Object.freeze([
  '重访小记：「站台检票口给熟客留了免检通道，绒绒远远看见你的帽檐就会提前摇响迎宾铜铃。」',
  '重访小记：「玻璃花房的弹力蘑菇记得你的步幅，新开的晨露花苞每逢你路过都会轻轻点头。」',
  '重访小记：「月光剧场后台替你保留了专属追光位，随时能再演一场不紧不慢的借月好戏。」',
  '重访小记：「漂浮书库的纸鲸一听见脚步声就浮出书海，背上驮着蓝页刚整理好的烫金书签。」',
  '重访小记：「海崖钟楼的海鸥已经认得橘球的小邮包，顺风滑翔时会陪你们飞过整座齿轮长桥。」',
  '重访小记：「黎明邮局的铜顶风向标朝着晨光轻转，无论重读多少遍，明天都会热情地向你招手。」',
]);

/** getChapterReturnVisitNote：根据查询条件与状态安全解析并返回目标数据。 */
export function getChapterReturnVisitNote(chapterIndex = 0, save = null) {
  const idx = Math.floor(Number(chapterIndex));
  if (!Number.isFinite(idx) || idx < 0 || idx >= CHAPTER_RETURN_VISIT_NOTES.length) return '';
  if (!save?.chapters?.[idx]?.completed) return '';
  return CHAPTER_RETURN_VISIT_NOTES[idx] || '';
}

export const HOMECOMING_WANDERER_RANKS = Object.freeze([
  Object.freeze({
    id: 'homecoming-star-envoy',
    rank: '六驿常归故人星使',
    motto: '归航勋阶：六章驿站皆成随时可归的故乡灯火，每一处失物与晨星都因你的重访而圆满。',
  }),
  Object.freeze({
    id: 'homecoming-navigator',
    rank: '四站温灯归航官',
    motto: '归航勋阶：多处章节已亮起熟客迎宾灯，重访未满星驿站即可收齐全部隐藏微光。',
  }),
  Object.freeze({
    id: 'homecoming-friend',
    rank: '双程重访叙旧客',
    motto: '归航勋阶：已与多站老友结下重逢默契，在选章地图上可随时查看各站重访小记。',
  }),
  Object.freeze({
    id: 'homecoming-traveler',
    rank: '初踏星轨远行人',
    motto: '归航勋阶：列车正沿着第一段夜色铁轨启程，通关任意章节即可在选章卡片解锁重访小记。',
  }),
]);

/** getHomecomingWandererRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getHomecomingWandererRank({ completedChapters = 0, stars = 0, solvedLost = 0 } = {}) {
  const chs = Math.max(0, Math.floor(Number(completedChapters) || 0));
  const st = Math.max(0, Math.floor(Number(stars) || 0));
  const ls = Math.max(0, Math.floor(Number(solvedLost) || 0));
  if (chs >= 6 && st >= 15) return HOMECOMING_WANDERER_RANKS[0];
  if (chs >= 4 || st >= 10 || ls >= 4) return HOMECOMING_WANDERER_RANKS[1];
  if (chs >= 2 || st >= 4) return HOMECOMING_WANDERER_RANKS[2];
  return HOMECOMING_WANDERER_RANKS[3];
}

export const LOST_OWNER_THANKYOU_LETTERS = Object.freeze({
  'lost-station-01': '失主回信：「谢谢你把回程票送回我手里，站台检票铃响起时，我终于敢大方踏上回家的列车啦。」',
  'lost-halloween-01': '失主回信：「薄荷糖罐已经摆回窗台啦！小兔和蝙蝠还在糖盒底下给你留了两颗发光的橘子糖。」',
  'lost-valentine-01': '失主回信：「拼成一整颗心的邮戳我已经夹进相框，原来迟到半拍的真心，拆开时依然滚烫。」',
  'lost-greenhouse-01': '失主回信：「认回花盆的两粒小种子今早都冒出了嫩绿圆叶，归先生说第一朵花开时一定请你来闻香。」',
  'lost-library-01': '失主回信：「四拍旋律书签一夹回乐谱，蓝页就轻轻哼起了旧歌——谢谢你替我们找回遗落的节拍。」',
  'lost-thanksgiving-01': '失主回信：「长桌正中央的南瓜浓汤一直温着，今晚大家举杯时，特意替细心的邮差留了一块烤苹果派。」',
});

/** getLostOwnerThankYouLetter：根据查询条件与状态安全解析并返回目标数据。 */
export function getLostOwnerThankYouLetter(caseId = '', solvedGroups = 0) {
  if (!caseId || (Number(solvedGroups) || 0) < 1) return '';
  return LOST_OWNER_THANKYOU_LETTERS[caseId] || '';
}

export const LOST_OWNER_GRATITUDE_RANKS = Object.freeze([
  Object.freeze({
    id: 'gratitude-grand-warden',
    rank: '六匣归心谢礼总收信官',
    motto: '归物勋阶：六桩失物招领共十二份物归原主回执与失主回信尽皆典藏，每一件旧物都带回了温暖谢意。',
  }),
  Object.freeze({
    id: 'gratitude-envoy',
    rank: '四封暖笺重逢见证人',
    motto: '归物勋阶：多封失主感谢回信已寄达脑洞画册，核对剩余物证即可圆满全部失物案卷。',
  }),
  Object.freeze({
    id: 'gratitude-courier',
    rank: '双回执寻物暖邮差',
    motto: '归物勋阶：已在帽中剧场帮失主找回心爱旧物，每次物归原主都能在画册读到亲笔回信。',
  }),
  Object.freeze({
    id: 'gratitude-novice',
    rank: '初启失物木匣见习生',
    motto: '归物勋阶：脑洞画册里的失物招领木匣正待核对，完成借景小戏并比对物证即可收到失主回信。',
  }),
]);

/** getLostOwnerGratitudeRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getLostOwnerGratitudeRank({ solvedCases = 0, variants = 0, completedChapters = 0 } = {}) {
  const cs = Math.max(0, Math.floor(Number(solvedCases) || 0));
  const vr = Math.max(0, Math.floor(Number(variants) || 0));
  const ch = Math.max(0, Math.floor(Number(completedChapters) || 0));
  if (cs >= 6 && vr >= 12) return LOST_OWNER_GRATITUDE_RANKS[0];
  if (cs >= 4 || vr >= 6) return LOST_OWNER_GRATITUDE_RANKS[1];
  if (cs >= 1 || vr >= 2 || ch >= 3) return LOST_OWNER_GRATITUDE_RANKS[2];
  return LOST_OWNER_GRATITUDE_RANKS[3];
}

export const BORROWED_SCENE_AUDIENCE_CHEERS = Object.freeze({
  'story-0': '台下喝彩：「绒绒举起检票灯轻轻摇晃，站台长椅上的夜航旅客齐声为第一列准点发车的小火车鼓掌！」',
  'story-1': '台下喝彩：「归先生摘下园丁草帽微笑致意，玻璃花房的新叶在掌声里抖落一串发光的甜露珠。」',
  'story-2': '台下喝彩：「最后一排的家人用力挥舞红围巾，纸月亮在欢呼声中多亮了整整三分钟。」',
  'story-3': '台下喝彩：「蓝页喷出一道彩虹星雾，漂浮书架上的小书签们排成波浪替你欢呼！」',
  'story-4': '台下喝彩：「海崖灯塔与旧怀表同时鸣响清脆和弦，归港的小帆船纷纷拉响致敬汽笛。」',
  'story-5': '台下喝彩：「黎明邮局铜顶的白鸽盘旋飞舞，整座小镇的窗台都在为你的压轴投递喝彩！」',
  halloween: '台下喝彩：「南瓜先生把礼帽抛向半空，提着糖篮的小蝙蝠们欢快地围成一圈转圈圈！」',
  thanksgiving: '台下喝彩：「栗栗敲响热汤铜勺，长桌两旁的朋友们举起苹果热饮齐声道谢！」',
  christmas: '台下喝彩：「壁炉边的雪铃叮当连响，驯鹿玩偶与姜饼人一起为团圆的礼物盒拍手！」',
  newyear: '台下喝彩：「零点钟声与漫天金纸花一同落下，守岁的人们互道新年快乐、掌声如潮！」',
  spring: '台下喝彩：「迎春小鼓咚咚敲出喜庆节拍，整条街巷的红灯笼都在春风里点头喝彩！」',
  lantern: '台下喝彩：「提着糯米汤圆的小玉兔蹦蹦跳跳，花街灯谜摊前爆发出阵阵温暖欢笑！」',
  valentine: '台下喝彩：「成对羽翼信封在粉色星光里比出心形，连害羞的路灯都泛起了甜暖光晕！」',
  dragonboat: '台下喝彩：「江岸彩旗迎风招展，龙舟鼓手高举鼓槌为顺流夺标的精彩航线呐喊助威！」',
  qixi: '台下喝彩：「银汉两岸的喜鹊扑棱着星光翅膀，替合拢的鹊桥献上最清脆的欢鸣！」',
  midautumn: '台下喝彩：「桂花树下飘来阵阵甜香，围坐赏月的老友们举起团圆月饼向舞台遥遥致意！」',
});

/** getBorrowedSceneAudienceCheer：根据查询条件与状态安全解析并返回目标数据。 */
export function getBorrowedSceneAudienceCheer(sceneId = '', completed = false) {
  if (!sceneId || !completed) return '';
  return BORROWED_SCENE_AUDIENCE_CHEERS[sceneId] || '';
}

export const BORROWED_STAGE_LAUREATE_RANKS = Object.freeze([
  Object.freeze({
    id: 'stage-laureate-director',
    rank: '十六幕满堂彩总导演',
    motto: '戏梦勋阶：主线与十佳节共十六出借景小戏尽皆圆满谢幕，每座帽中舞台都响彻温暖喝彩。',
  }),
  Object.freeze({
    id: 'stage-laureate-playwright',
    rank: '十景连台掌灯编剧',
    motto: '戏梦勋阶：多出借景小戏已收获台下喝彩，切换剩余节庆与章节即可集齐全部十六幕谢幕掌声。',
  }),
  Object.freeze({
    id: 'stage-laureate-conductor',
    rank: '四幕初鸣借景导演',
    motto: '戏梦勋阶：已与拾光默契扳动多条光轨岔路，每搭好一出小戏都能在画册读到台下喝彩。',
  }),
  Object.freeze({
    id: 'stage-laureate-prompter',
    rank: '候场调光见习场记',
    motto: '戏梦勋阶：站在场景发光圆环按 E 借出脑洞，让拾光拨转岔路搭好借景小戏即可收获台下喝彩。',
  }),
]);

/** getBorrowedStageLaureateRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getBorrowedStageLaureateRank({ completedActivities = 0, activityVariants = 0, openedCaps = 0 } = {}) {
  const ca = Math.max(0, Math.floor(Number(completedActivities) || 0));
  const vr = Math.max(0, Math.floor(Number(activityVariants) || 0));
  const oc = Math.max(0, Math.floor(Number(openedCaps) || 0));
  if (ca >= 16) return BORROWED_STAGE_LAUREATE_RANKS[0];
  if (ca >= 8 || vr >= 16) return BORROWED_STAGE_LAUREATE_RANKS[1];
  if (ca >= 2 || vr >= 4 || oc >= 4) return BORROWED_STAGE_LAUREATE_RANKS[2];
  return BORROWED_STAGE_LAUREATE_RANKS[3];
}

export const FESTIVAL_HOST_TEA_INVITATIONS = Object.freeze({
  halloween: '岁友邀约：「南瓜先生在游廊尽头留了一壶肉桂南瓜甜茶，说随时欢迎你不戴面具来串门。」',
  thanksgiving: '岁友邀约：「栗栗把烤得微焦的枫糖栗子装进小布袋，叮嘱你夜班路上冷了就剥两颗暖手。」',
  christmas: '岁友邀约：「雪铃店主在壁炉挂钩上留了印着你名字的热苹果酒马克杯，明年初雪还等你来摇铃。」',
  newyear: '岁友邀约：「守岁司钟把第一张烫金新日历折成小船，祝你新一年每封信都顺风靠岸。」',
  spring: '岁友邀约：「小年在迎春鼓旁备好了红枣桂圆热茶，约你路过街口时再来敲两声吉祥春雷。」',
  lantern: '岁友邀约：「提灯玉兔给你留了一碗刚出锅的黑芝麻小汤圆，花街尾灯永远替晚归邮差留着。」',
  valentine: '岁友邀约：「邮亭信使把多余的玫瑰火漆章送给你做纪念，愿每份善意都不必害羞开口。」',
  dragonboat: '岁友邀约：「龙舟鼓手系了一枚艾草薄荷香囊在码头栏杆上，江风吹过时满岸都是清凉夏意。」',
  qixi: '岁友邀约：「守桥星官把两颗银汉巧果包进星纱帕，说想念老朋友时抬头看看银河就行。」',
  midautumn: '岁友邀约：「桂树茶寮温着刚筛好的金桂乌龙，圆月再远也会陪你走到下一站月台。」',
});

/** getFestivalHostTeaInvitation：根据查询条件与状态安全解析并返回目标数据。 */
export function getFestivalHostTeaInvitation(festivalId = '', completed = false) {
  if (!festivalId || !completed) return '';
  return FESTIVAL_HOST_TEA_INVITATIONS[festivalId] || '';
}

export const JUBILEE_DAWN_VOYAGER_RANKS = Object.freeze([
  Object.freeze({
    id: 'jubilee-dawn-grandmaster',
    rank: '百廿纪元破晓万象宗师',
    motto: '百廿勋阶：六章主线、十节佳信、十六借景与失物回音尽皆圆满，百廿版本的童话星河为你璀璨加冕！',
  }),
  Object.freeze({
    id: 'jubilee-starbridge-envoy',
    rank: '百廿星桥掌灯行者',
    motto: '百廿勋阶：主线与四季佳节灯火交相辉映，距离百廿纪元大满贯仅余数站温柔重访。',
  }),
  Object.freeze({
    id: 'jubilee-night-courier',
    rank: '百廿夜航传信使',
    motto: '百廿勋阶：邮包已收存多封章节与佳节来信，在四季纪念册中可随时查收岁友茶叙邀约。',
  }),
  Object.freeze({
    id: 'jubilee-dawn-seeker',
    rank: '百廿初启寻光生',
    motto: '百廿勋阶：百廿庆典的星光邮路已在脚下铺展，送达任意章节或节日来信即可解锁专属纪念回响。',
  }),
]);

/** getJubileeDawnVoyagerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getJubileeDawnVoyagerRank({ completedChapters = 0, festivalCompleted = 0, solvedLost = 0, completedActivities = 0 } = {}) {
  const ch = Math.max(0, Math.floor(Number(completedChapters) || 0));
  const fs = Math.max(0, Math.floor(Number(festivalCompleted) || 0));
  const ls = Math.max(0, Math.floor(Number(solvedLost) || 0));
  const ac = Math.max(0, Math.floor(Number(completedActivities) || 0));
  if (ch >= 6 && fs >= 10 && ls >= 6 && ac >= 16) return JUBILEE_DAWN_VOYAGER_RANKS[0];
  if (ch >= 5 || fs >= 5 || ac >= 8) return JUBILEE_DAWN_VOYAGER_RANKS[1];
  if (ch >= 2 || fs >= 1 || ls >= 1 || ac >= 2) return JUBILEE_DAWN_VOYAGER_RANKS[2];
  return JUBILEE_DAWN_VOYAGER_RANKS[3];
}

export const WARDROBE_SEAMSTRESS_NOTES = Object.freeze({
  auto: '裁衣手记：「绒绒替衣橱装上了四季感应铜铃，每逢佳节来临就会自动熨平当季新装。」',
  halloween: '裁衣手记：「南瓜帽檐内侧缝着一圈防风绒布，哪怕穿过钟摆海岸的急风也不会歪斜。」',
  thanksgiving: '裁衣手记：「枫糖绒领用双股暖棉线锁边，栗栗特意在左襟留了一枚放坚果的小暗袋。」',
  christmas: '裁衣手记：「圣诞绯红大衣下摆缀着微型黄铜雪铃，在风雪夜赶路时能让拾光一眼认出你的位置。」',
  newyear: '裁衣手记：「袖口金线按钟楼十二刻度排布，抬手投信时恰好折射出新年的第一束光。」',
  spring: '裁衣手记：「迎春披肩采用轻盈云锦裁成，跳跃起落时流苏会像红灯笼穗一样欢快舒展。」',
  lantern: '裁衣手记：「元宵杏纱斗篷浸过桂花香露，走近诗灯时衣角会泛起温润的糯白柔晕。」',
  valentine: '裁衣手记：「信封翻领背面绣着半枚玫瑰邮戳，与拾光围巾上的新月别针正好遥相呼应。」',
  dragonboat: '裁衣手记：「苍青劲装袖口缠有五彩安康丝绦，攀爬高处书架与藤蔓时格外利落合身。」',
  qixi: '裁衣手记：「银汉星纱织入了蓝页赠送的星尘丝，转身时披风尾羽会洒下点点鹊桥微光。」',
  midautumn: '裁衣手记：「月白长衫领口镶有金桂暗纹，在借月剧场的追光下宛如一轮清朗满月。」',
  starlight: '裁衣手记：「晨星披风由六章夜色微光与黎明第一缕金霞合织而成，是守夜邮差的最高礼赞。」',
});

/** getWardrobeSeamstressNote：根据查询条件与状态安全解析并返回目标数据。 */
export function getWardrobeSeamstressNote(outfitId = 'auto') {
  return WARDROBE_SEAMSTRESS_NOTES[outfitId] || WARDROBE_SEAMSTRESS_NOTES.auto;
}

export const STARLIGHT_ATELIER_RANKS = Object.freeze([
  Object.freeze({
    id: 'atelier-grand-couturier',
    rank: '十一袭星裳大裁缝长',
    motto: '裁云勋阶：十节限定礼装与晨星披风尽皆典藏，四季星河的风采都在你的衣橱里熠熠生辉。',
  }),
  Object.freeze({
    id: 'atelier-silk-steward',
    rank: '六节锦衣掌针司衣',
    motto: '裁云勋阶：衣橱已挂满多套佳节华服，前往角色衣橱试穿即可品读每袭新衣的裁衣手记。',
  }),
  Object.freeze({
    id: 'atelier-wardrobe-guest',
    rank: '初试新裁试衣客',
    motto: '裁云勋阶：已解锁首套限定装扮，拖拽 3D 试衣镜可全方位观赏帽饰与披风细节。',
  }),
  Object.freeze({
    id: 'atelier-postman-classic',
    rank: '邮差蓝衣守夜生',
    motto: '裁云勋阶：经典邮差常服已整洁备妥，体验四季来信或累计游玩即可解锁十一套限定新衣。',
  }),
]);

/** getStarlightAtelierRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarlightAtelierRank({ outfitCount = 0, hasStarlight = false, completedChapters = 0 } = {}) {
  const oc = Math.max(0, Math.floor(Number(outfitCount) || 0));
  const ch = Math.max(0, Math.floor(Number(completedChapters) || 0));
  if (oc >= 10 && hasStarlight) return STARLIGHT_ATELIER_RANKS[0];
  if (oc >= 6 || (oc >= 4 && hasStarlight)) return STARLIGHT_ATELIER_RANKS[1];
  if (oc >= 1 || hasStarlight || ch >= 2) return STARLIGHT_ATELIER_RANKS[2];
  return STARLIGHT_ATELIER_RANKS[3];
}

export const LETTER_COMPLETION_SEALS = Object.freeze([
  '火漆封缄：苔灯站台金星蜡印 · 愿每一次晚点的出发都被温柔守候。',
  '火漆封缄：温室晨露新芽蜡印 · 愿所有耐心等待的种子都迎来花期。',
  '火漆封缄：月光剧场折镜蜡印 · 愿不必逞强的夜晚也能收获满堂星光。',
  '火漆封缄：深海书库蓝鲸蜡印 · 愿被岁月珍藏的字句永远为你留着灯。',
  '火漆封缄：潮汐海岸怀表蜡印 · 愿松开执念的指针带你驶向开阔海面。',
  '火漆封缄：黎明邮局白鸽蜡印 · 愿写给明天的信在第一缕晨光里稳稳抵达。',
]);

/** getLetterCompletionSeal：根据查询条件与状态安全解析并返回目标数据。 */
export function getLetterCompletionSeal(chapterIndex) {
  const idx = Math.floor(Number(chapterIndex));
  if (!Number.isFinite(idx) || idx < 0 || idx >= LETTER_COMPLETION_SEALS.length) return '';
  return LETTER_COMPLETION_SEALS[idx];
}

export const TRAVELER_POSTMAN_RANKS = Object.freeze([
  Object.freeze({
    id: 'dawn_chief',
    rank: '破晓首席邮差',
    motto: '邮差勋阶：六站灯火与字里行间皆已走遍，你本身就成了照亮长夜的那封回信。',
  }),
  Object.freeze({
    id: 'starbridge_courier',
    rank: '星桥守夜信使',
    motto: '邮差勋阶：半程风露都已化作肩头微光，越接近黎明脚步越是笃定。',
  }),
  Object.freeze({
    id: 'lantern_seeker',
    rank: '点灯寻信旅人',
    motto: '邮差勋阶：第一串站台谜灯已经在身后亮起，散落的残页正朝你轻轻招手。',
  }),
  Object.freeze({
    id: 'night_apprentice',
    rank: '见习夜航邮差',
    motto: '邮差勋阶：邮包刚刚系紧，阿拾、拾光与橘球的第一段夜路正要启程。',
  }),
]);

/** getTravelerPostmanRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getTravelerPostmanRank(save) {
  const stats = getJourneyStats(save);
  if (stats.completed >= 6 && stats.memories >= 15) return TRAVELER_POSTMAN_RANKS[0];
  if (stats.completed >= 3 || stats.memories >= 9) return TRAVELER_POSTMAN_RANKS[1];
  if (stats.completed >= 1 || stats.memories >= 2 || stats.riddles >= 1) return TRAVELER_POSTMAN_RANKS[2];
  return TRAVELER_POSTMAN_RANKS[3];
}

export const KEEPSAKE_RESONANCE_COUPLETS = Object.freeze([
  '信物共鸣：车票与站台旧信重逢，晚点的汽笛也化作了温柔的催促。',
  '信物共鸣：玻璃芽瓶映亮三页手信，慢一点的种子终于在掌心抽枝。',
  '信物共鸣：折镜碎片与后台来信相映，卸下孤单的演员听见了满堂回声。',
  '信物共鸣：深蓝羽毛书签夹稳长信，潮声替归来的人守住了那一页微光。',
  '信物共鸣：停摆怀表贴近海风信笺，松开执念的刻度终于重新轻轻跳动。',
  '信物共鸣：黎明邮戳与终章信封合一，写给明天的每个字都稳稳落进晨光。',
]);

/** getKeepsakeResonanceCouplet：根据查询条件与状态安全解析并返回目标数据。 */
export function getKeepsakeResonanceCouplet(chapterIndex, save) {
  const idx = Math.floor(Number(chapterIndex));
  if (!Number.isFinite(idx) || idx < 0 || idx >= KEEPSAKE_RESONANCE_COUPLETS.length) return '';
  const ch = save?.chapters?.[idx];
  if (!ch?.completed) return '';
  if ((Number(ch.bestMemories) || 0) >= 3 || (Number(ch.bestStars) || 0) >= 3) {
    return KEEPSAKE_RESONANCE_COUPLETS[idx];
  }
  return '';
}

export const ENDING_SEAL_BENEDICTIONS = Object.freeze({
  dawn: '终章火漆：破晓金日蜡印 · 愿每一封寄往明天的信都迎着晨风启程',
  tender: '终章火漆：晚霞丁香蜡印 · 愿慢慢推开的心窗永远被温柔耐心守候',
  lanterns: '终章火漆：长桌青灯蜡印 · 愿长夜归来的旅人总有一盏热茶相伴',
});

/** getEndingSealBenediction：根据查询条件与状态安全解析并返回目标数据。 */
export function getEndingSealBenediction(endingId, discoveredCount = 0) {
  if (!endingId || !ENDING_SEAL_BENEDICTIONS[endingId]) return '';
  const base = ENDING_SEAL_BENEDICTIONS[endingId];
  return Number(discoveredCount) >= 3 ? `${base} · 三色破晓全收集纪念` : base;
}

export const FLAWLESS_CHAPTER_CITATIONS = Object.freeze([
  '稳行签章：零跌落穿过苔灯夜雨 · 站台铁轨记住了你稳稳落地的回响。',
  '稳行签章：零跌落越过倒流露珠 · 温室嫩芽为你轻轻托住了每一阵微风。',
  '稳行签章：零跌落谢幕折镜舞台 · 聚光灯下没有一步犹豫与失足。',
  '稳行签章：零跌落巡游鲸落书海 · 蓝页背脊上的长信一页也未曾打湿。',
  '稳行签章：零跌落踏浪潮汐钟摆 · 海雾与齿轮都为你让开了安稳航道。',
  '稳行签章：零跌落抵达黎明邮局 · 整袋夜航来信完好无损地迎来了晨光。',
]);

/** getFlawlessChapterCitation：根据查询条件与状态安全解析并返回目标数据。 */
export function getFlawlessChapterCitation(chapterIndex, save) {
  const idx = Math.floor(Number(chapterIndex));
  if (!Number.isFinite(idx) || idx < 0 || idx >= FLAWLESS_CHAPTER_CITATIONS.length) return '';
  const ch = save?.chapters?.[idx];
  if (!ch?.completed || ch.bestDeaths !== 0) return '';
  return FLAWLESS_CHAPTER_CITATIONS[idx];
}

export const DETECTIVE_POSTMAN_RANKS = Object.freeze([
  Object.freeze({
    id: 'master_sleuth',
    rank: '帽盒寻物大侦探',
    motto: '失物案卷：六桩遗落心事皆已物归原主，每一件旧物都重新找回了主人的掌温。',
  }),
  Object.freeze({
    id: 'field_inspector',
    rank: '夜航协查邮差',
    motto: '失物案卷：半数失物已在灯下核对无误，细碎线索正拼出温柔的真相。',
  }),
  Object.freeze({
    id: 'keen_finder',
    rank: '细心拾物旅人',
    motto: '失物案卷：第一份失物回执已稳稳签收，帽盒角落的蛛丝马迹逃不过你的眼睛。',
  }),
  Object.freeze({
    id: 'rookie_clerk',
    rank: '见习招领登记员',
    motto: '失物案卷：招领台账刚刚翻开，沿途散落的小物件正等着你替它们寻找归途。',
  }),
]);

/** getDetectivePostmanRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getDetectivePostmanRank(lostStats = {}) {
  const solved = Math.floor(Number(lostStats?.solved) || 0);
  if (solved >= 6) return DETECTIVE_POSTMAN_RANKS[0];
  if (solved >= 3) return DETECTIVE_POSTMAN_RANKS[1];
  if (solved >= 1) return DETECTIVE_POSTMAN_RANKS[2];
  return DETECTIVE_POSTMAN_RANKS[3];
}

export const CAP_TROUPE_RANKS = Object.freeze([
  Object.freeze({ minCompleted: 16, rank: '帽盒首席剧团长', motto: '剧团勋阶：十六幕帽中剧与借景小戏皆已谢幕，每盏八音舞台灯都为你亮到天明。' }),
  Object.freeze({ minCompleted: 8, rank: '借景巡演编导', motto: '剧团勋阶：过半帽盒幕布已被你的巧思掀开，风声与月光都在替下一幕排练。' }),
  Object.freeze({ minCompleted: 1, rank: '脑洞掌灯场记', motto: '剧团勋阶：第一只帽盒八音剧场已上紧发条，旅途的借景故事正徐徐开场。' }),
  Object.freeze({ minCompleted: 0, rank: '初登台小剧务', motto: '剧团勋阶：帽盒剧场幕布低垂待启，去掀开脑洞与借景小戏，点亮第一盏追光吧。' }),
]);

/** getCapTroupeRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getCapTroupeRank(activityStats = {}) {
  const completed = Math.floor(Number(activityStats?.completed) || 0);
  if (completed >= 16) return CAP_TROUPE_RANKS[0];
  if (completed >= 8) return CAP_TROUPE_RANKS[1];
  if (completed >= 1) return CAP_TROUPE_RANKS[2];
  return CAP_TROUPE_RANKS[3];
}

export const STAMP_CURATOR_RANKS = Object.freeze([
  Object.freeze({ id: 'chief', rank: '黎明首席集邮官', motto: '集邮勋阶：全部远航纪念邮戳皆已钤入信匣，每枚金印都在替夜路作证。' }),
  Object.freeze({ id: 'keeper', rank: '星轨金戳司印', motto: '集邮勋阶：过半旅途邮戳已在册页生辉，油墨里满是风声与灯火的温度。' }),
  Object.freeze({ id: 'collector', rank: '夜航拾戳旅人', motto: '集邮勋阶：第一枚旅途邮戳已稳稳落下，寄往明天的信封有了正式落款。' }),
  Object.freeze({ id: 'novice', rank: '初启信匣见习生', motto: '集邮勋阶：邮戳册页尚留空白，去章节与节庆旅途中收集第一枚纪念邮戳吧。' }),
]);

/** getStampCuratorRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStampCuratorRank(earnedCount = 0, totalCount = STAMPS.length) {
  const earned = Math.max(0, Math.floor(Number(earnedCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || STAMPS.length || 1));
  if (earned >= total) return STAMP_CURATOR_RANKS[0];
  if (earned >= Math.ceil(total * 0.5)) return STAMP_CURATOR_RANKS[1];
  if (earned >= 1) return STAMP_CURATOR_RANKS[2];
  return STAMP_CURATOR_RANKS[3];
}

export const RIDDLE_POET_RANKS = Object.freeze([
  Object.freeze({ id: 'laureate', rank: '十二夜首席司灯诗人', motto: '诗灯勋阶：十二盏回声谜灯全数共鸣点亮，夜行的诗行已化作通往黎明的路标。' }),
  Object.freeze({ id: 'bard', rank: '月华解语吟游者', motto: '诗灯勋阶：过半夜灯谜语已在拾光倾听下苏醒，字句间的暖意正沿铁轨蔓延。' }),
  Object.freeze({ id: 'lanterner', rank: '微光拾句掌灯人', motto: '诗灯勋阶：第一盏回声诗灯已被轻轻点亮，夜风把灯芯里的故事吹进了信封。' }),
  Object.freeze({ id: 'listener', rank: '初叩谜灯聆听者', motto: '诗灯勋阶：旅途中的诗灯正静候拾光共鸣，去倾听第一则藏在灯影里的谜语吧。' }),
]);

/** getRiddlePoetRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getRiddlePoetRank(riddleCount = 0, totalCount = 12) {
  const solved = Math.max(0, Math.floor(Number(riddleCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || 12));
  if (solved >= total) return RIDDLE_POET_RANKS[0];
  if (solved >= Math.ceil(total * 0.5)) return RIDDLE_POET_RANKS[1];
  if (solved >= 1) return RIDDLE_POET_RANKS[2];
  return RIDDLE_POET_RANKS[3];
}

export const COMPANION_FELLOWSHIP_RANKS = Object.freeze([
  Object.freeze({ id: 'constellation', rank: '群星共鸣知己团', motto: '同行羁绊：沿途每位守夜伙伴皆已与你并肩倾谈，漫长铁轨处处都有温暖归处。' }),
  Object.freeze({ id: 'lanternmates', rank: '秉烛同路夜航友', motto: '同行羁绊：过半夜航朋友已把心事托付进邮包，前路的灯影愈发熙攘。' }),
  Object.freeze({ id: 'acquaintance', rank: '初逢问路点灯伴', motto: '同行羁绊：第一位夜路同行者已向你招手致意，旅途不再只是孤身赶路。' }),
  Object.freeze({ id: 'lone', rank: '独行候车守夜人', motto: '同行羁绊：月台远方的灯影正静候相逢，去各幕章节结识守夜旅伴吧。' }),
]);

/** getCompanionFellowshipRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getCompanionFellowshipRank(unlockedCount = 0, totalCount = COMPANION_BONDS.length) {
  const unlocked = Math.max(0, Math.floor(Number(unlockedCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || COMPANION_BONDS.length || 1));
  if (unlocked >= total) return COMPANION_FELLOWSHIP_RANKS[0];
  if (unlocked >= Math.ceil(total * 0.5)) return COMPANION_FELLOWSHIP_RANKS[1];
  if (unlocked >= 1) return COMPANION_FELLOWSHIP_RANKS[2];
  return COMPANION_FELLOWSHIP_RANKS[3];
}

export const MEMORY_ARCHIVIST_RANKS = Object.freeze([
  Object.freeze({ id: 'complete', rank: '十八笺圆满拾忆司书', motto: '残页典藏：六幕十八页失落信笺皆已拼合如初，寄往明天的长信字字滚烫。' }),
  Object.freeze({ id: 'mender', rank: '星夜缀信修书人', motto: '残页典藏：过半散落风中的记忆残页已归入信匣，故事的脉络愈发清晰。' }),
  Object.freeze({ id: 'finder', rank: '初拾残页守信徒', motto: '残页典藏：第一片夜风里的信纸已被妥善收好，失落的往事开始显影。' }),
  Object.freeze({ id: 'seeker', rank: '待拆旧缄寻信人', motto: '残页典藏：记忆信箱静候第一页残笺归来，去各幕夜色里寻回散落的信纸吧。' }),
]);

/** getMemoryArchivistRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getMemoryArchivistRank(memoryCount = 0, totalCount = 18) {
  const found = Math.max(0, Math.floor(Number(memoryCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || 18));
  if (found >= total) return MEMORY_ARCHIVIST_RANKS[0];
  if (found >= Math.ceil(total * 0.5)) return MEMORY_ARCHIVIST_RANKS[1];
  if (found >= 1) return MEMORY_ARCHIVIST_RANKS[2];
  return MEMORY_ARCHIVIST_RANKS[3];
}

export const ENDING_SKY_CURATOR_RANKS = Object.freeze([
  Object.freeze({ id: 'triad', rank: '三色拂晓圆满观星官', motto: '结局星图：晨光、留夜与星桥三色终章皆已收存，每一封回信都抵达了温柔彼岸。' }),
  Object.freeze({ id: 'duet', rank: '双辉映夜守望人', motto: '结局星图：已见证两种不同天色的黎明回音，第三抹拂晓正静候你的重访。' }),
  Object.freeze({ id: 'dawn', rank: '初见晨光收信人', motto: '结局星图：第一抹终章天色已收入观星图谱，换一种回信将唤醒新的拂晓。' }),
  Object.freeze({ id: 'vigil', rank: '候晓待启夜航生', motto: '结局星图：三幅终章星图尚待点亮，走完六幕长夜并写下回信即可见证破晓。' }),
]);

/** getEndingSkyCuratorRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getEndingSkyCuratorRank(discoveredCount = 0) {
  const count = Math.max(0, Math.floor(Number(discoveredCount) || 0));
  if (count >= 3) return ENDING_SKY_CURATOR_RANKS[0];
  if (count >= 2) return ENDING_SKY_CURATOR_RANKS[1];
  if (count >= 1) return ENDING_SKY_CURATOR_RANKS[2];
  return ENDING_SKY_CURATOR_RANKS[3];
}

export const EPISTOLARY_HEART_RANKS = Object.freeze([
  Object.freeze({ id: 'confidant', rank: '圆满回音总执笔', motto: '回信勋阶：旅途来信皆已亲笔回复并收齐三色回音，每一种心意都得到了温柔安放。' }),
  Object.freeze({ id: 'correspondent', rank: '双笺传意守信人', motto: '回信勋阶：两封夜航关键来信皆已郑重落款，换一种回信还能唤醒新的拂晓天色。' }),
  Object.freeze({ id: 'writer', rank: '初落笔锋寄语者', motto: '回信勋阶：第一封旅途回信已投入黎明信筒，墨迹替黑夜留住了暖意。' }),
  Object.freeze({ id: 'listener', rank: '执笔待复聆心生', motto: '回信勋阶：故事里的来信静候回音，在章节旅途中即可提笔写下你的心意。' }),
]);

/** getEpistolaryHeartRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getEpistolaryHeartRank(choices = {}, discoveredEndingsCount = 0) {
  const keys = Object.keys(STORY_CHOICES);
  const answered = keys.filter(key => {
    const picked = choices?.[key];
    return Boolean(picked && STORY_CHOICES[key].options.some(opt => opt.id === picked));
  }).length;
  const endings = Math.max(0, Math.floor(Number(discoveredEndingsCount) || 0));
  if (answered >= keys.length && endings >= 3) return EPISTOLARY_HEART_RANKS[0];
  if (answered >= keys.length) return EPISTOLARY_HEART_RANKS[1];
  if (answered >= 1) return EPISTOLARY_HEART_RANKS[2];
  return EPISTOLARY_HEART_RANKS[3];
}

export const KEEPSAKE_CURATOR_RANKS = Object.freeze([
  Object.freeze({ id: 'grand', rank: '六幕信物圆满司藏官', motto: '信物司藏：六幕旅途信物皆已收入邮包，每一件旧物都在替长夜见证重逢。' }),
  Object.freeze({ id: 'keeper', rank: '星夜怀珍守匣人', motto: '信物司藏：过半章节信物已在邮包里温热作响，旅途的纪念愈发丰盈。' }),
  Object.freeze({ id: 'collector', rank: '初收旧物拾珍客', motto: '信物司藏：第一件旅途信物已妥善收进邮包，沿途的故事有了可触摸的形状。' }),
  Object.freeze({ id: 'novice', rank: '空囊待珍启程生', motto: '信物司藏：邮包信物格静候填满，每走完一幕长夜都会留下一件专属纪念。' }),
]);

/** getKeepsakeCuratorRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getKeepsakeCuratorRank(keepsakeCount = 0, totalCount = STORY_ITEMS.length) {
  const owned = Math.max(0, Math.floor(Number(keepsakeCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || STORY_ITEMS.length || 6));
  if (owned >= total) return KEEPSAKE_CURATOR_RANKS[0];
  if (owned >= Math.ceil(total * 0.5)) return KEEPSAKE_CURATOR_RANKS[1];
  if (owned >= 1) return KEEPSAKE_CURATOR_RANKS[2];
  return KEEPSAKE_CURATOR_RANKS[3];
}

export const STARLIGHT_COLLECTOR_RANKS = Object.freeze([
  Object.freeze({ id: 'celestial', rank: '十八星辉圆满司辰官', motto: '拾星勋阶：六幕长夜十八颗旅途星辰皆已收入行囊，整条铁轨都在为你闪耀。' }),
  Object.freeze({ id: 'astral', rank: '银河缀光巡星使', motto: '拾星勋阶：过半夜空星子已在邮包里叮当作响，前路的雾色正被星辉照亮。' }),
  Object.freeze({ id: 'glimmer', rank: '初拾微星守夜客', motto: '拾星勋阶：第一颗夜航星辰已落入掌心，高处的屋檐还藏着更多微光。' }),
  Object.freeze({ id: 'stargazer', rank: '仰望夜穹候星生', motto: '拾星勋阶：十八颗章节星辰静候采撷，在跳跃与共鸣间收集沿途星光吧。' }),
]);

/** getStarlightCollectorRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getStarlightCollectorRank(starCount = 0, totalCount = 18) {
  const stars = Math.max(0, Math.floor(Number(starCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || 18));
  if (stars >= total) return STARLIGHT_COLLECTOR_RANKS[0];
  if (stars >= Math.ceil(total * 0.5)) return STARLIGHT_COLLECTOR_RANKS[1];
  if (stars >= 1) return STARLIGHT_COLLECTOR_RANKS[2];
  return STARLIGHT_COLLECTOR_RANKS[3];
}

export const CAP_CURATOR_RANKS = Object.freeze([
  Object.freeze({ id: 'maestro', rank: '十六幕万象司匣官', motto: '脑洞司匣：主线与十节庆共十六座帽剧场八音盒皆已开启，整本剧目册都在掌心流转。' }),
  Object.freeze({ id: 'keeper', rank: '星夜旋发守匣师', motto: '脑洞司匣：过半帽剧场微缩舞台已拧动发条，更多节庆与章节奇想正待揭幕。' }),
  Object.freeze({ id: 'opener', rank: '初启脑洞拾奇客', motto: '脑洞司匣：第一座帽剧场八音盒已清脆奏响，随时可翻阅已收集的微缩舞台。' }),
  Object.freeze({ id: 'dreamer', rank: '待旋发条候剧生', motto: '脑洞司匣：十六座微缩帽剧场静候开启，在旅途中按下脑洞键即可唤醒掌心舞台。' }),
]);

/** getCapCuratorRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getCapCuratorRank(openedCount = 0, totalCount = 16) {
  const opened = Math.max(0, Math.floor(Number(openedCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || 16));
  if (opened >= total) return CAP_CURATOR_RANKS[0];
  if (opened >= Math.ceil(total * 0.5)) return CAP_CURATOR_RANKS[1];
  if (opened >= 1) return CAP_CURATOR_RANKS[2];
  return CAP_CURATOR_RANKS[3];
}

export const CENTENNIAL_DAWN_SOVEREIGN_RANKS = Object.freeze([
  Object.freeze({ id: 'grandmaster', rank: '百版破晓万象大宗师', motto: '百版圣冕：六幕长夜、十八残笺、十二诗灯、十八星辰与三色终章尽数圆满，整座童话夜空都为你铭刻破晓！' }),
  Object.freeze({ id: 'luminary', rank: '百版星桥秉烛宗师', motto: '百版圣冕：旅途过半心愿与灯火皆已汇聚成河，距离大圆满破晓仅余咫尺星程。' }),
  Object.freeze({ id: 'wayfarer', rank: '百版夜航传信行者', motto: '百版圣冕：邮包里的信笺、谜灯与星光正稳步丰盈，每一站重访都在点亮新回音。' }),
  Object.freeze({ id: 'pilgrim', rank: '百版启程守夜旅人', motto: '百版圣冕：给明天的长信刚刚翻开扉页，沿着铁轨与月光去收集整片夜空的温柔吧。' }),
]);

/** getCentennialDawnSovereignRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getCentennialDawnSovereignRank(save = {}) {
  const chapters = Array.isArray(save?.chapters) ? save.chapters : [];
  const completed = chapters.filter(ch => ch?.completed).length;
  const memories = chapters.reduce((sum, ch) => sum + Math.max(Number(ch?.memories) || 0, Array.isArray(ch?.memoryIds) ? ch.memoryIds.length : 0), 0);
  const riddles = chapters.reduce((sum, ch) => sum + (Number(ch?.riddles) || 0), 0);
  const stars = chapters.reduce((sum, ch) => sum + (Number(ch?.stars) || 0), 0);
  const endings = Array.isArray(save?.discoveredEndings) ? save.discoveredEndings.length : 0;
  const points = completed + memories + riddles + stars + endings;
  if (completed >= 6 && memories >= 18 && riddles >= 12 && stars >= 18 && endings >= 3) return CENTENNIAL_DAWN_SOVEREIGN_RANKS[0];
  if (points >= 30) return CENTENNIAL_DAWN_SOVEREIGN_RANKS[1];
  if (points >= 8) return CENTENNIAL_DAWN_SOVEREIGN_RANKS[2];
  return CENTENNIAL_DAWN_SOVEREIGN_RANKS[3];
}

export const SEASONAL_PILGRIM_RANKS = Object.freeze([
  Object.freeze({ id: 'yearround', rank: '十节守岁圆满巡礼官', motto: '岁时巡礼：十场四季节庆支线皆已圆满赴约，整年的灯火与礼物都装进了邮包。' }),
  Object.freeze({ id: 'celebrant', rank: '四时秉烛贺岁使', motto: '岁时巡礼：过半节庆灯会已留下温暖足迹，下一场佳节来信正在路上。' }),
  Object.freeze({ id: 'guest', rank: '初赴佳节送信客', motto: '岁时巡礼：已完成首场节庆支线委托，四季长亭随时欢迎重访。' }),
  Object.freeze({ id: 'watcher', rank: '候节待信守岁生', motto: '岁时巡礼：十场原创节庆支线常年开放，随时可从四季来信进入佳节夜色。' }),
]);

/** getSeasonalPilgrimRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getSeasonalPilgrimRank(completedCount = 0, totalCount = 10) {
  const done = Math.max(0, Math.floor(Number(completedCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || 10));
  if (done >= total) return SEASONAL_PILGRIM_RANKS[0];
  if (done >= Math.ceil(total * 0.5)) return SEASONAL_PILGRIM_RANKS[1];
  if (done >= 1) return SEASONAL_PILGRIM_RANKS[2];
  return SEASONAL_PILGRIM_RANKS[3];
}

export const WARDROBE_TAILOR_RANKS = Object.freeze([
  Object.freeze({ id: 'couturier', rank: '十节锦衣圆满司衣官', motto: '华服司衣：十套四季节庆礼装皆已收入衣橱，每一袭新衣都缝进了佳节的暖意。' }),
  Object.freeze({ id: 'weaver', rank: '星夜裁云掌衣师', motto: '华服司衣：衣橱已集齐过半节庆礼装，随时可在四季来信衣帽间试穿换装。' }),
  Object.freeze({ id: 'dresser', rank: '初试新裳守岁客', motto: '华服司衣：首套节庆礼装已熨帖挂好，完成更多节庆支线即可解锁专属新衣。' }),
  Object.freeze({ id: 'classic', rank: '常服待裁启程生', motto: '华服司衣：阿拾正身着经典深蓝邮差常服，赴约各场节庆即可获赠十套限定礼装。' }),
]);

/** getWardrobeTailorRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getWardrobeTailorRank(outfitCount = 0, totalCount = 10) {
  const count = Math.max(0, Math.floor(Number(outfitCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || 10));
  if (count >= total) return WARDROBE_TAILOR_RANKS[0];
  if (count >= Math.ceil(total * 0.5)) return WARDROBE_TAILOR_RANKS[1];
  if (count >= 1) return WARDROBE_TAILOR_RANKS[2];
  return WARDROBE_TAILOR_RANKS[3];
}

export const FESTIVAL_RELIC_RANKS = Object.freeze([
  Object.freeze({
    id: 'relic-sovereign',
    rank: '十节奇珍圆满司礼官',
    motto: '岁礼司珍：十节礼匣信物已尽数珍藏于行囊，从元宵花灯到除夕守岁钟，每一份温热心意都替旅途照亮归途。',
  }),
  Object.freeze({
    id: 'relic-keeper',
    rank: '四时怀宝守礼使',
    motto: '岁礼司珍：过半佳节礼匣已在手记中生辉，纸鸢、月饼与南瓜糖灯正化作夜行列车上的温柔护身符。',
  }),
  Object.freeze({
    id: 'relic-collector',
    rank: '初收佳礼拾珍客',
    motto: '岁礼司珍：第一枚节日礼匣信物已轻轻收入口袋，顺着四时灯火继续拜访，还有更多岁时奇珍等待开启。',
  }),
  Object.freeze({
    id: 'relic-seeker',
    rank: '虚匣待礼候节生',
    motto: '岁礼司珍：行囊里的岁时礼匣尚待开启，步入十节番外与守礼人相逢，即可把四时温度一一收藏。',
  }),
]);

/** getFestivalRelicRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getFestivalRelicRank(itemCount = 0, totalCount = 10) {
  const count = Math.max(0, Math.floor(Number(itemCount) || 0));
  const total = Math.max(1, Math.floor(Number(totalCount) || 10));
  if (count >= total) return FESTIVAL_RELIC_RANKS[0];
  if (count >= Math.ceil(total * 0.5)) return FESTIVAL_RELIC_RANKS[1];
  if (count >= 1) return FESTIVAL_RELIC_RANKS[2];
  return FESTIVAL_RELIC_RANKS[3];
}

export const FLAWLESS_STRIDE_RANKS = Object.freeze([
  Object.freeze({
    id: 'flawless-grandmaster',
    rank: '六夜无瑕踏月宗师',
    motto: '稳行勋阶：六个夜晚皆以零跌落完美抵达终点，苔雨铁轨、折镜舞台与潮汐钟摆都铭记着你从容稳健的步履。',
  }),
  Object.freeze({
    id: 'flawless-courier',
    rank: '稳履穿云守信官',
    motto: '稳行勋阶：过半章节已达成零跌落稳行签章，邮包里的长信在夜风跳跃间分毫无损。',
  }),
  Object.freeze({
    id: 'flawless-walker',
    rank: '初试稳行夜航客',
    motto: '稳行勋阶：已拿下一枚零跌落稳行签章，继续磨砺与拾光的默契借力，可挑战全章无瑕送达。',
  }),
  Object.freeze({
    id: 'flawless-novice',
    rank: '缓步寻灯启程生',
    motto: '稳行勋阶：在任意主线章节全程零跌落抵达黎明大门，即可点亮专属稳行签章与踏月勋阶。',
  }),
]);

/** getFlawlessStrideRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getFlawlessStrideRank(save = {}) {
  const chapters = Array.isArray(save?.chapters) ? save.chapters : [];
  const flawlessCount = chapters.filter(ch => ch && ch.completed && ch.bestDeaths === 0).length;
  if (flawlessCount >= 6) return FLAWLESS_STRIDE_RANKS[0];
  if (flawlessCount >= 3) return FLAWLESS_STRIDE_RANKS[1];
  if (flawlessCount >= 1) return FLAWLESS_STRIDE_RANKS[2];
  return FLAWLESS_STRIDE_RANKS[3];
}

export const CHAPTER_CROWN_SCHOLAR_RANKS = Object.freeze([
  Object.freeze({
    id: 'crown-grandmaster',
    rank: '六章全满贯博雅宗师',
    motto: '满贯勋阶：六个夜晚的十八片残页、十二盏诗灯与十八颗夜星尽数圆满，整部夜航诗卷已无一页遗珠。',
  }),
  Object.freeze({
    id: 'crown-curator',
    rank: '四海揽星掌灯官',
    motto: '满贯勋阶：过半主线章节已达成残页、诗灯与夜星三项全满贯，邮差手记里的星光正连成银河。',
  }),
  Object.freeze({
    id: 'crown-seeker',
    rank: '初摘满冠拾光客',
    motto: '满贯勋阶：已在单个章节集齐全部三片残页、两盏诗灯与三颗星星，重访其余夜色即可收获更多全满贯皇冠。',
  }),
  Object.freeze({
    id: 'crown-novice',
    rank: '待揽全星寻章生',
    motto: '满贯勋阶：在同一章节内找齐三片记忆残页、点亮两盏诗灯并摘下三颗夜星，即可加冕单章全满贯荣衔。',
  }),
]);

/** getChapterCrownScholarRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getChapterCrownScholarRank(save = {}) {
  const chapters = Array.isArray(save?.chapters) ? save.chapters : [];
  const fullCount = chapters.filter(ch => {
    if (!ch || !ch.completed) return false;
    const mem = Array.isArray(ch.memories) ? ch.memories.length : Number(ch.memories) || 0;
    const rid = Array.isArray(ch.riddles) ? ch.riddles.length : Number(ch.riddles) || 0;
    const st = Array.isArray(ch.stars) ? ch.stars.length : Number(ch.stars) || 0;
    return mem >= 3 && rid >= 2 && st >= 3;
  }).length;
  if (fullCount >= 6) return CHAPTER_CROWN_SCHOLAR_RANKS[0];
  if (fullCount >= 3) return CHAPTER_CROWN_SCHOLAR_RANKS[1];
  if (fullCount >= 1) return CHAPTER_CROWN_SCHOLAR_RANKS[2];
  return CHAPTER_CROWN_SCHOLAR_RANKS[3];
}

export const FESTIVAL_GRANDMASTER_RANKS = Object.freeze([
  Object.freeze({
    id: 'festival-grandmaster',
    rank: '三十岁华十节大宗师',
    motto: '岁华总揽：十节番外游历、十套节庆华服与十件岁时奇珍已达成三十项全满贯，人间四时灯火皆在你的帽盒剧场里团圆。',
  }),
  Object.freeze({
    id: 'festival-chamberlain',
    rank: '四时良宵掌灯使',
    motto: '岁华总揽：已点亮过半岁时节庆游历、华服与礼匣里程碑，春社花灯与中秋桂影正交织成温暖长卷。',
  }),
  Object.freeze({
    id: 'festival-guest',
    rank: '初赴佳节游园客',
    motto: '岁华总揽：已收获多枚岁时节庆游历与信物纪念，换上新裁节日礼帽继续漫步，可解锁更多佳节奇遇。',
  }),
  Object.freeze({
    id: 'festival-seeker',
    rank: '待赴岁时寻灯生',
    motto: '岁华总揽：十场岁时灯会正静候光临，通关各节番外即可一并收齐限定华服与岁时礼匣。',
  }),
]);

/** getFestivalGrandmasterRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getFestivalGrandmasterRank(festStats = {}, totalFestivals = 10) {
  const unit = Math.max(1, Math.floor(Number(totalFestivals) || 10));
  const maxScore = unit * 3;
  const score = Math.max(0, Math.floor(Number(festStats?.completed) || 0))
    + Math.max(0, Math.floor(Number(festStats?.outfitCount) || 0))
    + Math.max(0, Math.floor(Number(festStats?.itemCount) || 0));
  if (score >= maxScore) return FESTIVAL_GRANDMASTER_RANKS[0];
  if (score >= Math.ceil(maxScore * 0.5)) return FESTIVAL_GRANDMASTER_RANKS[1];
  if (score >= 3) return FESTIVAL_GRANDMASTER_RANKS[2];
  return FESTIVAL_GRANDMASTER_RANKS[3];
}

export const SOUL_CONFIDANT_RANKS = Object.freeze([
  Object.freeze({
    id: 'confidant-grandmaster',
    rank: '长夜同行知音大宗师',
    motto: '知交勋阶：四位同行挚友尽数倾心相托，两封关键回信落笔生温、六桩遗落旧物皆归原主，漫长夜旅处处皆故人。',
  }),
  Object.freeze({
    id: 'confidant-guardian',
    rank: '灯下执手守望官',
    motto: '知交勋阶：已与多位夜航挚友缔结深厚羁绊并寄出真心回音，沿途灯火因彼此守望而格外明亮。',
  }),
  Object.freeze({
    id: 'confidant-companion',
    rank: '夜台相逢结伴客',
    motto: '知交勋阶：已在旅途中结识同行伙伴或替失物寻得线索，继续倾听朋友心声即可深化知交契约。',
  }),
  Object.freeze({
    id: 'confidant-wanderer',
    rank: '待逢知己独行生',
    motto: '知交勋阶：夜行列车正驶向下一座灯火站台，沿途与橘球、蛾先生、蓝页和晷先生相逢即可结下温暖知交。',
  }),
]);

/** getSoulConfidantRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getSoulConfidantRank({ unlockedBonds = 0, repliedChoices = 0, solvedLost = 0 } = {}) {
  const bonds = Math.max(0, Math.floor(Number(unlockedBonds) || 0));
  const replies = Math.max(0, Math.floor(Number(repliedChoices) || 0));
  const lost = Math.max(0, Math.floor(Number(solvedLost) || 0));
  if (bonds >= 4 && replies >= 2 && lost >= 6) return SOUL_CONFIDANT_RANKS[0];
  if (bonds >= 3 && (replies >= 1 || lost >= 3)) return SOUL_CONFIDANT_RANKS[1];
  if (bonds >= 1 || replies >= 1 || lost >= 1) return SOUL_CONFIDANT_RANKS[2];
  return SOUL_CONFIDANT_RANKS[3];
}

export const WONDER_GARDENER_RANKS = Object.freeze([
  Object.freeze({
    id: 'gardener-grandmaster',
    rank: '破晓育花借景大宗师',
    motto: '造物勋阶：首班夜台车票已稳稳归位，温室黎明之花灿烂盛放，十六幕帽盒剧场亦随你的脑洞自由流转。',
  }),
  Object.freeze({
    id: 'gardener-keeper',
    rank: '温室守灯造梦官',
    motto: '造物勋阶：已亲手唤醒温室晨曦花苞或站台旧票，沿途帽盒与借景机关正因你的奇思妙想生机盎然。',
  }),
  Object.freeze({
    id: 'gardener-sprout',
    rank: '初播金种寻梦客',
    motto: '造物勋阶：已在旅途中播下第一缕奇思与微光，收集首张车票并培育第二章金种即可见证黎明花开。',
  }),
  Object.freeze({
    id: 'gardener-seedling',
    rank: '待启花房见习生',
    motto: '造物勋阶：温室花架与帽盒剧场正静候开启，在第一、二章与拾光合力找回旧票与金种即可唤醒破晓奇花。',
  }),
]);

/** getWonderGardenerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getWonderGardenerRank({ firstTicketCollected = false, greenhouseBloomed = false, openedCaps = 0, completedChapters = 0 } = {}) {
  const caps = Math.max(0, Math.floor(Number(openedCaps) || 0));
  const chs = Math.max(0, Math.floor(Number(completedChapters) || 0));
  if (firstTicketCollected && greenhouseBloomed && (caps >= 10 || chs >= 6)) return WONDER_GARDENER_RANKS[0];
  if (greenhouseBloomed || (firstTicketCollected && chs >= 3) || caps >= 6) return WONDER_GARDENER_RANKS[1];
  if (firstTicketCollected || caps >= 1 || chs >= 1) return WONDER_GARDENER_RANKS[2];
  return WONDER_GARDENER_RANKS[3];
}

export const WAYSTONE_PILGRIM_RANKS = Object.freeze([
  Object.freeze({
    id: 'pilgrim-sovereign',
    rank: '万灯归途巡礼大宗师',
    motto: '巡礼勋阶：六章路标鸟屋灯与星火谜灯皆已为你长明，无论灵魂远游何处都有温暖归途。',
  }),
  Object.freeze({
    id: 'pilgrim-warden',
    rank: '长夜守驿点灯官',
    motto: '巡礼勋阶：半数以上的章节驿站与谜灯已被逐一点亮，灵丝牵引下的每一步都稳健从容。',
  }),
  Object.freeze({
    id: 'pilgrim-wayfarer',
    rank: '微光寻驿夜行客',
    motto: '巡礼勋阶：已点亮旅途中的第一座鸟屋存档灯桩，沿路诗灯与星星正为你指引下一段山谷。',
  }),
  Object.freeze({
    id: 'pilgrim-novice',
    rank: '初踏星途问路生',
    motto: '巡礼勋阶：夜色驿道刚刚展开，靠近路边的鸟屋灯桩即可点亮存档微光并聆听林间雀鸣。',
  }),
]);

/** getWaystonePilgrimRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getWaystonePilgrimRank({ completedChapters = 0, solvedRiddles = 0, collectedStars = 0, discoveredEndings = 0 } = {}) {
  const chs = Math.max(0, Math.floor(Number(completedChapters) || 0));
  const riddles = Math.max(0, Math.floor(Number(solvedRiddles) || 0));
  const stars = Math.max(0, Math.floor(Number(collectedStars) || 0));
  const endings = Math.max(0, Math.floor(Number(discoveredEndings) || 0));
  if (chs >= 6 && (riddles >= 10 || stars >= 14) && endings >= 1) return WAYSTONE_PILGRIM_RANKS[0];
  if (chs >= 3 || riddles >= 6 || stars >= 9) return WAYSTONE_PILGRIM_RANKS[1];
  if (chs >= 1 || riddles >= 1 || stars >= 2) return WAYSTONE_PILGRIM_RANKS[2];
  return WAYSTONE_PILGRIM_RANKS[3];
}

export const KEEPSAKE_ORIGIN_VIGNETTES = Object.freeze([
  '信物来历：苔灯站台的守灯鹤叔把这枚磨亮的黄铜风铃钥匙系在阿拾邮包扣上，说夜班列车停运后，只要听见铃响，站台茶炉就还温着。',
  '信物来历：拾光捧着旧皮靴里破土的金种化作青芽小瓶，橘球猫用鼻尖蹭了蹭瓶塞，瓶底还留着玻璃花房第一场春雨的甜味。',
  '信物来历：露天剧场卸妆台抽屉最深处留着这面斜边铜镜，镜背刻着旧剧团的座右铭——“借月光登台的人，自己也会发光”。',
  '信物来历：鲸落书库管理员蓝页从古籍夹层抽出这枚靛青小鲸书签，替总爱把心事折角藏起来的旅人留下一整页温柔空白。',
  '信物来历：钟表匠归先生用放大镜拭去齿轮上的夜露，把停在告别时刻的旧怀表重新拨动一格，让遗憾第一次学会继续往前走。',
  '信物来历：清晨第一缕阳光照进黎明邮局铜顶时，小满蘸着橘金色水彩手绘了这枚无面额太阳邮票——专寄给认真活到明天的你。',
]);

/** getKeepsakeOriginVignette：根据查询条件与状态安全解析并返回目标数据。 */
export function getKeepsakeOriginVignette(chapterIndex, save = null) {
  const idx = Math.max(0, Math.min(KEEPSAKE_ORIGIN_VIGNETTES.length - 1, Math.floor(Number(chapterIndex) || 0)));
  const base = KEEPSAKE_ORIGIN_VIGNETTES[idx] || '';
  const chap = save?.chapters?.[idx];
  if (chap && Number(chap.bestMemories) >= 3) {
    return `${base}（本章三片书信残页已齐聚，信物正泛起温润共鸣微光。）`;
  }
  return base;
}

export const RELIC_LOREKEEPER_RANKS = Object.freeze([
  Object.freeze({
    id: 'lorekeeper-sovereign',
    rank: '六器藏真博物大宗师',
    motto: '司珍勋阶：六章旅途信物、岁时节令礼器与失物招领旧件尽皆归档，每一件旧物都在邮包里讲述完整往事。',
  }),
  Object.freeze({
    id: 'lorekeeper-curator',
    rank: '掌灯护器司珍官',
    motto: '司珍勋阶：邮包里已珍藏多件章节信物与节庆旧礼，指尖轻触便能听见受托人留下的回音。',
  }),
  Object.freeze({
    id: 'lorekeeper-seeker',
    rank: '拾珍缀忆寻物客',
    motto: '司珍勋阶：第一枚章节信物已收入行囊，继续走过各章夜台与失物招领箱即可补全信物来历。',
  }),
  Object.freeze({
    id: 'lorekeeper-novice',
    rank: '初佩邮囊见习生',
    motto: '司珍勋阶：邮差帆布包还留着空位，每完成一章旅途，阿拾都会把受托的纪念信物妥帖收好。',
  }),
]);

/** getRelicLorekeeperRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getRelicLorekeeperRank({ keepsakesOwned = 0, festivalItems = 0, solvedLost = 0 } = {}) {
  const k = Math.max(0, Math.floor(Number(keepsakesOwned) || 0));
  const f = Math.max(0, Math.floor(Number(festivalItems) || 0));
  const l = Math.max(0, Math.floor(Number(solvedLost) || 0));
  if (k >= 6 && (f >= 6 || l >= 4)) return RELIC_LOREKEEPER_RANKS[0];
  if (k >= 3 || f >= 4 || l >= 2) return RELIC_LOREKEEPER_RANKS[1];
  if (k >= 1 || f >= 1 || l >= 1) return RELIC_LOREKEEPER_RANKS[2];
  return RELIC_LOREKEEPER_RANKS[3];
}

export const EPISTOLARY_CHRONICLER_RANKS = Object.freeze([
  Object.freeze({
    id: 'epistolary-chronicler-grandmaster',
    rank: '万信归心修史大宗师',
    motto: '修史勋阶：十八片散落书信、六位同行伙伴私信与破晓回音尽数成册，整座长夜的温柔都被你装订成诗。',
  }),
  Object.freeze({
    id: 'epistolary-chronicler-archivist',
    rank: '长夜执笔录梦官',
    motto: '修史勋阶：多封旅途残信与伙伴私语已汇入手账，你在分岔路口写下的回信正悄悄改变黎明的天色。',
  }),
  Object.freeze({
    id: 'epistolary-chronicler-collector',
    rank: '拆信听风拾句客',
    motto: '修史勋阶：已拾起首批记忆残页并与夜行伙伴交换私语，继续收集残页即可拼出每章书信全文。',
  }),
  Object.freeze({
    id: 'epistolary-chronicler-novice',
    rank: '初展信笺见习生',
    motto: '修史勋阶：手账里的信笺页刚刚摊开，在旅途中拾取信封残页并与同行朋友重逢即可记下长夜往事。',
  }),
]);

/** getEpistolaryChroniclerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getEpistolaryChroniclerRank({ memories = 0, repliedChoices = 0, discoveredEndings = 0, unlockedBonds = 0 } = {}) {
  const mem = Math.max(0, Math.floor(Number(memories) || 0));
  const rep = Math.max(0, Math.floor(Number(repliedChoices) || 0));
  const end = Math.max(0, Math.floor(Number(discoveredEndings) || 0));
  const bnd = Math.max(0, Math.floor(Number(unlockedBonds) || 0));
  if (mem >= 15 && rep >= 2 && end >= 1 && bnd >= 6) return EPISTOLARY_CHRONICLER_RANKS[0];
  if (mem >= 8 || rep >= 2 || bnd >= 5) return EPISTOLARY_CHRONICLER_RANKS[1];
  if (mem >= 1 || rep >= 1 || bnd >= 4) return EPISTOLARY_CHRONICLER_RANKS[2];
  return EPISTOLARY_CHRONICLER_RANKS[3];
}

export const DAWN_HORIZON_HERALD_RANKS = Object.freeze([
  Object.freeze({
    id: 'herald-three-skies',
    rank: '三色破晓司晨大宗师',
    motto: '司晨勋阶：破晓同程、半明微光与长夜留灯三种天色尽皆收存，每一缕晨光都记得你写下的温柔选择。',
  }),
  Object.freeze({
    id: 'herald-twin-dawn',
    rank: '双辉映晓报晓官',
    motto: '司晨勋阶：已见证两种截然不同的破晓天色，重拟分岔回信即可集齐第三种晨间风景。',
  }),
  Object.freeze({
    id: 'herald-first-light',
    rank: '初见晨曦迎光客',
    motto: '司晨勋阶：已走完六个夜晚迎来第一场日出，可在手账分岔回信中尝试不同心意以解锁其余天色。',
  }),
  Object.freeze({
    id: 'herald-night-vigil',
    rank: '静候天明守夜生',
    motto: '司晨勋阶：黎明邮局的天窗正静候晨光，走完六章旅途并写下两封关键回信即可点亮专属结局天色。',
  }),
]);

/** getDawnHorizonHeraldRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getDawnHorizonHeraldRank({ discoveredEndings = 0, completedChapters = 0, festivalCompleted = 0 } = {}) {
  const end = Math.max(0, Math.floor(Number(discoveredEndings) || 0));
  const chs = Math.max(0, Math.floor(Number(completedChapters) || 0));
  const fest = Math.max(0, Math.floor(Number(festivalCompleted) || 0));
  if (end >= 3) return DAWN_HORIZON_HERALD_RANKS[0];
  if (end >= 2 || (end >= 1 && fest >= 5)) return DAWN_HORIZON_HERALD_RANKS[1];
  if (end >= 1 || chs >= 4) return DAWN_HORIZON_HERALD_RANKS[2];
  return DAWN_HORIZON_HERALD_RANKS[3];
}

export const CHAPTER_REUNION_TEA_NOTES = Object.freeze([
  '重逢茶话：「雾港站台的长椅旁架起了小铜炉，绒绒给阿拾与拾光各斟了一杯肉桂热可可，晚班列车的汽笛也变得软绵绵的。」',
  '重逢茶话：「玻璃花房的新芽刚冒出第二片叶，归先生泡好清甜的雨后薄荷茶，连橘球都乖乖把下巴搁在茶托边打呼噜。」',
  '重逢茶话：「月光剧场散场后没急着熄灯，绒绒端来温热的桂花酿米露，把谢幕时没说完的悄悄话慢慢续上。」',
  '重逢茶话：「海崖钟楼的风停在栏杆外，归先生往热红茶里添了一勺海盐奶盖，每一声钟鸣都像替远行人暖手。」',
  '重逢茶话：「漂浮书库的借书桌摆上了洋甘菊蜂蜜茶，蓝页轻轻摇着尾鳍翻页，把整夜星光都折进温热的茶香里。」',
  '重逢茶话：「黎明邮局推开天窗迎接第一缕晨风，大家围坐分饮清香的陈皮橘子晨茶，替每一封寄往明天的信盖下圆满邮戳。」',
]);

/** getChapterReunionTeaNote：根据查询条件与状态安全解析并返回目标数据。 */
export function getChapterReunionTeaNote(chapterIndex = 0, save = null) {
  const idx = Math.max(0, Math.min(CHAPTER_REUNION_TEA_NOTES.length - 1, Math.floor(Number(chapterIndex) || 0)));
  if (!save?.chapters?.[idx]?.completed) return '';
  return CHAPTER_REUNION_TEA_NOTES[idx] || '';
}

export const REUNION_TEA_HOST_RANKS = Object.freeze([
  Object.freeze({
    id: 'tea-grand-host',
    rank: '六席暖茶重逢东道主',
    motto: '茶叙勋阶：六座驿站的重逢暖茶与同行挚友尽皆入席，无论风雪多远总有一盏热茶替归人留温。',
  }),
  Object.freeze({
    id: 'tea-starlight-steward',
    rank: '四盏星茶待客官',
    motto: '茶叙勋阶：多处章节茶席已飘起暖香，走完剩余驿站即可集齐全部六席重逢茶话。',
  }),
  Object.freeze({
    id: 'tea-warm-companion',
    rank: '双杯温热叙旧人',
    motto: '茶叙勋阶：已在旅途驿站与老友围炉叙旧，拼齐各章信件即可在信笺批注中品读重逢茶话。',
  }),
  Object.freeze({
    id: 'tea-kettle-novice',
    rank: '初沸茶炉候归客',
    motto: '茶叙勋阶：站台小铜炉刚刚煨热泉水，完成章节并拼齐残页即可解锁每一站的专属重逢茶话。',
  }),
]);

/** getReunionTeaHostRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getReunionTeaHostRank({ completedChapters = 0, unlockedBonds = 0, festivalCompleted = 0 } = {}) {
  const chs = Math.max(0, Math.floor(Number(completedChapters) || 0));
  const bnd = Math.max(0, Math.floor(Number(unlockedBonds) || 0));
  const fest = Math.max(0, Math.floor(Number(festivalCompleted) || 0));
  if (chs >= 6 && bnd >= 6) return REUNION_TEA_HOST_RANKS[0];
  if (chs >= 4 || (chs >= 3 && fest >= 3)) return REUNION_TEA_HOST_RANKS[1];
  if (chs >= 2 || bnd >= 3) return REUNION_TEA_HOST_RANKS[2];
  return REUNION_TEA_HOST_RANKS[3];
}

export const PUZZLE_LANTERN_ECHOES = Object.freeze({
  'platform-0': '守灯回音：第一盏站台诗灯点亮时，铁轨尽头的夜雾便退开了半寸，替晚班旅人照见脚下第一块枕木。',
  'platform-1': '守灯回音：候车长椅旁的灯芯轻轻跃动，把没来得及说出口的道别温成一张随时可以启程的车票。',
  'greenhouse-0': '守灯回音：玻璃花房的暖雾顺着铜灯丝蔓开，连沉睡了一冬的种子都听见了破土的节拍。',
  'greenhouse-1': '守灯回音：第二盏花房诗灯亮起金辉，叶片上的露珠折射出微光，替怯生生的新芽留住了春信。',
  'theater-0': '守灯回音：丝绒帷幕后的脚光灯应声亮起，空荡的观众席仿佛响起了温柔而笃定的掌声。',
  'theater-1': '守灯回音：舞台天桥上的提灯摇曳生姿，把每一次忘词与怯场都排练成独一无二的即兴谢幕。',
  'library-0': '守灯回音：高耸书架间的黄铜阅览灯缓缓苏醒，泛黄纸页里的墨迹化作游弋星海的蓝页鲸歌。',
  'library-1': '守灯回音：藏书阁深处的诗灯映亮空白扉页，提醒每位读书人：未写完的明天才是最珍贵的馆藏。',
  'coast-0': '守灯回音：潮声岸边的防风航标灯穿透海雾，将远航的星影稳稳系在潮汐涨落的礁石旁。',
  'coast-1': '守灯回音：灯塔回廊的第二盏诗灯与海平线遥相呼应，让每一封漂洋过海的信都有了归航坐标。',
  'postoffice-0': '守灯回音：黎明邮局门廊的迎客灯暖黄如初，分拣台上的万千邮戳在同一刻轻轻落定。',
  'postoffice-1': '守灯回音：最后一盏守夜诗灯化作晨星微光，把写给明天的整封长信稳稳递进破晓的邮筒。',
});

/** getPuzzleLanternEcho：根据查询条件与状态安全解析并返回目标数据。 */
export function getPuzzleLanternEcho(puzzleId = '') {
  const key = String(puzzleId || '').trim();
  return PUZZLE_LANTERN_ECHOES[key] || '';
}

export const LANTERN_RIDDLE_SAGE_RANKS = Object.freeze([
  Object.freeze({
    id: 'riddle-sage-grandmaster',
    rank: '十二诗灯通明大司灯',
    motto: '司灯勋阶：六章十二盏诗谜灯尽数通明，字里行间的星火已为你照亮整条通往黎明邮局的铁轨。',
  }),
  Object.freeze({
    id: 'riddle-sage-warden',
    rank: '八盏星灯破谜官',
    motto: '司灯勋阶：大半驿站的铜丝诗灯已被你与拾光唤醒，继续点亮剩余谜灯即可集齐全部守灯回音。',
  }),
  Object.freeze({
    id: 'riddle-sage-seeker',
    rank: '四灯初明寻句客',
    motto: '司灯勋阶：已在夜色中解开多道灯芯诗谜，每解开一盏诗灯都会在手账诗笺留下专属守灯回音。',
  }),
  Object.freeze({
    id: 'riddle-sage-novice',
    rank: '提灯叩字见习生',
    motto: '司灯勋阶：让拾光靠近沿途悬挂的黄铜诗谜灯共鸣，即可聆听灯芯诗句并点亮前行路标。',
  }),
]);

/** getLanternRiddleSageRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getLanternRiddleSageRank({ solvedRiddles = 0, unassistedRiddles = 0, completedChapters = 0 } = {}) {
  const sr = Math.max(0, Math.floor(Number(solvedRiddles) || 0));
  const ur = Math.max(0, Math.floor(Number(unassistedRiddles) || 0));
  const ch = Math.max(0, Math.floor(Number(completedChapters) || 0));
  if (sr >= 12 && (ur >= 8 || ch >= 6)) return LANTERN_RIDDLE_SAGE_RANKS[0];
  if (sr >= 8 || (sr >= 6 && ch >= 4)) return LANTERN_RIDDLE_SAGE_RANKS[1];
  if (sr >= 3 || ch >= 2) return LANTERN_RIDDLE_SAGE_RANKS[2];
  return LANTERN_RIDDLE_SAGE_RANKS[3];
}

export const CAP_SCENE_CURTAIN_POSTSCRIPTS = Object.freeze({
  'story-0': '谢幕手记：微缩站台的发条齿轮轻轻停稳，第一张检过孔的车票已把胆怯化作向前的汽笛。',
  'story-1': '谢幕手记：玻璃花房展台的暖灯微微收拢，泥土里那粒慢半拍的种子终于长出了迎风的叶尖。',
  'story-2': '谢幕手记：丝绒小剧场的纸月亮徐徐谢幕，留在追光里的掌声会陪你走过下一段夜路。',
  'story-3': '谢幕手记：藏书阁八音盒合上最后一页浪花，蓝页替你把没说完的心事折成了平稳的纸船。',
  'story-4': '谢幕手记：潮声海岸的微缩航标灯长明不熄，每一次退潮都在为下一次起跳积蓄星光。',
  'story-5': '谢幕手记：黎明邮局的黄铜门铃余音袅袅，写给明天的信终于盖上了破晓的第一枚邮戳。',
  halloween: '谢幕手记：南瓜小舞台的烛光眨了眨眼，原来黑夜里最甜的糖果都藏在敢于敲门的那一刻。',
  thanksgiving: '谢幕手记：秋收长桌的微缩汤锅冒着暖气，每一句认真的道谢都让旅途多了一盏不灭的炉火。',
  christmas: '谢幕手记：雪铃招领处的铜铃轻轻回响，所有走散在风雪里的温柔都在今晚重逢归位。',
  newyear: '谢幕手记：跨年钟楼的纸花落在展台边缘，旧岁的遗憾已被悄悄翻成崭新的扉页。',
  spring: '谢幕手记：红灯笼展台的春鼓余韵悠长，愿你揣着这声暖融融的新雷大步迈向春光。',
  lantern: '谢幕手记：元宵兔灯的耳朵轻轻晃动，万家灯火里的每一道谜面都写着团圆的归途。',
  valentine: '谢幕手记：双翼邮筒的玫瑰火漆刚刚凝定，最珍贵的心意从来不怕路远风长。',
  dragonboat: '谢幕手记：艾草龙舟的微缩船桨稳稳收拢，同舟共济的鼓点总能护送慢念头抵达彼岸。',
  qixi: '谢幕手记：星河鹊桥的银辉流转不息，两颗隔海相望的心事已在脑洞星空搭起长桥。',
  midautumn: '谢幕手记：桂香月台的圆月映亮八音盒底座，无论身在何处，抬头便有一轮满月与你同行。',
});

/** getCapSceneCurtainPostscript：根据查询条件与状态安全解析并返回目标数据。 */
export function getCapSceneCurtainPostscript(sceneId = '', memoryCount = 0) {
  const key = String(sceneId || '').trim();
  if ((Number(memoryCount) || 0) < 1) return '';
  return CAP_SCENE_CURTAIN_POSTSCRIPTS[key] || '';
}

export const CAP_DRAMATURGE_RANKS = Object.freeze([
  Object.freeze({
    id: 'dramaturge-grand-laureate',
    rank: '十六幕脑洞大编剧长',
    motto: '掌幕勋阶：六章主线与十封节庆来信的十六座立体脑洞剧场尽数上演，每座八音盒都镌刻下你的谢幕手记。',
  }),
  Object.freeze({
    id: 'dramaturge-star-director',
    rank: '十幕星台掌幕官',
    motto: '掌幕勋阶：多座脑洞微缩剧场与念头已被点亮，继续探索四季来信即可集齐全部十六幕谢幕手记。',
  }),
  Object.freeze({
    id: 'dramaturge-stage-scribe',
    rank: '四幕初启编剧生',
    motto: '掌幕勋阶：已在多幕旅途中掀开头盖骨放飞拾光，收集念头后可在脑洞画册细读专属谢幕手记。',
  }),
  Object.freeze({
    id: 'dramaturge-curious-viewer',
    rank: '掀盖观戏见习客',
    motto: '掌幕勋阶：在关卡中按 E 掀开头盖骨并收集念头，即可在脑洞画册解锁 3D 旋转剧场与谢幕手记。',
  }),
]);

/** getCapDramaturgeRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getCapDramaturgeRank({ openedCaps = 0, capMemories = 0, completedActivities = 0 } = {}) {
  const oc = Math.max(0, Math.floor(Number(openedCaps) || 0));
  const cm = Math.max(0, Math.floor(Number(capMemories) || 0));
  const ca = Math.max(0, Math.floor(Number(completedActivities) || 0));
  if (oc >= 14 && cm >= 30) return CAP_DRAMATURGE_RANKS[0];
  if (oc >= 8 || cm >= 18 || ca >= 6) return CAP_DRAMATURGE_RANKS[1];
  if (oc >= 3 || cm >= 6) return CAP_DRAMATURGE_RANKS[2];
  return CAP_DRAMATURGE_RANKS[3];
}

// v126.0.0: Pouch Curio Apothecary Inscriptions, 6-Chapter Dawn Benedictions & 4-Tier Pouch Apothecary Ranks
export const POUCH_CURIO_INSCRIPTIONS = Object.freeze({
  glow_candy: '邮包奇物铭：桂先生用温室晨露与月光糖霜熬制的拾光蜜糖，含化一粒便能为远飞的拾光补满澄澈气力。',
  star_compass: '邮包奇物铭：蓝页从深海星图抄录的黄铜寻路罗盘，轻拨指针便有四方风铃引向未拾取的残页与诗灯。',
  feather_charm: '邮包奇物铭：绒绒剪下旧戏幕流苏编成的安行羽符，随身佩带可在险处张开柔风气垫稳稳护住脚步。',
});

/** getPouchCurioInscription：根据查询条件与状态安全解析并返回目标数据。 */
export function getPouchCurioInscription(itemId) {
  return POUCH_CURIO_INSCRIPTIONS[String(itemId || '')] || '';
}

export const CHAPTER_DAWN_BENEDICTIONS = Object.freeze([
  '破晓寄语：雾海月台的第一声汽笛已化作归途风铃，愿你每次启程都带着不怕迷路的勇气。',
  '破晓寄语：旧皮靴里的最后一粒种子已在晨光里舒展花瓣，替所有耐心等待的人守住春天。',
  '破晓寄语：月光剧场的银镜收起了独角戏的孤单，把双向奔赴的灯火映进你的眼底。',
  '破晓寄语：鲸落书馆的书签夹住了海平面升起的第一缕金辉，字里行间皆是重逢的回音。',
  '破晓寄语：潮汐海岸的钟摆终于与海浪和解，每一朵退去的浪花都在替昨天温柔翻页。',
  '破晓寄语：黎明邮局的晨星邮戳稳稳落在信封中央，给明天的那封信已经抵达你掌心。',
]);

/** getChapterDawnBenediction：根据查询条件与状态安全解析并返回目标数据。 */
export function getChapterDawnBenediction(chapterIndex, save) {
  const idx = Number(chapterIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= CHAPTER_DAWN_BENEDICTIONS.length) return '';
  if (!save?.chapters?.[idx]?.completed) return '';
  return CHAPTER_DAWN_BENEDICTIONS[idx];
}

export const POUCH_APOTHECARY_RANKS = Object.freeze([
  Object.freeze({
    id: 'apothecary-grand-curator',
    rank: '晨露百宝司珍长',
    motto: '行囊勋阶：随身邮包奇物充盈且六章信笺尽数圆满，蜜糖、罗盘与羽符都记下了你从容笃定的旅途。',
  }),
  Object.freeze({
    id: 'apothecary-starlight-keeper',
    rank: '星囊寻路掌灯师',
    motto: '行囊勋阶：已熟练运用邮包奇物点亮多站旅途，罗盘风铃与柔风羽符正伴你稳步收集每一片残页。',
  }),
  Object.freeze({
    id: 'apothecary-dew-apprentice',
    rank: '拾露整装见习生',
    motto: '行囊勋阶：随身邮包已备妥首批旅途奇物，关卡中按 1 / 2 / 3 键即可随时唤出蜜糖、罗盘或羽符相助。',
  }),
  Object.freeze({
    id: 'apothecary-light-traveler',
    rank: '轻装寻信旅人',
    motto: '行囊勋阶：在节日支线或星海商城收集拾光蜜糖、寻星罗盘与安行羽符，可让每段夜路更加安心顺畅。',
  }),
]);

/** getPouchApothecaryRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getPouchApothecaryRank({ totalCurios = 0, completedChapters = 0, memories = 0 } = {}) {
  const tc = Math.max(0, Math.floor(Number(totalCurios) || 0));
  const cc = Math.max(0, Math.floor(Number(completedChapters) || 0));
  const mm = Math.max(0, Math.floor(Number(memories) || 0));
  if (cc >= 6 && mm >= 18 && tc >= 6) return POUCH_APOTHECARY_RANKS[0];
  if (cc >= 3 || mm >= 9 || tc >= 4) return POUCH_APOTHECARY_RANKS[1];
  if (cc >= 1 || mm >= 3 || tc >= 1) return POUCH_APOTHECARY_RANKS[2];
  return POUCH_APOTHECARY_RANKS[3];
}

// v127.0.0: High-Visibility Traveler Beacon Attire Stories, 6-Chapter Lantern Beacon Vows & 4-Tier Beacon Wayfarer Ranks
export const TRAVELER_ATTIRE_STORIES = Object.freeze({
  ashi: '明彩行装志：拾光替阿拾系上了醒目的落日珊瑚红围巾，归先生又给焦糖皮邮包与蜂蜜皮靴擦上了暖金蜂蜡——就算走在最幽深的夜雾铁轨上，也能一眼看见邮差温暖的身影。',
  light: '明彩行装志：拾光把象牙暖白斗篷与绯红围巾缀满晨星流光，每次飞出帽檐点灯，都像一束不会迷路的破晓追光。',
  moth: '明彩行装志：绒绒换上了暖杏珊瑚色的领位员披肩，说夜班站台雾重，穿得暖亮一点，晚归旅客老远就能安心招手。',
  keeper: '明彩行装志：归先生披上了琥珀金棕粗花呢大衣与暖奶油围巾，站在幽蓝海崖与温室夜雨里也像一盏温热的茶炉。',
  moss_cat: '明彩行装志：橘球猫把毛茸茸的嫩芽绿肚皮晒得金亮，脚下还踩着一圈暖金星步光晕，生怕阿拾回头时看不清它摇尾巴。',
  whale: '明彩行装志：蓝页为背鳍点亮了珍珠晴空萤彩与暖金星斑，游过深海书架阴影时宛如一轮会呼吸的月光灯船。',
});

/** getTravelerAttireStory：根据查询条件与状态安全解析并返回目标数据。 */
export function getTravelerAttireStory(companionId = 'ashi') {
  return TRAVELER_ATTIRE_STORIES[String(companionId || '')] || '';
}

export const LANTERN_BEACON_VOWS = Object.freeze([
  '引路灯誓：苔灯站台的暖金脚环已经亮起，浓雾再深也遮不住邮差笃定的第一步。',
  '引路灯誓：倒流温室的雨幕映着珊瑚围巾的暖色，每一株新芽都认得你走近的微光。',
  '引路灯誓：借月剧场的追光稳稳落在你肩头，不必隐入暗影，你本就是今夜最明亮的主角。',
  '引路灯誓：鲸落书库的幽蓝深海间亮起暖金航标，蓝页与拾光一左一右替你照亮每级书阶。',
  '引路灯誓：钟摆海岸的夜浪拍岸，琥珀灯火与珊瑚围巾在海风中织成不灭的归航坐标。',
  '引路灯誓：黎明邮局的晨曦金光与你脚下的星环相连，整条夜路都因你的到来而清朗分明。',
]);

/** getLanternBeaconVow：根据查询条件与状态安全解析并返回目标数据。 */
export function getLanternBeaconVow(chapterIndex, save = null) {
  const idx = Number(chapterIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= LANTERN_BEACON_VOWS.length) return '';
  if (save && !save?.chapters?.[idx]?.completed) return '';
  return LANTERN_BEACON_VOWS[idx];
}

export const BEACON_WAYFARER_RANKS = Object.freeze([
  Object.freeze({
    id: 'wayfarer-dawn-beacon',
    rank: '破晓明灯领航大邮差',
    motto: '明灯勋阶：六章夜色、十二诗灯与四季暖彩华服交相辉映，无论山谷与深海多暗，你始终是最温暖醒目的破晓航标。',
  }),
  Object.freeze({
    id: 'wayfarer-coral-courier',
    rank: '珊瑚暖炬穿雾信使',
    motto: '明灯勋阶：身披暖彩行装与常驻聚光灯环穿越多章夜雾，同行挚友与每盏路标都因你的微光而清晰相连。',
  }),
  Object.freeze({
    id: 'wayfarer-lantern-walker',
    rank: '踏光映夜寻信客',
    motto: '明灯勋阶：阿拾的落日珊瑚围巾与脚下晨金光环已点亮夜路，每次跳跃与共鸣都留下温暖星步。',
  }),
  Object.freeze({
    id: 'wayfarer-sunrise-apprentice',
    rank: '初佩暖巾守夜生',
    motto: '明灯勋阶：全员伙伴与十一套节庆礼装已焕新为高对比暖亮配色，在六章夜空下清晰灵动、不再撞色。',
  }),
]);

/** getBeaconWayfarerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getBeaconWayfarerRank({ completedChapters = 0, stars = 0, solvedRiddles = 0, outfitCount = 0 } = {}) {
  const cc = Math.max(0, Math.floor(Number(completedChapters) || 0));
  const st = Math.max(0, Math.floor(Number(stars) || 0));
  const sr = Math.max(0, Math.floor(Number(solvedRiddles) || 0));
  const oc = Math.max(0, Math.floor(Number(outfitCount) || 0));
  if (cc >= 6 && (st >= 15 || sr >= 10)) return BEACON_WAYFARER_RANKS[0];
  if (cc >= 3 || sr >= 6 || oc >= 4) return BEACON_WAYFARER_RANKS[1];
  if (cc >= 1 || sr >= 1 || st >= 2) return BEACON_WAYFARER_RANKS[2];
  return BEACON_WAYFARER_RANKS[3];
}

// v128.0.0: Sunrise-Apricot Postman Proverbs, Festival Host Attire Notes & Radiant Postman Ranks
export const FESTIVAL_HOST_ATTIRE_NOTES = Object.freeze({
  newyear: '元旦守钟熊在脚下点起晨金迎新光环，琥珀绒袍配暖橙礼结，站在深蓝跨年钟楼前格外敞亮。',
  valentine: '情人节信使披着晴玫粉礼衣与纯白羽翼，脚踏暗绒金圈，在玫瑰夜雾里一眼便能望见她的笑意。',
  spring: '春节年兽朋友身穿朱红烫金新衣，踏着暖曜迎春光盘，把除夕夜色映得红火分明。',
  lantern: '元宵提灯友一袭蜜桃紫红礼衫配琉璃金坠，脚下金环与手中花灯交相辉映，绝不隐入夜桥雾色。',
  dragonboat: '端午龙舟匠改披明黄艾草金镶短褂，脚下暗绒聚光盘稳稳衬出木桨与香囊的轮廓。',
  qixi: '七夕织星友身披晴紫金星纱衣与暖金双翼，在深靛银河前亮起清晰的鹊桥星芒。',
  midautumn: '中秋玉兔掌柜换上暖白桂花金边长衫，脚踏满月金环，在清冷桂影间温润夺目。',
  halloween: '万圣南瓜东道主披亮紫红橙斗篷立于金环中央，把幽暗古巷照成温暖热闹的糖果剧场。',
  thanksgiving: '感恩节烘焙师身着蜂蜜琥珀围裙与奶油金边帽，脚下暖光像刚出炉的南瓜派一样醒目。',
  christmas: '圣诞邮差鹿披正红雪绒大衣立在晨金光圈里，哪怕风雪漫天也是冬夜最鲜明的信标。',
});

/** getFestivalHostAttireNote：根据查询条件与状态安全解析并返回目标数据。 */
export function getFestivalHostAttireNote(festivalId = 'spring') {
  return FESTIVAL_HOST_ATTIRE_NOTES[festivalId] || FESTIVAL_HOST_ATTIRE_NOTES.spring;
}

export const CHAPTER_SILHOUETTE_PROVERBS = Object.freeze([
  '第一章破晓箴言：夜站铁轨再深蓝，阿拾新换的破晓暖橘邮差外套与脚下暗绒金环也不会被雾色吞没分毫。',
  '第二章破晓箴言：翠林温室雾气退向远景深处，暖橘衣袖与橘奶邮差猫的金边脚垫在叶影间格外鲜亮。',
  '第三章破晓箴言：月镜回廊幽紫如水，暖橘邮衣与落日珊瑚红围巾在镜面两侧划出温暖清晰的轨迹。',
  '第四章破晓箴言：潮汐灯塔海风凛冽，脚下暗绒隔影盘托起象牙金环，让每一次腾跃都带起明亮星圈。',
  '第五章破晓箴言：云端钟楼星雾退居天幕之后，前景零雾染的暖光把发条与邮差轮廓雕琢得纤毫毕现。',
  '第六章破晓箴言：黎明桥头晨光初绽，暖橘邮差袍与头顶金色共鸣光环正迎着第一缕朝阳稳步前行。',
]);

/** getChapterSilhouetteProverb：根据查询条件与状态安全解析并返回目标数据。 */
export function getChapterSilhouetteProverb(chapterIndex = 0) {
  const idx = Math.max(0, Math.min(CHAPTER_SILHOUETTE_PROVERBS.length - 1, Math.floor(Number(chapterIndex) || 0)));
  return CHAPTER_SILHOUETTE_PROVERBS[idx];
}

export const RADIANT_POSTMAN_RANKS = Object.freeze([
  Object.freeze({
    id: 'radiant-postman-grandmaster',
    rank: '破晓暖曜总邮使',
    motto: '暖曜勋阶：阿拾的破晓暖橘外套、前景零雾染光照与十位节庆东道主的金环底座已将整座梦境点亮得层次分明。',
  }),
  Object.freeze({
    id: 'radiant-postman-warden',
    rank: '金环映夜守灯使',
    motto: '暖曜勋阶：无论是腾空星环还是开盖金芒，每一帧动作都在深色夜幕上勾勒出清晰温暖的剪影。',
  }),
  Object.freeze({
    id: 'radiant-postman-courier',
    rank: '橘衣踏星寻信官',
    motto: '暖曜勋阶：告别冷蓝撞色旧衣，破晓暖橘外套配珊瑚红围巾让旅途身影在林海与石桥间一目了然。',
  }),
  Object.freeze({
    id: 'radiant-postman-novice',
    rank: '初披暖橘见习生',
    motto: '暖曜勋阶：日常邮差装与全节庆朋友皆已点亮暗绒金环底座，在夜空下温暖醒目、再不撞色。',
  }),
]);

/** getRadiantPostmanRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getRadiantPostmanRank({ completedChapters = 0, stars = 0, solvedRiddles = 0, outfitCount = 0 } = {}) {
  const cc = Math.max(0, Math.floor(Number(completedChapters) || 0));
  const st = Math.max(0, Math.floor(Number(stars) || 0));
  const sr = Math.max(0, Math.floor(Number(solvedRiddles) || 0));
  const oc = Math.max(0, Math.floor(Number(outfitCount) || 0));
  if (cc >= 6 && (st >= 15 || sr >= 10)) return RADIANT_POSTMAN_RANKS[0];
  if (cc >= 3 || sr >= 6 || oc >= 4) return RADIANT_POSTMAN_RANKS[1];
  if (cc >= 1 || sr >= 1 || st >= 2) return RADIANT_POSTMAN_RANKS[2];
  return RADIANT_POSTMAN_RANKS[3];
}

// v129.0.0: Companion Cat Postbag Notes, Checkpoint Waystone Inscriptions & Soul-Lantern Resonance Ranks
export const COMPANION_CAT_POSTBAG_NOTES = Object.freeze([
  '橘奶邮差猫邮袋便签 · 夜站：喵呜！我也系上了和阿拾相配的落日珊瑚红领巾，侧背的小邮票包里正替你暖着第一张月台车票。',
  '橘奶邮差猫邮袋便签 · 温室：脚下的暗绒金圈踩在青苔上亮晶晶的，哪怕钻进高高的蕨叶丛，你低头一眼就能看见我的铜铃尾巴尖！',
  '橘奶邮差猫邮袋便签 · 月镜：镜面里的我也系着红领巾摇尾巴呢，拾光姐姐飞出帽檐时头顶多了暖金星环，像一盏会唱歌的小月亮。',
  '橘奶邮差猫邮袋便签 · 灯塔：海风吹得我脖子上的金铃叮当响，每路过一座黄铜鸟屋路标，我都会用肉垫替你把归途的火苗拨得更旺。',
  '橘奶邮差猫邮袋便签 · 钟楼：高空木栈道的弹簧蘑菇好软呀，每次跳上去都会绽开一圈金色孢子星环，接住稳稳落地的你。',
  '橘奶邮差猫邮袋便签 · 黎明桥：六封信的火漆都在我的小邮包里捂得暖融融啦，我们三个人的金环连在一起就是桥头最早升起的晨光！',
]);

/** getCompanionCatPostbagNote：根据查询条件与状态安全解析并返回目标数据。 */
export function getCompanionCatPostbagNote(chapterIndex = 0) {
  const idx = Math.max(0, Math.min(COMPANION_CAT_POSTBAG_NOTES.length - 1, Math.floor(Number(chapterIndex) || 0)));
  return COMPANION_CAT_POSTBAG_NOTES[idx];
}

export const CHECKPOINT_WAYSTONE_INSCRIPTIONS = Object.freeze([
  '黄铜路标铭文 · 零号站台：“暂歇片刻吧，夜行列车总会等提灯的邮差系紧鞋带。”',
  '黄铜路标铭文 · 玻璃花房：“每一粒埋进泥土的微光，都会在明日清晨长成引路的金叶。”',
  '黄铜路标铭文 · 镜月长廊：“不必害怕倒影里的夜色，你身上的暖光本就是答案。”',
  '黄铜路标铭文 · 潮声礁岸：“风浪再急，鸟屋小灯永远为归航的信使留着一扇暖窗。”',
  '黄铜路标铭文 · 星摆钟塔：“齿轮记录流逝的分秒，而信笺留住每一次温柔的停驻。”',
  '黄铜路标铭文 · 破晓长桥：“走过这盏灯，昨日的遗憾便化作了寄往明天的新邮戳。”',
]);

/** getCheckpointWaystoneInscription：根据查询条件与状态安全解析并返回目标数据。 */
export function getCheckpointWaystoneInscription(chapterIndex = 0) {
  const idx = Math.max(0, Math.min(CHECKPOINT_WAYSTONE_INSCRIPTIONS.length - 1, Math.floor(Number(chapterIndex) || 0)));
  return CHECKPOINT_WAYSTONE_INSCRIPTIONS[idx];
}

export const SOUL_LANTERN_RESONANCE_RANKS = Object.freeze([
  Object.freeze({
    id: 'soul-lantern-sovereign',
    rank: '灵灯双影共鸣尊',
    motto: '灵伴勋阶：阿拾、拾光与红领巾橘奶邮差猫的三重暖金光环交相辉映，六章鸟屋路标与诗灯皆已为你点亮归途。',
  }),
  Object.freeze({
    id: 'soul-lantern-envoy',
    rank: '金铃伴旅守信使',
    motto: '灵伴勋阶：拾光的极光双绶带与橘奶邮差猫的邮票小包默契随行，每次腾跃与落地都漾开温暖金环。',
  }),
  Object.freeze({
    id: 'soul-lantern-scout',
    rank: '暖爪映月寻梦官',
    motto: '灵伴勋阶：同行伙伴与剧情挚友脚下均已亮起暗绒金圈，在林影与海雾间温暖醒目、步步生辉。',
  }),
  Object.freeze({
    id: 'soul-lantern-novice',
    rank: '初系铜铃同行生',
    motto: '灵伴勋阶：橘奶邮差猫已系好珊瑚红领巾与黄铜响铃，随时准备摇着星坠尾巴陪你投递第一封信。',
  }),
]);

/** getSoulLanternResonanceRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getSoulLanternResonanceRank({ completedChapters = 0, memories = 0, solvedRiddles = 0, stars = 0 } = {}) {
  const cc = Math.max(0, Math.floor(Number(completedChapters) || 0));
  const mm = Math.max(0, Math.floor(Number(memories) || 0));
  const sr = Math.max(0, Math.floor(Number(solvedRiddles) || 0));
  const st = Math.max(0, Math.floor(Number(stars) || 0));
  if (cc >= 6 && (mm >= 15 || sr >= 10 || st >= 15)) return SOUL_LANTERN_RESONANCE_RANKS[0];
  if (cc >= 3 || mm >= 9 || sr >= 5) return SOUL_LANTERN_RESONANCE_RANKS[1];
  if (cc >= 1 || mm >= 2 || sr >= 1) return SOUL_LANTERN_RESONANCE_RANKS[2];
  return SOUL_LANTERN_RESONANCE_RANKS[3];
}

// v130.0.0: Festival Gift Ribbon Stories, Spirit Tether Harmonic Verses & Golden-Badge Postmaster Ranks
export const FESTIVAL_GIFT_RIBBON_STORIES = Object.freeze({
  newyear: '礼盒金丝志 · 元旦：跨年礼盒底下垫着暗绒金环，解开晨金蝴蝶结便能听见第一声守岁钟鸣。',
  valentine: '礼盒金丝志 · 情人节：玫瑰信匣系着暖白双翼金扣，把羞涩未寄出的心意照得格外澄澈。',
  spring: '礼盒金丝志 · 春节：朱红年礼盒脚踏迎春金盘，哪怕放在雪夜石阶上也红火醒目。',
  lantern: '礼盒金丝志 · 元宵：花灯礼匣缀着琉璃金铃，每次轻晃都漾出一圈温润灯影。',
  dragonboat: '礼盒金丝志 · 端午：五彩丝线裹着艾草香礼，在暗绒金圈映衬下散发清冽草木香。',
  qixi: '礼盒金丝志 · 七夕：鹊桥针线匣泛着暖金星辉，替银河两岸的信使穿起相逢金线。',
  midautumn: '礼盒金丝志 · 中秋：桂花团圆匣托在满月金盘之上，甜香顺着夜风飘向每一座站台。',
  halloween: '礼盒金丝志 · 万圣：南瓜糖果匣底座亮起暖金灯环，把古巷角落变成惊喜满满的游园会。',
  thanksgiving: '礼盒金丝志 · 感恩节：丰收烘焙篮系着琥珀金丝带，盛满给远行朋友的热腾腾谢意。',
  christmas: '礼盒金丝志 · 圣诞：松枝雪绒礼盒踏着晨金星圈，在冬夜屋檐下闪烁温暖归光。',
});

/** getFestivalGiftRibbonStory：根据查询条件与状态安全解析并返回目标数据。 */
export function getFestivalGiftRibbonStory(festivalId = 'spring') {
  return FESTIVAL_GIFT_RIBBON_STORIES[festivalId] || FESTIVAL_GIFT_RIBBON_STORIES.spring;
}

export const SPIRIT_TETHER_HARMONIC_VERSES = Object.freeze([
  '灵链谐音诗 · 夜站：阿拾额前新佩的黄铜双翼邮徽轻轻颤动，两颗金星珠顺着灵链滑向拾光掌心。',
  '灵链谐音诗 · 温室：风场底座亮起暗绒金环，灵链上跃动的金星像露珠滚过藤蔓，把心意稳稳传向高枝。',
  '灵链谐音诗 · 月镜：帽中十六座迷你舞台垫上暗绒绒毯，聚光灯下的每一幕回忆都清澈如初。',
  '灵链谐音诗 · 灯塔：黄铜踏板嵌上金边底座，灵链金星在海风里一唱一和，替你推开远方的信号臂。',
  '灵链谐音诗 · 钟楼：上升气流旋开暖金风圈，拾光沿着缀满金星的丝线轻盈扶摇，点亮高塔诗灯。',
  '灵链谐音诗 · 黎明桥：双翼邮徽、灵链金星与橘奶邮差猫的红领巾连成一线，在破晓桥头奏响第 130 章晨曲。',
]);

/** getSpiritTetherHarmonicVerse：根据查询条件与状态安全解析并返回目标数据。 */
export function getSpiritTetherHarmonicVerse(chapterIndex = 0) {
  const idx = Math.max(0, Math.min(SPIRIT_TETHER_HARMONIC_VERSES.length - 1, Math.floor(Number(chapterIndex) || 0)));
  return SPIRIT_TETHER_HARMONIC_VERSES[idx];
}

export const GOLDEN_BADGE_POSTMASTER_RANKS = Object.freeze([
  Object.freeze({
    id: 'golden-badge-grand-postmaster',
    rank: '百卅金徽总邮长',
    motto: '百卅勋阶：阿拾额前的黄铜双翼邮徽、灵链滑行金星与十节礼盒暗绒金环交织成章，整座梦境皆清晰温润。',
  }),
  Object.freeze({
    id: 'golden-badge-envoy',
    rank: '羽章映月掌灯使',
    motto: '百卅勋阶：无论是帽中绒台还是机关踏板金边，每一处谜题与信物都在夜色中熠熠生辉。',
  }),
  Object.freeze({
    id: 'golden-badge-courier',
    rank: '金丝连心寻信官',
    motto: '百卅勋阶：灵链上流转的双子金星珠连接着阿拾与拾光，让每次开盖远望都充满温暖回响。',
  }),
  Object.freeze({
    id: 'golden-badge-apprentice',
    rank: '初佩羽徽见习邮差',
    motto: '百卅勋阶：日常邮差帽檐已别上闪亮的黄铜双翼邮徽，伴你精神抖擞地踏上送信旅途。',
  }),
]);

/** getGoldenBadgePostmasterRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getGoldenBadgePostmasterRank({ completedChapters = 0, memories = 0, stars = 0, outfitCount = 0 } = {}) {
  const cc = Math.max(0, Math.floor(Number(completedChapters) || 0));
  const mm = Math.max(0, Math.floor(Number(memories) || 0));
  const st = Math.max(0, Math.floor(Number(stars) || 0));
  const oc = Math.max(0, Math.floor(Number(outfitCount) || 0));
  if (cc >= 6 && (mm >= 15 || st >= 15)) return GOLDEN_BADGE_POSTMASTER_RANKS[0];
  if (cc >= 3 || mm >= 9 || oc >= 4) return GOLDEN_BADGE_POSTMASTER_RANKS[1];
  if (cc >= 1 || mm >= 2 || st >= 2) return GOLDEN_BADGE_POSTMASTER_RANKS[2];
  return GOLDEN_BADGE_POSTMASTER_RANKS[3];
}

// v131.0.0: Rucksack Lantern Chronicles, Spirit Veil Curtain Odes & Wayfarer Lantern Bearer Ranks
export const RUCKSACK_LANTERN_CHRONICLES = Object.freeze([
  '行囊提灯记 · 夜站：阿拾焦糖皮背囊侧畔新挂了一盏黄铜小提灯，迈步时琥珀火苗一晃一晃，把身后铁轨照得暖融融。',
  '行囊提灯记 · 温室：深渊边缘的警示牌垫上了暗绒底座，背囊小提灯与叶片露珠一唱一和，再深的树影也绊不住脚步。',
  '行囊提灯记 · 月镜：每道灵帷幕帘脚下都铺开了暖金门槛，当谜灯点亮时，上升的晨星火花像在欢迎归来的信使。',
  '行囊提灯记 · 灯塔：钟摆与巡游机关外圈亮起醒目的绯红与冰蓝光环，哪怕海雾翻涌也能从容跃过。',
  '行囊提灯记 · 钟楼：蓝页鲸头顶旋起双层暖金书签星环，背囊提灯在齿轮高处摇出清脆微光。',
  '行囊提灯记 · 黎明桥：行囊小提灯陪你走完最后一程夜路，在桥头与升起的朝阳轻轻碰了个满怀。',
]);

/** getRucksackLanternChronicle：根据查询条件与状态安全解析并返回目标数据。 */
export function getRucksackLanternChronicle(chapterIndex = 0) {
  const idx = Math.max(0, Math.min(RUCKSACK_LANTERN_CHRONICLES.length - 1, Math.floor(Number(chapterIndex) || 0)));
  return RUCKSACK_LANTERN_CHRONICLES[idx];
}

export const SPIRIT_VEIL_CURTAIN_ODES = Object.freeze([
  '灵帷启幕辞 · 壹：金丝帷杆下的门槛光环静静守候，只待一缕诗意便为你掀开天鹅绒夜幕。',
  '灵帷启幕辞 · 贰：帷幕开启时升腾的双子晨星，是旧时光向勇敢叩门人献上的掌声。',
  '灵帷启幕辞 · 叁：不必担心前方幽暗，每一扇灵帷脚下的暖金光圈都已标好通往黎明的台步。',
]);

/** getSpiritVeilCurtainOde：根据查询条件与状态安全解析并返回目标数据。 */
export function getSpiritVeilCurtainOde(index = 0) {
  const idx = Math.abs(Math.floor(Number(index) || 0)) % SPIRIT_VEIL_CURTAIN_ODES.length;
  return SPIRIT_VEIL_CURTAIN_ODES[idx];
}

export const WAYFARER_LANTERN_BEARER_RANKS = Object.freeze([
  Object.freeze({
    id: 'wayfarer-lantern-grand-bearer',
    rank: '提灯掀帷掌梦使',
    motto: '提灯勋阶：背囊黄铜小提灯、灵帷暖金门槛与全关卡高对比警示光环悉数点亮，夜行千里亦如白昼般从容清晰。',
  }),
  Object.freeze({
    id: 'wayfarer-lantern-warden',
    rank: '金槛映夜巡礼官',
    motto: '提灯勋阶：每道开启的灵帷都升起金色星火，陪伴阿拾与橘奶邮差猫稳稳跨过重重谜题。',
  }),
  Object.freeze({
    id: 'wayfarer-lantern-courier',
    rank: '暖灯随囊寻信使',
    motto: '提灯勋阶：焦糖行囊侧畔的琥珀小提灯随步伐轻晃，在幽深章节背景中勾勒出温暖背影。',
  }),
  Object.freeze({
    id: 'wayfarer-lantern-novice',
    rank: '初挂行灯见习生',
    motto: '提灯勋阶：阿拾已将黄铜小提灯挂上邮差背囊，照亮脚下每一块石板与栈桥。',
  }),
]);

/** getWayfarerLanternBearerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getWayfarerLanternBearerRank({ completedChapters = 0, solvedRiddles = 0, memories = 0, stars = 0 } = {}) {
  const cc = Math.max(0, Math.floor(Number(completedChapters) || 0));
  const sr = Math.max(0, Math.floor(Number(solvedRiddles) || 0));
  const mm = Math.max(0, Math.floor(Number(memories) || 0));
  const st = Math.max(0, Math.floor(Number(stars) || 0));
  if (cc >= 6 && (sr >= 10 || mm >= 15 || st >= 15)) return WAYFARER_LANTERN_BEARER_RANKS[0];
  if (cc >= 3 || sr >= 5 || mm >= 8) return WAYFARER_LANTERN_BEARER_RANKS[1];
  if (cc >= 1 || sr >= 1 || mm >= 2) return WAYFARER_LANTERN_BEARER_RANKS[2];
  return WAYFARER_LANTERN_BEARER_RANKS[3];
}

// v132.0.0: Story-Friend Lantern Tales, Lit Poem-Lantern Sonnets & Poem-Spark Chronicler Ranks
export const STORY_FRIEND_LANTERN_TALES = Object.freeze({
  moth: '挚友星冠志 · 月蛾信使：月蛾站长的绒帽上方旋起了暖金领航星圈，触角金铃与双翼月斑在夜站与剧场里格外温润敞亮。',
  keeper: '挚友星冠志 · 守钟灯匠：守钟人的高礼帽顶新增发条晨星金环，怀表微光与手中提灯把潮声与钟塔映得层次分明。',
  whale: '挚友星冠志 · 蓝页鲸：蓝页鲸额前的双层暖金书签光环轻轻荡漾，替每一位翻开旧信的旅人照亮字里行间。',
});

/** getStoryFriendLanternTale：根据查询条件与状态安全解析并返回目标数据。 */
export function getStoryFriendLanternTale(motif = 'moth') {
  return STORY_FRIEND_LANTERN_TALES[motif] || STORY_FRIEND_LANTERN_TALES.moth;
}

export const LIT_POEM_LANTERN_SONNETS = Object.freeze([
  '诗灯星火吟 · 夜站：第一盏谜语诗灯点亮时，两颗金色诗韵星火自灯冠盘旋升起，与月蛾站长的帽顶金环遥相致意。',
  '诗灯星火吟 · 温室：玻璃花房的花台垫上了暗绒金边，诗灯升起的星火落在初绽的晨花瓣尖，暖意融融。',
  '诗灯星火吟 · 月镜：每枚记忆信物脚下都铺开了暗绒金环，诗灯星火在镜廊两侧映出成双的璀璨诗行。',
  '诗灯星火吟 · 灯塔：海雾挡不住点亮的诗灯，盘旋而上的金色星火像归航信标一样稳稳引路。',
  '诗灯星火吟 · 钟楼：守钟灯匠的发条金环与诗灯升星同频转动，把整座钟塔谱写成发光的乐章。',
  '诗灯星火吟 · 黎明桥：六章诗灯的金色星火汇聚桥头，将每一封未寄出的心声化作漫天朝霞。',
]);

/** getLitPoemLanternSonnet：根据查询条件与状态安全解析并返回目标数据。 */
export function getLitPoemLanternSonnet(chapterIndex = 0) {
  const idx = Math.max(0, Math.min(LIT_POEM_LANTERN_SONNETS.length - 1, Math.floor(Number(chapterIndex) || 0)));
  return LIT_POEM_LANTERN_SONNETS[idx];
}

export const POEM_SPARK_CHRONICLER_RANKS = Object.freeze([
  Object.freeze({
    id: 'poem-spark-grand-chronicler',
    rank: '诗灯星火大司书',
    motto: '诗火勋阶：六章诗灯升星、记忆信物暗绒金环与三位挚友的暖金星冠交织成诗，整卷夜旅字字生辉。',
  }),
  Object.freeze({
    id: 'poem-spark-envoy',
    rank: '月蛾守钟同行使',
    motto: '诗火勋阶：月蛾站长、守钟灯匠与蓝页鲸皆已点亮头顶暖金星圈，在旅途各站温暖迎候。',
  }),
  Object.freeze({
    id: 'poem-spark-seeker',
    rank: '金穗映花寻章官',
    motto: '诗火勋阶：温室花台与各章记忆碎片均已衬上暗绒金边，微光流转一目了然。',
  }),
  Object.freeze({
    id: 'poem-spark-novice',
    rank: '初燃诗星见习生',
    motto: '诗火勋阶：点亮第一盏诗灯即可望见盘旋升起的金色星火，为你记录沿途诗意。',
  }),
]);

/** getPoemSparkChroniclerRank：根据查询条件与状态安全解析并返回目标数据。 */
export function getPoemSparkChroniclerRank({ completedChapters = 0, solvedRiddles = 0, memories = 0, stars = 0 } = {}) {
  const cc = Math.max(0, Math.floor(Number(completedChapters) || 0));
  const sr = Math.max(0, Math.floor(Number(solvedRiddles) || 0));
  const mm = Math.max(0, Math.floor(Number(memories) || 0));
  const st = Math.max(0, Math.floor(Number(stars) || 0));
  if (cc >= 6 && (sr >= 10 || mm >= 15 || st >= 15)) return POEM_SPARK_CHRONICLER_RANKS[0];
  if (cc >= 3 || sr >= 5 || mm >= 8) return POEM_SPARK_CHRONICLER_RANKS[1];
  if (cc >= 1 || sr >= 1 || mm >= 2) return POEM_SPARK_CHRONICLER_RANKS[2];
  return POEM_SPARK_CHRONICLER_RANKS[3];
}







export const DAWN_POSTMAN_V135_CHRONICLES = Object.freeze([
  { chapterId: "platform", title: "第一封晨星快件 · 汽笛与白金大檐帽", note: "阿拾扶正红白金徽邮差帽，绯红围巾在靛蓝夜风里扬起两道火苗——原来寄往明天的头班车，一直在等他亲自吹响哨音。" },
  { chapterId: "greenhouse", title: "第二封晨星快件 · 湛蓝玻璃穹顶下的花期", note: "倒流的星雨穿过蓝宝石玻璃拱廊，拾光捧稳金色花种，橘球蹲在冰蓝石阶旁轻摇铜铃，替迟来的约定守住一扇朝上的天窗。" },
  { chapterId: "theater", title: "第三封晨星快件 · 纸月亮与最后一排", note: "当深海夜幕降下，白金礼服在追光里格外醒目；不必演完无瑕的剧本，那句轻轻的“我想回家”就是最好的谢幕词。" },
  { chapterId: "library", title: "第四封晨星快件 · 鲸落书页间的微光", note: "蓝页托起泛着珍珠光泽的旧书卷，阿拾把散落的页码一一夹回红莓邮包，让被遗忘的名字重新浮出深蓝星海。" },
  { chapterId: "coast", title: "第五封晨星快件 · 潮声停摆的第四秒", note: "海风吹拂香槟金色的额发與绯红飘带，橘球踩着冰青礁石引路——停下的钟摆不是终点，而是给告别留出的拥抱。" },
  { chapterId: "post", title: "第六封晨星快件 · 黎明邮局的第一缕金辉", note: "六枚星戳齐聚，白金邮差阿拾与金辉拾光并肩推开黎明邮局大门：寄给明天的信，终于抵达今天。" },
]);

/** getDawnPostmanV135Chronicle：根据查询条件与状态安全解析并返回目标数据。 */
export function getDawnPostmanV135Chronicle(chapterIndex = 0) {
  const idx = Math.max(0, Math.min(DAWN_POSTMAN_V135_CHRONICLES.length - 1, Number(chapterIndex) | 0));
  return DAWN_POSTMAN_V135_CHRONICLES[idx];
}

export const NPC_REPLY_POSTCARDS = Object.freeze([
  Object.freeze({
    chapterId: 'platform',
    sender: '月蛾站长 · 绒绒',
    stamp: '苔灯首班车戳',
    reply: '阿拾：去程票的齿孔我已经替你收进剪票匣啦。下回听见汽笛别慌，站台第三盏灯永远替晚到的人亮着。',
  }),
  Object.freeze({
    chapterId: 'greenhouse',
    sender: '守夜人 · 归先生',
    stamp: '倒流花房露戳',
    reply: '阿拾：那只旧靴子里的晨花今早又长高了一寸。错过的季节不必追赶，肯低头浇水的人，总能等来第二场春天。',
  }),
  Object.freeze({
    chapterId: 'theater',
    sender: '借月剧场 · 小满',
    stamp: '纸月谢幕银戳',
    reply: '阿拾：谢谢你替我把最后一排的月亮借回来。我不再背别人的台词了——今晚的谢幕鞠躬，只献给敢说真话的自己。',
  }),
  Object.freeze({
    chapterId: 'library',
    sender: '书馆守鲸 · 蓝页',
    stamp: '深海藏书金戳',
    reply: '阿拾：散落的页码已经游回书脊。被世界轻轻合上的名字并没有消失，只要还有人翻开借阅卡，它们就会发光。',
  }),
  Object.freeze({
    chapterId: 'coast',
    sender: '守钟匠 · 归先生',
    stamp: '潮汐停摆星戳',
    reply: '阿拾：我把怀表拨回了海风吹起的那一秒。时间从来不是催促离别的钟锤，而是把珍重一寸寸刻进礁石的潮声。',
  }),
  Object.freeze({
    chapterId: 'post',
    sender: '黎明邮局 · 明天的阿拾',
    stamp: '破晓头等金戳',
    reply: '给昨夜赶路的我：白金大檐帽没有歪，拾光与橘球也在身边。谢谢你穿过漫长靛蓝夜色，把今天亲手送到我掌心。',
  }),
]);

/** getNpcReplyPostcard：根据查询条件与状态安全解析并返回目标数据。 */
export function getNpcReplyPostcard(chapterIndex = 0) {
  const idx = Math.max(0, Math.min(NPC_REPLY_POSTCARDS.length - 1, Number(chapterIndex) | 0));
  return NPC_REPLY_POSTCARDS[idx];
}


// v137.0.0: 6-Chapter Companion Night Talks & 10-Festival Envoy Gift Notes
export const COMPANION_NIGHT_TALKS = Object.freeze([
  '旅途夜话 · 阿拾摸了摸帽檐上的双翼邮徽，拾光把暖光拢在车票边：「第一站的汽笛已经响过，我们慢慢走也不会误车。」',
  '旅途夜话 · 橘球把毛茸茸的下巴搁在白金邮包上，陪拾光数着玻璃穹顶倒飞的蓝宝石雨滴。',
  '旅途夜话 · 舞台追光歇在绒幕旁，阿拾把红围巾理平：「不用背别人的台词，做自己就已经很好看。」',
  '旅途夜话 · 蓝页鲸在深蓝书架间轻轻打了个星光哈欠，替你们守着刚才读到一半的那一页。',
  '旅途夜话 · 海风拂过香槟金色的额发，归先生的怀表在远处滴答轻响，替休息的旅人留住海平面的微光。',
  '旅途夜话 · 黎明邮局的红白门楣就在前方，拾光与橘球一左一右靠着你：「歇够了，我们就去敲响今天的大门。」',
]);

/** getCompanionNightTalk：根据查询条件与状态安全解析并返回目标数据。 */
export function getCompanionNightTalk(chapterIndex = 0) {
  const idx = Math.max(0, Math.min(COMPANION_NIGHT_TALKS.length - 1, Number(chapterIndex) | 0));
  return COMPANION_NIGHT_TALKS[idx];
}

export const FESTIVAL_ENVOY_GIFT_NOTES = Object.freeze({
  halloween: '使者礼签 · 南瓜东道主：「糖果灯替怕黑的小念头留了门，甜味够撑到天亮。」',
  thanksgiving: '使者礼签 · 烘焙师栗栗：「热汤木勺盛着秋夜的暖气，走远了也别忘了按时吃饭。」',
  christmas: '使者礼签 · 圣诞邮差鹿：「绯红雪铃一摇就会响，风雪再大也不会弄丢同伴。」',
  newyear: '使者礼签 · 守岁司钟熊：「新岁发条已经替你上好第一格，迈出去的每一步都算数。」',
  spring: '使者礼签 · 迎春小年：「红鼓敲响三声暖雷，愿你今年收到的每封信都是好消息。」',
  lantern: '使者礼签 · 提灯玉兔：「纸兔灯里藏着桂花元宵香，弯路尽头一定有灯等你。」',
  valentine: '使者礼签 · 玫瑰信使：「这枚火漆章先盖给你自己——先喜欢自己，再去喜欢世界。」',
  dragonboat: '使者礼签 · 龙舟鼓手：「五彩丝绳系在腕间，顺风逆水都有同伴替你稳住船头。」',
  qixi: '使者礼签 · 银汉星官：「双生云铃隔着星海也能应答，真心的挂念从不嫌路长。」',
  midautumn: '使者礼签 · 桂月掌柜：「满月金桂圆饼分你一半，无论走到哪一站都算团圆。」',
});

/** getFestivalEnvoyGiftNote：根据查询条件与状态安全解析并返回目标数据。 */
export function getFestivalEnvoyGiftNote(festivalId = '') {
  return FESTIVAL_ENVOY_GIFT_NOTES[String(festivalId || '').trim()] || '';
}


// v138.0.0: 六幕站台发车广播与十二份失物物主亲笔附言（精炼无重复叙事）
export const STATION_DEPARTURE_BROADCASTS = Object.freeze([
  '站台广播 · 第零月台：开往「倒流温室」的首班星光列车即将检票，请带好未寄出的信与不怕慢的勇气。',
  '温室广播 · 玻璃穹顶：逆雨花房今日天窗已开，请让拾光替高处沉睡的花苞捎去第一束暖光。',
  '剧场广播 · 月光前厅：借月剧场即将拉开深蓝丝绒大幕，最后一排永远为愿意说真话的旅人留座。',
  '书库广播 · 深海阅览室：鲸落图书馆夜间航道畅通，请轻翻书页，唤醒暂存在鲸腹里的温柔名字。',
  '海岸广播 · 潮汐钟塔：海崖风浪正在退潮，与拾光默契停驻钟摆，一秒钟也足够跨过漫长昨天。',
  '邮局广播 · 破晓总站：终点站「黎明邮局」已在前方亮起金辉，请将整夜收集的星光亲手投向明天。',
]);

/** 根据章节索引返回对应的站台候车广播文案；越界索引安全钳制到有效章节范围。 */
export function getStationDepartureBroadcast(chapterIndex = 0) {
  const idx = Math.max(0, Math.min(STATION_DEPARTURE_BROADCASTS.length - 1, Number(chapterIndex) | 0));
  return STATION_DEPARTURE_BROADCASTS[idx];
}

export const LOST_CASE_CLAIMANT_WHISPERS = Object.freeze({
  'lost-station-01': Object.freeze([
    '物主附言 · 绒绒：「检票钳剪下星孔的那一刻，我就知道这张回程票一定能追上它的主人。」',
    '物主附言 · 归先生：「替小满留好的那张末班票回来了，站台风铃终于不用再空响一整晚。」',
  ]),
  'lost-halloween-01': Object.freeze([
    '物主附言 · 小蝙蝠：「薄荷糖罐一摇就叮当响，以后夜巡再也不怕巷口黑漆漆啦！」',
    '物主附言 · 提灯小兔：「原来南瓜先生偷偷多塞了两颗橘子糖，甜味一直暖到了耳朵尖。」',
  ]),
  'lost-valentine-01': Object.freeze([
    '物主附言 · 折纸鹤阿翎：「穿过帷幕捎来的那句谢谢，我已经折进翅膀最靠近心口的地方。」',
    '物主附言 · 阿拾：「替同伴稳稳站住踏板本就是邮差的本分，没想到自己也收到了一封红心回信。」',
  ]),
  'lost-greenhouse-01': Object.freeze([
    '物主附言 · 小芽园丁：「向阳格与遮荫格一对准，种子在布袋里就迫不及待冒出了绿尖尖！」',
    '物主附言 · 伞盖蘑菇：「雨滴顺着菌褶唱起歌，走散的花种今晚都能睡在暖融融的泥土里。」',
  ]),
  'lost-library-01': Object.freeze([
    '物主附言 · 蓝页鲸：「四拍星铃旋律一合上，整排深海书架都跟着轻轻哼起了摇篮曲。」',
    '物主附言 · 绒绒：「夹在乐谱里的夜巡节拍找回来啦，剧场谢幕曲终于不再缺最后一个音符。」',
  ]),
  'lost-thanksgiving-01': Object.freeze([
    '物主附言 · 烘焙师栗栗：「座位卡一摆正，烤南瓜浓汤的香气刚好飘到每一位老朋友面前！」',
    '物主附言 · 归先生：「挨着热茶壶的留座太贴心了，这个秋夜的团圆席没有落下任何一个人。」',
  ]),
});

/** 根据失物案卷 ID 与物证组序号返回物主认领后的专属附言；无匹配时安全返回空字符串。 */
export function getLostCaseClaimantWhisper(caseId = '', variantIndex = 0) {
  const list = LOST_CASE_CLAIMANT_WHISPERS[String(caseId || '').trim()];
  if (!Array.isArray(list)) return '';
  const idx = Number(variantIndex) | 0;
  return (idx >= 0 && idx < list.length) ? list[idx] : '';
}

// v139.0.0: 十佳节长街灯会广播与六幕邮包信物掌心回响（精炼不堆叠）
export const FESTIVAL_STREET_BROADCASTS = Object.freeze({
  halloween: '长街广播 · 万圣糖灯夜：古巷南瓜灯已全线点亮，提着糖篮的小念头随时可以敲门讨糖。',
  thanksgiving: '长街广播 · 秋收长桌夜：烘焙坊的烤栗子与热汤正在出锅，长桌中央已为远客留好热茶。',
  christmas: '长街广播 · 初雪铜铃夜：风雪邮路畅通无阻，壁炉边的红绒礼盒正等着认领它的主人。',
  newyear: '长街广播 · 守岁钟楼夜：跨年大钟已上紧发条，愿零点第一声钟鸣陪你迈出轻快新年步。',
  spring: '长街广播 · 迎春鼓巷夜：红灯笼沿着屋檐一路亮到街尾，小年兽正跟着春鼓节拍迎客。',
  lantern: '长街广播 · 花市灯谜夜：满街纸兔花灯摇曳生辉，每一盏灯谜背后都藏着团圆甜香。',
  valentine: '长街广播 · 玫瑰邮亭夜：双翼信封已备妥金红火漆，愿每一份真挚心意都能稳稳投递。',
  dragonboat: '长街广播 · 江风竞渡夜：码头彩旗迎风舒展，顺流鼓点正护送每一叶小舟轻快靠岸。',
  qixi: '长街广播 · 银汉星桥夜：喜鹊已在云端搭起星光长桥，隔岸相望的挂念今夜终会相逢。',
  midautumn: '长街广播 · 桂影满月夜：月台金桂清香扑鼻，抬头望见的那轮圆月正陪你同行。',
});

/** 根据节日 ID 返回对应的长街灯会广播文案；无匹配时返回空字符串。 */
export function getFestivalStreetBroadcast(festivalId = '') {
  return FESTIVAL_STREET_BROADCASTS[String(festivalId || '').trim()] || '';
}

export const KEEPSAKE_TOUCH_ECHOES = Object.freeze([
  '掌心回响 · 风铃钥匙在指尖叮当一响：站台第三盏暖灯今晚依然替你亮着。',
  '掌心回响 · 青芽瓶里的嫩叶轻轻舒展：耐心浇灌的心愿，已经迎着天窗开出了花。',
  '掌心回响 · 借月镜映出一抹温润金辉：不必扮演别人，真诚登台的你本身就在发光。',
  '掌心回响 · 留白书签泛起深海星芒：被妥善珍藏的昨天，正陪你从容翻开下一页。',
  '掌心回响 · 停摆怀表贴着掌心轻跳一格：海风已经吹散遗憾，每一秒都在朝前走。',
  '掌心回响 · 黎明邮票浮现暖金小太阳：给明天的那封信，如今正稳稳握在你自己手里。',
]);

/** 根据章节索引返回邮包信物的掌心轻触回响文案；越界输入返回空字符串。 */
export function getKeepsakeTouchEcho(chapterIndex = 0) {
  const idx = Number(chapterIndex);
  if (!Number.isInteger(idx) || idx < 0 || idx >= KEEPSAKE_TOUCH_ECHOES.length) return '';
  return KEEPSAKE_TOUCH_ECHOES[idx] || '';
}

// v140.0.0: 十六幕帽盒八音盒发条轻旋回音（点击发条旋钮时浮现单行清脆回响，零常驻堆叠）
export const CAP_MUSICBOX_WINDUP_ECHOES = Object.freeze({
  'story-0': '发条回音 · 黄铜小火车咔哒转过半圈，检票铃替第一声“你好”敲响了准点清音。',
  'story-1': '发条回音 · 温室天窗下的微缩露珠叮咚落进陶盆，慢半拍的嫩芽在琴齿间轻轻舒展。',
  'story-2': '发条回音 · 丝绒拱门的折镜转出暖金追光，纸月亮替最后一排奏响了温柔谢幕曲。',
  'story-3': '发条回音 · 蓝页小鲸驮着书页缓缓巡游，八音梳齿拨出深海潮声般的安眠琶音。',
  'story-4': '发条回音 · 潮汐怀表的擒纵轮轻快咬合，停驻的海湾小船顺着节拍扬起归帆。',
  'story-5': '发条回音 · 破晓邮亭铜顶折射出第一缕金芒，寄往明天的信封随发条清响轻轻起飞。',
  halloween: '发条回音 · 南瓜灯帽里的琥珀烛芯跳起圆舞，薄荷糖罐随着八音节拍叮当作响。',
  thanksgiving: '发条回音 · 香樟木长桌上的热汤盅泛起暖香，每一声琴音都在替未说出口的感谢留座。',
  christmas: '发条回音 · 松枝下的成对黄铜雪铃清脆合鸣，走散的善意在壁炉暖光里安稳团圆。',
  newyear: '发条回音 · 鎏金星芒礼花在最高处定格旋转，零点第一串八音和弦写满崭新期许。',
  spring: '发条回音 · 朱漆迎春小鼓与八音簧片一唱一和，檐角红灯笼顺着春风次第点亮。',
  lantern: '发条回音 · 糯白玉兔花灯轻轻竖起长耳，桂花甜香伴着花街灯影在展台流转。',
  valentine: '发条回音 · 双翼玫瑰信封乘着琴音轻盈盘旋，不必张扬的心意自有温柔回响。',
  dragonboat: '发条回音 · 竹影龙舟顺着清脆鼓点破浪前行，五彩丝绦在星光水波间稳稳护航。',
  qixi: '发条回音 · 银汉鹊桥两端的金星随发条靠拢，隔河相望的挂念化作清澈星音。',
  midautumn: '发条回音 · 金桂圆月映亮雕花礼台，远与近的月色在这一圈旋律里拼成圆满。',
});

/** 根据脑洞剧场场景 ID 返回八音盒发条轻旋回音文案；无匹配时安全返回空字符串。 */
export function getCapMusicboxWindupEcho(sceneId = '') {
  return CAP_MUSICBOX_WINDUP_ECHOES[String(sceneId || '').trim()] || '';
}

// v141.0.0: 十二袭星裳试衣镜轻旋絮语（点击 3D 试衣台“转身”按钮时单行浮现背影针脚与邮包细节，零常驻堆叠）
export const WARDROBE_MIRROR_TWIRL_WHISPERS = Object.freeze({
  auto: '镜前转身 · 四季邮差披肩随步轻扬，黄铜邮包扣与晨星领针在背影里一齐发亮。',
  halloween: '镜前转身 · 星夜紫斗篷后摆绣着微笑南瓜暗纹，转身时糖果铃铛轻轻叩响。',
  thanksgiving: '镜前转身 · 枫糖绒领背后别着烤麦穗胸针，连披风褶皱都藏着热汤般的暖意。',
  christmas: '镜前转身 · 绯红风雪大衣后腰系着初雪白绒球，转身便扬起一串清脆铜铃音。',
  newyear: '镜前转身 · 鎏金零点时针顺着披风后背指向晨曦，每转半圈都像翻开崭新一页。',
  spring: '镜前转身 · 朱红迎春披肩背后的同心流苏欢快跃动，把新岁鼓点轻轻甩在风里。',
  lantern: '镜前转身 · 暖杏灯纱后摆映出小巧纸兔剪影，转身时宛如提着一轮满月同行。',
  valentine: '镜前转身 · 玫瑰翻领背后藏着火漆爱心暗扣，提醒你把温柔也留一份给自己。',
  dragonboat: '镜前转身 · 五彩丝绦在劲装后背结成护航同心结，迎风转身时格外利落精神。',
  qixi: '镜前转身 · 银汉星纱随转身漾开双星流光，衣摆背面隐约浮现鹊桥相逢的波纹。',
  midautumn: '镜前转身 · 月白长衫后背缀满金桂暗绣，转身之间仿佛抖落一地清甜月华。',
  starlight: '镜前转身 · 黎明星河羽翼在背后舒展成双生光弧，连橘球都仰头追着星屑转圈。',
});

/** 根据衣橱装扮 ID 返回 3D 试衣台轻旋转身时的单行针脚絮语；未知装扮回退至默认邮差行装。 */
export function getWardrobeMirrorTwirlWhisper(outfitId = 'auto') {
  const key = String(outfitId || 'auto').trim();
  return WARDROBE_MIRROR_TWIRL_WHISPERS[key] || WARDROBE_MIRROR_TWIRL_WHISPERS.auto;
}

// v142.0.0: 十二幕物归原主重逢回响（点击脑洞画册已解开的物证微缩插画时重播动画并浮现单行回音，零常驻堆叠）
export const LOST_ENCORE_REPLAY_ECHOES = Object.freeze({
  'lost-station-01:0': '重逢回响 · 末班小火车喷出奶白蒸汽停稳站台，检票铃替守候的归人敲响了团圆拍点。',
  'lost-station-01:1': '重逢回响 · 站台木长椅上的回程信封轻轻晃动，晚风终于把迟到的车票吹回了衣袋。',
  'lost-halloween-01:0': '重逢回响 · 琉璃糖罐盖子叮当掀开，暖橙甜糖跃过星夜弧线落进小椅子上的礼盒里。',
  'lost-halloween-01:1': '重逢回响 · 绯红糖篮接住飞来的薄荷糖，怕黑的小客人抱着满怀甜香弯起了眼睛。',
  'lost-valentine-01:0': '重逢回响 · 双扇折窗伴着星光推开，邮筒里的玫瑰回信正替羞怯的心意轻轻招手。',
  'lost-valentine-01:1': '重逢回响 · 窗台上的小信箱掀起暖白顶盖，半枚火漆印章在晨风里拼成了完整的心。',
  'lost-greenhouse-01:0': '重逢回响 · 温室蓝玻璃窗迎风舒展，暖杏陶盆里的嫩芽顺着阳光开出五瓣绯红小花。',
  'lost-greenhouse-01:1': '重逢回响 · 花房窗扇轻启，陶盆旁撑起一把遮雨的红伞菇，替慢半拍的种子留住了暖意。',
  'lost-library-01:0': '重逢回响 · 朱红精装乐谱缓缓摊开，四枚金边圆章音符循着海潮节拍轻盈升起。',
  'lost-library-01:1': '重逢回响 · 鲸落书页间浮起四枚星蓝方笺，失落已久的旋律重新在穹顶下温柔合鸣。',
  'lost-thanksgiving-01:0': '重逢回响 · 团圆长桌正中的金木椅稳稳落座，热汤腾起的白雾与飘落的金叶撞了个满怀。',
  'lost-thanksgiving-01:1': '重逢回响 · 蕾丝桌布中央盛满金灿灿的浓汤，桌角那封感谢信正替远客温着留座的灯火。',
});

/** 根据失物招领案件 ID 与物证组序号（0 或 1）返回重播重逢插画时的单行回响文案。 */
export function getLostEncoreReplayEcho(caseId = '', variantIndex = 0) {
  const key = `${String(caseId || '').trim()}:${Number(variantIndex)}`;
  return LOST_ENCORE_REPLAY_ECHOES[key] || '';
}

// v143.0.0: 六位同行挚友名片轻触回响与六枚旅途邮戳盖印清音（点击或键盘激活手账卡片时浮现单行回音，零常驻堆叠）
export const COMPANION_BOND_TOUCH_ECHOES = Object.freeze({
  ashi: '同行回音 · 阿拾扶正白金邮差帽檐：「别担心路长，每一封还没拆开的信都有我们在前面接应。」',
  light: '同行回音 · 拾光系紧绯红围巾转了个圈：「只要你掀开天窗喊我，多高的诗灯我都替你去点亮！」',
  moth: '同行回音 · 绒绒晃了晃黄铜棱镜提灯：「站台长椅和剧场后排都留好暖光啦，累了随时来歇脚。」',
  keeper: '同行回音 · 归先生轻抚重新走动的怀表：「花开与潮涨都不必赶时间，慢慢走反而看得清晨光。」',
  moss_cat: '同行回音 · 橘球摇响颈间小金铃蹭了蹭邮包：「喵呜！四叶草邮票和热烘烘的小肉垫都随时待命！」',
  whale: '同行回音 · 蓝页托起泛着星辉的书签尾鳍：「深海书架替你留着最安静的一格，想读哪一页都行。」',
});

/** 根据同行挚友羁绊 ID 返回手账名片轻触时的单行同行回响文案；未知 ID 安全返回空字符串。 */
export function getCompanionBondTouchEcho(bondId = '') {
  return COMPANION_BOND_TOUCH_ECHOES[String(bondId || '').trim()] || '';
}

export const STAMP_POSTMARK_CHIMES = Object.freeze({
  first: '邮戳清音 · 「第一封回信」金印轻落：雾港首班列车的汽笛在手账扉页重新清脆回响。',
  gentle: '邮戳清音 · 「骨头很稳」星章闪耀：零次跌落的轻盈步履，连橘球都竖起尾巴为你鼓掌。',
  pages: '邮戳清音 · 「拾光收藏家」火漆微暖：散落夜风的信纸折角已在邮包里拼回温柔形状。',
  constellation: '邮戳清音 · 「半空的星图」银辉流转：沿途摘下的章节晨星正连成指向黎明的航线。',
  letters: '邮戳清音 · 「没有遗失的信」铜章笃定：十八片心声一字不落，所有挂念都已平安签收。',
  tomorrow: '邮戳清音 · 「明天的邮差」日轮生辉：穿过整片星海长夜，第一缕破晓金光正落在你掌心。',
});

/** 根据邮戳 ID 返回手账已获邮戳轻触时的单行盖印清音文案；未知 ID 安全返回空字符串。 */
export function getStampPostmarkChime(stampId = '') {
  return STAMP_POSTMARK_CHIMES[String(stampId || '').trim()] || '';
}

// v144.0.0: 十二盏已解诗灯卡片轻触回音与三色破晓结局天色轻触回响（精简手账卡片内常驻副文案堆叠，点击或按 Enter/Space 单行浮现）
export const RIDDLE_CARD_TOUCH_ECHOES = Object.freeze({
  'platform-0': '灯芯清音 · 站台首灯轻颤：信封折好的那一刻，怕黑的心事就已经坐上了去往远方的列车。',
  'platform-1': '灯芯清音 · 过海铜灯微鸣：阿拾稳住脚跟、拾光穿过帷幕，各展所长便没有越不过的夜海。',
  'greenhouse-0': '灯芯清音 · 裁柳花灯轻摇：二月春风借来金剪，连倒流的雨水都替新叶让开了天窗。',
  'greenhouse-1': '灯芯清音 · 节节高灯生辉：不必一步跨过整片长夜，一寸寸向上生长本身就是春天。',
  'theater-0': '灯芯清音 · 望月台灯柔亮：当台下与台上抬头望见同一轮月亮，未说完的想念便算团圆。',
  'theater-1': '灯芯清音 · 追光银灯轻旋：借来的月光稳稳落在最后一排，真诚登场的每一幕都值得掌声。',
  'library-0': '灯芯清音 · 层楼书灯清响：沿着漂浮书阶再登高一层，昨日的迷雾便化作了开阔星海。',
  'library-1': '灯芯清音 · 留白鲸灯温润：夹一枚书签代替门锁，被珍藏的往事随时欢迎你翻开续写。',
  'coast-0': '灯芯清音 · 潮声航灯轻叹：竹篮虽留不住退潮的海水，并肩看海的温度却永远留在礁石间。',
  'coast-1': '灯芯清音 · 怀表钟灯轻跳：时间最轻的脚步不再催促离别，而是陪你大步走向明朝。',
  'postoffice-0': '灯芯清音 · 门廊邮灯暖亮：这封信寄给整座苏醒的小镇，也寄给每一个认真生活的清晨。',
  'postoffice-1': '灯芯清音 · 破晓金灯合鸣：昨夜的明月与今晨的朝阳并肩成「明」，新的日子正式盖章启程。',
});

/** 根据诗灯谜题 ID 返回手账已解诗灯卡片轻触时的单行灯芯清音；未知 ID 安全返回空字符串。 */
export function getRiddleCardTouchEcho(puzzleId = '') {
  return RIDDLE_CARD_TOUCH_ECHOES[String(puzzleId || '').trim()] || '';
}

export const ENDING_SKY_TOUCH_ECHOES = Object.freeze({
  dawn: '破晓回响 · 「破晓同程」晨风拂过铜顶：阿拾与拾光举起热牛奶向第一班星光列车挥手，新的信封已经出发。',
  tender: '破晓回响 · 「半明微光」淡紫天光漫上窗沿：小鲸替未干透的信压稳折角，慢慢天亮的清晨同样温柔圆满。',
  lanterns: '破晓回响 · 「长夜留灯」长桌暖火彻夜不熄：朋友们围坐分享桂花热茶，替每一个想多歇片刻的旅人留着门。',
});

/** 根据破晓结局天色 ID 返回手账已收存结局卡片轻触时的单行晨光回响；未知 ID 安全返回空字符串。 */
export function getEndingSkyTouchEcho(endingId = '') {
  return ENDING_SKY_TOUCH_ECHOES[String(endingId || '').trim()] || '';
}

// v145.0.0: 十枚佳节纪念物轻触清音与四十八缕脑洞念头轻触回响（精简节日纪念册堆叠副文案，支持点击与 Enter/Space 键盘交互）
export const FESTIVAL_SOUVENIR_TOUCH_CHIMES = Object.freeze({
  halloween: '佳节清音 · 糖果纸轻响，南瓜门廊的暖橘小灯替怕黑的旅人留好了甜薄荷。',
  thanksgiving: '佳节清音 · 香樟木汤勺微暖，栗栗的长桌旁永远为你温着一碗秋夜南瓜汤。',
  christmas: '佳节清音 · 雪夜铜铃叮当三声，走散的礼物与挂念都顺着铃声找到了归途。',
  newyear: '佳节清音 · 鎏金发条轻轻旋动，零点星光把旧岁遗憾温柔折进了崭新日历。',
  spring: '佳节清音 · 朱漆迎春鼓点清脆，害羞的小年兽摇着绒尾送来第一缕春风。',
  lantern: '佳节清音 · 糯白玉兔花灯摇曳桂蜜甜香，替晚归的人把月光一路牵到巷口。',
  valentine: '佳节清音 · 带羽翼的玫瑰火漆章轻落，把好好照顾自己也郑重写进收件栏。',
  dragonboat: '佳节清音 · 五彩同心结系稳船舷，顺水鼓点里每一位同伴都平安并肩靠岸。',
  qixi: '佳节清音 · 银汉双生云铃隔岸轻应，不催脚步的思念自会化作重逢的星桥。',
  midautumn: '佳节清音 · 桂影落在团圆瓷盘边缘，散落四方的月色在这一刻拼成了满月。',
});

/** 根据节日 ID 返回节日收藏纪念物卡片轻触时的单行佳节清音；未知 ID 安全返回空字符串。 */
export function getFestivalSouvenirTouchChime(festivalId = '') {
  return FESTIVAL_SOUVENIR_TOUCH_CHIMES[String(festivalId || '').trim()] || '';
}

export const CAP_THOUGHT_SCENE_WHISPERS = Object.freeze({
  'story-0': ['站台小火车鸣笛启程，第一张去程票已稳稳夹进车窗卡槽。', '生锈检票钳擦亮了星辉，出发前的犹豫也有了靠窗座位。', '雾港灯影随轨道轻晃，拾光替你把这缕勇气收进了帽檐。'],
  'story-1': ['倒流雨滴顺着天窗滑落，陶盆里的嫩芽悄悄探出了第一片叶。', '归先生留下的温水正暖，慢一点发芽也丝毫不耽误春天。', '温室玻璃映出香槟金光晕，给明天留的座位已经开出花苞。'],
  'story-2': ['纸月亮在丝绒幕布后轻轻回旋，忘词的夜晚也收获了暖亮追光。', '最后一排的掌声轻轻响起，真诚登场的每一刻都算数。', '折镜把银辉投向乐池，小满留下的台词在剧场穹顶轻轻回响。'],
  'story-3': ['蓝页轻轻摆动尾鳍，把装不下的心事托成可以自在呼吸的星海。', '朱红金星书签夹稳旧页，被珍藏的往事随时等你翻开续写。', '深海书架亮起温润航标，每一本未读完的梦都有人替你留灯。'],
  'story-4': ['潮汐怀表慢下温柔半拍，海风替胆小的脚步留出了助跑距离。', '港湾航灯映亮停泊小船，退潮带不走并肩看海的余温。', '钟摆与海浪重新合拍，迎向晨光的白帆已经鼓起暖风。'],
  'story-5': ['铜顶邮局的天窗推开晨曦，写给明天的信正顺着金轨滑向邮筒。', '火漆印章盖下破晓日轮，不必把心事锁在头顶，亲手寄出便是黎明。', '晨星邮差整理好红金邮包，新的清晨正在门廊外微笑等候。'],
  halloween: ['南瓜暖灯眨了眨眼，连影子都领到了甜甜的星夜糖果。', '星蓝巫师帽垂下金穗，不敢敲门的小愿望也被温柔请进屋。', '游园小径亮起琥珀烛光，奇装异服的夜晚只有欢笑没有惊吓。'],
  thanksgiving: ['长桌烛光映亮胡桃木盘，没说出口的感谢都化作了热汤白气。', '烘焙麦穗散发暖香，远道而来的朋友一推门便有热茶相迎。', '枫糖色桌旗铺满暖意，留给彼此的空椅终于坐满了团聚。'],
  christmas: ['成对雪铃在壁炉旁轻响，迷路的善意今晚全都挂上了回家门牌。', '初雪落在绯红大衣肩头，礼盒里的星光正暖融融地跳动。', '失物招领处的暖灯彻夜常亮，每一份挂念都在钟声前重逢。'],
  newyear: ['零点纸烟花定格成金星，替新岁的第一步照亮了整片夜空。', '发条钟表精神百倍地轻跳，每一次重新出发都值得举杯庆祝。', '崭新日历翻开雪白扉页，所有美好期待都在晨光里排好了队。'],
  spring: ['软绒鼓槌敲响第一声春雷，屋檐下的红灯笼一盏接一盏醒来。', '小年兽跟着节拍轻轻晃脑，把团圆喜气送进每一扇窗棂。', '朱红流苏随春风飞扬，新岁的暖意已经贴满整条花街。'],
  lantern: ['玉兔花灯竖起长耳朵，替晚归旅人把汤圆甜香一路送到家门。', '花街谜牌次第生辉，抬头望见的每一盏灯都写着平安顺遂。', '桂花蜜色灯芯轻轻跃动，灯火阑珊处一直有人微笑等你。'],
  valentine: ['云白羽翼托起玫瑰信封，不张扬的心意也轻盈落进了掌心。', '半颗心邮戳拼成圆满，记得把自己的名字也写进温柔祝福里。', '微风捎来火漆余温，「我在听」三个字比任何催促都更动人。'],
  dragonboat: ['青竹龙舟乘风破浪，五彩丝绳把整船同伴的默契系得稳稳当当。', '艾草清香拂过船头，慢半拍的念头也能在鼓点里找到节奏。', '顺水波纹映着金星彩标，并肩划桨的夏天满是安康与清凉。'],
  qixi: ['喜鹊衔来银星搭起拱桥，再远的距离也留着随时回望的星路。', '天青流光丝带在夜空轻舞，隔河相望的微光终于温柔相拥。', '双生云铃随银河晚风轻鸣，彼此平安便是世间最好的重逢。'],
  midautumn: ['桂影落在雕花月饼礼台，把散落四方的思念拢成一轮满月。', '清辉漫过小剧场窗沿，远近同望的月光让每一处驿站都算团圆。', '暖金月色盛满瓷盘，与同伴分食的一小块甜香足够温暖整秋。'],
});

/** 根据脑洞剧场场景 ID 与念头序号返回已找回念头轻触时的单行脑洞微光回响；未知入参安全返回空字符串。 */
export function getCapThoughtTouchWhisper(sceneId = '', memoryIndex = 0) {
  const list = CAP_THOUGHT_SCENE_WHISPERS[String(sceneId || '').trim()];
  const idx = Number(memoryIndex);
  if (!Array.isArray(list) || !Number.isInteger(idx) || idx < 0 || idx >= list.length) return '';
  return `脑洞微光 · ${list[idx]}`;
}

// v146.0.0: 十六幕×三阶借景小戏星轨路线轻触清音（精简画册卡片堆叠，点击或按 Enter/Space 单行浮现专属星轨回音）
export const CAP_ROUTE_VARIANT_CHIMES = Object.freeze({
  'story-0': ['站台暖风初演顺轨鸣笛，首盏检票灯已应声点亮。', '月台第二幕道岔轻旋，三缕候车微光稳稳并线。', '雾港终场星轨一气贯通，整座候车室响起准点清铃。'],
  'story-1': ['花房暖风初演拂过藤架，第一滴逆雨甜露落入新盆。', '温室第二幕回响穿过天窗，向阳花床次第舒展嫩叶。', '春雨终场星轨圆满合流，满室玻璃穹顶折射晨金光晕。'],
  'story-2': ['剧场暖风初演拉开绒幕，第一束借月追光落向台心。', '折镜第二幕回响轻转角度，最后一排也映出暖亮星辉。', '谢幕终场星轨照亮全场，纸月亮在掌声里温柔回礼。'],
  'story-3': ['书库暖风初演翻开扉页，蓝页沿着第一条潮声航标领航。', '深海第二幕回响绕过暗礁书架，遗落名字重新浮现微光。', '鲸歌终场星轨连成银河，整座藏书阁点亮不落锁的灯。'],
  'story-4': ['海崖暖风初演合上钟拍，第一座防风航标穿透海雾。', '潮汐第二幕回响借浪借力，停泊小舟稳稳扬起归帆。', '破浪终场星轨直抵灯塔，旧怀表与海平线同频轻鸣。'],
  'story-5': ['邮局暖风初演推开铜门，第一封夜航信笺滑入分拣轨。', '破晓第二幕回响串起六站灯火，万千挂念同向晨光汇聚。', '黎明终场星轨加冕金戳，写给明天的信迎着朝阳启程。'],
  halloween: ['古巷暖风初演点亮糖灯，南瓜礼帽沿着游园小径轻快引路。', '糖罐第二幕回响绕开顽皮影子，薄荷甜香洒满石板街角。', '星夜终场星轨圆满收束，每扇敲响的木门都递出暖糖。'],
  thanksgiving: ['长桌暖风初演端上热汤，第一盏琥珀烛台映亮团圆木椅。', '秋收第二幕回响传递烤栗暖香，远客留座稳稳添满热茶。', '丰年终场星轨环绕全席，未说出口的谢意都在灯下入座。'],
  christmas: ['初雪暖风初演摇响铜铃，第一只红绒礼袜盛满壁炉星火。', '雪夜第二幕回响穿过松枝拱门，走散的礼物盒纷纷归位。', '冬夜终场星轨点亮屋檐，整条风雪邮路回荡清脆铃音。'],
  newyear: ['钟楼暖风初演旋紧发条，第一束跨年星芒跃上夜空高处。', '守岁第二幕回响校准零点刻度，旧岁尘埃化作漫天金屑。', '新元终场星轨璀璨盛放，崭新日历第一页写满晨光。'],
  spring: ['花街暖风初演敲响春鼓，檐角第一串红灯笼迎风醒来。', '迎春第二幕回响舒展同心流苏，小年兽踏着节拍欢快贺岁。', '新雷终场星轨红火贯通，万家窗棂都映出团圆暖色。'],
  lantern: ['灯市暖风初演牵起兔灯，第一道桂花灯谜在桥头生辉。', '上元第二幕回响流转花巷，糯白汤圆甜香伴随月影同行。', '满月终场星轨通明如昼，晚归旅人一步不落地回到巷口。'],
  valentine: ['邮亭暖风初演折好信笺，成对云白羽翼托起第一抹心意。', '玫瑰第二幕回响在半空温柔交会，半枚火漆印章拼成圆满。', '心羽终场星轨轻落掌心，真诚的祝福无需催促自有回音。'],
  dragonboat: ['江岸暖风初演擂响鼓点，青竹龙舟顺着第一道清波起航。', '竞渡第二幕回响系紧五彩丝绦，顺流船桨齐心掠过近岸彩标。', '安康终场星轨直取龙旗，满江夏风送来艾草与薄荷清香。'],
  qixi: ['银汉暖风初演衔来星石，第一座喜鹊桥墩在云端稳稳落定。', '星桥第二幕回响织入天青丝带，隔岸微光沿着轨线悄然靠拢。', '重逢终场星轨横跨夜海，双生云铃在银河中央清脆合鸣。'],
  midautumn: ['桂台暖风初演筛落金桂，第一缕清辉漫过团圆瓷盘边缘。', '秋月第二幕回响铺开银白月华，远近驿站同望一轮澄澈圆月。', '蟾宫终场星轨圆满合璧，散落四方的思念都在今夜团聚。'],
});

/** 根据脑洞剧场场景 ID 与借景路线阶数（0-2）返回轻触时的单行星轨清音；未知入参安全返回空字符串。 */
export function getCapRouteVariantTouchChime(sceneId = '', variantIndex = 0) {
  const list = CAP_ROUTE_VARIANT_CHIMES[String(sceneId || '').trim()];
  const idx = Number(variantIndex);
  if (!Array.isArray(list) || !Number.isInteger(idx) || idx < 0 || idx >= list.length) return '';
  return `星轨清音 · ${list[idx]}`;
}

// v147.0.0: 三幕破晓结局画卷四锚点（阿拾 / 拾光 / 橘球 / 终章信物）轻触耳语与时光徽章轻触清音
export const ENDING_VIGNETTE_HOTSPOT_WHISPERS = Object.freeze({
  dawn: Object.freeze({
    ashi: '阿拾把写给明天的新信稳稳推进朱红邮筒，帽檐金翼映着第一缕朝阳。',
    shiguang: '拾光的新月金胸针闪着晨辉，替脑内剧场挂好“未完待续”的门牌。',
    cat: '橘球摇响珊瑚红领巾上的黄铜小铃，对着远方首班列车轻快喵了一声。',
    keepsake: '朱红金边黎明邮筒轻轻合拢，第一班星光列车正载着回信驶向天亮。',
  }),
  lanterns: Object.freeze({
    ashi: '阿拾掀开温暖的脑洞小剧场，请长桌旁每一位晚归朋友慢慢看戏。',
    shiguang: '拾光守着暖金纸灯轻声微笑，替还没准备出发的人把灯芯拨亮一分。',
    cat: '橘球蜷在长桌脚边打着呼噜，尾巴尖替空椅子守着热茶的温度。',
    keepsake: '留给朋友的空椅旁放着小满的信，随时欢迎下一位旅人入座歇脚。',
  }),
  tender: Object.freeze({
    ashi: '阿拾捧着展开的信笺轻声细读，肩头落满窗沿刚刚抵达的暖杏晨光。',
    shiguang: '拾光安静并肩靠在长椅旁，不催促任何脚步，只陪你读完这一页。',
    cat: '橘球蹲在晨光斜照的木地板上，好奇地望着窗台折纸蓝鲸微微晃动。',
    keepsake: '星蓝折纸小鲸稳稳压住信纸折角，替还没寄出的心意留好晴朗天窗。',
  }),
});

/** 根据结局 ID 与画卷交互锚点返回单行终章画卷耳语；未知入参安全返回空字符串。 */
export function getEndingVignetteHotspotWhisper(endingId = '', hotspotId = '') {
  const group = ENDING_VIGNETTE_HOTSPOT_WHISPERS[String(endingId || '').trim()];
  if (!group) return '';
  const line = group[String(hotspotId || '').trim()];
  return line ? `画卷回音 · ${line}` : '';
}

export const TIME_BADGE_TOUCH_CHIMES = Object.freeze({
  'steady-light': '一路有光 · 每一次安静重来与点亮，都被邮包里的星火认真记下。',
  'night-collector': '星夜收藏家 · 散落四季与六站的微光，已在你的掌心连成整片银河。',
  'halloween-friend': '万圣夜守灯人 · 古巷南瓜糖灯为你眨眼，奇装异服的夜晚满是甜香。',
  'thanksgiving-friend': '感恩节守灯人 · 长桌热汤与烤栗暖香常在，留给挚友的座位永远温热。',
  'christmas-friend': '圣诞夜守灯人 · 初雪铜铃在檐角清脆回荡，每一份挂念都找到了归途。',
  'newyear-friend': '跨年夜守灯人 · 零点星芒跃上钟楼顶端，崭新一页正迎着晨风翻开。',
  'spring-friend': '春节守灯人 · 新春红灯与春鼓齐鸣，团圆喜气已贴满整条花街。',
  'lantern-friend': '元宵节守灯人 · 玉兔花灯映亮桥头灯谜，桂花甜香一路伴你归家。',
  'valentine-friend': '情人节守灯人 · 云白心羽托起火漆信封，真诚心意自带温柔回响。',
  'dragonboat-friend': '端午节守灯人 · 青竹龙舟顺流破浪，艾草清风送来一整夏的安康。',
  'qixi-friend': '七夕守灯人 · 喜鹊银桥横跨星河，隔岸微光在双生云铃里重逢。',
  'midautumn-friend': '中秋节守灯人 · 金桂清辉漫过团圆瓷盘，远近同望皆是澄澈满月。',
});

/** 根据时光徽章 ID 返回轻触或键盘激活时的单行铭文清音；未知入参安全返回空字符串。 */
export function getTimeBadgeTouchChime(badgeId = '') {
  const key = String(badgeId || '').trim();
  if (TIME_BADGE_TOUCH_CHIMES[key]) return `时光徽章 · ${TIME_BADGE_TOUCH_CHIMES[key]}`;
  if (key.endsWith('-friend')) {
    const fest = key.slice(0, -7);
    if (TIME_BADGE_TOUCH_CHIMES[`${fest}-friend`]) return `时光徽章 · ${TIME_BADGE_TOUCH_CHIMES[`${fest}-friend`]}`;
  }
  return '';
}

// v148.0.0: 六幕×三页记忆信笺纸边批注轻触耳语（18 段与各章残页一一对应的邮差批注）
export const CHAPTER_FRAGMENT_MARGIN_WHISPERS = Object.freeze([
  Object.freeze([
    '纸角还留着苔灯站台的检票压痕，第一声问候让旧铁轨重新有了温度。',
    '折痕边粘着一点绒绒擦亮铜钳时的金粉，怕晚点的心情被轻轻抚平。',
    '末行墨迹被站台夜风吹干，车窗映出的两颗星正是阿拾与拾光。',
  ]),
  Object.freeze([
    '信纸背面印着逆雨温室的水珠圆印，归先生替向阳天窗留了半寸风。',
    '页脚夹着一片细小的晨露干花瓣，没有催促的春天反而开得更稳。',
    '第三折写满花房暖雾的气息，把种子交还土壤便是给明天留座。',
  ]),
  Object.freeze([
    '丝绒红幕的金线压过纸沿，忘词的停顿在月光下也成了温柔的间奏。',
    '这页边缘画着小小的黄铜折镜角度，把追光稳稳引向最后一排。',
    '收尾处盖着纸月亮谢幕印记，真诚登台的人从不需要完美台本。',
  ]),
  Object.freeze([
    '深海蓝墨在羊皮纸纹里轻轻晕开，蓝页替沉重往事托起了浮力。',
    '页边穿孔对齐了四拍鲸歌旋律，被珍藏的名字一直在书架发光。',
    '夹缝里留着一枚朱红金星书签印，未读完的梦随时欢迎翻开续写。',
  ]),
  Object.freeze([
    '海雾咸香停在第一页折角，慢下半拍的怀表替胆小脚步留足助跑。',
    '第二页背面画着防风港湾的航灯方位，退潮也带不走并肩余温。',
    '末页字迹随着钟摆与海浪合拍，停泊的小船已经鼓起迎向晨光的帆。',
  ]),
  Object.freeze([
    '铜顶邮局的破晓金辉晒暖了信头，头盖骨终于不再把明天锁在里面。',
    '中页盖着六站同辉的连环邮戳，沿途每一盏灯都在替你送行。',
    '落款处凝着温热的朱红火漆，下一封写给明天的信正等你亲手寄出。',
  ]),
]);

/** 根据章节序号（0-5）与残页序号（0-2）返回轻触信笺时的单行纸边批注；未知入参安全返回空字符串。 */
export function getLetterFragmentTouchWhisper(chapterIndex = 0, fragmentIndex = 0) {
  const cIdx = Number(chapterIndex);
  const fIdx = Number(fragmentIndex);
  const group = Number.isInteger(cIdx) && cIdx >= 0 && cIdx < CHAPTER_FRAGMENT_MARGIN_WHISPERS.length
    ? CHAPTER_FRAGMENT_MARGIN_WHISPERS[cIdx]
    : null;
  if (!group || !Number.isInteger(fIdx) || fIdx < 0 || fIdx >= group.length) return '';
  return `信笺批注 · ${group[fIdx]}`;
}

// v149.0.0: 十二道主线诗灯出题伙伴轻触鼓励耳语与节庆伙伴温情回响（不剧透答案、零常驻堆叠）
export const PUZZLE_SPEAKER_ENCOURAGEMENTS = Object.freeze({
  'platform-0': '绒绒把黄铜提灯往你这边挪近半寸：「别急，摸摸口袋里装心里话的小纸房，灯芯已经在听啦。」',
  'platform-1': '绒绒摇了摇检票铜铃微笑道：「阿拾走得稳、拾光飞得轻，想想各展本事的那句老话？」',
  'greenhouse-0': '拾光绕着玻璃天窗转了个圈：「春风把细叶裁得这么整齐，一定握着一件咔嚓作响的小巧手艺！」',
  'greenhouse-1': '拾光轻轻托住向上舒展的花茎：「不着急一步登天，顺着茎节往上看，祝福就藏在节拍里。」',
  'theater-0': '绒绒替最后一排拨亮脚光：「抬头望见月光的时候，远行的人最容易在低头时想起哪儿呢？」',
  'theater-1': '绒绒指了指天鹅绒幕布上方：「它不烧灯油却能替太阳捎来满堂清辉，弯弯圆圆都在夜空里。」',
  'library-0': '蓝页摆动缀满星辉的尾鳍：「顺着漂浮书阶再登高一层，原本被海雾挡住的远方就会亮起来。」',
  'library-1': '蓝页递来一片轻巧的羽毛页角：「不用给往事上锁，只要留一枚能随时翻开续写的小记号就好。」',
  'coast-0': '归先生听着潮水退去的声音温和点头：「漏走的海水不必强留，先承认白忙一场，心反而就松快了。」',
  'coast-1': '归先生把擦亮的怀表贴近耳畔：「钟针一步步记下的，正是谁也留不牢却陪我们走向明朝的脚步。」',
  'postoffice-0': '阿拾扶正红白金翼邮差帽：「小满在信封背面画遍了整座小镇的灯火，收件人从来不止一个人。」',
  'postoffice-1': '拾光把新月金胸针与小太阳叠在一起：「左一轮日、右一弯月，并肩站稳就是我们要寄往的新日子！」',
});

/** 根据谜题 ID 与出题伙伴姓名返回轻触头像时的单行鼓励耳语；未知入参安全回退或返回空字符串。 */
export function getPuzzleSpeakerTouchWhisper(puzzleId = '', speakerName = '') {
  const key = String(puzzleId || '').trim();
  if (PUZZLE_SPEAKER_ENCOURAGEMENTS[key]) return `守灯耳语 · ${PUZZLE_SPEAKER_ENCOURAGEMENTS[key]}`;
  const cleanSpeaker = String(speakerName || '').trim();
  if (cleanSpeaker) {
    return `守灯耳语 · ${cleanSpeaker}把暖灯轻轻举高：「慢慢想就好，答错了灯芯也会温柔等你再试一次。」`;
  }
  return '';
}

// v150.0.0: 剧情对话立绘 15 位主线与四季使者轻触心声侧记（零常驻堆叠）
export const STORY_SPEAKER_PORTRAIT_WHISPERS = Object.freeze({
  ashi: '阿拾按了按红白金翼邮差帽檐：「哪怕脚步慢半拍也没关系，头顶那扇天窗一直替明天留着风。」',
  light: '拾光抖落发梢细碎的金星：「只要你愿意掀开一点脑洞，再高的谜灯我都替你飞上去点亮！」',
  moth: '绒绒擦亮胸前的月牙检票钳：「夜班站台从不催晚点的乘客，你的座位永远靠着最暖的那盏灯。」',
  keeper: '归先生合上黄铜怀表轻声微笑：「时间不是追在身后的督促，而是陪你把心愿一笔一划写完的灯火。」',
  whale: '蓝页轻轻舒展缀满星辉的书页鳍：「装不下的旧心事就交给这片海吧，留白的地方正等新故事落笔。」',
  'festival:halloween': '南瓜先生扶正小巫师尖帽：「今晚不比谁更吓人，只给每一位站在门外犹豫的朋友递一颗暖糖。」',
  'festival:thanksgiving': '栗栗把木汤勺在围裙上擦净：「多摆一张椅子从不费事，最暖的汤总要等赶路的人坐稳再盛。」',
  'festival:christmas': '铃铛晃了晃鹿角上的黄铜雪铃：「送得慢一点反而看清了每扇窗，迷路的温暖今晚都有归处。」',
  'festival:newyear': '分针叔拨正零点修理铺的齿轮：「跨年不必把旧自己清零，只要替想做的事装上第一颗新发条。」',
  'festival:spring': '小年抱紧裹着软绒的迎春鼓槌：「原来轻轻敲响第一拍，门后的大家也会笑着说欢迎光临。」',
  'festival:lantern': '汤圆婆婆添满一勺桂花甜汤：「天上地下两轮圆月都在指路，再晚收摊的人也有花灯陪着回家。」',
  'festival:valentine': '阿翎折好带羽毛边的空白信封：「愿意开口与认真倾听合在一起，才是一枚最完整的玫瑰邮戳。」',
  'festival:dragonboat': '粽队长把五彩同心绳系上船头：「逆风划船更要数清每一位同伴，一个不少才算真正抵达终点。」',
  'festival:qixi': '点点拍拍刚补牢的星桥云线栏：「把距离稳稳接住，想见面的人随时都能从容走过这片星河。」',
  'festival:midautumn': '桂桂捧出印着小桥月台的圆月饼：「把思念分给远近的朋友，抬头望见的那轮满月反而更圆了。」',
});

/** 根据对话发言角色键与节庆 ID 返回轻触剧情立绘时的单行角色心声侧记；未知入参安全返回空字符串。 */
export function getStorySpeakerPortraitWhisper(speakerKey = '', festivalId = null) {
  const sk = String(speakerKey || '').trim();
  const fid = festivalId ? String(festivalId).trim() : '';
  if (sk === 'festival' && fid && STORY_SPEAKER_PORTRAIT_WHISPERS[`festival:${fid}`]) {
    return `人物侧记 · ${STORY_SPEAKER_PORTRAIT_WHISPERS[`festival:${fid}`]}`;
  }
  if (STORY_SPEAKER_PORTRAIT_WHISPERS[sk]) {
    return `人物侧记 · ${STORY_SPEAKER_PORTRAIT_WHISPERS[sk]}`;
  }
  return '';
}

// v151.0.0: 第三幕「借月追光」三幕折镜谢幕诗笺（在脑洞画册轻触三幕折镜留影时单行播报，零常驻堆叠）
export const MOON_PLAY_ACT_CURTAIN_WHISPERS = Object.freeze({
  'moon-windows': '第一幕「给空窗借月」· 黄铜月镜轻轻一转，空窗先亮起暖光，檐下风铃与纸鸟便有了静静倾听的观众。',
  'moon-wind': '第二幕「送晚风上场」· 纸船载着微凉晚风驶过绒幕，风筝牵起还没睡着的星星在剧场穹顶轻轻眨眼。',
  'moon-home': '第三幕「等一盏归灯」· 屋檐留好一盏不灭的红灯笼，游过夜空的月鱼也认得了回家的银色水路。',
});

const MOON_PLAY_ACT_ORDER = Object.freeze(['moon-windows', 'moon-wind', 'moon-home']);

/** 根据借月追光幕次序号（0-2）或幕次 ID 返回单行折镜留影诗笺；未知入参安全返回空字符串。 */
export function getMoonPlayActWhisper(variantOrId = 0) {
  if (typeof variantOrId === 'string' && MOON_PLAY_ACT_CURTAIN_WHISPERS[variantOrId.trim()]) {
    return `借月留影 · ${MOON_PLAY_ACT_CURTAIN_WHISPERS[variantOrId.trim()]}`;
  }
  const idx = Number(variantOrId);
  if (Number.isInteger(idx) && idx >= 0 && idx < MOON_PLAY_ACT_ORDER.length) {
    return `借月留影 · ${MOON_PLAY_ACT_CURTAIN_WHISPERS[MOON_PLAY_ACT_ORDER[idx]]}`;
  }
  return '';
}

// v152.0.0: 十佳节×三槽位共 30 份现场礼物微缩工艺志（与 FESTIVALS[i].gifts[0..2] 一一对应）
export const FESTIVAL_GIFT_TRIO_CURIOS = Object.freeze({
  halloween: Object.freeze([
    '薄荷糖芯折射冰蓝星辉，含在嘴里像点亮了一盏清凉小夜灯。',
    '折成星星角的暖金糖纸内侧印着南瓜先生手写的笑话。',
    '琥珀南瓜软糖裹着细糖霜，专留给门外最害羞的那位客人。',
  ]),
  thanksgiving: Object.freeze([
    '金黄暖麦穗用麻绳扎紧，还带着秋日晒谷场的阳光香气。',
    '香樟木旋制的长柄汤勺轻巧顺手，勺背刻着一朵小枫叶。',
    '折得方正的亚麻餐巾背面，一针一线绣着“谢谢你回来”。',
  ]),
  christmas: Object.freeze([
    '厚绒红手套掌心织着防滑星纹，替扫雪人捂热冻红的指尖。',
    '吹制玻璃球里封存着不融化的星屑，摇一摇便落满银辉。',
    '防风小火柴盒贴着暖金磷面，再大的风雪也吹不灭这簇暖火。',
  ]),
  newyear: Object.freeze([
    '十二齿黄铜许愿齿轮打磨得锃亮，轻轻一拨便咬合出新岁节拍。',
    '鎏金表盘刻度牌镌着“再试一次”，把犹豫变成从容的第一步。',
    '裹着软羊皮垫的小铜锤敲响零点，清脆却绝不惊扰好梦。',
  ]),
  spring: Object.freeze([
    '柔滑朱红彩绸迎风舒展，没有鞭炮巨响也能舞出满堂喜气。',
    '裹满白绒球的迎春鼓槌手感蓬松，敲出的第一拍温柔又笃定。',
    '洒金红春联写着“欢迎光临”，连胆小的小年兽都敢大方进门。',
  ]),
  lantern: Object.freeze([
    '半透明糯米灯纸裁成兔耳形状，透出桂花蜜般的柔润暖光。',
    '月亮垂下的柔韧银线系在指尖，顺着微光就能认出回家巷口。',
    '白瓷小盅里的黑芝麻汤圆热气腾腾，替晚归的人留足甜暖。',
  ]),
  valentine: Object.freeze([
    '玫瑰铜半心邮戳刻着“愿意说”，静候“认真听”拼成圆满。',
    '云雀留下的晴空蓝羽毛轻若无物，一松手便指向开窗的花房。',
    '信封折角系着微型黄铜响铃，未拆封便先送来一声温柔问候。',
  ]),
  dragonboat: Object.freeze([
    '清香箬竹叶正面用金墨写满同伴名字，一个也不会漏下。',
    '杉木小船桨柄缠着防滑棉绳，逆风划水时格外稳健有力。',
    '红黄蓝紫金五彩丝绳编成同心结，把整条船的拍子连在一起。',
  ]),
  qixi: Object.freeze([
    '细巧银星针泛着银河清辉，专用来缝补隔岸相望的距离。',
    '轻盈云线柔韧不断，扶着它过桥连最胆小的小兔也安心。',
    '双色喜鹊轻羽落在掌心毫无重量，却能稳稳托起整座星桥。',
  ]),
  midautumn: Object.freeze([
    '小玻璃罐装满金桂糖霜，一打开便飘出满院秋夜甜香。',
    '梨木雕花月饼模刻着桂树、小桥与月台，印出回家的地图。',
    '圆形烫金邮票印着满月纹样，寄往多远的地方都算同坐一桌。',
  ]),
});

/** 根据节日 ID 与礼物槽位（0-2）返回对应的现场礼物微缩工艺志；未知入参安全返回空字符串。 */
export function getFestivalGiftSlotCurio(festivalId = '', giftIndex = 0) {
  const list = FESTIVAL_GIFT_TRIO_CURIOS[String(festivalId || '').trim()];
  const idx = Number(giftIndex);
  if (!Array.isArray(list) || !Number.isInteger(idx) || idx < 0 || idx >= list.length) return '';
  return `礼匣细物 · ${list[idx]}`;
}

export const STORY_AWAKENING_SCENE_ECHOES = Object.freeze({
  'platform-0': '灯景觉醒 · 纸信启程：敞开的米白信封托起未寄出的信页，绯红火漆化作轻羽飞向月台星轨。',
  'platform-1': '灯景觉醒 · 各渡一程：两叶星蓝渡舟在潮纹间交错启航，铜铃浮标为每一段远行轻轻报信。',
  'greenhouse-0': '灯景觉醒 · 春风裁叶：金柄裁缝剪轻轻合拢，剪出星蓝与暖杏交织的舒展柳叶丝绦。',
  'greenhouse-1': '灯景觉醒 · 花逐节开：暖珀花茎一节节托起粉金花苞，直抵玻璃天窗洒下的那束清辉。',
  'theater-0': '灯景觉醒 · 月照故乡：绯红坡顶下的故乡暖窗静静亮起，弯月把清辉送到剧场最后一排。',
  'theater-1': '灯景觉醒 · 借月开场：舞台追光穿过朱红帷幕，借来的金月牙稳稳升上剧场正中央。',
  'library-0': '灯景觉醒 · 高窗望远：摊开的烫金书页化作高耸拱窗，窗外星环把远方的天际再推开一层。',
  'library-1': '灯景觉醒 · 书签留页：绯红丝带与金铃晶尖轻轻停在微启书页间，替明天留住未读完的半章。',
  'coast-0': '灯景觉醒 · 潮水归海：金编小篮把清亮潮珠还给海浪扁舟，只把澄澈的想念留在岸边。',
  'coast-1': '灯景觉醒 · 向前一秒：深海蓝表盘上的金齿轮轻响一格，指针向前迈出释怀的那一秒。',
  'postoffice-0': '灯景觉醒 · 窗窗有信：三扇并排亮起的黎明拱窗前各停着一封白信，没有一扇窗被清晨遗忘。',
  'postoffice-1': '灯景觉醒 · 日月成明：暖金骄阳与星蓝新月在齿孔纪念邮票上相逢，把明天的路照得透亮。',
});

const STORY_AWAKENING_KIND_TO_PUZZLE = Object.freeze({
  'station-envelope': 'platform-0',
  'station-crossing': 'platform-1',
  'greenhouse-willow': 'greenhouse-0',
  'greenhouse-sesame': 'greenhouse-1',
  'theatre-homeward': 'theater-0',
  'theatre-moon': 'theater-1',
  'library-horizon': 'library-0',
  'library-bookmark': 'library-1',
  'coast-tide': 'coast-0',
  'coast-clock': 'coast-1',
  'post-windows': 'postoffice-0',
  'post-dawnstamp': 'postoffice-1',
});

/** 根据主线谜题 ID 或觉醒类型标识返回对应的诗灯觉醒微缩场景回音；未知入参安全返回空字符串。 */
export function getStoryAwakeningWhisper(puzzleOrKind = '') {
  const raw = String(puzzleOrKind || '').trim();
  const key = STORY_AWAKENING_SCENE_ECHOES[raw] ? raw : STORY_AWAKENING_KIND_TO_PUZZLE[raw];
  return (key && STORY_AWAKENING_SCENE_ECHOES[key]) || '';
}

/** 十位四季节庆使者在来信大厅立绘旁的专属迎宾问候，与《dream-festivals.js》使者姓名一一呼应。 */
export const FESTIVAL_NPC_HOST_GREETINGS = Object.freeze({
  halloween: '南瓜先生扶正星夜礼帽：“嘘——别怕敲门，今晚每一盏南瓜灯都替害羞的愿望留了糖。”',
  thanksgiving: '栗栗捧着刚温好的烤栗茶壶：“空椅子一直替远路的朋友热着，快坐下来暖暖手吧。”',
  christmas: '铃铛轻轻摇响围巾上的雪夜铜铃：“每一件落在雪地里的心意，今晚都会听见回家的铃声。”',
  newyear: '分针叔擦亮怀表里的零点齿轮：“别急着追赶钟声，把‘下一次’迈成第一步就刚刚好。”',
  spring: '小年抱着朱红小鼓悄悄探头：“我把迎春第一拍练熟啦，你一打节拍我就敢上场！”',
  lantern: '汤圆婆婆提稳糯白兔灯笑眯了眼：“月亮偶尔贪玩迷了路，咱们提着甜香去巷口接它团圆。”',
  valentine: '阿翎替信封盖好玫瑰火漆：“寄出温柔之前，别忘了把你自己的名字也写进被珍惜的那一栏。”',
  dragonboat: '粽队长系紧腕间的五彩丝绳：“逆风才显桨声齐，上船吧——这一程谁都不会掉队！”',
  qixi: '点点衔着银汉星砂落在桥头：“云桥不在快慢，只要两头都有灯亮着，思念就稳稳通着。”',
  midautumn: '桂桂把最后一块月饼拼回圆盘：“闻见桂花香了吗？散落一年的想念今晚都拼成满月啦。”',
});

/** 根据节庆 ID 返回对应使者的迎宾问候单行轻语；未知节庆安全返回空字符串。 */
export function getFestivalNpcGreetingWhisper(festivalId = '') {
  const key = String(festivalId || '').trim();
  return FESTIVAL_NPC_HOST_GREETINGS[key] || '';
}

/** 根据挚友羁绊 ID 返回同行私信全文；未知挚友安全返回空字符串。 */
export function getCompanionPersonalLetter(bondId = '') {
  const key = String(bondId || '').trim();
  return COMPANION_PERSONAL_LETTERS[key] || '';
}

/** 十六座关卡终点圣殿门楣（6 主线章节 + 10 四季节庆）拱心徽章镌刻的通途铭文。 */
export const EXIT_PORTAL_KEYSTONE_VOWS = Object.freeze({
  'chapter-0': '门楣铭文 · 雾笛月台：「汽笛不催慢行客，两盏诗灯亮齐时，夜班月台自会为你敞开第一道门。」',
  'chapter-1': '门楣铭文 · 玻璃温室：「倒流的水珠落回花萼，留给明天的那粒种子已经在门后抽出暖芽。」',
  'chapter-2': '门楣铭文 · 纸月亮剧场：「借来的月光也是真月光，演完这一幕，幕布后面就是回家的星路。」',
  'chapter-3': '门楣铭文 · 搁浅图书馆：「蓝页星鲸替未写完的信守住航标，翻过这一页便是澄澈海平线。」',
  'chapter-4': '门楣铭文 · 潮汐钟岸：「钟摆与潮声终于同拍，所有迟到的抱歉都赶得上黎明前靠岸。」',
  'chapter-5': '门楣铭文 · 黎明邮局：「双翼邮筒已盖下晨星火漆——推开门，把给明天的信亲手交到黎明手里。」',
  halloween: '门楣铭文 · 南瓜夜邮：「星夜礼帽下的小灯火已点齐，门后每扇窗都备好了温柔糖果。」',
  thanksgiving: '门楣铭文 · 空椅子晚餐：「烤栗茶香正从门缝飘出来，那把空椅子终于等到了入座的人。」',
  christmas: '门楣铭文 · 雪夜失物所：「冰晶松枝与铜铃一同轻响，雪夜里走散的心意都在门后团聚。」',
  newyear: '门楣铭文 · 零点修理铺：「零点金齿轮稳稳咬合，推开这扇门，把‘下一次’变成崭新的一年。」',
  spring: '门楣铭文 · 年兽的试音会：「朱红迎春鼓敲响第一拍，门后的万家灯火正等你们合奏开场。」',
  lantern: '门楣铭文 · 月亮走失了：「糯白玉兔灯耳朵轻晃，走失的小月亮已经顺着甜香回到门楣上啦。」',
  valentine: '门楣铭文 · 两封没有地址的信：「双翼玫瑰火漆缓缓舒展，门后那份温柔记得也留一半给自己。」',
  dragonboat: '门楣铭文 · 逆风龙舟局：「顺水彩旗已在门顶扬起，并肩划过逆风的伙伴一个都没有少。」',
  qixi: '门楣铭文 · 鹊桥维修日：「银汉星桥首尾相接，两端的灯火已经在拱门中央汇成同一束光。」',
  midautumn: '门楣铭文 · 月饼里的地图：「桂影与金月拼合圆满，门后便是久别重逢的团圆夜席。」',
});

/** 根据章节序号（0-5 / 'chapter-N'）或节庆 ID 返回终点圣殿门楣铭文；未知键值安全返回空字符串。 */
export function getExitPortalKeystoneVow(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return EXIT_PORTAL_KEYSTONE_VOWS['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return EXIT_PORTAL_KEYSTONE_VOWS['chapter-' + normalized] || '';
  return EXIT_PORTAL_KEYSTONE_VOWS[normalized] || '';
}

/** 十六幕关卡沿途木牌路标火漆徽章旁镌刻的引路短句（6 主线章节 + 10 四季节庆）。 */
export const TRAIL_SIGNPOST_INSCRIPTIONS = Object.freeze({
  'chapter-0': '路标引路 · 雾笛月台：「站台木牌盖着铜铃火漆——听见风铃轻响的地方，落脚总是稳的。」',
  'chapter-1': '路标引路 · 玻璃温室：「露晶火漆映着暖风流向——顺着上升花气轻跃，高处的枝叶会托住你。」',
  'chapter-2': '路标引路 · 纸月亮剧场：「新月火漆指向追光焦点——等纸幕与灯影对齐，下一步便是好戏开场。」',
  'chapter-3': '路标引路 · 搁浅图书馆：「星海书印亮在木牌一角——翻开的书页是桥，合拢的书脊是岸。」',
  'chapter-4': '路标引路 · 潮汐钟岸：「黄铜齿轮火漆随海风微鸣——数准钟摆回拍再起跳，潮声会替你搭桥。」',
  'chapter-5': '路标引路 · 黎明邮局：「白翼心印指向最高那扇天窗——再往前几步，第一缕晨光就在信箱边等你。」',
  halloween: '路标引路 · 南瓜夜邮：「南瓜星印眨着暖光——糖果小径没有吓人的弯，放心往前敲门吧。」',
  thanksgiving: '路标引路 · 空椅子晚餐：「茶壶火漆冒着热气——闻着烤栗香走，长桌的暖灯就在前面转角。」',
  christmas: '路标引路 · 雪夜失物所：「冰晶红环印在雪木牌上——听着铜铃回音走，每件失物都能找到家。」',
  newyear: '路标引路 · 零点修理铺：「零点金轮火漆稳稳指向前方——不用跑得气喘吁吁，准点钟声会等你。」',
  spring: '路标引路 · 年兽的试音会：「朱红鼓印带着轻快节拍——踩着鼓点往前跳，小年兽正替你加油呢。」',
  lantern: '路标引路 · 月亮走失了：「玉兔火漆竖着耳朵引路——跟着甜糯灯影走，小月亮就在巷口等你。」',
  valentine: '路标引路 · 两封没有地址的信：「玫瑰双翼火漆闪着柔光——把心意揣稳，温柔的路从不绕远。」',
  dragonboat: '路标引路 · 逆风龙舟局：「龙舟彩旗火漆迎风扬起——借着风势稳稳起跳，同伴就在前方渡口。」',
  qixi: '路标引路 · 鹊桥维修日：「银汉拱桥火漆泛着星辉——一步一盏星灯，云桥已经替你们铺平啦。」',
  midautumn: '路标引路 · 月饼里的地图：「桂月火漆散着清甜桂香——沿着月光拼图往前走，团圆席就在灯火处。」',
});

/** 根据章节序号（0-5 / 'chapter-N'）或节庆 ID 返回沿途木牌路标引路铭文；未知键值安全返回空字符串。 */
/** 根据章节序号（0-5 / 'chapter-N'）或节庆 ID 返回沿途木牌路标引路铭文；未知键值安全返回空字符串。 */
export function getTrailSignpostInscription(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return TRAIL_SIGNPOST_INSCRIPTIONS['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return TRAIL_SIGNPOST_INSCRIPTIONS['chapter-' + normalized] || '';
  return TRAIL_SIGNPOST_INSCRIPTIONS[normalized] || '';
}

/** 十六幕灵光帷幕门额冠徽镌刻的启幕箴言（6 主线章节 + 10 四季节庆）。 */
export const VEIL_PROSCENIUM_MOTTOES = Object.freeze({
  'chapter-0': '帷幕箴言 · 雾笛月台：「信号铜铃已应声抬起，绯红帷幕向两侧挽开——夜班月台的下一段铁轨为你放行。」',
  'chapter-1': '帷幕箴言 · 玻璃温室：「露晶折射出第一缕暖光，水雾纱帘轻轻卷起，温室深处的花径已然敞亮。」',
  'chapter-2': '帷幕箴言 · 纸月亮剧场：「新月额徽亮起追光，丝绒侧幕系上金穗——请往舞台中央走，台词正等你接下。」',
  'chapter-3': '帷幕箴言 · 搁浅图书馆：「白卷额徽轻轻翻页，挡路的书帷化作蓝光星桥，未读完的章节就在前方。」',
  'chapter-4': '帷幕箴言 · 潮汐钟岸：「黄铜潮汐轮稳稳松栓，海雾帷幕随钟声退潮，灯塔航道已为你点亮。」',
  'chapter-5': '帷幕箴言 · 黎明邮局：「晨星火漆在门额绽亮，最后一重夜幕缓缓掀开——黎明投递口就在眼前。」',
  halloween: '帷幕箴言 · 南瓜夜邮：「南瓜星铃轻响，星夜纱幕挑起一角，游园小径里的糖果灯火正眨着眼。」',
  thanksgiving: '帷幕箴言 · 空椅子晚餐：「暖茶金铃微鸣，餐室门帘挽上铜钩，满屋烤栗香气正迎你入席。」',
  christmas: '帷幕箴言 · 雪夜失物所：「冰晶铜铃清脆应答，风雪绒幕轻轻掀开，待领的礼物都在暖光里排好了队。」',
  newyear: '帷幕箴言 · 零点修理铺：「零点齿轮咔哒合拍，旧岁幕布稳稳收起，崭新的钟面正等你拨响。」',
  spring: '帷幕箴言 · 年兽的试音会：「迎春红鼓敲开序幕，喜庆金帘高高挽起，害羞的小年兽已在台后探头。」',
  lantern: '帷幕箴言 · 月亮走失了：「玉兔灯铃轻晃，花灯纱帐温柔挑开，团圆甜香正顺着长街铺向月下。」',
  valentine: '帷幕箴言 · 两封没有地址的信：「玫瑰心铃轻颤，粉白信纱缓缓舒展，藏在字里行间的心意已不再怕羞。」',
  dragonboat: '帷幕箴言 · 逆风龙舟局：「顺风彩旗高扬，水波帷幕向两岸分开，并肩同行的航道一片澄明。」',
  qixi: '帷幕箴言 · 鹊桥维修日：「银汉星铃隔空和鸣，云纱帷幕化作流光，修好的星桥已稳稳连通彼岸。」',
  midautumn: '帷幕箴言 · 月饼里的地图：「桂月金铃轻响，秋夜云幕缓缓散开，拼合圆满的月光正照亮归途。」',
});

/** 根据章节序号（0-5 / 'chapter-N'）或节庆 ID 返回灵光帷幕启幕箴言；未知键值安全返回空字符串。 */
export function getVeilProsceniumMotto(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return VEIL_PROSCENIUM_MOTTOES['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return VEIL_PROSCENIUM_MOTTOES['chapter-' + normalized] || '';
  return VEIL_PROSCENIUM_MOTTOES[normalized] || '';
}

/** 十六幕关卡上升暖风风泉轮传来的扶摇轻语（6 主线章节 + 10 四季节庆）。 */
export const WIND_CURRENT_WHISPERS = Object.freeze({
  'chapter-0': '暖风轻语 · 雾笛月台：「站台茶炉蒸起的热气化作上升暖风——借风轻轻一跃，高处信号台就稳稳接住你。」',
  'chapter-1': '暖风轻语 · 玻璃温室：「花床呼吸的温润花气正盘旋向上，张开斗篷便能顺着露晶风轮飘上藤架。」',
  'chapter-2': '暖风轻语 · 纸月亮剧场：「舞台灯槽升起的暖流托着金星纸屑，乘风跃起正好赶上下一束追光。」',
  'chapter-3': '暖风轻语 · 搁浅图书馆：「书页翻动卷起柔和星风，顺着白卷风轮扶摇而上，高阁藏书触手可及。」',
  'chapter-4': '暖风轻语 · 潮汐钟岸：「海面回暖的晚风吹转黄铜风速轮，借着风势起跳便能轻松跨过浪隙。」',
  'chapter-5': '暖风轻语 · 黎明邮局：「天窗透进的破晓晨风托起双翼风轮，把每一封信和邮差都温柔送上云端。」',
  halloween: '暖风轻语 · 南瓜夜邮：「烘焙南瓜派的甜暖香气盘旋升起，托着小斗篷轻盈越过夜巷屋檐。」',
  thanksgiving: '暖风轻语 · 空椅子晚餐：「壁炉与烤栗茶壶升起融融暖流，顺风一跃便能稳稳落回餐桌灯影旁。」',
  christmas: '暖风轻语 · 雪夜失物所：「烟囱暖风裹着肉桂甜香托起冰晶风轮，风雪夜里也能轻快跃上高台。」',
  newyear: '暖风轻语 · 零点修理铺：「钟楼发条吐出温暖气流，金齿轮轻轻一转便送你跃上零点高台。」',
  spring: '暖风轻语 · 年兽的试音会：「迎春灯火烘暖了夜空晚风，顺着鼓点暖流起跳，连步伐都带着喜气。」',
  lantern: '暖风轻语 · 月亮走失了：「千盏花灯汇成的暖风托起玉兔风轮，送你去高处看看月亮躲在哪朵云后。」',
  valentine: '暖风轻语 · 两封没有地址的信：「玫瑰信笺扬起的柔风轻托双翼，还没说出口的心意也能乘风抵达。」',
  dragonboat: '暖风轻语 · 逆风龙舟局：「江面鼓起的顺水暖风吹转小舟风轮，借风腾跃便能一鼓作气跨过急流。」',
  qixi: '暖风轻语 · 鹊桥维修日：「银汉星风绕着拱桥盘旋向上，轻轻扶你跨上云端最高那一级桥阶。」',
  midautumn: '暖风轻语 · 月饼里的地图：「桂子晚风卷着月光清甜盘旋升起，托你跃上观月台拼齐最后一角地图。」',
});

/** 根据章节序号（0-5 / 'chapter-N'）或节庆 ID 返回暖风风泉扶摇轻语；未知键值安全返回空字符串。 */
export function getWindCurrentWhisper(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return WIND_CURRENT_WHISPERS['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return WIND_CURRENT_WHISPERS['chapter-' + normalized] || '';
  return WIND_CURRENT_WHISPERS[normalized] || '';
}

/** 十六幕浮空踏阶前檐徽章镌刻的拾级行路箴言（6 主线章节 + 10 四季节庆）。 */
export const PLATFORM_STEPSTONE_PROVERBS = Object.freeze({
  'chapter-0': '拾级箴言 · 雾笛月台：「站台枕木一级连着一级，不必一次跨完全程，落稳这一步便离黎明近了一寸。」',
  'chapter-1': '拾级箴言 · 玻璃温室：「露晶花阶替晚开的芽留着暖意，踩稳脚下的微光，高处的春色自会垂下枝来。」',
  'chapter-2': '拾级箴言 · 纸月亮剧场：「新月台口镶着金边，每一块踏板都是舞台——哪怕轻轻落脚也有掌声回响。」',
  'chapter-3': '拾级箴言 · 搁浅图书馆：「白卷书阶把深海隔在脚下，一页一页慢慢走，再长的故事也读得到温暖结局。」',
  'chapter-4': '拾级箴言 · 潮汐钟岸：「齿轮石阶替你记着稳健节拍，潮水退去一寸，归航的灯火便清晰一分。」',
  'chapter-5': '拾级箴言 · 黎明邮局：「红心邮阶一路通往最高天窗，你走过的每一级夜路，都会在破晓时盖上金章。」',
  halloween: '拾级箴言 · 南瓜夜邮：「南瓜暖阶亮着橙光，每跳上一级，口袋里的勇气就比夜色更甜一分。」',
  thanksgiving: '拾级箴言 · 空椅子晚餐：「金铃木阶通往暖黄窗台，脚步不急不徐，热汤和笑语一直都在等你。」',
  christmas: '拾级箴言 · 雪夜失物所：「冰晶星阶扫净了落雪，踩着清脆铃音往上走，遗落的温柔就在下一级。」',
  newyear: '拾级箴言 · 零点修理铺：「零点金轮嵌在石阶正中，迈出这一步，旧岁的犹豫便留在了身后。」',
  spring: '拾级箴言 · 年兽的试音会：「迎春红阶随着鼓点轻颤，勇敢踏上去，连害羞的愿望都会跟着起舞。」',
  lantern: '拾级箴言 · 月亮走失了：「糯白灯阶映着团圆柔光，拾级而上，替迷路的小月亮照亮回家的云梯。」',
  valentine: '拾级箴言 · 两封没有地址的信：「玫瑰心阶铺向星夜露台，每一步都记得先把自己稳稳接住。」',
  dragonboat: '拾级箴言 · 逆风龙舟局：「龙舟木阶迎浪而立，同伴的号子声在耳畔，逆风也能一步步踏成顺途。」',
  qixi: '拾级箴言 · 鹊桥维修日：「银汉拱阶首尾相扣，把思念铺成脚踏实地的星桥，两端便不再遥远。」',
  midautumn: '拾级箴言 · 月饼里的地图：「桂月金阶洒满清辉，沿着圆满的光斑往上走，重逢就在云开月明处。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回踏阶行路箴言；未知键值安全返回空字符串。 */
export function getPlatformStepstoneProverb(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return PLATFORM_STEPSTONE_PROVERBS['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return PLATFORM_STEPSTONE_PROVERBS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return PLATFORM_STEPSTONE_PROVERBS['chapter-' + normalized.slice(-1)] || '';
  return PLATFORM_STEPSTONE_PROVERBS[normalized] || '';
}

/** 十六幕阿拾与拾光心魂丝线同心坠共鸣诗行（6 主线章节 + 10 四季节庆）。 */
export const SPIRIT_TETHER_CHAPTER_SONNETS = Object.freeze({
  'chapter-0': '丝线共鸣 · 雾笛月台：「铜铃同心坠在丝线上轻响——拾光飞去高处探路时，阿拾掌心一直攥着回家的那头暖意。」',
  'chapter-1': '丝线共鸣 · 玻璃温室：「露晶同心坠映着双生微光，一头连着花盆里的种子，一头牵着不怕走远的念头。」',
  'chapter-2': '丝线共鸣 · 纸月亮剧场：「新月同心坠悬在追光中央，不管台词念到哪一幕，心与光始终站在同一方舞台。」',
  'chapter-3': '丝线共鸣 · 搁浅图书馆：「白卷同心坠把两段航程订成一册，哪怕隔着高耸书架，一呼一吸都听得见彼此。」',
  'chapter-4': '丝线共鸣 · 潮汐钟岸：「黄铜齿轮坠替你们稳住节拍，海风再急也吹不散这根温柔相连的银弦。」',
  'chapter-5': '丝线共鸣 · 黎明邮局：「红心同心坠迎着晨星发光——原来给明天写信的人，早已和自己的光并肩同行。」',
  halloween: '丝线共鸣 · 南瓜夜邮：「南瓜暖坠串起星夜灯珠，替敲门的小愿望把勇气从掌心传到檐角。」',
  thanksgiving: '丝线共鸣 · 空椅子晚餐：「金铃同心坠飘着烤栗暖香，无论飞得多高，餐桌边总留着等你归座的灯。」',
  christmas: '丝线共鸣 · 雪夜失物所：「冰晶同心坠在雪夜里清脆轻鸣，牵住每一缕心意，不让任何一份挂念走丢。」',
  newyear: '丝线共鸣 · 零点修理铺：「零点金轮坠随丝线轻转，把旧岁的陪伴稳稳续进新一年的第一秒。」',
  spring: '丝线共鸣 · 年兽的试音会：「朱红鼓珠坠应着节拍轻跃，两个人的默契就是迎春最动听的和弦。」',
  lantern: '丝线共鸣 · 月亮走失了：「糯白团圆坠在夜空中牵成灯桥，只要心还连着，走多远都算团圆。」',
  valentine: '丝线共鸣 · 两封没有地址的信：「玫瑰同心坠轻轻搏动，把对世界的温柔与对自己的珍惜系在同一个结上。」',
  dragonboat: '丝线共鸣 · 逆风龙舟局：「顺水小舟坠在丝线中流稳稳乘风，一呼一应间便把逆流化作坦途。」',
  qixi: '丝线共鸣 · 鹊桥维修日：「银汉星拱坠将两端微光织成一束，无需丈量远近，挂念本身便是归桥。」',
  midautumn: '丝线共鸣 · 月饼里的地图：「桂月同心坠洒下澄澈清辉，照亮拾光归来的每一寸星尘轨迹。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回心魂丝线共鸣诗行；未知键值安全返回空字符串。 */
export function getSpiritTetherChapterSonnet(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return SPIRIT_TETHER_CHAPTER_SONNETS['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return SPIRIT_TETHER_CHAPTER_SONNETS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return SPIRIT_TETHER_CHAPTER_SONNETS['chapter-' + normalized.slice(-1)] || '';
  return SPIRIT_TETHER_CHAPTER_SONNETS[normalized] || '';
}

/** 十六幕星罗盘与摆锤巡游机关的避险过关锦囊（6 主线章节 + 10 四季节庆）。 */
export const HAZARD_COMPASS_COUNSELS = Object.freeze({
  'chapter-0': '罗盘锦囊 · 雾笛月台：「等摆锤向高处回荡的半秒空当稳步通过；若随身带着星罗盘，按 2 键即可令机关暂时凝成星冰。」',
  'chapter-1': '罗盘锦囊 · 玻璃温室：「巡游星雷沿着固定花廊往返，看准它折返的尾迹跃过，或拨动星罗盘让花径安稳停驻。」',
  'chapter-2': '罗盘锦囊 · 纸月亮剧场：「把舞台摆锤当作节拍器——锤影扬向幕边时起跳，刚好踩在最从容的一拍上。」',
  'chapter-3': '罗盘锦囊 · 搁浅图书馆：「书架间的摆锤弧线清晰可辨，先站在安全书阶观察一轮，再趁回摆间隙轻快穿过。」',
  'chapter-4': '罗盘锦囊 · 潮汐钟岸：「钟摆机关与海风同频，不必抢拍硬闯，配合星罗盘或轻羽护符更能稳稳拿满三星。」',
  'chapter-5': '罗盘锦囊 · 黎明邮局：「高处邮道的巡游机关自有规律，留出半步余量从容起跳，黎明信箱就在前方安稳守候。」',
  halloween: '罗盘锦囊 · 南瓜夜邮：「夜巷里的小机关只是爱热闹，看准折返节奏跳过去，糖果一粒都不会撒。」',
  thanksgiving: '罗盘锦囊 · 空椅子晚餐：「顺着暖灯边缘避开摆动弧线，稳稳当当走过去，热茶还冒着白气呢。」',
  christmas: '罗盘锦囊 · 雪夜失物所：「风雪里的巡游小雷亮着醒目光圈，借星罗盘凝住片刻，雪路就格外宽敞。」',
  newyear: '罗盘锦囊 · 零点修理铺：「零点钟摆最讲准时，等它荡向另一侧再迈步，每一步都踏在稳妥节拍里。」',
  spring: '罗盘锦囊 · 年兽的试音会：「把巡游机关当成伴奏鼓点，错开半拍轻跃，小年兽会在前面替你喝彩。」',
  lantern: '罗盘锦囊 · 月亮走失了：「花灯亮处皆是安全落脚点，等巡游光影转身再走，团圆夜路平平安安。」',
  valentine: '罗盘锦囊 · 两封没有地址的信：「遇到急促摆锤不妨先停半秒，温柔对待自己的脚步，比赶时间更重要。」',
  dragonboat: '罗盘锦囊 · 逆风龙舟局：「看准浪头机关回撤的空隙一跃而过，顺水借力最省气力。」',
  qixi: '罗盘锦囊 · 鹊桥维修日：「云桥上的巡游星点轨迹分明，提前半步起跳便能优雅掠过。」',
  midautumn: '罗盘锦囊 · 月饼里的地图：「桂影间的机关来回有序，点亮星罗盘或数准两拍通过，满月一直在头顶照着你。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回星罗盘避险锦囊；未知键值安全返回空字符串。 */
export function getHazardCompassCounsel(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return HAZARD_COMPASS_COUNSELS['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return HAZARD_COMPASS_COUNSELS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return HAZARD_COMPASS_COUNSELS['chapter-' + normalized.slice(-1)] || '';
  return HAZARD_COMPASS_COUNSELS[normalized] || '';
}

/** 十六幕掀开头盖骨帽盒时八音盒铰链传出的咔哒开盒轻语（6 主线章节 + 10 四季节庆）。 */
export const CAP_OPENING_HINGE_WHISPERS = Object.freeze({
  'chapter-0': '掀盖轻语 · 雾笛月台：「咔哒——帽檐铜扣轻响，站台微缩铁轨在头顶转起，拾光提着小灯跳出了月台。」',
  'chapter-1': '掀盖轻语 · 玻璃温室：「咔哒——暖雾自帽盒缝隙漾开，露晶嫩芽在星轨环里舒展，等拾光把水珠接回家。」',
  'chapter-2': '掀盖轻语 · 纸月亮剧场：「咔哒——丝绒微缩幕布应声掀开，纸月亮追光打亮帽顶舞台，好戏随时开演。」',
  'chapter-3': '掀盖轻语 · 搁浅图书馆：「咔哒——袖珍书页在帽盒里哗啦翻开，蓝页小鲸摇着尾鳍替拾光引向高阁。」',
  'chapter-4': '掀盖轻语 · 潮汐钟岸：「咔哒——黄铜八音盒发条轻转，微缩灯塔与潮声在头顶同频亮起。」',
  'chapter-5': '掀盖轻语 · 黎明邮局：「咔哒——晨星火漆折射破晓微光，双翼微缩邮筒已在帽顶准备好最后一次投递。」',
  halloween: '掀盖轻语 · 南瓜夜邮：「咔哒——小南瓜灯在帽盒舞台眨了眨眼，把夜巷照成甜甜的橙金色。」',
  thanksgiving: '掀盖轻语 · 空椅子晚餐：「咔哒——微缩胡桃木长桌亮起暖烛，烤栗甜香顺着拾光的裙摆飘向夜空。」',
  christmas: '掀盖轻语 · 雪夜失物所：「咔哒——帽顶雪铃轻轻合鸣，替每一件待领的小礼物摇响归家的暗号。」',
  newyear: '掀盖轻语 · 零点修理铺：「咔哒——鎏金零点烟花在帽盒天顶定格绽放，陪拾光跃向崭新刻度。」',
  spring: '掀盖轻语 · 年兽的试音会：「咔哒——朱红迎春小鼓在帽顶敲出轻快节拍，连风都跟着暖了起来。」',
  lantern: '掀盖轻语 · 月亮走失了：「咔哒——糯白玉兔花灯竖起耳朵，替拾光照亮夜空里每一处团圆线索。」',
  valentine: '掀盖轻语 · 两封没有地址的信：「咔哒——玫瑰桃心展开云白双翼，把温柔的心意轻轻托向高处。」',
  dragonboat: '掀盖轻语 · 逆风龙舟局：「咔哒——微缩龙舟扬起顺风彩旗，与拾光一同迎着浪花轻快出发。」',
  qixi: '掀盖轻语 · 鹊桥维修日：「咔哒——天青丝带绕过微缩拱桥，两端金星在帽盒天顶温柔呼应。」',
  midautumn: '掀盖轻语 · 月饼里的地图：「咔哒——桂月瓷盘映亮半轮金月，把散落的思念拢成清晰星图。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回掀盖咔哒轻语；未知键值安全返回空字符串。 */
export function getCapOpeningHingeWhisper(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return CAP_OPENING_HINGE_WHISPERS['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return CAP_OPENING_HINGE_WHISPERS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return CAP_OPENING_HINGE_WHISPERS['chapter-' + normalized.slice(-1)] || '';
  return CAP_OPENING_HINGE_WHISPERS[normalized] || '';
}

/** 十六幕远景夜空星穹天象徽记映照的观星诗行（6 主线章节 + 10 四季节庆）。 */
export const CELESTIAL_SKY_VAULT_VERSES = Object.freeze({
  'chapter-0': '星穹诗行 · 雾笛月台：「抬头看，轨道星环正替夜班列车守着北极——两盏诗灯亮齐时，天穹也会披上金冕。」',
  'chapter-1': '星穹诗行 · 玻璃温室：「夜空悬着澄澈露晶星芒，把温室没说完的悄悄话一颗颗折成晨星。」',
  'chapter-2': '星穹诗行 · 纸月亮剧场：「天幕上的银蓝新月与舞台纸月遥遥相映，连星群都在安静听你念完台词。」',
  'chapter-3': '星穹诗行 · 搁浅图书馆：「穹顶钟星静静俯瞰书海，替每一封还没寄到的信留着不灭的航标。」',
  'chapter-4': '星穹诗行 · 潮汐钟岸：「海天交界处转着星盘光轮，潮声每退一步，天边的破晓便亮起一分。」',
  'chapter-5': '星穹诗行 · 黎明邮局：「双翼晨星已在天顶展开金环——再点亮最后一束光，整片夜空都会迎来黎明。」',
  halloween: '星穹诗行 · 南瓜夜邮：「弯月携着橙金小星挂上檐角，今晚连夜空都在陪孩子们玩捉迷藏。」',
  thanksgiving: '星穹诗行 · 空椅子晚餐：「暖金钟星悬在秋夜长空，替每一扇亮着灯的窗守住重逢的温度。」',
  christmas: '星穹诗行 · 雪夜失物所：「冰晶伯利恒星在雪云之上熠熠生辉，照亮每一份礼物回家的雪径。」',
  newyear: '星穹诗行 · 零点修理铺：「天穹金齿轮与零点钟声同频轻转，新岁的第一道星光已经准时抵达。」',
  spring: '星穹诗行 · 年兽的试音会：「朱红福星镶着鎏金光圈跃上夜空，替人间万家灯火敲响新春序曲。」',
  lantern: '星穹诗行 · 月亮走失了：「团圆玉月稳稳升回星海正中，把柔和清辉洒满每一条提灯小巷。」',
  valentine: '星穹诗行 · 两封没有地址的信：「双翼玫瑰星在夜空中舒展羽翼，见证每一句真诚写下的温柔。」',
  dragonboat: '星穹诗行 · 逆风龙舟局：「天河舟影托着金星乘风破浪，映着江面齐整的桨声一路向前。」',
  qixi: '星穹诗行 · 鹊桥维修日：「牵牛与织女双星在银汉拱桥两端遥相辉映，岁岁年年不负相逢。」',
  midautumn: '星穹诗行 · 月饼里的地图：「鎏金满月圆满高悬，把散落四方的思念都拢进同一片桂香月色里。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回远景星穹观星诗行；未知键值安全返回空字符串。 */
export function getCelestialSkyVaultVerse(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return CELESTIAL_SKY_VAULT_VERSES['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return CELESTIAL_SKY_VAULT_VERSES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return CELESTIAL_SKY_VAULT_VERSES['chapter-' + normalized.slice(-1)] || '';
  return CELESTIAL_SKY_VAULT_VERSES[normalized] || '';
}

/** 十六幕随行邮差小猫橘球晃动邮包主题信物挂饰时的铜铃私语（6 主线章节 + 10 四季节庆）。 */
export const COMPANION_COURIER_BELL_WHISPERS = Object.freeze({
  'chapter-0': '邮猫铜铃 · 雾笛月台：「叮铃——橘球邮包上的黄铜车哨坠轻轻一晃，替阿拾和拾光把第一张夜车票捂得暖暖的。」',
  'chapter-1': '邮猫铜铃 · 玻璃温室：「叮铃——橘球侧袋悬着琥珀露瓶挂饰，每走一步都替温室嫩芽记下一滴晨露的温度。」',
  'chapter-2': '邮猫铜铃 · 纸月亮剧场：「叮铃——橘球邮包上的新月银坠随脚步轻摇，像替台上的你悄悄打着温柔节拍。」',
  'chapter-3': '邮猫铜铃 · 搁浅图书馆：「叮铃——橘球挂在邮包边的冰蓝纸鲸坠扬起金尾，在书架高影间替你们辨认风向。」',
  'chapter-4': '邮猫铜铃 · 潮汐钟岸：「叮铃——橘球邮包扣着鎏金小齿轮坠，潮声再急，它也一步不落地跟在你脚边。」',
  'chapter-5': '邮猫铜铃 · 黎明邮局：「叮铃——双翼晨星挂饰在橘球邮包上闪闪发亮，小邮差昂起尾巴，陪你把信送到破晓。」',
  halloween: '邮猫铜铃 · 南瓜夜邮：「叮铃——橘球邮包挂着戴蓝帽的小南瓜坠，连胡须都沾着甜甜的南瓜糖香。」',
  thanksgiving: '邮猫铜铃 · 空椅子晚餐：「叮铃——橘球侧袋的金橡果铃铛暖融融地轻响，催你慢些走，热汤还在桌上等你。」',
  christmas: '邮猫铜铃 · 雪夜失物所：「叮铃——橘球邮包系着双生雪铃与红绸翼，踩在雪地里像一串会跑的八音盒音符。」',
  newyear: '邮猫铜铃 · 零点修理铺：「叮铃——橘球邮包上的星晶烟花坠映亮胡须，陪你们一起跨进崭新的第一秒。」',
  spring: '邮猫铜铃 · 年兽的试音会：「叮铃——朱红迎春鼓坠在橘球腰畔轻跳，小猫竖起耳朵替试音会打拍子。」',
  lantern: '邮猫铜铃 · 月亮走失了：「叮铃——橘球邮包垂着糯白玉兔小坠，四只粉肉垫轻快地替月亮引路回家。」',
  valentine: '邮猫铜铃 · 两封没有地址的信：「叮铃——金环红心挂饰贴着橘球毛茸茸的侧腰，把没说出口的挂念妥帖收好。」',
  dragonboat: '邮猫铜铃 · 逆风龙舟局：「叮铃——橘球邮包挂着宝蓝小龙舟坠，迎风翘起白尾巴尖替你加油助威。」',
  qixi: '邮猫铜铃 · 鹊桥维修日：「叮铃——橘球侧袋的天青星拱坠一闪一闪，替云端重逢的信笺系紧红线。」',
  midautumn: '邮猫铜铃 · 月饼里的地图：「叮铃——桂金圆月饼挂饰在橘球邮包边轻晃，连影子都带着团圆夜的甜香。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回随行邮差小猫铜铃私语；未知键值安全返回空字符串。 */
export function getCompanionCourierBellWhisper(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return COMPANION_COURIER_BELL_WHISPERS['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return COMPANION_COURIER_BELL_WHISPERS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return COMPANION_COURIER_BELL_WHISPERS['chapter-' + normalized.slice(-1)] || '';
  return COMPANION_COURIER_BELL_WHISPERS[normalized] || '';
}

/** 十六幕拾光随身双翼灵信囊火漆星徽流转时的灵囊寄语（6 主线章节 + 10 四季节庆）。 */
export const SHIGUANG_SPIRIT_SATCHEL_WHISPERS = Object.freeze({
  'chapter-0': '拾光灵囊 · 雾笛月台：「阿拾放心，双翼灵信囊上的黄铜钟星印章已经亮啦，站台第一缕回音我替你稳稳收着。」',
  'chapter-1': '拾光灵囊 · 玻璃温室：「灵信囊顶结了一枚冰蓝露晶星徽，温室里还没发芽的心愿，我都会轻轻护在羽翼下。」',
  'chapter-2': '拾光灵囊 · 纸月亮剧场：「看，我的小信囊扣上了新月火漆——哪怕忘词也没关系，月光和我都站在你这一边。」',
  'chapter-3': '拾光灵囊 · 搁浅图书馆：「灵信囊上的冰蓝小鲸印章正摇着金尾，高处书架的散落诗行交给我去接回来吧。」',
  'chapter-4': '拾光灵囊 · 潮汐钟岸：「鎏金齿轮火漆在灵信囊上轻轻转着，每一次归位休息，都是为了更从容地再次出发。」',
  'chapter-5': '拾光灵囊 · 黎明邮局：「晨星金环已经扣在我的双翼信囊顶端——走吧阿拾，我们一起把给明天的信投进破晓！」',
  halloween: '拾光灵囊 · 南瓜夜邮：「灵信囊换上了戴蓝巫帽的小南瓜印章，连害羞的小愿望都能甜甜地敲响门环。」',
  thanksgiving: '拾光灵囊 · 空椅子晚餐：「暖杏铃铛火漆在我的信囊边散发着麦香，每一句迟到的谢谢都不会在夜风里变凉。」',
  christmas: '拾光灵囊 · 雪夜失物所：「冰蓝伯利恒星与红绸翼扣在灵信囊上，雪夜里每一份礼物都能顺着星光找到家。」',
  newyear: '拾光灵囊 · 零点修理铺：「零点星晶火漆正在信囊顶闪闪发光，旧岁的疲惫放下吧，新一年我们轻装飞翔。」',
  spring: '拾光灵囊 · 年兽的试音会：「朱红福印配着鎏金小角立在信囊上，替你的每一步跳跃都伴上暖融融的春声。」',
  lantern: '拾光灵囊 · 月亮走失了：「糯白团圆珠印章在灵信囊上柔柔发亮，不管飞出多远，回头总看得见你的帽檐灯火。」',
  valentine: '拾光灵囊 · 两封没有地址的信：「玫瑰红心火漆贴着双翼信囊轻轻跳动，最真诚的心意从来不怕路远。」',
  dragonboat: '拾光灵囊 · 逆风龙舟局：「宝蓝龙舟徽印立在灵信囊正中，迎风展翼时，连浪花都在替我们鼓掌。」',
  qixi: '拾光灵囊 · 鹊桥维修日：「天青星拱火漆把云端微光拢进信囊，让每一份思念都能稳稳走过银汉。」',
  midautumn: '拾光灵囊 · 月饼里的地图：「鎏金弯月印章映着满城桂香，把这一路的圆满与温柔都装进我们的邮包里。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回拾光双翼灵信囊寄语；未知键值安全返回空字符串。 */
export function getShiguangSpiritSatchelWhisper(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return SHIGUANG_SPIRIT_SATCHEL_WHISPERS['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return SHIGUANG_SPIRIT_SATCHEL_WHISPERS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return SHIGUANG_SPIRIT_SATCHEL_WHISPERS['chapter-' + normalized.slice(-1)] || '';
  return SHIGUANG_SPIRIT_SATCHEL_WHISPERS[normalized] || '';
}

/** 十六幕阿拾双肩邮包与佳节信囊悬挂专属行李铭牌时的行囊私语（6 主线章节 + 10 四季节庆）。 */
export const ASHI_RUCKSACK_TAG_WHISPERS = Object.freeze({
  'chapter-0': '阿拾行囊 · 雾笛月台：「邮包扣好了站台金星铭牌，提灯暖光就在背后轻轻晃着——第一站，我们稳稳出发。」',
  'chapter-1': '阿拾行囊 · 玻璃温室：「背囊挂上了露晶暖心行李牌，把温室湿润的花香与种子一起妥帖背在肩上。」',
  'chapter-2': '阿拾行囊 · 纸月亮剧场：「新月鎏金铭牌贴着邮包轻响，就算舞台灯光再亮，也不会忘记最初写信的心情。」',
  'chapter-3': '阿拾行囊 · 搁浅图书馆：「冰蓝小鲸行李牌替邮包记下了书海航向，每一页被找回的故事都有了落脚处。」',
  'chapter-4': '阿拾行囊 · 潮汐钟岸：「暖杏齿轮铭牌随着海风轻摆，不管潮水涨落几次，脚步都会踏在自己的节拍上。」',
  'chapter-5': '阿拾行囊 · 黎明邮局：「双翼晨星铭牌在邮包背面熠熠生辉——走了六个夜晚，这封给明天的信终于要亲手送到啦。」',
  halloween: '阿拾行囊 · 南瓜夜邮：「节日信囊别上了蓝帽南瓜铭牌，口袋里装满分给夜巷伙伴的甜糖与勇气。」',
  thanksgiving: '阿拾行囊 · 空椅子晚餐：「暖杏铃铛行李牌贴着信囊轻晃，像提醒我别忘了给沿途每位朋友道一声谢谢。」',
  christmas: '阿拾行囊 · 雪夜失物所：「金铃红心铭牌在雪夜里格外醒目，每一份托付给邮差的心意都会平安抵达。」',
  newyear: '阿拾行囊 · 零点修理铺：「朱红零点星芒铭牌扣紧信囊，把新一年的第一份期许背得稳稳当当。」',
  spring: '阿拾行囊 · 年兽的试音会：「迎春福牌镶着金星挂上肩头，走起路来都带着过年的喜庆鼓点。」',
  lantern: '阿拾行囊 · 月亮走失了：「珊瑚暖玉汤圆铭牌映着花街灯影，陪大家把走散的团圆一盏盏找回来。」',
  valentine: '阿拾行囊 · 两封没有地址的信：「绯红桃心铭牌扣在洁白信囊上，替还没寄出的温柔守好每一个字。」',
  dragonboat: '阿拾行囊 · 逆风龙舟局：「宝蓝龙舟行李牌迎风微扬，再急的逆风也挡不住并肩向前的干劲。」',
  qixi: '阿拾行囊 · 鹊桥维修日：「天青鹊桥拱门铭牌在信囊后闪着微光，再远的挂念也能一步步搭成归途。」',
  midautumn: '阿拾行囊 · 月饼里的地图：「桂金圆月铭牌散着淡淡甜香，把十六幕旅途的月色都收进行囊深处。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回阿拾邮包行李铭牌私语；未知键值安全返回空字符串。 */
export function getAshiRucksackTagWhisper(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return ASHI_RUCKSACK_TAG_WHISPERS['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return ASHI_RUCKSACK_TAG_WHISPERS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return ASHI_RUCKSACK_TAG_WHISPERS['chapter-' + normalized.slice(-1)] || '';
  return ASHI_RUCKSACK_TAG_WHISPERS[normalized] || '';
}

/** 十六幕主线同伴与节庆使者脚畔迎宾石座徽灯镌刻的守灯祝词（6 主线章节 + 10 四季节庆）。 */
export const NPC_WELCOME_PEDESTAL_BENEDICTIONS = Object.freeze({
  'chapter-0': '迎宾石座 · 雾笛月台：「绒绒在迎宾石座前点亮黄铜钟星灯：凡是愿意停下来问路的人，今晚都不会错过列车。」',
  'chapter-1': '迎宾石座 · 玻璃温室：「归先生替石座擦净露晶灯芯：慢慢走，春风和答案都喜欢从容的脚步。」',
  'chapter-2': '迎宾石座 · 纸月亮剧场：「小满在石座边摆正新月脚灯：台下永远有一盏暖光，只为你勇敢开口而亮。」',
  'chapter-3': '迎宾石座 · 搁浅图书馆：「蓝页守护的石座浮着冰蓝星鲸微光：每一段被认真倾听的往事，都会化作顺风的浪。」',
  'chapter-4': '迎宾石座 · 潮汐钟岸：「守钟人的石座嵌着暖金齿轮灯：不必追赶昨日的指针，此刻稳稳迈步便是最好的时刻。」',
  'chapter-5': '迎宾石座 · 黎明邮局：「老邮局迎宾石座绽放晨星红环：欢迎回家，第拾号邮差——明天正在门后微笑等你。」',
  halloween: '迎宾石座 · 南瓜夜邮：「夜邮使者在石座顶扣上小巫帽南瓜灯：敲敲门吧，今夜所有善意都备好了甜糖。」',
  thanksgiving: '迎宾石座 · 空椅子晚餐：「栗栗把暖杏铃铛灯安在石座前沿：不管风多大，这张长桌总为你留着热汤。」',
  christmas: '迎宾石座 · 雪夜失物所：「雪夜守灯人在石座点起冰蓝星芒：雪再厚，挂念也会循着铃声准时重逢。」',
  newyear: '迎宾石座 · 零点修理铺：「修表匠的石座立着鎏金星晶柱：旧岁的小磕碰都已修妥，只管精神饱满地迈进新年。」',
  spring: '迎宾石座 · 年兽的试音会：「小年在迎宾石座摆上朱红福印灯：鼓点已经暖好场，愿你新岁步步生光。」',
  lantern: '迎宾石座 · 月亮走失了：「提灯使者的石座映着糯白月珠：万家花灯连成一气，每一盏都在替团圆引路。」',
  valentine: '迎宾石座 · 两封没有地址的信：「信使在石座前点亮玫瑰红心灯：所有温柔写下的字句，终会在对的时刻被读懂。」',
  dragonboat: '迎宾石座 · 逆风龙舟局：「鼓手在石座刻下宝蓝龙舟徽：同心划桨的人，逆水也能闯出万顷晴波。」',
  qixi: '迎宾石座 · 鹊桥维修日：「司桥使者的石座架起天青星拱：纵隔星河万里，心意相通处便是坦途。」',
  midautumn: '迎宾石座 · 月饼里的地图：「桂影使者在石座托起鎏金弯月：无论身在何处，抬头看见的都是同一轮圆满。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回伙伴迎宾石座祝词；未知键值安全返回空字符串。 */
export function getNpcWelcomePedestalBenediction(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return NPC_WELCOME_PEDESTAL_BENEDICTIONS['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return NPC_WELCOME_PEDESTAL_BENEDICTIONS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return NPC_WELCOME_PEDESTAL_BENEDICTIONS['chapter-' + normalized.slice(-1)] || '';
  return NPC_WELCOME_PEDESTAL_BENEDICTIONS[normalized] || '';
}

/** 十六幕轻羽护符在阿拾头顶展开天顶护翼冠徽时的守护誓词（6 主线章节 + 10 四季节庆）。 */
export const FEATHER_TALISMAN_GUARDIAN_VOWS = Object.freeze({
  'chapter-0': '轻羽誓词 · 雾笛月台：「白羽托起站台金钟冠徽——就算夜雾湿滑，轻羽也会在半空稳稳接住你的第一步。」',
  'chapter-1': '轻羽誓词 · 玻璃温室：「露晶护翼在头顶舒展微光，像温室暖风替你垫好柔软叶垫，放心跃向高处花架吧。」',
  'chapter-2': '轻羽誓词 · 纸月亮剧场：「新月白羽在聚光灯下轻轻旋舞，哪怕踏空半拍，也会被温柔的晚风托回舞台。」',
  'chapter-3': '轻羽誓词 · 搁浅图书馆：「星鲸羽冠替你借来书海浮力，每一次跨过深谷都有无形的白翼在脚下护航。」',
  'chapter-4': '轻羽誓词 · 潮汐钟岸：「鎏金齿轮羽冕迎着海风张开，海浪再急，轻羽也会替你留出重新站稳的余地。」',
  'chapter-5': '轻羽誓词 · 黎明邮局：「晨星双翼在头顶化作金白冠冕——向着破晓放心起跳吧，整片天空都在托举你的来信。」',
  halloween: '轻羽誓词 · 南瓜夜邮：「暖橙羽冠捎着夜巷微风，替提糖篮的脚步稳稳掠过每一道屋檐间隙。」',
  thanksgiving: '轻羽誓词 · 空椅子晚餐：「麦金轻羽在肩头化成暖融融的风垫，护送每一份热腾腾的心意平安上桌。」',
  christmas: '轻羽誓词 · 雪夜失物所：「冰晶星羽在雪夜里轻盈盘旋，哪怕雪路打滑，也会把你稳稳送回暖灯旁。」',
  newyear: '轻羽誓词 · 零点修理铺：「零点金轮羽冠随倒计时轻转，替新岁的第一跃添上从容底气。」',
  spring: '轻羽誓词 · 年兽的试音会：「朱红福星羽冕应着春雷鼓点舒展，让每一次起跳都像乘着春风一样轻快。」',
  lantern: '轻羽誓词 · 月亮走失了：「糯白玉羽映着花灯清辉，替追月亮的脚步稳稳搭起空中浮桥。」',
  valentine: '轻羽誓词 · 两封没有地址的信：「玫瑰心羽在头顶温柔合拢，守护每一颗勇敢迈步、认真去爱的心。」',
  dragonboat: '轻羽誓词 · 逆风龙舟局：「乘风舟羽破开江面急流，逆风越劲，托起你的羽翼便越坚定。」',
  qixi: '轻羽誓词 · 鹊桥维修日：「银汉鹊羽在头顶织成轻盈星拱，陪你安稳越过云端每一处断桥。」',
  midautumn: '轻羽誓词 · 月饼里的地图：「桂月白羽洒下柔和金辉，无论跳向哪一处高台，都有团圆月色稳稳相护。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回轻羽护符守护誓词；未知键值安全返回空字符串。 */
export function getFeatherTalismanGuardianVow(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return FEATHER_TALISMAN_GUARDIAN_VOWS['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return FEATHER_TALISMAN_GUARDIAN_VOWS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return FEATHER_TALISMAN_GUARDIAN_VOWS['chapter-' + normalized.slice(-1)] || '';
  return FEATHER_TALISMAN_GUARDIAN_VOWS[normalized] || '';
}

/** 十六幕借景小戏轨道分岔铜铃由拾光拨转时的道岔清音（6 主线章节 + 10 四季节庆）。 */
export const CAP_SWITCH_JUNCTION_CHIMES = Object.freeze({
  'chapter-0': '道岔清音 · 雾笛月台：「叮当——黄铜星冠道岔轻快一转，把小火车的车灯稳稳拨向下一处候车窗。」',
  'chapter-1': '道岔清音 · 玻璃温室：「叮当——露晶道岔铃轻轻合鸣，把温润晨露分流进正待发芽的陶土花床。」',
  'chapter-2': '道岔清音 · 纸月亮剧场：「叮当——新月道岔铃应声旋开，替纸月亮把追光准准投向下一幕布景。」',
  'chapter-3': '道岔清音 · 搁浅图书馆：「叮当——冰蓝航标道岔轻摆船头，引着小纸鲸绕过暗礁书架游向暖灯。」',
  'chapter-4': '道岔清音 · 潮汐钟岸：「叮当——鎏金齿轮道岔扣合节拍，让顺风航线与海岸钟摆同频合拢。」',
  'chapter-5': '道岔清音 · 黎明邮局：「叮当——红心分拣道岔清脆扳动，给明天的信沿着金光滑槽直抵破晓天窗。」',
  halloween: '道岔清音 · 南瓜夜邮：「叮当——暖橙南瓜道岔眨眼转向，把甜糖小车引往还没敲门的小院。」',
  thanksgiving: '道岔清音 · 空椅子晚餐：「叮当——麦香铜铃道岔温柔拨开，让热汤与烛火顺着长桌暖到每一张椅子。」',
  christmas: '道岔清音 · 雪夜失物所：「叮当——冰蓝雪星道岔清脆摇响，替迷路的雪橇礼物切入归家雪道。」',
  newyear: '道岔清音 · 零点修理铺：「叮当——零点金轮道岔准时换轨，把礼花引信直送上跨年最高空。」',
  spring: '道岔清音 · 年兽的试音会：「叮当——朱红福星道岔应鼓而动，把迎春暖意一路送进千家檐角。」',
  lantern: '道岔清音 · 月亮走失了：「叮当——糯白汤圆道岔轻快旋身，替小兔花灯点亮拐角处的下一串灯谜。」',
  valentine: '道岔清音 · 两封没有地址的信：「叮当——玫瑰桃心道岔在半空温柔并轨，让两份挂念在同一站台相遇。」',
  dragonboat: '道岔清音 · 逆风龙舟局：「叮当——顺水小舟道岔劈波转向，借着鼓点一举切进江心顺流。」',
  qixi: '道岔清音 · 鹊桥维修日：「叮当——银汉星拱道岔轻轻合拢，把散落的星桥一段段接回云端。」',
  midautumn: '道岔清音 · 月饼里的地图：「叮当——桂月道岔铃洒下清辉，把每一条思念的支流都引向团圆圆月。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回借景小戏道岔清音；未知键值安全返回空字符串。 */
export function getCapSwitchJunctionChime(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return CAP_SWITCH_JUNCTION_CHIMES['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return CAP_SWITCH_JUNCTION_CHIMES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return CAP_SWITCH_JUNCTION_CHIMES['chapter-' + normalized.slice(-1)] || '';
  return CAP_SWITCH_JUNCTION_CHIMES[normalized] || '';
}

/** 十六幕远景天际引航灯塔尖阁遥映前路时的航标歌谣（6 主线章节 + 10 四季节庆）。 */
export const HORIZON_SANCTUARY_BEACON_BALLADS = Object.freeze({
  'chapter-0': '天际航标 · 雾笛月台：「远方天际的钟顶灯塔一直亮着，两盏诗灯亮齐那一刻，整座月台的晨光都会向你招手。」',
  'chapter-1': '天际航标 · 玻璃温室：「花廊尽头耸立着露晶灯塔，替每一粒不怕慢的种子守望春晓。」',
  'chapter-2': '天际航标 · 纸月亮剧场：「天边新月灯塔静静映着幕布，无论你写下哪一种回音，都有温柔掌声在前方相迎。」',
  'chapter-3': '天际航标 · 搁浅图书馆：「远海天际的航船灯塔高悬不灭，替走出书页的旅人照亮通往海岸的桥。」',
  'chapter-4': '天际航标 · 潮汐钟岸：「海岬尽头的齿轮灯塔与涛声同频，把每一次抉择都温柔收进时光航图。」',
  'chapter-5': '天际航标 · 黎明邮局：「破晓天际的红心灯塔已披上金冕——给明天的一封信，正迎着第一缕朝阳抵达。」',
  halloween: '天际航标 · 南瓜夜邮：「夜巷尽头的暖橙灯塔眨着微光，护送每一颗勇敢敲门的心满载而归。」',
  thanksgiving: '天际航标 · 空椅子晚餐：「秋夜天边的麦金灯塔暖意融融，替远道归家的人远远照亮门前小径。」',
  christmas: '天际航标 · 雪夜失物所：「雪原尽头的冰星灯塔彻夜长明，让每一份挂念都在风雪里找回归途。」',
  newyear: '天际航标 · 零点修理铺：「跨年天际的金轮灯塔准时焕彩，陪你把崭新的愿望写进第一页晨光。」',
  spring: '天际航标 · 年兽的试音会：「春夜远方的朱红福星灯塔熠熠生辉，把万家团圆的喜气连成一片星海。」',
  lantern: '天际航标 · 月亮走失了：「花街天际的玉月灯塔柔光流转，无论走过多少灯巷，抬头便是团圆方向。」',
  valentine: '天际航标 · 两封没有地址的信：「天边玫瑰心塔静静守候，见证每一句郑重写下的真诚回音。」',
  dragonboat: '天际航标 · 逆风龙舟局：「江天交界处的龙舟航塔乘风破浪，为同心划桨的旅伴点亮顺水金波。」',
  qixi: '天际航标 · 鹊桥维修日：「银汉彼岸的星拱灯塔遥相呼应，让跨越夜空的思念稳稳抵达。」',
  midautumn: '天际航标 · 月饼里的地图：「桂影天际的弯月灯塔澄澈圆满，把十六幕星夜的温柔尽数珍藏。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回远景天际航标歌谣；未知键值安全返回空字符串。 */
export function getHorizonSanctuaryBeaconBallad(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return HORIZON_SANCTUARY_BEACON_BALLADS['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return HORIZON_SANCTUARY_BEACON_BALLADS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return HORIZON_SANCTUARY_BEACON_BALLADS['chapter-' + normalized.slice(-1)] || '';
  return HORIZON_SANCTUARY_BEACON_BALLADS[normalized] || '';
}

/** 十六幕脑洞八音盒正面专属发条花柄轻旋时的摇篮曲短诗（6 主线章节 + 10 四季节庆）。 */
export const MUSICBOX_KEY_LULLABY_VERSES = Object.freeze({
  'chapter-0': '发条摇篮曲 · 雾笛月台：「叮咚——金星发条柄缓缓回旋，把夜车铁轨的节拍拧成一首不怕出发的摇篮曲。」',
  'chapter-1': '发条摇篮曲 · 玻璃温室：「叮咚——露晶发条柄轻转半圈，叶尖滴落的晨露便在帽盒里奏出清亮琶音。」',
  'chapter-2': '发条摇篮曲 · 纸月亮剧场：「叮咚——新月发条柄顺着追光轻旋，把每一句轻轻念出的台词谱成温柔慢板。」',
  'chapter-3': '发条摇篮曲 · 搁浅图书馆：「叮咚——小舟发条柄拨动书海涟漪，蓝页的呼吸与八音盒音梳同频轻唱。」',
  'chapter-4': '发条摇篮曲 · 潮汐钟岸：「叮咚——齿轮发条柄稳稳咬合，把海风与钟摆都调回最让你安心的速度。」',
  'chapter-5': '发条摇篮曲 · 黎明邮局：「叮咚——绯红桃心发条柄转满最后一格，整座黎明邮局的晨钟都在为你伴奏。」',
  halloween: '发条摇篮曲 · 南瓜夜邮：「叮咚——暖橙发条柄蹦出俏皮三拍子，连影子都踩着糖果节拍轻轻摇晃。」',
  thanksgiving: '发条摇篮曲 · 空椅子晚餐：「叮咚——麦金发条柄流淌出壁炉暖音，像热汤端上长桌时轻柔升起的白雾。」',
  christmas: '发条摇篮曲 · 雪夜失物所：「叮咚——冰星发条柄旋出清脆雪铃调，替每一件归家礼物盖上晚安音符。」',
  newyear: '发条摇篮曲 · 零点修理铺：「叮咚——鎏金发条柄走过零点刻度，第一串跨年音符在星夜里清亮绽放。」',
  spring: '发条摇篮曲 · 年兽的试音会：「叮咚——朱红福星发条柄敲响欢快春调，小年兽晃着耳朵跟上了你的节拍。」',
  lantern: '发条摇篮曲 · 月亮走失了：「叮咚——糯白发条柄漾开元宵软曲，万盏花灯顺着旋律一盏接一盏亮起。」',
  valentine: '发条摇篮曲 · 两封没有地址的信：「叮咚——红心发条柄轻轻回旋，把两封未署名的心意织成双声部和弦。」',
  dragonboat: '发条摇篮曲 · 逆风龙舟局：「叮咚——龙舟发条柄奏出明快桨声，鼓点与水花在八音盒里并肩向前。」',
  qixi: '发条摇篮曲 · 鹊桥维修日：「叮咚——星拱发条柄流转银汉清音，鹊羽每扇动一下便落下一颗清亮音符。」',
  midautumn: '发条摇篮曲 · 月饼里的地图：「叮咚——桂月弯弓发条柄轻轻旋满，把团圆夜的桂花香酿成悠长尾音。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回八音盒发条摇篮曲短诗；未知键值安全返回空字符串。 */
export function getMusicboxKeyLullabyVerse(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return MUSICBOX_KEY_LULLABY_VERSES['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return MUSICBOX_KEY_LULLABY_VERSES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return MUSICBOX_KEY_LULLABY_VERSES['chapter-' + normalized.slice(-1)] || '';
  return MUSICBOX_KEY_LULLABY_VERSES[normalized] || '';
}

/** 十六幕谜灯全部解开后门前浮现的归途三级引路星阶短诗（6 主线章节 + 10 四季节庆）。 */
export const EXIT_WAYFINDER_STEPSTONE_VERSES = Object.freeze({
  'chapter-0': '引路三级星阶 · 苔灯站台：「第一阶听清汽笛，第二阶收好车票，第三阶跨进星门——浓雾之后的轨道已经为你亮起。」',
  'chapter-1': '引路三级星阶 · 倒流温室：「第一阶接住雨露，第二阶护好新芽，第三阶推开玻璃门——春风正等在门廊外与你同行。」',
  'chapter-2': '引路三级星阶 · 借月剧场：「第一阶拾起折光，第二阶向自己鞠躬，第三阶迈过红丝绒帷幕——下一幕天光格外清亮。」',
  'chapter-3': '引路三级星阶 · 鲸落书库：「第一阶合上旧注脚，第二阶夹好金书签，第三阶扬帆出港——深海之上的高窗已见晨星。」',
  'chapter-4': '引路三级星阶 · 钟摆海岸：「第一阶与海潮讲和，第二阶拨正秒针，第三阶踏上归岸——时间正温柔托着你的脚踝。」',
  'chapter-5': '引路三级星阶 · 黎明邮局：「第一阶封好红火漆，第二阶盖下日月戳，第三阶迈向破晓——给明天的信已经稳稳抵达。」',
  halloween: '引路三级星阶 · 南瓜夜邮：「三级暖橙糖果星阶一路亮到拱门前，连最怕黑的小影子都蹦跳着跟上了你。」',
  thanksgiving: '引路三级星阶 · 空椅子晚餐：「三级麦金暖铃星阶铺向烛光餐桌，每一句迟到的谢谢都找到了热腾腾的座位。」',
  christmas: '引路三级星阶 · 雪夜失物所：「三级冰蓝雪星阶在风雪里闪着金边，所有系好红丝带的礼物都认得回家的门。」',
  newyear: '引路三级星阶 · 零点修理铺：「三级鎏金齿轮星阶走完最后三秒，崭新的第一页日历在门扉彼端清亮展开。」',
  spring: '引路三级星阶 · 年兽的试音会：「三级朱红福星阶踩出欢快鼓点，小年兽摇着尾巴目送你迈进春夜万家灯火。」',
  lantern: '引路三级星阶 · 月亮走失了：「三级糯白玉兔星阶映着满街花灯，走散的小月亮已经在门前团圆守候。」',
  valentine: '引路三级星阶 · 两封没有地址的信：「三级绯红桃心星阶把两份勇气连成一线，心意相通的人终会在光里重逢。」',
  dragonboat: '引路三级星阶 · 逆风龙舟局：「三级星蓝龙舟阶破开逆风浪花，齐心划出的每一桨都算数。」',
  qixi: '引路三级星阶 · 鹊桥维修日：「三级银汉星拱阶稳稳搭好云路，此岸与彼岸的灯火终于连成同一道银河。」',
  midautumn: '引路三级星阶 · 月饼里的地图：「三级桂月弯弓星阶收拢千里月色，所有思念都在今夜拼成了圆满。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回归途三级引路星阶短诗；未知键值安全返回空字符串。 */
export function getExitWayfinderStepstoneVerse(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return EXIT_WAYFINDER_STEPSTONE_VERSES['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return EXIT_WAYFINDER_STEPSTONE_VERSES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return EXIT_WAYFINDER_STEPSTONE_VERSES['chapter-' + normalized.slice(-1)] || '';
  return EXIT_WAYFINDER_STEPSTONE_VERSES[normalized] || '';
}

/** 十六幕收集记忆或礼物后振翅飞回阿拾脑洞时的念头归巢风铃诗（6 主线章节 + 10 四季节庆）。 */
export const THOUGHT_FLIGHT_HOMECOMING_CHIMES = Object.freeze({
  'chapter-0': '念头归巢 · 苔灯站台：「噗簌——铜铃信使拍拍白翅膀飞进帽檐，把第一声站台问候稳稳安放进脑海。」',
  'chapter-1': '念头归巢 · 倒流温室：「噗簌——露晶信使携着温润花气落回帽盒，让还没发芽的愿望先有一间暖房。」',
  'chapter-2': '念头归巢 · 借月剧场：「噗簌——弯月信使披着银白追光归巢，连最害羞的独白都被轻轻收藏。」',
  'chapter-3': '念头归巢 · 鲸落书库：「噗簌——小舟信使载着深海书香飞入脑洞，每一页旧心事都化作轻盈涟漪。」',
  'chapter-4': '念头归巢 · 钟摆海岸：「噗簌——齿轮信使踏着舒缓潮声飞回帽顶，替匆忙的思绪调回从容节拍。」',
  'chapter-5': '念头归巢 · 黎明邮局：「噗簌——绯红桃心信使衔着晨曦落入脑海，给明天的那封信已经在心底发亮。」',
  halloween: '念头归巢 · 南瓜夜邮：「噗簌——暖橙糖灯信使转着圈飞回帽盒，把奇夜里的甜意酿成勇敢的小火苗。」',
  thanksgiving: '念头归巢 · 空椅子晚餐：「噗簌——麦金暖铃信使带着烘焙余温归巢，让心头整晚都像刚喝过热汤。」',
  christmas: '念头归巢 · 雪夜失物所：「噗簌——冰星信使抖落细碎雪光飞进帽檐，每一份找回的善意都安然入梦。」',
  newyear: '念头归巢 · 零点修理铺：「噗簌——鎏金齿轮信使衔着零点星火归巢，替新一年的心愿拧满第一格发条。」',
  spring: '念头归巢 · 年兽的试音会：「噗簌——朱红福星信使踩着春鼓余韵飞回脑海，把热闹与平安一起收好。」',
  lantern: '念头归巢 · 月亮走失了：「噗簌——糯白玉兔信使捧着团圆灯影归巢，连梦里都亮起一串暖融融的花灯。」',
  valentine: '念头归巢 · 两封没有地址的信：「噗簌——绯红桃心信使双翼轻合落回帽盒，把两份温柔心意叠在同一页。」',
  dragonboat: '念头归巢 · 逆风龙舟局：「噗簌——龙舟信使乘着清亮水花飞入脑洞，并肩向前的鼓点仍在耳畔回响。」',
  qixi: '念头归巢 · 鹊桥维修日：「噗簌——银汉星拱信使掠过云端归巢，把跨越星河的默契轻轻系在心间。」',
  midautumn: '念头归巢 · 月饼里的地图：「噗簌——桂月弯弓信使携着清甜桂香落回帽顶，万里月色在脑海里拼成圆满。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回念头归巢风铃诗；未知键值安全返回空字符串。 */
export function getThoughtFlightHomecomingChime(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return THOUGHT_FLIGHT_HOMECOMING_CHIMES['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return THOUGHT_FLIGHT_HOMECOMING_CHIMES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return THOUGHT_FLIGHT_HOMECOMING_CHIMES['chapter-' + normalized.slice(-1)] || '';
  return THOUGHT_FLIGHT_HOMECOMING_CHIMES[normalized] || '';
}

/** 十六幕出口星门左右双扉推开时浮雕门环与圆章共鸣的破晓门环诗（6 主线章节 + 10 四季节庆）。 */
export const SANCTUARY_DOOR_KNOCKER_SONNETS = Object.freeze({
  'chapter-0': '星门双扉 · 苔灯站台：「咔哒——双扉铜铃圆章向两侧徐徐敞开，雾后第一班列车的暖光扑面而来。」',
  'chapter-1': '星门双扉 · 倒流温室：「咔哒——双扉露晶圆章轻轻退向花廊两侧，满园新绿的清香随春风涌出。」',
  'chapter-2': '星门双扉 · 借月剧场：「咔哒——双扉弯月圆章对仗旋开，红丝绒门扉之后是一片不必谢幕的晴夜。」',
  'chapter-3': '星门双扉 · 鲸落书库：「咔哒——双扉航舟圆章平稳洞开，高窗外的海平线已洒满温柔晨辉。」',
  'chapter-4': '星门双扉 · 钟摆海岸：「咔哒——双扉齿轮圆章解开旧锁，潮声与晨钟一左一右迎你跨过门槛。」',
  'chapter-5': '星门双扉 · 黎明邮局：「咔哒——双扉鎏金心印圆章豁然敞开，漫天破晓霞光把你的影子拉得温暖又修长。」',
  halloween: '星门双扉 · 南瓜夜邮：「咔哒——双扉暖橙糖灯圆章轻响洞开，门外整条星街都在为小邮差鼓掌。」',
  thanksgiving: '星门双扉 · 空椅子晚餐：「咔哒——双扉麦金暖铃圆章徐徐推开，壁炉与热汤的香气从门扉间漫出。」',
  christmas: '星门双扉 · 雪夜失物所：「咔哒——双扉冰星圆章清脆开启，初雪映着万家暖窗迎接每一份归礼。」',
  newyear: '星门双扉 · 零点修理铺：「咔哒——双扉鎏金齿轮圆章准点敞开，新岁的晨风轻轻拂过你的帽檐。」',
  spring: '星门双扉 · 年兽的试音会：「咔哒——双扉春星圆章喜庆推开，红灯笼与春鼓把前路照得通明。」',
  lantern: '星门双扉 · 月亮走失了：「咔哒——双扉花灯圆章柔光绽放，团圆月色穿过门廊稳稳落在手心。」',
  valentine: '星门双扉 · 两封没有地址的信：「咔哒——双扉心印圆章温柔敞开，两份真诚心意在晨光里并肩同行。」',
  dragonboat: '星门双扉 · 逆风龙舟局：「咔哒——双扉龙舟圆章破浪开启，顺风的晴空已在门外铺开万里。」',
  qixi: '星门双扉 · 鹊桥维修日：「咔哒——双扉银汉星拱圆章轻盈敞开，云桥彼端的灯火近在咫尺。」',
  midautumn: '星门双扉 · 月饼里的地图：「咔哒——双扉桂月弯弓圆章圆满洞开，清甜桂风一路送你回到灯火深处。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回星门双扉门环诗；未知键值安全返回空字符串。 */
export function getSanctuaryDoorKnockerSonnet(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return SANCTUARY_DOOR_KNOCKER_SONNETS['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return SANCTUARY_DOOR_KNOCKER_SONNETS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return SANCTUARY_DOOR_KNOCKER_SONNETS['chapter-' + normalized.slice(-1)] || '';
  return SANCTUARY_DOOR_KNOCKER_SONNETS[normalized] || '';
}

/** 十六幕拾光释放灵光脉冲波时莲心共鸣徽章荡开的清音诗（6 主线章节 + 10 四季节庆）。 */
export const SOUL_PULSE_LOTUS_VERSES = Object.freeze({
  'chapter-0': '灵波莲心 · 苔灯站台：「铮——铜铃莲心荡开星蓝水纹，夜雾里藏着的回声一下子听见了你的呼唤。」',
  'chapter-1': '灵波莲心 · 倒流温室：「铮——露晶莲心漾出清亮光圈，玻璃穹顶下的每一片新叶都跟着轻轻舒展。」',
  'chapter-2': '灵波莲心 · 借月剧场：「铮——新月莲心化作银白涟漪，把散落在观众席间的微光温柔拢回舞台。」',
  'chapter-3': '灵波莲心 · 鲸落书库：「铮——小舟莲心推开层层书浪，沉睡在深海书架间的诗句纷纷泛起金边。」',
  'chapter-4': '灵波莲心 · 钟摆海岸：「铮——齿轮莲心伴着海潮轻鸣，让急促的秒针与浪花一起放慢呼吸。」',
  'chapter-5': '灵波莲心 · 黎明邮局：「铮——红心莲心绽开破晓金环，整座邮局的晨钟都与拾光同频应答。」',
  halloween: '灵波莲心 · 南瓜夜邮：「铮——暖橙糖灯莲心漾开俏皮星波，连躲在门后的小惊喜都探出了头。」',
  thanksgiving: '灵波莲心 · 空椅子晚餐：「铮——麦金暖铃莲心散作融融暖意，像壁炉火光轻轻抚过每一把木椅。」',
  christmas: '灵波莲心 · 雪夜失物所：「铮——冰星莲心旋开清澈雪铃波，替风雪夜里的归礼点亮路标。」',
  newyear: '灵波莲心 · 零点修理铺：「铮——鎏金齿轮莲心荡出清脆钟韵，把旧岁停滞的发条温柔唤醒。」',
  spring: '灵波莲心 · 年兽的试音会：「铮——朱红春星莲心绽出欢快涟漪，小年兽竖起耳朵接住了这拍暖音。」',
  lantern: '灵波莲心 · 月亮走失了：「铮——糯白花灯莲心漾开团圆柔波，千盏灯影顺着水纹一齐亮起。」',
  valentine: '灵波莲心 · 两封没有地址的信：「铮——绯红桃心莲心轻颤成双环，让未曾署名的话语稳稳抵达彼岸。」',
  dragonboat: '灵波莲心 · 逆风龙舟局：「铮——龙舟莲心激起清亮星澜，逆风的水面为你让出一条明朗航道。」',
  qixi: '灵波莲心 · 鹊桥维修日：「铮——银汉星拱莲心化作鹊羽清波，云桥两端的星火隔空相映。」',
  midautumn: '灵波莲心 · 月饼里的地图：「铮——桂月弯弓莲心荡开满月清辉，把散落四方的思念温柔收拢。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回灵光脉冲莲心清音诗；未知键值安全返回空字符串。 */
export function getSoulPulseLotusVerse(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return SOUL_PULSE_LOTUS_VERSES['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return SOUL_PULSE_LOTUS_VERSES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return SOUL_PULSE_LOTUS_VERSES['chapter-' + normalized.slice(-1)] || '';
  return SOUL_PULSE_LOTUS_VERSES[normalized] || '';
}

/** 十六幕弹跳伞菌茎部蝴蝶结与信物领扣随跳跃回弹时的轻跃童谣（6 主线章节 + 10 四季节庆）。 */
export const MUSHROOM_BOUNCE_BOWTIE_RHYMES = Object.freeze({
  'chapter-0': '伞菌领结谣 · 苔灯站台：「噗呦——系着铜铃领结的小伞菌弯弯腰，把你稳稳托上雾顶的高台。」',
  'chapter-1': '伞菌领结谣 · 倒流温室：「噗呦——缀着露晶领结的小伞菌抖落暖光孢子，送你轻轻够到天窗花枝。」',
  'chapter-2': '伞菌领结谣 · 借月剧场：「噗呦——别着新月领结的小伞菌打起拍子，替你蹦出一个漂亮的舞台登场。」',
  'chapter-3': '伞菌领结谣 · 鲸落书库：「噗呦——扣着小舟领结的小伞菌鼓起脸颊，一跃把你送上高耸的书脊走廊。」',
  'chapter-4': '伞菌领结谣 · 钟摆海岸：「噗呦——挂着齿轮领结的小伞菌踩准海风节拍，托着你越过潮汐礁台。」',
  'chapter-5': '伞菌领结谣 · 黎明邮局：「噗呦——系着鎏金心印领结的小伞菌笑弯了眼，把你送向漫天晨光。」',
  halloween: '伞菌领结谣 · 南瓜夜邮：「噗呦——糖灯领结随跳跃一闪一闪，小伞菌替夜邮差弹起一串甜软星尘。」',
  thanksgiving: '伞菌领结谣 · 空椅子晚餐：「噗呦——麦金暖铃领结叮当作响，小伞菌稳稳把你托向热闹的烛光窗台。」',
  christmas: '伞菌领结谣 · 雪夜失物所：「噗呦——冰星领结抖落晶莹雪花，小伞菌助你轻巧跃上覆雪屋檐。」',
  newyear: '伞菌领结谣 · 零点修理铺：「噗呦——鎏金齿轮领结欢快轻转，小伞菌把跨年第一步弹得又高又稳。」',
  spring: '伞菌领结谣 · 年兽的试音会：「噗呦——迎春福星领结随鼓点轻颤，小伞菌笑着送你跃上红灯笼长廊。」',
  lantern: '伞菌领结谣 · 月亮走失了：「噗呦——糯白花灯领结亮起柔光，小伞菌托你跳进满天灯影里找月亮。」',
  valentine: '伞菌领结谣 · 两封没有地址的信：「噗呦——白绒桃心领结轻轻扇动，小伞菌替勇气十足的邮差搭一把云梯。」',
  dragonboat: '伞菌领结谣 · 逆风龙舟局：「噗呦——龙舟领结乘风扬起，小伞菌迎着浪花把你高高送上晴空。」',
  qixi: '伞菌领结谣 · 鹊桥维修日：「噗呦——银汉星拱领结泛起微光，小伞菌像小喜鹊一样托你跃过云隙。」',
  midautumn: '伞菌领结谣 · 月饼里的地图：「噗呦——桂月弯弓领结漾开甜香，小伞菌把你稳稳弹向团圆高台。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回伞菌领结轻跃童谣；未知键值安全返回空字符串。 */
export function getMushroomBounceBowtieRhyme(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return MUSHROOM_BOUNCE_BOWTIE_RHYMES['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return MUSHROOM_BOUNCE_BOWTIE_RHYMES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return MUSHROOM_BOUNCE_BOWTIE_RHYMES['chapter-' + normalized.slice(-1)] || '';
  return MUSHROOM_BOUNCE_BOWTIE_RHYMES[normalized] || '';
}

/** 十六幕上升暖风流柱顶端星盘风标轻旋时的晴音短诗（6 主线章节 + 10 四季节庆）。 */
export const WIND_WEATHERVANE_ZENITH_CHIMES = Object.freeze({
  'chapter-0': '风标晴音 · 苔灯站台：「呼——风顶铜铃风标轻轻打转，替拾光指明雾层上方最平稳的气流。」',
  'chapter-1': '风标晴音 · 倒流温室：「呼——风顶露晶风标漾开暖湿花风，托着翅膀一路滑向玻璃高穹。」',
  'chapter-2': '风标晴音 · 借月剧场：「呼——风顶弯月风标顺着幕间晚风轻旋，把每一缕勇气都稳稳接住。」',
  'chapter-3': '风标晴音 · 鲸落书库：「呼——风顶航舟风标扬起书页清风，领你轻松越过层叠高阁。」',
  'chapter-4': '风标晴音 · 钟摆海岸：「呼——风顶齿轮风标迎着海鸥航向回旋，潮汐与海风都成了你的顺风船。」',
  'chapter-5': '风标晴音 · 黎明邮局：「呼——风顶红心风标沐着破晓第一缕晨风，把远航信件送上云端。」',
  halloween: '风标晴音 · 南瓜夜邮：「呼——糖灯风标在星夜暖风尖端打起旋儿，连披风边角都飞得轻快。」',
  thanksgiving: '风标晴音 · 空椅子晚餐：「呼——暖铃风标乘着烘焙热气悠悠旋转，替晚归的人留住一束暖流。」',
  christmas: '风标晴音 · 雪夜失物所：「呼——冰星风标拨开轻柔雪絮，风柱顶端亮起清澈如铃的指路星。」',
  newyear: '风标晴音 · 零点修理铺：「呼——鎏金齿轮风标随跨年清风轻转，新岁的第一阵好风正托着你向上。」',
  spring: '风标晴音 · 年兽的试音会：「呼——朱红春星风标迎着暖春熏风欢唱，高处的红灯笼触手可及。」',
  lantern: '风标晴音 · 月亮走失了：「呼——花灯风标在暖风之巅轻轻摇曳，替你把高空灯影照得一清二楚。」',
  valentine: '风标晴音 · 两封没有地址的信：「呼——桃心风标随晚风温柔指向同一片星空，心意再远也能顺风抵达。」',
  dragonboat: '风标晴音 · 逆风龙舟局：「呼——龙舟风标在高处调转风向，把迎面劲风化作助你腾跃的羽翼。」',
  qixi: '风标晴音 · 鹊桥维修日：「呼——银汉星拱风标轻旋于云流之巅，替鹊桥两端牵稳清风。」',
  midautumn: '风标晴音 · 月饼里的地图：「呼——桂月弯弓风标携着高处桂香回旋，满月清风一路护送你登高望远。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回暖风顶冠风标晴音诗；未知键值安全返回空字符串。 */
export function getWindWeathervaneZenithChime(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return WIND_WEATHERVANE_ZENITH_CHIMES['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return WIND_WEATHERVANE_ZENITH_CHIMES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return WIND_WEATHERVANE_ZENITH_CHIMES['chapter-' + normalized.slice(-1)] || '';
  return WIND_WEATHERVANE_ZENITH_CHIMES[normalized] || '';
}

/** 十六幕记忆残页与节日礼笺边角象牙白书签吊牌上的邮差边注（6 主线章节 + 10 四季节庆）。 */
export const STORY_MEMORY_BOOKMARK_NOTES = Object.freeze({
  'chapter-0': '书签边注 · 苔灯站台：「第一星记下检票铃，第二星记下回程窗，第三星记下为你拨快的那一分钟。」',
  'chapter-1': '书签边注 · 倒流温室：「第一星收好花盆名牌，第二星护住靴中金种，第三星留给初绽的第一片新叶。」',
  'chapter-2': '书签边注 · 借月剧场：「第一星夹在剧本末页，第二星压着首排票根，第三星系在歪月亮围巾尾端。」',
  'chapter-3': '书签边注 · 鲸落书库：「第一星贴着旧借阅卡，第二星映着化海晶珠，第三星化作慢读的雪白羽签。」',
  'chapter-4': '书签边注 · 钟摆海岸：「第一星别住修表便条，第二星量过钟摆刻痕，第三星印在湿润的新脚印旁。」',
  'chapter-5': '书签边注 · 黎明邮局：「第一星望见远方邮亭，第二星温着日出热茶，第三星替明天留出一角晨阳。」',
  halloween: '书签边注 · 南瓜夜邮：「三颗暖金星钉别在糖纸边角，记下今夜每一扇愿意为温柔敞开的门。」',
  thanksgiving: '书签边注 · 空椅子晚餐：「三颗麦金星钉夹在食谱页边，把迟到的道谢也熬成了暖胃浓汤。」',
  christmas: '书签边注 · 雪夜失物所：「三颗冰蓝星钉系在礼盒丝带上，替所有归家心意标好门牌。」',
  newyear: '书签边注 · 零点修理铺：「三颗鎏金星钉压在新日历首页，陪你把每一次重试都写成新篇。」',
  spring: '书签边注 · 年兽的试音会：「三颗朱红星钉别在春联卷轴旁，记下小年兽最得意的一拍鼓声。」',
  lantern: '书签边注 · 月亮走失了：「三颗花灯星钉悬在灯谜签尾，照亮巷口每一段团圆归途。」',
  valentine: '书签边注 · 两封没有地址的信：「三颗桃心星钉封住信笺折角，把双向奔赴的勇气妥帖珍藏。」',
  dragonboat: '书签边注 · 逆风龙舟局：「三颗星蓝星钉系在五彩丝绳端，见证逆风里同舟共济的每一桨。」',
  qixi: '书签边注 · 鹊桥维修日：「三颗银汉星钉扣住云桥图纸，让隔河相望的问候稳稳相连。」',
  midautumn: '书签边注 · 月饼里的地图：「三颗桂月星钉拼合地图折痕，把散落各处的思念拢成满月。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回邮差书签边注；未知键值安全返回空字符串。 */
export function getStoryMemoryBookmarkNote(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return STORY_MEMORY_BOOKMARK_NOTES['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return STORY_MEMORY_BOOKMARK_NOTES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return STORY_MEMORY_BOOKMARK_NOTES['chapter-' + normalized.slice(-1)] || '';
  return STORY_MEMORY_BOOKMARK_NOTES[normalized] || '';
}

/** 十六幕可移动摆渡浮台双翼船首像匀速往返时的摆渡云台谣（6 主线章节 + 10 四季节庆）。 */
export const MOVING_PLATFORM_FERRY_CHANTS = Object.freeze({
  'chapter-0': '摆渡云台谣 · 苔灯站台：「咿呀——铜铃船首浮台稳稳滑过雾涧，替夜车旅客接通两座站台。」',
  'chapter-1': '摆渡云台谣 · 倒流温室：「咿呀——露晶船首浮台穿过雨珠花廊，不慌不忙等你踩稳再起航。」',
  'chapter-2': '摆渡云台谣 · 借月剧场：「咿呀——弯月船首浮台顺着追光横渡，把主角从幕侧温柔送到台中央。」',
  'chapter-3': '摆渡云台谣 · 鲸落书库：「咿呀——航舟船首浮台巡游于高耸书架之间，替慢读者搭起流动书桥。」',
  'chapter-4': '摆渡云台谣 · 钟摆海岸：「咿呀——齿轮船首浮台合着钟摆节拍往返，把礁石间的海阔天高变成坦途。」',
  'chapter-5': '摆渡云台谣 · 黎明邮局：「咿呀——心印船首浮台沐着晨曦升降，送每一封信稳稳登上破晓钟楼。」',
  halloween: '摆渡云台谣 · 南瓜夜邮：「咿呀——糖灯船首浮台在星夜檐角轻盈往返，接住每一串欢快脚步。」',
  thanksgiving: '摆渡云台谣 · 空椅子晚餐：「咿呀——暖铃船首浮台载着烘焙暖香滑行，把远客一路迎到长桌旁。」',
  christmas: '摆渡云台谣 · 雪夜失物所：「咿呀——冰星船首浮台掠过飘雪街巷，替归礼搭起不打滑的暖桥。」',
  newyear: '摆渡云台谣 · 零点修理铺：「咿呀——鎏金齿轮船首浮台准点衔接刻度，陪你稳稳迈过零点天堑。」',
  spring: '摆渡云台谣 · 年兽的试音会：「咿呀——迎春船首浮台踏着鼓点轻快巡游，红灯笼在两侧为你夹道喝彩。」',
  lantern: '摆渡云台谣 · 月亮走失了：「咿呀——花灯船首浮台漾开柔光水波，载着寻月人穿行万盏灯海。」',
  valentine: '摆渡云台谣 · 两封没有地址的信：「咿呀——桃心船首浮台在星光间往来牵线，让两端的思念不再隔空相望。」',
  dragonboat: '摆渡云台谣 · 逆风龙舟局：「咿呀——龙舟船首浮台劈开逆风白浪，稳稳送你越过最宽的一段江面。」',
  qixi: '摆渡云台谣 · 鹊桥维修日：「咿呀——银汉星拱船首浮台衔起云阶，替未完工的鹊桥先渡有心人。」',
  midautumn: '摆渡云台谣 · 月饼里的地图：「咿呀——桂月船首浮台披着满月银辉往返，把千里归途缩成一步之遥。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回移动浮台摆渡云台谣；未知键值安全返回空字符串。 */
export function getMovingPlatformFerryChant(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return MOVING_PLATFORM_FERRY_CHANTS['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return MOVING_PLATFORM_FERRY_CHANTS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return MOVING_PLATFORM_FERRY_CHANTS['chapter-' + normalized.slice(-1)] || '';
  return MOVING_PLATFORM_FERRY_CHANTS[normalized] || '';
}

export const TURNTABLE_SHOWCASE_CENTURY_ODES = Object.freeze({
  'chapter-0': '展台百八十颂 · 苔光站台：「四角星冠映亮始发铜铃，第百八十次擦拭检票台，每一声问候都如初见般清澈。」',
  'chapter-1': '展台百八十颂 · 回声温室：「四角晶尖托住天窗晨露，不必催促抽芽的种子，时光自会把回音酿成花期。」',
  'chapter-2': '展台百八十颂 · 借月剧场：「四角新月冠徽折出柔白追光，无论坐在第几排，今夜都有一束月色替你留座。」',
  'chapter-3': '展台百八十颂 · 鲸落书馆：「四角星鲸冠徽轻托书海潮汐，装不下的心事都化作浮游微光，在深海里安稳呼吸。」',
  'chapter-4': '展台百八十颂 · 钟摆海岸：「四角金轮冠徽稳住潮汐节拍，慢下来的那半秒，正好够勇敢的脚步跃向彼岸。」',
  'chapter-5': '展台百八十颂 · 黎明邮局：「四角破晓心星冠徽齐齐点亮，百八十封夜航长信穿过星河，终于在晨光里亲手送达。」',
  halloween: '展台百八十颂 · 南瓜灯借火夜：「四角巫帽南瓜冠徽漾开暖橙微光，连敲门最轻的小影子也领到了满袋甜糖。」',
  thanksgiving: '展台百八十颂 · 长桌留座夜：「四角金钟餐盖冠徽守着热汤香气，迟到的那句感谢落座时依然滚烫如初。」',
  christmas: '展台百八十颂 · 雪铃失物所：「四角冰星铜铃冠徽在雪夜清脆回响，每一份走散的善意都循着铃声平安归家。」',
  newyear: '展台百八十颂 · 零点慢一秒：「四角晶芒齿轮冠徽托起零点烟花，把旧岁未竟的心愿温柔装订进崭新日历。」',
  spring: '展台百八十颂 · 不响炮的年兽：「四角红鼓金角冠徽敲响迎春轻拍，唤醒满街朱红灯影与一整年的欢喜勇气。」',
  lantern: '展台百八十颂 · 滚走的汤圆灯：「四角玉兔花灯冠徽映亮青石巷口，替每一位晚归旅人守住掌心里的团圆甜暖。」',
  valentine: '展台百八十颂 · 未署名的玫瑰信：「四角绯红心印冠徽封存真挚字句，记得把自己的名字也郑重写进温柔收件栏。」',
  dragonboat: '展台百八十颂 · 逆风小纸舟：「四角龙舟金月冠徽劈开晴浪微风，同舟共济的伙伴总能一齐抵达温暖彼岸。」',
  qixi: '展台百八十颂 · 鹊桥维修日：「四角星桥冠徽衔起银汉流光，纵使云阶偶有微瑕，彼此惦念便是最稳的归桥。」',
  midautumn: '展台百八十颂 · 月饼里的地图：「四角桂月冠徽拢起千里清辉，无论走过多少站台，抬头皆是同一轮圆满明月。」',
});

/** 根据章节序号（0-5 / 'chapter-N' / 'story-N'）或节庆 ID 返回典藏展台百八十版颂词；未知键值安全返回空字符串。 */
export function getTurntableShowcaseCenturyOde(key = '') {
  if (typeof key === 'number' && Number.isInteger(key)) {
    return TURNTABLE_SHOWCASE_CENTURY_ODES['chapter-' + key] || '';
  }
  const normalized = String(key || '').trim();
  if (/^[0-5]$/.test(normalized)) return TURNTABLE_SHOWCASE_CENTURY_ODES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return TURNTABLE_SHOWCASE_CENTURY_ODES['chapter-' + normalized.slice(-1)] || '';
  return TURNTABLE_SHOWCASE_CENTURY_ODES[normalized] || '';
}

/** 6 幕主线与 10 场佳节共 16 幕压力踏板留门谣。 */
export const PRESSURE_PLATE_FOOTSTEP_CHIMES = Object.freeze({
  'chapter-0': '黄铜踏板在鞋底轻轻一沉——站台检票拱门替晚到的旅人多留了一盏不灭的月光。',
  'chapter-1': '露珠顺着玻璃穹顶滑进踏板刻槽——温室把逆流盛开的暖意悄悄垫在了下一步脚边。',
  'chapter-2': '新月踏板应声叩响绒幕铜铃——借来的追光先替台下看戏的人铺亮了过河桥板。',
  'chapter-3': '深海书页在踏板下翻过一页潮声——鲸落图书馆把未读完的温柔借给了后来人。',
  'chapter-4': '擒纵齿轮随脚尖轻叩咬合——钟摆海岸把催促的秒针调慢成并肩看海的节拍。',
  'chapter-5': '拂晓邮徽在踏板前壁亮起朱砂暖光——第一班晨光邮差已替明天的回信推开了门扉。',
  halloween: '南瓜星徽在踏板前壁眨了眨眼——万圣夜巡的糖果灯先替怕黑的小步子照亮石阶。',
  thanksgiving: '暖炉麦穗浮雕随脚步泛起金辉——感恩餐桌永远替风尘仆仆归来的人留着热汤。',
  christmas: '雪橇铜铃在踏板边清脆回响——平安夜的红果与星光正顺着靴印一路铺向壁炉。',
  newyear: '零点星轮在踏板下轻转一格——跨年钟声把旧岁的遗憾轻轻折成新年的第一枚船票。',
  spring: '团圆中国结浮雕映红了踏板金框——守岁灯火知道每一串归家脚步的轻重。',
  lantern: '上元宫灯纹章在脚边漾开暖晕——花市灯如昼，每一步都踩在团圆的谜底上。',
  valentine: '羽翼红心在踏板前壁轻颤发光——不必赶路，心意相通的人连等待的脚步都带着回音。',
  dragonboat: '彩绘龙舟浮雕劈开星蓝波纹——端阳鼓点稳稳托住每一次全力跃起的脚步。',
  qixi: '鹊桥星弧在踏板下连成银汉——穿针乞巧的夜风记得每一双跨越星河奔赴的鞋印。',
  midautumn: '桂月玉轮浮雕洒下清辉——中秋夜的月光把千里之外的思念垫成了脚下同行的坦途。',
});

/** 根据章节序号、章节键或佳节 ID 获取对应的压力踏板留门谣。 */
export function getPressurePlateFootstepChime(stageKey) {
  if (typeof stageKey === 'number' && Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return PRESSURE_PLATE_FOOTSTEP_CHIMES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim();
  if (!normalized) return '';
  if (/^[0-5]$/.test(normalized)) return PRESSURE_PLATE_FOOTSTEP_CHIMES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return PRESSURE_PLATE_FOOTSTEP_CHIMES['chapter-' + normalized.slice(-1)] || '';
  return PRESSURE_PLATE_FOOTSTEP_CHIMES[normalized] || '';
}

/** 6 幕主线与 10 场佳节共 16 幕存档木屋屋檐风铃谣。 */
export const CHECKPOINT_EAVES_CHIME_VERSES = Object.freeze({
  'chapter-0': '木屋屋檐的检票铜铃随夜风轻晃——就算不小心踩空，苔灯站台也替你留着热茶与原位。',
  'chapter-1': '露晶风铃在屋檐两侧叮咚应和——逆流温室把每一次歇脚都酿成重新发芽的底气。',
  'chapter-2': '新月檐铃在绒幕夜色里轻轻回响——借月剧场的追光永远等主角整理好衣角再开场。',
  'chapter-3': '小舟风铃在书架长廊边轻摇潮音——鲸落图书馆替你夹好了刚刚读到的那一页星光。',
  'chapter-4': '齿轮檐铃把海风切成温柔的慢拍——钟摆海岸从不催促停在屋檐下喘口气的旅人。',
  'chapter-5': '朱砂心形檐铃迎着晨曦轻响——黎明邮局的每一座驿站都记着你一路走来的脚印。',
  halloween: '南瓜星铃在红顶屋檐下眨眼清脆作响——万圣街角的暖灯替夜行邮差守住了安心的落脚点。',
  thanksgiving: '金穗铜铃随晚风轻轻摇曳——感恩夜的驿站木屋总有一盏不熄的炉火等你缓一缓脚步。',
  christmas: '冬青金铃在雪夜屋檐下清亮回荡——平安夜的风雪再大，驿站檐下永远暖融如春。',
  newyear: '星轮檐铃在跨年夜风里轻叩成歌——新旧交替的路口，随时可以停下来系紧鞋带再出发。',
  spring: '中国结金铃在朱红屋檐下喜庆轻摇——守岁灯火把每一处歇脚的小驿站都照得像家门一样暖。',
  lantern: '上元宫灯檐铃漾开细碎清音——灯市千门万户，总有一盏屋檐小灯专为你留着归途。',
  valentine: '白羽红心檐铃在晚风里轻声合唱——心意不慌不忙，停在屋檐下看一眼星光也算同行。',
  dragonboat: '龙舟晶铃在江风屋檐下清脆击节——端阳浪急也不怕，驿站木屋稳稳接住每一次起落。',
  qixi: '鹊桥新月檐铃在银汉下轻声私语——跨越星河的路途再远，屋檐下总有歇脚的星辉。',
  midautumn: '桂月金铃在清辉屋檐下悠然回响——中秋圆月把每一座路边驿站都照成了团圆的亭台。',
});

/** 根据章节序号、章节键或佳节 ID 获取对应的存档木屋屋檐风铃谣。 */
export function getCheckpointEavesChimeVerse(stageKey) {
  if (typeof stageKey === 'number' && Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return CHECKPOINT_EAVES_CHIME_VERSES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim();
  if (!normalized) return '';
  if (/^[0-5]$/.test(normalized)) return CHECKPOINT_EAVES_CHIME_VERSES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return CHECKPOINT_EAVES_CHIME_VERSES['chapter-' + normalized.slice(-1)] || '';
  return CHECKPOINT_EAVES_CHIME_VERSES[normalized] || '';
}

/** 6 幕主线与 10 场佳节共 16 幕终点星门双柱壁灯祝词。 */
export const EXIT_SCONCE_LANTERN_BENEDICTIONS = Object.freeze({
  'chapter-0': '白石门柱两侧的检票壁灯垂下金穗——苔灯站台把第一张去程票的月光稳稳迎进了门扉。',
  'chapter-1': '双柱露晶壁灯轻轻摇亮暖白光晕——逆流温室替每一颗肯等待的种子敞开了破晓拱门。',
  'chapter-2': '剧场石柱的新月壁灯对望生辉——借来的追光在谢幕门廊前替你留住了掌声与余温。',
  'chapter-3': '双柱舟形壁灯映亮深蓝书廊——鲸落图书馆把整片夜海的温柔都折进了下一站信封。',
  'chapter-4': '擒纵齿轮壁灯在海风门柱上缓缓同频——钟摆海岸见证你用从容脚步走完了最急的潮汐。',
  'chapter-5': '黎明双柱的朱砂心形壁灯彻夜长明——第拾号邮差，给明天的那封信终于走到了晨光门口。',
  halloween: '南瓜星芒壁灯在门柱两侧欢快轻晃——万圣夜巡的最后一颗暖糖正等在门廊里。',
  thanksgiving: '暖金麦穗壁灯映亮归家石柱——感恩夜的团圆门扉永远向满载心意的旅人敞开。',
  christmas: '雪橇金铃壁灯在双柱间叮咚报喜——平安夜的炉火与星辉已在门后铺好了红毯。',
  newyear: '跨年星轮壁灯在石柱两侧齐声闪耀——推开这扇门，新年的第一缕晨风正迎面吹来。',
  spring: '朱红中国结壁灯高悬双柱——守岁迎春的万家灯火在这一刻汇成了最暖的归途。',
  lantern: '上元宫灯壁灯在白石门廊交相辉映——猜透灯谜的人，连跨过门扉的影子都带着花灯清香。',
  valentine: '羽翼红心壁灯在门柱两侧轻颤发光——所有认真写下的心意，都会在门开时听见回音。',
  dragonboat: '龙舟晶石壁灯在门柱前劈波生辉——端阳顺风的鼓点一路护送你稳稳抵达彼岸。',
  qixi: '银汉新月壁灯在双柱间搭起星桥——跨越夜空的思念终于在门廊灯火下温柔相逢。',
  midautumn: '桂月金轮壁灯洒满白石门阶——但愿人长久，门里门外都是同一轮圆满清辉。',
});

/** 根据章节序号、章节键或佳节 ID 获取对应的终点星门双柱壁灯祝词。 */
export function getExitSconceLanternBenediction(stageKey) {
  if (typeof stageKey === 'number' && Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return EXIT_SCONCE_LANTERN_BENEDICTIONS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim();
  if (!normalized) return '';
  if (/^[0-5]$/.test(normalized)) return EXIT_SCONCE_LANTERN_BENEDICTIONS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return EXIT_SCONCE_LANTERN_BENEDICTIONS['chapter-' + normalized.slice(-1)] || '';
  return EXIT_SCONCE_LANTERN_BENEDICTIONS[normalized] || '';
}

/** 6 幕主线与 10 场佳节共 16 幕回声谜灯双侧檐铃小令。 */
export const POEM_LANTERN_EAVE_SONNETS = Object.freeze({
  'chapter-0': '诗灯双檐的检票晶铃随脉冲轻响——苔灯站台把第一道谜面揉进了不慌不忙的月色里。',
  'chapter-1': '露晶檐铃在六棱铜灯旁清脆应答——逆流温室知道每一株慢开的芽都藏着自己的答案。',
  'chapter-2': '新月檐铃在玻璃灯罩边轻晃生辉——借月剧场的灯谜从不刁难台下认真抬头看的人。',
  'chapter-3': '小舟檐铃随书海微风轻轻摇曳——鲸落图书馆把最难猜的心事都写成了温柔的页脚。',
  'chapter-4': '齿轮檐铃在海雾诗灯边清亮击拍——钟摆海岸替思考的人把潮声调成了安静的伴奏。',
  'chapter-5': '朱砂心形檐铃在拂晓灯罩边轻颤——黎明邮局的最后一盏谜灯，谜底早就写在你的掌心。',
  halloween: '南瓜星芒檐铃在谜灯两侧俏皮眨眼——万圣夜的灯谜猜错也不怕，糖果罐永远为你敞开。',
  thanksgiving: '暖金麦穗檐铃在铜灯边悠然作响——感恩夜的每一道灯谜，最后都会指向团聚的餐桌。',
  christmas: '冬青金铃在雪夜诗灯檐角叮咚欢唱——平安夜的星光早已把温暖提示悄悄挂上了灯梢。',
  newyear: '星轮檐铃在跨年诗灯边轻转报喜——旧岁解不开的结，新年的第一缕灵光替你轻轻抚平。',
  spring: '中国结檐铃映红了六棱灯罩——守岁迎春的花灯从不催人，慢慢猜才更有年味。',
  lantern: '上元宫灯檐铃在灯影里细碎清鸣——万盏花灯齐亮时，总有一盏专等拾光飞近轻叩。',
  valentine: '白羽红心檐铃随灵光微风轻声和鸣——最动人的灯谜无需多言，靠近时心跳就是回音。',
  dragonboat: '龙舟晶石檐铃在端阳夜风里清亮回响——顺流而上的灵光，总能照见藏在波心里的谜底。',
  qixi: '银汉新月檐铃在诗灯两侧遥相呼应——乞巧夜的星辉把两颗靠近的心连成了同一行诗。',
  midautumn: '桂月金轮檐铃在清辉灯罩边轻摇生香——中秋夜的灯谜像月饼一样，拆开全是团圆甜意。',
});

/** 根据章节序号、章节键或佳节 ID 获取对应的回声谜灯檐铃小令。 */
export function getPoemLanternEaveSonnet(stageKey) {
  if (typeof stageKey === 'number' && Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return POEM_LANTERN_EAVE_SONNETS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim();
  if (!normalized) return '';
  if (/^[0-5]$/.test(normalized)) return POEM_LANTERN_EAVE_SONNETS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return POEM_LANTERN_EAVE_SONNETS['chapter-' + normalized.slice(-1)] || '';
  return POEM_LANTERN_EAVE_SONNETS[normalized] || '';
}

/** v185.0.0 里程碑版：6 幕主线与 10 场佳节共 16 首伙伴守夜街灯百八五颂。 */
export const NPC_SANCTUARY_LAMP_CANTICLES = Object.freeze({
  'chapter-0': '守灯百八五颂 · 绒蛾身后的白石街灯垂下星芒——苔灯站台永远有一盏灯比末班车睡得更晚。',
  'chapter-1': '守灯百八五颂 · 园丁身畔的露晶街灯静静凝辉——逆流温室替每一句未说出口的问候留着暖光。',
  'chapter-2': '守灯百八五颂 · 剧场街灯挑起一弯金黄新月——就算散场幕落，身后的守夜灯也替你看清归路。',
  'chapter-3': '守灯百八五颂 · 幼鲸身后的舟形街灯漾开蓝金柔波——鲸落图书馆让每一次驻足交谈都像靠岸歇息。',
  'chapter-4': '守灯百八五颂 · 海岸街灯的擒纵金轮轻轻慢转——钟摆海岸把朋友重逢的片刻从匆忙时间里轻轻摘出。',
  'chapter-5': '守灯百八五颂 · 邮局门前的朱砂心灯迎着破晓长明——第拾号邮差，所有守灯的朋友都在等你凯旋拆信。',
  halloween: '守灯百八五颂 · 南瓜街灯在使者身后映出金橘笑意——万圣街角每一次敲门都有温暖回应。',
  thanksgiving: '守灯百八五颂 · 暖炉屋檐街灯照亮使者肩头——感恩夜的寒风吹不散街角守候的热气。',
  christmas: '守灯百八五颂 · 朱红金铃街灯在雪夜静静守望——平安夜使者身后的灯火替远行邮差烘暖了手套。',
  newyear: '守灯百八五颂 · 跨年星轮街灯在倒数声里熠熠生辉——站在朋友身旁迎接零点，连影子都是暖的。',
  spring: '守灯百八五颂 · 中国结街灯映亮使者笑颜——守岁迎春的街巷里，每一声问候都带着灯火余温。',
  lantern: '守灯百八五颂 · 上元红灯在白石灯柱头轻轻摇曳——灯下相逢的人，不必猜谜也懂得彼此的挂念。',
  valentine: '守灯百八五颂 · 玫瑰红心街灯在夜色里温柔脉动——有人替你守着街角那盏灯，晚一点到也没关系。',
  dragonboat: '守灯百八五颂 · 龙舟金灯在江畔灯柱上稳稳生辉——端阳渡口总有老朋友举灯迎你顺风归船。',
  qixi: '守灯百八五颂 · 银汉新月街灯静立在鹊桥渡头——跨越星河重逢时，连路边街灯都替你们欢喜。',
  midautumn: '守灯百八五颂 · 桂月圆灯在使者身后洒下满地金辉——人月两团圆，每一盏街灯都是故乡的眼睛。',
});

/** 根据章节序号、章节键或佳节 ID 获取对应的伙伴守夜街灯百八五颂。 */
export function getNpcSanctuaryLampCanticle(stageKey) {
  if (typeof stageKey === 'number' && Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return NPC_SANCTUARY_LAMP_CANTICLES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim();
  if (!normalized) return '';
  if (/^[0-5]$/.test(normalized)) return NPC_SANCTUARY_LAMP_CANTICLES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return NPC_SANCTUARY_LAMP_CANTICLES['chapter-' + normalized.slice(-1)] || '';
  return NPC_SANCTUARY_LAMP_CANTICLES[normalized] || '';
}

/** 6 幕主线与 10 场佳节共 16 首脑洞借景小主角尾灯巡游谣。 */
export const TRAVELER_STERN_LANTERN_CHANTS = Object.freeze({
  'chapter-0': '小火车车尾的朱砂星灯随轨道轻晃——借出去的第一缕脑洞，总不忘替身后的站台留一道暖光。',
  'chapter-1': '嫩芽信使身后的露晶尾灯一路闪烁——走过的每一寸星轨，都在悄悄冒出明天的花苞。',
  'chapter-2': '折纸新月拖着一盏金色尾灯滑过戏台——就算转身拐进岔路，追光也稳稳跟在衣摆后头。',
  'chapter-3': '小纸鲸尾鳍挂着星蓝航灯——在书页叠成的深海里巡游，每一次摆尾都漾开温柔书香。',
  'chapter-4': '发条怀表身后的金轮尾灯滴答同频——不赶时间的巡游，连绕一次远路都算新的风景。',
  'chapter-5': '拂晓信使拖着朱砂心灯掠过晨星轨道——把脑海里演练过百遍的祝福，稳稳送到黎明门前。',
  halloween: '南瓜小主角车尾晃着金橘提灯——万圣星轨上的每一次转弯，都撒下一串不吓人的甜光。',
  thanksgiving: '丰收小车尾部的暖炉提灯一路飘香——不管岔路通向哪张餐桌，带去的都是热腾腾的问候。',
  christmas: '雪橇信使尾部挂着朱红响铃灯——平安夜的星轨被尾灯擦得晶亮，一路叮当直达壁炉。',
  newyear: '跨年星芒信使拖着冰蓝星灯疾驰——把旧岁攒下的好念头，顺着轨道一盏接一盏点亮。',
  spring: '迎春小瑞兽身后的中国结尾灯红火轻摇——星轨所到之处，连夜风都染上了守岁的喜气。',
  lantern: '玉兔花灯车尾垂着朱红小宫灯——上元星轨弯弯绕绕，每一站都是灯火团圆的好去处。',
  valentine: '羽翼红心信使尾端缀着玫瑰暖灯——心意顺着轨道滑行时，连身后的余光都带着甜意。',
  dragonboat: '迷你龙舟船尾挑起一盏金杏航灯——鼓点催着小舟劈波向前，尾波里全是顺遂安康。',
  qixi: '鹊桥信使尾部悬着星蓝拱灯——把藏在脑海里的悄悄话，顺着银汉星轨稳稳渡向彼岸。',
  midautumn: '桂月玉轮信使拖着团圆金灯缓缓巡游——月光铺成的轨道没有尽头，所行之处皆是重逢。',
});

/** 根据章节序号、章节键或佳节 ID 获取对应的脑洞借景小主角尾灯巡游谣。 */
export function getTravelerSternLanternChant(stageKey) {
  if (typeof stageKey === 'number' && Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return TRAVELER_STERN_LANTERN_CHANTS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim();
  if (!normalized) return '';
  if (/^[0-5]$/.test(normalized)) return TRAVELER_STERN_LANTERN_CHANTS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return TRAVELER_STERN_LANTERN_CHANTS['chapter-' + normalized.slice(-1)] || '';
  return TRAVELER_STERN_LANTERN_CHANTS[normalized] || '';
}

/** 6 幕主线与 10 场佳节共 16 首浮空踏台望柱引跳箴言。 */
export const PLATFORM_NEWEL_LANTERN_PROVERBS = Object.freeze({
  'chapter-0': '踏台两角的检票金柱亮起清晰的起跳线——苔灯站台从不让赶路的人在夜色里摸黑迈步。',
  'chapter-1': '露晶望柱在叶脉踏台两端静静折射微光——看准脚边那抹星蓝，纵身一跃就能接住暖风。',
  'chapter-2': '新月望柱替每一块戏台跳板勾出金边——借月剧场把最难的一步也照得像谢幕台步一样稳。',
  'chapter-3': '小舟望柱在浮空书架两端轻轻领航——深海书页再宽，柱头星光也替你量好了起落的节拍。',
  'chapter-4': '擒纵金轮望柱在海雾踏台边精准对齐——不用急着抢拍，等风和心跳同频时再起跳刚刚好。',
  'chapter-5': '朱砂心形望柱把破晓天阶一节节连成坦途——向着晨光跃起的人，脚下永远有稳稳接住你的金边。',
  halloween: '南瓜望柱在夜巡石阶两端俏皮闪亮——看清脚尖那圈金辉，再宽的街巷裂隙也能轻巧越过。',
  thanksgiving: '暖炉屋檐望柱替秋夜跳板镶上暖金边角——每跨过一级踏台，离团圆餐桌的热汤就更近一步。',
  christmas: '雪橇朱红望柱在冰蓝踏台两端清亮领路——雪夜起跳不打滑，铃声早替你标好了落脚点。',
  newyear: '星轮望柱在跨年高台四角熠熠生辉——朝着零点钟声跃出一步，旧岁的犹豫便留在了身后。',
  spring: '中国结望柱把迎春浮台照得喜气洋洋——稳稳踩准金边柱影，每一步都是步步高升的好彩头。',
  lantern: '上元红灯望柱在花市飞桥两端遥相呼应——灯火替你把桥边勾得清清楚楚，尽管放心向前跃。',
  valentine: '玫瑰红心望柱在星夜踏台边温柔守望——双向奔赴的路途，每一块落脚石都替你留好了余地。',
  dragonboat: '彩舟望柱在端阳浮台两端昂首破浪——借着鼓点在柱头金光处起跳，顺风一跃便过中流。',
  qixi: '鹊桥星弧望柱在银汉踏台边连成光轨——哪怕夜空再辽阔，脚下金柱也替你搭好了相逢的桥头。',
  midautumn: '桂月新月望柱在云间高台洒下清辉——顺着月光勾出的金框起落，万里归途也如闲庭信步。',
});

/** 根据章节序号、章节键或佳节 ID 获取对应的浮空踏台望柱引跳箴言。 */
export function getPlatformNewelLanternProverb(stageKey) {
  if (typeof stageKey === 'number' && Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return PLATFORM_NEWEL_LANTERN_PROVERBS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim();
  if (!normalized) return '';
  if (/^[0-5]$/.test(normalized)) return PLATFORM_NEWEL_LANTERN_PROVERBS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return PLATFORM_NEWEL_LANTERN_PROVERBS['chapter-' + normalized.slice(-1)] || '';
  return PLATFORM_NEWEL_LANTERN_PROVERBS[normalized] || '';
}

/** 6 幕主线与 10 场佳节共 16 首脑洞借景终点双柱立幡迎客曲。 */
export const BORROWED_STAGE_BANNER_BALLADS = Object.freeze({
  'chapter-0': '终点圆台两侧的检票立幡迎风扬起——苔灯站台替每一列准点或晚点抵达的脑洞小车鼓掌。',
  'chapter-1': '双侧露晶立幡在温室借景台边闪烁——每一株被拾光引到终点的嫩芽都拿到了盛开勋章。',
  'chapter-2': '新月立幡在戏台终点两侧对称亮起——借月剧场把每一次抵达都布置成了正式谢幕的红毯。',
  'chapter-3': '小舟立幡在书廊终点两侧静静领航——穿越书海漂来的念头，终于在双柱金辉间稳稳抛锚。',
  'chapter-4': '齿轮立幡在海岸终点两侧从容转动——不急不躁走完全程的发条信使，值得最响亮的喝彩。',
  'chapter-5': '朱砂心形立幡在破晓终点高高招展——脑海里排演过的重逢，在双幡迎风这一刻终于成真。',
  halloween: '南瓜立幡在万圣终点台两侧欢快轻晃——夜巡小车顺利进站，满台星光都在替你分糖果。',
  thanksgiving: '暖炉立幡在感恩终点两侧泛起金辉——带着热气抵达终点的人，迎面就是满屋团圆笑语。',
  christmas: '冬青红铃立幡在雪夜终点清脆报喜——雪橇信使准时停靠，双柱暖灯把风雪轻轻挡在门外。',
  newyear: '跨年星芒立幡在零点终点双双闪耀——新年的第一场好戏已在双柱金光间拉开了帷幕。',
  spring: '中国结立幡把迎春终点装点得红火喜庆——走完这一程星轨，新岁的好运便稳稳落进了怀里。',
  lantern: '上元宫灯立幡在花市终点交相辉映——灯影引路到台前，每一盏亮起的旌徽都是团圆彩头。',
  valentine: '玫瑰红心立幡在终点台边温柔招手——心意跨越星轨抵达彼岸时，双柱金铃也在悄悄合唱。',
  dragonboat: '彩绘龙舟立幡在夺标终点昂首迎风——顺流破浪抵达红旗双柱间，满江星辉都为你击鼓。',
  qixi: '银汉星弧立幡在鹊桥终点遥相呼应——两端的思念在双柱金光下汇合，再远的星河也算近邻。',
  midautumn: '桂月金轮立幡在团圆终点洒下清辉——月光送小车稳稳登台，抬头低头皆是圆满人间。',
});

/** 根据章节序号、章节键或佳节 ID 获取对应的脑洞借景终点立幡迎客曲。 */
export function getBorrowedStageBannerBallad(stageKey) {
  if (typeof stageKey === 'number' && Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return BORROWED_STAGE_BANNER_BALLADS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim();
  if (!normalized) return '';
  if (/^[0-5]$/.test(normalized)) return BORROWED_STAGE_BANNER_BALLADS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return BORROWED_STAGE_BANNER_BALLADS['chapter-' + normalized.slice(-1)] || '';
  return BORROWED_STAGE_BANNER_BALLADS[normalized] || '';
}

/** 6 幕主线与 10 场佳节共 16 首阿拾、拾光与橘球三旅伴同心领章誓词。 */
export const POSTMASTER_BROOCH_FELLOWSHIP_VOWS = Object.freeze({
  'chapter-0': '阿拾胸前的检票领章、拾光背翼星铃与橘球颈间邮牌三声同频——苔灯站台的第一程从来不是独行。',
  'chapter-1': '三枚露晶信物在温室暖雾里彼此映亮——阿拾迈步、拾光探路、橘球摇铃，连慢开的芽都听懂了默契。',
  'chapter-2': '新月领章与翼间垂铃在追光下交相生辉——借月剧场最动人的对手戏，是三个影子始终并肩。',
  'chapter-3': '小舟领章、星盘垂坠与邮猫铭牌在书海同航——再深邃的夜色，有两盏小同伴陪着就翻得过去。',
  'chapter-4': '三枚擒纵金轮饰件随海风滴答合拍——钟摆海岸教会你们：最好的速度，是彼此谁也不落下谁。',
  'chapter-5': '拂晓红心领章、背翼灵坠与橘球金牌迎着晨曦齐亮——给明天的信，由三位小邮差共同署名送达。',
  halloween: '南瓜领章、星盘橘铃与猫咪邮牌在街角一齐眨眼——万圣夜巡三人组走过之处，全是安心的笑声。',
  thanksgiving: '暖炉金徽在阿拾襟前与伙伴铃间传递暖意——感恩夜最珍贵的礼物，是一路同行的两双亮眼睛。',
  christmas: '冬青金铃领章与拾光翼铃、橘球颈牌叮咚三重奏——平安夜的风雪再大，三颗靠近的心自成壁炉。',
  newyear: '跨年星轮领章与双伴灵坠在零点同刻闪耀——新岁的第一步，依然是我们三个一起向前迈。',
  spring: '朱红中国结领章映红了拾光羽翼与橘球胡须——守岁迎春的归途，有伙伴并肩就是团圆本身。',
  lantern: '上元红灯领章与翼下小灯、颈间金牌三灯齐明——花市灯海千千万，一低头就能看见彼此的光。',
  valentine: '羽翼红心领章与两枚小挂坠温柔共振——所谓心意相通，就是还没开口，拾光与橘球已在身旁。',
  dragonboat: '彩舟领章、破浪灵坠与邮猫铭牌迎着江风齐鸣——三人同舟顺流而进，每一声鼓点都踏实有力。',
  qixi: '鹊桥星弧领章把阿拾、拾光与橘球连成小小星座——跨越银汉的旅途，陪伴是最长情的星光。',
  midautumn: '桂月圆轮领章与双伴金坠在清辉下圆满相映——月光把三道小小的身影，温柔叠成了同一个家。',
});

/** 根据章节序号、章节键或佳节 ID 获取对应的三旅伴同心领章誓词。 */
export function getPostmasterBroochFellowshipVow(stageKey) {
  if (typeof stageKey === 'number' && Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return POSTMASTER_BROOCH_FELLOWSHIP_VOWS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim();
  if (!normalized) return '';
  if (/^[0-5]$/.test(normalized)) return POSTMASTER_BROOCH_FELLOWSHIP_VOWS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return POSTMASTER_BROOCH_FELLOWSHIP_VOWS['chapter-' + normalized.slice(-1)] || '';
  return POSTMASTER_BROOCH_FELLOWSHIP_VOWS[normalized] || '';
}

/** v190.0.0 里程碑巨献：6 幕主线与 10 场佳节共 16 首“起·承·合”全景长卷远眺颂。 */
export const PANORAMIC_SCROLL_VISTA_ODES = Object.freeze({
  'chapter-0': '长卷百九十颂 · 始发水塔、单跨长虹高架与终点大钟塔依次在云海铺展——苔灯站台每一步都是不重复的新风景。',
  'chapter-1': '长卷百九十颂 · 从逆流水渠塔走到子午水晶总馆再望见星晷高塔——倒流温室把整片夜空酿成流动的画卷。',
  'chapter-2': '长卷百九十颂 · 纸云吊篮、新月露天大剧场与双尖钟琴塔隔云相望——借月剧场撤去了栅栏，让整轮明月入戏。',
  'chapter-3': '长卷百九十颂 · 沉没花窗、无垠星海游鲸与浑天仪高塔次第展开——推开厚重书墙后，整座图书馆都是星空。',
  'chapter-4': '长卷百九十颂 · 天生石拱、倾斜海崖巨钟堡与雪白岬角灯塔连成海岸长卷——潮声与星光在开阔海天间自由呼吸。',
  'chapter-5': '长卷百九十颂 · 苏醒山城、鎏金邮政圣殿与巡航羽翼飞艇共迎破晓——走到长卷尽头，晨光已在云海上铺满金辉。',
  halloween: '长卷百九十颂 · 歪顶女巫尖塔与微笑南瓜月遥映迎宾牌坊——万圣夜的天际线藏着独一份的童话奇遇。',
  thanksgiving: '长卷百九十颂 · 丰收风车徐徐转动在层峦云海之上——感恩夜的长卷从田野一直暖到灯火市集。',
  christmas: '长卷百九十颂 · 雪顶钟拜堂与掠过极光的红雪橇点亮天际——平安夜的远山云海像刚拆开的立体贺卡。',
  newyear: '长卷百九十颂 · 零点钟塔两侧绽开双环星火——跨年夜的天际长卷把每一秒倒数都画成了璀璨星河。',
  spring: '长卷百九十颂 · 朱红宫阙飞檐与巨型宫灯映亮云海群峰——新春游园三进灯彩，一步一景皆是锦绣年华。',
  lantern: '长卷百九十颂 · 三重望月宝塔旁升起蜿蜒天灯长河——上元夜的天空与人间在云海深处连成一片灯昼。',
  valentine: '长卷百九十颂 · 双天鹅星拱花亭在极光丝带下静静闪耀——玫瑰夜色褪去繁复围墙，只留满目温柔星辉。',
  dragonboat: '长卷百九十颂 · 五孔望江长桥与破浪龙舟远影横卧苍山云水间——端阳江天辽阔，浩气直抵星霄。',
  qixi: '长卷百九十颂 · 一道澄澈鹊桥横跨银汉云海——七夕长卷不设重复藩篱，让两岸星光一眼万年。',
  midautumn: '长卷百九十颂 · 水上望月玉亭托起一轮金黄满月，浮水莲灯随云海轻漾——中秋万里河山共此一卷清辉。',
});

/** 根据章节序号、章节键或佳节 ID 获取对应的全景长卷远眺颂。 */
export function getPanoramicScrollVistaOde(stageKey) {
  if (typeof stageKey === 'number' && Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return PANORAMIC_SCROLL_VISTA_ODES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim();
  if (!normalized) return '';
  if (/^[0-5]$/.test(normalized)) return PANORAMIC_SCROLL_VISTA_ODES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return PANORAMIC_SCROLL_VISTA_ODES['chapter-' + normalized.slice(-1)] || '';
  return PANORAMIC_SCROLL_VISTA_ODES[normalized] || '';
}

export const WISHING_COMET_THRESHOLD_BALLADS = Object.freeze({
  'chapter-0': '星彗百九一谣 · 夜空唯一一抹银彗掠过长虹拱桥，从始发花柱走到星毯门槛，去程的心愿已有归途。',
  'chapter-1': '星彗百九一谣 · 冰蓝彗尾映亮水晶圆顶，序幕露晶与门前星毯遥相呼应，逆流的雨滴在此落成花信。',
  'chapter-2': '星彗百九一谣 · 折纸新月上空划过静谧星彗，穿过天鹅绒序幕踏上门阶月盘，每束追光都为你留席。',
  'chapter-3': '星彗百九一谣 · 游鲸背鳍上方曳过一缕星尘，鲸骨序框与门前舟徽首尾成卷，深海长诗终见天光。',
  'chapter-4': '星彗百九一谣 · 海崖钟堡外掠过远航彗影，起岸锚柱与门阶金轮一脉相承，潮汐替旅人记住归期。',
  'chapter-5': '星彗百九一谣 · 破晓金彗拂过邮政圆顶与白鸽双翼，踏亮门槛心徽的一瞬，明日来信已稳稳投递。',
  halloween: '星彗百九一谣 · 暖橘星彗轻擦斜塔飞檐，南瓜序框与门阶灯毯一左一右，把奇夜惊喜温柔收束。',
  thanksgiving: '星彗百九一谣 · 金穗彗芒掠过丰收风车，谷仓花柱与门前铜铃星毯相迎，岁末暖意满载归囊。',
  christmas: '星彗百九一谣 · 霜白星彗滑过雪杉星橇，冰晶序框与门槛十字星毯交辉，冬夜炉火已在门内守候。',
  newyear: '星彗百九一谣 · 守岁金彗越过零点钟楼，齿轮序框与门阶星盘同频轻转，新岁晨光自脚下铺展。',
  spring: '星彗百九一谣 · 朱红彗尾映亮迎春双阙，宫灯花柱与门前团圆星毯生辉，万户灯火共迎新岁。',
  lantern: '星彗百九一谣 · 鎏金星彗伴着天灯冉冉远行，彩楼序框与门槛明珠毯相映，灯河尽头皆是圆满。',
  valentine: '星彗百九一谣 · 绯红星彗穿过双翼心拱，花信序柱与门阶心羽星毯相扣，未说出口的思念尽数抵达。',
  dragonboat: '星彗百九一谣 · 沧浪银彗掠过五彩虹桥，龙舟序框与门槛舟徽乘风破浪，仲夏安康顺流归港。',
  qixi: '星彗百九一谣 · 星汉柔彗横渡弯弯鹊桥，银羽序框与门前双星毯遥望成双，久别重逢恰在今宵。',
  midautumn: '星彗百九一谣 · 桂金星彗轻绕澄澈满月，玉兔序柱与门槛月轮星毯清辉相接，千里婵娟共此团圆。',
});

/** 按章节序号、场景键或节庆标识获取对应的天穹许愿星彗与门阶星毯诗谣。 */
export function getWishingCometThresholdBallad(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return WISHING_COMET_THRESHOLD_BALLADS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return WISHING_COMET_THRESHOLD_BALLADS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return WISHING_COMET_THRESHOLD_BALLADS['chapter-' + normalized.slice(-1)] || '';
  return WISHING_COMET_THRESHOLD_BALLADS[normalized] || '';
}

export const STARLAKE_SUNDIAL_SPUR_CANTICLES = Object.freeze({
  'chapter-0': '星湖百九二咏 · 长虹桥下碎银月影轻漾，灯亭日晷与阿拾靴踵铜铃同响，第一步便踏稳了远方。',
  'chapter-1': '星湖百九二咏 · 玻璃花房外水波映着唯一星环，日晷露晶与靴畔轻羽相伴，每一步都溅起清澈星光。',
  'chapter-2': '星湖百九二咏 · 露天剧场远岸浮起温柔月涟，日晷银月与靴侧飞翼同频起舞，夜风替行路人伴奏。',
  'chapter-3': '星湖百九二咏 · 游鲸掠过的深蓝湖面泛起微澜，日晷星舟与靴跟飞羽引航，书海漫行从不孤单。',
  'chapter-4': '星湖百九二咏 · 岬角灯塔脚下叠起三缕金波，日晷齿轮与靴翼迎着海风轻鸣，潮涨潮落皆有准星。',
  'chapter-5': '星湖百九二咏 · 破晓晨湖把万丈金辉铺向邮局，日晷心徽与飞翼邮靴齐步向前，把信送到朝阳升起处。',
  halloween: '星湖百九二咏 · 斜塔湖湾晃动着暖橘月波，日晷糖灯与靴翼悄然生风，奇夜小径步步藏着欢喜。',
  thanksgiving: '星湖百九二咏 · 风车河畔漾开金穗水影，日晷谷仓徽与飞靴踏响秋声，一路把温暖收进怀中。',
  christmas: '星湖百九二咏 · 雪杉远湖映出澄澈冰蓝波纹，日晷金铃与飞翼雪靴轻踏霜华，炉火在不远处招手。',
  newyear: '星湖百九二咏 · 钟塔水岸荡开跨年礼花倒影，日晷星轮与靴翼追着零点钟声，迈向崭新晨曦。',
  spring: '星湖百九二咏 · 朱红双阙倒映在春水微澜里，日晷春印与飞靴踏出喜庆节拍，万家灯火渐次盛开。',
  lantern: '星湖百九二咏 · 千盏天灯在水面投下碎金涟漪，日晷明珠与靴翼随灯影轻旋，步步皆向团圆。',
  valentine: '星湖百九二咏 · 心拱桥下柔波映着绯红星影，日晷心羽与飞靴把心意轻轻递出，不负良宵花信。',
  dragonboat: '星湖百九二咏 · 五彩虹桥横卧澄蓝江波之上，日晷龙舟与飞翼邮靴破浪疾行，仲夏长风满袖清朗。',
  qixi: '星湖百九二咏 · 银河水影在鹊桥下静静流淌，日晷双星与飞靴越过云津，替久候的人捎去佳音。',
  midautumn: '星湖百九二咏 · 一轮满月在水心漾开五叠清辉，日晷桂轮与飞翼邮靴沐月而行，天涯共此澄明。',
});

/** 按章节序号、场景键或节庆标识获取对应的远景星湖月影、灯亭日晷与邮差飞靴诗咏。 */
export function getStarlakeSundialSpurCanticle(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return STARLAKE_SUNDIAL_SPUR_CANTICLES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return STARLAKE_SUNDIAL_SPUR_CANTICLES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return STARLAKE_SUNDIAL_SPUR_CANTICLES['chapter-' + normalized.slice(-1)] || '';
  return STARLAKE_SUNDIAL_SPUR_CANTICLES[normalized] || '';
}

export const HORIZON_FLOCK_TIARA_SONNETS = Object.freeze({
  'chapter-0': '云雁百九三辞 · 五羽纸雁掠过长虹石桥，诗灯星托与拾光额前铃冕遥相应和，夜航起点清音回荡。',
  'chapter-1': '云雁百九三辞 · 远岫白雁飞越玻璃花房，灯底晶托与拾光眉心露冕清辉流转，逆流花期悄然舒展。',
  'chapter-2': '云雁百九三辞 · 折纸云雁穿过新月穹拱，灯托银钩与拾光额上月冕同沐追光，好戏在夜风里开场。',
  'chapter-3': '云雁百九三辞 · 远空星雁伴着游鲸滑翔，灯底舟托与拾光眉间星冕照亮书海，沉睡诗篇逐页苏醒。',
  'chapter-4': '云雁百九三辞 · 海天白雁越过岬角灯塔，灯托金轮与拾光额前星盘迎潮共鸣，沧浪尽头自有归航。',
  'chapter-5': '云雁百九三辞 · 破晓金雁迎着晨曦振翅，灯底心托与拾光眉心心冕熠熠生辉，把回信捎向黎明。',
  halloween: '云雁百九三辞 · 奇夜星雁掠过斜塔橘月，灯托糖球与拾光额前暖冕轻晃，整条街巷盈满笑语。',
  thanksgiving: '云雁百九三辞 · 秋空归雁飞过丰收风车，灯底金穗与拾光眉心暖冕相映，感恩灯火彻夜温煦。',
  christmas: '云雁百九三辞 · 雪夜银雁滑过冰蓝星树，灯托十字星与拾光额前霜冕同明，冬夜心愿落满窗台。',
  newyear: '云雁百九三辞 · 跨年飞雁穿过零点礼花，灯底时轮与拾光眉间金冕齐转，旧岁星光交予新晨。',
  spring: '云雁百九三辞 · 迎春瑞雁越过朱红双阙，灯托红珠与拾光额上春冕生辉，新岁欢歌自云端传来。',
  lantern: '云雁百九三辞 · 灯河云雁伴着天灯远游，灯底明珠与拾光眉心灯冕交相辉映，万家灯火皆成诗行。',
  valentine: '云雁百九三辞 · 花信双雁飞越星蓝心拱，灯托心羽与拾光额前心冕轻扣，温柔心意顺风抵达。',
  dragonboat: '云雁百九三辞 · 仲夏江雁掠过五彩虹桥，灯底龙舟与拾光眉间舟冕乘风而行，水阔天高正宜远航。',
  qixi: '云雁百九三辞 · 云津白雁横渡银汉鹊桥，灯托弯拱与拾光额前双星冕遥望相逢，良宵清辉如水。',
  midautumn: '云雁百九三辞 · 秋宵玉雁轻绕澄澈满月，灯底月轮与拾光眉心桂冕清光合一，千里共此团圆夜。',
});

/** 按章节序号、场景键或节庆标识获取对应的远岫飞雁、诗灯星托与拾光额冕诗辞。 */
export function getHorizonFlockTiaraSonnet(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return HORIZON_FLOCK_TIARA_SONNETS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return HORIZON_FLOCK_TIARA_SONNETS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return HORIZON_FLOCK_TIARA_SONNETS['chapter-' + normalized.slice(-1)] || '';
  return HORIZON_FLOCK_TIARA_SONNETS[normalized] || '';
}

export const SKYBRIDGE_MILESTONE_CHIME_LYRICS = Object.freeze({
  'chapter-0': '星桥百九四吟 · 七拱星桥自月畔连向苔灯站台，路标基座钟徽与邮猫尾端铜铃相和，首程夜路步步生辉。',
  'chapter-1': '星桥百九四吟 · 澄蓝虹桥横跨温室云海天窗，路标石座晶尖与橘猫尾尖燕尾缎轻晃，嫩芽静候晨光叩门。',
  'chapter-2': '星桥百九四吟 · 银弧星桥倒映借月剧场水镜，路标基座弦月与邮猫尾端月铃轻响，追光为远客留好前排。',
  'chapter-3': '星桥百九四吟 · 飞虹星桥越过鲸骨书馆潮汐，路标石座书舟与橘猫尾尖舟铃摇曳，字里行间皆可安然停泊。',
  'chapter-4': '星桥百九四吟 · 流金星桥牵起钟摆海岸灯塔，路标基座星轮与邮猫尾端齿轮铃轻转，慢半拍也能迎上潮音。',
  'chapter-5': '星桥百九四吟 · 破晓虹桥直抵黎明邮局铜顶，路标石座绯心与橘猫尾尖心铃清鸣，给明天的信已稳稳启程。',
  halloween: '星桥百九四吟 · 南瓜暖宵里星桥浮起柔金微芒，路标基座圆灯与邮猫尾尖橘铃轻跳，害羞脚步也有甜糖相迎。',
  thanksgiving: '星桥百九四吟 · 秋夜虹桥连向炉火长桌木檐，路标石座暖庐与橘猫尾端屋铃轻晃，热汤总替晚归人温着。',
  christmas: '星桥百九四吟 · 初雪星桥缀满七颗雪象牙明珠，路标基座红星与邮猫尾尖金星铃齐鸣，失物今夜皆得归途。',
  newyear: '星桥百九四吟 · 零点虹桥横跨崭新日历天际，路标石座时轮与橘猫尾端星轮铃轻响，新年第一步从容明亮。',
  spring: '星桥百九四吟 · 迎春星桥映亮千门绯红灯影，路标基座福印与邮猫尾尖春胜铃欢跃，软鼓轻敲唤醒满街暖意。',
  lantern: '星桥百九四吟 · 上元虹桥悬于花市灯海云端，路标石座红灯与橘猫尾端团圆铃摇响，月色牵着归人直到巷口。',
  valentine: '星桥百九四吟 · 花信星桥化作长空七朵柔光拱，路标基座心印与邮猫尾尖绯心铃轻扣，温柔心意随风落入掌心。',
  dragonboat: '星桥百九四吟 · 仲夏虹桥伴着江风浪花舒展，路标石座轻舟与橘猫尾端龙舟铃齐发，顺流逆风都有同伴并肩。',
  qixi: '星桥百九四吟 · 银汉真有七拱微光星桥相接，路标基座云拱与邮猫尾尖鹊桥铃遥应，再远思念亦能笃定相逢。',
  midautumn: '星桥百九四吟 · 秋夕虹桥轻挽澄澈满月与灯塔，路标石座玉魄与橘猫尾端月华铃清越，千里清光共此团圆良宵。',
});

/** 按章节序号、场景键或节庆标识获取对应的远天星桥、路标里程碑与邮猫尾端缎铃诗吟。 */
export function getSkybridgeMilestoneChimeLyric(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return SKYBRIDGE_MILESTONE_CHIME_LYRICS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return SKYBRIDGE_MILESTONE_CHIME_LYRICS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return SKYBRIDGE_MILESTONE_CHIME_LYRICS['chapter-' + normalized.slice(-1)] || '';
  return SKYBRIDGE_MILESTONE_CHIME_LYRICS[normalized] || '';
}

export const FLOATING_ISLET_WRISTWATCH_ODES = Object.freeze({
  'chapter-0': '浮岛百九五歌 · 云托风车小岛在苔灯站台远空慢转，云蕈伞缘铜铃与阿拾腕间钟表链同频，第一班夜车准时迎客。',
  'chapter-1': '浮岛百九五歌 · 晴雪浮岛悬于温室天窗云海之上，伞盖晶铃与阿拾袖口晶坠星表轻晃，每株慢开的花都有归期。',
  'chapter-2': '浮岛百九五歌 · 银辉风车岛遥对借月剧场水幕，云蕈月铃与阿拾腕上弦月怀表相映，幕启之前连晚风也屏息。',
  'chapter-3': '浮岛百九五歌 · 远海云岛为鲸骨书馆点亮风向标，伞缘舟铃与阿拾腕间书舟星晷轻摆，漂泊故事终有暖港。',
  'chapter-4': '浮岛百九五歌 · 星帆浮岛与钟摆海岸灯塔遥相守望，云蕈齿轮铃与阿拾腕表金轮共鸣，潮落潮起从不催促行人。',
  'chapter-5': '浮岛百九五歌 · 破晓浮岛披上黎明邮局第一缕金晖，伞缘绯心铃与阿拾腕间心坠怀表齐响，明日来信已然在途。',
  halloween: '浮岛百九五歌 · 南瓜星夜里云海风车转出柔金糖霜，云蕈橘铃与阿拾腕间圆灯表坠轻跳，敲门声里满是欢喜。',
  thanksgiving: '浮岛百九五歌 · 秋云浮岛守望长桌炊烟，伞盖暖庐铃与阿拾袖口木屋怀表轻摇，感恩之夜灯火可亲。',
  christmas: '浮岛百九五歌 · 瑞雪浮岛四翼星帆映亮平安夜空，云蕈白星铃与阿拾腕间红星表链清鸣，远方祝愿如期叩门。',
  newyear: '浮岛百九五歌 · 跨年云岛风车拨动崭新晨昏线，伞缘时轮铃与阿拾腕上星轮怀表轻转，旧岁温柔顺风入怀。',
  spring: '浮岛百九五歌 · 迎春浮岛绯顶映红万家云海，云蕈春胜铃与阿拾袖口福印表坠欢响，新岁第一步春风浩荡。',
  lantern: '浮岛百九五歌 · 上元浮岛悬起天际一盏圆融航灯，伞盖红灯铃与阿拾腕间灯影表链轻晃，花市月光一路相送。',
  valentine: '浮岛百九五歌 · 花信云岛四帆挽住温柔晚风，云蕈心铃与阿拾袖口绯心怀表轻扣，字字珍重皆有回音。',
  dragonboat: '浮岛百九五歌 · 仲夏浮岛乘着江天云浪扬帆，伞缘龙舟铃与阿拾腕间轻舟星晷并进，百舸争流亦念同舟。',
  qixi: '浮岛百九五歌 · 银汉云岛在星桥之畔缓缓旋帆，云蕈鹊拱铃与阿拾腕上云拱表坠遥应，两处星光今宵重逢。',
  midautumn: '浮岛百九五歌 · 秋宵浮岛承满澄澈桂魄清辉，伞盖玉轮铃与阿拾袖口新月怀表相和，天涯共此一轮明月。',
});

/** 按章节序号、场景键或节庆标识获取对应的云海浮岛风车、弹簧云蕈铃坠与阿拾腕间星晷诗歌。 */
export function getFloatingIsletWristwatchOde(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return FLOATING_ISLET_WRISTWATCH_ODES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return FLOATING_ISLET_WRISTWATCH_ODES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return FLOATING_ISLET_WRISTWATCH_ODES['chapter-' + normalized.slice(-1)] || '';
  return FLOATING_ISLET_WRISTWATCH_ODES[normalized] || '';
}

export const WISHING_LANTERN_NEWEL_CHANTS = Object.freeze({
  'chapter-0': '天灯百九六曲 · 三盏祈愿天灯自苔灯站台夜谷缓升，星门踏阶钟柱与拾光腕间铜铃丝带轻和，首班归途灯火通明。',
  'chapter-1': '天灯百九六曲 · 澄明天灯掠过云中温室花房远穹，星门踏阶晶柱与拾光腕上晶铃丝带同辉，嫩芽在柔风里苏醒。',
  'chapter-2': '天灯百九六曲 · 折纸天灯映入借月剧场一池星水，星门踏阶月柱与拾光腕间弦月丝带轻扬，谢幕掌声温柔悠长。',
  'chapter-3': '天灯百九六曲 · 远海天灯伴着鲸骨书馆书页升空，星门踏阶舟柱与拾光腕上书舟丝带摇曳，每页心事皆有归航。',
  'chapter-4': '天灯百九六曲 · 暖金天灯越过钟摆海岸潮汐暮色，星门踏阶轮柱与拾光腕间星轮丝带轻转，守灯人替你留住晨光。',
  'chapter-5': '天灯百九六曲 · 破晓天灯携着黎明邮局祝愿高飞，星门踏阶心柱与拾光腕上绯心丝带清响，给明天的信如约抵达。',
  halloween: '天灯百九六曲 · 南瓜暖宵三盏蜜橘天灯冉冉升起，星门踏阶圆灯柱与拾光腕间橘铃丝带轻跳，夜路处处藏着甜意。',
  thanksgiving: '天灯百九六曲 · 秋夜天灯温暖映亮长桌窗棂，星门踏阶木檐柱与拾光腕上暖庐丝带轻拂，一句珍重胜过寒风。',
  christmas: '天灯百九六曲 · 初雪天灯托起平安夜三颗明珠，星门踏阶白星柱与拾光腕间金星丝带齐鸣，走散心愿今宵团聚。',
  newyear: '天灯百九六曲 · 零点天灯飞向崭新岁首天际，星门踏阶时轮柱与拾光腕上星轮丝带轻响，新程每一步皆有回音。',
  spring: '天灯百九六曲 · 迎春天灯染亮千家绯红夜色，星门踏阶福印柱与拾光腕间春胜丝带欢舞，春风叩响崭新门环。',
  lantern: '天灯百九六曲 · 上元天灯与满城花灯遥相呼应，星门踏阶红灯柱与拾光腕上团圆丝带轻摇，月华一路护送归人。',
  valentine: '天灯百九六曲 · 花信天灯载着未署名的温柔升空，星门踏阶绯心柱与拾光腕间心铃丝带轻扣，真挚心意终被听见。',
  dragonboat: '天灯百九六曲 · 仲夏天灯掠过江风浩荡云浪，星门踏阶龙舟柱与拾光腕上轻舟丝带齐飞，同舟共济自有晴空。',
  qixi: '天灯百九六曲 · 银汉天灯伴着七拱星桥徐徐浮升，星门踏阶云拱柱与拾光腕间鹊桥丝带遥应，星河两岸笑语相闻。',
  midautumn: '天灯百九六曲 · 秋夕天灯依偎澄澈满月清辉，星门踏阶玉魄柱与拾光腕上新月丝带同明，人间天上共此团圆。',
});

/** 按章节序号、场景键或节庆标识获取对应的远天祈愿天灯、星门踏阶望柱与拾光腕间丝带铃诗曲。 */
export function getWishingLanternNewelChant(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return WISHING_LANTERN_NEWEL_CHANTS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return WISHING_LANTERN_NEWEL_CHANTS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return WISHING_LANTERN_NEWEL_CHANTS['chapter-' + normalized.slice(-1)] || '';
  return WISHING_LANTERN_NEWEL_CHANTS[normalized] || '';
}

export const STAR_SKIFF_FEATHER_CLIP_BALLADS = Object.freeze({
  'chapter-0': '星帆百九七谣 · 远海星帆轻舟驶过苔灯站台云湾，心魂牵丝双翼钟结与阿拾帽侧风羽邮夹轻摇，首班来信顺水启航。',
  'chapter-1': '星帆百九七谣 · 晴云邮船掠过云中温室天光水线，牵丝双生晶结与阿拾帽箍晶羽夹相映，满园花信乘风远寄。',
  'chapter-2': '星帆百九七谣 · 银帆轻舟滑入借月剧场镜面星湖，心魂丝线双月结与阿拾帽侧弦月羽夹同辉，夜戏开场水波轻歌。',
  'chapter-3': '星帆百九七谣 · 远天邮船停靠鲸骨书馆云潮港湾，牵丝双生舟结与阿拾帽箍书舟羽夹共鸣，万卷温情安稳靠岸。',
  'chapter-4': '星帆百九七谣 · 流金帆影拂过钟摆海岸灯塔雾浪，心魂牵丝双轮结与阿拾帽侧星轮羽夹轻转，海风替行人拨慢暮色。',
  'chapter-5': '星帆百九七谣 · 破晓邮船披着黎明邮局晨光进港，牵丝双生绯心结与阿拾帽箍心印羽夹齐亮，明日新篇如约投递。',
  halloween: '星帆百九七谣 · 南瓜星夜里云海邮船挂起暖金尾灯，心魂牵丝橘灯双结与阿拾帽侧蜜橘羽夹轻晃，甜梦顺着晚风入港。',
  thanksgiving: '星帆百九七谣 · 秋波星帆满载炉火温情驶过远湾，牵丝暖庐双结与阿拾帽箍木檐羽夹相伴，家的方向始终明亮。',
  christmas: '星帆百九七谣 · 初雪邮船扬起雪白三角星帆，心魂牵丝双星结与阿拾帽侧红星羽夹清辉交映，平安祝愿准时靠岸。',
  newyear: '星帆百九七谣 · 跨年星帆破开零点第一道金波，牵丝时轮双结与阿拾帽箍星轮羽夹同频，新年航程晴空万里。',
  spring: '星帆百九七谣 · 迎春邮船桅顶绯旗迎风舒展，心魂牵丝福印双结与阿拾帽侧春胜羽夹欢跃，万户春信一帆送达。',
  lantern: '星帆百九七谣 · 上元星帆映着灯市水影缓行，牵丝红灯双结与阿拾帽箍花灯羽夹轻摇，满湖月色皆作归航灯。',
  valentine: '星帆百九七谣 · 花信邮船载着双翼情书横渡星湾，心魂牵丝绯心双结与阿拾帽侧心羽夹轻扣，珍重心意顺流相逢。',
  dragonboat: '星帆百九七谣 · 仲夏星帆伴着江天水雾乘风破浪，牵丝龙舟双结与阿拾帽箍轻舟羽夹并进，同心远航无惧风浪。',
  qixi: '星帆百九七谣 · 银汉邮船自星桥之下悠然穿行，心魂牵丝云拱双结与阿拾帽侧鹊拱羽夹遥应，两岸星辉温柔相接。',
  midautumn: '星帆百九七谣 · 秋宵星帆满载澄澈桂影清光，牵丝玉魄双结与阿拾帽箍新月羽夹相和，一船圆满直抵故乡。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海星帆邮船、心魂牵丝双结与阿拾帽侧风羽邮夹歌谣。 */
export function getStarSkiffFeatherClipBallad(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return STAR_SKIFF_FEATHER_CLIP_BALLADS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return STAR_SKIFF_FEATHER_CLIP_BALLADS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return STAR_SKIFF_FEATHER_CLIP_BALLADS['chapter-' + normalized.slice(-1)] || '';
  return STAR_SKIFF_FEATHER_CLIP_BALLADS[normalized] || '';
}

export const AURORA_VEIL_EARCLIP_CANTICLES = Object.freeze({
  'chapter-0': '星纱百九八颂 · 远穹五弦星纱轻垂苔灯站台夜幕，上升风流腰环铜钟与橘猫耳畔信羽铃相和，首程微风托起脚步。',
  'chapter-1': '星纱百九八颂 · 澄蓝星纱拂过云中温室花房天穹，风流中腰晶环与邮猫左耳晶坠铃轻晃，暖气唤醒沉睡新芽。',
  'chapter-2': '星纱百九八颂 · 银辉极光帷幔映入借月剧场水镜，上升风流弦月环与橘猫耳廓月铃齐鸣，晚风送来开场鼓点。',
  'chapter-3': '星纱百九八颂 · 远海星纱垂落鲸骨书馆潮音天际，风流中腰书舟环与邮猫耳畔舟铃摇曳，字句乘风自在翱翔。',
  'chapter-4': '星纱百九八颂 · 流金星纱缠绕钟摆海岸灯塔远空，上升风流齿轮环与橘猫左耳星轮铃共转，夜潮温柔不催归期。',
  'chapter-5': '星纱百九八颂 · 破晓星纱披满黎明邮局金色晨穹，风流中腰绯心环与邮猫耳畔心铃清响，给明天的信乘风直上。',
  halloween: '星纱百九八颂 · 南瓜暖宵五弦星纱泛起柔金微芒，上升风流橘灯环与橘猫左耳甜糖铃轻跳，夜色里满是善意。',
  thanksgiving: '星纱百九八颂 · 秋夜星纱轻笼长桌木屋炊烟，风流中腰暖庐环与邮猫耳畔木檐铃轻摇，围炉笑语温暖长夜。',
  christmas: '星纱百九八颂 · 初雪星纱缀满五颗雪象牙星珠，上升风流白星环与橘猫左耳金星铃齐响，风雪夜亦有暖风护航。',
  newyear: '星纱百九八颂 · 零点星纱在跨年天幕舒展新弦，风流中腰时轮环与邮猫耳畔星轮铃轻转，崭新晨光迎面吹来。',
  spring: '星纱百九八颂 · 迎春星纱映红千门万户良宵，上升风流福印环与橘猫左耳春胜铃欢舞，第一缕春风已到檐前。',
  lantern: '星纱百九八颂 · 上元星纱与花市万盏灯火交辉，风流中腰红灯环与邮猫耳畔团圆铃轻晃，暖风牵引月光入怀。',
  valentine: '星纱百九八颂 · 花信星纱化作夜空五缕温柔琴音，上升风流绯心环与橘猫左耳心印铃轻扣，心底絮语随风送达。',
  dragonboat: '星纱百九八颂 · 仲夏星纱掠过江天浩渺云波，风流中腰龙舟环与邮猫耳畔轻舟铃并进，清风鼓满远航船帆。',
  qixi: '星纱百九八颂 · 银汉星纱依偎七拱星桥轻柔摇曳，上升风流云拱环与橘猫左耳鹊桥铃遥应，良宵佳期清风作媒。',
  midautumn: '星纱百九八颂 · 秋夕星纱环抱澄澈满月桂影，风流中腰玉魄环与邮猫耳畔新月铃同明，万里清风共此团圆。',
});

/** 按章节序号、场景键或节庆标识获取对应的远穹星纱极光帷、上升风流腰环与邮猫耳畔信羽铃诗颂。 */
export function getAuroraVeilEarclipCanticle(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return AURORA_VEIL_EARCLIP_CANTICLES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return AURORA_VEIL_EARCLIP_CANTICLES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return AURORA_VEIL_EARCLIP_CANTICLES['chapter-' + normalized.slice(-1)] || '';
  return AURORA_VEIL_EARCLIP_CANTICLES[normalized] || '';
}

export const POSTAL_BALLOON_TASSEL_SONNETS = Object.freeze({
  'chapter-0': '气球百九九辞 · 邮驿热气球缓掠苔灯站台晨雾，帷幕柱脚钟印与拾光衣摆铜铃雪穗相和，首程大门向光敞开。',
  'chapter-1': '气球百九九辞 · 星航热气球浮越云中温室穹顶，帷幕踏石晶徽与拾光大衣晶坠流苏轻晃，万千花语随风远行。',
  'chapter-2': '气球百九九辞 · 绯顶热气球映入借月剧场水幕，帷幕柱座弦月徽与拾光衣摆月穗同辉，好戏正待追光揭幕。',
  'chapter-3': '气球百九九辞 · 远空邮驿气球越过鲸骨书馆云海，帷幕柱脚书舟徽与拾光大衣舟坠流苏摇曳，书页载梦稳稳远航。',
  'chapter-4': '气球百九九辞 · 流金热气球巡游钟摆海岸天际，帷幕踏石星轮徽与拾光衣摆齿轮流苏轻转，潮声伴你笃定前行。',
  'chapter-5': '气球百九九辞 · 破晓热气球迎着黎明邮局金光升起，帷幕柱座绯心徽与拾光大衣心坠流苏清鸣，给明天的信整装待发。',
  halloween: '气球百九九辞 · 南瓜星夜里邮驿热气球亮起暖橘炉光，帷幕柱脚圆灯徽与拾光衣摆橘珠流苏轻跳，良宵处处有惊喜。',
  thanksgiving: '气球百九九辞 · 秋云热气球守望长桌温暖灯窗，帷幕踏石暖庐徽与拾光大衣木檐流苏轻拂，人间烟火最抚远客。',
  christmas: '气球百九九辞 · 瑞雪热气球缀着双翼金环掠过夜空，帷幕柱座白星徽与拾光衣摆金星流苏齐鸣，平安祝福如期而至。',
  newyear: '气球百九九辞 · 跨年热气球飞越零点崭新云线，帷幕柱脚时轮徽与拾光大衣星轮流苏共转，新岁万事皆有回响。',
  spring: '气球百九九辞 · 迎春热气球绯冠映红万家灯火，帷幕踏石福印徽与拾光衣摆春胜流苏欢舞，春风送暖入千门。',
  lantern: '气球百九九辞 · 上元热气球与满城花灯共耀星河，帷幕柱座红灯徽与拾光大衣团圆流苏轻摇，月明灯暖照归途。',
  valentine: '气球百九九辞 · 花信热气球载满温柔寄语漫游晴空，帷幕柱脚绯心徽与拾光衣摆心印流苏轻扣，心意相通不惧山海。',
  dragonboat: '气球百九九辞 · 仲夏热气球伴着江天长风远渡，帷幕踏石龙舟徽与拾光大衣轻舟流苏并进，云阔水长同心致远。',
  qixi: '气球百九九辞 · 银汉热气球在七拱星桥畔驻足守望，帷幕柱座云拱徽与拾光衣摆鹊桥流苏遥应，星汉清浅终得相逢。',
  midautumn: '气球百九九辞 · 秋夕热气球沐浴澄澈桂月清辉，帷幕柱脚玉魄徽与拾光大衣新月流苏相映，千里婵娟共此良宵。',
});

/** 按章节序号、场景键或节庆标识获取对应的远天邮驿热气球、帷幕柱脚星徽与拾光衣摆流苏诗辞。 */
export function getPostalBalloonTasselSonnet(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return POSTAL_BALLOON_TASSEL_SONNETS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return POSTAL_BALLOON_TASSEL_SONNETS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return POSTAL_BALLOON_TASSEL_SONNETS['chapter-' + normalized.slice(-1)] || '';
  return POSTAL_BALLOON_TASSEL_SONNETS[normalized] || '';
}

export const BICENTENNIAL_DAWN_ASTROLABE_ANTHEMS = Object.freeze({
  'chapter-0': '双百两百颂 · 远穹星轨浑天冕环抱苔灯站台主月，星门凯旋钟表华表与阿拾前襟火漆钟印同辉，两百重微光护送首程。',
  'chapter-1': '双百两百颂 · 双环星轨光冕映彻云中温室玻璃穹顶，星门晶尖华表与阿拾襟前晶纹火漆印相和，破晓春信生生不息。',
  'chapter-2': '双百两百颂 · 浑天星冕与借月剧场水镜遥相叠影，星门弦月华表与阿拾前襟新月火漆章齐亮，两百幕喝彩献给真心。',
  'chapter-3': '双百两百颂 · 星轨光冕照亮鲸骨书馆万里云潮，星门书舟华表与阿拾襟前轻舟火漆印共鸣，每封远信皆抵彼岸。',
  'chapter-4': '双百两百颂 · 双百浑天冕悬于钟摆海岸灯塔天穹，星门星轮华表与阿拾前襟齿轮火漆章轻转，时光长河温柔作证。',
  'chapter-5': '双百两百颂 · 破晓浑天星冕加冕黎明邮局金顶，星门绯心华表与阿拾襟前金心火漆印同明，给明天的信荣耀启封。',
  halloween: '双百两百颂 · 南瓜暖宵双环星冕洒下柔金清辉，星门圆灯华表与阿拾前襟蜜橘火漆章相映，良夜奇遇温暖如初。',
  thanksgiving: '双百两百颂 · 秋夜浑天冕守望长桌万家灯火，星门暖庐华表与阿拾襟前木檐火漆印相伴，岁岁感恩皆有归处。',
  christmas: '双百两百颂 · 初雪星轨光冕缀满四方雪象牙星芒，星门白星华表与阿拾前襟金星火漆章齐鸣，平安钟声响彻云海。',
  newyear: '双百两百颂 · 零点浑天星冕拨开双百新纪晨光，星门时轮华表与阿拾襟前星轮火漆印共振，崭新征途阔步向前。',
  spring: '双百两百颂 · 迎春星轨光冕映红九州瑞气长空，星门福印华表与阿拾前襟金菱火漆章欢耀，万象更新春满人间。',
  lantern: '双百两百颂 · 上元浑天冕与满城灯海交相辉映，星门红灯华表与阿拾襟前金珠火漆印同明，灯火团圆岁岁长明。',
  valentine: '双百两百颂 · 花信星轨光冕挽起双翼温柔星风，星门绯心华表与阿拾前襟雪心火漆章轻扣，两百封心意字字生光。',
  dragonboat: '双百两百颂 · 仲夏浑天冕横跨江天浩荡晴波，星门龙舟华表与阿拾襟前轻舟火漆印并进，乘风破浪直济沧海。',
  qixi: '双百两百颂 · 银汉星轨光冕冠冕七拱鹊桥天际，星门云拱华表与阿拾前襟星拱火漆章遥应，久别星光今宵盛会。',
  midautumn: '双百两百颂 · 秋夕浑天星冕圆满拥抱澄澈桂月，星门玉魄华表与阿拾襟前新月火漆印清辉合一，千里山河共庆双百。',
});

/** 按章节序号、场景键或节庆标识获取对应的 v200.0.0 双百里程碑浑天星冕、星门凯旋华表与阿拾火漆怀章礼颂。 */
export function getBicentennialDawnAstrolabeAnthem(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return BICENTENNIAL_DAWN_ASTROLABE_ANTHEMS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return BICENTENNIAL_DAWN_ASTROLABE_ANTHEMS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return BICENTENNIAL_DAWN_ASTROLABE_ANTHEMS['chapter-' + normalized.slice(-1)] || '';
  return BICENTENNIAL_DAWN_ASTROLABE_ANTHEMS[normalized] || '';
}

export const STARFALL_CASCADE_ANKLET_LYRICS = Object.freeze({
  'chapter-0': '星瀑两百一吟 · 远山银汉星瀑飞落苔灯站台星湖，存档灯亭腰牌钟徽与拾光鞋踝铜铃羽扣相和，新百首程水月生辉。',
  'chapter-1': '星瀑两百一吟 · 云崖星瀑垂入温室花房远水，灯亭柱腰晶牌与拾光踝间晶尖羽扣轻闪，清泉滋养早春新芽。',
  'chapter-2': '星瀑两百一吟 · 三股银瀑映亮借月剧场镜湖，灯亭驿站弦月牌与拾光鞋踝新月羽扣同明，水声伴奏夜幕新戏。',
  'chapter-3': '星瀑两百一吟 · 飞流星瀑汇入鲸骨书馆潮湾，存档灯亭书舟牌与拾光踝侧轻舟羽扣摇曳，墨香随波漂向远方。',
  'chapter-4': '星瀑两百一吟 · 流金星瀑回响钟摆海岸雾崖，灯亭柱腰星轮牌与拾光鞋踝齿轮羽扣轻转，飞沫替归人洗去风尘。',
  'chapter-5': '星瀑两百一吟 · 破晓星瀑披满黎明邮局晨晖，存档灯亭绯心牌与拾光踝间心印羽扣齐鸣，给明天的信踏光起行。',
  halloween: '星瀑两百一吟 · 南瓜星夜里远崖飞瀑泛起蜜橘金波，灯亭柱腰圆灯牌与拾光鞋踝橘珠羽扣轻跳，星沫里藏着甜糖。',
  thanksgiving: '星瀑两百一吟 · 秋山星瀑伴着长桌炉烟潺潺流淌，存档灯亭暖庐牌与拾光踝侧木檐羽扣相依，水暖灯亲岁岁安康。',
  christmas: '星瀑两百一吟 · 初雪星瀑凝成三缕晶莹雪象牙飞练，灯亭柱腰红星牌与拾光鞋踝金星羽扣清越，平安清音传遍山谷。',
  newyear: '星瀑两百一吟 · 跨年星瀑奔涌向崭新岁首晨海，存档灯亭时轮牌与拾光踝间星轮羽扣共振，新纪步履轻盈明亮。',
  spring: '星瀑两百一吟 · 迎春星瀑化作春水润泽千家灯影，灯亭柱腰福印牌与拾光鞋踝春胜羽扣欢跃，春潮浩荡万物向荣。',
  lantern: '星瀑两百一吟 · 上元星瀑倒映万盏花灯流金碎影，存档灯亭红灯牌与拾光踝侧团圆羽扣轻摇，月影泉声一路相送。',
  valentine: '星瀑两百一吟 · 花信星瀑激起三朵温柔雪沫，灯亭柱腰绯心牌与拾光鞋踝心羽扣轻扣，澄澈心意奔赴山海。',
  dragonboat: '星瀑两百一吟 · 仲夏星瀑与江天云浪豪迈合流，存档灯亭龙舟牌与拾光踝间轻舟羽扣并进，长风破浪快意远航。',
  qixi: '星瀑两百一吟 · 银汉星瀑自七拱星桥畔倾泻入湖，灯亭柱腰云拱牌与拾光鞋踝鹊桥羽扣遥应，天上人间清辉相连。',
  midautumn: '星瀑两百一吟 · 秋夕星瀑承接满月澄澈玉露，存档灯亭月魄牌与拾光踝侧新月羽扣同辉，一湖清光共庆团圆。',
});

/** 按章节序号、场景键或节庆标识获取对应的远山银汉星瀑、存档灯亭腰牌与拾光踝间羽扣诗吟。 */
export function getStarfallCascadeAnkletLyric(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return STARFALL_CASCADE_ANKLET_LYRICS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return STARFALL_CASCADE_ANKLET_LYRICS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return STARFALL_CASCADE_ANKLET_LYRICS['chapter-' + normalized.slice(-1)] || '';
  return STARFALL_CASCADE_ANKLET_LYRICS[normalized] || '';
}

/** 十六幕远海星晷观星穹阁、路标屋脊星风标与橘猫前腕邮铃环主题诗咏（v202.0.0）。 */
export const OBSERVATORY_WEATHERVANE_LYRICS = Object.freeze({
  'chapter-0': '观星两百二咏 · 远海云礁观星穹阁窥见首班星轨，路标屋脊金钟风标与橘猫前腕邮铃轻响，引阿拾步入夜航站台。',
  'chapter-1': '观星两百二咏 · 星晷穹顶子午金环映彻花房棱镜，屋脊晶簇风标与橘猫腕间冰晶铃坠同转，把微光折成引路信笺。',
  'chapter-2': '观星两百二咏 · 云海窥星镜筒遥指借月剧场新月，路标弦月风标与橘猫前腕新月金铃应和，替迷途旅人校准心音。',
  'chapter-3': '观星两百二咏 · 远海观星阁顶星芒照亮鲸骨潮湾，屋脊星舟风标与橘猫腕扣小舟铃环随风轻摆，护送尺素顺流远航。',
  'chapter-4': '观星两百二咏 · 子午星环与钟摆海岸刻度在云海同频，路标齿轮风标与橘猫前腕时轮铃坠叮咚作响，将守候酿成重逢良辰。',
  'chapter-5': '观星两百二咏 · 破晓金晖洒满远海观星穹顶，路标心印风标与橘猫腕间绯心金铃齐鸣，伴明日来信稳抵黎明邮局。',
  halloween: '观星两百二咏 · 南瓜星夜里云礁观星阁泛起蜜橘柔辉，路标橘灯风标与橘猫前腕圆珠铃环轻晃，糖果甜香顺风飘来。',
  thanksgiving: '观星两百二咏 · 秋夜观星穹阁遥望长桌暖庐炊烟，屋脊木檐风标与橘猫腕间暖金铃坠相依，岁稔灯温皆入家书。',
  christmas: '观星两百二咏 · 冬夜观星穹阁缀满暖金星辉，路标伯利恒星风标与橘猫前腕金星铃环摇响雪夜贺卡的温存。',
  newyear: '观星两百二咏 · 跨年子午星环迎来第一缕新岁晨星，屋脊光轮风标与橘猫腕间星环铃坠共鸣，敲响零点祈愿清音。',
  spring: '观星两百二咏 · 新春云礁观星阁外瑞彩盈天，路标朱红方胜风标与橘猫前腕福印金铃招手迎春，岁岁平安皆入信囊。',
  lantern: '观星两百二咏 · 上元灯海映亮云礁雪白穹廊，路标暖红灯球风标与橘猫前腕小灯铃坠摇曳，万家灯火皆有归途。',
  valentine: '观星两百二咏 · 远海窥星镜收拢双星相依的柔光，屋脊绯心风标与橘猫腕侧同心铃环轻颤，替羞怯心意捎去回音。',
  dragonboat: '观星两百二咏 · 夏云礁畔观星穹阁俯瞰星浪竞渡，屋脊龙舟风标与橘猫腕扣小楫金铃乘风破浪，祈愿安康顺遂相随。',
  qixi: '观星两百二咏 · 窥星铜镜在银汉云端锁定双星渡口，路标鹊拱风标与橘猫前腕星绶铃环遥相呼应，良宵心语一线牵连。',
  midautumn: '观星两百二咏 · 冰轮清辉落满观星穹阁雪白柱廊，屋脊玉魄风标与橘猫腕间皓月金铃澄明如洗，千里婵娟共此团圆。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海观星穹阁、路标屋脊风标与橘猫腕间邮铃诗咏。 */
export function getObservatoryWeathervaneLyric(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return OBSERVATORY_WEATHERVANE_LYRICS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return OBSERVATORY_WEATHERVANE_LYRICS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return OBSERVATORY_WEATHERVANE_LYRICS['chapter-' + normalized.slice(-1)] || '';
  return OBSERVATORY_WEATHERVANE_LYRICS[normalized] || '';
}

/** 十六幕远海云阶星琴钟阁、诗灯笼腰星环箍与阿拾斜挎邮带星翼扣主题清歌（v203.0.0）。 */
export const CARILLON_GIRDLE_SONGS = Object.freeze({
  'chapter-0': '星琴两百三歌 · 远海云阶星琴阁三钟初叩夜雾，诗灯笼腰金钟箍与阿拾斜挎邮带铜铃扣同鸣，替首程夜车奏响序曲。',
  'chapter-1': '星琴两百三歌 · 浮云星琴编钟随花房暖风轻漾，诗灯笼腰冰晶箍与阿拾胸前晶尖星翼扣相映，清音润透玻璃穹廊。',
  'chapter-2': '星琴两百三歌 · 远空星琴音波环漫过借月镜湖，诗灯赤道弦月箍与阿拾斜挎新月翼扣交辉，伴幕起幕落余韵悠长。',
  'chapter-3': '星琴两百三歌 · 云阶三叠编钟和着鲸骨海潮回响，诗灯笼腰星舟箍与阿拾邮带轻舟翼扣共振，引书页航船稳渡星湾。',
  'chapter-4': '星琴两百三歌 · 星琴阁清音与海岸钟摆节拍严丝合缝，诗灯笼腰星轮箍与阿拾斜挎齿轮翼扣齐转，敲醒守候已久的黎明。',
  'chapter-5': '星琴两百三歌 · 破晓金光染透云阶星琴飞虹横梁，诗灯笼腰绯心箍与阿拾胸前心印星翼扣共耀，护明日来信叩响晨门。',
  halloween: '星琴两百三歌 · 南瓜星夜里远海星琴敲出清脆糖音，诗灯笼腰蜜橘箍与阿拾斜挎橘灯翼扣微亮，晚风捎来一捧甜香。',
  thanksgiving: '星琴两百三歌 · 秋夜云阶星琴遥和长桌壁炉暖歌，诗灯笼腰木檐箍与阿拾邮带暖庐翼扣相偎，把谢意封进温热信封。',
  christmas: '星琴两百三歌 · 初雪夜空回荡星琴阁三叠平安钟声，诗灯笼腰金星箍与阿拾胸前伯利恒翼扣熠熠，雪夜祝福字字生温。',
  newyear: '星琴两百三歌 · 零点星琴编钟荡开跨年第一圈金涟，诗灯笼腰光轮箍与阿拾斜挎时轮翼扣齐辉，迎新岁晨光跃上云海。',
  spring: '星琴两百三歌 · 迎春云阶星琴奏起瑞彩新韶清乐，诗灯笼腰福印箍与阿拾邮带春胜翼扣焕彩，千门喜气尽入邮囊。',
  lantern: '星琴两百三歌 · 上元夜海里星琴清音伴万灯齐升，诗灯笼腰红灯箍与阿拾胸前团圆灯翼扣流光，灯影琴声共护归人。',
  valentine: '星琴两百三歌 · 远海星琴三钟轻吟双星并肩的絮语，诗灯笼腰绯心箍与阿拾斜挎同心翼扣温润，让真挚心声不再迟疑。',
  dragonboat: '星琴两百三歌 · 仲夏云阶星琴激荡星浪竞渡鼓点，诗灯笼腰龙舟箍与阿拾邮带飞楫翼扣昂扬，顺风顺水直抵晴湾。',
  qixi: '星琴两百三歌 · 银汉星琴音波牵起云端双星飞拱，诗灯笼腰鹊桥箍与阿拾胸前云拱翼扣遥应，千里佳期清音相系。',
  midautumn: '星琴两百三歌 · 秋夕星琴阁沐满一轮澄澈玉宇清辉，诗灯笼腰玉魄箍与阿拾斜挎皓月翼扣同明，月满琴清人长久。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海云阶星琴阁、诗灯笼腰星环箍与阿拾斜挎星翼扣清歌。 */
export function getCarillonGirdleSong(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return CARILLON_GIRDLE_SONGS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return CARILLON_GIRDLE_SONGS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return CARILLON_GIRDLE_SONGS['chapter-' + normalized.slice(-1)] || '';
  return CARILLON_GIRDLE_SONGS[normalized] || '';
}

/** 十六幕远海星津引航浮栈、云蕈茎顶星环颈箍与拾光左肩星翎肩章扣主题礼颂（v204.0.0）。 */
export const HARBOR_JETTY_EPAULETTE_ODES = Object.freeze({
  'chapter-0': '星津两百四颂 · 远海星津浮栈灯桩照亮夜航渡口，云蕈茎顶金钟颈箍与拾光左肩铜铃肩章同辉，伴首班信使稳步启程。',
  'chapter-1': '星津两百四颂 · 栈头双环浑天星晷映入花房晴窗，云蕈伞下冰晶颈箍与拾光肩头晶尖星翎扣轻闪，托起腾跃入云的新芽。',
  'chapter-2': '星津两百四颂 · 星津引航拱门倒映借月镜湖波心，云蕈茎顶弦月颈箍与拾光左肩新月肩章扣遥应，借一栈清光排演新戏。',
  'chapter-3': '星津两百四颂 · 远湾系缆暖星守望鲸骨潮汐书航，云蕈伞下星舟颈箍与拾光肩章轻舟星翎扣共振，迎远方来信靠岸停泊。',
  'chapter-4': '星津两百四颂 · 浑天双环星晷与海岸钟摆默契轮转，云蕈茎顶齿轮颈箍与拾光左肩时轮肩章扣齐鸣，把风浪校准为归家航标。',
  'chapter-5': '星津两百四颂 · 破晓金潮漫过远海星津雪白栏楯，云蕈茎顶绯心颈箍与拾光肩头心印星翎扣生辉，引明日书信登岸入城。',
  halloween: '星津两百四颂 · 南瓜星夜里远海浮栈亮起蜜橘灯桩，云蕈茎顶橘珠颈箍与拾光左肩橘灯肩章扣轻跃，海风里满是糖果香甜。',
  thanksgiving: '星津两百四颂 · 秋夜星津栈桥泊满丰收归航暖意，云蕈伞下木檐颈箍与拾光肩头暖庐星翎扣相依，灯火可亲岁岁常安。',
  christmas: '星津两百四颂 · 初雪星津拱门悬起璀璨平安金星，云蕈茎顶伯利恒颈箍与拾光左肩金星肩章扣清亮，把冬夜温情送到门前。',
  newyear: '星津两百四颂 · 跨年浑天星晷转出新纪第一道曙色，云蕈伞下光轮颈箍与拾光肩章时轮星翎扣共耀，栈桥潮声奏响新岁序章。',
  spring: '星津两百四颂 · 迎春星津浮栈披上瑞彩暖金新晖，云蕈茎顶春胜颈箍与拾光左肩福印肩章扣欢腾，万象更新喜气盈门。',
  lantern: '星津两百四颂 · 上元星津海面浮满流金花灯倒影，云蕈伞下红灯颈箍与拾光肩头团圆灯肩章扣摇曳，水月灯津一路通明。',
  valentine: '星津两百四颂 · 远湾双座灯桩并肩守望澄澈星海，云蕈茎顶绯心颈箍与拾光左肩同心肩章扣轻颤，将笃定心意稳稳托付。',
  dragonboat: '星津两百四颂 · 仲夏星津栈头鼓声催动云海飞舟，云蕈伞下龙舟颈箍与拾光肩章轻楫星翎扣并进，乘长风直济沧海晴空。',
  qixi: '星津两百四颂 · 银汉渡口星津拱门衔接云端鹊路，云蕈茎顶鹊拱颈箍与拾光左肩云拱肩章扣相扣，良宵渡船如约相逢。',
  midautumn: '星津两百四颂 · 皓月玉轮洒满星津栈桥雪象牙栏杆，云蕈伞下玉魄颈箍与拾光肩头新月星翎扣澄澈，海天一色共此良辰。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海星津浮栈、云蕈茎顶颈箍与拾光左肩星翎扣礼颂。 */
export function getHarborJettyEpauletteOde(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return HARBOR_JETTY_EPAULETTE_ODES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return HARBOR_JETTY_EPAULETTE_ODES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return HARBOR_JETTY_EPAULETTE_ODES['chapter-' + normalized.slice(-1)] || '';
  return HARBOR_JETTY_EPAULETTE_ODES[normalized] || '';
}

/** 十六幕远穹星梭邮驿飞艇、星门双柱柱头飞翼拱托与橘猫右胁星邮卷轴筒里程碑民谣（v205.0.0）。 */
export const ZEPPELIN_CORBEL_BALLADS = Object.freeze({
  'chapter-0': '星梭两百五歌 · 远穹星梭邮驿飞艇划破站台晨雾，星门双柱铜铃翼托与橘猫右胁金铃卷轴同辉，载首封心语驶向云程。',
  'chapter-1': '星梭两百五歌 · 雪白飞艇舷窗映亮温室花房穹顶，星门柱头冰晶翼托与橘猫腰胁晶印卷轴共鸣，把花信妥帖卷入邮筒。',
  'chapter-2': '星梭两百五歌 · 远空星梭螺旋尾星掠过借月湖面，星门肩冠弦月翼托与橘猫右胁新月卷轴遥应，替夜幕剧场捎来喝彩。',
  'chapter-3': '星梭两百五歌 · 邮驿飞艇在鲸骨书湾上空稳舵巡航，星门柱头星舟翼托与橘猫腰侧轻舟卷轴并进，万卷长信皆有归帆。',
  'chapter-4': '星梭两百五歌 · 艇尾星涡与海岸钟摆节拍同频回旋，星门双柱齿轮翼托与橘猫右胁时轮卷轴齐鸣，守望黎明准点靠港。',
  'chapter-5': '星梭两百五歌 · 破晓金晖镀亮星梭飞艇航鼻金锥，星门柱头绯心翼托与橘猫腰胁心印卷轴齐耀，给明天的信凯旋入城。',
  halloween: '星梭两百五歌 · 南瓜星夜里星梭飞艇亮起蜜橘舷灯，星门肩冠橘珠翼托与橘猫右胁橘灯卷轴轻晃，满舱甜梦撒向屋檐。',
  thanksgiving: '星梭两百五歌 · 秋穹邮驿飞艇载满家书越过远山，星门柱头暖庐翼托与橘猫腰侧木檐卷轴相依，字字温情皆抵团圆桌畔。',
  christmas: '星梭两百五歌 · 初雪夜空星梭飞艇拖出璀璨金尾，星门双柱金星翼托与橘猫右胁伯利恒卷轴生辉，平安祝愿准时投递。',
  newyear: '星梭两百五歌 · 跨年云海之上星梭飞艇迎向第一缕新曦，星门柱头光轮翼托与橘猫腰胁时轮卷轴共振，开启新岁万里晴空。',
  spring: '星梭两百五歌 · 迎春星梭飞艇悬起朱红瑞彩垂尾，星门肩冠福印翼托与橘猫右胁春胜卷轴焕彩，把新春吉庆送入千家。',
  lantern: '星梭两百五歌 · 上元星梭飞艇穿行于万盏天灯之间，星门柱头红灯翼托与橘猫腰侧团圆灯卷轴流光，灯海云程一路欢歌。',
  valentine: '星梭两百五歌 · 远穹飞艇双翼护送字字滚烫的情书，星门双柱绯心翼托与橘猫右胁同心卷轴温润，万里星河亦能朝发夕至。',
  dragonboat: '星梭两百五歌 · 仲夏晴空星梭飞艇与云浪龙舟竞速，星门柱头飞楫翼托与橘猫腰胁小舟卷轴昂扬，乘风直上九万里云天。',
  qixi: '星梭两百五歌 · 银汉星航道上邮驿飞艇轻越七拱云桥，星门肩冠鹊拱翼托与橘猫右胁云桥卷轴相扣，良宵尺素如期相会。',
  midautumn: '星梭两百五歌 · 满月清光铺满雪白飞艇纺锤艇身，星门柱头玉魄翼托与橘猫腰侧皓月卷轴澄明，一卷清辉共寄婵娟。',
});

/** 按章节序号、场景键或节庆标识获取对应的远穹星梭飞艇、星门柱头翼托与橘猫右胁卷轴里程碑民谣。 */
export function getZeppelinCorbelBallad(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return ZEPPELIN_CORBEL_BALLADS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return ZEPPELIN_CORBEL_BALLADS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return ZEPPELIN_CORBEL_BALLADS['chapter-' + normalized.slice(-1)] || '';
  return ZEPPELIN_CORBEL_BALLADS[normalized] || '';
}

/** 十六幕远海星砂漏刻时计塔、云桥底拱翼托悬灯与阿拾左摆星邮封缄角章主题雅咏（v206.0.0）。 */
export const CLEPSYDRA_UNDERDECK_CANTICLES = Object.freeze({
  'chapter-0': '漏刻两百六咏 · 远海星砂漏刻细流记下站台发车良辰，云桥底拱金钟悬灯与阿拾左摆铜铃角章齐鸣，照亮首段夜航石阶。',
  'chapter-1': '漏刻两百六咏 · 水晶双囊星砂映亮花房晨露微光，云桥拱心冰晶悬灯与阿拾衣摆晶尖角章轻闪，陪新芽静候花期。',
  'chapter-2': '漏刻两百六咏 · 漏刻腰身时序星环流转于借月湖心，云桥底拱弦月悬灯与阿拾左摆新月角章遥应，为夜戏留住清辉。',
  'chapter-3': '漏刻两百六咏 · 星砂细流与鲸骨潮湾涨落同息，云桥拱底星舟悬灯与阿拾衣摆轻舟角章轻摇，引渡人安稳过桥。',
  'chapter-4': '漏刻两百六咏 · 远海漏刻金环与海岸钟摆彼此校准，云桥底拱齿轮悬灯与阿拾左摆时轮角章共转，分秒守信不负归期。',
  'chapter-5': '漏刻两百六咏 · 破晓金砂盈满远海漏刻下囊，云桥拱心绯心悬灯与阿拾衣摆心印角章生辉，迎明日来信跨桥抵港。',
  halloween: '漏刻两百六咏 · 南瓜星夜里远海漏刻流淌蜜橘金砂，云桥底拱橘珠悬灯与阿拾左摆橘灯角章轻跃，桥下晚风满载糖香。',
  thanksgiving: '漏刻两百六咏 · 秋夜漏刻静数团圆长桌温暖时光，云桥拱底木檐悬灯与阿拾衣摆暖庐角章相依，岁岁温情皆有归处。',
  christmas: '漏刻两百六咏 · 初雪星砂在水晶双囊间熠熠生光，云桥底拱金星悬灯与阿拾左摆伯利恒角章清亮，护佑冬夜每一步归途。',
  newyear: '漏刻两百六咏 · 跨年最后一缕银砂化作新岁流金晨光，云桥拱心光轮悬灯与阿拾衣摆时轮角章共振，新纪钟声自海天升起。',
  spring: '漏刻两百六咏 · 迎春漏刻流金映红千门瑞彩春联，云桥底拱福印悬灯与阿拾左摆春胜角章欢腾，春风度桥万象更新。',
  lantern: '漏刻两百六咏 · 上元灯影与远海星砂漏刻交相辉映，云桥拱底红灯悬灯与阿拾衣摆团圆灯角章摇曳，桥上桥下灯火如昼。',
  valentine: '漏刻两百六咏 · 双囊星砂细数并肩同行的温柔寸阴，云桥底拱绯心悬灯与阿拾左摆同心角章微颤，把深情封缄于衣角。',
  dragonboat: '漏刻两百六咏 · 仲夏晴海漏刻记下百舸争流豪情，云桥拱心龙舟悬灯与阿拾衣摆轻楫角章昂扬，顺流踏浪直指云湾。',
  qixi: '漏刻两百六咏 · 银汉漏刻在云礁间守望双星佳期，云桥底拱鹊拱悬灯与阿拾左摆云桥角章相扣，一桥星火接引重逢。',
  midautumn: '漏刻两百六咏 · 皓月清辉浸透远海漏刻雪白柱廊，云桥拱底玉魄悬灯与阿拾衣摆新月角章澄澈，良宵清景岁岁长圆。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海星砂漏刻塔、云桥底拱悬灯与阿拾衣摆封缄角章雅咏。 */
export function getClepsydraUnderdeckCanticle(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return CLEPSYDRA_UNDERDECK_CANTICLES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return CLEPSYDRA_UNDERDECK_CANTICLES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return CLEPSYDRA_UNDERDECK_CANTICLES['chapter-' + normalized.slice(-1)] || '';
  return CLEPSYDRA_UNDERDECK_CANTICLES[normalized] || '';
}

/** 十六幕远天星翎纸鸢双飞风筝、深渊警标柱腰指路翼牌与拾光右鬓珍珠星羽发夹主题歌谣（v207.0.0）。 */
export const SWALLOW_KITE_BARRETTE_BALLADS = Object.freeze({
  'chapter-0': '纸鸢两百七谣 · 远天双飞燕尾纸鸢乘站台夜风扶摇而上，警标柱腰金钟翼牌与拾光右鬓铜铃珍珠夹相映，护首程步履稳越断崖。',
  'chapter-1': '纸鸢两百七谣 · 大小纸鸢拖着金蓝尾绶掠过花房晴空，警标立柱冰晶翼牌与拾光鬓畔晶尖珍珠夹轻闪，引飞跃落点分毫不差。',
  'chapter-2': '纸鸢两百七谣 · 双鸢剪影倒映借月剧场澄明镜水，警标柱腰弦月翼牌与拾光右鬓新月珍珠夹遥应，伴夜风起舞自在轻盈。',
  'chapter-3': '纸鸢两百七谣 · 远天纸鸢与鲸骨书馆海风同歌，警标中腰星舟翼牌与拾光鬓边轻舟珍珠夹共振，替渡海旅人标清航向。',
  'chapter-4': '纸鸢两百七谣 · 纸鸢三节星绶应和海岸钟摆轻摇，警标立柱齿轮翼牌与拾光右鬓时轮珍珠夹齐鸣，风急崖深亦有暖光指路。',
  'chapter-5': '纸鸢两百七谣 · 破晓晨风托起流金双飞燕尾纸鸢，警标柱腰绯心翼牌与拾光鬓侧心印珍珠夹生辉，引明日来信轻跃抵岸。',
  halloween: '纸鸢两百七谣 · 南瓜星夜里双飞纸鸢牵起蜜橘星尾，警标柱腰橘珠翼牌与拾光右鬓橘灯珍珠夹微亮，夜风顽皮却步步安心。',
  thanksgiving: '纸鸢两百七谣 · 秋高晴空里大小纸鸢遥望暖庐炊烟，警标立柱木檐翼牌与拾光鬓畔暖金珍珠夹相依，把平安叮嘱系在路旁。',
  christmas: '纸鸢两百七谣 · 初雪晴风中燕尾纸鸢闪耀伯利恒星芒，警标柱腰金星翼牌与拾光右鬓瑞星珍珠夹清亮，照彻雪崖每一寸起跳。',
  newyear: '纸鸢两百七谣 · 跨年晨风送双飞纸鸢迎向新岁曙云，警标立柱光轮翼牌与拾光鬓边时轮珍珠夹齐辉，新程起跑笃定从容。',
  spring: '纸鸢两百七谣 · 春风放飞瑞彩双燕纸鸢直上晴霄，警标柱腰福印翼牌与拾光右鬓春胜珍珠夹焕彩，轻快越过一路沟坎。',
  lantern: '纸鸢两百七谣 · 上元夜风里纸鸢与天灯并肩遨游，警标立柱红灯翼牌与拾光鬓侧团圆灯珍珠夹流光，灯火指路坦途相迎。',
  valentine: '纸鸢两百七谣 · 一大一小双飞纸鸢在星海比翼同行，警标柱腰绯心翼牌与拾光右鬓同心珍珠夹轻颤，每次奔赴皆有温柔守护。',
  dragonboat: '纸鸢两百七谣 · 仲夏熏风鼓满双飞纸鸢流金燕翼，警标立柱龙舟翼牌与拾光鬓边飞楫珍珠夹昂扬，乘风一跃海阔天空。',
  qixi: '纸鸢两百七谣 · 银汉清风牵引双鸢飞越七拱星桥，警标柱腰鹊拱翼牌与拾光右鬓云桥珍珠夹相扣，云崖两岸咫尺相通。',
  midautumn: '纸鸢两百七谣 · 冰轮皓彩洒满远天雪白燕尾双鸢，警标立柱玉魄翼牌与拾光鬓畔皓月珍珠夹澄明，清风明月一路护航。',
});

/** 按章节序号、场景键或节庆标识获取对应的远天星翎双飞纸鸢、警标柱腰翼牌与拾光右鬓发夹歌谣。 */
export function getSwallowKiteBarretteBallad(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return SWALLOW_KITE_BARRETTE_BALLADS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return SWALLOW_KITE_BARRETTE_BALLADS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return SWALLOW_KITE_BARRETTE_BALLADS['chapter-' + normalized.slice(-1)] || '';
  return SWALLOW_KITE_BARRETTE_BALLADS[normalized] || '';
}

export const WATERWHEEL_POSTCAP_CHANTS = Object.freeze({
  'chapter-0': '水车两百八吟 · 远海星澜水车轻掬夜雾推转站台晨潮，机关顶冕钟铃护环与橘猫头顶铜铃船帽徽遥相守望，首班车灯已安稳亮起。',
  'chapter-1': '水车两百八吟 · 温室晴云顺着星澜水轮化作润泽露华，机关星冕晶尖护环映照橘猫耳畔冰晶船帽徽，嫩芽在清风里舒展成信。',
  'chapter-2': '水车两百八吟 · 借月长空下水车云磨纺出银辉细浪，机关顶冕新月护环与橘猫歪戴弯月船帽徽默契辉映，引回每一道迷路月光。',
  'chapter-3': '水车两百八吟 · 云鲸洋流托起远海水车徐徐翻涌星沫，机关星冕航舟护环伴着橘猫头顶星舟船帽徽破浪前行，深海来信句句安然。',
  'chapter-4': '水车两百八吟 · 钟塔天际水轮与发条节拍同频轻转，机关顶冕星齿护环呼应橘猫额上金轮船帽徽，把停驻的旧时光温柔拨回黎明。',
  'chapter-5': '水车两百八吟 · 破晓邮局外星澜水磨洒满金色晨曦，机关星冕心印护环与橘猫头顶绯心船帽徽同放暖芒，寄给明天的信如约抵达。',
  halloween: '水车两百八吟 · 南瓜星夜里远海水轮卷起琥珀糖霜云沫，机关顶冕暖橘护环映着橘猫耳间南瓜船帽徽，调皮夜风也化作护航灯火。',
  thanksgiving: '水车两百八吟 · 丰收秋海旁水车云磨坊亮起金黄阁窗，机关星冕暖檐护环与橘猫头顶谷仓船帽徽相映成趣，感恩絮语随星浪流淌。',
  christmas: '水车两百八吟 · 初雪星夜下远海水车掬起澄澈银星浪花，机关顶冕伯利恒护环伴着橘猫额前金星船帽徽闪耀，风雪归途步步温暖。',
  newyear: '水车两百八吟 · 跨年钟声里星澜水轮推开第一道新岁潮音，机关星冕日晷护环与橘猫头顶星环船帽徽齐鸣，崭新愿望顺流扬帆。',
  spring: '水车两百八吟 · 迎春晓风拂动水磨坊檐下瑞雪流光，机关顶冕朱红福印护环映红橘猫耳侧春胜船帽徽，万家灯火共庆岁首新篇。',
  lantern: '水车两百八吟 · 元宵灯海倒映着远海星澜水车团圆金轮，机关星冕绯灯护环与橘猫头顶花灯船帽徽流光溢彩，良宵灯谜处处圆满。',
  valentine: '水车两百八吟 · 星河微风轻摇水车云磨坊窗前柔暖晴辉，机关顶冕玫瑰心环与橘猫歪戴绯心船帽徽温柔相扣，真挚心意越海相逢。',
  dragonboat: '水车两百八吟 · 仲夏晴澜推着远海水轮激起金碧浪花，机关星冕龙舟护环呼应橘猫头顶轻舟船帽徽，顺风竞渡把安康送到彼岸。',
  qixi: '水车两百八吟 · 银汉清波绕过水车云磨坊化作鹊桥星津，机关顶冕云拱护环与橘猫耳畔星桥船帽徽遥指佳期，重逢絮语清澈如初。',
  midautumn: '水车两百八吟 · 皓月清辉洒满远海星澜水车雪白水桨，机关星冕玉兔新月护环映亮橘猫头顶冰轮船帽徽，千里婵娟共守归途。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海星澜水车云磨坊、机关星冕护环与橘猫船帽徽吟咏。 */
export function getWaterwheelPostcapChant(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return WATERWHEEL_POSTCAP_CHANTS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return WATERWHEEL_POSTCAP_CHANTS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return WATERWHEEL_POSTCAP_CHANTS['chapter-' + normalized.slice(-1)] || '';
  return WATERWHEEL_POSTCAP_CHANTS[normalized] || '';
}

export const LIGHTSHIP_CUFF_BALLADS = Object.freeze({
  'chapter-0': '灯船两百九谣 · 远海星鸣灯船在站台夜潮外轻晃领航，存档碑腰钟铃罗盘箍与阿拾右袖口铜铃翼扣遥相呼应，第一班列车向晨光启程。',
  'chapter-1': '灯船两百九谣 · 温室晴雾外灯船航灯漾开湛蓝波纹，存档碑柱晶尖罗盘箍映亮阿拾右袖冰晶翼扣，每株幼苗都听见了潮汐来信。',
  'chapter-2': '灯船两百九谣 · 借月海湾旁星鸣灯船托起一盏浮水银月，存档碑腰新月罗盘箍与阿拾袖口弯月翼扣同频闪耀，把散落月影温柔收拢。',
  'chapter-3': '灯船两百九谣 · 云鲸航道中灯船顶星引开层层云浪，存档碑柱星舟罗盘箍伴着阿拾右袖轻舟翼扣顺流扬帆，深海回音清亮如歌。',
  'chapter-4': '灯船两百九谣 · 钟塔天际外灯船涟漪合着发条轻响律动，存档碑腰星齿罗盘箍与阿拾袖畔金轮翼扣精准咬合，守护每一刻归途坐标。',
  'chapter-5': '灯船两百九谣 · 破晓邮局前远海灯船化作流金晨星浮坞，存档碑柱心印罗盘箍映暖阿拾右袖绯心翼扣，寄往明天的信稳稳靠岸。',
  halloween: '灯船两百九谣 · 南瓜星夜里远海灯船亮起琥珀暖灯，存档碑腰暖橘罗盘箍与阿拾右袖南瓜翼扣俏皮辉映，夜航风浪也变得温顺可亲。',
  thanksgiving: '灯船两百九谣 · 丰收秋潮上星鸣灯船载满金穗余晖，存档碑柱暖檐罗盘箍呼应阿拾袖口谷仓翼扣，把团聚问候送到每扇窗前。',
  christmas: '灯船两百九谣 · 瑞雪海平线旁灯船桅顶伯利恒星澄澈长明，存档碑腰金星罗盘箍与阿拾右袖星芒翼扣交相璀璨，风雪夜路处处皆安。',
  newyear: '灯船两百九谣 · 零点潮声里远海灯船敲响新岁第一声航钟，存档碑柱日晷罗盘箍伴着阿拾袖畔星环翼扣流转，崭新航程迎风铺展。',
  spring: '灯船两百九谣 · 迎春海风吹暖灯船雪白船舷与绯红水线，存档碑腰朱红福印罗盘箍映红阿拾右袖春胜翼扣，万里潮音共贺新岁。',
  lantern: '灯船两百九谣 · 元宵灯影里星鸣灯船与满天彩灯交映成海，存档碑柱花灯罗盘箍与阿拾袖口绯灯翼扣团圆相依，良宵归航步步生辉。',
  valentine: '灯船两百九谣 · 星河晴澜托着远海灯船漾出温柔玫瑰金波，存档碑腰心印罗盘箍扣合阿拾右袖绯心翼扣，挚诚心意随海风直抵彼岸。',
  dragonboat: '灯船两百九谣 · 仲夏碧波间灯船风翼引来顺水清风，存档碑柱龙舟罗盘箍与阿拾袖畔轻舟翼扣并肩竞渡，安康祝愿乘浪远航。',
  qixi: '灯船两百九谣 · 银汉津渡外星鸣灯船为鹊桥点亮引航桅星，存档碑腰云拱罗盘箍遥接阿拾右袖星桥翼扣，重逢信约跨越星海。',
  midautumn: '灯船两百九谣 · 冰轮清辉洒遍远海灯船雪白风翼与金环瞭望台，存档碑柱玉魄罗盘箍映澈阿拾袖口新月翼扣，潮平月满一路相随。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海星鸣灯船航标浮坞、存档碑罗盘腰箍与阿拾右袖口翼扣歌谣。 */
export function getLightshipCuffBallad(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return LIGHTSHIP_CUFF_BALLADS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return LIGHTSHIP_CUFF_BALLADS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return LIGHTSHIP_CUFF_BALLADS['chapter-' + normalized.slice(-1)] || '';
  return LIGHTSHIP_CUFF_BALLADS[normalized] || '';
}

export const ORRERY_ROTUNDA_ANTHEMS = Object.freeze({
  'chapter-0': '璇玑两百十颂 · 远海星璇浑天圆阙在站台晨雾外双环逆转，星纱帷幕顶梁钟铃束扣与拾光右肩铜铃璇玑扣遥相共鸣，首班星轨已指向破晓。',
  'chapter-1': '璇玑两百十颂 · 温室晴空下浑天璇玑圆阙托起双颗晨星，星纱帷幕梁端晶尖束扣映亮拾光右肩冰晶璇玑扣，生机在星轨流转间悄然绽放。',
  'chapter-2': '璇玑两百十颂 · 借月长天里圆阙双环与弦月同轴回旋，星纱帷幕顶梁新月束扣呼应拾光右肩弯月璇玑扣，每一束折光都准确落入剧场。',
  'chapter-3': '璇玑两百十颂 · 云鲸海平线上浑天圆阙引动潮汐星度，星纱帷幕梁端航舟束扣伴着拾光右肩轻舟璇玑扣乘风领航，深海航线一目了然。',
  'chapter-4': '璇玑两百十颂 · 钟塔天际外双层璇玑环与百年齿轮同频校准，星纱帷幕顶梁星齿束扣扣合拾光右肩金轮璇玑扣，旧夜时差在此刻温柔归零。',
  'chapter-5': '璇玑两百十颂 · 破晓邮局远方浑天圆阙化作金色日冕圣殿，星纱帷幕梁端心印束扣与拾光右肩绯心璇玑扣同放华彩，两百十程星信圆满送达。',
  halloween: '璇玑两百十颂 · 南瓜星夜里远海圆阙双环旋起琥珀流星，星纱帷幕顶梁暖橘束扣映着拾光右肩南瓜璇玑扣，奇幻夜戏正缓缓拉开帷幕。',
  thanksgiving: '璇玑两百十颂 · 丰收秋海旁浑天璇玑圆阙洒下暖金岁华，星纱帷幕梁端暖檐束扣与拾光右肩谷仓璇玑扣温暖相依，团圆谢意随星轨长存。',
  christmas: '璇玑两百十颂 · 初雪夜空外圆阙星核与伯利恒晨星交相辉映，星纱帷幕顶梁金星束扣伴着拾光右肩星芒璇玑扣闪耀，风雪归途灯火通明。',
  newyear: '璇玑两百十颂 · 跨年钟鸣中浑天双环拨开新岁第一道赤纬，星纱帷幕梁端日晷束扣呼应拾光右肩星环璇玑扣，万象更新自此启程。',
  spring: '璇玑两百十颂 · 迎春晓风拂过圆阙雪白四柱与流金环廊，星纱帷幕顶梁朱红福印束扣映红拾光右肩春胜璇玑扣，四海春潮共迎新朝。',
  lantern: '璇玑两百十颂 · 元宵灯海映彻远海浑天圆阙双伴游星子，星纱帷幕梁端花灯束扣与拾光右肩绯灯璇玑扣流光满溢，良宵帷幕处处团圆。',
  valentine: '璇玑两百十颂 · 星河柔波里圆阙双环织出同心星轨，星纱帷幕顶梁玫瑰心扣与拾光右肩绯心璇玑扣相知相惜，真挚回音跨越光年。',
  dragonboat: '璇玑两百十颂 · 仲夏晴海之上浑天圆阙校准顺风星象，星纱帷幕梁端龙舟束扣伴着拾光右肩轻舟璇玑扣破浪争先，安康祈愿直抵云霄。',
  qixi: '璇玑两百十颂 · 银汉天穹下圆阙双环搭起交汇星桥，星纱帷幕顶梁云拱束扣遥接拾光右肩鹊拱璇玑扣，重逢灯影澄澈长明。',
  midautumn: '璇玑两百十颂 · 皓月当空照亮远海浑天圆阙玉白柱廊，星纱帷幕梁端玉魄束扣映澈拾光右肩冰轮璇玑扣，天涯共此圆满星辰。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海星璇浑天璇玑圆阙、星纱帷幕顶梁束扣与拾光右肩璇玑肩扣颂歌。 */
export function getOrreryRotundaAnthem(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return ORRERY_ROTUNDA_ANTHEMS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return ORRERY_ROTUNDA_ANTHEMS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return ORRERY_ROTUNDA_ANTHEMS['chapter-' + normalized.slice(-1)] || '';
  return ORRERY_ROTUNDA_ANTHEMS[normalized] || '';
}

export const SWAN_GLIDER_CUFF_SONGS = Object.freeze({
  'chapter-0': '星鹅两百十一歌 · 远穹发条星鹅乘着站台晨风优雅滑翔，心魂牵丝中继钟铃坠与橘猫左前腕铜铃护腕齐声轻响，首班信路已准备就绪。',
  'chapter-1': '星鹅两百十一歌 · 温室天穹上星鹅双翼掠过晴蓝云雾，心魂牵丝晶尖中继坠映亮橘猫左腕冰晶护腕，露珠与新芽把春信轻轻托起。',
  'chapter-2': '星鹅两百十一歌 · 借月夜空里发条星鹅携着一弯弦月翱翔，心魂牵丝新月中继坠呼应橘猫左前腕弯月护腕，折镜清辉顺着丝线流淌。',
  'chapter-3': '星鹅两百十一歌 · 云鲸天海上方星鹅滑翔翼与鲸歌同频起伏，心魂牵丝星舟中继坠伴着橘猫左腕轻舟护腕乘风远渡，深海回音清澈悠长。',
  'chapter-4': '星鹅两百十一歌 · 钟塔云霄外星鹅背脊黄金发条滴答轻转，心魂牵丝星齿中继坠扣合橘猫左前腕金轮护腕，把散落的时光节拍温柔串起。',
  'chapter-5': '星鹅两百十一歌 · 破晓邮局天际星鹅双翼染满璀璨金霞，心魂牵丝心印中继坠与橘猫左腕绯心护腕温暖辉映，寄向明天的信迎光落地。',
  halloween: '星鹅两百十一歌 · 南瓜星夜里发条星鹅拖着琥珀星流掠过天际，心魂牵丝暖橘中继坠映着橘猫左前腕南瓜护腕，奇幻夜色处处温柔。',
  thanksgiving: '星鹅两百十一歌 · 丰收晴空上星鹅滑翔翼捎来秋夜麦香，心魂牵丝暖檐中继坠与橘猫左腕谷仓护腕默契相伴，把感恩问候送进家门。',
  christmas: '星鹅两百十一歌 · 瑞雪夜穹下发条星鹅顶星与伯利恒晨星同辉，心魂牵丝金星中继坠伴着橘猫左前腕星芒护腕闪耀，风雪信途一路明亮。',
  newyear: '星鹅两百十一歌 · 零点夜空外星鹅双翼划出新岁第一道晨弧，心魂牵丝日晷中继坠与橘猫左腕星环护腕齐鸣，崭新愿望随风远航。',
  spring: '星鹅两百十一歌 · 迎春晓风托起发条星鹅雪白流线机身，心魂牵丝朱红福印中继坠映红橘猫左前腕春胜护腕，万象新声共贺春朝。',
  lantern: '星鹅两百十一歌 · 元宵灯海上方星鹅金翼与千盏花灯交相辉映，心魂牵丝花灯中继坠与橘猫左腕绯灯护腕流光满溢，良宵灯影步步团圆。',
  valentine: '星鹅两百十一歌 · 星河晴风里发条星鹅捎着玫瑰星笺轻盈盘旋，心魂牵丝玫瑰心坠与橘猫左前腕绯心护腕相扣，真挚情意一线相通。',
  dragonboat: '星鹅两百十一歌 · 仲夏碧空下星鹅滑翔翼乘着顺风高飞领航，心魂牵丝龙舟中继坠呼应橘猫左腕轻舟护腕，安康祝愿跨海抵达。',
  qixi: '星鹅两百十一歌 · 银汉长空外发条星鹅沿着鹊桥星轨翩然巡游，心魂牵丝云拱中继坠遥接橘猫左前腕星桥护腕，重逢絮语字字澄明。',
  midautumn: '星鹅两百十一歌 · 冰轮清辉洒满远穹星鹅雪白双翼与金星额冠，心魂牵丝玉魄中继坠映澈橘猫左腕新月护腕，千里月华共护归心。',
});

/** 按章节序号、场景键或节庆标识获取对应的远穹发条星鹅滑翔翼、心魂牵丝中继星铃与橘猫左腕护腕歌谣。 */
export function getSwanGliderCuffSong(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return SWAN_GLIDER_CUFF_SONGS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return SWAN_GLIDER_CUFF_SONGS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return SWAN_GLIDER_CUFF_SONGS['chapter-' + normalized.slice(-1)] || '';
  return SWAN_GLIDER_CUFF_SONGS[normalized] || '';
}

export const MUSICBOX_GAZEBO_CANTICLES = Object.freeze({
  'chapter-0': '晶亭两百十二咏 · 远海星音八音晶亭在站台云澜外轻旋圆舞，路标柱腰钟铃里程箍与阿拾右摆铜铃角章齐鸣，每一程路牌都记下了归期。',
  'chapter-1': '晶亭两百十二咏 · 温室晴风拂过八音琉璃穹顶漾开清越琴音，路标柱腰晶尖里程箍映亮阿拾右摆冰晶角章，花叶随八音节拍舒展摇曳。',
  'chapter-2': '晶亭两百十二咏 · 借月夜海旁八音晶亭舞伶旋起一缕银辉，路标柱腰新月里程箍呼应阿拾右摆弯月角章，折镜星光顺着路牌引向终幕。',
  'chapter-3': '晶亭两百十二咏 · 云鲸航道外琉璃晶亭与深海潮声合奏摇篮曲，路标柱腰星舟里程箍伴着阿拾右摆轻舟角章乘浪向前，远洋灯火温暖不熄。',
  'chapter-4': '晶亭两百十二咏 · 钟塔天际下八音亭顶黄金发条徐徐旋动，路标柱腰星齿里程箍扣合阿拾右摆金轮角章，把分秒心意谱成清澈乐章。',
  'chapter-5': '晶亭两百十二咏 · 破晓邮局远方八音晶亭洒满金色晨光，路标柱腰心印里程箍与阿拾右摆绯心角章交相生辉，明天来信在晨曲中送达。',
  halloween: '晶亭两百十二咏 · 南瓜星夜里远海八音晶亭旋出俏皮琥珀舞曲，路标柱腰暖橘里程箍映着阿拾右摆南瓜角章，夜路每一步都踏着欢快鼓点。',
  thanksgiving: '晶亭两百十二咏 · 丰收秋海旁琉璃晶亭飘来温暖圆舞清音，路标柱腰暖檐里程箍呼应阿拾右摆谷仓角章，团聚灯火照亮归家小径。',
  christmas: '晶亭两百十二咏 · 初雪海平线上八音晶亭顶星清亮长明，路标柱腰金星里程箍伴着阿拾右摆星芒角章闪耀，雪夜八音盒替旅人温热行囊。',
  newyear: '晶亭两百十二咏 · 零点潮音中八音晶亭奏响新岁第一支序曲，路标柱腰日晷里程箍与阿拾右摆星环角章齐辉，崭新里程迎着晨风开启。',
  spring: '晶亭两百十二咏 · 迎春海风吹动晶亭四柱与流金护栏，路标柱腰朱红福印里程箍映红阿拾右摆春胜角章，新岁弦歌传遍千家万户。',
  lantern: '晶亭两百十二咏 · 元宵灯海映亮远海八音晶亭金色穹冠，路标柱腰花灯里程箍与阿拾右摆绯灯角章团圆辉映，花市灯如昼、曲曲皆圆满。',
  valentine: '晶亭两百十二咏 · 星河微风里八音晶亭舞伶舒展双翼轻舞，路标柱腰玫瑰心箍与阿拾右摆绯心角章温柔相依，心底旋律跨越云海共鸣。',
  dragonboat: '晶亭两百十二咏 · 仲夏晴澜外琉璃晶亭伴着水声轻快回旋，路标柱腰龙舟里程箍呼应阿拾右摆轻舟角章，顺风顺水送去安康回音。',
  qixi: '晶亭两百十二咏 · 银汉星津旁八音晶亭化作鹊桥畔的音乐灯亭，路标柱腰云拱里程箍遥接阿拾右摆星桥角章，重逢琴音清澈如初见。',
  midautumn: '晶亭两百十二咏 · 皓月清辉洒遍远海八音晶亭雪白亭柱与舞翼，路标柱腰玉魄里程箍映澈阿拾右摆冰轮角章，月满星河一路弦歌相伴。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海星音八音晶亭、路标柱腰里程箍与阿拾右摆角章吟咏。 */
export function getMusicboxGazeboCanticle(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return MUSICBOX_GAZEBO_CANTICLES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return MUSICBOX_GAZEBO_CANTICLES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return MUSICBOX_GAZEBO_CANTICLES['chapter-' + normalized.slice(-1)] || '';
  return MUSICBOX_GAZEBO_CANTICLES[normalized] || '';
}

export const TIDE_ARCHWAY_HEMSONG_BALLADS = Object.freeze({
  'chapter-0': '牌楼两百十三歌 · 远海星门潮音牌楼在站台海平线外轻叩晨钟，破晓星门柱腰钟铃箍与拾光左摆铜铃角章遥相共鸣，首班夜航坦途大开。',
  'chapter-1': '牌楼两百十三歌 · 温室晴潮推着远海钟牌楼敲出润泽回音，星门双柱晶尖腰箍映亮拾光左摆冰晶角章，百花向着敞开的晨门舒展。',
  'chapter-2': '牌楼两百十三歌 · 借月海湾外潮音双柱托起一轮弦月牌额，星门柱腰新月飞翼箍呼应拾光左摆弯月角章，引着月光稳稳跨入终幕。',
  'chapter-3': '牌楼两百十三歌 · 云鲸航道尽头星门钟牌楼随洋流悠然鸣响，星门双柱星舟腰箍伴着拾光左摆轻舟角章迎风领航，深海远客安心归港。',
  'chapter-4': '牌楼两百十三歌 · 钟塔天际旁远海潮音大钟与百年摆锤同频应和，星门柱腰星齿飞翼箍扣合拾光左摆金轮角章，准点叩开黎明大门。',
  'chapter-5': '牌楼两百十三歌 · 破晓邮局海岬外星门牌楼化作流金凯旋门阙，星门双柱心印腰箍与拾光左摆绯心角章交相辉映，九百程星信温暖抵达。',
  halloween: '牌楼两百十三歌 · 南瓜星夜里远海潮音牌楼摇响琥珀迎宾钟，星门柱腰暖橘飞翼箍映着拾光左摆南瓜角章，奇幻夜宴向旅人敞开怀抱。',
  thanksgiving: '牌楼两百十三歌 · 丰收秋潮畔星门钟牌楼回荡着温暖谢忱钟声，星门双柱暖檐腰箍呼应拾光左摆谷仓角章，万家团圆喜迎归人。',
  christmas: '牌楼两百十三歌 · 瑞雪海门外牌楼顶星与伯利恒晨星同放清辉，星门柱腰金星飞翼箍伴着拾光左摆星芒角章闪耀，平安钟声传遍雪夜。',
  newyear: '牌楼两百十三歌 · 零点海天之上潮音大钟敲响新岁第一声潮鸣，星门双柱日晷腰箍与拾光左摆星环角章齐辉，崭新岁华迎门而入。',
  spring: '牌楼两百十三歌 · 迎春海风拂过双柱牌楼雪白高柱与翘檐飞翼，星门柱腰朱红福印箍映红拾光左摆春胜角章，四海春雷共庆开门红。',
  lantern: '牌楼两百十三歌 · 元宵灯海倒映着远海星门牌楼流金大钟，星门双柱花灯腰箍与拾光左摆绯灯角章流光溢彩，良宵归门处处团圆。',
  valentine: '牌楼两百十三歌 · 星河晴澜中潮音牌楼轻轻摇响同心钟韵，星门柱腰玫瑰心箍与拾光左摆绯心角章温柔相扣，真挚爱意迎光相逢。',
  dragonboat: '牌楼两百十三歌 · 仲夏晴海尽头双柱钟牌楼为龙舟标定夺标星门，星门双柱轻舟腰箍呼应拾光左摆航舟角章，顺风凯旋安康常伴。',
  qixi: '牌楼两百十三歌 · 银汉津渡口星门牌楼化作鹊桥两岸的迎仙门坊，星门柱腰云拱飞翼箍遥接拾光左摆星桥角章，重逢钟声清越悠长。',
  midautumn: '牌楼两百十三歌 · 皓月清辉洒满远海潮音双柱与雪白翘檐飞翼，星门双柱玉魄腰箍映澈拾光左摆冰轮角章，月圆门开共迎归航。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海星门潮音牌楼、星门柱腰潮铃箍与拾光左摆角章歌谣。 */
export function getTideArchwayHemsongBallad(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return TIDE_ARCHWAY_HEMSONG_BALLADS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return TIDE_ARCHWAY_HEMSONG_BALLADS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return TIDE_ARCHWAY_HEMSONG_BALLADS['chapter-' + normalized.slice(-1)] || '';
  return TIDE_ARCHWAY_HEMSONG_BALLADS[normalized] || '';
}

export const POSTHOUSE_PAGODA_SWIVEL_ODES = Object.freeze({
  'chapter-0': '望云两百十四颂 · 远海星驿三重望云阁在站台晨云中巍然伫立，诗灯悬链中枢钟铃转扣与橘猫后颈铜铃领巾扣齐鸣，首班信灯悬稳不摇。',
  'chapter-1': '望云两百十四颂 · 温室晴空外望云阁三重蓝檐接住朝露，诗灯悬链晶尖转扣映亮橘猫后颈冰晶领巾扣，嫩叶与灯火一同迎风舒展。',
  'chapter-2': '望云两百十四颂 · 借月海天之上星驿望云阁挑起一弯银辉，诗灯悬链新月转扣呼应橘猫后颈弯月领巾扣，每盏谜灯都稳稳映出月影。',
  'chapter-3': '望云两百十四颂 · 云鲸洋流远方三重飞檐望云阁点亮高窗，诗灯悬链星舟转扣伴着橘猫后颈轻舟领巾扣破浪前行，深海灯信一路安稳。',
  'chapter-4': '望云两百十四颂 · 钟塔天际旁望云阁金刹与发条节拍遥相校准，诗灯悬链星齿转扣扣合橘猫后颈金轮领巾扣，替夜航人守住分秒晨光。',
  'chapter-5': '望云两百十四颂 · 破晓邮局海平线上星驿望云阁洒满璀璨金霞，诗灯悬链心印转扣与橘猫后颈绯心领巾扣同放暖芒，明日回音如约而至。',
  halloween: '望云两百十四颂 · 南瓜星夜里远海望云阁亮起琥珀暖窗，诗灯悬链暖橘转扣映着橘猫后颈南瓜领巾扣，夜风吹拂下谜灯越发清亮。',
  thanksgiving: '望云两百十四颂 · 丰收秋海旁三重飞檐阁楼飘出暖金炉火光，诗灯悬链暖檐转扣呼应橘猫后颈谷仓领巾扣，把团圆谢意稳稳系在心间。',
  christmas: '望云两百十四颂 · 瑞雪夜海之上望云阁刹顶金星与晨星交辉，诗灯悬链金星转扣伴着橘猫后颈星芒领巾扣闪耀，风雪夜灯温暖每一程。',
  newyear: '望云两百十四颂 · 零点潮声外星驿望云阁迎来新岁第一缕晨曦，诗灯悬链日晷转扣与橘猫后颈星环领巾扣齐辉，万象新篇稳步开启。',
  spring: '望云两百十四颂 · 迎春晓风拂过望云阁雪白重楼与飞檐双翼，诗灯悬链朱红福印转扣映红橘猫后颈春胜领巾扣，新春灯彩喜气盈门。',
  lantern: '望云两百十四颂 · 元宵灯海映彻远海三重飞檐望云阁圆窗，诗灯悬链花灯转扣与橘猫后颈绯灯领巾扣流光相映，良宵灯谜盏盏圆满。',
  valentine: '望云两百十四颂 · 星河微风里望云阁飞檐托起温柔玫瑰晴辉，诗灯悬链玫瑰心扣与橘猫后颈绯心领巾扣默契相依，挚诚回信字字生暖。',
  dragonboat: '望云两百十四颂 · 仲夏晴澜外星驿望云阁远眺百舸争流，诗灯悬链龙舟转扣呼应橘猫后颈轻舟领巾扣，顺风顺水护送安康心愿。',
  qixi: '望云两百十四颂 · 银汉星津畔三重望云阁与鹊桥灯影遥相守望，诗灯悬链云拱转扣遥接橘猫后颈星桥领巾扣，重逢心语清澈长明。',
  midautumn: '望云两百十四颂 · 皓月清辉洒满远海望云阁三重飞檐与金刹顶星，诗灯悬链玉魄转扣映澈橘猫后颈冰轮领巾扣，千里月明共护归途。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海星驿三重飞檐望云阁、诗灯悬链转扣与橘猫后颈领巾扣颂歌。 */
export function getPosthousePagodaSwivelOde(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return POSTHOUSE_PAGODA_SWIVEL_ODES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return POSTHOUSE_PAGODA_SWIVEL_ODES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return POSTHOUSE_PAGODA_SWIVEL_ODES['chapter-' + normalized.slice(-1)] || '';
  return POSTHOUSE_PAGODA_SWIVEL_ODES[normalized] || '';
}

export const SAILING_GALLEON_BRIM_ANTHEMS = Object.freeze({
  'chapter-0': '星帆两百十五颂 · 站台远穹双桅星帆飞天邮船乘着夜风舒展弯月双帆，云蕈茎胁铜钟孢灯距与阿拾左帽檐星铃羽针同频轻鸣，指引首班夜车稳赴破晓。',
  'chapter-1': '星帆两百十五颂 · 晴穹温室天际飞天邮船扬起流金星帆与雪白双翼云桨，云蕈茎胁冰晶孢灯距映亮阿拾左帽檐晶蕊羽针，托举晨露花信轻盈拔节。',
  'chapter-2': '星帆两百十五颂 · 借月剧场远穹双桅星帆邮船鼓满清辉月影，云蕈茎胁新月孢灯距遥和阿拾左帽檐弯月羽针，把每句台词稳稳送上云端高台。',
  'chapter-3': '星帆两百十五颂 · 鲸落书库天外星帆飞天邮船划动双翼云桨巡游银河，云蕈茎胁书舟孢灯距与阿拾左帽檐航船羽针同辉，护送深海诗篇驶向晴空。',
  'chapter-4': '星帆两百十五颂 · 潮汐海岸高天双桅星帆邮船迎着海雾扬起流金桅幡，云蕈茎胁齿轮孢灯距呼应阿拾左帽檐擒纵羽针，让潮音与步履精准合拍。',
  'chapter-5': '星帆两百十五颂 · 黎明邮局穹顶双桅星帆飞天邮船在破晓金辉中满帆归航，云蕈茎胁绯心孢灯距与阿拾左帽檐真心羽针共耀，将给明天的信件送抵晨光。',
  halloween: '星帆两百十五颂 · 南瓜灯夜远穹双桅星帆邮船载着琥珀糖星轻掠云海，云蕈茎胁暖杏孢灯距与阿拾左帽檐糖灯羽针相映，点亮欢笑游园高跳航路。',
  thanksgiving: '星帆两百十五颂 · 丰收秋夜天际飞天邮船鼓起麦金星帆护送家书，云蕈茎胁金檐孢灯距映暖阿拾左帽檐家屋羽针，让每份谢意跨越山海团聚。',
  christmas: '星帆两百十五颂 · 初雪良宵远穹双桅星帆邮船悬着金星桅幡巡礼霜天，云蕈茎胁晨星孢灯距与阿拾左帽檐颂星羽针齐亮，把冬夜祝福轻盈托入星河。',
  newyear: '星帆两百十五颂 · 零点新岁高天飞天邮船扬起双面星帆迎接第一缕晴光，云蕈茎胁星环孢灯距与阿拾左帽檐璇玑羽针共鸣，护航崭新愿望腾跃启程。',
  spring: '星帆两百十五颂 · 迎春晓风里双桅星帆邮船披着流金长幡掠过瑞彩云端，云蕈茎胁朱红福印孢灯距映红阿拾左帽檐春胜羽针，新春步履节节高升。',
  lantern: '星帆两百十五颂 · 元宵灯海之上双桅星帆飞天邮船倒映万家团圆晴辉，云蕈茎胁花灯孢灯距与阿拾左帽檐绯珠羽针流光相和，良宵灯影步步生辉。',
  valentine: '星帆两百十五颂 · 玫瑰星风托起远穹双桅星帆邮船与轻盈云桨，云蕈茎胁玫瑰心距与阿拾左帽檐绯心羽针温柔呼应，让未尽心语乘风直抵掌心。',
  dragonboat: '星帆两百十五颂 · 仲夏晴空双桅星帆飞天邮船与江心百舸遥相竞渡，云蕈茎胁轻舟孢灯距呼应阿拾左帽檐龙舟羽针，顺风借力一跃越过云津。',
  qixi: '星帆两百十五颂 · 银汉星津高处双桅星帆邮船横渡鹊桥晴澜，云蕈茎胁云拱孢灯距遥接阿拾左帽檐星桥羽针，把相逢心愿稳稳引向彼岸。',
  midautumn: '星帆两百十五颂 · 皓月天心双桅星帆飞天邮船扬满桂金清辉与雪白羽桨，云蕈茎胁玉魄孢灯距映澈阿拾左帽檐冰轮羽针，千里婵娟共护团圆归程。',
});

/** 按章节序号、场景键或节庆标识获取对应的远穹双桅星帆飞天邮船、云蕈茎胁双翼孢灯距与阿拾左帽檐星盘羽针颂歌。 */
export function getSailingGalleonBrimAnthem(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return SAILING_GALLEON_BRIM_ANTHEMS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return SAILING_GALLEON_BRIM_ANTHEMS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return SAILING_GALLEON_BRIM_ANTHEMS['chapter-' + normalized.slice(-1)] || '';
  return SAILING_GALLEON_BRIM_ANTHEMS[normalized] || '';
}

export const TRIPLE_AQUEDUCT_HAIRPIN_CANTICLES = Object.freeze({
  'chapter-0': '浮虹两百十六咏 · 站台云海远端三拱浮虹水栈托起潺潺星流，踏板两侧铜钟鸣铃护柱与拾光左鬓星铃羽簪清音相和，替早班列车引开晨雾门津。',
  'chapter-1': '浮虹两百十六咏 · 晴穹温室天际三拱浮虹星渠引来银河甘露，踏板两侧冰晶鸣铃护柱映澈拾光左鬓晶蕊羽簪，唤醒花圃每道通往春光的小门。',
  'chapter-2': '浮虹两百十六咏 · 借月剧场远海三拱浮虹水栈流淌清辉月泉，踏板两侧新月鸣铃护柱遥应拾光左鬓弯月羽簪，随脚步轻踏缓缓拉开追光帷幕。',
  'chapter-3': '浮虹两百十六咏 · 鲸落书库云海三拱浮虹星渠横跨深蓝星潮，踏板两侧书舟鸣铃护柱与拾光左鬓航船羽簪同辉，护送借阅的诗句顺流归航。',
  'chapter-4': '浮虹两百十六咏 · 潮汐海岸天边三拱浮虹水栈与海湾晴澜相接，踏板两侧齿轮鸣铃护柱呼应拾光左鬓擒纵羽簪，让潮汐节拍与每一次驻足同频。',
  'chapter-5': '浮虹两百十六咏 · 黎明邮局远海三拱浮虹星渠在破晓金辉里贯通天堑，踏板两侧绯心鸣铃护柱与拾光左鬓真心羽簪齐耀，迎候每封明日来信穿过星门。',
  halloween: '浮虹两百十六咏 · 南瓜灯夜远海三拱浮虹水栈流转琥珀星波，踏板两侧暖杏鸣铃护柱与拾光左鬓糖灯羽簪相映，轻踏之间点亮游园秘径。',
  thanksgiving: '浮虹两百十六咏 · 丰收秋夜云海三拱浮虹星渠映照麦金灯火，踏板两侧金檐鸣铃护柱温暖呼应拾光左鬓家屋羽簪，为归家旅伴敞开暖席门扉。',
  christmas: '浮虹两百十六咏 · 初雪良宵远海三拱浮虹水栈凝成流金星桥，踏板两侧晨星鸣铃护柱与拾光左鬓颂星羽簪叮当共鸣，把冬夜福音引向温暖壁炉。',
  newyear: '浮虹两百十六咏 · 零点新岁云端三拱浮虹星渠映出第一道晨曦，踏板两侧星环鸣铃护柱与拾光左鬓璇玑羽簪齐鸣，开启万象更新的顺遂通途。',
  spring: '浮虹两百十六咏 · 迎春晓风拂过远海三拱浮虹水栈与雪白翼檐，踏板两侧朱红福印护柱映红拾光左鬓春胜羽簪，步步生喜推开新春吉门。',
  lantern: '浮虹两百十六咏 · 元宵灯影倒映远海三拱浮虹星渠清波，踏板两侧花灯鸣铃护柱与拾光左鬓绯珠羽簪流光互答，良宵灯巷处处豁然开朗。',
  valentine: '浮虹两百十六咏 · 玫瑰微风里远海三拱浮虹水栈化作温柔心桥，踏板两侧玫瑰心柱与拾光左鬓绯心羽簪默契相应，替真挚心意留住敞开的归门。',
  dragonboat: '浮虹两百十六咏 · 仲夏晴澜外三拱浮虹星渠导引顺流清风，踏板两侧轻舟鸣铃护柱呼应拾光左鬓龙舟羽簪，击鼓踏浪一路畅行无阻。',
  qixi: '浮虹两百十六咏 · 银汉星津畔三拱浮虹水栈与鹊桥晴波相连，踏板两侧云拱鸣铃护柱遥接拾光左鬓星桥羽簪，牵引两岸微光温柔重逢。',
  midautumn: '浮虹两百十六咏 · 皓月清辉洒满远海三拱浮虹水栈与流金拱券，踏板两侧玉魄鸣铃护柱映亮拾光左鬓冰轮羽簪，千里月色共守团圆门庭。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海三拱浮虹水栈、踏板门津鸣铃护柱与拾光左鬓星露羽簪咏叹诗行。 */
export function getTripleAqueductHairpinCanticle(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return TRIPLE_AQUEDUCT_HAIRPIN_CANTICLES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return TRIPLE_AQUEDUCT_HAIRPIN_CANTICLES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return TRIPLE_AQUEDUCT_HAIRPIN_CANTICLES['chapter-' + normalized.slice(-1)] || '';
  return TRIPLE_AQUEDUCT_HAIRPIN_CANTICLES[normalized] || '';
}

export const MIRROR_BEACON_ANKLET_SONNETS = Object.freeze({
  'chapter-0': '折镜两百十七辞 · 站台远穹双环折镜悬灯台旋转接引晨星微光，诗灯下沿铜钟垂珠坠与橘猫后踝星铃护扣轻声唱和，陪伴首班列车稳稳驶出夜雾。',
  'chapter-1': '折镜两百十七辞 · 晴穹温室高天双环折镜悬灯台折射清澈露光，诗灯下沿冰晶垂珠坠映亮橘猫后踝晶蕊护扣，让沿途花苗顺着步点舒展新芽。',
  'chapter-2': '折镜两百十七辞 · 借月剧场远穹双环折镜悬灯台把清辉倾入舞台，诗灯下沿新月垂珠坠遥应橘猫后踝弯月护扣，每一步轻跃都踏出追光回响。',
  'chapter-3': '折镜两百十七辞 · 鲸落书库天外双环折镜悬灯台映澈深蓝星河，诗灯下沿书舟垂珠坠与橘猫后踝航船护扣同辉，护送散落诗行安然归册。',
  'chapter-4': '折镜两百十七辞 · 潮汐海岸高空双环折镜悬灯台随海风平稳回旋，诗灯下沿齿轮垂珠坠呼应橘猫后踝擒纵护扣，在潮声节拍里量准前路航向。',
  'chapter-5': '折镜两百十七辞 · 黎明邮局穹顶双环折镜悬灯台在破晓金辉中焕亮双环，诗灯下沿绯心垂珠坠与橘猫后踝真心护扣齐耀，目送明日书信迎着晨曦启程。',
  halloween: '折镜两百十七辞 · 南瓜灯夜远穹双环折镜悬灯台折出琥珀糖辉，诗灯下沿暖杏垂珠坠与橘猫后踝糖灯护扣相映，跳跃足音把夜巷点成欢笑游园。',
  thanksgiving: '折镜两百十七辞 · 丰收秋夜天际双环折镜悬灯台聚拢麦金暖光，诗灯下沿金檐垂珠坠映暖橘猫后踝家屋护扣，护送每句谢意稳抵团圆长桌。',
  christmas: '折镜两百十七辞 · 初雪良宵远穹双环折镜悬灯台旋起流金星芒，诗灯下沿晨星垂珠坠与橘猫后踝颂星护扣叮当齐鸣，在雪夜里踏出清脆福音。',
  newyear: '折镜两百十七辞 · 零点新岁高天双环折镜悬灯台映出第一缕晴晖，诗灯下沿星环垂珠坠与橘猫后踝璇玑护扣共鸣，轻盈迈向崭新岁月的开篇。',
  spring: '折镜两百十七辞 · 迎春晓风里双环折镜悬灯台流转瑞彩金光，诗灯下沿朱红福印垂珠坠映红橘猫后踝春胜护扣，欢快步点敲响新春喜讯。',
  lantern: '折镜两百十七辞 · 元宵灯海之上双环折镜悬灯台与万盏花灯互映，诗灯下沿花灯垂珠坠与橘猫后踝绯珠护扣流光相随，团圆良宵步步生暖。',
  valentine: '折镜两百十七辞 · 玫瑰星风拂过远穹双环折镜悬灯台清亮镜心，诗灯下沿玫瑰心坠与橘猫后踝绯心护扣温柔相依，把郑重心意送到想见的人身旁。',
  dragonboat: '折镜两百十七辞 · 仲夏晴空双环折镜悬灯台俯映碧浪晴澜，诗灯下沿轻舟垂珠坠呼应橘猫后踝龙舟护扣，乘风踏浪护佑一路安康。',
  qixi: '折镜两百十七辞 · 银汉星津高处双环折镜悬灯台牵引两岸星辉，诗灯下沿云拱垂珠坠遥接橘猫后踝星桥护扣，伴随轻巧足音跨过鹊桥相逢。',
  midautumn: '折镜两百十七辞 · 皓月天心双环折镜悬灯台盛满桂金清辉，诗灯下沿玉魄垂珠坠映澈橘猫后踝冰轮护扣，千里月华共伴归途团圆。',
});

/** 按章节序号、场景键或节庆标识获取对应的远穹双环折镜悬灯台、诗灯下沿双翼垂珠坠与橘猫后踝星邮踝铃诗辞。 */
export function getMirrorBeaconAnkletSonnet(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return MIRROR_BEACON_ANKLET_SONNETS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return MIRROR_BEACON_ANKLET_SONNETS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return MIRROR_BEACON_ANKLET_SONNETS['chapter-' + normalized.slice(-1)] || '';
  return MIRROR_BEACON_ANKLET_SONNETS[normalized] || '';
}

export const CONSERVATORY_BELVEDERE_WATCH_BALLADS = Object.freeze({
  'chapter-0': '望海两百十八歌 · 站台云海远畔琉璃温室望海亭透出清澈星光，记忆光冕铜钟托花护耳与阿拾左袋星铃怀表链扣轻声应和，替首班夜车记准破晓时刻。',
  'chapter-1': '望海两百十八歌 · 晴穹温室天边琉璃望海亭与近处花房遥相辉映，记忆光冕冰晶托花护耳映亮阿拾左袋晶蕊怀表链扣，守护每粒晨露种子安心抽芽。',
  'chapter-2': '望海两百十八歌 · 借月剧场远海琉璃望海亭穹顶盛满清辉月影，记忆光冕新月托花护耳遥应阿拾左袋弯月怀表链扣，把未完台词温柔收进星光口袋。',
  'chapter-3': '望海两百十八歌 · 鲸落书库云海琉璃望海亭静守深蓝星潮彼岸，记忆光冕书舟托花护耳与阿拾左袋航船怀表链扣同辉，陪伴迷途残页顺风归档。',
  'chapter-4': '望海两百十八歌 · 潮汐海岸远天琉璃望海亭迎着海雾闪烁金穹，记忆光冕齿轮托花护耳呼应阿拾左袋擒纵怀表链扣，让潮起潮落化作从容步调。',
  'chapter-5': '望海两百十八歌 · 黎明邮局远海琉璃望海亭在破晓晨曦中通体生辉，记忆光冕绯心托花护耳与阿拾左袋真心怀表链扣共耀，见证给明天的信件准时抵达。',
  halloween: '望海两百十八歌 · 南瓜灯夜远海琉璃望海亭穹顶漾起琥珀糖光，节礼光冕暖杏托花护耳与阿拾左袋糖灯怀表链扣相映，守护每份游园惊喜稳稳入袋。',
  thanksgiving: '望海两百十八歌 · 丰收秋夜云海琉璃望海亭盛满麦金暖意，节礼光冕金檐托花护耳温暖呼应阿拾左袋家屋怀表链扣，记录团圆长桌旁每一句感谢。',
  christmas: '望海两百十八歌 · 初雪良宵远海琉璃望海亭化作流金水晶花房，节礼光冕晨星托花护耳与阿拾左袋颂星怀表链扣齐亮，替冬夜礼物留住融融暖温。',
  newyear: '望海两百十八歌 · 零点新岁远海琉璃望海亭率先映出第一道晴辉，节礼光冕星环托花护耳与阿拾左袋璇玑怀表链扣共鸣，把崭新期许郑重收进行囊。',
  spring: '望海两百十八歌 · 迎春晓风拂过远海琉璃望海亭雪白飞檐，节礼光冕朱红福印护耳映红阿拾左袋春胜怀表链扣，吉庆福礼伴随春光一路随行。',
  lantern: '望海两百十八歌 · 元宵灯海倒映远海琉璃望海亭晶莹圆穹，节礼光冕花灯托花护耳与阿拾左袋绯珠怀表链扣流光相接，团圆佳礼盏盏明亮如初。',
  valentine: '望海两百十八歌 · 玫瑰微风里远海琉璃望海亭漾开温柔晴光，节礼光冕玫瑰心耳与阿拾左袋绯心怀表链扣默契相守，把真挚心意贴身妥帖珍藏。',
  dragonboat: '望海两百十八歌 · 仲夏晴澜外琉璃望海亭凭栏远眺百舸乘风，节礼光冕轻舟托花护耳呼应阿拾左袋龙舟怀表链扣，顺水安康伴你稳渡云津。',
  qixi: '望海两百十八歌 · 银汉星津畔琉璃望海亭与鹊桥灯火隔水相望，节礼光冕云拱托花护耳遥接阿拾左袋星桥怀表链扣，重逢时刻分秒不差。',
  midautumn: '望海两百十八歌 · 皓月清辉洒满远海琉璃望海亭流金穹顶，节礼光冕玉魄托花护耳映澈阿拾左袋冰轮怀表链扣，千里婵娟共铭团圆良辰。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海琉璃温室望海亭、记忆节礼光冕托花护耳与阿拾左袋星引怀表链扣歌谣。 */
export function getConservatoryBelvedereWatchBallad(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return CONSERVATORY_BELVEDERE_WATCH_BALLADS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return CONSERVATORY_BELVEDERE_WATCH_BALLADS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return CONSERVATORY_BELVEDERE_WATCH_BALLADS['chapter-' + normalized.slice(-1)] || '';
  return CONSERVATORY_BELVEDERE_WATCH_BALLADS[normalized] || '';
}

export const CARILLON_BARGE_FOB_LYRICS = Object.freeze({
  'chapter-0': '乐舫两百十九吟 · 夜穹高处编钟浮空乐舫轻摇三枚星辉铜钟，圣殿拱肩金铃鸣座与拾光右袋星钟坠链遥相呼应，替首班夜车敲响启程清音。',
  'chapter-1': '乐舫两百十九吟 · 晴穹天际编钟浮空乐舫掠过流云花影，圣殿拱肩冰晶鸣座映亮拾光右袋晶蕊坠链，伴随清脆钟韵唤醒温室晨芽。',
  'chapter-2': '乐舫两百十九吟 · 借月穹顶编钟浮空乐舫奏响澄澈夜曲，圣殿拱肩新月鸣座遥接拾光右袋弯月坠链，为银幕对白添上一缕温柔余音。',
  'chapter-3': '乐舫两百十九吟 · 鲸落星穹编钟浮空乐舫穿过深蓝潮声，圣殿拱肩书舟鸣座与拾光右袋航船坠链共鸣，指引远航信页稳稳泊入港湾。',
  'chapter-4': '乐舫两百十九吟 · 潮汐天外编钟浮空乐舫随海风轻叩清响，圣殿拱肩齿轮鸣座呼应拾光右袋擒纵坠链，让浪涌节拍与脚步声默契合拍。',
  'chapter-5': '乐舫两百十九吟 · 黎明穹霄编钟浮空乐舫在晨曦中鸣响金钟，圣殿拱肩绯心鸣座与拾光右袋真心坠链齐耀，迎接给明天的信件跨越破晓圣门。',
  halloween: '乐舫两百十九吟 · 南瓜星夜编钟浮空乐舫洒下轻快糖铃乐音，圣殿拱肩暖杏鸣座与拾光右袋糖灯坠链相映，陪伴游园旅途一路欢声盈耳。',
  thanksgiving: '乐舫两百十九吟 · 丰收夜空编钟浮空乐舫漾开温暖金钟和弦，圣殿拱肩金檐鸣座遥应拾光右袋家屋坠链，把感恩祝福唱进团圆晚风。',
  christmas: '乐舫两百十九吟 · 初雪星穹编钟浮空乐舫奏出清亮冬夜颂歌，圣殿拱肩晨星鸣座与拾光右袋颂星坠链同辉，替雪夜归人点亮门前暖光。',
  newyear: '乐舫两百十九吟 · 新岁穹空编钟浮空乐舫敲响零点第一声清钟，圣殿拱肩星环鸣座与拾光右袋璇玑坠链和鸣，伴新一年心愿昂首启航。',
  spring: '乐舫两百十九吟 · 迎春晴空编钟浮空乐舫随瑞风播撒吉庆钟声，圣殿拱肩朱红福印鸣座映红拾光右袋春胜坠链，把新春福泽带往千家万户。',
  lantern: '乐舫两百十九吟 · 元宵星海编钟浮空乐舫与万盏花灯同奏良宵清韵，圣殿拱肩花灯鸣座与拾光右袋绯珠坠链流光互答，团圆欢歌彻夜不息。',
  valentine: '乐舫两百十九吟 · 玫瑰夜穹编钟浮空乐舫轻拂柔和星铃琶音，圣殿拱肩玫瑰心鸣座与拾光右袋绯心坠链相守，让真挚心声化作耳畔清歌。',
  dragonboat: '乐舫两百十九吟 · 仲夏高天编钟浮空乐舫乘风击响晴澜节拍，圣殿拱肩轻舟鸣座呼应拾光右袋龙舟坠链，顺风顺水护送远行征帆。',
  qixi: '乐舫两百十九吟 · 银汉高穹编钟浮空乐舫牵起两岸清越钟音，圣殿拱肩云拱鸣座遥接拾光右袋星桥坠链，在星津相会处奏响重逢乐章。',
  midautumn: '乐舫两百十九吟 · 皓月天心编钟浮空乐舫盛满桂金钟韵，圣殿拱肩玉魄鸣座映澈拾光右袋冰轮坠链，清辉乐声共伴千里团圆。',
});

/** 按章节序号、场景键或节庆标识获取对应的远穹编钟浮空乐舫、圣殿拱肩双翼编钟鸣铃座与拾光右袋编钟星坠链诗行。 */
export function getCarillonBargeFobLyric(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return CARILLON_BARGE_FOB_LYRICS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return CARILLON_BARGE_FOB_LYRICS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return CARILLON_BARGE_FOB_LYRICS['chapter-' + normalized.slice(-1)] || '';
  return CARILLON_BARGE_FOB_LYRICS[normalized] || '';
}

export const SUNDIAL_COLONNADE_STUD_ODES = Object.freeze({
  'chapter-0': '日晷两百二十颂 · 站台云海彼岸日晷星柱回廊静铭启程时刻，风流漩涡铜钟引风桩与橘猫右耳星铃日晷耳扣同频闪耀，护送首班夜车准点驶向星河。',
  'chapter-1': '日晷两百二十颂 · 晴穹温室远海日晷星柱回廊映澈流金晷影，风流漩涡冰晶引风桩呼应橘猫右耳晶蕊日晷耳扣，借暖风托起晨露花芽轻盈飞升。',
  'chapter-2': '日晷两百二十颂 · 借月剧场云畔日晷星柱回廊丈量银白月华，风流漩涡新月引风桩遥接橘猫右耳弯月日晷耳扣，陪每一幕对白在晚风里从容回响。',
  'chapter-3': '日晷两百二十颂 · 鲸落书库远天日晷星柱回廊守望深蓝星潮，风流漩涡书舟引风桩与橘猫右耳航船日晷耳扣共鸣，牵引散落信页乘风归入长卷。',
  'chapter-4': '日晷两百二十颂 · 潮汐海岸天际日晷星柱回廊与浪涌同步流转，风流漩涡齿轮引风桩映亮橘猫右耳擒纵日晷耳扣，把海风节拍校准成稳健归途。',
  'chapter-5': '日晷两百二十颂 · 黎明邮局远海日晷星柱回廊在第一道晨光中焕发金辉，风流漩涡绯心引风桩与橘猫右耳真心日晷耳扣齐亮，见证给明天的信件迎风抵达。',
  halloween: '日晷两百二十颂 · 南瓜星夜云海日晷星柱回廊漾起暖杏星芒，风流漩涡糖灯引风桩与橘猫右耳琥珀日晷耳扣相映，借轻快夜风送来满袋游园惊喜。',
  thanksgiving: '日晷两百二十颂 · 丰收秋夜远海日晷星柱回廊沐浴麦金晴光，风流漩涡金檐引风桩温暖呼应橘猫右耳家屋日晷耳扣，把团圆谢意吹遍温暖长街。',
  christmas: '日晷两百二十颂 · 初雪良宵远海日晷星柱回廊化作晶莹星盘，风流漩涡晨星引风桩与橘猫右耳颂星日晷耳扣同辉，乘着冬夜瑞风点亮归家灯火。',
  newyear: '日晷两百二十颂 · 零点新岁远海日晷星柱回廊定格崭新破晓，风流漩涡星环引风桩与橘猫右耳璇玑日晷耳扣和鸣，托起新一年心愿扶摇直上。',
  spring: '日晷两百二十颂 · 迎春晓风拂过远海日晷星柱回廊四柱金环，风流漩涡朱红福印引风桩映红橘猫右耳春胜日晷耳扣，吉庆春风一路相随。',
  lantern: '日晷两百二十颂 · 元宵灯海辉映远海日晷星柱回廊流金晷针，风流漩涡花灯引风桩与橘猫右耳绯珠日晷耳扣流光相接，万家灯影随暖风冉冉升腾。',
  valentine: '日晷两百二十颂 · 玫瑰夜风里远海日晷星柱回廊铭记温柔约期，风流漩涡玫瑰心引风桩与橘猫右耳绯心日晷耳扣默契相伴，让真挚心意随风轻落掌心。',
  dragonboat: '日晷两百二十颂 · 仲夏晴澜外日晷星柱回廊凭海迎风矗立，风流漩涡轻舟引风桩呼应橘猫右耳龙舟日晷耳扣，顺风鼓帆护佑旅途安康。',
  qixi: '日晷两百二十颂 · 银汉星津畔日晷星柱回廊指准良宵佳期，风流漩涡云拱引风桩遥接橘猫右耳星桥日晷耳扣，清风牵引重逢脚步跨过云汉。',
  midautumn: '日晷两百二十颂 · 皓月天心下日晷星柱回廊盛满桂金清辉，风流漩涡玉魄引风桩映澈橘猫右耳冰轮日晷耳扣，千里月风共送团圆佳音。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海日晷星柱回廊、风流漩涡双翼日晷引风桩与橘猫右耳日晷耳扣颂歌。 */
export function getSundialColonnadeStudOde(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return SUNDIAL_COLONNADE_STUD_ODES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return SUNDIAL_COLONNADE_STUD_ODES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return SUNDIAL_COLONNADE_STUD_ODES['chapter-' + normalized.slice(-1)] || '';
  return SUNDIAL_COLONNADE_STUD_ODES[normalized] || '';
}

export const HARP_BRIDGE_LAPEL_PSALMS = Object.freeze({
  'chapter-0': '天琴两百廿一章 · 夜穹高处天琴星弦浮空廊桥轻拨三缕星光，存盘灯屋铜钟琴臂与阿拾右领星铃天琴胸针默契应和，替首班夜车记下安心停靠的港湾。',
  'chapter-1': '天琴两百廿一章 · 晴穹天际天琴星弦浮空廊桥流淌澄澈晨曲，存盘灯屋冰晶琴臂映亮阿拾右领晶蕊天琴胸针，伴随花房暖露温润每一段旅途。',
  'chapter-2': '天琴两百廿一章 · 借月穹顶天琴星弦浮空廊桥弹出银白夜韵，存盘灯屋新月琴臂遥接阿拾右领弯月天琴胸针，让幕间歇脚处也萦绕清亮诗声。',
  'chapter-3': '天琴两百廿一章 · 鲸落星穹天琴星弦浮空廊桥横跨深蓝云津，存盘灯屋书舟琴臂与阿拾右领航船天琴胸针共鸣，护佑归档信页稳稳留存光亮。',
  'chapter-4': '天琴两百廿一章 · 潮汐天外天琴星弦浮空廊桥随海风轻吟琶音，存盘灯屋齿轮琴臂呼应阿拾右领擒纵天琴胸针，在浪潮间守住不灭的驿站灯火。',
  'chapter-5': '天琴两百廿一章 · 黎明穹霄天琴星弦浮空廊桥在晨曦中奏响金弦，存盘灯屋绯心琴臂与阿拾右领真心天琴胸针同辉，迎接给明天的信件迈入破晓晨光。',
  halloween: '天琴两百廿一章 · 南瓜星夜天琴星弦浮空廊桥跃动轻快糖音，存盘灯屋暖杏琴臂与阿拾右领糖灯天琴胸针相映，替奇幻游园夜留住沿途欢笑。',
  thanksgiving: '天琴两百廿一章 · 丰收夜空天琴星弦浮空廊桥漾开温暖和弦，存盘灯屋金檐琴臂温暖呼应阿拾右领家屋天琴胸针，把每句感谢镌刻在温暖灯台。',
  christmas: '天琴两百廿一章 · 初雪星穹天琴星弦浮空廊桥奏响冬夜清颂，存盘灯屋晨星琴臂与阿拾右领颂星天琴胸针齐亮，为风雪旅人守候一盏融融暖灯。',
  newyear: '天琴两百廿一章 · 新岁穹空天琴星弦浮空廊桥拨亮零点新音，存盘灯屋星环琴臂与阿拾右领璇玑天琴胸针和鸣，见证崭新心愿自此稳步启程。',
  spring: '天琴两百廿一章 · 迎春晴空天琴星弦浮空廊桥随瑞风奏起春曲，存盘灯屋朱红福印琴臂映红阿拾右领春胜天琴胸针，新春吉庆点亮每一座路标。',
  lantern: '天琴两百廿一章 · 元宵灯海映照天琴星弦浮空廊桥三弦流金，存盘灯屋花灯琴臂与阿拾右领绯珠天琴胸针流光相接，团圆灯影伴你步步生辉。',
  valentine: '天琴两百廿一章 · 玫瑰夜穹天琴星弦浮空廊桥轻吟柔和恋曲，存盘灯屋玫瑰心琴臂与阿拾右领绯心天琴胸针相守，把真挚心意佩戴在离胸口最近处。',
  dragonboat: '天琴两百廿一章 · 仲夏高天天琴星弦浮空廊桥乘风鼓动清音，存盘灯屋轻舟琴臂呼应阿拾右领龙舟天琴胸针，顺水安康伴随每次休整再出发。',
  qixi: '天琴两百廿一章 · 银汉高穹天琴星弦浮空廊桥牵连两岸琴心，存盘灯屋云拱琴臂遥接阿拾右领星桥天琴胸针，在星津渡口奏响久别重逢的序曲。',
  midautumn: '天琴两百廿一章 · 皓月天心天琴星弦浮空廊桥盛满桂金琴韵，存盘灯屋玉魄琴臂映澈阿拾右领冰轮天琴胸针，清辉弦音共守千里团圆归途。',
});

/** 按章节序号、场景键或节庆标识获取对应的远穹天琴星弦浮空廊桥、存盘灯屋双翼天琴灯臂与阿拾右领天琴胸针诗章。 */
export function getHarpBridgeLapelPsalm(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return HARP_BRIDGE_LAPEL_PSALMS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return HARP_BRIDGE_LAPEL_PSALMS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return HARP_BRIDGE_LAPEL_PSALMS['chapter-' + normalized.slice(-1)] || '';
  return HARP_BRIDGE_LAPEL_PSALMS[normalized] || '';
}

export const HARBOR_GATE_LAPEL_CHANTIES = Object.freeze({
  'chapter-0': '灯港两百廿二谣 · 站台远海双塔引航灯港门亮起成双星穹，灵魂牵引弧顶铜钟浮灯与拾光左领星铃灯塔胸针遥相守望，护佑每次出窍远游平安归航。',
  'chapter-1': '灯港两百廿二谣 · 晴穹温室云畔双塔引航灯港门沐浴清朗晨光，灵魂牵引弧顶冰晶浮灯映亮拾光左领晶蕊灯塔胸针，替花间微风指明温柔航道。',
  'chapter-2': '灯港两百廿二谣 · 借月剧场远海双塔引航灯港门横跨银白星澜，灵魂牵引弧顶新月浮灯遥接拾光左领弯月灯塔胸针，让心魂默契如双塔长明。',
  'chapter-3': '灯港两百廿二谣 · 鲸落书库天边双塔引航灯港门静候远洋书舟，灵魂牵引弧顶轻舟浮灯与拾光左领航船灯塔胸针同辉，牵引迷途故事稳稳泊岸。',
  'chapter-4': '灯港两百廿二谣 · 潮汐海岸远天双塔引航灯港门矗立海雾之畔，灵魂牵引弧顶齿轮浮灯呼应拾光左领擒纵灯塔胸针，任凭潮涌起伏始终心意相连。',
  'chapter-5': '灯港两百廿二谣 · 黎明邮局远海双塔引航灯港门在破晓中点亮双金灯穹，灵魂牵引弧顶绯心浮灯与拾光左领真心灯塔胸针齐耀，迎接给明天的信件荣耀入港。',
  halloween: '灯港两百廿二谣 · 南瓜星夜远海双塔引航灯港门闪动琥珀灯影，灵魂牵引弧顶糖灯浮灯与拾光左领暖杏灯塔胸针相映，照亮奇幻夜航的每一步欢欣。',
  thanksgiving: '灯港两百廿二谣 · 丰收秋夜云海双塔引航灯港门漾开融融金辉，灵魂牵引弧顶金檐浮灯温暖呼应拾光左领家屋灯塔胸针，指引远行旅人早归团圆港湾。',
  christmas: '灯港两百廿二谣 · 初雪良宵远海双塔引航灯港门化作双星灯楼，灵魂牵引弧顶晨星浮灯与拾光左领颂星灯塔胸针共鸣，在冬夜云海点亮温暖归途。',
  newyear: '灯港两百廿二谣 · 零点新岁远海双塔引航灯港门率先迎来曙光，灵魂牵引弧顶星环浮灯与拾光左领璇玑灯塔胸针和鸣，护送新年心愿扬帆远航。',
  spring: '灯港两百廿二谣 · 迎春晴澜外双塔引航灯港门披上瑞雪金霞，灵魂牵引弧顶朱红福印浮灯映红拾光左领春胜灯塔胸针，春潮顺遂伴你一路凯旋。',
  lantern: '灯港两百廿二谣 · 元宵灯海倒映远海双塔引航灯港门双穹流光，灵魂牵引弧顶花灯浮灯与拾光左领绯珠灯塔胸针互答，万盏灯火共筑团圆星港。',
  valentine: '灯港两百廿二谣 · 玫瑰晚风里远海双塔引航灯港门并肩守望，灵魂牵引弧顶玫瑰心浮灯与拾光左领绯心灯塔胸针相依，把成双心意系作不散星索。',
  dragonboat: '灯港两百廿二谣 · 仲夏沧浪外双塔引航灯港门敞开晴碧航门，灵魂牵引弧顶龙舟浮灯呼应拾光左领轻舟灯塔胸针，乘风破浪直抵安康彼岸。',
  qixi: '灯港两百廿二谣 · 银汉渡口双塔引航灯港门遥接鹊桥星拱，灵魂牵引弧顶云拱浮灯与拾光左领星桥灯塔胸针相牵，隔水千寻亦能循光相逢。',
  midautumn: '灯港两百廿二谣 · 皓月天心下双塔引航灯港门盛满桂金月华，灵魂牵引弧顶玉魄浮灯映澈拾光左领冰轮灯塔胸针，潮平月满共迎千里团圆。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海双塔引航灯港门、灵魂牵引星港浮灯与拾光左领灯塔胸针歌谣。 */
export function getHarborGateLapelChanty(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return HARBOR_GATE_LAPEL_CHANTIES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return HARBOR_GATE_LAPEL_CHANTIES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return HARBOR_GATE_LAPEL_CHANTIES['chapter-' + normalized.slice(-1)] || '';
  return HARBOR_GATE_LAPEL_CHANTIES[normalized] || '';
}

export const PENDULUM_TOWER_COLLAR_VERSES = Object.freeze({
  'chapter-0': '星摆两百廿三辞 · 夜穹高处傅科摆观星悬阁从容摇动星辰节律，站台踏板后隅铜钟配重柱与橘猫左颈星铃摆坠同频轻晃，替首班夜车校准发车脉搏。',
  'chapter-1': '星摆两百廿三辞 · 晴穹天际傅科摆观星悬阁映亮流云赤道环，温室踏板后隅冰晶配重柱呼应橘猫左颈晶蕊摆坠，守护晨露生机随光阴静静舒展。',
  'chapter-2': '星摆两百廿三辞 · 借月穹顶傅科摆观星悬阁轻画银白弧线，剧场踏板后隅新月配重柱遥接橘猫左颈弯月摆坠，让每次登台踩点都恰逢良辰。',
  'chapter-3': '星摆两百廿三辞 · 鲸落星穹傅科摆观星悬阁悬望深蓝潮汐，书库踏板后隅书舟配重柱与橘猫左颈航船摆坠共鸣，稳稳托起尘封残卷的开启机关。',
  'chapter-4': '星摆两百廿三辞 · 潮汐天外傅科摆观星悬阁与海浪同拍往复，海岸踏板后隅齿轮配重柱映澈橘猫左颈擒纵摆坠，在涨落之间锁定坚固通路。',
  'chapter-5': '星摆两百廿三辞 · 黎明穹霄傅科摆观星悬阁在晨曦中摆动金辉，邮局踏板后隅绯心配重柱与橘猫左颈真心摆坠齐亮，见证给明天的信件叩开破晓门扉。',
  halloween: '星摆两百廿三辞 · 南瓜星夜傅科摆观星悬阁轻摇琥珀光弧，庆典踏板后隅糖灯配重柱与橘猫左颈暖杏摆坠相映，每一步轻踏都漾出欢快惊喜。',
  thanksgiving: '星摆两百廿三辞 · 丰收夜空傅科摆观星悬阁流转麦金暖意，庆典踏板后隅金檐配重柱温暖呼应橘猫左颈家屋摆坠，把稳稳幸福留在团圆灯下。',
  christmas: '星摆两百廿三辞 · 初雪星穹傅科摆观星悬阁宛如悬空钟楼，庆典踏板后隅晨星配重柱与橘猫左颈颂星摆坠同辉，伴随清脆脚步点亮雪夜通途。',
  newyear: '星摆两百廿三辞 · 新岁穹空傅科摆观星悬阁叩响零点节拍，庆典踏板后隅星环配重柱与橘猫左颈璇玑摆坠和鸣，为新年第一步注满笃定力量。',
  spring: '星摆两百廿三辞 · 迎春晴空傅科摆观星悬阁沐浴瑞雪晴霞，庆典踏板后隅朱红福印配重柱映红橘猫左颈春胜摆坠，步步生福开启锦绣春程。',
  lantern: '星摆两百廿三辞 · 元宵灯海辉映傅科摆观星悬阁晶莹金锤，庆典踏板后隅花灯配重柱与橘猫左颈绯珠摆坠流光互答，良宵灯影随步履摇曳生姿。',
  valentine: '星摆两百廿三辞 · 玫瑰夜穹傅科摆观星悬阁轻描温柔心迹，庆典踏板后隅玫瑰心配重柱与橘猫左颈绯心摆坠相伴，让并肩踏出的每一步都默契无间。',
  dragonboat: '星摆两百廿三辞 · 仲夏高天傅科摆观星悬阁迎风稳守中天，庆典踏板后隅轻舟配重柱呼应橘猫左颈龙舟摆坠，鼓点铿锵护送前路顺遂。',
  qixi: '星摆两百廿三辞 · 银汉高穹傅科摆观星悬阁牵引星桥刻度，庆典踏板后隅云拱配重柱遥接橘猫左颈星桥摆坠，见证相逢脚步在鹊桥两端同频落定。',
  midautumn: '星摆两百廿三辞 · 皓月天心傅科摆观星悬阁盛满桂金清辉，庆典踏板后隅玉魄配重柱映澈橘猫左颈冰轮摆坠，月影星摆共铭千里团圆。',
});

/** 按章节序号、场景键或节庆标识获取对应的远穹傅科摆观星悬阁、踏板后隅星摆配重柱与橘猫左项圈星摆挂坠诗辞。 */
export function getPendulumTowerCollarVerse(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return PENDULUM_TOWER_COLLAR_VERSES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return PENDULUM_TOWER_COLLAR_VERSES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return PENDULUM_TOWER_COLLAR_VERSES['chapter-' + normalized.slice(-1)] || '';
  return PENDULUM_TOWER_COLLAR_VERSES[normalized] || '';
}

export const WINDCHIME_ROTUNDA_BELT_RHYMES = Object.freeze({
  'chapter-0': '风铃两百廿四吟 · 站台云海彼岸风铃八音圆亭随晚风轻叩清音，路标屋檐铜钟垂坠与阿拾右腰星铃钥扣遥相叮当，替首班夜车引出清朗旅途。',
  'chapter-1': '风铃两百廿四吟 · 晴穹温室远海风铃八音圆亭流转晨露清韵，路标屋檐冰晶垂坠映亮阿拾右腰晶蕊钥扣，微风拂过处花径方向一望即明。',
  'chapter-2': '风铃两百廿四吟 · 借月剧场云畔风铃八音圆亭漾起银白铃音，路标屋檐新月垂坠遥接阿拾右腰弯月钥扣，伴你循着清脆回响走上星光舞台。',
  'chapter-3': '风铃两百廿四吟 · 鲸落书库远天风铃八音圆亭在星潮畔低吟清歌，路标屋檐书舟垂坠与阿拾右腰航船钥扣共鸣，指引每封旧信找到归档航向。',
  'chapter-4': '风铃两百廿四吟 · 潮汐海岸天际风铃八音圆亭迎着海风叮咚作响，路标屋檐齿轮垂坠呼应阿拾右腰擒纵钥扣，在茫茫海雾里敲响笃定路标。',
  'chapter-5': '风铃两百廿四吟 · 黎明邮局远海风铃八音圆亭在晨曦中鸣起金铎，路标屋檐绯心垂坠与阿拾右腰真心钥扣齐耀，欢送给明天的信件直抵破晓终点。',
  halloween: '风铃两百廿四吟 · 南瓜星夜云海风铃八音圆亭洒下欢快糖铃声，路标屋檐暖杏垂坠与阿拾右腰糖灯钥扣相映，指引游园脚步寻见每一处奇遇。',
  thanksgiving: '风铃两百廿四吟 · 丰收秋夜远海风铃八音圆亭漾开温暖麦金铃韵，路标屋檐金檐垂坠温暖呼应阿拾右腰家屋钥扣，顺着晚风一路走向团圆餐桌。',
  christmas: '风铃两百廿四吟 · 初雪良宵远海风铃八音圆亭奏响清澈雪铃颂歌，路标屋檐晨星垂坠与阿拾右腰颂星钥扣同辉，替冬夜归人摇响门前暖音。',
  newyear: '风铃两百廿四吟 · 零点新岁远海风铃八音圆亭迎着第一缕晨风轻鸣，路标屋檐星环垂坠与阿拾右腰璇玑钥扣和鸣，开启新年万里晴空新旅途。',
  spring: '风铃两百廿四吟 · 迎春晓风拂过远海风铃八音圆亭檐下双金铎，路标屋檐朱红福印垂坠映红阿拾右腰春胜钥扣，瑞风铃声伴你步步迎春纳福。',
  lantern: '风铃两百廿四吟 · 元宵灯海辉映远海风铃八音圆亭流光圆盖，路标屋檐花灯垂坠与阿拾右腰绯珠钥扣清音互答，灯火长街处处皆是团圆指引。',
  valentine: '风铃两百廿四吟 · 玫瑰晚风里远海风铃八音圆亭轻摇温柔私语，路标屋檐玫瑰心垂坠与阿拾右腰绯心钥扣相守，让心有灵犀的方向随风可闻。',
  dragonboat: '风铃两百廿四吟 · 仲夏晴澜外风铃八音圆亭凭栏沐风清响，路标屋檐轻舟垂坠呼应阿拾右腰龙舟钥扣，清风脆铃护佑百舸顺流安康。',
  qixi: '风铃两百廿四吟 · 银汉星津畔风铃八音圆亭摇落满天星音，路标屋檐云拱垂坠遥接阿拾右腰星桥钥扣，循着清越风铃跨过鹊桥相会。',
  midautumn: '风铃两百廿四吟 · 皓月天心下风铃八音圆亭盛满桂金风韵，路标屋檐玉魄垂坠映澈阿拾右腰冰轮钥扣，月下清铃共伴千里归人团圆。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海风铃八音圆亭、路标屋檐双翼风铃垂坠与阿拾右腰风铃钥扣诗行。 */
export function getWindchimeRotundaBeltRhyme(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return WINDCHIME_ROTUNDA_BELT_RHYMES['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return WINDCHIME_ROTUNDA_BELT_RHYMES['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return WINDCHIME_ROTUNDA_BELT_RHYMES['chapter-' + normalized.slice(-1)] || '';
  return WINDCHIME_ROTUNDA_BELT_RHYMES[normalized] || '';
}

export const POSTAL_AIRSHIP_LAPEL_ANTHEMS = Object.freeze({
  'chapter-0': '飞艇两百廿五颂 · 夜穹高处星盘飞艇邮航舰稳悬首班航灯，薄纱帷杆铜钟帘坠与拾光右领星铃飞艇胸针默契辉映，替夜车开启通往远方的星帷。',
  'chapter-1': '飞艇两百廿五颂 · 晴穹天际星盘飞艇邮航舰掠过流光花云，薄纱帷杆冰晶帘坠映亮拾光右领晶蕊飞艇胸针，伴随轻柔暖风缓缓撩开温室门帘。',
  'chapter-2': '飞艇两百廿五颂 · 借月穹顶星盘飞艇邮航舰巡航银白星河，薄纱帷杆新月帘坠遥接拾光右领弯月飞艇胸针，为下一幕剧场大戏拉开晶莹帷幕。',
  'chapter-3': '飞艇两百廿五颂 · 鲸落星穹星盘飞艇邮航舰满载书页远航，薄纱帷杆书舟帘坠与拾光右领航船飞艇胸针共鸣，护送珍贵信卷穿越每一道光门。',
  'chapter-4': '飞艇两百廿五颂 · 潮汐天外星盘飞艇邮航舰转动流金尾轮，薄纱帷杆齿轮帘坠呼应拾光右领擒纵飞艇胸针，在海风浪涌间辟开敞亮航道。',
  'chapter-5': '飞艇两百廿五颂 · 黎明穹霄星盘飞艇邮航舰披满破晓金霞，薄纱帷杆绯心帘坠与拾光右领真心飞艇胸针齐耀，迎接给明天的信件飞越晨曦天门。',
  halloween: '飞艇两百廿五颂 · 南瓜星夜星盘飞艇邮航舰洒下琥珀航迹，薄纱帷杆糖灯帘坠与拾光右领暖杏飞艇胸针相映，掀开奇幻游园夜的欢乐序幕。',
  thanksgiving: '飞艇两百廿五颂 · 丰收夜空星盘飞艇邮航舰满载麦金祝福，薄纱帷杆金檐帘坠温暖呼应拾光右领家屋飞艇胸针，替归家旅人敞开温暖门庭。',
  christmas: '飞艇两百廿五颂 · 初雪星穹星盘飞艇邮航舰点亮冬夜金箍，薄纱帷杆晨星帘坠与拾光右领颂星飞艇胸针同辉，把雪夜心意准时送抵窗前。',
  newyear: '飞艇两百廿五颂 · 新岁穹空星盘飞艇邮航舰领航零点晴霄，薄纱帷杆星环帘坠与拾光右领璇玑飞艇胸针和鸣，迎着新年曙光一路乘风远航。',
  spring: '飞艇两百廿五颂 · 迎春晴空星盘飞艇邮航舰播撒吉庆春信，薄纱帷杆朱红福印帘坠映红拾光右领春胜飞艇胸针，春风开帷迎来万象更新。',
  lantern: '飞艇两百廿五颂 · 元宵灯海映亮星盘飞艇邮航舰雪白气囊，薄纱帷杆花灯帘坠与拾光右领绯珠飞艇胸针流光互答，良宵灯影共贺万家团圆。',
  valentine: '飞艇两百廿五颂 · 玫瑰夜穹星盘飞艇邮航舰轻载温柔情书，薄纱帷杆玫瑰心帘坠与拾光右领绯心飞艇胸针相伴，让心意跨越星帷直抵彼此身旁。',
  dragonboat: '飞艇两百廿五颂 · 仲夏高天星盘飞艇邮航舰与沧浪百舸并肩竞渡，薄纱帷杆轻舟帘坠呼应拾光右领龙舟飞艇胸针，顺风开道护佑万里安康。',
  qixi: '飞艇两百廿五颂 · 银汉高穹星盘飞艇邮航舰架起空中邮路，薄纱帷杆云拱帘坠遥接拾光右领星桥飞艇胸针，见证重逢佳音穿越银汉帷幔。',
  midautumn: '飞艇两百廿五颂 · 皓月天心星盘飞艇邮航舰沐浴桂金月华，薄纱帷杆玉魄帘坠映澈拾光右领冰轮飞艇胸针，清辉满舱共赴千里团圆。',
});

/** 按章节序号、场景键或节庆标识获取对应的远穹星盘飞艇邮航舰、薄纱帷杆双翼飞艇帘坠与拾光右领飞艇胸针颂歌。 */
export function getPostalAirshipLapelAnthem(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return POSTAL_AIRSHIP_LAPEL_ANTHEMS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return POSTAL_AIRSHIP_LAPEL_ANTHEMS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return POSTAL_AIRSHIP_LAPEL_ANTHEMS['chapter-' + normalized.slice(-1)] || '';
  return POSTAL_AIRSHIP_LAPEL_ANTHEMS[normalized] || '';
}

export const AMPHITHEATER_SHELL_COLLAR_CANTATAS = Object.freeze({
  'chapter-0': '贝台两百廿六歌 · 站台远海贝壳露天音乐台汇聚星夜潮声，诗灯上穹肩铜钟贝饰与橘猫右颈星铃八音坠遥相清鸣，替首班夜车奏起温暖序曲。',
  'chapter-1': '贝台两百廿六歌 · 晴穹温室云畔贝壳露天音乐台回荡清亮晨歌，诗灯上穹肩冰晶贝饰映亮橘猫右颈晶蕊八音坠，陪伴每株新芽在乐声里舒展向阳。',
  'chapter-2': '贝台两百廿六歌 · 借月剧场远海贝壳露天音乐台与近处舞台双声唱和，诗灯上穹肩新月贝饰遥接橘猫右颈弯月八音坠，把月下独白传向云海彼岸。',
  'chapter-3': '贝台两百廿六歌 · 鲸落书库天边贝壳露天音乐台轻拢深海回音，诗灯上穹肩书舟贝饰与橘猫右颈航船八音坠共鸣，让久远书信再度化作清澈歌声。',
  'chapter-4': '贝台两百廿六歌 · 潮汐海岸远天贝壳露天音乐台迎着海潮吟唱，诗灯上穹肩齿轮贝饰呼应橘猫右颈擒纵八音坠，在浪涌拍岸处聚起明亮灯音。',
  'chapter-5': '贝台两百廿六歌 · 黎明邮局远海贝壳露天音乐台在晨光中绽放金穹，诗灯上穹肩绯心贝饰与橘猫右颈真心八音坠齐耀，为给明天的信件献上破晓合唱。',
  halloween: '贝台两百廿六歌 · 南瓜星夜远海贝壳露天音乐台漾出欢快圆舞曲，诗灯上穹肩糖灯贝饰与橘猫右颈暖杏八音坠相映，点亮奇幻游园夜的每一盏诗灯。',
  thanksgiving: '贝台两百廿六歌 · 丰收秋夜云海贝壳露天音乐台盛满麦金和声，诗灯上穹肩金檐贝饰温暖呼应橘猫右颈家屋八音坠，把团圆谢意唱进满城灯火。',
  christmas: '贝台两百廿六歌 · 初雪良宵远海贝壳露天音乐台传出晶莹颂歌，诗灯上穹肩晨星贝饰与橘猫右颈颂星八音坠同辉，让冬夜归途处处洋溢暖意。',
  newyear: '贝台两百廿六歌 · 零点新岁远海贝壳露天音乐台率先奏响晨曦新乐，诗灯上穹肩星环贝饰与橘猫右颈璇玑八音坠和鸣，伴新一年心愿宏亮开篇。',
  spring: '贝台两百廿六歌 · 迎春晴澜外贝壳露天音乐台披上瑞雪晴霞，诗灯上穹肩朱红福印贝饰映红橘猫右颈春胜八音坠，新春喜乐在云海间久久回荡。',
  lantern: '贝台两百廿六歌 · 元宵灯海倒映远海贝壳露天音乐台重重金拱，诗灯上穹肩花灯贝饰与橘猫右颈绯珠八音坠流光互答，良宵灯谜与欢歌交相辉映。',
  valentine: '贝台两百廿六歌 · 玫瑰晚风里远海贝壳露天音乐台轻拢温柔恋曲，诗灯上穹肩玫瑰心贝饰与橘猫右颈绯心八音坠相依，让真挚心声化作不散余韵。',
  dragonboat: '贝台两百廿六歌 · 仲夏沧浪外贝壳露天音乐台激荡晴空号子，诗灯上穹肩轻舟贝饰呼应橘猫右颈龙舟八音坠，壮阔潮音护送百舸顺流争先。',
  qixi: '贝台两百廿六歌 · 银汉星津畔贝壳露天音乐台拢起两岸星歌，诗灯上穹肩云拱贝饰遥接橘猫右颈星桥八音坠，在鹊桥重逢处奏响清澈和弦。',
  midautumn: '贝台两百廿六歌 · 皓月天心下贝壳露天音乐台盛满桂金清音，诗灯上穹肩玉魄贝饰映澈橘猫右颈冰轮八音坠，月色乐声共贺千里团圆。',
});

/** 按章节序号、场景键或节庆标识获取对应的远海贝壳露天音乐台、诗灯上穹肩贝壳共鸣饰与橘猫右项圈贝壳八音坠清歌。 */
export function getAmphitheaterShellCollarCantata(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return AMPHITHEATER_SHELL_COLLAR_CANTATAS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return AMPHITHEATER_SHELL_COLLAR_CANTATAS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return AMPHITHEATER_SHELL_COLLAR_CANTATAS['chapter-' + normalized.slice(-1)] || '';
  return AMPHITHEATER_SHELL_COLLAR_CANTATAS[normalized] || '';
}

export const HOURGLASS_BELFRY_BELT_SONNETS = Object.freeze({
  'chapter-0': '沙漏两百廿七辞 · 夜穹高处星砂沙漏悬空钟楼细数启程光阴，断崖立牌下沿铜钟漏坠与阿拾左腰星铃沙漏瓶扣遥相提醒，护佑首班夜车稳越每一处沟壑。',
  'chapter-1': '沙漏两百廿七辞 · 晴穹天际星砂沙漏悬空钟楼流淌晶莹晨光，断崖立牌下沿冰晶漏坠映亮阿拾左腰晶蕊沙漏瓶扣，提醒花径起跳时步履轻盈从容。',
  'chapter-2': '沙漏两百廿七辞 · 借月穹顶星砂沙漏悬空钟楼凝驻银白月砂，断崖立牌下沿新月漏坠遥接阿拾左腰弯月沙漏瓶扣，在幕间腾跃处守好每一步落点。',
  'chapter-3': '沙漏两百廿七辞 · 鲸落星穹星砂沙漏悬空钟楼沉淀深海岁月，断崖立牌下沿书舟漏坠与阿拾左腰航船沙漏瓶扣同辉，陪伴远行旅人跨越书海深渊。',
  'chapter-4': '沙漏两百廿七辞 · 潮汐天外星砂沙漏悬空钟楼丈量潮起潮落，断崖立牌下沿齿轮漏坠呼应阿拾左腰擒纵沙漏瓶扣，让迎风一跃分秒皆在掌控。',
  'chapter-5': '沙漏两百廿七辞 · 黎明穹霄星砂沙漏悬空钟楼倾泻破晓金砂，断崖立牌下沿绯心漏坠与阿拾左腰真心沙漏瓶扣齐耀，护送给明天的信件平安跨越最后一程。',
  halloween: '沙漏两百廿七辞 · 南瓜星夜星砂沙漏悬空钟楼流转琥珀糖砂，断崖立牌下沿暖杏漏坠与阿拾左腰糖灯沙漏瓶扣相映，提醒夜游跳跃既欢快又稳妥。',
  thanksgiving: '沙漏两百廿七辞 · 丰收夜空星砂沙漏悬空钟楼积聚麦金岁华，断崖立牌下沿金檐漏坠温暖呼应阿拾左腰家屋沙漏瓶扣，守护归家每一步平安踏实。',
  christmas: '沙漏两百廿七辞 · 初雪星穹星砂沙漏悬空钟楼闪烁冬夜星砂，断崖立牌下沿晨星漏坠与阿拾左腰颂星沙漏瓶扣共鸣，替雪夜旅途照清脚下边际。',
  newyear: '沙漏两百廿七辞 · 新岁穹空星砂沙漏悬空钟楼翻转崭新纪年，断崖立牌下沿星环漏坠与阿拾左腰璇玑沙漏瓶扣和鸣，助新年腾跃一往无前。',
  spring: '沙漏两百廿七辞 · 迎春晴空星砂沙漏悬空钟楼盛满瑞雪金砂，断崖立牌下沿朱红福印漏坠映红阿拾左腰春胜沙漏瓶扣，步步平安喜迎春光万里。',
  lantern: '沙漏两百廿七辞 · 元宵灯海辉映星砂沙漏悬空钟楼流金束腰，断崖立牌下沿花灯漏坠与阿拾左腰绯珠沙漏瓶扣流光互答，灯影明澈护佑良宵漫步。',
  valentine: '沙漏两百廿七辞 · 玫瑰夜穹星砂沙漏悬空钟楼珍藏点滴时光，断崖立牌下沿玫瑰心漏坠与阿拾左腰绯心沙漏瓶扣相依，让并肩飞跃的每一瞬都安心笃定。',
  dragonboat: '沙漏两百廿七辞 · 仲夏高天星砂沙漏悬空钟楼映照沧浪晴光，断崖立牌下沿轻舟漏坠呼应阿拾左腰龙舟沙漏瓶扣，乘风跨越急流险滩一路安康。',
  qixi: '沙漏两百廿七辞 · 银汉高穹星砂沙漏悬空钟楼记准重逢佳期，断崖立牌下沿云拱漏坠遥接阿拾左腰星桥沙漏瓶扣，指引轻盈步伐稳稳踏上鹊桥。',
  midautumn: '沙漏两百廿七辞 · 皓月天心星砂沙漏悬空钟楼盛满桂金月砂，断崖立牌下沿玉魄漏坠映澈阿拾左腰冰轮沙漏瓶扣，清辉照路共护团圆归程。',
});

/** 按章节序号、场景键或节庆标识获取对应的远穹星砂沙漏悬空钟楼、警示牌下沿双翼星砂漏坠与阿拾左腰沙漏瓶扣诗辞。 */
export function getHourglassBelfryBeltSonnet(stageKey) {
  if (Number.isInteger(stageKey) && stageKey >= 0 && stageKey <= 5) {
    return HOURGLASS_BELFRY_BELT_SONNETS['chapter-' + stageKey] || '';
  }
  const normalized = String(stageKey ?? '').trim().toLowerCase();
  if (/^[0-5]$/.test(normalized)) return HOURGLASS_BELFRY_BELT_SONNETS['chapter-' + normalized] || '';
  if (/^story-[0-5]$/.test(normalized)) return HOURGLASS_BELFRY_BELT_SONNETS['chapter-' + normalized.slice(-1)] || '';
  return HOURGLASS_BELFRY_BELT_SONNETS[normalized] || '';
}

export const PLANETARIUM_DOME_POCKET_BALLADS = {
  'story-0': '天象两百廿八吟 · 初醒微光里，云海浑天穹阁正转过第一圈星轨，拾光左衣袋的怀表坠把黎明坐标收进铜壳。',
  'story-1': '天象两百廿八吟 · 晴空晶簇塔尖对准黄道倾角，左衣袋里的天象微雕随微风轻叩着北天星图。',
  'story-2': '天象两百廿八吟 · 新月银钩挑起子午流金双环，穹阁之上每一道星澜都在替旅人校对夜航刻度。',
  'story-3': '天象两百廿八吟 · 青蓝小舟沿云海星河缓行，浑天仪表的蓝晶指针稳稳指着水天相接的那一处亮灯港口。',
  'story-4': '天象两百廿八吟 · 齿轮咬合起星象的节拍，远海穹阁与左袋怀表同时拨快一格，把思念推向即将重逢的晨曦。',
  'story-5': '天象两百廿八吟 · 五芒金星悬上天象穹顶正中，所有的黑夜终于被星图解开，破晓的门扉向两位旅人敞开。',
  halloween: '天象两百廿八吟 · 万圣暖橘星灯点亮了浑天黄道环，古怪可爱的星宿都在今夜戴上了小礼帽。',
  thanksgiving: '天象两百廿八吟 · 感恩秋珀的余晖落在雪象牙观测台座上，浑天仪表静静记录下每一句尚未出口的谢谢。',
  christmas: '天象两百廿八吟 · 圣诞金锥星树与穹顶北斗遥遥相望，雪羽观测翼替漫天风雪托住了一盏温暖的航灯。',
  newyear: '天象两百廿八吟 · 元旦朱红礼星跃上天象穹冠，新岁的第一道子午线正从云海彼岸缓缓亮起。',
  spring: '天象两百廿八吟 · 春分浅绯花簇攀上黄道铜环，连遥远的星图也透出了枝头将醒的温柔暖意。',
  lantern: '天象两百廿八吟 · 元宵赤灯如星辰落满观测环，天上浑天与人间灯火在这一夜叠成了同一幅长卷。',
  valentine: '天象两百廿八吟 · 玫瑰赤心嵌进左袋怀表正中，任星海如何浩瀚，指针总不偏不倚偏向有你的那一象限。',
  dragonboat: '天象两百廿八吟 · 龙舟暖金船影乘着云浪划过天际线，浑天仪记下了端午晴风与远方传来的鼓声。',
  qixi: '天象两百廿八吟 · 鹊桥星拱横跨在穹阁上空，星仪怀表把今夜最亮的那一颗双星刻进了流金内圈。',
  midautumn: '天象两百廿八吟 · 中秋素月浮在浑天穹顶之上，雪羽与玉魄共照万里云海，千里归人共读同一张星图。',
};

/**
 * 按章节序号或节日代号查询浑天穹阁与左衣袋怀表两百廿八吟诗篇，兼容数字与前缀格式。
 */
export function getPlanetariumDomePocketBallad(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return PLANETARIUM_DOME_POCKET_BALLADS[normalized] || '';
}

export const SEXTANT_ARCHWAY_FLANK_SONGS = {
  'story-0': '六分两百廿九歌 · 晨岚初升时，天际六分仪拱门把第一束地平光角度量下来，伴侣左肋的铜环轻轻晃出清响。',
  'story-1': '六分两百廿九歌 · 晴空晶簇棱镜折射出北天的刻度，每次跃上珊瑚菌盖都能看见远桥在测绘新的航线。',
  'story-2': '六分两百廿九歌 · 新月游标停在三十二度仰角，蘑菇底座两旁的角标柱替夜行人记下了星光落下的位置。',
  'story-3': '六分两百廿九歌 · 蓝晶小舟顺着测绘线划过云端，拱门双翼把遥远灯塔的方位稳稳交到两位旅人手中。',
  'story-4': '六分两百廿九歌 · 黄金齿轮咬合起六分仪刻度环，风起时游标指针悄悄指向黎明前最亮的那颗星。',
  'story-5': '六分两百廿九歌 · 破晓金星穿过拱门正中棱镜，所有漫长黑夜的经纬都在这一刻合拢成归途。',
  halloween: '六分两百廿九歌 · 万圣暖橘星灯挂在六分仪弧柱上，连游标刻度都染上了糖霜南瓜的暖意。',
  thanksgiving: '六分两百廿九歌 · 秋珀木锥替远行者丈量风向，伴侣把感恩的坐标藏进左肋的流金半环里。',
  christmas: '六分两百廿九歌 · 圣诞金锥星冠立在雪象牙拱座上，测绘着冬夜里每一扇亮着灯的窗。',
  newyear: '六分两百廿九歌 · 元旦朱红礼星跃上六分仪游标尖端，替新岁标出第一道向阳而行的倾角。',
  spring: '六分两百廿九歌 · 春分浅绯花瓣绕着铜环打转，连天际栈道的测绘线也长出了新芽的气息。',
  lantern: '六分两百廿九歌 · 元宵红灯映在六分仪棱镜里，测出满城灯火与云海星辉之间刚好隔着一首诗的距离。',
  valentine: '六分两百廿九歌 · 玫瑰赤心嵌在伴侣左肋六分仪正中，不管经纬怎么转，倾角永远对准身边的你。',
  dragonboat: '六分两百廿九歌 · 龙舟暖金船影乘云破浪，拱门刻度记下了端午晴风与远方鼓点重合的瞬间。',
  qixi: '六分两百廿九歌 · 鹊桥拱影与六分仪弧柱遥遥呼应，替牛郎织女量出了银河最温柔的一段跨度。',
  midautumn: '六分两百廿九歌 · 中秋素月正悬在拱门棱镜上方，雪羽观测翼把千里共有的清辉收进怀中。',
};

/**
 * 按章节序号或节日代号查询六分仪拱门塔桥两百廿九歌，兼容数字与前缀格式。
 */
export function getSextantArchwayFlankSong(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return SEXTANT_ARCHWAY_FLANK_SONGS[normalized] || '';
}

export const CHRONOGRAPH_PAVILION_EPAULETTE_ODES = {
  'story-0': '天时两百卅韵 · 黎明前最后一刻，云海天时仪亭阁悄然校对指针，阿诗左肩的天时肩章泛起第一道淡蓝光晕。',
  'story-1': '天时两百卅韵 · 晴空晶簇塔尖稳稳咬住正午刻度，检查点基座两旁的天时角柱正替远行人记录风速。',
  'story-2': '天时两百卅韵 · 新月银钩滑过黄道流金铜环，每一分思念都被计时穹顶折算成可追寻的航标。',
  'story-3': '天时两百卅韵 · 青蓝小舟沿着子午航道驶向雾港，肩章上的指针正与远海亭阁共享同一套星历钟摆。',
  'story-4': '天时两百卅韵 · 齿轮在左肩表盘内轻轻扣合，把漫长等待拆成清晰笃定的秒针节拍。',
  'story-5': '天时两百卅韵 · 五芒金星跃上观星亭顶，黑夜的计时器在这一刻归零，所有光影齐齐转向明天。',
  halloween: '天时两百卅韵 · 万圣暖橘星灯环绕天时仪基座，就连夜半十二点的钟声也飘出焦糖苹果的甜香。',
  thanksgiving: '天时两百卅韵 · 秋珀木锥在亭阁底座标出丰收时刻，阿诗肩头记下了这一年里最值得说谢谢的瞬间。',
  christmas: '天时两百卅韵 · 圣诞金锥星冠映在计时半球上，守夜的钟摆替冬雪里的旅人留好了一盏灯。',
  newyear: '天时两百卅韵 · 元旦朱红礼星点亮了新一年的首刻，天时仪与云海同时敲响破晓的第一声。',
  spring: '天时两百卅韵 · 春分浅绯花瓣落在天时仪铜环边，指针每走一格就多绽开一朵风信子。',
  lantern: '天时两百卅韵 · 元宵红灯挂在观星亭双翼下，把团圆的良辰定格在流金黄道圈正中。',
  valentine: '天时两百卅韵 · 玫瑰赤心跳动在左肩天时仪核心，无论钟摆指向何方，每一秒都只与你有关。',
  dragonboat: '天时两百卅韵 · 龙舟暖金船影破浪经过云海，计时角柱记下了竞渡鼓点与晴风并肩的时刻。',
  qixi: '天时两百卅韵 · 鹊桥星拱横跨在计时亭阁上空，星历记下了今夜星河相会的那一刹那。',
  midautumn: '天时两百卅韵 · 中秋素月悬在观星亭正上方，雪羽双翼替天涯共时的赏月人守住了整夜清光。',
};

/**
 * 按章节序号或节日代号查询天时仪观星亭与左肩肩章两百卅韵诗篇，兼容数字与前缀格式。
 */
export function getChronographPavilionEpauletteOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return CHRONOGRAPH_PAVILION_EPAULETTE_ODES[normalized] || '';
}

export const COMPASS_ROTUNDA_EPAULETTE_LAYS = {
  'story-0': '罗盘两百卅一吟 · 微光初现时，天际罗盘回廊圆亭拨正磁针，阿诗右肩的罗盘肩章指明了黎明来的方向。',
  'story-1': '罗盘两百卅一吟 · 晴空晶簇塔尖垂直映入流金方位圈，诗灯下缘的罗盘垂坠替行人记下每一次仰望。',
  'story-2': '罗盘两百卅一吟 · 新月银钩悬在罗盘南缘，无论星云怎样变换方位，两只雪羽观测翼总能稳稳回正。',
  'story-3': '罗盘两百卅一吟 · 蓝晶小舟顺着子午航标缓缓驶入灯港，右肩罗盘替旅人标出了水天相交的东经。',
  'story-4': '罗盘两百卅一吟 · 黄金齿轮在罗盘内圈轻轻咬合，风越过天际栈道时指针稳稳指着未曾遗忘的约定。',
  'story-5': '罗盘两百卅一吟 · 五芒金星点亮回廊正北，漫长的夜航终于在黎明罗盘的终点迎来了光与归程。',
  halloween: '罗盘两百卅一吟 · 万圣暖橘星灯挂满回廊外环，古灵精怪的小磁针正忙着替糖果屋导航。',
  thanksgiving: '罗盘两百卅一吟 · 秋珀木锥在方位盘上刻下丰收季候，右肩肩章记住了每一段值得回头的温柔。',
  christmas: '罗盘两百卅一吟 · 圣诞金锥星冠映亮罗盘圆亭，北风里所有的指针都默契地指向同一盏暖灯。',
  newyear: '罗盘两百卅一吟 · 元旦朱红礼星落在磁针尖端，替新岁的第一场远行写下了明亮的方向。',
  spring: '罗盘两百卅一吟 · 春分浅绯花瓣绕着流金分度环盘旋，连罗盘的刻度都沾上了枝头的新暖。',
  lantern: '罗盘两百卅一吟 · 元宵红灯挂在诗灯下缘罗盘旁，灯影交错间替夜归人照出最温暖的近路。',
  valentine: '罗盘两百卅一吟 · 玫瑰赤心嵌进阿诗右肩罗盘中心，千山万水之外指针依然毫无迟疑地指向你。',
  dragonboat: '罗盘两百卅一吟 · 龙舟暖金船影乘云渡海，罗盘圈记下了端午晴风与鼓点同行的新方位。',
  qixi: '罗盘两百卅一吟 · 鹊桥星拱横架在天际罗盘之上，银河再宽也挡不住两颗星沿着航标奔赴彼此。',
  midautumn: '罗盘两百卅一吟 · 中秋素月浮在圆亭正上方，雪羽肩翼替千里赏月人守住了同一个圆满。',
};

/**
 * 按章节序号或节日代号查询罗盘回廊圆亭与右肩肩章两百卅一吟诗篇，兼容数字与前缀格式。
 */
export function getCompassRotundaEpauletteLay(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return COMPASS_ROTUNDA_EPAULETTE_LAYS[normalized] || '';
}

export const ORRERY_PAVILION_CROWN_SONNETS = {
  'story-0': '浑仪两百卅二辞 · 初晓海雾尚未散尽，远海浑天仪阁悄然转起双流金行星环，伴侣头顶左冠跃出第一粒星光。',
  'story-1': '浑仪两百卅二辞 · 晴空晶簇穿过倾斜黄道面，路牌基座旁的浑仪角柱正替远行者演算下一段航程。',
  'story-2': '浑仪两百卅二辞 · 新月银钩卡进内环星道，每一步靠近都被浑天仪记成了发光的行星轨迹。',
  'story-3': '浑仪两百卅二辞 · 青蓝小舟沿着浑天赤道漂过云海，头顶的蓝晶冠徽正与远方航标遥相呼应。',
  'story-4': '浑仪两百卅二辞 · 黄金齿轮在双环交汇处缓缓转动，把所有想念与重逢的星轨收进了同一副天体仪。',
  'story-5': '浑仪两百卅二辞 · 五芒金星悬上天象阁顶，交错的行星环在破晓的光中停稳在永恒与今天相遇的一刻。',
  halloween: '浑仪两百卅二辞 · 万圣暖橘星灯挂在浑仪流金环上，像两颗绕着糖果云朵打转的小行星。',
  thanksgiving: '浑仪两百卅二辞 · 秋珀木锥落在圆台中心，记下了这一程山海里每一个伸手扶过旅人的温柔。',
  christmas: '浑仪两百卅二辞 · 圣诞金锥星冠与浑天仪并立云端，冬夜漫长却始终有一颗星绕着你亮着。',
  newyear: '浑仪两百卅二辞 · 元旦朱红礼星点亮了浑仪最外圈，替新一年的星历开启第一圈温暖公转。',
  spring: '浑仪两百卅二辞 · 春分浅绯花瓣顺着正交行星环飘散，把整片云海都吹出了春天发芽的味道。',
  lantern: '浑仪两百卅二辞 · 元宵红灯挂上路牌浑仪柱，天上星宿与人间灯笼在今夜转出了同一圈圆满。',
  valentine: '浑仪两百卅二辞 · 玫瑰赤心安放在伴侣左冠浑仪正中，任群星千万条轨道，我的重心永远只绕你转动。',
  dragonboat: '浑仪两百卅二辞 · 龙舟暖金船影乘风划过星环，记下了端午晴风与远方鼓点同频的那一圈航迹。',
  qixi: '浑仪两百卅二辞 · 鹊桥星拱横架在浑仪双环之间，把思念的公转周期缩成了此刻抬头就能相见。',
  midautumn: '浑仪两百卅二辞 · 中秋素月悬于浑天阁顶，雪羽观测翼替万里同望的归人抱住了一整晚月色。',
};

/**
 * 按章节序号或节日代号查询浑天仪天象阁与左冠冠徽两百卅二辞诗篇，兼容数字与前缀格式。
 */
export function getOrreryPavilionCrownSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ORRERY_PAVILION_CROWN_SONNETS[normalized] || '';
}

export const PLANISPHERE_BRIDGE_CLASP_ANTHEMS = {
  'story-0': '星盘两百卅三颂 · 黎明前星盘桥跨过天际，拾光左腰的星座盘挂扣轻声校准着第一条向光的纬度。',
  'story-1': '星盘两百卅三颂 · 晴空晶簇塔尖映在流金赤道分度环中，节礼盒角柱把每一座星宿的名字写进晴风。',
  'story-2': '星盘两百卅三颂 · 新月银钩挑起夜天星图，不管云海多高，雪羽观测翼总能把远处的星光稳稳接住。',
  'story-3': '星盘两百卅三颂 · 蓝晶小舟沿着星座盘航道驶向雾港，腰间微光把一路上所有路标串成了星链。',
  'story-4': '星盘两百卅三颂 · 黄金齿轮拨动赤道刻度，天际星盘与风声一起将未寄出的信推向天亮之前。',
  'story-5': '星盘两百卅三颂 · 五芒金星点亮拱桥正中，一整片夜空的星盘都在破晓瞬间找到了自己的归位。',
  halloween: '星盘两百卅三颂 · 万圣暖橘星灯点亮星座盘外圈，连银河角落里的星座都披上了奇趣的小斗篷。',
  thanksgiving: '星盘两百卅三颂 · 秋珀木锥落在星盘赤道轴上，替这一年遇到的每一份好心点上一颗亮星。',
  christmas: '星盘两百卅三颂 · 圣诞金锥星冠守在星座盘桥头，冬夜再冷也挡不住星图里涌出的暖光。',
  newyear: '星盘两百卅三颂 · 元旦朱红礼星跃上指星斜针尖端，替新一年的星海航行画出第一道晴朗的轨迹。',
  spring: '星盘两百卅三颂 · 春分浅绯花瓣绕着分度环飞舞，整张夜天星盘也泛出了春天发芽的微甜。',
  lantern: '星盘两百卅三颂 · 元宵红灯挂上节礼盒角柱，灯影与星图在天桥之上映出万家共赏的圆光。',
  valentine: '星盘两百卅三颂 · 玫瑰赤心嵌在拾光左腰星座盘正中，漫天星斗千百颗，我一眼先认出的永远是你。',
  dragonboat: '星盘两百卅三颂 · 龙舟暖金船影划破云海，星盘桥记下了端午长风与远方鼓点重合的那一秒。',
  qixi: '星盘两百卅三颂 · 鹊桥星拱横架在天际星座盘上方，银河两岸的光终于在这一夜连成了一整片。',
  midautumn: '星盘两百卅三颂 · 中秋素月悬于拱桥高处，雪羽双翼替所有抬头望月的人守着同一张星图。',
};

/**
 * 按章节序号或节日代号查询星座盘拱桥与左腰挂扣两百卅三颂诗篇，兼容数字与前缀格式。
 */
export function getPlanisphereBridgeClaspAnthem(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return PLANISPHERE_BRIDGE_CLASP_ANTHEMS[normalized] || '';
}

const MERIDIAN_OBSERVATORY_CLASP_ODES = {
  'story-0': '子午两百卅四歌 · 云海子午观象台凌空而立，拾光右腰星象挂扣记下了我们仰望天穹的第一道纬线。',
  'story-1': '子午两百卅四歌 · 晶尖立柱映着海湾碎光，皇家蓝子午环替每一次犹豫校准了朝向黎明的航角。',
  'story-2': '子午两百卅四歌 · 温室残月悬于记忆底座双柱之上，纵使长风微凉，赤道金环仍把种子护得温热。',
  'story-3': '子午两百卅四歌 · 轻舟穿过云海子午线，右腰挂扣与观象台遥相呼应，载着双端星火一同远航。',
  'story-4': '子午两百卅四歌 · 流金星轮在子午观象台旁咬合运转，每一格刻度都写着明日不会失约。',
  'story-5': '子午两百卅四歌 · 北斗金星落上子午针尖，千山云海尽收眼底，所有的等待都在破晓前连成坐标。',
  halloween: '子午两百卅四歌 · 琥珀南瓜灯火点亮万圣长夜，子午观象台把迷路的风声收拢成温柔归途。',
  thanksgiving: '子午两百卅四歌 · 暖橙秋柱立在感恩夜幕边，记忆底座把整年积攒的善意与面包香一并奉上。',
  christmas: '子午两百卅四歌 · 金铃塔尖在圣诞雪雾里轻响，拾光右腰挂扣替你留住冬夜壁炉前的那束微光。',
  newyear: '子午两百卅四歌 · 绯红新星升上跨年子午线，旧岁星图归档，新一年第一声钟响正从云海传来。',
  spring: '子午两百卅四歌 · 粉樱花影绕着观象台双翼盛放，春风把写给明天的信笺吹过整片云海。',
  lantern: '子午两百卅四歌 · 元宵红灯悬在记忆底座立柱，灯影与子午经纬交织出万家灯火不灭的圆光。',
  valentine: '子午两百卅四歌 · 玫瑰赤心嵌在拾光右腰子午挂扣正中，天穹纵有万千经纬，我的坐标永远指向你。',
  dragonboat: '子午两百卅四歌 · 暖金龙舟劈开端午云浪，子午针尖记下了长风与鼓点在海天之间共振的一瞬。',
  qixi: '子午两百卅四歌 · 鹊桥星拱横架云海子午线，银河两岸的期盼终于在这一夜重合为同一颗星。',
  midautumn: '子午两百卅四歌 · 中秋素月悬于观象台雪羽之上，纵隔山海万里，抬头望见的仍是同一轮清辉。',
};

/**
 * 按章节序号或节日代号查询子午观象台与右腰挂扣两百卅四歌诗篇，兼容数字与前缀格式。
 */
export function getMeridianObservatoryClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return MERIDIAN_OBSERVATORY_CLASP_ODES[normalized] || '';
}

const ARMILLARY_GATE_CLASP_VERSES = {
  'story-0': '浑天两百卅五章 · 天际浑天星仪拱门凌空而立，拾光领口星仪胸扣记下了初启晨光的第一道轨线。',
  'story-1': '浑天两百卅五章 · 晶尖立柱映着海湾碎光，皇家蓝浑天环替每一次启程校准了指向天际的倾角。',
  'story-2': '浑天两百卅五章 · 温室残月悬于诗灯穹顶双柱之上，流金赤道环替远行者守住种子与梦境的余温。',
  'story-3': '浑天两百卅五章 · 轻舟穿过天际栈道浑天门，领口胸扣与诗灯穹顶遥相呼应，载着双端星火并肩前行。',
  'story-4': '浑天两百卅五章 · 流金星轮在浑天拱门旁稳稳咬合，每一圈旋转都在把分散的记忆收拢成整片星海。',
  'story-5': '浑天两百卅五章 · 北斗金星落上浑天针尖，栈道云海尽收眼底，所有的奔赴终将在破晓前会师。',
  halloween: '浑天两百卅五章 · 琥珀南瓜灯火映亮万圣天门，浑天拱门替夜行旅人收好归途的每一束微光。',
  thanksgiving: '浑天两百卅五章 · 暖橙秋柱立在诗灯穹顶两侧，把一整年收获的善意、面包香与感谢一同封存。',
  christmas: '浑天两百卅五章 · 金铃塔尖在圣诞雪雾里轻响，拾光领口胸扣替你留住冬夜窗前最暖的那一盏灯。',
  newyear: '浑天两百卅五章 · 绯红新星升上跨年浑天门，旧岁星图归档，新年第一缕曙光正从天际涌来。',
  spring: '浑天两百卅五章 · 粉樱花影绕着拱门雪羽飞舞，春风把写给明天的信笺送过栈道尽头。',
  lantern: '浑天两百卅五章 · 元宵红灯悬于诗灯穹顶立柱，灯影与浑天环交织成万家共赏的圆月之夜。',
  valentine: '浑天两百卅五章 · 玫瑰赤心嵌在拾光领口浑天胸扣正中，天穹纵有千重星环，我的目光只为你停驻。',
  dragonboat: '浑天两百卅五章 · 暖金龙舟劈开端午云浪，浑天星针记下了长风与鼓点在栈道之上共振的一刻。',
  qixi: '浑天两百卅五章 · 鹊桥星拱横架天际浑天门，银河两岸的守望终于在这一夜连成同一道弧光。',
  midautumn: '浑天两百卅五章 · 中秋素月悬于拱门雪羽之上，山海纵然相隔千里，抬头仍是同一轮清辉。',
};

/**
 * 按章节序号或节日代号查询浑天星仪拱门与领口胸扣两百卅五章诗篇，兼容数字与前缀格式。
 */
export function getArmillaryGateClaspVerse(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ARMILLARY_GATE_CLASP_VERSES[normalized] || '';
}

const EQUATORIAL_ROTUNDA_BUCKLE_SONNETS = {
  'story-0': '赤道两百卅六辞 · 云海赤道星仪圆厅静悬天外，拾光腰带赤道星扣记下了晨星掠过地平线的第一缕清光。',
  'story-1': '赤道两百卅六辞 · 晶尖立柱守在圣殿出口阶前，皇家蓝赤道环替每一道微弱脚步照亮通往彼岸的门扉。',
  'story-2': '赤道两百卅六辞 · 温室残月映着阶基双柱金辉，流金赤道分度环替远行者护好行囊里的春色与新芽。',
  'story-3': '赤道两百卅六辞 · 轻舟越过云海赤道圆厅，正腰星扣与圣殿出口遥相辉映，引双端旅人同赴黎明。',
  'story-4': '赤道两百卅六辞 · 流金星轮在赤道圆厅中徐徐啮合，每一次转动都在把零散时光铸成不灭的路标。',
  'story-5': '赤道两百卅六辞 · 北斗金星高悬赤道针尖，云海万象尽归眼底，推开圣殿之门便是崭新的明天。',
  halloween: '赤道两百卅六辞 · 琥珀南瓜灯火映亮万圣阶基，赤道圆厅替夜归旅人收拢散落风中的笑语与糖香。',
  thanksgiving: '赤道两百卅六辞 · 暖橙秋柱立在圣殿门前两侧，把整岁耕耘的温度与心底谢意一并镌入星环。',
  christmas: '赤道两百卅六辞 · 金铃塔尖在圣诞雪夜轻鸣，拾光腰间赤道星扣替你珍藏炉火旁最柔软的心愿。',
  newyear: '赤道两百卅六辞 · 绯红新星跃上跨年赤道环，旧岁风霜落幕，新章第一束晨曦已在门前铺展。',
  spring: '赤道两百卅六辞 · 粉樱花影拂过圆厅雪羽双翼，春风携着写给明天的书信吹向更辽阔的星海。',
  lantern: '赤道两百卅六辞 · 元宵红灯点亮出口阶基立柱，灯影与赤道金环相映成万家团圆的不夜星河。',
  valentine: '赤道两百卅六辞 · 玫瑰赤心嵌在拾光正腰赤道带扣中央，星海纵有亿万光年，归途终点始终是你。',
  dragonboat: '赤道两百卅六辞 · 暖金龙舟破开端午云涛，赤道星针记下了鼓声与海风同频跃动的热烈瞬间。',
  qixi: '赤道两百卅六辞 · 鹊桥星拱横跨云海赤道圆厅，银河两岸的思念终于在今夜化作重逢的星光。',
  midautumn: '赤道两百卅六辞 · 中秋素月停驻圆厅雪羽之上，无论行至何方，清辉总在圣殿门前温柔相候。',
};

/**
 * 按章节序号或节日代号查询赤道星仪圆厅与腰带星扣两百卅六辞诗篇，兼容数字与前缀格式。
 */
export function getEquatorialRotundaBuckleSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return EQUATORIAL_ROTUNDA_BUCKLE_SONNETS[normalized] || '';
}

const ECLIPTIC_BRIDGE_CLASP_ANTHEMS = {
  'story-0': '黄道两百卅七颂 · 天际黄道星仪长桥横亘云端，拾光披肩黄道背扣记下了跃入晨空的第一道弧线。',
  'story-1': '黄道两百卅七颂 · 晶尖立柱守在伞檐两侧，皇家蓝黄道环替每一次腾跃托起稳稳落地的星辉。',
  'story-2': '黄道两百卅七颂 · 温室残月映着蘑菇伞檐金柱，流金黄道分度环替远行者守住破土而出的勇气。',
  'story-3': '黄道两百卅七颂 · 轻舟穿过天际栈道黄道长桥，披肩背扣与伞檐星柱遥相呼应，引双端星火乘风向前。',
  'story-4': '黄道两百卅七颂 · 流金星轮在黄道长桥上缓缓咬合，每一次弹跳都在把昨日回响化作明日序章。',
  'story-5': '黄道两百卅七颂 · 北斗金星高悬黄道针尖，天际长桥直抵曙光深处，所有跋涉终将迎来盛大破晓。',
  halloween: '黄道两百卅七颂 · 琥珀南瓜灯火点亮万圣伞檐，黄道长桥替夜行旅人架起穿越雾霭的星光坦途。',
  thanksgiving: '黄道两百卅七颂 · 暖橙秋柱立在弹跳蘑菇伞边，把整岁收获的欢笑与感恩一并送上高空星轨。',
  christmas: '黄道两百卅七颂 · 金铃塔尖在圣诞雪夜轻响，拾光披肩黄道背扣替你拢住漫天飞雪里的暖意。',
  newyear: '黄道两百卅七颂 · 绯红新星升上跨年黄道桥，旧岁尘埃落定，新一年第一跃便直上云霄。',
  spring: '黄道两百卅七颂 · 粉樱花影绕着长桥雪羽飞扬，春风托起每一次轻盈起跳，直向花开彼岸。',
  lantern: '黄道两百卅七颂 · 元宵红灯悬在蘑菇伞檐立柱，灯影与黄道星轨交相辉映，照亮团圆归路。',
  valentine: '黄道两百卅七颂 · 玫瑰赤心嵌在拾光披肩黄道背扣正中，纵使星轨流转四季，心意始终与你同行。',
  dragonboat: '黄道两百卅七颂 · 暖金龙舟飞渡端午长风，黄道星针记下了鼓点与浪花齐齐跃起的高光时刻。',
  qixi: '黄道两百卅七颂 · 鹊桥星拱与黄道长桥叠成双虹，银河两岸的步履终于在云端相逢。',
  midautumn: '黄道两百卅七颂 · 中秋素月悬于长桥雪羽之上，每一次腾空跃起，都离那轮清辉更近一分。',
};

/**
 * 按章节序号或节日代号查询黄道星仪长桥与披肩背扣两百卅七颂诗篇，兼容数字与前缀格式。
 */
export function getEclipticBridgeClaspAnthem(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ECLIPTIC_BRIDGE_CLASP_ANTHEMS[normalized] || '';
}

const AZIMUTH_PAVILION_CUFF_BALLADS = {
  'story-0': '经仪两百卅八谣 · 云海地平经仪星亭遥指晨方，拾光左腕经仪袖扣与右腕风铃共鸣出启程节拍。',
  'story-1': '经仪两百卅八谣 · 晶尖立柱守在机关踏板两旁，皇家蓝地平环替每一次落脚锁定通往海湾的方向。',
  'story-2': '经仪两百卅八谣 · 温室残月映着踏板双柱金辉，流金方位刻度环替远行者护住手心里那株新芽。',
  'story-3': '经仪两百卅八谣 · 轻舟穿过云海地平星亭，左腕袖扣与踏板星柱同频亮起，引双端星火破浪远航。',
  'story-4': '经仪两百卅八谣 · 流金星轮在地平星亭内精密咬合，机关开启的清响正是明天回应今日的回音。',
  'story-5': '经仪两百卅八谣 · 北斗金星悬于经仪针尖，四方云海皆有航标，抬手之间便与破晓晨光重逢。',
  halloween: '经仪两百卅八谣 · 琥珀南瓜灯火点亮万圣踏板，地平星亭替夜游旅人辨明穿过迷雾的方位。',
  thanksgiving: '经仪两百卅八谣 · 暖橙秋柱立在机关铜板两侧，把整年同行的默契与温情稳稳镌入地平星盘。',
  christmas: '经仪两百卅八谣 · 金铃塔尖在圣诞雪雾里轻响，拾光左腕经仪袖扣替你挥手接住第一片暖雪。',
  newyear: '经仪两百卅八谣 · 绯红新星跃上跨年地平线，旧岁坐标圆满封存，崭新航向正随钟声点亮。',
  spring: '经仪两百卅八谣 · 粉樱花影拂过星亭雪羽双翼，春风顺着左腕袖扣指尖吹开整片星海花期。',
  lantern: '经仪两百卅八谣 · 元宵红灯映亮机关踏板立柱，灯影与地平金环交织出万家灯火归心的路标。',
  valentine: '经仪两百卅八谣 · 玫瑰赤心嵌在拾光左腕经仪袖扣中央，四海八荒万千方位，心之所向唯你一人。',
  dragonboat: '经仪两百卅八谣 · 暖金龙舟竞渡端午云海，经仪星针记下了双桨与鼓点齐齐破浪的昂扬航向。',
  qixi: '经仪两百卅八谣 · 鹊桥星拱横跨地平星亭上空，银河两岸的步履循着同一刻度在今夜相会。',
  midautumn: '经仪两百卅八谣 · 中秋素月停驻星亭雪羽之上，抬腕望月之时，远方挂念的人也在同一片清辉里。',
};

/**
 * 按章节序号或节日代号查询地平经仪星亭与左腕袖扣两百卅八谣诗篇，兼容数字与前缀格式。
 */
export function getAzimuthPavilionCuffBallad(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return AZIMUTH_PAVILION_CUFF_BALLADS[normalized] || '';
}

const QUADRANT_ARCHWAY_BUCKLE_LYRICS = {
  'story-0': '象限两百卅九吟 · 天际象限星仪拱门昂首云端，拾光鞋尖象限星扣记下了踏上星旅的第一枚足印。',
  'story-1': '象限两百卅九吟 · 晶尖立柱守在路标屋檐两端，皇家蓝象限环替每一段分岔路口指明海岸晨光。',
  'story-2': '象限两百卅九吟 · 温室残月映着路标屋檐金柱，流金象限分度环替远行者丈量种子发芽的时节。',
  'story-3': '象限两百卅九吟 · 轻舟越过天际象限拱门，双鞋星扣与路标屋檐遥相呼应，伴双端旅人步履生风。',
  'story-4': '象限两百卅九吟 · 流金星轮在象限拱门间从容运转，走过的每一步都被星图认真记作前行的勋章。',
  'story-5': '象限两百卅九吟 · 北斗金星悬于象限针尖，路标尽头便是破晓天门，万水千山终在足下汇合。',
  halloween: '象限两百卅九吟 · 琥珀南瓜灯火点亮万圣路标，象限拱门替夜行脚步照亮沿途每一处惊喜。',
  thanksgiving: '象限两百卅九吟 · 暖橙秋柱立在路标屋檐两侧，把一年奔走收获的温暖与同行谢意悉数珍藏。',
  christmas: '象限两百卅九吟 · 金铃塔尖在圣诞雪夜轻响，拾光鞋尖象限星扣替你在白雪上踩出闪亮的星轨。',
  newyear: '象限两百卅九吟 · 绯红新星升上跨年象限门，旧岁旅途圆满收官，新年第一步便踏向璀璨星海。',
  spring: '象限两百卅九吟 · 粉樱花影掠过路标屋檐双柱，春风伴着轻快步履把信笺送往花开原野。',
  lantern: '象限两百卅九吟 · 元宵红灯高悬路标屋檐，灯影与象限金环交映，照亮游子归家的每一步。',
  valentine: '象限两百卅九吟 · 玫瑰赤心嵌在拾光双鞋象限星扣中央，无论走过多少象限，每一步都朝你奔赴。',
  dragonboat: '象限两百卅九吟 · 暖金龙舟飞驰端午云浪，象限星针记下了踏浪前行时最坚定的那道航迹。',
  qixi: '象限两百卅九吟 · 鹊桥星拱与象限拱门遥接天河，两岸奔赴的脚步终于在星光正中相遇。',
  midautumn: '象限两百卅九吟 · 中秋素月悬于拱门雪羽之上，月光铺满路标小径，伴你安心走过每一程夜色。',
};

/**
 * 按章节序号或节日代号查询象限星仪拱门与双鞋星扣两百卅九吟诗篇，兼容数字与前缀格式。
 */
export function getQuadrantArchwayBuckleLyric(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return QUADRANT_ARCHWAY_BUCKLE_LYRICS[normalized] || '';
}

const SOLSTICE_DOME_COMB_CANTATAS = {
  'story-0': '至日两百四十曲 · 云海至日星仪穹殿高悬天外，拾光发髻至日星梳记下了昼夜更迭时的第一缕曙光。',
  'story-1': '至日两百四十曲 · 晶尖立柱守在灵幕横杆两端，皇家蓝至日环替每一次帷幕轻启奏响海风序曲。',
  'story-2': '至日两百四十曲 · 温室残月映着灵幕双柱金辉，流金二至分度环替远行者守住寒暑流转里的生机。',
  'story-3': '至日两百四十曲 · 轻舟穿过云海至日穹殿，发髻星梳与灵幕星柱遥相呼应，引双端星火穿幕远航。',
  'story-4': '至日两百四十曲 · 流金星轮在至日穹殿内徐徐咬合，帷幕拉开之时便是明日如约而至的乐章。',
  'story-5': '至日两百四十曲 · 北斗金星悬于至日针尖，云海万重帷幕尽数洞开，长夜尽头终见漫天朝阳。',
  halloween: '至日两百四十曲 · 琥珀南瓜灯火映亮万圣灵幕，至日穹殿替夜行旅人拨开薄雾，迎向温暖灯火。',
  thanksgiving: '至日两百四十曲 · 暖橙秋柱立在灵幕横杆两侧，把四季更替积攒的丰收与谢意一并谱入星曲。',
  christmas: '至日两百四十曲 · 金铃塔尖在冬至与圣诞雪夜轻响，拾光发髻至日星梳替你留住最长夜里最暖的光。',
  newyear: '至日两百四十曲 · 绯红新星升上跨年至日殿，旧岁帷幕温柔谢幕，新年第一幕正璀璨开场。',
  spring: '至日两百四十曲 · 粉樱花影拂过穹殿雪羽双翼，春风掀起灵幕一角，吹来写给明天的花信。',
  lantern: '至日两百四十曲 · 元宵红灯高悬灵幕横杆立柱，灯影与至日金环同辉，照亮团圆夜的每一张笑颜。',
  valentine: '至日两百四十曲 · 玫瑰赤心嵌在拾光发髻至日星梳正中，纵使冬夏流转昼夜盈亏，心意寸步不移。',
  dragonboat: '至日两百四十曲 · 暖金龙舟竞渡夏至端午云涛，至日星针记下了日照最长那一天最炽热的鼓点。',
  qixi: '至日两百四十曲 · 鹊桥星拱横架至日穹殿天顶，灵幕轻启之处，银河两岸终于在星光下重逢。',
  midautumn: '至日两百四十曲 · 中秋素月停驻穹殿雪羽之上，清辉洒满灵幕与发梢，伴你静听星海长歌。',
};

/**
 * 按章节序号或节日代号查询至日星仪穹殿与发髻星梳两百四十曲诗篇，兼容数字与前缀格式。
 */
export function getSolsticeDomeCombCantata(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return SOLSTICE_DOME_COMB_CANTATAS[normalized] || '';
}

const EQUINOX_BELFRY_CLASP_PSALMS = {
  'story-0': '二分两百四十一颂 · 天际二分星仪钟阁静立云端，拾光双鬓二分发扣记下了昼夜均分时的清朗钟声。',
  'story-1': '二分两百四十一颂 · 晶尖立柱守在断崖警示牌屋檐两端，皇家蓝二分环替每一次起跳护住稳妥边界。',
  'story-2': '二分两百四十一颂 · 温室残月映着崖边屋檐金柱，流金春分秋分刻度环替远行者平衡风浪与安宁。',
  'story-3': '二分两百四十一颂 · 轻舟飞越天际二分钟阁，双鬓发扣与崖边星柱遥相呼应，伴双端旅人稳渡云渊。',
  'story-4': '二分两百四十一颂 · 流金星轮在二分钟阁内精准啮合，昼与夜在此平分秋色，过去与未来在此握手。',
  'story-5': '二分两百四十一颂 · 北斗金星悬于二分针尖，断崖彼岸皆成坦途，钟阁清响直引我们走向破晓。',
  halloween: '二分两百四十一颂 · 琥珀南瓜灯火映亮万圣崖畔，二分钟阁替夜行旅人敲响平安跨越的晚钟。',
  thanksgiving: '二分两百四十一颂 · 暖橙秋柱立在警示屋檐两侧，把秋分至感恩时节的每一份守护都化作金辉。',
  christmas: '二分两百四十一颂 · 金铃塔尖在圣诞雪夜清脆回响，拾光双鬓二分发扣替你拂去肩头落雪。',
  newyear: '二分两百四十一颂 · 绯红新星升上跨年二分阁，旧岁风雪安然越过，新年钟声在天际浩荡回荡。',
  spring: '二分两百四十一颂 · 粉樱花影绕着春分钟阁雪羽起舞，春风拂动双鬓丝带，送来破晓花信。',
  lantern: '二分两百四十一颂 · 元宵红灯点亮崖畔屋檐立柱，灯影与二分金环共鸣，护佑归途步步安稳。',
  valentine: '二分两百四十一颂 · 玫瑰赤心嵌在拾光双鬓二分发扣中央，白昼与星夜各占一半，而你占满整颗心。',
  dragonboat: '二分两百四十一颂 · 暖金龙舟飞跃端午云谷，二分星针记下了风浪之上从容不迫的英姿。',
  qixi: '二分两百四十一颂 · 鹊桥星拱连接断崖两岸，二分钟阁在银河深处敲响久别重逢的和弦。',
  midautumn: '二分两百四十一颂 · 中秋素月悬于秋分钟阁雪羽之上，清辉抚平山谷风声，伴你安然前行。',
};

/**
 * 按章节序号或节日代号查询二分星仪钟阁与双鬓发扣两百四十一颂诗篇，兼容数字与前缀格式。
 */
export function getEquinoxBelfryClaspPsalm(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return EQUINOX_BELFRY_CLASP_PSALMS[normalized] || '';
}

const HELIOMETER_PAVILION_BROOCH_SONGS = {
  'story-0': '量日两百四十二歌 · 云海量日星仪华亭迎光而立，拾光红巾量日胸针记下了乘风起航时的第一缕暖阳。',
  'story-1': '量日两百四十二歌 · 晶尖立柱守在上升风流涡座两侧，皇家蓝量日环替每一次御风滑翔测准晴空高度。',
  'story-2': '量日两百四十二歌 · 温室残月映着风流涡座金柱，流金对日测距环替远行者量出种子离阳光最近的距离。',
  'story-3': '量日两百四十二歌 · 轻舟借着上升长风掠过量日华亭，红巾胸针与涡座星柱同辉，送双端旅人扶摇直上。',
  'story-4': '量日两百四十二歌 · 流金星轮在量日华亭中轻盈旋转，风声与光影在此汇成托举明日的羽翼。',
  'story-5': '量日两百四十二歌 · 北斗金星悬于量日针尖，上升长风直通破晓天际，万丈霞光尽在胸前闪耀。',
  halloween: '量日两百四十二歌 · 琥珀南瓜灯火随万圣暖风升腾，量日华亭替夜空旅人留住云端最柔和的星火。',
  thanksgiving: '量日两百四十二歌 · 暖橙秋柱立在风流涡座两旁，让感恩季的和风把满心祝福吹向每一座星岛。',
  christmas: '量日两百四十二歌 · 金铃塔尖在圣诞雪风里清脆作响，拾光红巾量日胸针替你把冬日寒意化作暖流。',
  newyear: '量日两百四十二歌 · 绯红新星乘着跨年长风升上量日亭，旧岁烟云散尽，新年朝阳正喷薄而出。',
  spring: '量日两百四十二歌 · 粉樱花影随上升春风漫过华亭雪羽，红巾轻扬之处皆是万物生长的芬芳。',
  lantern: '量日两百四十二歌 · 元宵红灯借着风流涡座扶摇而上，灯影与量日金环共舞成满天团圆星雨。',
  valentine: '量日两百四十二歌 · 玫瑰赤心嵌在拾光红巾量日胸针中央，纵使太阳远隔亿里，你的温度近在咫尺。',
  dragonboat: '量日两百四十二歌 · 暖金龙舟乘着端午浩荡长风凌空破浪，量日星针记下了盛夏阳光最耀眼的锋芒。',
  qixi: '量日两百四十二歌 · 鹊桥星拱借着晚风托起银河微光，量日华亭替重逢的恋人量出零距离的心跳。',
  midautumn: '量日两百四十二歌 · 中秋素月悬于华亭雪羽之上，清风拂起红巾一角，送你直抵月华最清澈的云端。',
};

/**
 * 按章节序号或节日代号查询量日星仪华亭与红巾胸针两百四十二歌诗篇，兼容数字与前缀格式。
 */
export function getHeliometerPavilionBroochSong(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return HELIOMETER_PAVILION_BROOCH_SONGS[normalized] || '';
}

const OCTANT_ROTUNDA_STUD_ODES = {
  'story-0': '八分两百四十三辞 · 天际八分星仪圆殿高居栈道上空，拾光双排门襟八分饰扣记下了驿站灯亮的第一刻。',
  'story-1': '八分两百四十三辞 · 晶尖立柱守在存档驿站屋檐两侧，皇家蓝八分环替每一段驻足留存安稳的航向。',
  'story-2': '八分两百四十三辞 · 温室残月映着驿站屋檐金柱，流金八分测角环替远行者守好歇脚时的点点星火。',
  'story-3': '八分两百四十三辞 · 轻舟穿过天际八分圆殿，门襟双扣与驿站星柱遥相呼应，护双端旅人续航远征。',
  'story-4': '八分两百四十三辞 · 流金星轮在八分圆殿内稳稳咬合，每一次驿站停靠都在为下一次腾飞蓄满星辉。',
  'story-5': '八分两百四十三辞 · 北斗金星悬于八分针尖，沿途驿站连成银河航线，直抵破晓晨光盛放之处。',
  halloween: '八分两百四十三辞 · 琥珀南瓜灯火点亮万圣驿站，八分圆殿替夜行旅人留下一盏随时可归的暖灯。',
  thanksgiving: '八分两百四十三辞 · 暖橙秋柱立在驿站屋檐两旁，把旅途每一站的相遇与谢意悉数封存。',
  christmas: '八分两百四十三辞 · 金铃塔尖在圣诞驿站屋顶轻鸣，拾光门襟八分饰扣替你扣紧冬夜最暖的衣襟。',
  newyear: '八分两百四十三辞 · 绯红新星升上跨年八分殿，旧岁驿站温暖落锁，新年首站已洒满晨曦。',
  spring: '八分两百四十三辞 · 粉樱花影绕着驿站屋檐双柱轻舞，春风在八分星盘上写下崭新的出发日。',
  lantern: '八分两百四十三辞 · 元宵红灯高悬存档驿站屋檐，灯影与八分金环相映，温暖每一段团圆旅途。',
  valentine: '八分两百四十三辞 · 玫瑰赤心嵌在拾光门襟八分饰扣正中，无论行经多少驿站，心安之处永远有你。',
  dragonboat: '八分两百四十三辞 · 暖金龙舟掠过端午云海驿站，八分星针记下了乘风破浪间最明亮的航标。',
  qixi: '八分两百四十三辞 · 鹊桥星拱与八分圆殿相接云端，每一座亮起的驿站都在见证星河重逢。',
  midautumn: '八分两百四十三辞 · 中秋素月停驻圆殿雪羽之上，月光洒满驿站屋檐，替远行之人照亮归心。',
};

/**
 * 按章节序号或节日代号查询八分星仪圆殿与门襟饰扣两百四十三辞诗篇，兼容数字与前缀格式。
 */
export function getOctantRotundaStudOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return OCTANT_ROTUNDA_STUD_ODES[normalized] || '';
}

const ALIDADE_BELVEDERE_SPUR_CHANTIES = {
  'story-0': '照准两百四十四吟 · 云海照准星仪望楼遥望天心，拾光鞋跟照准星刺记下了灵线相连时的第一声共鸣。',
  'story-1': '照准两百四十四吟 · 晶尖浮柱守在灵线中枢两侧，皇家蓝照准环替每一次神游返航校准不偏不倚的归线。',
  'story-2': '照准两百四十四吟 · 温室残月映着灵线中枢金柱，流金窥衡测星环替远行者牵牢心与身之间的温柔丝线。',
  'story-3': '照准两百四十四吟 · 轻舟穿过云海照准望楼，双鞋跟扣与灵线浮柱同频闪烁，引双端星火并肩同归。',
  'story-4': '照准两百四十四吟 · 流金星轮在照准望楼内精细咬合，纵使飞向高处探路，灵线也始终替你守着归途。',
  'story-5': '照准两百四十四吟 · 北斗金星悬于照准针尖，灵线两端在破晓前合一，所有牵挂都化作并肩前行的力量。',
  halloween: '照准两百四十四吟 · 琥珀南瓜灯火映亮万圣灵线，照准望楼替夜游神思栓紧一缕安心归家的金光。',
  thanksgiving: '照准两百四十四吟 · 暖橙秋柱浮在灵线中枢两旁，把一路相伴的默契与守候一针一线织进星光。',
  christmas: '照准两百四十四吟 · 金铃塔尖在圣诞雪夜轻响，拾光鞋跟照准星刺替你在风雪里踏出轻盈回音。',
  newyear: '照准两百四十四吟 · 绯红新星升上跨年照准楼，旧岁牵挂圆满归位，新年星轨已对准第一缕晨晖。',
  spring: '照准两百四十四吟 · 粉樱花影顺着灵线微光翩跹起舞，春风拂过照准望楼，吹开漫天晴空。',
  lantern: '照准两百四十四吟 · 元宵红灯悬在灵线中枢浮柱，灯影与照准金环相连，牵引万家心意团圆相聚。',
  valentine: '照准两百四十四吟 · 玫瑰赤心嵌在拾光鞋跟照准星刺中央，纵隔千山云海，灵线另一端永远系着你。',
  dragonboat: '照准两百四十四吟 · 暖金龙舟飞渡端午晴空，照准星针记下了灵线紧绷如弦、破浪直前的豪情。',
  qixi: '照准两百四十四吟 · 鹊桥星拱与灵线弧光交叠天河，照准望楼替相望的目光对准重逢的那一秒。',
  midautumn: '照准两百四十四吟 · 中秋素月悬于望楼雪羽之上，清辉顺着灵线流淌，照亮足下与心头同一片月色。',
};

/**
 * 按章节序号或节日代号查询照准星仪望楼与鞋跟星刺两百四十四吟诗篇，兼容数字与前缀格式。
 */
export function getAlidadeBelvedereSpurChanty(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ALIDADE_BELVEDERE_SPUR_CHANTIES[normalized] || '';
}

const NOCTURNAL_ARCH_ROSETTE_RHYMES = {
  'story-0': '夜晷两百四十五韵 · 天际夜晷星仪拱廊高悬北辰之下，拾光双袖夜晷袖花记下了长夜守时者的第一声轻扣。',
  'story-1': '夜晷两百四十五韵 · 晶尖立柱守在机关护界两侧，皇家蓝夜晷环替每一次凝神驻足标出安全的静止时刻。',
  'story-2': '夜晷两百四十五韵 · 温室残月映着护界双柱金辉，流金北极星辰刻度环替远行者在夜色里数清黎明前的更漏。',
  'story-3': '夜晷两百四十五韵 · 轻舟穿过天际夜晷拱廊，双袖星花与护界星柱遥相呼应，护双端旅人安然穿行夜海。',
  'story-4': '夜晷两百四十五韵 · 流金星轮在夜晷拱廊内静谧啮合，哪怕钟摆骤停，星辰仍在替明天续写时间。',
  'story-5': '夜晷两百四十五韵 · 北斗金星悬于夜晷针尖，黑夜最后一格刻度走完，整座天际便化作破晓金海。',
  halloween: '夜晷两百四十五韵 · 琥珀南瓜灯火映亮万圣夜晷廊，夜色越深，守护旅人的星光越发清亮。',
  thanksgiving: '夜晷两百四十五韵 · 暖橙秋柱立在护界光环两旁，把长夜围炉的温情与感谢一寸寸刻入星晷。',
  christmas: '夜晷两百四十五韵 · 金铃塔尖在平安夜雪空轻响，拾光双袖夜晷袖花替你接住子夜降临的祝福。',
  newyear: '夜晷两百四十五韵 · 绯红新星指准跨年零点夜晷，倒数声落，漫天星火与新岁晨光同时盛放。',
  spring: '夜晷两百四十五韵 · 粉樱花影掠过夜晷拱廊雪羽，春夜微风拂动衣袖，吹来第一声破晓鸟鸣。',
  lantern: '夜晷两百四十五韵 · 元宵红灯高悬护界星柱，灯影与北极星环同转，映出不夜星城万家欢歌。',
  valentine: '夜晷两百四十五韵 · 玫瑰赤心嵌在拾光双袖夜晷袖花中央，漫长星夜每一刻钟，指针都只为你停留。',
  dragonboat: '夜晷两百四十五韵 · 暖金龙舟披着夏夜星辉破浪前行，夜晷星针记下了破晓前蓄势待发的鼓点。',
  qixi: '夜晷两百四十五韵 · 鹊桥星拱横跨夜晷拱廊天心，北斗星针转至子夜，恰是银河重逢的良辰。',
  midautumn: '夜晷两百四十五韵 · 中秋素月停驻拱廊雪羽之上，夜晷不催良宵短，清辉常伴团圆人。',
};

/**
 * 按章节序号或节日代号查询夜晷星仪拱廊与双袖星花两百四十五韵诗篇，兼容数字与前缀格式。
 */
export function getNocturnalArchRosetteRhyme(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return NOCTURNAL_ARCH_ROSETTE_RHYMES[normalized] || '';
}

const TRIQUETRUM_PAVILION_CLASP_SONNETS = {
  'story-0': '三尺两百四十六颂 · 云海三尺星仪观澜亭矗立天外，拾光膝畔三尺星扣记下了踏上浮桥时的第一度仰角。',
  'story-1': '三尺两百四十六颂 · 晶尖立柱守在浮桥底拱两侧，皇家蓝三尺环替每一块悬空阶石稳稳量定云海视差。',
  'story-2': '三尺两百四十六颂 · 温室残月映着底拱双柱金辉，流金三尺测高环替远行者托起跨越深谷的每一步。',
  'story-3': '三尺两百四十六颂 · 轻舟掠过云海三尺观澜亭，膝畔星扣与桥底星柱同频生辉，护双端旅人轻盈登高。',
  'story-4': '三尺两百四十六颂 · 流金星轮在三尺观澜亭内沉稳啮合，天顶与大地之间的距离，正被勇气一步步缩短。',
  'story-5': '三尺两百四十六颂 · 北斗金星悬于三尺针尖，层层浮桥化作通天星阶，引领我们直上破晓苍穹。',
  halloween: '三尺两百四十六颂 · 琥珀南瓜灯火映亮万圣浮桥底拱，三尺观澜亭替夜行旅人托稳脚下每一寸星阶。',
  thanksgiving: '三尺两百四十六颂 · 暖橙秋柱立在平台底拱两旁，把一路登高相扶的默契与感谢镌入星盘。',
  christmas: '三尺两百四十六颂 · 金铃塔尖在圣诞雪夜轻响，拾光膝畔三尺星扣替你护住踏雪远行时的融融暖意。',
  newyear: '三尺两百四十六颂 · 绯红新星升上跨年观澜亭，旧岁阶梯步步生花，新岁高度已在云端展开。',
  spring: '三尺两百四十六颂 · 粉樱花影拂过浮桥底拱双柱，春风顺着三尺星环送来更辽阔的晴空花信。',
  lantern: '三尺两百四十六颂 · 元宵红灯高悬浮桥底拱立柱，灯影与三尺金环相映成跨越夜海的星光长虹。',
  valentine: '三尺两百四十六颂 · 玫瑰赤心嵌在拾光膝畔三尺星扣中央，哪怕星辰高悬万仞，奔向你的脚步从不停歇。',
  dragonboat: '三尺两百四十六颂 · 暖金龙舟飞越端午云海浮桥，三尺星针记下了踏浪腾空时最飒爽的身姿。',
  qixi: '三尺两百四十六颂 · 鹊桥星拱与浮桥底拱上下辉映，三尺观澜亭替重逢的步履铺平万里天河。',
  midautumn: '三尺两百四十六颂 · 中秋素月悬于观澜亭雪羽之上，清辉洒满层层星阶，伴你拾级而上共赏圆月。',
};

/**
 * 按章节序号或节日代号查询三尺星仪观澜亭与膝畔星扣两百四十六颂诗篇，兼容数字与前缀格式。
 */
export function getTriquetrumPavilionClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return TRIQUETRUM_PAVILION_CLASP_SONNETS[normalized] || '';
}

const TORQUETUM_BRIDGE_TASSEL_VERSES = {
  'story-0': '简仪两百四十七章 · 天际星象简仪天桥横跨晴霄，拾光风衣后摆简仪流苏在微风中记下启程时的赤黄交角。',
  'story-1': '简仪两百四十七章 · 晶尖简仪立柱守在浮桥甲板前缘，皇家蓝赤道基环替每一次纵跃校准澄澈天际线。',
  'story-2': '简仪两百四十七章 · 温室弦月映亮甲板前缘简仪双柱，流金刻度环把静夜里的心愿换算成破晓归途。',
  'story-3': '简仪两百四十七章 · 轻舟穿过天际星象简仪天桥，后摆流苏与桥面星柱遥相呼应，护双端旅人稳步前行。',
  'story-4': '简仪两百四十七章 · 流金星轮在简仪天桥中从容旋动，地平、赤道与黄道三重星轨在此交汇成不迷航的灯塔。',
  'story-5': '简仪两百四十七章 · 北斗金星高悬简仪窥管之巅，万道霞光顺着天桥倾泻而下，照亮直抵晴空的凯旋阶梯。',
  halloween: '简仪两百四十七章 · 琥珀南瓜灯影跳跃在万圣甲板简仪立柱上，天际天桥替奇幻夜行的旅伴点亮温暖路标。',
  thanksgiving: '简仪两百四十七章 · 暖橙秋柱立于浮桥甲板前缘，简仪金环把岁末并肩同行的感念化作恒久星辉。',
  christmas: '简仪两百四十七章 · 金铃松塔在圣诞雪夜轻晃，拾光后摆简仪流苏摇出清亮星音，伴你踏雪迎向晨曦。',
  newyear: '简仪两百四十七章 · 绯红新星跃上跨年简仪天桥，三重星环齐转，把新年第一缕吉光送到双端掌心。',
  spring: '简仪两百四十七章 · 粉樱花瓣掠过甲板前缘简仪双柱，春风吹动风衣后摆流苏，唤醒漫天锦绣春光。',
  lantern: '简仪两百四十七章 · 元宵红灯映红天际简仪桥座，万家灯火与流金黄赤环在夜空中织成团圆长卷。',
  valentine: '简仪两百四十七章 · 玫瑰赤心垂在拾光后摆简仪流苏尖端，无论星轨如何变换，心之所向始终是你。',
  dragonboat: '简仪两百四十七章 · 暖金龙舟竞渡端午云浪，简仪天桥在碧霄之上定格乘风破浪的昂扬时刻。',
  qixi: '简仪两百四十七章 · 鹊桥星拱与简仪天桥并肩横跨银汉，黄赤交汇处正是久别重逢的温柔坐标。',
  midautumn: '简仪两百四十七章 · 中秋皓月栖于简仪雪羽之畔，清辉顺着浮桥甲板流淌，护佑千里旅人共此团圆。',
};

/**
 * 按章节序号或节日代号查询天际星象简仪天桥与后摆流苏两百四十七章诗篇，兼容数字与前缀格式。
 */
export function getTorquetumBridgeTasselVerse(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return TORQUETUM_BRIDGE_TASSEL_VERSES[normalized] || '';
}

const DIOPTRA_PAVILION_AGRAFFE_SONGS = {
  'story-0': '窥衡两百四十八吟 · 云海星象窥衡观星阁静立晴霄，拾光披肩后领窥衡领扣替初踏星途的旅人校平水准第一线。',
  'story-1': '窥衡两百四十八吟 · 晶尖窥衡立柱环护弹跳蘑菇伞领，每一次轻盈腾跃都与远天观星阁的微调齿环精准同频。',
  'story-2': '窥衡两百四十八吟 · 温室弯月洒在伞领窥衡双柱之上，流金照准尺替静谧花影量出通往天光的弹跳弧线。',
  'story-3': '窥衡两百四十八吟 · 轻舟掠过云海窥衡观星阁，披肩后领领扣在长风中熠熠生辉，护双端旅人扶摇直上。',
  'story-4': '窥衡两百四十八吟 · 流金齿环在窥衡观星阁内丝滑旋合，把浩瀚云海的仰角与方位化作清晰可见的航标。',
  'story-5': '窥衡两百四十八吟 · 北斗金星悬于窥衡照准尺尖，乘着蘑菇弹跳的欢欣气浪，一步跃入破晓金霞。',
  halloween: '窥衡两百四十八吟 · 琥珀南瓜灯火映亮万圣蘑菇伞领立柱，云海观星阁替夜空跳跃点亮俏皮星芒。',
  thanksgiving: '窥衡两百四十八吟 · 暖橙秋柱守在弹跳伞领两侧，窥衡金环把一路守望相助的温暖珍藏进星海画卷。',
  christmas: '窥衡两百四十八吟 · 金铃雪塔在圣诞夜空轻鸣，拾光后领窥衡领扣替你挡去风雪，留下满怀暖光。',
  newyear: '窥衡两百四十八吟 · 绯红新星升上跨年窥衡观星阁，崭新岁月的壮阔天际已在照准尺前豁然铺展。',
  spring: '窥衡两百四十八吟 · 粉樱花影拂过蘑菇伞领窥衡双柱，借着春风一跃而起，满天芳菲皆入眼底。',
  lantern: '窥衡两百四十八吟 · 元宵红灯高悬观星阁水准基环，万千灯影随弹跳余波在云海间荡开团圆星澜。',
  valentine: '窥衡两百四十八吟 · 玫瑰赤心嵌在拾光后领窥衡领扣中央，穿越万千云海仰角，目光所及皆是你的身影。',
  dragonboat: '窥衡两百四十八吟 · 暖金龙舟飞渡端午晴空云浪，窥衡观星阁记下了每一次腾空击楫的豪迈气概。',
  qixi: '窥衡两百四十八吟 · 鹊桥星拱与云海观星阁遥相守望，照准尺把牛郎织女的星光连成不散的银河归途。',
  midautumn: '窥衡两百四十八吟 · 中秋素月停驻在窥衡雪羽之巅，澄澈月华伴你乘风轻跃，共赏人间与星海的圆满。',
};

/**
 * 按章节序号或节日代号查询云海星象窥衡观星阁与后领领扣两百四十八吟诗篇，兼容数字与前缀格式。
 */
export function getDioptraPavilionAgraffeSong(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return DIOPTRA_PAVILION_AGRAFFE_SONGS[normalized] || '';
}

const VOLVELLE_ROTUNDA_PENDANT_ODES = {
  'story-0': '璇玑两百四十九颂 · 天际星历璇玑圆殿在晴空徐徐转合，拾光耳畔璇玑星坠轻轻摇响启程的第一声清音。',
  'story-1': '璇玑两百四十九颂 · 晶尖璇玑立柱高踞圣殿出口拱肩，皇家蓝星历外环替即将开启的门扉校准吉时。',
  'story-2': '璇玑两百四十九颂 · 温室新月映在圣殿拱肩璇玑双柱之上，同心金轮把漫长夜色一格格旋向黎明。',
  'story-3': '璇玑两百四十九颂 · 轻舟穿过天际星历璇玑圆殿，耳畔星坠与圣殿拱肩遥相生辉，迎接远航归客。',
  'story-4': '璇玑两百四十九颂 · 流金星轮在璇玑圆殿中层层咬合，日月盈亏与四季更迭皆在指时星针下井然流转。',
  'story-5': '璇玑两百四十九颂 · 北斗金星洞开圣殿凯旋之门，天际璇玑圆殿洒下漫天金辉，为破晓重逢加冕。',
  halloween: '璇玑两百四十九颂 · 琥珀南瓜灯影映亮万圣圣殿拱肩，天际璇玑圆殿替奇幻夜宴旋出惊喜时刻。',
  thanksgiving: '璇玑两百四十九颂 · 暖橙秋柱守在圣殿出口拱肩两侧，璇玑金轮把一路同行的深情厚谊镌成岁月年轮。',
  christmas: '璇玑两百四十九颂 · 金铃松塔在圣诞雪夜轻颤，拾光耳畔璇玑星坠在风雪中漾开清脆悦耳的钟声。',
  newyear: '璇玑两百四十九颂 · 绯红新星拨动跨年星历璇玑盘，新岁第一页华章伴随圣殿门开璀璨登场。',
  spring: '璇玑两百四十九颂 · 粉樱花风拂过圣殿拱肩璇玑立柱，拾光耳畔星坠随春意轻晃，唤醒满园芳华。',
  lantern: '璇玑两百四十九颂 · 元宵红灯高悬天际璇玑圆殿，同心转轮映着灯海星河，诉说岁岁团圆的佳期。',
  valentine: '璇玑两百四十九颂 · 玫瑰赤心悬于拾光耳畔璇玑星坠，任凭星历流转千回，与你相逢的每一刻皆是吉辰。',
  dragonboat: '璇玑两百四十九颂 · 暖金龙舟飞越端午圣殿门楣，璇玑指时星针记下百舸争流时最耀眼的浪花。',
  qixi: '璇玑两百四十九颂 · 鹊桥星拱与璇玑圆殿同悬碧霄，日月同心转轮终于旋至银河相会的良宵。',
  midautumn: '璇玑两百四十九颂 · 中秋圆月朗照璇玑雪羽与圣殿拱肩，清辉洒满归途，伴双端旅人共入团圆圣殿。',
};

/**
 * 按章节序号或节日代号查询天际星历璇玑圆殿与耳畔星坠两百四十九颂诗篇，兼容数字与前缀格式。
 */
export function getVolvelleRotundaPendantOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return VOLVELLE_ROTUNDA_PENDANT_ODES[normalized] || '';
}

const EQUATORIUM_DOME_ROSETTE_CANTICLES = {
  'story-0': '行星两百五十章 · 云海七曜行星仪穹殿高悬天际，拾光靴口行星仪星花伴着第一步足音绘出均轮与本轮的初轨。',
  'story-1': '行星两百五十章 · 晶尖行星仪立柱守在存档驿站灯阁窗台，皇家蓝均轮基环替每一程旅途稳稳锚定星历坐标。',
  'story-2': '行星两百五十章 · 温室弦月洒在驿站窗台行星双柱之上，流金黄经弦尺把夜色里的跋涉化作笃定的归航星线。',
  'story-3': '行星两百五十章 · 轻舟掠过云海七曜行星仪穹殿，靴口星花与驿站灯火同频闪烁，护双端旅人步履生风。',
  'story-4': '行星两百五十章 · 流金周天星轮在行星仪穹殿内精密啮合，七曜顺留疾徐皆化作脚下清晰从容的节拍。',
  'story-5': '行星两百五十章 · 北斗金星辉映两百五十章里程碑穹殿，七曜同轨齐明，照亮直抵破晓晴空的凯旋大道。',
  halloween: '行星两百五十章 · 琥珀南瓜灯影停驻在万圣驿站窗台立柱，云海行星仪穹殿替奇幻巡游排定欢乐星轨。',
  thanksgiving: '行星两百五十章 · 暖橙秋柱立于存档灯阁窗前，行星仪金环把一路相伴的珍贵记忆妥帖封存入册。',
  christmas: '行星两百五十章 · 金铃松塔在圣诞驿站窗台轻响，拾光靴口行星星花踏雪生辉，把冬夜走成温暖春途。',
  newyear: '行星两百五十章 · 绯红新星点亮跨年七曜行星仪穹殿，诸星归位迎新岁，万象更新尽在双端掌中。',
  spring: '行星两百五十章 · 粉樱花风拂过驿站灯阁行星双柱，靴口星花沾满春露，每一步都踏出漫天芳菲。',
  lantern: '行星两百五十章 · 元宵红灯映暖云海行星仪穹殿，七曜金环与万家灯火交织成圆满璀璨的星海画卷。',
  valentine: '行星两百五十章 · 玫瑰赤心绽放在拾光靴口行星星花中央，纵使七曜周天流转不息，引力中心唯有你。',
  dragonboat: '行星两百五十章 · 暖金龙舟飞驰过端午云海穹殿，行星黄经弦尺定格劈波斩浪时最昂扬的航向。',
  qixi: '行星两百五十章 · 鹊桥星拱与七曜行星仪穹殿遥相唱和，本轮与均轮交汇之处正是银河重逢的佳期。',
  midautumn: '行星两百五十章 · 中秋皓月朗照行星仪雪羽与驿站窗台，澄澈清辉伴旅人驻足小憩，共赏天上人间团圆。',
};

/**
 * 按章节序号或节日代号查询云海七曜行星仪穹殿与靴口星花两百五十章诗篇，兼容数字与前缀格式。
 */
export function getEquatoriumDomeRosetteCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return EQUATORIUM_DOME_ROSETTE_CANTICLES[normalized] || '';
}

const TELLURION_ARCH_HAIRPIN_HYMNS = {
  'story-0': '三球两百五十一颂 · 天际日地月三球仪拱门映亮初晓，拾光后冠三球仪发簪记下了昼夜交替时的第一缕晨风。',
  'story-1': '三球两百五十一颂 · 晶尖三球仪立柱守在诗灯底栏画廊，皇家蓝四季公转基环伴着点亮的灯芯缓缓升温。',
  'story-2': '三球两百五十一颂 · 温室新月与三球仪日曜核心遥相辉映，黄赤倾角星轴把四时花期串成不灭的温暖灯火。',
  'story-3': '三球两百五十一颂 · 轻舟穿过天际三球仪拱门，后冠发簪与诗灯画廊星柱同频闪耀，照亮潮汐与星途。',
  'story-4': '三球两百五十一颂 · 流金地月齿环在三球仪拱门中默契啮合，昼夜寒暑与朔望盈亏皆化作前行的韵律。',
  'story-5': '三球两百五十一颂 · 北斗金星立于三球仪星轴之巅，日月同辉映照万盏诗灯，迎接破晓重逢的盛景。',
  halloween: '三球两百五十一颂 · 琥珀南瓜灯火映暖万圣诗灯画廊立柱，天际三球仪拱门替秋夜巡游旋出欢快朔望。',
  thanksgiving: '三球两百五十一颂 · 暖橙秋柱守在诗灯底栏两旁，四季公转金环把丰收时节的谢意镌入漫天星光。',
  christmas: '三球两百五十一颂 · 金铃松塔在圣诞诗灯下轻晃，拾光后冠三球仪发簪映着白雪，摇出冬至回春的暖音。',
  newyear: '三球两百五十一颂 · 绯红新星升上跨年三球仪拱门，新岁第一圈公转星程已在双端旅人脚下展开。',
  spring: '三球两百五十一颂 · 粉樱花瓣拂过诗灯底栏三球仪双柱，黄赤倾角迎向春分暖阳，唤醒满城春色。',
  lantern: '三球两百五十一颂 · 元宵红灯与三球仪满月同悬夜空，万盏诗灯汇成银河，照亮人间团圆的元夕。',
  valentine: '三球两百五十一颂 · 玫瑰赤心簪于拾光后冠三球仪之巅，如日地月生生不息的相伴，岁岁年年永不偏离。',
  dragonboat: '三球两百五十一颂 · 暖金龙舟竞渡夏至碧浪，天际三球仪拱门记下了骄阳下击水奋楫的飒爽英姿。',
  qixi: '三球两百五十一颂 · 鹊桥星拱横跨三球仪天门，日月星辰在此刻同轨相逢，见证跨越银河的守候。',
  midautumn: '三球两百五十一颂 · 中秋皓月恰逢三球仪望月吉位，清辉洒满诗灯画廊，伴双端旅人共赏万里婵娟。',
};

/**
 * 按章节序号或节日代号查询天际日地月三球仪拱门与后冠发簪两百五十一颂诗篇，兼容数字与前缀格式。
 */
export function getTellurionArchHairpinHymn(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return TELLURION_ARCH_HAIRPIN_HYMNS[normalized] || '';
}

const COSMOLABE_BELVEDERE_MEDALLION_BALLADS = {
  'story-0': '万象两百五十二谣 · 云海万象测星仪望海楼屹立晴空，拾光肩笼万象徽章替初启的旅程合拢星盘、浑仪与象限三重航向。',
  'story-1': '万象两百五十二谣 · 晶尖万象立柱守在机关踏板前阶，每一次踏响解谜节拍都与云端望海楼遥相共鸣。',
  'story-2': '万象两百五十二谣 · 温室弦月映亮踏板前阶万象双柱，流金刻度环把林间花影与高天星宿织成一幅导航星图。',
  'story-3': '万象两百五十二谣 · 轻舟掠过云海万象测星仪望海楼，双袖肩笼徽章迎风闪耀，指引远航船队穿越重重云涛。',
  'story-4': '万象两百五十二谣 · 流金星轮在万象望海楼内丝滑运转，山海经纬与星辰仰角皆在窥星照准尺下一目了然。',
  'story-5': '万象两百五十二谣 · 北斗金星高悬万象望海楼顶，万道晨曦顺着云海铺满踏板前阶，开启通往晴空的坦途。',
  halloween: '万象两百五十二谣 · 琥珀南瓜灯火跳跃在万圣踏板万象立柱间，望海楼替奇幻夜行的旅伴测准每一处宝藏方位。',
  thanksgiving: '万象两百五十二谣 · 暖橙秋柱立在机关踏板前阶两侧，万象金环把一路携手破关的默契铭记于心。',
  christmas: '万象两百五十二谣 · 金铃雪塔在圣诞夜空轻响，拾光肩笼万象徽章映着雪光，替你护住冬夜旅途的暖意。',
  newyear: '万象两百五十二谣 · 绯红新星点亮跨年万象测星仪望海楼，四海星图焕然一新，双端同迎锦绣新程。',
  spring: '万象两百五十二谣 · 粉樱花影拂过踏板前阶万象双柱，春风轻扬双袖徽章，送来万里晴空的烂漫花讯。',
  lantern: '万象两百五十二谣 · 元宵红灯高悬云海万象望海楼，灯火与漫天星纬交相辉映，绘出人间团圆的浩瀚长卷。',
  valentine: '万象两百五十二谣 · 玫瑰赤心嵌在拾光肩笼万象徽章中央，纵使天地万象浩渺无垠，最亮的坐标永远是你。',
  dragonboat: '万象两百五十二谣 · 暖金龙舟破浪飞越端午云海，万象望海楼在碧霄之上见证奋勇争先的荣耀时刻。',
  qixi: '万象两百五十二谣 · 鹊桥星拱与万象望海楼隔空相望，窥星照准尺早已锁定银河两岸重逢的星光渡口。',
  midautumn: '万象两百五十二谣 · 中秋圆月停驻在万象雪羽之上，清辉洒满踏板前阶，伴双端旅人共度澄澈良宵。',
};

/**
 * 按章节序号或节日代号查询云海万象测星仪望海楼与肩笼徽章两百五十二谣诗篇，兼容数字与前缀格式。
 */
export function getCosmolabeBelvedereMedallionBallad(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return COSMOLABE_BELVEDERE_MEDALLION_BALLADS[normalized] || '';
}

const ANALEMMA_ARCHWAY_DROP_PSALMS = {
  'story-0': '日迹两百五十三咏 · 天际八字日行迹仪拱门悬于晴霄，拾光百褶裙边日迹垂饰记下了三百六十五日正午阳光的第一枚印记。',
  'story-1': '日迹两百五十三咏 · 晶尖日行迹立柱守在记忆藏品星环两旁，皇家蓝子午基环替每一份拾起的回忆标定岁时坐标。',
  'story-2': '日迹两百五十三咏 · 温室新月与日行迹金环温柔交叠，花叶间漏下的每一缕光斑都沿着八字星轨生根发芽。',
  'story-3': '日迹两百五十三咏 · 轻舟穿过天际八字日行迹仪拱门，百褶裙边垂饰随海风轻摆，替远航旅人校准真太阳时。',
  'story-4': '日迹两百五十三咏 · 流金均时齿环在日行迹拱门内精准流转，冬夏至点与春秋二分皆在八字回环中圆满衔接。',
  'story-5': '日迹两百五十三咏 · 北斗金星辉映日行迹表影星针，四季光阴凝作一道破晓金虹，迎接旅人满载记忆凯旋。',
  halloween: '日迹两百五十三咏 · 琥珀南瓜灯影映亮万圣藏品星环立柱，天际日行迹拱门替奇幻秋夜画出闪耀的八字星符。',
  thanksgiving: '日迹两百五十三咏 · 暖橙秋柱护佑着每一枚记忆珍藏，日行迹金环把一年四季相伴的温度悉数串成金辉。',
  christmas: '日迹两百五十三咏 · 金铃雪塔在冬至日迹南端轻响，拾光裙边日迹垂饰伴着飞雪，迎来白昼渐长的第一缕暖阳。',
  newyear: '日迹两百五十三咏 · 绯红新星跃上跨年八字日行迹仪拱门，新一轮三百六十五日的光阴长卷在双端徐徐铺开。',
  spring: '日迹两百五十三咏 · 粉樱花风掠过春分交点的日迹金环，拾光百褶裙边垂饰轻摇，把春光播撒在每段旅途。',
  lantern: '日迹两百五十三咏 · 元宵红灯映暖天际日行迹拱座，八字金环与万家花灯相携，织就岁岁圆满的光阴锦绣。',
  valentine: '日迹两百五十三咏 · 玫瑰赤心垂在拾光裙边日迹星饰尖端，像八字日行迹周而复始的回环，年年岁岁重逢于心。',
  dragonboat: '日迹两百五十三咏 · 暖金龙舟飞越夏至日迹北巅，最炽烈的晴空骄阳替乘风破浪的勇士镀上金辉。',
  qixi: '日迹两百五十三咏 · 鹊桥星拱与八字日行迹交汇于银汉天门，时光在此温柔驻足，成全跨越星河的相逢。',
  midautumn: '日迹两百五十三咏 · 中秋皓月与秋分日迹金环清辉相映，洒向每一枚闪光的记忆藏品，护佑千里共团圆。',
};

/**
 * 按章节序号或节日代号查询天际八字日行迹仪拱门与裙边垂饰两百五十三咏诗篇，兼容数字与前缀格式。
 */
export function getAnalemmaArchwayDropPsalm(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ANALEMMA_ARCHWAY_DROP_PSALMS[normalized] || '';
}

const ASTROMETER_PAVILION_CLASP_LYRICS = {
  'story-0': '星等两百五十四吟 · 云海星等测光仪观星亭浮于雾澜之上，拾光灵翼根部星等翼扣替旅人量出启程晨星的第一缕清辉。',
  'story-1': '星等两百五十四吟 · 晶尖星等测光立柱守在灵幕门槛两侧，皇家蓝刻度基环将每一束微弱星火比对成清晰的路标。',
  'story-2': '星等两百五十四吟 · 温室弯月与流金月光折镜比光环轻柔相映，花影深处的萤火也被星等滑尺悉心珍藏。',
  'story-3': '星等两百五十四吟 · 远航轻舟掠过云海星等测光仪观星亭下，灵翼根部翼扣随风微振，在茫茫夜海分辨一等导星。',
  'story-4': '星等两百五十四吟 · 测光焦距滑尺与黄金齿环精密啮合，灵幕开启的刹那，漫天星等化作井然有序的璀璨谱系。',
  'story-5': '星等两百五十四吟 · 北斗金星在观星亭顶迸发破晓光度，微光与皓星在同一座天穹交响，照亮归途圣殿。',
  halloween: '星等两百五十四吟 · 琥珀南瓜灯火映入星等折镜比光环，万圣夜的每一盏奇幻微光都拥有专属的闪耀星等。',
  thanksgiving: '星等两百五十四吟 · 暖橙秋柱伫立灵幕门槛两旁，星等测光仪把岁末守望的温情折算成永不暗淡的暖金光度。',
  christmas: '星等两百五十四吟 · 金铃雪塔辉映云海星等观星亭，拾光灵翼翼扣托起飞雪星芒，点亮冬夜最明亮的伯利恒之星。',
  newyear: '星等两百五十四吟 · 绯红新星跃上星等测光焦距滑尺顶端，跨年钟声里每一份心愿都升格为一等皓星。',
  spring: '星等两百五十四吟 · 粉樱花瓣拂过灵幕门槛星等立柱，春夜新星的光度在折镜金环间如花潮般层层绽放。',
  lantern: '星等两百五十四吟 · 元宵红灯与天穹星等比光环遥相呼应，万家灯火与银河繁星在今夜同列一等明辉。',
  valentine: '星等两百五十四吟 · 玫瑰赤心镶于拾光灵翼根部星等翼扣，两颗相映的心无需焦距滑尺亦能认出彼此最亮的光。',
  dragonboat: '星等两百五十四吟 · 暖金龙舟破浪驶过灵幕星等门槛，仲夏夜空的大火星在测光金环中燃起炽烈芒彩。',
  qixi: '星等两百五十四吟 · 鹊桥星拱横跨织女与牵牛两颗一等亮星之间，星等测光仪替银汉良宵记下重逢的倾城辉光。',
  midautumn: '星等两百五十四吟 · 中秋满月借流金折镜化作温柔基准星点，清辉遍洒云海观星亭，护佑人间团圆长明。',
};

/**
 * 按章节序号或节日代号查询云海星等测光仪观星亭与灵翼翼扣两百五十四吟诗篇，兼容数字与前缀格式。
 */
export function getAstrometerPavilionClaspLyric(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ASTROMETER_PAVILION_CLASP_LYRICS[normalized] || '';
}

const URANOMETER_ROTUNDA_PIN_CHANTS = {
  'story-0': '天图两百五十五咏 · 天际天图测星仪圆殿高悬晴穹，拾光风衣翻领天图领针替初登星途的旅人点亮第一幅全天星卷。',
  'story-1': '天图两百五十五咏 · 晶尖天图立柱伴在旅途路标两旁，皇家蓝赤经基环将散落的书页星光编纂成不迷航的坐标。',
  'story-2': '天图两百五十五咏 · 温室新月映入黄道星野经纬金环，每株夜绽花蕊都在天图测星仪上拥有温柔的星座编号。',
  'story-3': '天图两百五十五咏 · 远洋轻舟循着天际天图测星仪圆殿航行，翻领领针迎着海风微亮，替夜航船队铺开万里海天星图。',
  'story-4': '天图两百五十五咏 · 黄金齿环驱动星表窥管精准校刻，路标两侧的天图立柱与钟楼节拍同频，绘出浩瀚星辰经纬。',
  'story-5': '天图两百五十五咏 · 北斗导星在天图圆殿穹顶绽放破晓金芒，六章旅途点亮的群星尽数汇入圆满的归乡星册。',
  halloween: '天图两百五十五咏 · 琥珀南瓜灯影跃上万圣路标天图立柱，奇幻夜空里的调皮流星也被收入闪光的节日星图。',
  thanksgiving: '天图两百五十五咏 · 暖橙秋柱守护着归家路标，天图测星仪将旅途中每一次守望与同行铭刻在金秋星野中央。',
  christmas: '天图两百五十五咏 · 金铃雪塔与天际天图圆殿遥相辉映，拾光翻领领针映着瑞雪，在冬夜星图上圈出温暖的团聚驿站。',
  newyear: '天图两百五十五咏 · 绯红新星在跨年天图测星仪顶端闪耀开篇，崭新一岁的星辰航线在双端画卷上璀璨启程。',
  spring: '天图两百五十五咏 · 粉樱花风拂过春夜路标天图立柱，新生的春分星群在黄道金环间舒展成繁花似锦的星谱。',
  lantern: '天图两百五十五咏 · 元宵红灯点亮地上街巷，天际天图圆殿描摹天上银河，灯影与星图在良宵圆满合一。',
  valentine: '天图两百五十五咏 · 玫瑰赤心别在拾光双侧翻领天图领针之上，纵使星海浩瀚无垠，心之罗盘总能一眼锁定彼此。',
  dragonboat: '天图两百五十五咏 · 暖金龙舟飞驰于天图圆殿星影之下，仲夏苍龙七宿在经纬金环上腾跃，助勇士乘风破浪。',
  qixi: '天图两百五十五咏 · 鹊桥星拱在天图测星仪上连起银河两岸，路标星柱柔光引路，见证岁岁不渝的星汉重逢。',
  midautumn: '天图两百五十五咏 · 中秋玉魄朗照天际天图测星仪圆殿，清辉铺满旅途每一座路标，指引远行游子共赴团圆。',
};

/**
 * 按章节序号或节日代号查询天际天图测星仪圆殿与翻领领针两百五十五咏诗篇，兼容数字与前缀格式。
 */
export function getUranometerRotundaPinChant(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return URANOMETER_ROTUNDA_PIN_CHANTS[normalized] || '';
}

const SELENOMETER_PAVILION_STUD_SONGS = {
  'story-0': '望月两百五十六歌 · 云海望月测距星仪观潮亭静悬雾海，拾光双腕望月袖钉随挥手轻闪，替初程旅人量出月牙与晨星的第一道角距。',
  'story-1': '望月两百五十六歌 · 晶尖望月立柱守护在上升风流涡座前缘，皇家蓝白道基环伴着书海微风托起轻盈跃升的脚步。',
  'story-2': '望月两百五十六歌 · 温室弯月与流金朔望天平动测距环温柔交辉，夜露与花香顺着风流涡旋升向澄澈月穹。',
  'story-3': '望月两百五十六歌 · 远洋轻舟借月星角距测微尺校准经度，云海观潮亭与海面潮汐同呼同吸，护送船影直抵彼岸。',
  'story-4': '望月两百五十六歌 · 黄金齿环精准追随月轮朔望盈亏，风流两侧的望月立柱在钟声里旋起银蓝与流金交织的气流。',
  'story-5': '望月两百五十六歌 · 北斗金星辉映望月观潮亭顶，月华与破晓曙光在云海尽头相拥，迎接旅人与拾光并肩凯旋。',
  halloween: '望月两百五十六歌 · 琥珀南瓜灯影掠过万圣风流望月立柱，圆月下的奇幻晚风托起旅人越过每一道夜空星涧。',
  thanksgiving: '望月两百五十六歌 · 暖橙秋柱伫立暖风涡座两旁，望月测距星仪将秋夜盈月与团聚灯火拉近至咫尺心间。',
  christmas: '望月两百五十六歌 · 金铃雪塔映亮冬夜云海望月观潮亭，拾光腕间望月袖钉摇落星雪，把银白月光化作暖冬祝福。',
  newyear: '望月两百五十六歌 · 绯红新星跃上月星角距测微尺尖端，新岁第一轮明月乘着上升暖风在双端天穹冉冉升起。',
  spring: '望月两百五十六歌 · 粉樱花瓣随上升风流盘旋于望月立柱之间，春月清辉与漫天花雨共同织就轻盈的云梯。',
  lantern: '望月两百五十六歌 · 元宵满月高悬望月测距金环正中，地上花灯随春风扶摇直上，与天上月轮共庆岁首团圆。',
  valentine: '望月两百五十六歌 · 玫瑰赤心闪耀在拾光双腕望月袖钉中央，任凭星月流转万里，相印的心距始终是零度贴近。',
  dragonboat: '望月两百五十六歌 · 暖金龙舟乘着江天劲风破浪腾跃，望月观潮亭引动仲夏月汐，助飞桨一举越过云澜。',
  qixi: '望月两百五十六歌 · 鹊桥星拱依偎着七夕弦月微光，望月测距星仪替银河两岸量出一年一度最温柔的相逢归途。',
  midautumn: '望月两百五十六歌 · 中秋皓魄盈满流金朔望测距环，云海观潮亭将万顷月华尽数化作顺风，护佑人间千里共婵娟。',
};

/**
 * 按章节序号或节日代号查询云海望月测距星仪观潮亭与双腕袖钉两百五十六歌诗篇，兼容数字与前缀格式。
 */
export function getSelenometerPavilionStudSong(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return SELENOMETER_PAVILION_STUD_SONGS[normalized] || '';
}

const CLINOMETER_BELFRY_BARRETTE_ODES = {
  'story-0': '倾角两百五十七颂 · 天际天极倾角测星仪钟阁高悬穹霄，拾光后发两侧倾角发夹随风微扬，替初启星途的旅人标定北极第一度仰角。',
  'story-1': '倾角两百五十七颂 · 晶尖倾角立柱伫立圣殿出口前阶两旁，皇家蓝仰角基环迎着书页星辉见证旅人昂首迈入下一章。',
  'story-2': '倾角两百五十七颂 · 温室新月与流金黄赤交角倾角环温柔契合，四季斜阳沿着花廊仰角倾洒出烂漫生机。',
  'story-3': '倾角两百五十七颂 · 远洋轻舟仰望天际倾角测星仪钟阁，北极星仰角随航程节节攀升，引领船影驶入灯火通明的港湾圣殿。',
  'story-4': '倾角两百五十七颂 · 黄金齿环与铅垂仰角窥针分秒相扣，圣殿门庭两侧的倾角立柱在钟声中开启通往黎明的星门。',
  'story-5': '倾角两百五十七颂 · 北斗导星在倾角钟阁之巅绽放破晓金辉，仰望星穹的每一度目光终在归乡圣殿前圆满交汇。',
  halloween: '倾角两百五十七颂 · 琥珀南瓜灯影映亮万圣圣殿门阶倾角立柱，奇幻夜空的星轨倾角化作迎接凯旋的欢庆拱廊。',
  thanksgiving: '倾角两百五十七颂 · 暖橙秋柱守候在温暖门庭两侧，天极倾角测星仪将一年来并肩仰望的星辉凝作感恩冠冕。',
  christmas: '倾角两百五十七颂 · 金铃雪塔与天际倾角钟阁遥相清鸣，拾光发间倾角发夹缀满瑞雪，在圣殿门前迎来冬夜暖光。',
  newyear: '倾角两百五十七颂 · 绯红新星跃上铅垂仰角窥针顶端，新岁第一道曙光以最昂扬的仰角照亮双端新篇。',
  spring: '倾角两百五十七颂 · 粉樱花风拂过圣殿前阶倾角立柱，春阳仰角日渐升高，替每一步归途铺满温暖花影。',
  lantern: '倾角两百五十七颂 · 元宵红灯高悬圣殿门庭，天际倾角钟阁与万盏天灯同框仰望，绘就满城星火良宵。',
  valentine: '倾角两百五十七颂 · 玫瑰赤心轻绾在拾光后发双侧倾角发夹之上，每次并肩抬头看星，心意都朝向同一片星穹。',
  dragonboat: '倾角两百五十七颂 · 暖金龙舟昂首冲过圣殿星门，仲夏正午最高仰角的晴空骄阳为凯旋飞桨加冕。',
  qixi: '倾角两百五十七颂 · 鹊桥星拱在天顶最高仰角处搭起银汉通途，圣殿门阶星柱柔光相迎，成全良宵佳期。',
  midautumn: '倾角两百五十七颂 · 中秋圆月升至天际倾角钟阁正中，清澈月华洒落圣殿前阶，护佑远行旅人欢聚团圆。',
};

/**
 * 按章节序号或节日代号查询天际天极倾角测星仪钟阁与后发发夹两百五十七颂诗篇，兼容数字与前缀格式。
 */
export function getClinometerBelfryBarretteOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return CLINOMETER_BELFRY_BARRETTE_ODES[normalized] || '';
}

const SCAPHE_PAVILION_BUCKLE_HYMNS = {
  'story-0': '碗晷两百五十八咏 · 云海半球碗晷星仪观日亭静卧晴澜，拾光双鞋外侧碗晷鞋扣随步履轻亮，替初程旅人盛满第一捧天球晨光。',
  'story-1': '碗晷两百五十八咏 · 晶尖碗晷立柱守在存档驿站灯柱两旁，皇家蓝天顶弧度基环稳稳记下旅人途经的每一处安宁驿站。',
  'story-2': '碗晷两百五十八咏 · 温室弯月映入流金节气影弧金环，花叶筛落的阳光在天球碗晷内绘出四季轮转的温柔轨迹。',
  'story-3': '碗晷两百五十八咏 · 远洋轻舟借碗心立表晷针测算子午周长，云海观日亭替跨越重洋的船影丈量辽阔天地。',
  'story-4': '碗晷两百五十八咏 · 黄金齿环与十二时辰影弧精准咬合，驿站基座两侧的碗晷立柱将流逝的分秒悉数妥善封存。',
  'story-5': '碗晷两百五十八咏 · 北斗金星在碗晷观日亭顶绽放破晓光华，盛满天穹星辉的半球银碗把整段旅途酿成凯旋礼赞。',
  halloween: '碗晷两百五十八咏 · 琥珀南瓜灯火映暖万圣存档驿站碗晷立柱，奇幻秋夜的星影在金环碗心跳起欢快的圆舞。',
  thanksgiving: '碗晷两百五十八咏 · 暖橙秋柱守护着旅途休憩的驿站灯台，半球碗晷星仪把四季丰收的暖阳盛作一碗温情。',
  christmas: '碗晷两百五十八咏 · 金铃雪塔辉映云海碗晷观日亭，拾光鞋畔碗晷搭扣踏过星雪，在每一座驿站留下暖冬足迹。',
  newyear: '碗晷两百五十八咏 · 绯红新星跃上碗心立表晷针尖端，新岁第一缕曦光落入天球碗晷，开启满载希望的新程。',
  spring: '碗晷两百五十八咏 · 粉樱花瓣轻落驿站基座碗晷立柱，春分日影沿着流金弧线舒展，唤醒满园烂漫春光。',
  lantern: '碗晷两百五十八咏 · 元宵红灯映满半球碗晷金环，万盏灯影如星辰落入玉碗，照亮旅人元夜欢聚的驿站。',
  valentine: '碗晷两百五十八咏 · 玫瑰赤心扣在拾光双鞋碗晷搭扣之上，每一步同行的足迹都被天球碗晷珍藏在时光心底。',
  dragonboat: '碗晷两百五十八咏 · 暖金龙舟掠过云海观日亭影，夏至最短的正午表影在碗心凝成金芒，助飞桨一往无前。',
  qixi: '碗晷两百五十八咏 · 鹊桥星拱倒映在澄澈天球碗晷之中，驿站星柱柔光长明，守护银河两岸如约相逢的脚步。',
  midautumn: '碗晷两百五十八咏 · 中秋满月清辉盛满云海半球碗晷观日亭，如玉碗盛露洒向人间驿站，护佑千里游子团圆安康。',
};

/**
 * 按章节序号或节日代号查询云海半球碗晷星仪观日亭与双鞋搭扣两百五十八咏诗篇，兼容数字与前缀格式。
 */
export function getScaphePavilionBuckleHymn(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return SCAPHE_PAVILION_BUCKLE_HYMNS[normalized] || '';
}

const HOROLOGIUM_ROTUNDA_PIN_VERSES = {
  'story-0': '时计两百五十九辞 · 天际星辰时计钟仪圆殿高悬穹霄，拾光红巾双侧时计领针随晨风轻闪，替旅人拨动启程第一刻恒星时。',
  'story-1': '时计两百五十九辞 · 晶尖时计立柱守在诗灯底托两旁，皇家蓝恒星时基环伴着点亮的灯火记录每一次心灵共鸣的时刻。',
  'story-2': '时计两百五十九辞 · 温室新月与二十四恒星时轮金环轻柔相扣，夜开花朵依循星辰钟仪的节拍在月下准时吐露芬芳。',
  'story-3': '时计两百五十九辞 · 远洋轻舟仰望天际时计圆殿的中天星针，海天更漏与潮汐韵律丝丝入扣，引航船队破浪前行。',
  'story-4': '时计两百五十九辞 · 黄金齿环与恒星时轮在钟楼穹顶同频运转，每盏点亮的诗灯都化作时计圆殿上永不熄灭的刻度。',
  'story-5': '时计两百五十九辞 · 北斗导星在时计钟仪圆殿顶端敲响破晓晨钟，漫漫长夜的守望终在这一刻迎来金辉满天。',
  halloween: '时计两百五十九辞 · 琥珀南瓜灯影映亮万圣诗灯时计立柱，午夜星钟敲响奇幻乐章，把欢乐时光拉得悠长璀璨。',
  thanksgiving: '时计两百五十九辞 · 暖橙秋柱伫立诗灯底托两侧，星辰时计钟仪悉心铭记岁末围炉相聚的每一寸温暖光阴。',
  christmas: '时计两百五十九辞 · 金铃雪塔与天际时计圆殿共鸣平安夜钟声，拾光红巾时计领针映着瑞雪，珍藏冬夜最暖的团聚时刻。',
  newyear: '时计两百五十九辞 · 绯红新星在中天指时星针顶端迎零点绽放，星辰时计钟仪拨开新岁元辰，万象自此焕然一新。',
  spring: '时计两百五十九辞 · 粉樱花风拂过诗灯基座时计立柱，春夜星钟轻报花信，催开漫山遍野的锦绣春光。',
  lantern: '时计两百五十九辞 · 元宵红灯点亮诗灯长廊，天际时计圆殿与人间良宵同刻圆满，灯火璀璨彻夜不眠。',
  valentine: '时计两百五十九辞 · 玫瑰赤心镶于拾光红巾双侧时计领针中央，自相遇那一秒起，漫天恒星时皆为彼此而转。',
  dragonboat: '时计两百五十九辞 · 暖金龙舟竞渡于正午星钟之下，中天金针定格乘风破浪的高光时刻，激荡万顷碧波。',
  qixi: '时计两百五十九辞 · 鹊桥星拱在七夕良辰准时横跨银汉，星辰时计钟仪温柔放缓更漏，守护牛女相逢的一刻千金。',
  midautumn: '时计两百五十九辞 · 中秋满月升临天际时计圆殿子午中天，清辉与灯影交融，将阖家团圆的美好辰光永久定格。',
};

/**
 * 按章节序号或节日代号查询天际星辰时计钟仪圆殿与红巾领针两百五十九辞诗篇，兼容数字与前缀格式。
 */
export function getHorologiumRotundaPinVerse(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return HOROLOGIUM_ROTUNDA_PIN_VERSES[normalized] || '';
}

const PARALLACTICON_DOME_PIN_CANTICLES = {
  'story-0': '视差两百六十章 · 云海三竿视差测星仪穹殿屹立雾澜，拾光额冠双侧视差冠针交相辉映，以旅人与伙伴双重视角量出第一颗远星的真实距离。',
  'story-1': '视差两百六十章 · 晶尖视差立柱守在弹跳蘑菇根座两侧，皇家蓝基线刻度环托起每一次高高跃起的腾空视野。',
  'story-2': '视差两百六十章 · 温室弯月与流金周年视差椭圆环温柔重叠，从地面花径跃上树冠高枝，星海立体景深豁然洞开。',
  'story-3': '视差两百六十章 · 远洋轻舟借三竿弦尺窥杆远测深空秒差距，云海视差穹殿替跨海旅人架起连通星河的几何桥梁。',
  'story-4': '视差两百六十章 · 黄金齿环精密解算双端基线夹角，蘑菇台座旁的视差立柱伴着清脆弹跃奏响立体星图乐章。',
  'story-5': '视差两百六十章 · 北斗金星在视差穹殿之巅绽放破晓光芒，肉体与灵魂两条轨迹交汇合一，遥远群星皆触手可及。',
  halloween: '视差两百六十章 · 琥珀南瓜灯影跃过万圣蘑菇视差立柱，高高弹起的奇幻视角把漫天星火收入立体糖果画卷。',
  thanksgiving: '视差两百六十章 · 暖橙秋柱伫立蘑菇根座两旁，三竿视差测星仪见证纵使相隔光年亦彼此守望的温暖距离。',
  christmas: '视差两百六十章 · 金铃雪塔辉映云海视差穹殿，拾光额冠视差冠针映亮冬雪，将最遥远的寒星拉近成檐前暖灯。',
  newyear: '视差两百六十章 · 绯红新星跃上三竿天顶弦尺顶端，两百六十章星旅新纪元在双端辽阔星野上昂然开启。',
  spring: '视差两百六十章 · 粉樱花风托着旅人自蘑菇视差立柱间轻盈腾跃，春夜群星在立体云海间层层舒展生机。',
  lantern: '视差两百六十章 · 元宵红灯近映花街、远连天上视差穹殿，近火与远星交织出万家灯火的立体画屏。',
  valentine: '视差两百六十章 · 玫瑰赤心闪耀在拾光额冠双侧视差冠针中央，两条并肩同行的视线永远交汇在同一颗心星。',
  dragonboat: '视差两百六十章 · 暖金龙舟借飞跃之势直上云霄，三竿视差测星仪丈量破浪腾空的壮阔弧线。',
  qixi: '视差两百六十章 · 鹊桥星拱跨越十六光年的银汉视差，蘑菇星柱轻托归步，让遥望化作咫尺重逢。',
  midautumn: '视差两百六十章 · 中秋皓月高悬云海三竿视差穹殿之上，无论天涯何处仰望，双端共赏同一轮澄明团圆月。',
};

/**
 * 按章节序号或节日代号查询云海三竿视差测星仪穹殿与额冠冠针两百六十章诗篇，兼容数字与前缀格式。
 */
export function getParallacticonDomePinCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return PARALLACTICON_DOME_PIN_CANTICLES[normalized] || '';
}

const GONIOMETER_ARCHWAY_CREST_BALLADS = {
  'story-0': '测角两百六十一歌 · 天际星象晶棱测角仪拱门横跨晴霄，拾光灵翼上拱测角翼徽折射晨星金辉，替初程旅人校准双星伴行的第一道方位角。',
  'story-1': '测角两百六十一歌 · 晶尖测角立柱守护在机关踏板侧后缘，皇家蓝二面角基环伴着清脆踏响开启书海尘封的通途。',
  'story-2': '测角两百六十一歌 · 温室弯月映入流金晶棱光谱分度环，晨露折射出的柔暖星芒指引花径深处的协作机关。',
  'story-3': '测角两百六十一歌 · 远洋轻舟借游标测角准针锁定双星航向，天际测角仪拱门在海天高处点亮不偏分毫的灯塔光束。',
  'story-4': '测角两百六十一歌 · 黄金齿环与晶棱分度盘精密啮合，踏板沉降的每一分角度都化作钟楼机关开启的清越和弦。',
  'story-5': '测角两百六十一歌 · 北斗导星在测角仪拱门顶端迸发破晓华彩，万千星光经晶棱汇聚一心，照亮凯旋圣殿坦途。',
  halloween: '测角两百六十一歌 · 琥珀南瓜灯火掠过万圣踏板测角立柱，晶棱分度环折射出漫天奇幻糖星与欢快舞步。',
  thanksgiving: '测角两百六十一歌 · 暖橙秋柱伫立机关踏板两旁，星象晶棱测角仪将每一次默契驻足与相助铭记成暖金光谱。',
  christmas: '测角两百六十一歌 · 金铃雪塔与天际测角仪拱门共映六角冰晶，拾光灵翼测角翼徽扇动瑞雪，洒下冬夜璀璨星辉。',
  newyear: '测角两百六十一歌 · 绯红新星跃上游标测角准针之巅，新岁第一束晨光经天际晶棱折射出万象更新的锦绣前程。',
  spring: '测角两百六十一歌 · 粉樱花瓣轻触机关踏板测角立柱，春光在晶棱金环间流转成烂漫花虹，一路护送旅人前行。',
  lantern: '测角两百六十一歌 · 元宵红灯与天际晶棱测角仪交相折射，一盏花灯化作千百星芒，铺满良宵团圆的通明画廊。',
  valentine: '测角两百六十一歌 · 玫瑰赤心闪耀于拾光灵翼上拱测角翼徽正中，双星相伴的方位角历经四季流转始终同心共轨。',
  dragonboat: '测角两百六十一歌 · 暖金龙舟循着晶棱金芒劈波疾进，精准航向助飞桨破开重重浪涛直指锦标。',
  qixi: '测角两百六十一歌 · 鹊桥星拱在天际测角仪分度环上精准合拢，踏板星柱柔光相应，成全银汉双星的良宵相会。',
  midautumn: '测角两百六十一歌 · 中秋满月穿过天际晶棱测角仪拱门，清澈银辉折射落向万家檐角，护佑人间岁岁团圆。',
};

/**
 * 按章节序号或节日代号查询天际星象晶棱测角仪拱门与灵翼翼徽两百六十一歌诗篇，兼容数字与前缀格式。
 */
export function getGoniometerArchwayCrestBallad(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return GONIOMETER_ARCHWAY_CREST_BALLADS[normalized] || '';
}

const COLLIMATOR_BELVEDERE_AGRAFFE_SONNETS = {
  'story-0': '准直两百六十二吟 · 云海星束准直仪望海楼高耸晴澜，拾光风衣开衩准直饰扣收束漫天散光，替初程旅人化作一束笔直向前的晨星光轨。',
  'story-1': '准直两百六十二吟 · 晶尖准直立柱守在浮桥甲板后栏双角，皇家蓝平行光轴基环稳稳校准每一次跃上云梯的落脚点。',
  'story-2': '准直两百六十二吟 · 温室弯月与流金十字分划校光环清辉重叠，散落叶间的微光被准直镜筒聚作滋养花苞的柔暖光柱。',
  'story-3': '准直两百六十二吟 · 远洋轻舟循着云海准直望海楼射出的平行星束航行，纵使海雾迷蒙亦能笔直驶向灯塔彼岸。',
  'story-4': '准直两百六十二吟 · 黄金齿环与准直汇聚镜筒毫厘相契，浮桥栏畔的准直立柱将星钟律动调校成不偏不倚的光轴。',
  'story-5': '准直两百六十二吟 · 北斗金星在准直望海楼顶迸发破晓光柱，六章旅途的万千微光凝聚同向，直抵凯旋圣殿。',
  halloween: '准直两百六十二吟 · 琥珀南瓜灯影汇聚于万圣浮桥准直立柱，奇幻夜色里的星火排成笔直闪亮的糖果灯廊。',
  thanksgiving: '准直两百六十二吟 · 暖橙秋柱守护着每一座跨海浮桥，星束准直仪把四面八方的牵挂聚成一束直达心底的暖阳。',
  christmas: '准直两百六十二吟 · 金铃雪塔辉映云海准直望海楼，拾光衣侧准直饰扣穿过飞雪，将冬夜星芒聚作引路银辉。',
  newyear: '准直两百六十二吟 · 绯红新星在准直镜筒焦点轰然点亮，新岁第一束平行金光笔直铺开双端万里鹏程。',
  spring: '准直两百六十二吟 · 粉樱花风掠过浮桥后栏准直立柱，春夜柔光聚作花径长廊，伴旅人步步生花。',
  lantern: '准直两百六十二吟 · 元宵红灯沿浮桥栏杆一路铺展，与云海准直望海楼的璀璨星束汇成天地通明的光河。',
  valentine: '准直两百六十二吟 · 玫瑰赤心嵌在拾光风衣双侧准直饰扣中央，两束平行相伴的星光跨越无尽时空始终同向同行。',
  dragonboat: '准直两百六十二吟 · 暖金龙舟沿着准直金束破浪疾驰，不偏分毫的航道助百桨齐发直取中流。',
  qixi: '准直两百六十二吟 · 鹊桥星拱化作横跨银河的平行光桥，浮桥星柱柔光相护，引有情人循光重逢。',
  midautumn: '准直两百六十二吟 · 中秋满月清辉经云海准直望海楼凝作万丈银束，跨越山海笔直照亮每一处团圆归途。',
};

/**
 * 按章节序号或节日代号查询云海星束准直仪望海楼与风衣饰扣两百六十二吟诗篇，兼容数字与前缀格式。
 */
export function getCollimatorBelvedereAgraffeSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return COLLIMATOR_BELVEDERE_AGRAFFE_SONNETS[normalized] || '';
}

const COELOSTAT_ROTUNDA_DROP_PSALMS = {
  'story-0': '定天两百六十三咏 · 天际定天追星仪圆殿静悬穹霄，拾光双鬓丝带定天垂坠随风轻舞，双镜赤轴替旅人稳稳留住第一片不转动的澄澈星空。',
  'story-1': '定天两百六十三咏 · 晶尖定天立柱守护在灵线首尾双端，皇家蓝极轴基环让旅人与拾光无论相隔多远都共享同一片静止星野。',
  'story-2': '定天两百六十三咏 · 温室新月驻留在流金双镜追星环中央，夜风轻拂花叶，漫天星影依旧温柔安栖于掌心。',
  'story-3': '定天两百六十三咏 · 远洋轻舟仰望天际定天追星仪圆殿，纵使波涛起伏，双镜锁定的领航星图始终纹丝不动。',
  'story-4': '定天两百六十三咏 · 黄金齿环以恒星半速匀转极轴主镜，灵线两端的定天立柱在钟声中抵消周日旋转，定格璀璨星河。',
  'story-5': '定天两百六十三咏 · 北斗导星在定天圆殿穹顶恒久闪耀，千帆过尽、昼夜更迭，归途的灯火始终在视野正中相迎。',
  halloween: '定天两百六十三咏 · 琥珀南瓜灯影映亮万圣灵线定天立柱，双镜追星环把奇幻秋夜最热闹的星群稳稳留在头顶。',
  thanksgiving: '定天两百六十三咏 · 暖橙秋柱伴随灵线两端同行，定天追星仪将一路走来的守望与默契凝作永不偏移的暖光。',
  christmas: '定天两百六十三咏 · 金铃雪塔与天际定天圆殿遥相辉映，拾光鬓畔丝带定天垂坠轻摇飞雪，留住冬夜最宁静的星辉。',
  newyear: '定天两百六十三咏 · 绯红新星锁定在赤纬副镜导光轴心，跨年良宵的璀璨星海在双端画卷上恒久长明。',
  spring: '定天两百六十三咏 · 粉樱花瓣拂过灵线两端定天立柱，春夜星群静映双镜金环，陪伴旅人从容漫步花海。',
  lantern: '定天两百六十三咏 · 元宵红灯与天际定天圆殿上下相映，双镜留住满天星斗，与人间万家灯火共度不夜良宵。',
  valentine: '定天两百六十三咏 · 玫瑰赤心垂在拾光双鬓丝带定天星饰梢头，世间万物周流不息，唯有彼此在眼底恒定如初。',
  dragonboat: '定天两百六十三咏 · 暖金龙舟飞驰于江海波澜之上，定天追星仪稳稳锁定中天骄阳，助勇士破浪直前。',
  qixi: '定天两百六十三咏 · 鹊桥星拱在定天双镜视场中恒久相接，灵线星柱柔光牵引，让重逢良辰不再匆匆西斜。',
  midautumn: '定天两百六十三咏 · 中秋皓月安驻天际定天追星仪圆殿正中，清辉不移、团圆常在，照亮双端每一段归程。',
};

/**
 * 按章节序号或节日代号查询天际定天追星仪圆殿与鬓带垂坠两百六十三咏诗篇，兼容数字与前缀格式。
 */
export function getCoelostatRotundaDropPsalm(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return COELOSTAT_ROTUNDA_DROP_PSALMS[normalized] || '';
}

const SIDEROSTAT_PAVILION_ROSETTE_ODES = {
  'story-0': '导星两百六十四颂 · 云海恒星导向镜仪观澜亭静立雾海，拾光长袜上缘导星袜花随轻跃闪烁，傅科极轴单镜将天顶晨星稳稳引入旅人平视的前路。',
  'story-1': '导星两百六十四颂 · 晶尖导星立柱守在移动机关护界底弧，皇家蓝联动基环提前标明安全边界，护送旅人从容穿行书廊。',
  'story-2': '导星两百六十四颂 · 温室弯月经流金平卧光路导星环温柔折映，无需仰首苦寻，星月清辉已平铺在花径眼前。',
  'story-3': '导星两百六十四颂 · 远洋轻舟循着云海导星观澜亭引来的水平星束破浪，海面航标与北极导星连成一线坦途。',
  'story-4': '导星两百六十四颂 · 黄金齿环驱动赤纬正切滑杆镜臂，机关护界旁的导星立柱将冷冽寒冰与温暖星芒分界得清清楚楚。',
  'story-5': '导星两百六十四颂 · 北斗金星经恒星导向镜仪直送圣殿长廊，天上星辉与人间归途平视相接，迎来破晓大团圆。',
  halloween: '导星两百六十四颂 · 琥珀南瓜灯火映亮万圣护界导星立柱，单镜折出的奇幻星束替旅人照清每一处调皮机关。',
  thanksgiving: '导星两百六十四颂 · 暖橙秋柱守护在旅途险阻外围，恒星导向镜仪把高天暖星折入怀抱，化作一路平安的护佑。',
  christmas: '导星两百六十四颂 · 金铃雪塔辉映云海导星观澜亭，拾光长袜导星袜花踏雪轻舞，冰封机关亦化作晶莹雪景。',
  newyear: '导星两百六十四颂 · 绯红新星沿平卧导光金环直映眼底，新岁第一道吉星高照顺着水平航线直抵双端。',
  spring: '导星两百六十四颂 · 粉樱花风掠过护界底弧导星立柱，春夜星光被单镜轻柔导入花溪，伴旅人安稳跨越险滩。',
  lantern: '导星两百六十四颂 · 元宵红灯与云海导星观澜亭平视相望，天上繁星借导光金镜步入灯市，与游人并肩同游。',
  valentine: '导星两百六十四颂 · 玫瑰赤心绽放在拾光长袜双侧导星袜花中央，无论星辰升落何方，单镜总把彼此的光引向心房。',
  dragonboat: '导星两百六十四颂 · 暖金龙舟迎着水平导星金束疾驰，清晰醒目的护界航标助飞桨稳越急流险滩。',
  qixi: '导星两百六十四颂 · 鹊桥星拱经恒星导向镜仪平映于银汉水面，护界星柱柔光相随，让相逢坦途毫无阻隔。',
  midautumn: '导星两百六十四颂 · 中秋皓月借云海导星观澜亭折入轩窗平视之处，伸手便似捧住满轮清辉，护佑阖家安康。',
};

/**
 * 按章节序号或节日代号查询云海恒星导向镜仪观澜亭与长袜袜花两百六十四颂诗篇，兼容数字与前缀格式。
 */
export function getSiderostatPavilionRosetteOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return SIDEROSTAT_PAVILION_ROSETTE_ODES[normalized] || '';
}

const HELIOSTAT_BELFRY_CLASP_CHANTS = {
  'story-0': '定日两百六十五吟 · 天际定日导光星仪钟阁高悬晴穹，拾光灵邮信袋双侧定日包扣映出晨曦，半角极轴镜把破晓暖光恒定送向启程石阶。',
  'story-1': '定日两百六十五吟 · 晶尖定日立柱镇守深渊警示牌基座双侧，皇家蓝钟驱基环精准折入晴昼光束，替书廊旅人早早照清崖畔边界。',
  'story-2': '定日两百六十五吟 · 温室新月与流金半赤纬余角导光环遥相呼应，无论天球东升西转，定日金束始终柔亮地护住花桥边缘。',
  'story-3': '定日两百六十五吟 · 远航轻舟仰望天际定日导光钟阁，极轴恒向镜臂引下笔直金辉，为跨海浮岛点亮永不偏航的灯标。',
  'story-4': '定日两百六十五吟 · 黄金精密齿轮带动赤道定日钟驱，深渊警示牌底座双柱将暖阳折向冰阶，驱散旅途寒雾与暗影。',
  'story-5': '定日两百六十五吟 · 北斗金星与破晓曙光在定日钟阁同轴交汇，拾光信袋包扣金芒熠熠，将凯旋暖晖一路直送圣殿归途。',
  halloween: '定日两百六十五吟 · 琥珀南瓜灯影跳跃在警示牌底座定日立柱上，恒向导光金束穿透奇幻夜雾，让每一步腾跃都稳健安心。',
  thanksgiving: '定日两百六十五吟 · 暖橙秋柱伫立崖畔路标两侧，定日导光星仪把秋日晴阳凝成恒温光带，温润守望整段感恩归程。',
  christmas: '定日两百六十五吟 · 金铃雪塔辉映天际定日钟阁，拾光邮包双侧定日包扣盛满冬阳，雪夜栈道亦洒满和煦暖金。',
  newyear: '定日两百六十五吟 · 绯红新星借定日极轴金镜恒向闪耀，元日第一缕晴光顺着天际钟阁直落人间，岁岁明朗无虞。',
  spring: '定日两百六十五吟 · 粉樱花瓣轻拂深渊警示牌底座定日立柱，春日晴晖经半角镜臂温柔驻留，护佑踏青脚步轻盈越涧。',
  lantern: '定日两百六十五吟 · 元宵红灯与天际定日导光钟阁上下流光相接，拾光信袋包扣衔来满城暖彩，照彻团圆长街。',
  valentine: '定日两百六十五吟 · 玫瑰赤心镶嵌在拾光邮包双侧定日包扣中央，任凭时光流转，定日金镜总将炽热心光恒向投往挚爱身旁。',
  dragonboat: '定日两百六十五吟 · 暖金龙舟沐浴天际定日钟阁折下的盛夏晴光，崖岸定日航标熠熠生辉，助健桨乘风稳渡沧浪。',
  qixi: '定日两百六十五吟 · 鹊桥星拱与定日极轴导光环同频相映，银汉清辉恒定汇聚桥畔，让重逢之路步步澄明。',
  midautumn: '定日两百六十五吟 · 中秋玉轮借天际定日钟阁恒向折入庭前，清辉不随更漏西移，长伴旅人共赏万里婵娟。',
};

/**
 * 按章节序号或节日代号查询天际定日导光星仪钟阁与邮包包扣两百六十五吟诗篇，兼容数字与前缀格式。
 */
export function getHeliostatBelfryClaspChant(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return HELIOSTAT_BELFRY_CLASP_CHANTS[normalized] || '';
}

const ZENITH_SECTOR_TOWER_DROP_SONGS = {
  'story-0': '天顶两百六十六歌 · 云海天顶扇形测星仪穹塔卓立云涛，拾光红围巾奶白流苏双坠轻晃，竖直镜筒直指苍穹正中，以光行差微弧丈量启程晨星。',
  'story-1': '天顶两百六十六歌 · 晶尖天顶立柱悬于旅途路标横梁下缘，皇家蓝铅垂校平环毫厘不差，为书廊岔路标定笔直航向。',
  'story-2': '天顶两百六十六歌 · 温室弯月掠过天顶扇形金弧，花廊微风拂动红巾流苏星坠，夜空最细微的星移亦化作温柔路引。',
  'story-3': '天顶两百六十六歌 · 远航轻舟循着云海天顶穹塔正上方的主星校航，路标横梁双柱在海雾里闪烁明澈星芒。',
  'story-4': '天顶两百六十六歌 · 黄金测微齿弧紧扣天顶铅垂线，冰封驿道上的每座路标横梁都映着精准恒久的天顶金晖。',
  'story-5': '天顶两百六十六歌 · 北斗主星正临天顶穹塔冠顶，拾光红巾流苏坠迎着破晓欢舞，天球经纬与归家坦途在此圆满重合。',
  halloween: '天顶两百六十六歌 · 琥珀南瓜星坠挂上路标横梁两侧，天顶测星金弧穿透奇幻夜幕，替旅人稳稳看清前方欢宴之路。',
  thanksgiving: '天顶两百六十六歌 · 暖橙秋柱点缀旅途路标横梁，云海天顶穹塔将高天澄澈秋星收入镜筒，守护岁暮温情归程。',
  christmas: '天顶两百六十六歌 · 金铃雪塔辉映云海天顶测星穹塔，拾光红围巾流苏双坠缀满暖雪星光，寒夜旅途格外温馨。',
  newyear: '天顶两百六十六歌 · 绯红新星跃上天顶刻度金弧正中，辞旧迎新之际抬头便是满穹吉星正照前程。',
  spring: '天顶两百六十六歌 · 粉樱花影摇曳在路标横梁天顶立柱旁，春风吹起拾光红巾流苏，繁花与天顶春星一路相随。',
  lantern: '天顶两百六十六歌 · 元宵红灯高悬天顶铅垂线下，云海测星穹塔与人间灯海上下垂直相映，灯火万家皆在星辉怀抱。',
  valentine: '天顶两百六十六歌 · 玫瑰赤心轻悬拾光红围巾流苏尾梢，纵使星海浩瀚无垠，天顶镜筒唯独锁定心头最亮那一颗。',
  dragonboat: '天顶两百六十六歌 · 暖金龙舟昂首驶过路标横梁星柱之下，天顶正午晴星指引水道，百舸争流尽显昂扬锋芒。',
  qixi: '天顶两百六十六歌 · 鹊桥星拱横跨天顶织女与牵牛之间，云海天顶扇形金弧记下岁岁不改的银河佳期。',
  midautumn: '天顶两百六十六歌 · 中秋皓月高悬天顶正中，拾光红巾流苏玉坠映满清辉，云海穹塔伴旅人共赴团圆良宵。',
};

/**
 * 按章节序号或节日代号查询云海天顶扇形测星仪穹塔与红巾流苏坠两百六十六歌诗篇，兼容数字与前缀格式。
 */
export function getZenithSectorTowerDropSong(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ZENITH_SECTOR_TOWER_DROP_SONGS[normalized] || '';
}

const PYRHELIOMETER_ROTUNDA_CLASP_ODES = {
  'story-0': '测日两百六十七颂 · 天际直射测日星仪圆殿高踞晴空，拾光栗色长发中段测日发扣迎风微耀，准直长筒凝聚纯粹晨晖，为启程驿道注入温煦能量。',
  'story-1': '测日两百六十七颂 · 晶尖测日立柱守望存档驿站中腰铭牌两侧，皇家蓝准直光阑滤去杂散浮尘，让每处小憩驿站都清澈安宁。',
  'story-2': '测日两百六十七颂 · 温室弯月与流金直射辐照补偿环温柔辉映，花房晴光被悉心收纳，化作旅人休整时的满怀暖意。',
  'story-3': '测日两百六十七颂 · 远洋轻舟驶过存档灯柱，天际测日圆殿投下纯粹笔直的暖金光柱，穿透海雾直抵港湾锚地。',
  'story-4': '测日两百六十七颂 · 黄金补偿齿轮精准校定直射光强，冰雪高塔中的存档驿站因测日双柱而始终暖如春昼。',
  'story-5': '测日两百六十七颂 · 破晓金星与直射晨阳在天际圆殿完美同轴，拾光长发发扣流光溢彩，共庆光明满盈的终点重逢。',
  halloween: '测日两百六十七颂 · 琥珀南瓜光华凝于驿站中腰测日立柱，奇幻夜色里亦有和煦金芒守候每一次安稳存档。',
  thanksgiving: '测日两百六十七颂 · 暖橙秋柱伴随驿站铭牌静立，直射测日星仪采撷丰收暖阳，将醇厚谢意留存在旅途驿亭。',
  christmas: '测日两百六十七颂 · 金铃雪塔与天际测日圆殿遥相辉映，拾光长发测日发扣缀满冬日晴晖，风雪驿站分外温暖。',
  newyear: '测日两百六十七颂 · 绯红新星正对准直测光长筒，新岁头一道纯净朝阳毫无折损地洒满整座出发月台。',
  spring: '测日两百六十七颂 · 粉樱花影轻靠存档驿站中腰测日立柱，春日融融暖光凝于发间，伴随旅人焕然再出发。',
  lantern: '测日两百六十七颂 · 元宵红灯映红驿站铭牌双侧，天际测日圆殿与灯市暖辉交织成片，守望团圆夜的每一程平安。',
  valentine: '测日两百六十七颂 · 玫瑰赤心闪耀在拾光长发双侧测日发扣上，唯有最纯粹无瑕的直射心光，方能跨越云海直抵心间。',
  dragonboat: '测日两百六十七颂 · 暖金龙舟迎着盛夏晴阳竞渡，水驿存档柱上的测日金环盛满骄阳活力，助飞桨一往无前。',
  qixi: '测日两百六十七颂 · 鹊桥星拱沐浴天际圆殿聚拢的澄澈星晖，驿亭微光静静记录银汉两岸相逢的每一刻温情。',
  midautumn: '测日两百六十七颂 · 中秋皓月清辉经准直金筒温柔校准，拾光发间玉扣与驿站灯火同明，长护月下归人。',
};

/**
 * 按章节序号或节日代号查询天际直射测日星仪圆殿与长发发扣两百六十七颂诗篇，兼容数字与前缀格式。
 */
export function getPyrheliometerRotundaClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return PYRHELIOMETER_ROTUNDA_CLASP_ODES[normalized] || '';
}

const BOLOMETER_PAVILION_STUD_VERSES = {
  'story-0': '微热两百六十八辞 · 云海微热测星仪观星亭轻卧晴涛，拾光前臂双侧微热袖扣随挥手闪亮，兰利铂带感知远星一丝微暖，唤醒破晓第一程。',
  'story-1': '微热两百六十八辞 · 晶尖微热立柱守护圣殿出口门柱基座，皇家蓝电桥基环敏锐捕捉通关灵光，提前点亮书廊凯旋门楣。',
  'story-2': '微热两百六十八辞 · 温室弯月散落的柔和余温被流金聚光环悉数珍藏，纵在夜露花径亦能感知出口暖意召唤。',
  'story-3': '微热两百六十八辞 · 远洋轻舟穿越薄雾望见圣殿门柱星芒，云海微热观星亭感应远方灯塔温热脉搏，引航直抵彼岸。',
  'story-4': '微热两百六十八辞 · 黄金检流齿环在冰雪高塔里探得星火微温，门柱双侧微热立柱融化寒霜，敞开温暖通关拱门。',
  'story-5': '微热两百六十八辞 · 漫天繁星的融融暖流汇聚云海微热观星亭，拾光前臂袖扣金晖跃动，与旅人共踏圣殿星毯。',
  halloween: '微热两百六十八辞 · 琥珀南瓜暖焰萦绕圣殿门柱微热立柱，奇幻夜风里每一缕欢笑余温都被星仪温柔记取。',
  thanksgiving: '微热两百六十八辞 · 暖橙秋柱静守归家门柱两侧，微热测星仪感知万家灯火的融融暖意，迎候旅人满载归来。',
  christmas: '微热两百六十八辞 · 金铃雪塔映照云海微热观星亭，拾光双袖微热袖扣在雪夜里散发恒久暖金，风雪再盛亦觉如春。',
  newyear: '微热两百六十八辞 · 绯红新星送来新岁第一缕暖流，圣殿门柱双侧微热立柱齐声绽亮，开门喜迎万象更新。',
  spring: '微热两百六十八辞 · 粉樱花气拂过门柱基座微热立柱，初春大地回暖的细微脉动化作漫天柔光，伴旅人欢欣跨门。',
  lantern: '微热两百六十八辞 · 元宵万盏红灯的暖意与云海微热观星亭同频共振，门庭星毯流光溢彩，共庆团圆良夜。',
  valentine: '微热两百六十八辞 · 玫瑰赤心嵌于拾光前臂双侧微热袖扣，哪怕隔着万里云海，心底最细微的思念热度亦能即时感应。',
  dragonboat: '微热两百六十八辞 · 暖金龙舟挟盛夏热浪冲向凯旋水门，门柱微热星标金芒大盛，见证飞桨夺标时刻。',
  qixi: '微热两百六十八辞 · 鹊桥星拱两端微温相牵，云海微热聚光环感应银河彼岸脉脉柔情，化作门前璀璨星阶。',
  midautumn: '微热两百六十八辞 · 中秋玉轮清辉看似清凉却藏团圆暖意，微热观星亭与拾光袖扣同明，护送旅人步入圆满归门。',
};

/**
 * 按章节序号或节日代号查询云海微热测星仪观星亭与前臂袖扣两百六十八辞诗篇，兼容数字与前缀格式。
 */
export function getBolometerPavilionStudVerse(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return BOLOMETER_PAVILION_STUD_VERSES[normalized] || '';
}

const ACTINOMETER_ARCHWAY_CLASP_HYMNS = {
  'story-0': '光化两百六十九咏 · 天际光化测星仪拱门凌空矗立，拾光小腿暖袜绑带光化绑扣轻盈闪耀，赫歇尔球泡采撷澄澈星辉，将黎明活力注入每盏诗灯。',
  'story-1': '光化两百六十九咏 · 晶尖光化立柱环抱诗灯中腰两侧，皇家蓝计时基环随点亮刹那流光跃动，照彻书廊层层迷障。',
  'story-2': '光化两百六十九咏 · 温室弯月与流金感光星环相映生辉，花间诗灯把夜色光华凝成清透灵韵，唤醒沉睡花蕾。',
  'story-3': '光化两百六十九咏 · 远洋轻舟循着海面诗灯中腰光化星柱前行，天际光化拱门降下纯粹星芒，点亮无垠碧海航路。',
  'story-4': '光化两百六十九咏 · 黄金刻度毛细测光管精准记录星焰涨落，寒夜高塔里的每盏诗灯都在光化双柱守护下炽亮恒明。',
  'story-5': '光化两百六十九咏 · 北斗金星辉映天际光化拱门冠顶，拾光双腿绑扣踏着星光旋舞，万盏诗灯齐明共迎破晓盛典。',
  halloween: '光化两百六十九咏 · 琥珀南瓜灯焰映亮诗灯中腰光化立柱，奇幻星光在玻璃球泡中欢腾跳跃，点缀热闹万圣之夜。',
  thanksgiving: '光化两百六十九咏 · 暖橙秋柱簇拥诗灯中腰，光化测星仪把秋阳与星火融成醇厚金辉，照暖整条感恩长街。',
  christmas: '光化两百六十九咏 · 金铃雪塔辉映天际光化拱门，拾光暖袜光化绑扣踏雪生辉，冬夜诗灯流淌着融融星芒。',
  newyear: '光化两百六十九咏 · 绯红新星激发满格光化星辉，新岁诗灯中腰双柱璀璨齐明，将红火瑞气洒遍双端旅途。',
  spring: '光化两百六十九咏 · 粉樱花瓣轻绕诗灯中腰光化立柱，盎然春光与澄澈星辉交融，催开一路烂漫花海。',
  lantern: '光化两百六十九咏 · 元宵红灯与诗灯中腰光化星柱交相辉映，天际光化拱门俯瞰万家灯市，满城光华如昼。',
  valentine: '光化两百六十九咏 · 玫瑰赤心绽于拾光小腿双侧光化绑扣，每一次心动的璀璨光度都被天际星仪隽永铭记。',
  dragonboat: '光化两百六十九咏 · 暖金龙舟掠过江畔诗灯星标，盛夏炽烈晴光盈满光化金环，助健儿破浪争先。',
  qixi: '光化两百六十九咏 · 鹊桥星拱下诗灯光化双柱柔芒流转，银河两岸万千星辉汇聚一堂，共证良宵重逢。',
  midautumn: '光化两百六十九咏 · 中秋皓月清辉盈满诗灯玻璃球罩，光化拱门与拾光绑扣玉色同明，长伴人间花好月圆。',
};

/**
 * 按章节序号或节日代号查询天际光化测星仪拱门与暖袜绑扣两百六十九咏诗篇，兼容数字与前缀格式。
 */
export function getActinometerArchwayClaspHymn(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ACTINOMETER_ARCHWAY_CLASP_HYMNS[normalized] || '';
}

const CORONAGRAPH_DOME_PIN_CANTICLES = {
  'story-0': '日冕两百七十章 · 云海日冕星仪穹殿高耸晴云之巅，拾光风衣袋盖双侧日冕袋针熠熠生辉，利奥遮光冕环隐去刺目炫光，让华美星冕在晴昼清晰浮现。',
  'story-1': '日冕两百七十章 · 晶尖日冕立柱守在上升风流顶冠两侧，皇家蓝消衍射光阑托起澄明风道，送书廊旅人直跃高台。',
  'story-2': '日冕两百七十章 · 温室新月与流金遮光冕环温柔叠映，花间上升暖风环绕日冕双柱，将旅人轻盈托向高处花廊。',
  'story-3': '日冕两百七十章 · 远洋轻舟乘着海面风流扶摇而上，云海日冕穹殿滤尽海天眩光，为高空航线披上柔和金冕。',
  'story-4': '日冕两百七十章 · 黄金精密冕环锁住高塔上升气流顶界，凛冽冰风化作澄澈金羽光环，稳稳护送旅人登顶。',
  'story-5': '日冕两百七十章 · 破晓金星加冕云海日冕穹殿之巅，拾光风衣袋针流转耀目星冕，两百七十程星旅在晴光中璨然绽放。',
  halloween: '日冕两百七十章 · 琥珀南瓜金冕悬浮在上升风流顶冠双侧，奇幻夜风托起欢快脚步，越过每道高耸浮台。',
  thanksgiving: '日冕两百七十章 · 暖橙秋柱伫立风流冠顶，日冕星仪把秋阳外围最温润的金羽光华披在旅人肩头。',
  christmas: '日冕两百七十章 · 金铃雪塔辉映云海日冕穹殿，拾光风衣袋盖日冕袋针盛满雪夜银冕，暖风送旅人直上琼楼。',
  newyear: '日冕两百七十章 · 绯红新星外绽放一圈璀璨金冕，新岁上升吉风托起双端旅人，扶摇直上万里晴空。',
  spring: '日冕两百七十章 · 粉樱花风旋上风流顶冠日冕立柱，春日柔阳化作花瓣金冕，伴每一次轻跃腾空生姿。',
  lantern: '日冕两百七十章 · 元宵红灯四周漾开温暖光冕，云海日冕穹殿与高空风道灯火相连，满天星冕皆庆团圆。',
  valentine: '日冕两百七十章 · 玫瑰赤心镶于拾光风衣双侧日冕袋针，遮去世间纷繁喧嚣，唯见挚爱身旁那一圈温柔光冕。',
  dragonboat: '日冕两百七十章 · 暖金龙舟借江风扶摇腾跃，风流冠顶日冕星柱金芒四射，映照百舸争流盛景。',
  qixi: '日冕两百七十章 · 鹊桥星拱外笼罩一层澄净银冕，高空暖风轻托相逢衣袂，让银河良宵不染纤尘。',
  midautumn: '日冕两百七十章 · 中秋皓月四周浮起华美月冕，云海穹殿与拾光袋针清辉相应，乘风揽月共度佳辰。',
};

/**
 * 按章节序号或节日代号查询云海日冕星仪穹殿与风衣袋针两百七十章诗篇，兼容数字与前缀格式。
 */
export function getCoronagraphDomePinCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return CORONAGRAPH_DOME_PIN_CANTICLES[normalized] || '';
}

const HELIOSCOPE_BELFRY_BEAD_BALLADS = {
  'story-0': '观日两百七十一歌 · 天际观日棱镜星仪钟阁凌云耸峙，拾光双鬓发束尾梢观日发珠清亮闪烁，赫歇尔楔镜滤出柔和晴晖，让旅人安心仰望破晓朝阳。',
  'story-1': '观日两百七十一歌 · 晶尖观日立柱点亮弹跳蘑菇菌柄中腰，皇家蓝楔镜散热环折射柔和星束，指引书廊高台最佳起跳点。',
  'story-2': '观日两百七十一歌 · 温室弯月与布儒斯特偏振调光金环温润交辉，蘑菇伞下的柔和星芒托起每一次轻快弹跃。',
  'story-3': '观日两百七十一歌 · 远洋轻舟掠过礁岸弹跳浮菇，天际观日钟阁将炽烈海阳化作恬静金晖，照清层层空中踏阶。',
  'story-4': '观日两百七十一歌 · 黄金楔镜齿轮精准调和强弱星芒，冰雪蘑菇菌柄双柱散发温润柔光，助旅人稳跃冰塔天阶。',
  'story-5': '观日两百七十一歌 · 北斗金星与天际观日钟阁交相辉映，拾光鬓梢发珠随腾跃欢鸣，晴空与繁星尽入澄明眼底。',
  halloween: '观日两百七十一歌 · 琥珀南瓜柔芒萦绕弹跳蘑菇菌柄观日立柱，奇幻夜色被楔镜调和得明朗俏皮，弹跃之间惊喜连连。',
  thanksgiving: '观日两百七十一歌 · 暖橙秋柱倚着丰收蘑菇菌柄，观日棱镜星仪筛下醉人秋阳，化作腾空而起时的满怀暖风。',
  christmas: '观日两百七十一歌 · 金铃雪塔映照天际观日钟阁，拾光双鬓观日发珠凝满暖雪柔辉，雪夜蘑菇弹床格外晶莹。',
  newyear: '观日两百七十一歌 · 绯红新星借观日楔镜折射万道柔和瑞彩，新岁第一跃便直上吉星高照的晴朗云霄。',
  spring: '观日两百七十一歌 · 粉樱花影轻拂蘑菇菌柄观日立柱，初春晴阳经棱镜温柔滤洒，化作漫天缤纷花雨。',
  lantern: '观日两百七十一歌 · 元宵红灯辉映天际观日钟阁，蘑菇菌柄双柱与满街灯彩柔和相融，腾跃俯瞰万家团圆。',
  valentine: '观日两百七十一歌 · 玫瑰赤心嵌在拾光双鬓观日发珠中央，再耀眼的光芒经心底棱镜温柔折射，皆化作望向彼此的柔情。',
  dragonboat: '观日两百七十一歌 · 暖金龙舟飞掠水岸弹跳灵菇，天际观日楔镜将盛夏骄阳化作清爽金风，助飞桨凌空冲刺。',
  qixi: '观日两百七十一歌 · 鹊桥星拱下蘑菇菌柄观日双柱柔光盈盈，偏振金环滤尽云雾，让相逢眼波愈发清澈。',
  midautumn: '观日两百七十一歌 · 中秋皓月清辉与天际观日钟阁遥相唱和，拾光鬓珠玉光流转，轻跃如登广寒瑶台。',
};

/**
 * 按章节序号或节日代号查询天际观日棱镜星仪钟阁与双鬓发珠两百七十一歌诗篇，兼容数字与前缀格式。
 */
export function getHelioscopeBelfryBeadBallad(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return HELIOSCOPE_BELFRY_BEAD_BALLADS[normalized] || '';
}

const POLARIMETER_BELVEDERE_PLUME_SONNETS = {
  'story-0': '偏振两百七十二吟 · 云海偏振测星仪望海楼屹立雾海之上，拾光灵翼双侧翼尖偏振翼坠随风轻颤，方解石晶棱辨明漫天散射晴光，指向晨星真源。',
  'story-1': '偏振两百七十二吟 · 晶尖偏振立柱守在机关踏板前缘两角，皇家蓝阿拉戈检偏基环映出机关联动脉络，助书廊解谜一目了然。',
  'story-2': '偏振两百七十二吟 · 温室新月透过尼科尔棱镜金环析出澄净光束，花径踏板前角星芒轻亮，温柔回应旅人足音。',
  'story-3': '偏振两百七十二吟 · 远洋轻舟借云海偏振望海楼穿透浓雾散射，看清天顶太阳真方位，海岛机关踏板应声开启。',
  'story-4': '偏振两百七十二吟 · 黄金偏振刻度齿环滤去冰晶眩目反光，高塔踏板前角双柱稳亮暖金，指引每一步精确踩踏。',
  'story-5': '偏振两百七十二吟 · 破晓金星与云海偏振望海楼同放澄澈光华，拾光灵翼翼坠流光翩跹，万千星束齐聚凯旋长桥。',
  halloween: '偏振两百七十二吟 · 琥珀南瓜星彩在机关踏板前角偏振立柱上跃动，奇幻迷雾中的真实通路被晶棱一一照清。',
  thanksgiving: '偏振两百七十二吟 · 暖橙秋柱静守踏板前缘，偏振测星仪滤出秋日晴空最温润的一束纯光，伴旅人从容前行。',
  christmas: '偏振两百七十二吟 · 金铃雪塔映照云海偏振望海楼，拾光灵翼偏振翼坠掠过雪夜星海，踏板金光温暖如炉火。',
  newyear: '偏振两百七十二吟 · 绯红新星经方解石晶棱绽出双倍瑞彩，新岁踏板前角星柱齐明，步步踏响吉祥宏音。',
  spring: '偏振两百七十二吟 · 粉樱花影轻落机关踏板前角偏振立柱，春光经晶棱温柔梳理，化作花桥前方的清朗路标。',
  lantern: '偏振两百七十二吟 · 元宵红灯万道流光在云海偏振望海楼中井然交汇，踏板星柱与满城灯彩共奏欢歌。',
  valentine: '偏振两百七十二吟 · 玫瑰赤心悬于拾光灵翼双尖偏振翼坠，穿越人海万千折射浮光，唯与同频心意精准共振。',
  dragonboat: '偏振两百七十二吟 · 暖金龙舟破开波光粼粼的江面反光，水闸踏板前角偏振星标格外醒目，助飞舟直越龙门。',
  qixi: '偏振两百七十二吟 · 鹊桥星拱下机关踏板偏振双柱柔辉相映，银河薄雾散尽，唯有两岸真挚星光笔直相连。',
  midautumn: '偏振两百七十二吟 · 中秋皓月清辉经云海偏振望海楼澄澈析出，拾光翼尖玉坠与月华齐舞，护佑良宵步步圆满。',
};

/**
 * 按章节序号或节日代号查询云海偏振测星仪望海楼与灵翼翼坠两百七十二吟诗篇，兼容数字与前缀格式。
 */
export function getPolarimeterBelvederePlumeSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return POLARIMETER_BELVEDERE_PLUME_SONNETS[normalized] || '';
}

const INTERFEROMETER_BRIDGE_PIN_PSALMS = {
  'story-0': '干涉两百七十三咏 · 天际恒星干涉测星仪长桥横跨苍穹，拾光顶冠侧拱干涉冠簪双星交辉，迈克耳孙双臂汇聚等光程晨芒，丈量遥远巨星壮阔星径。',
  'story-1': '干涉两百七十三咏 · 晶尖干涉立柱对称镇守灵幕拱楣上缘，皇家蓝等光程基线环与双灯共鸣，惟有两束星波同相交汇方启锦帷。',
  'story-2': '干涉两百七十三咏 · 温室新月与流金双缝干涉环同频叠印，花廊灵幕两侧光纹明暗井然，迎候心意相通的旅人穿幕而过。',
  'story-3': '干涉两百七十三咏 · 远洋轻舟仰望天际恒星干涉长桥，左右两翼集光镜收拢万里海天星辉，在灵幕门前织就通明航道。',
  'story-4': '干涉两百七十三咏 · 黄金测微合束齿环精确校准毫厘光程差，冰雪高塔灵幕拱楣双柱金光锁合，帷幕应声洞开。',
  'story-5': '干涉两百七十三咏 · 参宿与北极双星之光在天际干涉长桥合而为一，拾光顶冠冠簪璨然生辉，身灵重逢恰似同相星波圆满共振。',
  halloween: '干涉两百七十三咏 · 琥珀南瓜双束灯影在灵幕拱楣干涉立柱间交织，奇幻光纹揭开丝绒帷幕后的惊喜秘境。',
  thanksgiving: '干涉两百七十三咏 · 暖橙秋柱高踞灵幕拱楣，恒星干涉长桥把两路暖阳汇作一束金晖，温情敞开感恩厅堂。',
  christmas: '干涉两百七十三咏 · 金铃雪塔辉映天际干涉长桥，拾光顶冠干涉冠簪映出双倍雪夜星彩，华美灵幕徐徐拉开。',
  newyear: '干涉两百七十三咏 · 绯红新星双翼瑞光在干涉长桥正中合束，新岁帷幕洞开之际，双端共迎气象万千。',
  spring: '干涉两百七十三咏 · 粉樱花风掠过灵幕拱楣干涉双柱，春昼两道晴晖交叠成绚丽花虹，引旅人步入锦绣春园。',
  lantern: '干涉两百七十三咏 · 元宵万盏红灯与天际干涉长桥上下唱和，双侧灯影合束成满街金澜，帷幕内外皆是欢声。',
  valentine: '干涉两百七十三咏 · 玫瑰赤心闪耀在拾光顶冠双侧干涉冠簪，两道跨越星海的目光等程交汇，激起最明亮的相逢条纹。',
  dragonboat: '干涉两百七十三咏 · 暖金龙舟双桨齐发穿过水门灵幕，天际干涉长桥投下笔直金纹，助健儿同心破浪。',
  qixi: '干涉两百七十三咏 · 鹊桥星拱恰似银河之上的恒星干涉长桥，织女牵牛两束星光在桥心合聚，点亮千年佳期。',
  midautumn: '干涉两百七十三咏 · 中秋皓月清辉经干涉双翼温柔合拢，拾光冠簪与灵幕星柱玉色同频，共证天涯此时同明。',
};

/**
 * 按章节序号或节日代号查询天际恒星干涉测星仪长桥与顶冠冠簪两百七十三咏诗篇，兼容数字与前缀格式。
 */
export function getInterferometerBridgePinPsalm(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return INTERFEROMETER_BRIDGE_PIN_PSALMS[normalized] || '';
}

const BLINK_COMPARATOR_PAVILION_BUCKLE_ODES = {
  'story-0': '闪比两百七十四颂 · 云海闪烁比对测星仪观星阁悬临破晓天边，拾光风衣收腰闪比腰扣双翼流辉，两帧星图交替闪现之间，破晓远行星迹跃然眼前。',
  'story-1': '闪比两百七十四颂 · 晶尖闪比立柱对称耸立存档驿站屋脊拱顶，双干版皇家蓝滑台比对昨夜与今晨星影，指引迷途灵光精准归位。',
  'story-2': '闪比两百七十四颂 · 温室新月在双目闪比目镜中轻盈跃动，驿站拱顶金环记录花开前后两帧星移，温柔留存每一刻成长印记。',
  'story-3': '闪比两百七十四颂 · 远洋航舟借云海闪烁比对观星阁辨识巡天暗星，拾光腰侧双扣随海风轻摆，在万千恒星背景里锁定归航灯塔。',
  'story-4': '闪比两百七十四颂 · 黄金快门齿环毫秒切换双帧星历底片，冰雪驿站屋脊闪比双柱金芒交映，毫厘位移亦无所遁形。',
  'story-5': '闪比两百七十四颂 · 昔日离别与今朝重逢两帧星图在观星阁合拍闪耀，拾光收腰闪比星扣璨然同明，见证跨越浩瀚星海的笃定奔赴。',
  halloween: '闪比两百七十四颂 · 琥珀南瓜灯影在存档驿站屋脊闪比立柱间一明一暗，双帧夜空眨眼切换，捉住俏皮掠过天际的奇幻流星。',
  thanksgiving: '闪比两百七十四颂 · 暖橙秋柱伫立驿站拱顶，闪烁比对观星阁叠映春播与秋收两帧晴空，把岁月馈赠悉数珍藏。',
  christmas: '闪比两百七十四颂 · 金铃雪顶辉映云海闪烁比对观星阁，拾光风衣腰畔闪比金扣映亮平安瑞雪，捕捉雪夜悄然降临的礼物星痕。',
  newyear: '闪比两百七十四颂 · 绯红新星在旧岁与新元两帧天图间璨然跃迁，驿站拱顶双柱齐鸣，铭刻辞旧迎新的第一道曙光。',
  spring: '闪比两百七十四颂 · 粉樱花瓣掠过存档驿站屋脊闪比双柱，春宵两帧花影交替轻闪，唤醒满园烂漫生机。',
  lantern: '闪比两百七十四颂 · 元宵红灯与云海闪烁比对观星阁遥相眨眼，万家灯火在双帧星海间流转生姿，照亮团圆归途。',
  valentine: '闪比两百七十四颂 · 玫瑰赤心闪耀拾光收腰双侧闪比腰扣，万千星辰静默不动，唯独两颗相向而行的心星在视野中灼灼跃动。',
  dragonboat: '闪比两百七十四颂 · 暖金龙舟飞驰于江天两帧波光之间，驿站屋脊闪比立柱定格奋楫破浪的飒爽英姿。',
  qixi: '闪比两百七十四颂 · 银河两岸双星经闪烁比对观星阁逐夜校测，织女牵牛跨越光年的相向步履清晰可辨。',
  midautumn: '闪比两百七十四颂 · 中秋玉轮清辉洒满云海观星阁与驿站屋脊，双帧月影盈缺相映，共祝人间月圆常安。',
};

/**
 * 按章节序号或节日代号查询云海闪烁比对测星仪观星阁与收腰闪比腰扣两百七十四颂诗篇，兼容数字与前缀格式。
 */
export function getBlinkComparatorPavilionBuckleOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return BLINK_COMPARATOR_PAVILION_BUCKLE_ODES[normalized] || '';
}

const SPECTROHELIOGRAPH_ROTUNDA_RING_CANTICLES = {
  'story-0': '日像两百七十五章 · 天际单色光日像测星仪圆殿高悬穹顶，拾光双鬓中段日像发环金辉流转，双狭缝同步扫描破晓纯谱晨阳，绘出澄澈壮丽的日珥金轮。',
  'story-1': '日像两百七十五章 · 晶尖日像立柱对称辉映诗灯上檐，皇家蓝准直滑环滤去杂散浮尘，以纯净单色星芒点亮幽邃书廊。',
  'story-2': '日像两百七十五章 · 温室新月与衍射光栅日像金环交相映照，诗灯上檐倾泻纯粹暖金谱线，滋养满室奇花欣然绽放。',
  'story-3': '日像两百七十五章 · 远洋航舟仰望天际单色光日像圆殿，双狭缝穿云破雾锁定海天纯金日轮，为灯塔与帆影校准明亮航向。',
  'story-4': '日像两百七十五章 · 黄金摄谱齿环匀速推进出射狭缝，冰雪高塔诗灯上檐日像双柱毫厘同频，凝练出至纯不渝的破晓金晖。',
  'story-5': '日像两百七十五章 · 漫天华彩经单色光日像圆殿化作最纯粹的一缕重逢金谱，拾光双鬓发环与诗灯齐明，映彻圆满归途。',
  halloween: '日像两百七十五章 · 琥珀南瓜纯色暖光在诗灯上檐日像立柱间跃动，单色谱线勾勒出神秘而欢愉的奇幻夜宴轮廓。',
  thanksgiving: '日像两百七十五章 · 暖橙秋柱高栖诗灯上檐，单色光日像圆殿萃出秋阳最醇厚的一抹金晖，温暖岁末团聚长桌。',
  christmas: '日像两百七十五章 · 金铃雪冠辉映天际日像圆殿，拾光双鬓日像发环折射纯金晨芒，伴随诗灯照亮银装素裹的冬夜。',
  newyear: '日像两百七十五章 · 绯红新星纯谱瑞光自天际日像圆殿倾泻而下，诗灯上檐双柱齐耀，迎候新岁第一轮朝阳喷薄而出。',
  spring: '日像两百七十五章 · 粉樱花影轻拂诗灯上檐日像双柱，单色春晖洗尽寒霭，把柔和花光洒向万里春山。',
  lantern: '日像两百七十五章 · 元宵万盏诗灯上檐日像立柱与天际圆殿同谱共鸣，纯正赤金灯彩汇成璀璨长街。',
  valentine: '日像两百七十五章 · 玫瑰赤心闪耀拾光双鬓中段日像发环，滤去世间纷扰杂色，唯留纯粹炽热的真心光谱彼此照亮。',
  dragonboat: '日像两百七十五章 · 暖金龙舟沐浴单色光日像圆殿投下的纯金烈阳，诗灯上檐金羽振翅，激荡百舸争流的豪情。',
  qixi: '日像两百七十五章 · 鹊桥星辉经天际日像圆殿提纯为清澈银蓝谱线，诗灯双柱遥引两情跨越云汉相逢。',
  midautumn: '日像两百七十五章 · 中秋玉轮与天际单色光日像圆殿交辉，拾光发环与诗灯上檐共沐纯白清辉，人间天上澄明如镜。',
};

/**
 * 按章节序号或节日代号查询天际单色光日像测星仪圆殿与双鬓日像发环两百七十五章诗篇，兼容数字与前缀格式。
 */
export function getSpectroheliographRotundaRingCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return SPECTROHELIOGRAPH_ROTUNDA_RING_CANTICLES[normalized] || '';
}

const NEPHELOMETER_PAVILION_STUD_BALLADS = {
  'story-0': '散射两百七十六谣 · 云海星云散射测光仪观潮亭浮临霞海，拾光双鞋外踝散射鞋钉踏雾生辉，丁达尔金束穿透晨云薄霭，把整片星云化作明亮航标。',
  'story-1': '散射两百七十六谣 · 晶尖散射立柱对称守护圣殿出口拱冠，皇家蓝直角测角环捕捉云雾柔辉，迎引书廊旅人迈向澄明彼岸。',
  'story-2': '散射两百七十六谣 · 温室新月与前向散射光度金环温柔呼应，花雾间流淌的每一缕星芒皆汇聚于圣殿拱门之上。',
  'story-3': '散射两百七十六谣 · 远洋航舟循云海散射观潮亭辨明海雾星晖，拾光足畔星钉轻叩云浪，哪怕薄雾弥漫亦见圣殿通明。',
  'story-4': '散射两百七十六谣 · 黄金正交测光齿环精准计量冰晶星尘辉度，雪塔出口拱冠双柱金芒齐绽，凯旋之门豁然敞开。',
  'story-5': '散射两百七十六谣 · 万里星云散射之光在圣殿出口汇成破晓长虹，拾光双鞋星钉与阿拾步履同频，共赴圆满重逢。',
  halloween: '散射两百七十六谣 · 琥珀南瓜灯彩穿透夜雾在出口拱冠散射立柱间流转，织出梦幻璀璨的糖果星径。',
  thanksgiving: '散射两百七十六谣 · 暖橙秋柱高耸圣殿拱冠，云海散射观潮亭把金秋晨雾染作柔和蜜色，温暖归家脚步。',
  christmas: '散射两百七十六谣 · 金铃雪雾辉映云海散射观潮亭，拾光外踝散射金钉踏雪生光，点亮圣殿门前欢庆盛景。',
  newyear: '散射两百七十六谣 · 绯红新星瑞霭经散射观潮亭化作漫天金霞，出口拱冠双柱齐辉，喜迎新元鸿运当头。',
  spring: '散射两百七十六谣 · 粉樱花雾缭绕圣殿出口拱冠散射双柱，春阳穿雾洒下万点柔金，伴旅人轻快迈入春光。',
  lantern: '散射两百七十六谣 · 元宵灯海薄雾在散射观潮亭下晕染成金色星河，圣殿门庭内外笑语盈盈。',
  valentine: '散射两百七十六谣 · 玫瑰赤心闪耀拾光双鞋外踝散射鞋钉，连缥缈云雾都染上温柔玫金，见证双向奔赴的足迹。',
  dragonboat: '散射两百七十六谣 · 暖金龙舟劈开江天水雾，云海散射观潮亭折射万道金澜，助健儿凯旋冲线。',
  qixi: '散射两百七十六谣 · 银河星云柔光经散射双柱汇聚于鹊桥门楣，薄雾轻纱掩不住两星相逢的璀璨光芒。',
  midautumn: '散射两百七十六谣 · 中秋月晕清辉洒遍云海散射观潮亭与圣殿拱冠，云开雾朗处处处皆是团圆明月。',
};

/**
 * 按章节序号或节日代号查询云海星云散射测光仪观潮亭与外踝散射鞋钉两百七十六谣诗篇，兼容数字与前缀格式。
 */
export function getNephelometerPavilionStudBallad(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return NEPHELOMETER_PAVILION_STUD_BALLADS[normalized] || '';
}

const MICRODENSITOMETER_BELFRY_CLASP_HYMNS = {
  'story-0': '微密两百七十七咏 · 天际微密度测星仪钟阁高耸霄汉，拾光长发下段微密发扣随风流金，微束光劈逐毫扫描星图底片，读出最细微的破晓晨星印记。',
  'story-1': '微密两百七十七咏 · 晶尖微密立柱对称拱卫记忆藏品顶冠，皇家蓝扫描滑台细辨字里星痕，不让任何一段珍贵记忆蒙尘。',
  'story-2': '微密两百七十七咏 · 温室新月与零位光度比对金环遥相唱和，花间记忆藏品两侧微束轻扫，把温柔心绪镌刻得历历分明。',
  'story-3': '微密两百七十七咏 · 远洋航舟仰望天际微密度测星钟阁，毫厘之间辨析暗弱星等梯度，在苍茫海天里绘出清晰星图。',
  'story-4': '微密两百七十七咏 · 黄金测密齿环精密推进参比光劈，冰雪高塔记忆星环顶冠双柱金辉校准，分秒与毫厘皆严丝合缝。',
  'story-5': '微密两百七十七咏 · 旅途点滴微光经天际微密钟阁汇聚成绚烂谱线，拾光发梢星扣与记忆藏品同耀，见证初心始终如一。',
  halloween: '微密两百七十七咏 · 琥珀南瓜微芒在记忆顶冠微密立柱间跳跃，细微灯影亦被镀上欢快的金色糖霜。',
  thanksgiving: '微密两百七十七咏 · 暖橙秋柱守护丰收记忆顶冠，微密度钟阁细数岁月中每一份微小的善意与温暖。',
  christmas: '微密两百七十七咏 · 金铃雪冠辉映天际微密钟阁，拾光长发下段微密金扣闪耀瑞雪星点，珍藏冬夜每一声祝福。',
  newyear: '微密两百七十七咏 · 绯红新星第一缕微光在微密钟阁下清晰显影，记忆星环双柱齐鸣，开启崭新岁序。',
  spring: '微密两百七十七咏 · 粉樱花影轻绕记忆顶冠微密双柱，初春破土的细微芳华皆化作满目春晖。',
  lantern: '微密两百七十七咏 · 元宵万点灯火经天际微密钟阁映照得纤毫毕现，灯影记忆在星海里熠熠生辉。',
  valentine: '微密两百七十七咏 · 玫瑰赤心闪耀拾光长发下段微密发扣，心底最细微的悸动亦在星图谱线上跃然成诗。',
  dragonboat: '微密两百七十七咏 · 暖金龙舟飞溅的每一滴金波皆映入微密钟阁，记忆顶冠金羽见证同舟奋进的荣光。',
  qixi: '微密两百七十七咏 · 银河深处点点微星经微密双柱逐一显影，织就横跨天河的璀璨重逢星路。',
  midautumn: '微密两百七十七咏 · 中秋月华如水漫过天际微密钟阁与记忆星环，纤云微影皆化作澄澈团圆清辉。',
};

/**
 * 按章节序号或节日代号查询天际微密度测星仪钟阁与长发下段微密发扣两百七十七咏诗篇，兼容数字与前缀格式。
 */
export function getMicrodensitometerBelfryClaspHymn(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return MICRODENSITOMETER_BELFRY_CLASP_HYMNS[normalized] || '';
}

const SPECTROPHOTOMETER_DOME_CLASP_SONNETS = {
  'story-0': '分光两百七十八吟 · 云海分光光度测星仪穹殿屹立曙海之上，拾光灵翼中脉分光翼扣振羽流辉，棱镜色散析出破晓七彩能量，精准标定群星光华。',
  'story-1': '分光两百七十八吟 · 晶尖分光立柱对称点缀弹跳蘑菇伞冠，皇家蓝参比光环逐段校测星波亮度，助书廊跃行步步生光。',
  'story-2': '分光两百七十八吟 · 温室新月与波段星等刻度金环交相映彩，蘑菇伞顶绽放柔和金蓝双谱，托起轻盈飞跃的身影。',
  'story-3': '分光两百七十八吟 · 远洋航舟遥望云海分光光度穹殿，蓝白巨星与暖金航灯各归其谱，在海天云浪间铺展明亮梯航。',
  'story-4': '分光两百七十八吟 · 黄金检偏齿环细致平衡各色波段光度，冰雪弹跳伞冠分光双柱金芒齐跃，助旅人腾跃冰峰之巅。',
  'story-5': '分光两百七十八吟 · 万千星彩经分光光度穹殿调和为辉煌晨曦，拾光灵翼翼扣熠熠生辉，托举阿拾直抵破晓终章。',
  halloween: '分光两百七十八吟 · 琥珀南瓜与天蓝星芒在蘑菇伞冠分光立柱间折射绚丽光斑，每一次弹跳都迸发欢快星彩。',
  thanksgiving: '分光两百七十八吟 · 暖橙秋柱高踞弹跳伞冠，云海分光穹殿析出秋阳最丰沛的暖金能量，传递满满谢意。',
  christmas: '分光两百七十八吟 · 金铃雪伞辉映云海分光穹殿，拾光灵翼中脉分光金扣映亮冬夜华彩，轻跃间雪花与金星齐飞。',
  newyear: '分光两百七十八吟 · 绯红新星全波段瑞光在分光穹殿中磅礴盛放，伞冠双柱齐鸣，助旅人昂首跃入锦绣新岁。',
  spring: '分光两百七十八吟 · 粉樱春色洒满蘑菇伞冠分光双柱，分光穹殿将春昼晴光化作柔和彩练，萦绕林间欢跃足音。',
  lantern: '分光两百七十八吟 · 元宵赤金灯彩经云海分光穹殿层层辉映，伞冠星柱流光溢彩，映照满城喜乐团圆。',
  valentine: '分光两百七十八吟 · 玫瑰赤心闪耀拾光灵翼中脉分光翼扣，最炽热的心动波段在星空光度计上恒久满格。',
  dragonboat: '分光两百七十八吟 · 暖金龙舟乘风跃浪，云海分光穹殿折射江天晴日万道金辉，鼓舞百舸争先。',
  qixi: '分光两百七十八吟 · 织女牵牛双星光谱在分光穹殿内交相叠映，蘑菇伞冠星柱搭起轻盈跃入云汉的星梯。',
  midautumn: '分光两百七十八吟 · 中秋皓月清辉经云海分光穹殿化作温润银金双彩，拾光翼扣与伞冠星柱共沐团圆月华。',
};

/**
 * 按章节序号或节日代号查询云海分光光度测星仪穹殿与灵翼中脉分光翼扣两百七十八吟诗篇，兼容数字与前缀格式。
 */
export function getSpectrophotometerDomeClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return SPECTROPHOTOMETER_DOME_CLASP_SONNETS[normalized] || '';
}

const PHOTOHELIOGRAPH_ARCHWAY_PIN_CHANTS = {
  'story-0': '日照两百七十九辞 · 天际太阳照相测星仪拱门雄峙碧霄，拾光灵邮信袋上角日照包针闪耀金辉，瞬时落闸定格破晓第一轮朝阳，将金曦永远珍藏信囊。',
  'story-1': '日照两百七十九辞 · 晶尖日照立柱对称镇守机关踏板后阶，皇家蓝底片匣环定格机关开启瞬间，照亮书廊通幽暗道。',
  'story-2': '日照两百七十九辞 · 温室新月与十字丝日心坐标金环叠映成画，踏板轻落之时，满园盛放的芳华悉数凝作永恒影像。',
  'story-3': '日照两百七十九辞 · 远洋航舟仰望天际太阳照相拱门，每日日轮经纬留影成册，为漂泊海天的邮船定下不变航标。',
  'story-4': '日照两百七十九辞 · 黄金摄日齿环毫秒触发瞬时快门，冰雪高塔踏板后阶双柱金光锁扣，定格破关凯旋一刻。',
  'story-5': '日照两百七十九辞 · 漫长星旅的每一帧晨光在天际日照拱门汇聚成卷，拾光信袋包针璨然闪耀，把重逢笑颜永久封存。',
  halloween: '日照两百七十九辞 · 琥珀南瓜奇幻灯影在踏板后阶日照立柱间定格，留住万圣夜最欢腾的惊喜瞬间。',
  thanksgiving: '日照两百七十九辞 · 暖橙秋柱伫立机关后阶，天际日照拱门拍下金秋暖阳满溢院落的温情画卷。',
  christmas: '日照两百七十九辞 · 金铃雪光映亮天际日照拱门，拾光信袋上角日照金针定格平安夜瑞雪纷飞的暖心时刻。',
  newyear: '日照两百七十九辞 · 绯红新星伴新岁初阳跃上天际日照拱门，踏板双柱金辉闪耀，拍下元日万象更新的壮丽开篇。',
  spring: '日照两百七十九辞 · 粉樱花雨掠过机关踏板后阶日照双柱，春日晴光与飞花一并收入星旅画册。',
  lantern: '日照两百七十九辞 · 元宵万家灯火与天际日照拱门交相辉映，把长街团圆盛景定格为不褪色的金辉。',
  valentine: '日照两百七十九辞 · 玫瑰赤心闪耀拾光信袋上角日照包针，十字金丝精准锁定彼此眼中最明亮的爱意光芒。',
  dragonboat: '日照两百七十九辞 · 暖金龙舟冲线英姿在天际日照拱门下清晰定格，踏板双柱金羽齐振喝彩。',
  qixi: '日照两百七十九辞 · 鹊桥相会星辉经天际日照拱门凝为永恒星图，岁岁年年皆可重温良宵。',
  midautumn: '日照两百七十九辞 · 中秋圆满玉轮定格于天际日照拱门正中，拾光信袋包针与踏板星柱共留人间团圆影。',
};

/**
 * 按章节序号或节日代号查询天际太阳照相测星仪拱门与信袋上角日照包针两百七十九辞诗篇，兼容数字与前缀格式。
 */
export function getPhotoheliographArchwayPinChant(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return PHOTOHELIOGRAPH_ARCHWAY_PIN_CHANTS[normalized] || '';
}

const ASTROGRAPH_BELVEDERE_HAIRPIN_ANTHEMS = {
  'story-0': '天照两百八十颂 · 云海天体照相测星仪望星楼巍立霞端，拾光双鬓上冠天照星簪璨若晨星，双联镜筒摄绘广域全天星图，为两百八十程星旅立下壮阔丰碑。',
  'story-1': '天照两百八十颂 · 晶尖天照立柱对称辉映旅途路标屋脊，皇家蓝双联赤道抱环校合导星与底片，指引书廊每一步前路皆有星图可循。',
  'story-2': '天照两百八十颂 · 温室新月与标准天体测量金环同辉，路标屋脊星柱为花径旅人绘就永不迷途的温柔天图。',
  'story-3': '天照两百八十颂 · 远洋航舟仰望云海天体照相望星楼，浩瀚海天群星经格网底片一一归位，指引帆影直抵破晓港湾。',
  'story-4': '天照两百八十颂 · 黄金导星齿环长夜稳追极星坐标，冰雪高塔路标屋脊天照双柱金芒熠熠，风雪再盛亦路途分明。',
  'story-5': '天照两百八十颂 · 六章山海与十节灯火在云海天体照相望星楼汇成圆满全天星卷，拾光上冠星簪与路标齐耀，共贺两百八十程辉煌相逢。',
  halloween: '天照两百八十颂 · 琥珀南瓜星彩跃上旅途路标屋脊天照立柱，广域星图记录下万圣夜每一处惊喜驿站。',
  thanksgiving: '天照两百八十颂 · 暖橙秋柱高栖路标屋脊，云海天体照相望星楼将丰收平野与漫天繁星同框珍藏。',
  christmas: '天照两百八十颂 · 金铃雪顶辉映云海望星楼，拾光上冠天照金簪点亮冬夜星图，引归人踏雪平安到家。',
  newyear: '天照两百八十颂 · 绯红新星在两百八十版全天星图正中璀璨加冕，路标双柱齐鸣，开启万里鹏程新篇。',
  spring: '天照两百八十颂 · 粉樱花风拂过旅途路标屋脊天照双柱，春夜星图与满山芳菲交相辉映，步步皆是好风光。',
  lantern: '天照两百八十颂 · 元宵灯河与天上星图在云海望星楼上下成双，路标星柱照亮千门万户欢聚长街。',
  valentine: '天照两百八十颂 · 玫瑰赤心闪耀拾光双鬓上冠天照星簪，全天亿万星辰同入画卷，唯将彼此坐标镌于图心。',
  dragonboat: '天照两百八十颂 · 暖金龙舟循路标天照星柱劈波斩浪，云海望星楼俯瞰百舸竞渡的壮阔江天。',
  qixi: '天照两百八十颂 · 银河两岸星宿尽入天体照相广域星图，路标星柱牵引良宵鹊桥跨越云汉。',
  midautumn: '天照两百八十颂 · 中秋皓月与万点繁星共印云海望星楼天图，拾光星簪与路标屋脊共沐清辉，天涯咫尺万里同明。',
};

/**
 * 按章节序号或节日代号查询云海天体照相测星仪望星楼与双鬓上冠天照星簪两百八十颂诗篇，兼容数字与前缀格式。
 */
export function getAstrographBelvedereHairpinAnthem(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ASTROGRAPH_BELVEDERE_HAIRPIN_ANTHEMS[normalized] || '';
}

const RADIOMETER_ROTUNDA_CLASP_ODES = {
  'story-0': '辐射两百八十一歌 · 天际星光辐射测星仪圆殿悬耀云霄，拾光红巾中段辐射巾扣迎风轻旋，石英悬丝四叶风轮感测破晓星压，化无形星辉为澎湃动力。',
  'story-1': '辐射两百八十一歌 · 晶尖辐射立柱对称警戒深渊警示牌屋脊，皇家蓝真空钟罩敏锐捕捉崖畔气流与微光，护佑书廊步履安稳无虞。',
  'story-2': '辐射两百八十一歌 · 温室新月与四叶扭秤偏转金环轻盈共振，每一缕暖金星光拂过花叶，皆推动风轮旋出温柔节拍。',
  'story-3': '辐射两百八十一歌 · 远洋航舟遥望天际星光辐射圆殿，大角与织女的星压余温尽在镜中，在断崖海岬前亮起醒目金标。',
  'story-4': '辐射两百八十一歌 · 黄金扭秤齿环毫厘量测冰原恒星热流，雪崖警示屋脊辐射双柱金芒闪烁，提醒旅人稳跃寒渊。',
  'story-5': '辐射两百八十一歌 · 亿万光年外的恒星辐射推动天际风轮不息流转，拾光红巾巾扣暖芒融融，伴阿拾跨越险阻终迎重逢。',
  halloween: '辐射两百八十一歌 · 琥珀南瓜暖热光流拂动警示屋脊辐射立柱，奇幻夜色里的崖边灯标格外醒目俏皮。',
  thanksgiving: '辐射两百八十一歌 · 暖橙秋柱伫立警示屋脊，星光辐射圆殿汇聚秋日暖流，护送归乡旅人一路平安。',
  christmas: '辐射两百八十一歌 · 金铃雪顶辉映天际辐射圆殿，拾光红巾辐射金扣传递融融星温，冬夜寒风亦化作暖意。',
  newyear: '辐射两百八十一歌 · 绯红新星热力澎湃驱动天际四叶金轮飞旋，警示屋脊双柱齐耀，稳步迈向新岁通途。',
  spring: '辐射两百八十一歌 · 粉樱暖风与春阳辐射同拂警示牌屋脊双柱，花香与金芒伴随旅人轻盈越过山涧。',
  lantern: '辐射两百八十一歌 · 元宵万盏红灯的融融暖意直抵天际辐射圆殿，上下金轮欢快同旋，满城皆是暖春气息。',
  valentine: '辐射两百八十一歌 · 玫瑰赤心闪耀拾光红巾中段辐射巾扣，哪怕隔着真空星海，炽热心意亦能推动彼此星轮旋转。',
  dragonboat: '辐射两百八十一歌 · 暖金龙舟沐浴盛夏烈阳辐射破浪疾驰，岸畔星柱金羽猎猎，护航健儿勇往直前。',
  qixi: '辐射两百八十一歌 · 牛郎织女遥寄的星光暖流令天际辐射金轮微偏相向，在银河崖畔架起安心金桥。',
  midautumn: '辐射两百八十一歌 · 中秋满月柔暖清辉轻推天际辐射风轮，拾光红巾巾扣与警示星柱共沐朗月清光。',
};

/**
 * 按章节序号或节日代号查询天际星光辐射测星仪圆殿与红巾中段辐射巾扣两百八十一歌诗篇，兼容数字与前缀格式。
 */
export function getRadiometerRotundaClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return RADIOMETER_ROTUNDA_CLASP_ODES[normalized] || '';
}

const MAGNETOGRAPH_PAVILION_BADGE_VERSES = {
  'story-0': '磁像两百八十二辞 · 云海恒星磁像测星仪观澜亭静立霞涛，拾光双袖上臂磁像袖徽辉映天风，塞曼裂线金环精准描摹破晓恒星磁脉。',
  'story-1': '磁像两百八十二辞 · 晶尖磁像立柱对称镇守上升风流中腰，皇家蓝电光调制环感应书廊暗涌磁场，托举旅人乘风扶摇。',
  'story-2': '磁像两百八十二辞 · 温室新月与圆偏振分光金环遥相呼应，无形恒星磁力线穿过花穹，牵引风流温柔盘旋。',
  'story-3': '磁像两百八十二辞 · 远洋航舟循云海磁像观澜亭的星磁罗经破浪远行，双柱护航上升暖流，跨越万里沧溟而不迷航。',
  'story-4': '磁像两百八十二辞 · 黄金检偏齿环精密解析极地星冕磁极翻转，雪原上升风流中环双柱金芒熠熠，稳托飞跃冰渊的羽翼。',
  'story-5': '磁像两百八十二辞 · 跨越光年的恒星磁力线在观澜亭穹顶交织成桥，拾光上臂袖徽流金闪耀，引领阿拾乘风重逢于黎明。',
  halloween: '磁像两百八十二辞 · 琥珀南瓜悬耀上升风流中环磁像立柱，奇幻夜风顺着金色磁谱环轻巧旋升，欢笑满溢星夜。',
  thanksgiving: '磁像两百八十二辞 · 暖橙秋柱伫立风流中腰，云海磁像观澜亭校准归雁磁航线，伴随秋风暖流平安抵家。',
  christmas: '磁像两百八十二辞 · 金铃雪顶辉映云海磁像观澜亭，拾光双袖磁像金徽与极光磁弧共舞，点亮冬夜温情归途。',
  newyear: '磁像两百八十二辞 · 绯红新星迸发澎湃星磁极光，风流中环双柱金环齐鸣，托起岁首昂扬腾飞的新愿。',
  spring: '磁像两百八十二辞 · 粉樱乘春风暖流绕过磁像立柱盘旋飞舞，云海观澜亭测绘春分星磁脉动，万物欣欣向荣。',
  lantern: '磁像两百八十二辞 · 元宵红灯顺上升风流冉冉升空，万家灯火与云海磁像金环交相辉映，良宵璀璨如昼。',
  valentine: '磁像两百八十二辞 · 玫瑰赤心镶嵌拾光双袖磁像袖徽，恰似南北磁极跨越星海亦能精准相吸，心意笃定不移。',
  dragonboat: '磁像两百八十二辞 · 暖金龙舟借江畔上升雄风乘势腾跃，磁像星柱金翼舒展，鼓点激昂直指云霄。',
  qixi: '磁像两百八十二辞 · 鹊桥星拱与恒星磁力弧线横跨天河，风流中环双柱轻托流云，护送星夜良缘相会。',
  midautumn: '磁像两百八十二辞 · 玉轮清辉洒满云海磁像测星仪观澜亭，拾光袖徽与风流月柱共沐澄澈银波，团圆安康。',
};

/**
 * 按章节序号或节日代号查询云海恒星磁像测星仪观澜亭与双袖上臂磁像袖徽两百八十二辞诗篇，兼容数字与前缀格式。
 */
export function getMagnetographPavilionBadgeVerse(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return MAGNETOGRAPH_PAVILION_BADGE_VERSES[normalized] || '';
}

const HELIOMICROMETER_BELFRY_CLASP_HYMNS = {
  'story-0': '测微两百八十三咏 · 天际太阳测微星仪钟阁高悬霄汉，拾光风衣下摆双角测微衣扣流金生辉，球面经纬游标将破晓晨光分毫落入星图。',
  'story-1': '测微两百八十三咏 · 晶尖测微立柱对称守护存档驿站飞檐双角，皇家蓝十字丝托环精密标定书廊步点，记录每一步坚实足迹。',
  'story-2': '测微两百八十三咏 · 温室新月与双丝投影刻度金环遥相映照，花影间每一寸细微光斑的位移，皆化作温柔的时光坐标。',
  'story-3': '测微两百八十三咏 · 远洋航舟仰望天际太阳测微钟阁，日面经纬分划校正海天航角，驿站檐角双柱为夜航旅人亮起定标金芒。',
  'story-4': '测微两百八十三咏 · 黄金游标齿环毫厘锁定冰原日缘偏角，雪驿飞檐测微双柱熠熠生辉，在风雪旅途中锚定温暖归宿。',
  'story-5': '测微两百八十三咏 · 万里星程的每一分微光都被太阳测微钟阁悉心镌刻，拾光衣摆金扣随风轻扬，见证阿拾跨越星海终抵黎明。',
  halloween: '测微两百八十三咏 · 琥珀南瓜缀亮驿站下檐测微立柱，奇幻夜色里的金色十字游标妙趣横生，照亮糖果驿站前庭。',
  thanksgiving: '测微两百八十三咏 · 暖橙秋柱伫立驿站檐角，天际测微钟阁细数岁末点滴馈赠，将每一份感恩暖意珍藏心间。',
  christmas: '测微两百八十三咏 · 金铃雪顶辉映天际太阳测微钟阁，拾光衣摆测微金扣映亮松雪驿站，冬夜星火温暖分明。',
  newyear: '测微两百八十三咏 · 绯红新星跃上测微钟阁球面天顶，驿站檐角双柱金环齐耀，以毫厘不差的崭新刻度迎接元日朝阳。',
  spring: '测微两百八十三咏 · 粉樱轻拂驿站飞檐测微立柱，天际游标金环量出春阳渐暖的每一寸生机，花满星途。',
  lantern: '测微两百八十三咏 · 元宵红灯与天际球面投影金环同放华彩，驿站下檐双柱灯影绰约，照见团圆笑语盈盈。',
  valentine: '测微两百八十三咏 · 玫瑰赤心闪耀拾光衣摆双角测微衣扣，纵隔浩瀚星穹，两心相印的经纬坐标始终分毫不差。',
  dragonboat: '测微两百八十三咏 · 暖金龙舟掠过江畔驿站飞檐，太阳测微钟阁金翼迎阳舒展，定格竞渡夺标的高光瞬间。',
  qixi: '测微两百八十三咏 · 鹊桥星拱与测微经纬金弧交汇天河，驿站檐角双柱静守良宵，见证分秒不负的星夜重逢。',
  midautumn: '测微两百八十三咏 · 中秋满月清辉盈满天际测微星仪钟阁，拾光下摆衣扣与驿站月柱共沐银辉，万家灯火澄明圆满。',
};

/**
 * 按章节序号或节日代号查询天际太阳测微星仪钟阁与风衣下摆测微衣扣两百八十三咏诗篇，兼容数字与前缀格式。
 */
export function getHeliomicrometerBelfryClaspHymn(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return HELIOMICROMETER_BELFRY_CLASP_HYMNS[normalized] || '';
}

const PYRGEOMETER_BELVEDERE_BADGE_CANTICLES = {
  'story-0': '长波两百八十四章 · 云海长波夜空测星仪观夜阁静卧星涛，拾光双靴靴筒外侧长波靴徽步步生辉，热电堆金环悄然感知破晓前夜空的柔和余温。',
  'story-1': '长波两百八十四章 · 晶尖长波立柱对称拱卫诗灯下檐台沿，皇家蓝补偿托环倾听书廊静夜的微热呼吸，点亮求索长路。',
  'story-2': '长波两百八十四章 · 温室新月与硅罩视场金环默契应和，花叶在晴夜散逸的融融暖波，化作守护萌芽的温润星纱。',
  'story-3': '长波两百八十四章 · 远洋航舟循云海观夜阁测绘的晴夜辐射通透度扬帆，诗灯下檐双柱金芒穿透夜雾，指引海平线彼岸。',
  'story-4': '长波两百八十四章 · 黄金热补偿齿环精准计量极夜穹苍的净辐射流，冰原诗灯下檐长波双柱暖意长明，驱散凛冽霜寒。',
  'story-5': '长波两百八十四章 · 漫长黑夜亦藏着群星与大地互赠的长波暖意，拾光靴筒金徽伴阿拾踏过星夜，迎向破晓重逢。',
  halloween: '长波两百八十四章 · 琥珀南瓜暖融融映亮诗灯下檐长波立柱，秋夜微凉里满是糖果与灯火烘出的欢快热流。',
  thanksgiving: '长波两百八十四章 · 暖橙秋柱静立诗灯台沿，云海观夜阁收集深秋夜空的温情余晖，守护阖家围炉的暖夜。',
  christmas: '长波两百八十四章 · 金铃雪顶辉映云海长波观夜阁，拾光双靴长波金徽踏雪留温，令冬夜每一步皆暖意融融。',
  newyear: '长波两百八十四章 · 绯红新星在澄澈晴夜释放蓬勃暖波，诗灯下檐双柱金环齐亮，照彻辞旧迎新的锦绣星途。',
  spring: '长波两百八十四章 · 粉樱伴春夜地气回暖轻舞诗灯下檐，观夜阁金环感知大地苏醒的脉脉温热，春意盎然。',
  lantern: '长波两百八十四章 · 元宵千灯融汇的暖热长波直上云海观夜阁，诗灯上下檐金柱交辉，灯月同明暖彻良宵。',
  valentine: '长波两百八十四章 · 玫瑰赤心闪耀拾光靴筒外侧长波靴徽，纵在静谧深宵，心底奔涌的暖流亦能跨越云海彼此相感。',
  dragonboat: '长波两百八十四章 · 暖金龙舟披夏夜江风余温奋楫向前，诗灯下檐星柱金翼熠熠，映照江天万里豪情。',
  qixi: '长波两百八十四章 · 鹊桥星拱横跨澄明晴夜天河，长波观夜阁测得今宵云散天清，正宜星河两岸久别相逢。',
  midautumn: '长波两百八十四章 · 朗月清辉与大地秋夜余温在云海观夜阁温柔交融，拾光靴徽与诗灯月柱共守人间团圆。',
};

/**
 * 按章节序号或节日代号查询云海长波夜空测星仪观夜阁与双靴外侧长波靴徽两百八十四章诗篇，兼容数字与前缀格式。
 */
export function getPyrgeometerBelvedereBadgeCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return PYRGEOMETER_BELVEDERE_BADGE_CANTICLES[normalized] || '';
}

const AETHRIOSCOPE_ROTUNDA_CLASP_SONNETS = {
  'story-0': '晴空两百八十五吟 · 天际晴空温差测星仪圆殿高耸澄穹，拾光披肩下缘晴空披扣映霞生辉，莱斯利抛物金碗敏锐辨出破晓前云散天清的吉兆。',
  'story-1': '晴空两百八十五吟 · 晶尖晴空立柱对称伫立圣殿出口侧阶，皇家蓝差分U管测得高空纤云尽散，敞开书廊通往星海的大门。',
  'story-2': '晴空两百八十五吟 · 温室新月与焦点气球差分金环遥相辉映，薄雾消融后的清朗天顶令花穹星光愈发晶莹透亮。',
  'story-3': '晴空两百八十五吟 · 远洋航舟望见天际晴空圆殿金芒朗照，海雾尽退、万里无云，圣殿侧阶双柱迎接凯旋归帆。',
  'story-4': '晴空两百八十五吟 · 黄金差分齿环精准捕获极地寒穹澄澈度，雪域圣殿出口侧阶双柱熠熠闪耀，礼赞穿越风雪的勇者。',
  'story-5': '晴空两百八十五吟 · 当天顶最后一缕阴霾散尽，晴空测星仪圆殿与拾光披肩金扣同放光明，圣殿门开终迎破晓重逢。',
  halloween: '晴空两百八十五吟 · 琥珀南瓜点亮圣殿出口侧阶晴空立柱，秋高气爽的澄澈星夜里满是奇幻欢歌。',
  thanksgiving: '晴空两百八十五吟 · 暖橙秋柱静守圣殿侧阶，天际晴空圆殿映出万里晴秋，护送丰收喜悦抵达终点。',
  christmas: '晴空两百八十五吟 · 金铃雪顶辉映天际晴空圆殿，拾光披肩晴空金扣在雪霁初晴的冬夜格外璀璨夺目。',
  newyear: '晴空两百八十五吟 · 绯红新星升起于一碧如洗的新岁天顶，圣殿侧阶双柱金环齐耀，开启万里晴空新征程。',
  spring: '晴空两百八十五吟 · 粉樱沐浴雨后初晴的澄明春空，圣殿侧阶晴空立柱花影摇曳，春风得意马蹄疾。',
  lantern: '晴空两百八十五吟 · 元宵碧空万里无云，天际抛物金碗聚拢满天星月与人间灯彩，圣殿门前喜气洋洋。',
  valentine: '晴空两百八十五吟 · 玫瑰赤心镶嵌拾光披肩下缘晴空披扣，澄明如洗的真心毫无阴翳，在星光下坦荡相映。',
  dragonboat: '晴空两百八十五吟 · 暖金龙舟在朗朗晴空下冲刺夺锦，圣殿出口侧阶星柱金翼高扬，喝彩声震云霄。',
  qixi: '晴空两百八十五吟 · 晴空圆殿测得今宵银河纤云不染，圣殿侧阶双柱搭起澄澈星阶，见证牛郎织女欣然相会。',
  midautumn: '晴空两百八十五吟 · 中秋万里碧霄无片云遮月，天际晴空圆殿与拾光披扣共沐皎洁冰轮，人月两团圆。',
};

/**
 * 按章节序号或节日代号查询天际晴空温差测星仪圆殿与披肩下缘晴空披扣两百八十五吟诗篇，兼容数字与前缀格式。
 */
export function getAethrioscopeRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return AETHRIOSCOPE_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const CYANOMETER_PAVILION_CLASP_ODES = {
  'story-0': '蔚蓝两百八十六颂 · 云海天穹蔚蓝度测天仪观海亭伫立碧波之上，拾光百褶裙摆外侧蔚蓝裙扣随步流金，五十三阶比色环定格破晓天穹最澄澈的深蓝。',
  'story-1': '蔚蓝两百八十六颂 · 晶尖蔚蓝立柱对称托起记忆藏品下座，皇家蓝普鲁士比色环映澈书廊高窗苍穹，珍藏每一段清朗回忆。',
  'story-2': '蔚蓝两百八十六颂 · 温室新月与五十三格游标金环交相辉映，琉璃穹顶外的万里碧空将嫩芽衬得愈发金灿动人。',
  'story-3': '蔚蓝两百八十六颂 · 远洋航舟对照云海观海亭的天顶蔚蓝阶数辨识晴岚，记忆底座双柱金光闪耀，海天一色浩瀚无垠。',
  'story-4': '蔚蓝两百八十六颂 · 黄金校色齿环标定高山雪原最纯粹的第零阶极地深蓝，记忆藏品底座双柱熠熠生辉，铭刻冰雪奇遇。',
  'story-5': '蔚蓝两百八十六颂 · 从深宵靛蓝直抵破晓金曦，五十三阶天色流转尽归云海观海亭，拾光裙扣摇曳相伴阿拾重逢。',
  halloween: '蔚蓝两百八十六颂 · 琥珀南瓜映亮记忆底座蔚蓝立柱，深邃靛蓝的奇幻夜幕下星光与南瓜灯分外鲜明。',
  thanksgiving: '蔚蓝两百八十六颂 · 暖橙秋柱拱卫记忆星环下座，秋日高远湛蓝的天穹与暖金丰收色交织成温馨画卷。',
  christmas: '蔚蓝两百八十六颂 · 金铃雪顶辉映云海蔚蓝观海亭，拾光裙摆蔚蓝金扣与皇家蓝冬夜晴空相映成趣。',
  newyear: '蔚蓝两百八十六颂 · 绯红新星在澄蓝如洗的元日天穹熠熠闪耀，记忆底座双柱金环齐鸣，珍藏新年第一抹晴色。',
  spring: '蔚蓝两百八十六颂 · 粉樱在浅蔚春空下轻拂记忆底座立柱，云海观海亭录得春和景明的温柔天色。',
  lantern: '蔚蓝两百八十六颂 · 元宵夜空呈深邃宝蓝，衬得万家红灯与记忆星环愈发璀璨夺目，流光溢彩。',
  valentine: '蔚蓝两百八十六颂 · 玫瑰赤心点缀拾光百褶裙摆蔚蓝裙扣，湛蓝星海作证，赤诚心意永不褪色。',
  dragonboat: '蔚蓝两百八十六颂 · 暖金龙舟竞渡于盛夏晴蓝江天之间，记忆底座星柱金翼高展，定格碧水蓝天壮阔时刻。',
  qixi: '蔚蓝两百八十六颂 · 鹊桥星拱横跨深蓝澄澈的七夕天河，观海亭五十三阶蓝谱化作重逢夜最浪漫的底色。',
  midautumn: '蔚蓝两百八十六颂 · 中秋澄蓝夜空托起皓洁玉轮，拾光裙扣与记忆底座月柱共沐万里碧霄清辉。',
};

/**
 * 按章节序号或节日代号查询云海天穹蔚蓝度测天仪观海亭与百褶裙摆蔚蓝裙扣两百八十六颂诗篇，兼容数字与前缀格式。
 */
export function getCyanometerPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return CYANOMETER_PAVILION_CLASP_ODES[normalized] || '';
}

const DIAPHANOMETER_ARCHWAY_CLASP_CHANTS = {
  'story-0': '透光两百八十七辞 · 天际大气透光度测天仪拱门清朗卓立，拾光灵邮信袋下角透光包扣晶莹生辉，同心消光金环量尽破晓天风万里通透。',
  'story-1': '透光两百八十七辞 · 晶尖透光立柱对称跃动于弹跳蘑菇伞缘，皇家蓝澄空靶环映照高空尘埃尽涤，每一次腾跃皆视野开阔。',
  'story-2': '透光两百八十七辞 · 温室新月与透光消隐游标金环交相映澈，清透空气令每一束穿过琉璃穹顶的星光都纯净无瑕。',
  'story-3': '透光两百八十七辞 · 远洋航舟凭天际透光拱门测算海平线极目视程，蘑菇伞缘双柱金芒跃闪，海天澄明一览无余。',
  'story-4': '透光两百八十七辞 · 黄金测距齿环标定高山寒穹百里能见度，雪原弹跳蘑菇伞缘双柱熠熠，助旅人看清远峰星标。',
  'story-5': '透光两百八十七辞 · 万里层云澄澈通明，天际透光拱门与拾光信袋包扣遥相辉映，阿拾一眼望见黎明彼岸的重逢。',
  halloween: '透光两百八十七辞 · 琥珀南瓜缀亮蘑菇伞缘透光立柱，清透秋夜里远近南瓜灯火皆历历在目，欢跃不停。',
  thanksgiving: '透光两百八十七辞 · 暖橙秋柱伫立蘑菇伞缘，天际透光拱门映出秋高气爽的澄澈视界，归家灯火遥遥可见。',
  christmas: '透光两百八十七辞 · 金铃雪顶辉映天际透光拱门，拾光信袋下角金扣在凛冽清透的冬夜闪耀温暖邮光。',
  newyear: '透光两百八十七辞 · 绯红新星穿透一尘不染的新岁长空，蘑菇伞缘双柱金环齐鸣，跃向清朗开阔的新年。',
  spring: '透光两百八十七辞 · 粉樱伴雨后新晴的通透春气轻舞蘑菇伞缘，天际拱门金环映见远山含笑。',
  lantern: '透光两百八十七辞 · 元宵夜气澄明透亮，十里长街灯火直透天际拱门，蘑菇伞缘双柱随欢笑轻盈弹跃。',
  valentine: '透光两百八十七辞 · 玫瑰赤心闪耀拾光灵邮信袋下角透光包扣，真挚情书清澈透明，跨越星穹一眼读懂。',
  dragonboat: '透光两百八十七辞 · 暖金龙舟在碧空澄澈的江面破浪飞驰，蘑菇伞缘星柱金翼舒展，远岸锦标清晰在望。',
  qixi: '透光两百八十七辞 · 天际透光拱门测得今宵银河能见度满分，颗颗星辰晶莹可数，照亮鹊桥重逢路。',
  midautumn: '透光两百八十七辞 · 中秋玉宇琼楼纤尘不染，天际透光拱门与拾光信袋包扣共沐万里澄明月色。',
};

/**
 * 按章节序号或节日代号查询天际大气透光度测天仪拱门与灵邮信袋下角透光包扣两百八十七辞诗篇，兼容数字与前缀格式。
 */
export function getDiaphanometerArchwayClaspChant(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return DIAPHANOMETER_ARCHWAY_CLASP_CHANTS[normalized] || '';
}

const DROSOMETER_PAVILION_STUD_BALLADS = {
  'story-0': '夜露两百八十八谣 · 云海夜露凝星仪观露亭静立晨云，拾光双耳上廓夜露耳钉凝珠映日，威尔斯集露金环将破晓前最后一滴星露化为清朗晨曦。',
  'story-1': '夜露两百八十八谣 · 晶尖夜露立柱对称守护机关踏板侧阶，皇家蓝微重悬丝感知每一次轻盈落足，开启书廊星门。',
  'story-2': '夜露两百八十八谣 · 温室新月与毫克凝露游标金环晶莹相映，晴夜花瓣凝结的甘露滋养金色萌芽悄然舒展。',
  'story-3': '夜露两百八十八谣 · 远洋航舟望见云海观露亭凝珠闪耀，知是无风无浪的安稳晴宵，踏板侧阶双柱金芒引航。',
  'story-4': '夜露两百八十八谣 · 黄金凝华齿环细测高山霜露结晶速率，雪原机关踏板侧阶双柱清辉熠熠，印证晴朗无暴雪的吉夜。',
  'story-5': '夜露两百八十八谣 · 点滴星露汇聚成璀璨银河倒影，拾光耳畔夜露金钉熠熠闪亮，伴阿拾踏响机关终迎黎明重逢。',
  halloween: '夜露两百八十八谣 · 琥珀南瓜悬耀踏板侧阶夜露立柱，清秋夜露映着南瓜暖光宛如满地金色糖珠。',
  thanksgiving: '夜露两百八十八谣 · 暖橙秋柱伫立踏板侧阶，云海观露亭铭记秋夜白露滋润万物的丰收恩泽。',
  christmas: '夜露两百八十八谣 · 金铃雪顶辉映云海夜露观露亭，拾光双耳夜露金钉与晶莹冰晶交相闪烁。',
  newyear: '夜露两百八十八谣 · 绯红新星映照元旦清晨第一滴瑞露，踏板侧阶双柱金环齐鸣，步步生辉迎新春。',
  spring: '夜露两百八十八谣 · 粉樱花瓣轻托晶莹春露，踏板侧阶夜露立柱沐浴朝晖，生机满溢星途。',
  lantern: '夜露两百八十八谣 · 元宵春夜微露初凝，千万盏红灯倒映在观露亭珠盘之中，满目流金璀璨。',
  valentine: '夜露两百八十八谣 · 玫瑰赤心闪耀拾光双耳上廓夜露耳钉，恰如玫瑰花瓣上的晨露纯净晶莹，真心昭昭。',
  dragonboat: '夜露两百八十八谣 · 暖金龙舟披仲夏江畔晨露挥桨起航，踏板侧阶星柱金翼迎朝阳熠熠生辉。',
  qixi: '夜露两百八十八谣 · 金风玉露一相逢，云海观露亭与鹊桥星拱共证人间天上最清澈的星夜良缘。',
  midautumn: '夜露两百八十八谣 · 中秋白露团珠映满月，拾光耳畔夜露耳钉与踏板月柱共沐澄澈清辉。',
};

/**
 * 按章节序号或节日代号查询云海夜露凝星仪观露亭与双耳上廓夜露耳钉两百八十八谣诗篇，兼容数字与前缀格式。
 */
export function getDrosometerPavilionStudBallad(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return DROSOMETER_PAVILION_STUD_BALLADS[normalized] || '';
}

const ATMOMETER_BELFRY_BUCKLE_PSALMS = {
  'story-0': '蒸散两百八十九咏 · 天际云雾蒸散测天仪钟阁悬立晴霄，拾光双膝外侧蒸散护扣步履生风，莱斯利陶球金环见证晨雾消融为破晓清风。',
  'story-1': '蒸散两百八十九咏 · 晶尖蒸散立柱对称拱卫旅途路标下檐，皇家蓝毛细标尺感应山岚散尽，清晰指明书廊前路。',
  'story-2': '蒸散两百八十九咏 · 温室新月与蒸散通量游标金环温和共振，花叶蒸腾的水汽化作润泽星云，守护新芽茁壮。',
  'story-3': '蒸散两百八十九咏 · 远洋航舟观天际蒸散钟阁辨知海雾升散，旅途路标下檐双柱金芒朗照，海风飒爽航道坦荡。',
  'story-4': '蒸散两百八十九咏 · 黄金毛细齿环精确测定高山雪雾升华速率，冰原路标下檐双柱熠熠生辉，指引跨越雪岭的捷径。',
  'story-5': '蒸散两百八十九咏 · 迷雾终随朝阳蒸散无踪，天际钟阁与拾光膝畔金扣熠熠同行，伴阿拾奔向重逢终点。',
  halloween: '蒸散两百八十九咏 · 琥珀南瓜点亮路标下檐蒸散立柱，薄雾轻散后的奇幻街巷灯火分明，欢声笑语不断。',
  thanksgiving: '蒸散两百八十九咏 · 暖橙秋柱伫立路标下檐，晨霭散去显出金秋归途，天际蒸散钟阁护送旅人团聚。',
  christmas: '蒸散两百八十九咏 · 金铃雪顶辉映天际蒸散钟阁，拾光双膝蒸散金扣踏雪轻跃，冬雾消散星光满路。',
  newyear: '蒸散两百八十九咏 · 绯红新星伴元日朝霞驱散残雾，路标下檐双柱金环齐鸣，昂首阔步迈入新岁。',
  spring: '蒸散两百八十九咏 · 粉樱在春雾初散的暖风中轻拂路标下檐，天际钟阁金环记录春回大地的清润气息。',
  lantern: '蒸散两百八十九咏 · 元宵薄霭随暖风轻散，路标下檐双柱与满街花灯交相辉映，游人如织笑语欢。',
  valentine: '蒸散两百八十九咏 · 玫瑰赤心闪耀拾光双膝外侧蒸散护扣，拨云见日的心意坚定明朗，奔赴星海相约。',
  dragonboat: '蒸散两百八十九咏 · 暖金龙舟冲破江面晨雾疾驰向前，路标下檐星柱金翼猎猎，晴江万里任纵横。',
  qixi: '蒸散两百八十九咏 · 天际蒸散钟阁见证银河云雾尽散，路标下檐双柱点亮星津，指引良宵鹊桥相会。',
  midautumn: '蒸散两百八十九咏 · 中秋暮云散尽皓月当空，拾光膝畔护扣与路标月柱共沐澄明秋辉，千里共婵娟。',
};

/**
 * 按章节序号或节日代号查询天际云雾蒸散测天仪钟阁与双膝外侧蒸散护扣两百八十九咏诗篇，兼容数字与前缀格式。
 */
export function getAtmometerBelfryBucklePsalm(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ATMOMETER_BELFRY_BUCKLE_PSALMS[normalized] || '';
}

const ERIOMETER_DOME_PIN_ANTHEMS = {
  'story-0': '衍射两百九十颂 · 云海星冕衍射测微仪望星穹阁矗立霞涛，拾光灵翼外梢衍射翼簪流光溢彩，托马斯·扬环孔金圈测绘破晓星冕第一道璀璨华环。',
  'story-1': '衍射两百九十颂 · 晶尖衍射立柱对称拱卫灵幕侧柱上段，皇家蓝滑轨标尺解析微光衍射纹路，轻启书廊智慧帷幕。',
  'story-2': '衍射两百九十颂 · 温室新月与同心衍射华环测微金圈温柔交叠，朝雾微滴将晨星光束幻化为层层暖金光晕。',
  'story-3': '衍射两百九十颂 · 远洋航舟观云海望星穹阁的月华环径预判晴风，灵幕侧柱双标闪耀，护佑航程万里顺遂。',
  'story-4': '衍射两百九十颂 · 黄金针孔测径齿环精量冰晶星冕外环张角，雪域灵幕侧柱双柱金辉凛然，见证破冰前行的壮举。',
  'story-5': '衍射两百九十颂 · 两百九十版星途光华汇聚成同心金冕，拾光灵翼翼簪振羽生辉，伴阿拾穿过灵幕迎来黎明重逢。',
  halloween: '衍射两百九十颂 · 琥珀南瓜悬耀灵幕侧柱衍射立柱，薄雾中的南瓜灯晕开圈圈暖金星冕，奇幻迷人。',
  thanksgiving: '衍射两百九十颂 · 暖橙秋柱伫立灵幕侧柱，云海望星穹阁将丰收烛火化作温暖同心光环，护佑团圆。',
  christmas: '衍射两百九十颂 · 金铃雪顶辉映云海星冕望星穹阁，拾光灵翼外梢金簪披冰晶光环翩然伴飞。',
  newyear: '衍射两百九十颂 · 绯红新星绽放壮丽多层金色衍射星冕，灵幕侧柱双柱齐鸣，礼赞整十里程碑新篇。',
  spring: '衍射两百九十颂 · 粉樱伴春云华环轻舞灵幕侧柱，云海望星穹阁映出春光融融的金色花晕。',
  lantern: '衍射两百九十颂 · 元宵皓月周畔浮起柔美金色月华环，灵幕侧柱双柱与万盏红灯同放光明。',
  valentine: '衍射两百九十颂 · 玫瑰赤心闪耀拾光灵翼外梢衍射翼簪，两道心光交汇衍射出永不消散的璀璨金环。',
  dragonboat: '衍射两百九十颂 · 暖金龙舟披江天日华金环乘风破浪，灵幕侧柱星柱金翼高扬，气势如虹。',
  qixi: '衍射两百九十颂 · 织女牛郎星辉穿透云纱化作双层金色星冕，灵幕轻启迎接银河佳期。',
  midautumn: '衍射两百九十颂 · 中秋圆月外绕瑞彩金华环，云海望星穹阁与拾光翼簪共沐团圆清辉。',
};

/**
 * 按章节序号或节日代号查询云海星冕衍射测微仪望星穹阁与灵翼外梢衍射翼簪两百九十颂诗篇，兼容数字与前缀格式。
 */
export function getEriometerDomePinAnthem(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ERIOMETER_DOME_PIN_ANTHEMS[normalized] || '';
}

const KONISCOPE_ROTUNDA_DROP_VERSES = {
  'story-0': '霞彩两百九十一歌 · 天际凝结核霞彩测天仪圆殿凌空映日，拾光红巾尾摆霞彩巾坠迎风摇曳，艾特肯云室金环捕捉破晓第一抹绚烂曙霞。',
  'story-1': '霞彩两百九十一歌 · 晶尖霞彩立柱对称守望深渊警示牌下檐，皇家蓝云室托环映出高空清净天色，提醒书廊旅人稳步腾跃。',
  'story-2': '霞彩两百九十一歌 · 温室新月与暮曙色阶干涉金环流光互映，花雾凝华折射出暖金与湛蓝交织的梦幻晨光。',
  'story-3': '霞彩两百九十一歌 · 远洋航舟观天际霞彩圆殿辨识朝暮晴霞，海崖警示牌下檐双柱金辉醒目，护佑航道安澜。',
  'story-4': '霞彩两百九十一歌 · 黄金色阶齿环测得冰原高空一尘不染的纯净度，雪崖警示牌下檐双柱金芒凛冽，指明飞跃冰渊的起跳点。',
  'story-5': '霞彩两百九十一歌 · 漫天金红曙霞盈满天际霞彩圆殿，拾光红巾尾摆巾坠熠熠飞扬，伴阿拾跃过最后一道深渊迎来重逢。',
  halloween: '霞彩两百九十一歌 · 琥珀南瓜映亮警示牌下檐霞彩立柱，晚霞余晖与南瓜灯火把奇幻夜空染成温暖橘金。',
  thanksgiving: '霞彩两百九十一歌 · 暖橙秋柱伫立警示牌下檐，天际霞彩圆殿盛满深秋绚丽晚霞，照亮温馨归家路。',
  christmas: '霞彩两百九十一歌 · 金铃雪顶辉映天际霞彩圆殿，拾光红巾尾摆金坠在清净雪夜闪耀纯净微光。',
  newyear: '霞彩两百九十一歌 · 绯红新星伴元旦第一道朝霞喷薄而出，警示牌下檐双柱金环齐鸣，跃向锦绣新岁。',
  spring: '霞彩两百九十一歌 · 粉樱与春晓红霞相映成趣，警示牌下檐霞彩立柱沐浴春风，步步繁花似锦。',
  lantern: '霞彩两百九十一歌 · 元宵晚霞未散华灯已上，天际霞彩圆殿与万家灯彩连成一片璀璨金海。',
  valentine: '霞彩两百九十一歌 · 玫瑰赤心缀于拾光红巾尾摆霞彩巾坠，如暮色里最炽热的绯霞，映照两心滚烫。',
  dragonboat: '霞彩两百九十一歌 · 暖金龙舟披朝霞万道飞桨竞渡，江崖警示牌下檐星柱金翼熠熠生辉。',
  qixi: '霞彩两百九十一歌 · 七夕暮霞散作满天星桥，天际霞彩圆殿映证云净天空，静候银河相会。',
  midautumn: '霞彩两百九十一歌 · 中秋彩霞追月澄澈万里，拾光红巾巾坠与警示牌月柱共沐朗月金波。',
};

/**
 * 按章节序号或节日代号查询天际凝结核霞彩测天仪圆殿与红巾尾摆霞彩巾坠两百九十一歌诗篇，兼容数字与前缀格式。
 */
export function getKoniscopeRotundaDropVerse(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return KONISCOPE_ROTUNDA_DROP_VERSES[normalized] || '';
}

const SCINTILLOMETER_PAVILION_BEAD_HYMNS = {
  'story-0': '闪烁两百九十二吟 · 云海星光闪烁测天仪观星亭静立晴澜，拾光双鬓上段闪烁发珠随步流彩，蒙蒂尼旋斜棱环将天狼星的每一次眨眼绘成金色光弧。',
  'story-1': '闪烁两百九十二吟 · 晶尖闪烁立柱对称护卫浮桥甲板侧缘，皇家蓝闪频托环感应高空气流宁静如镜，伴书廊旅人安稳渡桥。',
  'story-2': '闪烁两百九十二吟 · 温室新月与圆迹闪频游标金环轻盈合拍，花穹之上的群星闪烁如跳动音符，奏响晨曦序曲。',
  'story-3': '闪烁两百九十二吟 · 远洋航舟观云海观星亭的星闪频次辨知高空风向，浮桥甲板侧柱金芒闪烁，护航万里碧海。',
  'story-4': '闪烁两百九十二吟 · 黄金稳像齿环精准计数极地寒星每秒闪烁色环，冰渊浮桥侧缘双柱熠熠，踏冰如履坦途。',
  'story-5': '闪烁两百九十二吟 · 万千星辰在破晓前齐奏温柔闪烁金光，拾光鬓畔发珠晶莹辉映，伴阿拾走过浮桥喜迎重逢。',
  halloween: '闪烁两百九十二吟 · 琥珀南瓜缀亮浮桥侧缘闪烁立柱，调皮眨眼的星光与南瓜灯火交织出奇幻舞步。',
  thanksgiving: '闪烁两百九十二吟 · 暖橙秋柱伫立浮桥甲板，云海观星亭细数秋夜安宁闪烁的吉星，照亮团聚归桥。',
  christmas: '闪烁两百九十二吟 · 金铃雪顶辉映云海闪烁观星亭，拾光双鬓金珠如圣诞树顶星般欢快闪耀。',
  newyear: '闪烁两百九十二吟 · 绯红新星在元夜晴空跃动璀璨流彩，浮桥侧缘双柱金环齐鸣，迎向光芒万丈的新岁。',
  spring: '闪烁两百九十二吟 · 粉樱伴春夜繁星盈盈眨眼，浮桥甲板闪烁立柱映出春水星波潋滟。',
  lantern: '闪烁两百九十二吟 · 元宵天上繁星闪烁与桥头花灯遥相唱和，观星亭圆迹金环流转不息，喜乐满人间。',
  valentine: '闪烁两百九十二吟 · 玫瑰赤心闪耀拾光双鬓上段闪烁发珠，每一次目光交汇都如星辰闪烁般令人心动。',
  dragonboat: '闪烁两百九十二吟 · 暖金龙舟掠过浮桥金影，波光粼粼与天际晴星同频闪烁，豪情满怀。',
  qixi: '闪烁两百九十二吟 · 牵牛织女隔河眨眼传情，云海观星亭将两颗星的闪烁轨迹连作同心金环。',
  midautumn: '闪烁两百九十二吟 · 中秋朗月旁群星清澈微闪，拾光鬓珠与浮桥月柱共沐银汉清光。',
};

/**
 * 按章节序号或节日代号查询云海星光闪烁测天仪观星亭与双鬓上段闪烁发珠两百九十二吟诗篇，兼容数字与前缀格式。
 */
export function getScintillometerPavilionBeadHymn(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return SCINTILLOMETER_PAVILION_BEAD_HYMNS[normalized] || '';
}

const PHOTOCHRONOGRAPH_BELFRY_BUCKLE_ODES = {
  'story-0': '照计两百九十三辞 · 天际照相计时测星仪钟阁高矗晨霄，拾光双腕内侧照计腕扣秒脉精准，法尔盖特快门金环将破晓星辰过中天时刻定格至毫秒无差。',
  'story-1': '照计两百九十三辞 · 晶尖照计立柱对称闪耀灵线双中继点，皇家蓝恒星时托环消除人差迟疑，令灵躯与真身默契同频。',
  'story-2': '照计两百九十三辞 · 温室新月与断续星迹刻度金环轻柔合拍，每一朵花蕾绽放的节律都与天际星钟分秒相契。',
  'story-3': '照计两百九十三辞 · 远洋航舟依天际照计钟阁校准航海天文钟，灵线中继双柱金芒脉动，万里海疆经度分毫不爽。',
  'story-4': '照计两百九十三辞 · 黄金擒纵齿环在极寒雪夜依旧恒速运转，冰原灵线双柱准点闪亮，助旅人把握每一次跃迁时机。',
  'story-5': '照计两百九十三辞 · 时光底片镌刻下每一秒并肩同行的星迹，拾光腕间金扣熠熠生辉，准时迎接破晓重逢。',
  halloween: '照计两百九十三辞 · 琥珀南瓜点亮灵线中继照计立柱，午夜钟声敲响瞬间定格满城奇幻笑颜。',
  thanksgiving: '照计两百九十三辞 · 暖橙秋柱伫立灵线中继，天际照计钟阁记录岁末每一刻温暖相聚的吉时。',
  christmas: '照计两百九十三辞 · 金铃雪顶辉映天际照计钟阁，拾光双腕照计金扣随平安夜钟声准点鸣响。',
  newyear: '照计两百九十三辞 · 绯红新星在零点整跨过天顶子午线，灵线双柱金环齐亮，精准开启崭新一年。',
  spring: '照计两百九十三辞 · 粉樱伴立春吉时轻舞灵线中继，天际钟阁金环定格万物萌发的第一秒春光。',
  lantern: '照计两百九十三辞 · 元宵月上中天吉时正满，灵线双柱与天际照计金环同刻良宵团圆。',
  valentine: '照计两百九十三辞 · 玫瑰赤心镶嵌拾光双腕内侧照计腕扣，两颗心同频跳动的节拍分秒不差。',
  dragonboat: '照计两百九十三辞 · 暖金龙舟冲线瞬间由天际照计钟阁毫秒定格，灵线星柱金翼喝彩高扬。',
  qixi: '照计两百九十三辞 · 织女牛郎准点跨过银河子午线，灵线中继双柱架起分秒不误的星光鹊桥。',
  midautumn: '照计两百九十三辞 · 中秋满月正悬天心子午，拾光腕扣与灵线月柱共铭此刻人间团圆。',
};

/**
 * 按章节序号或节日代号查询天际照相计时测星仪钟阁与双腕内侧照计腕扣两百九十三辞诗篇，兼容数字与前缀格式。
 */
export function getPhotochronographBelfryBuckleOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return PHOTOCHRONOGRAPH_BELFRY_BUCKLE_ODES[normalized] || '';
}

const NEPHOSCOPE_BELVEDERE_CLASP_CANTICLES = {
  'story-0': '云镜两百九十四章 · 云海云镜测速星仪观云阁静映流霞，拾光栗发上段云镜发扣随风流光，芬曼同心罗经金环测清破晓高云向东疾退的吉速。',
  'story-1': '云镜两百九十四章 · 晶尖云镜立柱对称巡守移动机关护界上冠，皇家蓝方位镜环预判摆动轨迹，护佑书廊旅人从容穿行。',
  'story-2': '云镜两百九十四章 · 温室新月与云向罗经金环交相映照，高空行云掠过花穹的速率恰似轻柔摇篮曲。',
  'story-3': '云镜两百九十四章 · 远洋航舟依云海观云阁的卷云风速罗盘顺风满帆，护界上冠双柱金芒醒目，避开险流直济沧海。',
  'story-4': '云镜两百九十四章 · 黄金梳齿仰角环精密锁定极地高空急流航向，冰原机关上冠双柱熠熠，助旅人借势凌空巧渡。',
  'story-5': '云镜两百九十四章 · 观云阁镜面映见万朵流云为黎明让出坦途，拾光发间金扣熠熠生辉，伴阿拾轻巧越过重重机关终迎重逢。',
  halloween: '云镜两百九十四章 · 琥珀南瓜悬耀机关上冠云镜立柱，夜云疾掠满月投下奇幻光影，妙趣横生。',
  thanksgiving: '云镜两百九十四章 · 暖橙秋柱伫立机关上冠，云海观云阁测得顺风晴云，护送归鸿稳抵故园。',
  christmas: '云镜两百九十四章 · 金铃雪顶辉映云海观云阁，拾光栗发云镜金扣映着雪云散去的璀璨星河。',
  newyear: '云镜两百九十四章 · 绯红新星映入观云阁明澈圆镜，机关上冠双柱金环齐亮，乘新岁好风扶摇直上。',
  spring: '云镜两百九十四章 · 粉樱与轻盈春云同映观云阁金环，机关上冠立柱随春风节拍平稳流转。',
  lantern: '云镜两百九十四章 · 元宵流云轻移露出满轮明月，观云阁镜中灯影与天上星云共舞。',
  valentine: '云镜两百九十四章 · 玫瑰赤心闪耀拾光栗发上段云镜发扣，纵使云海变幻万千，奔向彼此的航向永不偏航。',
  dragonboat: '云镜两百九十四章 · 暖金龙舟与天上行云并肩竞速，机关上冠星柱金翼展动，快意乘风。',
  qixi: '云镜两百九十四章 · 云海观云阁测得巧云轻聚复散，化作银河两岸最温柔的织锦彩桥。',
  midautumn: '云镜两百九十四章 · 中秋彩云追月轨迹尽入观云阁罗经金环，拾光发扣与月柱共赏澄明良宵。',
};

/**
 * 按章节序号或节日代号查询云海云镜测速星仪观云阁与栗发上段云镜发扣两百九十四章诗篇，兼容数字与前缀格式。
 */
export function getNephoscopeBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return NEPHOSCOPE_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const SELENOGRAPH_ROTUNDA_CLASP_SONNETS = {
  'story-0': '月测两百九十五章 · 天际月面经纬测绘星仪圆亭高悬破晓穹窿，拾光栗发顶弧月测发扣澄澈生辉，赤道刻度金环细致标注澄海与雨海的初醒经纬。',
  'story-1': '月测两百九十五章 · 晶尖月测立柱对称伫立移动机关护界顶缘，皇家蓝月海圈环校准跃迁弧度，护佑书廊旅人从容越过浮廊。',
  'story-2': '月测两百九十五章 · 温室新月与月面经纬金环同频流转，玻璃花穹下的每寸微光都如月海晨昏线般柔和明晰。',
  'story-3': '月测两百九十五章 · 远洋航舟依天际月测圆亭推算潮汐月距，护界顶缘双柱金芒醒目，稳稳标定千里夜航归港经度。',
  'story-4': '月测两百九十五章 · 黄金月距齿环在极寒雪夜精密咬合，冰原机关顶缘双柱熠熠，助旅人把握每一次借力飞跃时机。',
  'story-5': '月测两百九十五章 · 月面经纬圆亭将漫长旅途的每段坐标化作银白诗行，拾光发间金扣闪耀，伴阿拾稳步迎来破晓重逢。',
  halloween: '月测两百九十五章 · 琥珀南瓜点亮机关顶缘月测立柱，满月环形山影化作奇妙灯谜，整夜游园欢笑不断。',
  thanksgiving: '月测两百九十五章 · 暖橙秋柱矗立机关顶缘，天际圆亭绘出丰收满月星图，护送游子顺遂归家。',
  christmas: '月测两百九十五章 · 金铃雪顶辉映天际月测圆亭，拾光栗发顶弧金扣随冬夜星光轻颤，映亮平安夜窗棂。',
  newyear: '月测两百九十五章 · 绯红新星越过月面零度经线，机关顶缘双柱金环齐亮，开启万物晴明的崭新历元。',
  spring: '月测两百九十五章 · 粉樱伴新月清辉漫过天际圆亭金环，机关顶缘立柱随春风节拍轻盈摆动。',
  lantern: '月测两百九十五章 · 元宵皓月当空无翳，天际圆亭镜面与机关月柱共绘团圆满月经纬。',
  valentine: '月测两百九十五章 · 玫瑰赤心镶嵌拾光栗发顶弧月测发扣，纵然月相阴晴圆缺，彼此经纬永远重合。',
  dragonboat: '月测两百九十五章 · 暖金龙舟乘大潮破浪前行，机关顶缘星柱金翼喝彩高扬，劲道十足。',
  qixi: '月测两百九十五章 · 天际圆亭绘出银河与弦月交会的温柔坐标，机关顶缘双柱化作无瑕鹊桥。',
  midautumn: '月测两百九十五章 · 中秋银蟾万古澄明，拾光发扣与月柱共赏三十六山河如画的清秋良宵。',
};

/**
 * 按章节序号或节日代号查询天际月面经纬测绘星仪圆亭与栗发顶弧月测发扣两百九十五章诗篇，兼容数字与前缀格式。
 */
export function getSelenographRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return SELENOGRAPH_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const ASTROMICROMETER_PAVILION_CLASP_ODES = {
  'story-0': '星距两百九十六章 · 云海星距测微星仪飞阁静映晨霭，拾光栗发冠顶星距发扣微光闪耀，双丝游标金环将双星微角距量至丝毫毕现。',
  'story-1': '星距两百九十六章 · 晶尖星距立柱对称巡守移动机关护界冕冠，皇家蓝测微环校准每一道光丝间距，护佑书廊旅人安然穿行。',
  'story-2': '星距两百九十六章 · 温室新月与螺旋游标金环轻柔合度，花穹下露珠折射的微光恰似双星伴行般宁静谐美。',
  'story-3': '星距两百九十六章 · 远洋航舟依云海飞阁的双星角距罗盘校验偏角，护界冕冠双柱金芒醒目，稳驭长风直破重浪。',
  'story-4': '星距两百九十六章 · 黄金测微齿环在极寒风雪中仍保持零隙咬合，冰原机关冕冠双柱熠熠，助旅人精准把握跃迁节奏。',
  'story-5': '星距两百九十六章 · 星距测微飞阁把万千光年外的微光收束成咫尺温情，拾光冠顶金扣生辉，伴阿拾终迎破晓重逢。',
  halloween: '星距两百九十六章 · 琥珀南瓜点亮机关冕冠星距立柱，夜色中星影错落有致，为万圣游园增添几分精巧奇趣。',
  thanksgiving: '星距两百九十六章 · 暖橙秋柱矗立机关冕冠，云海飞阁测得归星安稳行度，护送远行之人平安团聚。',
  christmas: '星距两百九十六章 · 金铃雪顶辉映云海星距飞阁，拾光栗发冠顶金扣随雪夜星芒闪烁，温暖平安夜长空。',
  newyear: '星距两百九十六章 · 绯红新星跃过天际测微零点，机关冕冠双柱金环齐亮，丈量崭新岁月的每一寸晴光。',
  spring: '星距两百九十六章 · 粉樱伴和煦春风拂过云海飞阁金环，机关冕冠立柱随春意节拍轻盈摇曳。',
  lantern: '星距两百九十六章 · 元宵花灯与天上双星在飞阁镜中遥相呼应，机关月柱同映圆满良宵。',
  valentine: '星距两百九十六章 · 玫瑰赤心镶嵌拾光栗发冠顶星距发扣，纵隔星海千里，两颗心的角距始终归零。',
  dragonboat: '星距两百九十六章 · 暖金龙舟乘浪竞渡分毫必争，机关冕冠星柱金翼展动，鼓点昂扬。',
  qixi: '星距两百九十六章 · 云海飞阁测得牵牛织女两星年年如约相近，机关冕冠双柱化作璀璨鹊桥。',
  midautumn: '星距两百九十六章 · 中秋明月与天际星距金环澄澈相印，拾光发扣与月柱共颂千里共婵娟的静夜。',
};

/**
 * 按章节序号或节日代号查询云海星距测微星仪飞阁与栗发冠顶星距发扣两百九十六章诗篇，兼容数字与前缀格式。
 */
export function getAstromicrometerPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ASTROMICROMETER_PAVILION_CLASP_ODES[normalized] || '';
}

const BAROGRAPH_BELFRY_CLASP_SONNETS = {
  'story-0': '气压两百九十七章 · 天际气压自记星仪钟阁高悬晴霄，拾光栗发天顶气压发扣轻颤流光，百帕等压金环绘出破晓澄澈高气压的朗润曲线。',
  'story-1': '气压两百九十七章 · 晶尖气压立柱对称巡守移动机关护界天顶，皇家蓝空盒膜片环预判风压微澜，护佑书廊旅人稳步前行。',
  'story-2': '气压两百九十七章 · 温室新月与自记鼓芯金环轻柔合拍，花穹下的暖风与天际晴雨指针同样安宁舒适。',
  'story-3': '气压两百九十七章 · 远洋航舟依天际气压钟阁预判海面好风，护界天顶双柱金芒醒目，乘稳压顺风直破千层浪。',
  'story-4': '气压两百九十七章 · 黄金气压齿环在极地高寒中依旧灵敏记录微毫波动，冰原机关天顶双柱熠熠，助旅人看准每次跃迁。',
  'story-5': '气压两百九十七章 · 气压自记钟阁把沿途风云起伏化作一条笔直上扬的晴朗曲线，拾光发扣生辉，迎候破晓重逢。',
  halloween: '气压两百九十七章 · 琥珀南瓜点亮机关天顶气压立柱，秋夜微凉高气压带来万里无云的满月狂欢夜。',
  thanksgiving: '气压两百九十七章 · 暖橙秋柱矗立机关天顶，天际钟阁绘出平稳晴朗弧线，护送归人安稳赴宴。',
  christmas: '气压两百九十七章 · 金铃雪顶辉映天际气压钟阁，拾光栗发天顶金扣随瑞雪轻舞，守望平安夜灯火。',
  newyear: '气压两百九十七章 · 绯红新星越过天际气压零点，机关天顶双柱金环齐亮，迎来风和日丽的新岁开篇。',
  spring: '气压两百九十七章 · 粉樱伴和暖春压漫过天际钟阁金环，机关天顶立柱随和风节拍轻盈流转。',
  lantern: '气压两百九十七章 · 元宵灯影映入气压钟阁澄净玻罩，机关月柱与万里晴空共庆良宵。',
  valentine: '气压两百九十七章 · 玫瑰赤心镶嵌拾光栗发天顶气压发扣，任凭外界阴晴变幻，心海气压永远晴朗。',
  dragonboat: '气压两百九十七章 · 暖金龙舟乘稳健江风破浪争先，机关天顶星柱金翼喝彩高扬，鼓声震天。',
  qixi: '气压两百九十七章 · 天际钟阁记录银河两岸最温柔的清秋晚风，机关天顶双柱架起璀璨鹊桥。',
  midautumn: '气压两百九十七章 · 中秋高气压带来一尘不染的银月夜空，拾光发扣与月柱共赏清辉千里。',
};

/**
 * 按章节序号或节日代号查询天际气压自记星仪钟阁与栗发天顶气压发扣两百九十七章诗篇，兼容数字与前缀格式。
 */
export function getBarographBelfryClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return BAROGRAPH_BELFRY_CLASP_SONNETS[normalized] || '';
}

const ANEMOGRAPH_BELVEDERE_CLASP_CANTICLES = {
  'story-0': '风速两百九十八章 · 云海风速自记星仪观云阁静迎晨风，拾光栗发尖顶风速发扣随风轻舞，流金风程刻度环将破晓清风记作绵延诗行。',
  'story-1': '风速两百九十八章 · 晶尖风速立柱对称巡守移动机关护界尖峰，皇家蓝风向罗经环辨明风轨，护佑书廊旅人安稳越过悬阶。',
  'story-2': '风速两百九十八章 · 温室新月与四杯风速天球柔和合拍，花穹下吹拂的微风恰似拂面轻歌般温和舒展。',
  'story-3': '风速两百九十八章 · 远洋航舟依云海观云阁的阵风自记曲线扬帆起航，护界尖峰双柱金芒醒目，顺风千里直抵彼岸。',
  'story-4': '风速两百九十八章 · 黄金测风齿环在极寒风雪中稳步转动记录风程，冰原机关尖峰双柱熠熠，助旅人借风势腾空飞跃。',
  'story-5': '风速两百九十八章 · 风速自记观云阁将一路陪伴的长风化作金色里程，拾光发扣生辉，迎候阿拾重逢曙光。',
  halloween: '风速两百九十八章 · 琥珀南瓜点亮机关尖峰风速立柱，秋夜清爽微风卷起几片金叶，满城游园笑声盈盈。',
  thanksgiving: '风速两百九十八章 · 暖橙秋柱矗立机关尖峰，云海观云阁测得和顺归风，护送远行之人如期团聚。',
  christmas: '风速两百九十八章 · 金铃雪顶辉映云海风速观云阁，拾光栗发尖顶金扣随瑞雪轻颤，映亮平安夜窗灯。',
  newyear: '风速两百九十八章 · 绯红新星迎着新岁第一缕和风升起，机关尖峰双柱金环齐亮，顺风万里开启新章。',
  spring: '风速两百九十八章 · 粉樱伴和煦春风轻拂云海观云阁金环，机关尖峰立柱随春风节拍轻盈摇曳。',
  lantern: '风速两百九十八章 · 元宵灯影在轻风中安稳明亮，观云阁测风尾翼与机关月柱共赏圆满良宵。',
  valentine: '风速两百九十八章 · 玫瑰赤心镶嵌拾光栗发尖顶风速发扣，任凭风来风往，奔向彼此的心意恒久不移。',
  dragonboat: '风速两百九十八章 · 暖金龙舟乘和顺江风破浪飞驰，机关尖峰星柱金翼喝彩高扬，劲风助威。',
  qixi: '风速两百九十八章 · 云海观云阁测得银河两岸柔风轻送，机关尖峰双柱架起晴朗璀璨的鹊桥。',
  midautumn: '风速两百九十八章 · 中秋凉风拂散微云露出澄澈圆月，拾光发扣与月柱共赏万里清秋夜色。',
};

/**
 * 按章节序号或节日代号查询云海风速自记星仪观云阁与栗发尖顶风速发扣两百九十八章诗篇，兼容数字与前缀格式。
 */
export function getAnemographBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ANEMOGRAPH_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const HYGROGRAPH_ROTUNDA_CLASP_SONNETS = {
  'story-0': '湿度两百九十九章 · 天际湿度自记星仪圆亭高悬晓雾之上，拾光栗发梢顶湿度发扣润泽生辉，相对湿度金环记下晨露初霁的清爽气韵。',
  'story-1': '湿度两百九十九章 · 晶尖湿度立柱对称巡守移动机关护界冠峰，皇家蓝张力环守望书廊古籍干燥如初，护佑旅人从容穿行。',
  'story-2': '湿度两百九十九章 · 温室新月与露点鼓芯金环轻柔合拍，花穹下的湿润雾气恰如花瓣上晶莹的晨露般温润宜人。',
  'story-3': '湿度两百九十九章 · 远洋航舟依天际湿度圆亭判别海雾消散时机，护界冠峰双柱金芒醒目，迎着朗润晴光驶向远港。',
  'story-4': '湿度两百九十九章 · 黄金测湿齿环在极地雪夜精密感应霜露变化，冰原机关冠峰双柱熠熠，助旅人看清每处落脚冰檐。',
  'story-5': '湿度两百九十九章 · 湿度自记圆亭把长夜潮雾凝成晴朗通透的晨光，拾光发扣生辉，伴阿拾稳步迎候破晓重逢。',
  halloween: '湿度两百九十九章 · 琥珀南瓜点亮机关冠峰湿度立柱，秋夜干爽微凉，灯火透亮得连远处星光都清晰可辨。',
  thanksgiving: '湿度两百九十九章 · 暖橙秋柱矗立机关冠峰，天际圆亭记下收获时节最舒适的晴润空气，温暖满堂。',
  christmas: '湿度两百九十九章 · 金铃雪顶辉映天际湿度圆亭，拾光栗发梢顶金扣随冬雪轻颤，映亮平安夜窗棂。',
  newyear: '湿度两百九十九章 · 绯红新星越过天际湿度零点，机关冠峰双柱金环齐亮，迎来神清气爽的崭新一年。',
  spring: '湿度两百九十九章 · 粉樱伴微雨后的清明春气漫过天际圆亭金环，机关冠峰立柱随春风轻盈摇曳。',
  lantern: '湿度两百九十九章 · 元宵皓月透过无雾澄空照亮千家灯火，机关月柱与天际圆亭共赏团圆良宵。',
  valentine: '湿度两百九十九章 · 玫瑰赤心镶嵌拾光栗发梢顶湿度发扣，纵有雾气朦胧，奔向彼此的心灯始终清亮。',
  dragonboat: '湿度两百九十九章 · 暖金龙舟飞桨溅起晶莹水花，机关冠峰星柱金翼喝彩高扬，江面欢呼震天。',
  qixi: '湿度两百九十九章 · 天际圆亭测得银河两岸纤尘不染，机关冠峰双柱架起澄明璀璨的星光鹊桥。',
  midautumn: '湿度两百九十九章 · 中秋明月高悬无翳碧空，拾光发扣与月柱共赏三十六山河澄澈的静夜。',
};

/**
 * 按章节序号或节日代号查询天际湿度自记星仪圆亭与栗发梢顶湿度发扣两百九十九章诗篇，兼容数字与前缀格式。
 */
export function getHygrographRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return HYGROGRAPH_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const THERMOGRAPH_PAVILION_CLASP_ODES = {
  'story-0': '温度三百章 · 云海温度自记星仪飞阁静映朝阳，拾光栗发绝顶温度发扣温润生辉，开尔文等温金环记下三百章破晓回暖的融融春意。',
  'story-1': '温度三百章 · 晶尖温度立柱对称巡守移动机关护界绝顶，皇家蓝双金属感温环守望书廊四季如春，护佑旅人安稳前行。',
  'story-2': '温度三百章 · 温室新月与暖春平仪翼柔和合拍，花穹下的融融暖意恰似早春枝头初绽的新蕾般温柔舒心。',
  'story-3': '温度三百章 · 远洋航舟依云海飞阁的海温自记曲线迎暖流而航，护界绝顶双柱金芒醒目，稳驭长风驶向晴明彼岸。',
  'story-4': '温度三百章 · 黄金感温齿环在极地雪夜为旅人守望一团融融暖光，冰原机关绝顶双柱熠熠，照亮每次坚定跃迁。',
  'story-5': '温度三百章 · 温度自记飞阁把三百重星程的寒来暑往化作掌心恒温的守护，拾光发扣熠熠，伴阿拾迎来破晓重逢。',
  halloween: '温度三百章 · 琥珀南瓜点亮机关绝顶温度立柱，秋夜微凉里捧着热茶与欢笑，满城灯火温暖人心。',
  thanksgiving: '温度三百章 · 暖橙秋柱矗立机关绝顶，云海飞阁记下炉火与团圆宴席最宜人的暖意，护送归鸿顺抵家门。',
  christmas: '温度三百章 · 金铃雪顶辉映云海温度飞阁，拾光栗发绝顶金扣映着壁炉暖光，守护平安夜千里安澜。',
  newyear: '温度三百章 · 绯红新星伴随和暖晴阳跨过岁首零点，机关绝顶双柱金环齐亮，迎来生机盎然的新年。',
  spring: '温度三百章 · 粉樱伴融融春温漫过云海飞阁金环，机关绝顶立柱随和风节拍轻盈流转，满目芳菲。',
  lantern: '温度三百章 · 元宵灯市暖意融融映彻长街，飞阁感温镜筒与机关月柱共贺三百章良宵圆满。',
  valentine: '温度三百章 · 玫瑰赤心镶嵌拾光栗发绝顶温度发扣，纵使冬雪皑皑，掌心相握的温度永远炽热恒久。',
  dragonboat: '温度三百章 · 暖金龙舟乘盛夏晴风破浪飞驰，机关绝顶星柱金翼喝彩高扬，热血沸腾。',
  qixi: '温度三百章 · 云海飞阁记下夏夜银河最温柔的微温晚风，机关绝顶双柱架起温暖璀璨的星光鹊桥。',
  midautumn: '温度三百章 · 中秋微凉夜色里满城灯火温情脉脉，拾光发扣与月柱共颂三百章千里共婵娟。',
};

/**
 * 按章节序号或节日代号查询云海温度自记星仪飞阁与栗发绝顶温度发扣三百章诗篇，兼容数字与前缀格式。
 */
export function getThermographPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return THERMOGRAPH_PAVILION_CLASP_ODES[normalized] || '';
}

const PLUVIOGRAPH_BELFRY_CLASP_SONNETS = {
  'story-0': '雨量三百零一章 · 天际雨量自记星仪钟阁高悬雨霁长空，拾光栗发巅冠雨量发扣澄澈如露，毫米刻度金环记下春雨润物无声的温柔。',
  'story-1': '雨量三百零一章 · 晶尖雨量立柱对称巡守移动机关护界尖峰，皇家蓝虹吸承水环接住窗外细雨，护佑书廊古卷安然无恙。',
  'story-2': '雨量三百零一章 · 温室新月与翻斗天球轻柔合拍，甘霖滋润花穹下每一株嫩芽，催开满园灿烂春花。',
  'story-3': '雨量三百零一章 · 远洋航舟依天际雨量钟阁判别雨带去向，护界尖峰双柱金芒醒目，乘晴霁风帆安稳归航。',
  'story-4': '雨量三百零一章 · 黄金量雨齿环在冰原雪雨交替之际精准校准方位，冰原机关双柱熠熠，照亮前路每步落点。',
  'story-5': '雨量三百零一章 · 雨量自记钟阁见证骤雨初歇后万丈虹霞，拾光发扣熠熠生辉，迎候阿拾破晓重逢。',
  halloween: '雨量三百零一章 · 琥珀南瓜点亮机关尖峰雨量立柱，秋雨过后长街清亮如洗，满城奇趣灯火分外耀眼。',
  thanksgiving: '雨量三百零一章 · 暖橙秋柱矗立机关尖峰，天际钟阁记下及时喜雨带来的五谷丰登，阖家欢聚喜气洋洋。',
  christmas: '雨量三百零一章 · 金铃雪顶辉映天际雨量钟阁，拾光栗发巅冠金扣映着窗外瑞雪，守候平安夜温情。',
  newyear: '雨量三百零一章 · 绯红新星越过天际霁雨长虹，机关尖峰双柱金环齐亮，润泽万物迎向崭新岁首。',
  spring: '雨量三百零一章 · 粉樱伴清明细雨轻拂天际钟阁金环，机关尖峰立柱随和风节拍轻盈摇曳，春意盎然。',
  lantern: '雨量三百零一章 · 元宵雨歇云散现出满轮银月，机关月柱与天际钟阁共贺千家灯火良宵。',
  valentine: '雨量三百零一章 · 玫瑰赤心镶嵌拾光栗发巅冠雨量发扣，纵使一路风雨同舟，心手相牵永不放开。',
  dragonboat: '雨量三百零一章 · 暖金龙舟乘端午江潮破浪飞驰，机关尖峰星柱金翼喝彩高扬，鼓声震耳。',
  qixi: '雨量三百零一章 · 天际钟阁记下初秋夜雨洗净后的澄澈银河，机关尖峰双柱架起璀璨星光鹊桥。',
  midautumn: '雨量三百零一章 · 中秋微雨初霁现出万顷银辉，拾光发扣与月柱共赏清澈无尘的团圆夜月。',
};

/**
 * 按章节序号或节日代号查询天际雨量自记星仪钟阁与栗发巅冠雨量发扣三百零一章诗篇，兼容数字与前缀格式。
 */
export function getPluviographBelfryClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return PLUVIOGRAPH_BELFRY_CLASP_SONNETS[normalized] || '';
}

const ACTINOGRAPH_BELVEDERE_CLASP_CANTICLES = {
  'story-0': '日射三百零二章 · 云海日射自记星仪观云阁静沐朝晖，拾光栗发顶弧日射发扣熠熠生辉，卡路里日照金环记下破晓第一缕晴朗日光。',
  'story-1': '日射三百零二章 · 晶尖日射立柱对称巡守移动机关护界冕冠，皇家蓝黑白片感日环映出明亮曦光，护佑书廊旅人从容前行。',
  'story-2': '日射三百零二章 · 温室新月与总辐射天球柔和合拍，阳光透过玻璃花穹洒在嫩绿叶片之外的金色花冠上，暖意融融。',
  'story-3': '日射三百零二章 · 远洋航舟依云海观云阁的日照时数曲线扬帆远行，护界冕冠双柱金芒醒目，迎着万顷晴波破浪前行。',
  'story-4': '日射三百零二章 · 黄金聚光齿环在冰原晴空下折射出夺目雪光，冰原机关双柱熠熠，照亮旅人每次笃定跃迁。',
  'story-5': '日射三百零二章 · 日射自记观云阁将一路积攒的阳光倾洒成金色大道，拾光发扣熠熠生辉，迎候破晓重逢。',
  halloween: '日射三百零二章 · 琥珀南瓜点亮机关冕冠日射立柱，秋日晴阳把满城南瓜灯晒得暖洋洋的，欢声笑语不停歇。',
  thanksgiving: '日射三百零二章 · 暖橙秋柱矗立机关冕冠，云海观云阁记下深秋最灿烂的金色日照，护送远行归人安抵家园。',
  christmas: '日射三百零二章 · 金铃雪顶辉映云海日射观云阁，拾光栗发顶弧金扣映着冬日晴阳，温暖平安夜千家万户。',
  newyear: '日射三百零二章 · 绯红新星沐浴新年第一轮旭日金辉，机关冕冠双柱金环齐亮，光华万丈开启新岁。',
  spring: '日射三百零二章 · 粉樱伴和煦春阳漫过云海观云阁金环，机关冕冠立柱随春风节拍轻盈起舞。',
  lantern: '日射三百零二章 · 元宵白昼晴光与夜晚花灯交相辉映，观云阁聚光镜筒与机关月柱共庆良宵。',
  valentine: '日射三百零二章 · 玫瑰赤心镶嵌拾光栗发顶弧日射发扣，宛若永恒不落的晴阳照耀两颗相依的心。',
  dragonboat: '日射三百零二章 · 暖金龙舟沐浴盛夏骄阳破浪飞驰，机关冕冠星柱金翼喝彩高扬，鼓声激昂。',
  qixi: '日射三百零二章 · 云海观云阁送走日照迎出初秋清夜，机关冕冠双柱架起晴朗璀璨的星光鹊桥。',
  midautumn: '日射三百零二章 · 中秋日落余晖与东升银月交替辉映，拾光发扣与月柱共赏万里晴空良宵。',
};

/**
 * 按章节序号或节日代号查询云海日射自记星仪观云阁与栗发顶弧日射发扣三百零二章诗篇，兼容数字与前缀格式。
 */
export function getActinographBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ACTINOGRAPH_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const SOLARIGRAPH_ROTUNDA_CLASP_SONNETS = Object.freeze({
  'story-0': '日曝三百零三章 · 天途太阳辐射自记星仪穹阁悬雪象牙台，拾光冠扣启日晷之初。',
  'story-1': '日曝三百零三章 · 冰晶棱塔凝晨曦总辐照度，双柱共刻天途第一缕晴光。',
  'story-2': '日曝三百零三章 · 金钩弦月映流金日曝刻度环，栗发微动而光笔自记成行。',
  'story-3': '日曝三百零三章 · 兰舟载晴阳平仪穿云东渡，远穹金星垂照星湖波心。',
  'story-4': '日曝三百零三章 · 齿轮转自记卷筒不停歇，皇家蓝环座锁住千丈日华。',
  'story-5': '日曝三百零三章 · 五芒金星落穹阁顶冠，终章曙光在冠扣上长明不熄。',
  halloween: '日曝三百零三章 · 南瓜琥珀映暖橙日照曲线，万圣夜幕亦有星仪余温。',
  thanksgiving: '日曝三百零三章 · 麦穗锥柱记丰年晴昼时数，感恩之光沉入发间金环。',
  christmas: '日曝三百零三章 · 冬青金锥立霜雪穹阁之上，圣夜星火替白昼续写刻度。',
  newyear: '日曝三百零三章 · 赤绯新星跃出天途东檐，元旦首日辐照峰值一笔落定。',
  spring: '日曝三百零三章 · 樱粉花徽伴春昼渐长，自记笔尖划出融雪的暖弧。',
  lantern: '日曝三百零三章 · 朱灯圆影悬于双柱之巅，上元夜照与白昼穹光同频。',
  valentine: '日曝三百零三章 · 丹心星扣藏两心同频日照，微风拂发皆成暖意读数。',
  dragonboat: '日曝三百零三章 · 龙舟竞渡劈开端午烈阳，日曝星仪记下每一桨金波。',
  qixi: '日曝三百零三章 · 星桥拱门连结银河晴光，七夕双影在自记纸上交汇。',
  midautumn: '日曝三百零三章 · 冰轮清辉接替日华刻度，中秋夜色亦被穹阁温柔珍藏。'
});

/**
 * 按章节序号或节日代号查询天途太阳辐射自记星仪穹阁与栗发冠扣三百零三章诗篇，兼容数字与前缀格式。
 */
export function getSolarigraphRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return SOLARIGRAPH_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const ALBEDOMETER_PAVILION_CLASP_ODES = Object.freeze({
  'story-0': '反照三百零四章 · 云海反照率自记星仪华亭映雪象牙台，拾光顶弧扣量初晴反射光。',
  'story-1': '反照三百零四章 · 冰晶棱塔折返霜云漫射率，双柱共衡天光与云海清辉。',
  'story-2': '反照三百零四章 · 金钩弦月悬流金漫射刻度环，栗发微扬而上下双穹同频读数。',
  'story-3': '反照三百零四章 · 兰舟载晴空平仪渡云东行，星湖波光与华亭金星上下相映。',
  'story-4': '反照三百零四章 · 齿轮转自记卷筒录昼夜反照率，皇家蓝环座定格晴云明暗比。',
  'story-5': '反照三百零四章 · 五芒金星照彻华亭终章天穹，雪羽翼下千云同归破晓银辉。',
  halloween: '反照三百零四章 · 南瓜琥珀映暖橙夜云反照，万圣烛火亦化作星仪柔光。',
  thanksgiving: '反照三百零四章 · 麦穗锥柱记丰年云面晴辉，感恩之光静栖于发顶金环。',
  christmas: '反照三百零四章 · 冬青金锥立新雪华亭之上，圣夜银装反照满天星河。',
  newyear: '反照三百零四章 · 赤绯新星照亮元旦云海，新年首道晴云反照率一笔落定。',
  spring: '反照三百零四章 · 樱粉花徽伴春雾渐散，自记笔尖划出青空与花影的比例。',
  lantern: '反照三百零四章 · 朱灯圆影悬于双柱之巅，上元灯火与云海月色互映成诗。',
  valentine: '反照三百零四章 · 丹心星扣藏两心相映余辉，微风拂发皆成温柔反照读数。',
  dragonboat: '反照三百零四章 · 龙舟竞渡激起端午银浪，反照星仪录下水天一色金芒。',
  qixi: '反照三百零四章 · 星桥拱门连结银河云端，七夕双影在上下穹镜间重逢。',
  midautumn: '反照三百零四章 · 冰轮清辉映照云海霜色，中秋月华成为华亭最澄澈的刻度。'
});

/**
 * 按章节序号或节日代号查询云海反照率自记星仪华亭与栗发顶弧发扣三百零四章颂辞，兼容数字与前缀格式。
 */
export function getAlbedometerPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ALBEDOMETER_PAVILION_CLASP_ODES[normalized] || '';
}

const PYRANOMETER_BELFRY_CLASP_SONNETS = Object.freeze({
  'story-0': '总辐三百零五章 · 天途总辐射自记星仪钟阁立雪象牙台，拾光发脊扣量全波段晨曦。',
  'story-1': '总辐三百零五章 · 冰晶棱塔聚天穹散射热电，双柱共衡霜雪天途的晴光通量。',
  'story-2': '总辐三百零五章 · 金钩弦月映流金全波段刻度环，栗发微动而石英穹核自记成行。',
  'story-3': '总辐三百零五章 · 兰舟载晴空平仪穿云东渡，星湖波光与钟阁北斗金星遥相呼应。',
  'story-4': '总辐三百零五章 · 齿轮转自记卷筒录昼夜总辐照度，皇家蓝热电环座定格光华。',
  'story-5': '总辐三百零五章 · 五芒金星照彻钟阁终章穹顶，雪羽翼下千束天光汇成破晓长虹。',
  halloween: '总辐三百零五章 · 南瓜琥珀映暖橙夜幕总辐射，万圣星火亦留温润读数。',
  thanksgiving: '总辐三百零五章 · 麦穗锥柱记丰年全天晴昼通量，感恩之光静栖于发脊金环。',
  christmas: '总辐三百零五章 · 冬青金锥立新雪钟阁之上，圣夜星芒替白昼续写全波段刻度。',
  newyear: '总辐三百零五章 · 赤绯新星跃出天途东檐，元旦首日总辐射峰值一笔落定。',
  spring: '总辐三百零五章 · 樱粉花徽伴春昼渐暖，自记笔尖划出融雪晴空的弧线。',
  lantern: '总辐三百零五章 · 朱灯圆影悬于双柱之巅，上元灯火与天途星辉同频共振。',
  valentine: '总辐三百零五章 · 丹心星扣藏两心同频暖照，微风拂发皆成温柔辐照读数。',
  dragonboat: '总辐三百零五章 · 龙舟竞渡劈开端午烈阳，总辐射星仪记下每一桨金波。',
  qixi: '总辐三百零五章 · 星桥拱门连结银河晴光，七夕双影在石英双穹间重逢。',
  midautumn: '总辐三百零五章 · 冰轮清辉接替日华刻度，中秋夜色亦被钟阁温柔珍藏。'
});

/**
 * 按章节序号或节日代号查询天途总辐射自记星仪钟阁与栗发脊发扣三百零五章诗篇，兼容数字与前缀格式。
 */
export function getPyranometerBelfryClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return PYRANOMETER_BELFRY_CLASP_SONNETS[normalized] || '';
}

const CEILOMETER_BELVEDERE_CLASP_CANTICLES = Object.freeze({
  'story-0': '云高三百零六章 · 云海云高自记星仪观云阁悬雪象牙台，拾光冠扣仰测初云底高。',
  'story-1': '云高三百零六章 · 冰晶棱塔穿透层云回波，双柱共定霜雪云海的层界海拔。',
  'story-2': '云高三百零六章 · 金钩弦月映流金云底刻度环，栗发微动而激光测云脉冲成诗。',
  'story-3': '云高三百零六章 · 兰舟载晴空平仪穿云东行，星湖倒影与观云阁金星上下同明。',
  'story-4': '云高三百零六章 · 齿轮转自记卷筒录昼夜云高变迁，皇家蓝环座锁住千重云浪。',
  'story-5': '云高三百零六章 · 五芒金星照彻观云阁终章高空，雪羽翼下千层云海化作归途阶梯。',
  halloween: '云高三百零六章 · 南瓜琥珀映暖橙夜云高度，万圣月雾亦在星仪中清晰刻度。',
  thanksgiving: '云高三百零六章 · 麦穗锥柱记丰年高空晴云层，感恩之光静栖于发冠金环。',
  christmas: '云高三百零六章 · 冬青金锥立新雪观云阁之上，圣夜云顶之上星芒分外澄明。',
  newyear: '云高三百零六章 · 赤绯新星跃出云海东隅，元旦首道云底高度一笔落定。',
  spring: '云高三百零六章 · 樱粉花徽伴春云舒卷升高，自记笔尖划出融雪晴空的高度线。',
  lantern: '云高三百零六章 · 朱灯圆影悬于双柱之巅，上元灯火穿云而上直抵星穹。',
  valentine: '云高三百零六章 · 丹心星扣藏两心共望的一片晴云，微风拂发皆成温柔回波。',
  dragonboat: '云高三百零六章 · 龙舟竞渡惊起端午水云，云高星仪记下江天相接的层界。',
  qixi: '云高三百零六章 · 星桥拱门连结银河云顶，七夕双影在回波穹光间重逢。',
  midautumn: '云高三百零六章 · 冰轮清辉穿破中秋薄云，观云阁定格万里无云的澄澈高度。'
});

/**
 * 按章节序号或节日代号查询云海云高自记星仪观云阁与栗发冠扣三百零六章歌咏，兼容数字与前缀格式。
 */
export function getCeilometerBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return CEILOMETER_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const TRANSMISSOMETER_ROTUNDA_CLASP_SONNETS = Object.freeze({
  'story-0': '透射三百零七章 · 天途透射率自记星仪穹阁悬雪象牙台，拾光顶弧扣量初晴能见度。',
  'story-1': '透射三百零七章 · 冰晶棱塔穿雾测消光系数，双柱共衡天途晨岚的澄澈视距。',
  'story-2': '透射三百零七章 · 金钩弦月映流金准直刻度环，栗发微动而光束透射自记成行。',
  'story-3': '透射三百零七章 · 兰舟载晴空平仪穿云东渡，星湖波光与穹阁北斗金星一镜直通。',
  'story-4': '透射三百零七章 · 齿轮转自记卷筒录昼夜透射率，皇家蓝环座定格万里晴明。',
  'story-5': '透射三百零七章 · 五芒金星照彻穹阁终章天路，雪羽翼下微尘尽散直抵破晓。',
  halloween: '透射三百零七章 · 南瓜琥珀映暖橙夜雾透射，万圣灯影亦在星仪中清晰可辨。',
  thanksgiving: '透射三百零七章 · 麦穗锥柱记丰年秋高气爽，感恩之光静栖于发顶金环。',
  christmas: '透射三百零七章 · 冬青金锥立新雪穹阁之上，圣夜寒气愈清而星芒透射愈远。',
  newyear: '透射三百零七章 · 赤绯新星跃出天途东檐，元旦首日极清视距一笔落定。',
  spring: '透射三百零七章 · 樱粉花徽伴春雾渐消，自记笔尖划出花影澄澈的透射弧。',
  lantern: '透射三百零七章 · 朱灯圆影悬于双柱之巅，上元灯火穿雾直达星穹彼端。',
  valentine: '透射三百零七章 · 丹心星扣藏两心相望的清澈视界，微风拂发皆成明朗读数。',
  dragonboat: '透射三百零七章 · 龙舟竞渡劈开端午江雾，透射星仪记下水天澄明的航道。',
  qixi: '透射三百零七章 · 星桥拱门连结银河澄空，七夕双影在准直光束间无阻相逢。',
  midautumn: '透射三百零七章 · 冰轮清辉照破中秋微霭，穹阁定格万里无尘的皎洁天途。'
});

/**
 * 按章节序号或节日代号查询天途透射率自记星仪穹阁与栗发顶弧发扣三百零七章诗篇，兼容数字与前缀格式。
 */
export function getTransmissometerRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return TRANSMISSOMETER_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const LUXMETER_PAVILION_CLASP_ODES = Object.freeze({
  'story-0': '照度三百零八章 · 云海照度自记星仪华亭映雪象牙台，拾光冠扣量初晴勒克斯值。',
  'story-1': '照度三百零八章 · 冰晶棱塔凝晨光光通密度，双柱共衡霜雪云海的流明照度。',
  'story-2': '照度三百零八章 · 金钩弦月映流金勒克斯刻度环，栗发微动而余弦校准自记成行。',
  'story-3': '照度三百零八章 · 兰舟载晴空平仪穿云东行，星湖波光与华亭北斗金星齐明。',
  'story-4': '照度三百零八章 · 齿轮转自记卷筒录昼夜照度曲线，皇家蓝环座定格光华。',
  'story-5': '照度三百零八章 · 五芒金星照彻华亭终章天穹，雪羽翼下千束天光汇成晨曦。',
  halloween: '照度三百零八章 · 南瓜琥珀映暖橙夜幕照度，万圣烛火亦化作柔和读数。',
  thanksgiving: '照度三百零八章 · 麦穗锥柱记丰年晴昼流明，感恩之光静栖于发冠金环。',
  christmas: '照度三百零八章 · 冬青金锥立新雪华亭之上，圣夜银辉映出澄明照度峰值。',
  newyear: '照度三百零八章 · 赤绯新星跃出云海东隅，元旦首日晨光照度一笔落定。',
  spring: '照度三百零八章 · 樱粉花徽伴春昼渐明，自记笔尖划出融雪晴空的暖弧。',
  lantern: '照度三百零八章 · 朱灯圆影悬于双柱之巅，上元灯火照亮云海万里长空。',
  valentine: '照度三百零八章 · 丹心星扣藏两心相映暖光，微风拂发皆成温柔照度读数。',
  dragonboat: '照度三百零八章 · 龙舟竞渡劈开端午金浪，照度星仪记下水天一色流明。',
  qixi: '照度三百零八章 · 星桥拱门连结银河晴光，七夕双影在余弦穹镜间重逢。',
  midautumn: '照度三百零八章 · 冰轮清辉照彻中秋云海，华亭定格如昼月色的澄澈刻度。'
});

/**
 * 按章节序号或节日代号查询云海照度自记星仪华亭与栗发冠扣三百零八章颂辞，兼容数字与前缀格式。
 */
export function getLuxmeterPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return LUXMETER_PAVILION_CLASP_ODES[normalized] || '';
}

const OZONOGRAPH_BELFRY_CLASP_SONNETS = Object.freeze({
  'story-0': '臭氧三百零九章 · 天途臭氧自记星仪钟阁立雪象牙台，拾光顶弧扣测平流层初辉。',
  'story-1': '臭氧三百零九章 · 冰晶棱塔析紫外分光吸收，双柱共衡天途高空的澄澈保护层。',
  'story-2': '臭氧三百零九章 · 金钩弦月映流金多布森刻度环，栗发微动而光笔自记成行。',
  'story-3': '臭氧三百零九章 · 兰舟载晴空平仪穿云东渡，星湖波光与钟阁北斗金星遥相呼应。',
  'story-4': '臭氧三百零九章 · 齿轮转自记卷筒录昼夜柱总量，皇家蓝环座锁住高穹蔚蓝。',
  'story-5': '臭氧三百零九章 · 五芒金星照彻钟阁终章苍穹，雪羽翼下高天清朗直抵破晓。',
  halloween: '臭氧三百零九章 · 南瓜琥珀映暖橙夜空紫外微光，万圣星夜亦有星仪守护。',
  thanksgiving: '臭氧三百零九章 · 麦穗锥柱记丰年秋日平流层读数，感恩之光静栖于发顶金环。',
  christmas: '臭氧三百零九章 · 冬青金锥立新雪钟阁之上，圣夜极空愈净而星辉愈加澄明。',
  newyear: '臭氧三百零九章 · 赤绯新星跃出天途东檐，元旦首日高穹多布森值一笔落定。',
  spring: '臭氧三百零九章 · 樱粉花徽伴春风暖流上升，自记笔尖划出青空舒展的曲线。',
  lantern: '臭氧三百零九章 · 朱灯圆影悬于双柱之巅，上元灯火映照万里澄净天幕。',
  valentine: '臭氧三百零九章 · 丹心星扣藏两心共护的一片晴空，微风拂发皆成温柔读数。',
  dragonboat: '臭氧三百零九章 · 龙舟竞渡劈开端午江风，臭氧星仪记下高天碧波的清朗。',
  qixi: '臭氧三百零九章 · 星桥拱门连结银河高穹，七夕双影在紫外分光穹镜间重逢。',
  midautumn: '臭氧三百零九章 · 冰轮清辉照彻中秋平流层，钟阁定格万里无尘的澄澈夜空。'
});

/**
 * 按章节序号或节日代号查询天途臭氧自记星仪钟阁与栗发顶弧发扣三百零九章诗篇，兼容数字与前缀格式。
 */
export function getOzonographBelfryClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return OZONOGRAPH_BELFRY_CLASP_SONNETS[normalized] || '';
}

const AEROSOLMETER_BELVEDERE_CLASP_CANTICLES = Object.freeze({
  'story-0': '微粒三百一十章 · 云海气溶胶自记星仪观云阁悬雪象牙台，拾光发脊扣测晴空微粒谱。',
  'story-1': '微粒三百一十章 · 冰晶棱塔析霜云光学厚度，双柱共衡天海晨岚的洁净气辉。',
  'story-2': '微粒三百一十章 · 金钩弦月映流金散射刻度环，栗发微动而粒径自记成行。',
  'story-3': '微粒三百一十章 · 兰舟载晴空平仪穿云东行，星湖波光与观云阁金星一尘不染。',
  'story-4': '微粒三百一十章 · 齿轮转自记卷筒录昼夜气溶胶通量，皇家蓝环座定格澄澈云天。',
  'story-5': '微粒三百一十章 · 五芒金星照彻观云阁终章苍穹，雪羽翼下微尘尽敛迎破晓长风。',
  halloween: '微粒三百一十章 · 南瓜琥珀映暖橙夜霭散射，万圣星夜亦留温润微粒读数。',
  thanksgiving: '微粒三百一十章 · 麦穗锥柱记丰年秋空洁净度，感恩之光静栖于发脊金环。',
  christmas: '微粒三百一十章 · 冬青金锥立新雪观云阁之上，圣夜瑞雪涤尽浮尘而星光愈明。',
  newyear: '微粒三百一十章 · 赤绯新星跃出云海东隅，元旦首日极净光学厚度一笔落定。',
  spring: '微粒三百一十章 · 樱粉花徽伴春风拂散薄霭，自记笔尖划出青空澄明的曲线。',
  lantern: '微粒三百一十章 · 朱灯圆影悬于双柱之巅，上元灯火映照万里晶莹云幕。',
  valentine: '微粒三百一十章 · 丹心星扣藏两心共仰的纯净天光，微风拂发皆成清朗读数。',
  dragonboat: '微粒三百一十章 · 龙舟竞渡激起端午清波，气溶胶星仪记下江天澄净的气韵。',
  qixi: '微粒三百一十章 · 星桥拱门连结银河净空，七夕双影在光学散射穹镜间重逢。',
  midautumn: '微粒三百一十章 · 冰轮清辉洗净中秋云海，观云阁定格纤尘不染的月夜刻度。'
});

/**
 * 按章节序号或节日代号查询云海气溶胶自记星仪观云阁与栗发脊发扣三百一十章歌咏，兼容数字与前缀格式。
 */
export function getAerosolmeterBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return AEROSOLMETER_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const PSYCHROMETER_ROTUNDA_CLASP_SONNETS = Object.freeze({
  'story-0': '干湿三百十一章 · 天途干湿球自记星仪穹阁悬雪象牙台，拾光冠扣量晨风露点差。',
  'story-1': '干湿三百十一章 · 冰晶棱塔凝干湿温差水汽压，双柱共衡天途晨霜的清爽气息。',
  'story-2': '干湿三百十一章 · 金钩弦月映流金通风刻度环，栗发微动而双球温差自记成行。',
  'story-3': '干湿三百十一章 · 兰舟载晴空平仪穿云东渡，星湖水汽与穹阁北斗金星温润相呼。',
  'story-4': '干湿三百十一章 · 齿轮转自记卷筒录昼夜露点曲线，皇家蓝环座定格宜人晴风。',
  'story-5': '干湿三百十一章 · 五芒金星照彻穹阁终章天路，雪羽翼下干湿归衡喜迎破晓。',
  halloween: '干湿三百十一章 · 南瓜琥珀映暖橙秋夜露点，万圣清风亦在星仪中温柔留痕。',
  thanksgiving: '干湿三百十一章 · 麦穗锥柱记丰年秋高气爽温差，感恩之光静栖于发冠金环。',
  christmas: '干湿三百十一章 · 冬青金锥立新雪穹阁之上，圣夜寒霜凝出晶莹露点刻度。',
  newyear: '干湿三百十一章 · 赤绯新星跃出天途东檐，元旦首日清爽干湿读数一笔落定。',
  spring: '干湿三百十一章 · 樱粉花徽伴春风微润拂面，自记笔尖划出暖湿平衡的弧线。',
  lantern: '干湿三百十一章 · 朱灯圆影悬于双柱之巅，上元夜风清润与星辉同频。',
  valentine: '干湿三百十一章 · 丹心星扣藏两心相依的温润微风，发丝轻扬皆成甜美读数。',
  dragonboat: '干湿三百十一章 · 龙舟竞渡迎端午江上清风，干湿星仪记下水汽舒爽的航程。',
  qixi: '干湿三百十一章 · 星桥拱门连结银河清露，七夕双影在通风双穹间温柔重逢。',
  midautumn: '干湿三百十一章 · 冰轮清辉凝作中秋玉露，穹阁定格秋夜最宜人的澄澈刻度。'
});

/**
 * 按章节序号或节日代号查询天途干湿球自记星仪穹阁与栗发冠扣三百十一章诗篇，兼容数字与前缀格式。
 */
export function getPsychrometerRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return PSYCHROMETER_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const EVAPORIMETER_PAVILION_CLASP_ODES = Object.freeze({
  'story-0': '蒸发三百十二章 · 云海蒸发量自记星仪华亭映雪象牙台，拾光顶弧扣量初晴水汽通量。',
  'story-1': '蒸发三百十二章 · 冰晶棱塔凝霜水升华微痕，双柱共衡云海晨岚的轻盈升腾。',
  'story-2': '蒸发三百十二章 · 金钩弦月映流金毫米蒸发刻度环，栗发微动而浮子自记成行。',
  'story-3': '蒸发三百十二章 · 兰舟载晴空平仪穿云东行，星湖波面与华亭北斗金星水天循环。',
  'story-4': '蒸发三百十二章 · 齿轮转自记卷筒录昼夜蒸发速率，皇家蓝环座定格晴风暖阳。',
  'story-5': '蒸发三百十二章 · 五芒金星照彻华亭终章天穹，雪羽翼下水汽化云喜迎破晓。',
  halloween: '蒸发三百十二章 · 南瓜琥珀映暖橙夜露微散，万圣轻雾亦在星仪中温柔记录。',
  thanksgiving: '蒸发三百十二章 · 麦穗锥柱记丰年晴秋水汽平衡，感恩之光静栖于发顶金环。',
  christmas: '蒸发三百十二章 · 冬青金锥立新雪华亭之上，圣夜寒空静谧而刻度安然。',
  newyear: '蒸发三百十二章 · 赤绯新星跃出云海东隅，元旦首日晴昼蒸发曲线一笔落定。',
  spring: '蒸发三百十二章 · 樱粉花徽伴春水微暖化云，自记笔尖划出万物萌发的生机弧。',
  lantern: '蒸发三百十二章 · 朱灯圆影悬于双柱之巅，上元暖灯映照云海柔润清波。',
  valentine: '蒸发三百十二章 · 丹心星扣藏两心化作云霞的柔情，微风拂发皆成暖意读数。',
  dragonboat: '蒸发三百十二章 · 龙舟竞渡劈开端午晴江，蒸发星仪记下水汽升腾的豪情。',
  qixi: '蒸发三百十二章 · 星桥拱门连结银河云露，七夕双影在静水双穹间重逢。',
  midautumn: '蒸发三百十二章 · 冰轮清辉静照中秋星湖，华亭定格波平如镜的澄澈刻度。'
});

/**
 * 按章节序号或节日代号查询云海蒸发量自记星仪华亭与栗发顶弧发扣三百十二章颂辞，兼容数字与前缀格式。
 */
export function getEvaporimeterPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return EVAPORIMETER_PAVILION_CLASP_ODES[normalized] || '';
}

const BAROCYCLONOMETER_BELFRY_CLASP_SONNETS = Object.freeze({
  'story-0': '气旋三百十三章 · 天途气旋气压自记星仪钟阁立雪象牙台，拾光发脊扣定顺风航向。',
  'story-1': '气旋三百十三章 · 冰晶棱塔辨高空等压梯度，双柱共引天途避开霜风涡流。',
  'story-2': '气旋三百十三章 · 金钩弦月映流金罗盘刻度环，栗发微动而气压方位自记成行。',
  'story-3': '气旋三百十三章 · 兰舟载晴空平仪乘风东渡，星湖波平与钟阁北斗金星遥相呼应。',
  'story-4': '气旋三百十三章 · 齿轮转自记卷筒录昼夜风压脉络，皇家蓝环座护航万里云程。',
  'story-5': '气旋三百十三章 · 五芒金星照彻钟阁终章苍穹，雪羽翼下风云归顺直迎破晓。',
  halloween: '气旋三百十三章 · 南瓜琥珀映暖橙夜风涡旋，万圣巡游亦有星仪指引归途。',
  thanksgiving: '气旋三百十三章 · 麦穗锥柱记丰年顺风高压脊，感恩之光静栖于发脊金环。',
  christmas: '气旋三百十三章 · 冬青金锥立新雪钟阁之上，圣夜风静雪安而星辉朗照。',
  newyear: '气旋三百十三章 · 赤绯新星跃出天途东檐，元旦首日稳健高气压一笔落定。',
  spring: '气旋三百十三章 · 樱粉花徽伴春风暖脊东移，自记笔尖划出和风拂面的轨迹。',
  lantern: '气旋三百十三章 · 朱灯圆影悬于双柱之巅，上元微风轻托万家灯火升空。',
  valentine: '气旋三百十三章 · 丹心星扣藏两心同舟的顺风罗盘，发丝轻扬皆成安心读数。',
  dragonboat: '气旋三百十三章 · 龙舟竞渡借端午顺风破浪，气旋星仪记下劈波斩浪的航标。',
  qixi: '气旋三百十三章 · 星桥拱门连结银河静风带，七夕双影在罗盘双穹间安然相会。',
  midautumn: '气旋三百十三章 · 冰轮清辉静照中秋万里晴空，钟阁定格风清月朗的团圆刻度。'
});

/**
 * 按章节序号或节日代号查询天途气旋气压自记星仪钟阁与栗发脊发扣三百十三章诗篇，兼容数字与前缀格式。
 */
export function getBarocyclonometerBelfryClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return BAROCYCLONOMETER_BELFRY_CLASP_SONNETS[normalized] || '';
}

const ELECTROMETER_BELVEDERE_CLASP_CANTICLES = Object.freeze({
  'story-0': '电位三百十四章 · 云海静电电位自记星仪观云阁悬雪象牙台，拾光冠扣感晴空大气电势。',
  'story-1': '电位三百十四章 · 冰晶棱塔引高云电荷梯度，双柱共衡天海晨岚的静谧电场。',
  'story-2': '电位三百十四章 · 金钩弦月映流金象限金箔刻度环，栗发微动而电势自记成行。',
  'story-3': '电位三百十四章 · 兰舟载晴空平仪穿云东行，星湖波光与观云阁金星电脉相连。',
  'story-4': '电位三百十四章 · 齿轮转自记卷筒录昼夜晴天电位，皇家蓝屏蔽环座定格安宁云天。',
  'story-5': '电位三百十四章 · 五芒金星照彻观云阁终章苍穹，雪羽翼下电势平和喜迎破晓。',
  halloween: '电位三百十四章 · 南瓜琥珀映暖橙夜空微电，万圣星火亦在星仪中轻灵跳跃。',
  thanksgiving: '电位三百十四章 · 麦穗锥柱记丰年秋日稳态电势，感恩之光静栖于发冠金环。',
  christmas: '电位三百十四章 · 冬青金锥立新雪观云阁之上，圣夜晶雪带起清脆微光刻度。',
  newyear: '电位三百十四章 · 赤绯新星跃出云海东隅，元旦首日晴天大气电位一笔落定。',
  spring: '电位三百十四章 · 樱粉花徽伴春雷未动之前的晴风，自记笔尖划出柔和电势弧。',
  lantern: '电位三百十四章 · 朱灯圆影悬于双柱之巅，上元灯火与高空微电交相辉映。',
  valentine: '电位三百十四章 · 丹心星扣藏两心触电般的默契共鸣，微风拂发皆成心动读数。',
  dragonboat: '电位三百十四章 · 龙舟竞渡迎端午江天豪气，电位星仪记下云水激荡的脉搏。',
  qixi: '电位三百十四章 · 星桥拱门连结银河电离微光，七夕双影在金箔双穹间重逢。',
  midautumn: '电位三百十四章 · 冰轮清辉静照中秋平流晴海，观云阁定格无雷无雨的澄澈夜色。'
});

/**
 * 按章节序号或节日代号查询云海静电电位自记星仪观云阁与栗发冠扣三百十四章歌咏，兼容数字与前缀格式。
 */
export function getElectrometerBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ELECTROMETER_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const KERAUNOGRAPH_ROTUNDA_CLASP_SONNETS = Object.freeze({
  'story-0': '远雷三百十五章 · 天途雷电远测自记星仪穹阁悬雪象牙台，拾光顶弧扣聆天边清响。',
  'story-1': '远雷三百十五章 · 冰晶棱塔辨千里天电脉冲，双柱共守霜雪天途的晴空净界。',
  'story-2': '远雷三百十五章 · 金钩弦月映流金谐振刻度环，栗发微动而远空方位自记成行。',
  'story-3': '远雷三百十五章 · 兰舟载晴空平仪安渡云海，星湖波静与穹阁北斗金星遥相呼应。',
  'story-4': '远雷三百十五章 · 齿轮转自记卷筒录昼夜天电回响，皇家蓝环座护佑万里晴程。',
  'story-5': '远雷三百十五章 · 五芒金星照彻穹阁终章天路，雪羽翼下雷息云开直迎破晓。',
  halloween: '远雷三百十五章 · 南瓜琥珀映暖橙夜空微响，万圣远天亦化作星仪轻柔节拍。',
  thanksgiving: '远雷三百十五章 · 麦穗锥柱记丰年秋雷收声，感恩之光静栖于发顶金环。',
  christmas: '远雷三百十五章 · 冬青金锥立新雪穹阁之上，圣夜万籁俱寂而星辉澄明。',
  newyear: '远雷三百十五章 · 赤绯新星跃出天途东檐，元旦首日安宁天电读数一笔落定。',
  spring: '远雷三百十五章 · 樱粉花徽伴惊蛰第一声轻雷，自记笔尖划出春醒万物的弧线。',
  lantern: '远雷三百十五章 · 朱灯圆影悬于双柱之巅，上元欢歌与高空清波同频回响。',
  valentine: '远雷三百十五章 · 丹心星扣藏两心遥相呼应的脉冲，发丝轻扬皆成默契读数。',
  dragonboat: '远雷三百十五章 · 龙舟竞渡伴端午江鼓如雷，远测星仪记下百舸争流的回音。',
  qixi: '远雷三百十五章 · 星桥拱门连结银河静谧天路，七夕双影在谐振双穹间重逢。',
  midautumn: '远雷三百十五章 · 冰轮清辉静照中秋无雷晴夜，穹阁定格万里清朗的团圆刻度。'
});

/**
 * 按章节序号或节日代号查询天途雷电远测自记星仪穹阁与栗发顶弧发扣三百十五章诗篇，兼容数字与前缀格式。
 */
export function getKeraunographRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return KERAUNOGRAPH_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const METEOROSPECTROGRAPH_PAVILION_CLASP_ODES = Object.freeze({
  'story-0': '流谱三百十六章 · 云海流星摄谱自记星仪华亭映雪象牙台，拾光冠扣析流星初道光谱。',
  'story-1': '流谱三百十六章 · 冰晶棱塔折天外流星辉线，双柱共定霜夜云海的绚烂波长。',
  'story-2': '流谱三百十六章 · 金钩弦月映流金光栅刻度环，栗发微动而星迹谱线自记成行。',
  'story-3': '流谱三百十六章 · 兰舟载晴空平仪穿云东行，星湖流影与华亭北斗金星交相辉映。',
  'story-4': '流谱三百十六章 · 齿轮转自记卷筒录彻夜流星雨谱，皇家蓝环座珍藏天际银辉。',
  'story-5': '流谱三百十六章 · 五芒金星照彻华亭终章天穹，雪羽翼下群星归航直迎破晓。',
  halloween: '流谱三百十六章 · 南瓜琥珀映暖橙流星尾迹，万圣夜空亦划出璀璨金芒。',
  thanksgiving: '流谱三百十六章 · 麦穗锥柱记丰年秋夜流星祈愿，感恩之光静栖于发冠金环。',
  christmas: '流谱三百十六章 · 冬青金锥立新雪华亭之上，圣夜流星划过银白穹顶成诗。',
  newyear: '流谱三百十六章 · 赤绯新星跃出云海东隅，元旦首颗许愿流星谱线一笔落定。',
  spring: '流谱三百十六章 · 樱粉花徽伴春夜流星轻落，自记笔尖划出浪漫波长曲线。',
  lantern: '流谱三百十六章 · 朱灯圆影悬于双柱之巅，上元灯雨与天边流星同放光明。',
  valentine: '流谱三百十六章 · 丹心星扣藏两心共许的流星心愿，发丝轻扬皆成璀璨读数。',
  dragonboat: '流谱三百十六章 · 龙舟竞渡映端午夜江星影，摄谱星仪记下水天飞星的华彩。',
  qixi: '流谱三百十六章 · 星桥拱门连结银河飞星，七夕双影在棱镜光谱间浪漫重逢。',
  midautumn: '流谱三百十六章 · 冰轮清辉伴中秋偶落流星，华亭定格月明星稀的清丽刻度。'
});

/**
 * 按章节序号或节日代号查询云海流星摄谱自记星仪华亭与栗发冠扣三百十六章颂辞，兼容数字与前缀格式。
 */
export function getMeteorospectrographPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return METEOROSPECTROGRAPH_PAVILION_CLASP_ODES[normalized] || '';
}

const AURORAGRAPH_BELFRY_CLASP_SONNETS = Object.freeze({
  'story-0': '极光三百十七章 · 天途极光全天自记星仪钟阁立雪象牙台，拾光发脊扣摄星澜光幕。',
  'story-1': '极光三百十七章 · 冰晶棱塔映北境冰蓝极光弧，双柱共绘霜夜天途的光帘经纬。',
  'story-2': '极光三百十七章 · 金钩弦月映流金磁纬刻度环，栗发微动而全天光弧自记成行。',
  'story-3': '极光三百十七章 · 兰舟载晴空平仪穿光幕东渡，星湖倒影与钟阁北斗金星流彩相映。',
  'story-4': '极光三百十七章 · 齿轮转自记卷筒录彻夜极光波澜，皇家蓝环座珍藏高空星辉。',
  'story-5': '极光三百十七章 · 五芒金星照彻钟阁终章苍穹，雪羽翼下光幕化作破晓霞衣。',
  halloween: '极光三百十七章 · 南瓜琥珀映暖橙夜幕光带，万圣高天亦流淌梦幻金辉。',
  thanksgiving: '极光三百十七章 · 麦穗锥柱记丰年秋夜静谧光弧，感恩之光静栖于发脊金环。',
  christmas: '极光三百十七章 · 冬青金锥立新雪钟阁之上，圣夜冰蓝光帘垂落银白穹顶。',
  newyear: '极光三百十七章 · 赤绯新星跃出天途东檐，元旦首道极光全天图谱一笔落定。',
  spring: '极光三百十七章 · 樱粉花徽伴春夜微光轻舞，自记笔尖划出柔美磁纬曲线。',
  lantern: '极光三百十七章 · 朱灯圆影悬于双柱之巅，上元灯河与天际光幕交织生辉。',
  valentine: '极光三百十七章 · 丹心星扣藏两心共仰的漫天光帘，发丝轻扬皆成浪漫读数。',
  dragonboat: '极光三百十七章 · 龙舟竞渡映端午晴夜天光，极光星仪记下江天同明的波影。',
  qixi: '极光三百十七章 · 星桥拱门连结银河光幕，七夕双影在全天穹镜间温柔相逢。',
  midautumn: '极光三百十七章 · 冰轮清辉伴中秋高空微光，钟阁定格月朗星清的澄澈刻度。'
});

/**
 * 按章节序号或节日代号查询天途极光全天自记星仪钟阁与栗发脊发扣三百十七章诗篇，兼容数字与前缀格式。
 */
export function getAuroragraphBelfryClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return AURORAGRAPH_BELFRY_CLASP_SONNETS[normalized] || '';
}

const MAGNETOMETER_BELVEDERE_CLASP_CANTICLES = Object.freeze({
  'story-0': '地磁三百十八章 · 云海地磁强度自记星仪观云阁悬雪象牙台，拾光冠扣定北极子午磁线。',
  'story-1': '地磁三百十八章 · 冰晶棱塔循高纬地磁流线，双柱共引霜雪云海的不迷航向。',
  'story-2': '地磁三百十八章 · 金钩弦月映流金磁偏角刻度环，栗发微动而三轴磁通自记成行。',
  'story-3': '地磁三百十八章 · 兰舟载晴空平仪循磁向东行，星湖波光与观云阁北斗金星同归北辰。',
  'story-4': '地磁三百十八章 · 齿轮转自记卷筒录昼夜地磁静日变化，皇家蓝环座护佑安稳航程。',
  'story-5': '地磁三百十八章 · 五芒金星照彻观云阁终章苍穹，雪羽翼下万针指北直迎破晓。',
  halloween: '地磁三百十八章 · 南瓜琥珀映暖橙夜空磁针，万圣迷雾中亦有星仪指明方向。',
  thanksgiving: '地磁三百十八章 · 麦穗锥柱记丰年地磁平静日，感恩之光静栖于发冠金环。',
  christmas: '地磁三百十八章 · 冬青金锥立新雪观云阁之上，圣夜北极星与磁轴交汇生辉。',
  newyear: '地磁三百十八章 · 赤绯新星跃出云海东隅，元旦首日正北磁偏读数一笔落定。',
  spring: '地磁三百十八章 · 樱粉花徽伴候鸟循地磁北归，自记笔尖划出春日归航曲线。',
  lantern: '地磁三百十八章 · 朱灯圆影悬于双柱之巅，上元灯阵循天星磁脉井然铺展。',
  valentine: '地磁三百十八章 · 丹心星扣藏两心相吸的恒定磁力，微风拂发皆成坚定读数。',
  dragonboat: '地磁三百十八章 · 龙舟竞渡循端午正南航道，地磁星仪记下笔直破浪的锋芒。',
  qixi: '地磁三百十八章 · 星桥拱门连结银河南北磁极，七夕双影在三轴穹镜间重逢。',
  midautumn: '地磁三百十八章 · 冰轮清辉静照中秋平稳磁场，观云阁定格天人合一的团圆刻度。'
});

/**
 * 按章节序号或节日代号查询云海地磁强度自记星仪观云阁与栗发冠扣三百十八章歌咏，兼容数字与前缀格式。
 */
export function getMagnetometerBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return MAGNETOMETER_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const IONOGRAPH_ROTUNDA_CLASP_SONNETS = Object.freeze({
  'story-0': '电离三百十九章 · 天途电离层探空自记星仪穹阁悬雪象牙台，拾光顶弧扣测高天反射虚高。',
  'story-1': '电离三百十九章 · 冰晶棱塔凝电离层临界频率，双柱共传霜雪天途的星际清音。',
  'story-2': '电离三百十九章 · 金钩弦月映流金扫频刻度环，栗发微动而高空回波自记成行。',
  'story-3': '电离三百十九章 · 兰舟载晴空平仪穿云东渡，星湖波光与穹阁北斗金星遥传信使。',
  'story-4': '电离三百十九章 · 齿轮转自记卷筒录昼夜频高曲线，皇家蓝环座连接万里云端。',
  'story-5': '电离三百十九章 · 五芒金星照彻穹阁终章天路，雪羽翼下天波畅达直迎破晓。',
  halloween: '电离三百十九章 · 南瓜琥珀映暖橙夜空天波，万圣远讯亦在星仪中清亮回响。',
  thanksgiving: '电离三百十九章 · 麦穗锥柱记丰年高空平稳频谱，感恩之音静栖于发顶金环。',
  christmas: '电离三百十九章 · 冬青金锥立新雪穹阁之上，圣夜钟声借高空天波传遍四方。',
  newyear: '电离三百十九章 · 赤绯新星跃出天途东檐，元旦首道电离频高图一笔落定。',
  spring: '电离三百十九章 · 樱粉花徽伴春日日照渐强，自记笔尖划出高空回波的欢快曲线。',
  lantern: '电离三百十九章 · 朱灯圆影悬于双柱之巅，上元佳音随天波直达万里星河。',
  valentine: '电离三百十九章 · 丹心星扣藏两心跨越山海的同频回波，发丝轻扬皆成心音读数。',
  dragonboat: '电离三百十九章 · 龙舟竞渡传端午江天号子，探空星仪记下激昂回荡的频率。',
  qixi: '电离三百十九章 · 星桥拱门连结银河天波鹊桥，七夕双影在扫频双穹间互通心曲。',
  midautumn: '电离三百十九章 · 冰轮清辉伴中秋千里共婵娟，穹阁定格天涯共此时的清朗刻度。'
});

/**
 * 按章节序号或节日代号查询天途电离层探空自记星仪穹阁与栗发顶弧发扣三百十九章诗篇，兼容数字与前缀格式。
 */
export function getIonographRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return IONOGRAPH_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const CORONAMETER_PAVILION_CLASP_ODES = Object.freeze({
  'story-0': '冕度三百二十章 · 云海日冕光度自记星仪华亭映雪象牙台，拾光冠扣摄白昼外冕银辉。',
  'story-1': '冕度三百二十章 · 冰晶棱塔析日冕偏振流光，双柱共衡霜雪云海的高空光冕。',
  'story-2': '冕度三百二十章 · 金钩弦月映流金遮光衍射环，栗发微动而外冕光度自记成行。',
  'story-3': '冕度三百二十章 · 兰舟载晴空平仪穿云东行，星湖波光与华亭北斗金星冕华相映。',
  'story-4': '冕度三百二十章 · 齿轮转自记卷筒录昼夜日冕流线，皇家蓝环座定格珍珠般光轮。',
  'story-5': '冕度三百二十章 · 五芒金星照彻华亭终章天穹，雪羽翼下金冕绽放直迎破晓。',
  halloween: '冕度三百二十章 · 南瓜琥珀映暖橙夜空星冕，万圣烛光亦化作柔和金环。',
  thanksgiving: '冕度三百二十章 · 麦穗锥柱记丰年秋阳柔冕，感恩之光静栖于发冠金环。',
  christmas: '冕度三百二十章 · 冬青金锥立新雪华亭之上，圣夜星冕垂落银白穹顶成颂。',
  newyear: '冕度三百二十章 · 赤绯新星跃出云海东隅，元旦首道破晓金冕光度一笔落定。',
  spring: '冕度三百二十章 · 樱粉花徽伴春阳金冕舒展，自记笔尖划出温暖流光曲线。',
  lantern: '冕度三百二十章 · 朱灯圆影悬于双柱之巅，上元灯晕如日冕般璀璨圆融。',
  valentine: '冕度三百二十章 · 丹心星扣藏两心相拥的光冕温情，发丝轻扬皆成灿烂读数。',
  dragonboat: '冕度三百二十章 · 龙舟竞渡迎端午烈日金冕，光度星仪记下江天辉映的冠冕。',
  qixi: '冕度三百二十章 · 星桥拱门连结银河星冕，七夕双影在偏振双穹间重逢。',
  midautumn: '冕度三百二十章 · 冰轮清辉漾开中秋月华光冕，华亭定格团圆夜最澄澈的银环。'
});

/**
 * 按章节序号或节日代号查询云海日冕光度自记星仪华亭与栗发冠扣三百二十章颂辞，兼容数字与前缀格式。
 */
export function getCoronameterPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return CORONAMETER_PAVILION_CLASP_ODES[normalized] || '';
}

const SPECTROPOLARIMETER_BELFRY_CLASP_SONNETS = Object.freeze({
  'story-0': '偏谱三百二十一章 · 天途分光偏振自记星仪钟阁立雪象牙台，拾光发脊扣析天光斯托克斯谱。',
  'story-1': '偏谱三百二十一章 · 冰晶棱塔解双折射冰云偏振，双柱共绘霜雪天途的精细光矢量。',
  'story-2': '偏谱三百二十一章 · 金钩弦月映流金波片刻度环，栗发微动而分光偏振自记成行。',
  'story-3': '偏谱三百二十一章 · 兰舟载晴空平仪穿云东渡，星湖反射偏振与钟阁北斗金星遥相呼应。',
  'story-4': '偏谱三百二十一章 · 齿轮转自记卷筒录昼夜星光圆偏振，皇家蓝环座定格高穹星芒。',
  'story-5': '偏谱三百二十一章 · 五芒金星照彻钟阁终章苍穹，雪羽翼下万缕偏振光同归破晓。',
  halloween: '偏谱三百二十一章 · 南瓜琥珀映暖橙夜雾偏振光，万圣星火亦析出瑰丽谱线。',
  thanksgiving: '偏谱三百二十一章 · 麦穗锥柱记丰年秋空偏振天顶环，感恩之光静栖于发脊金环。',
  christmas: '偏谱三百二十一章 · 冬青金锥立新雪钟阁之上，圣夜冰晶折射出纯净偏振星华。',
  newyear: '偏谱三百二十一章 · 赤绯新星跃出天途东檐，元旦首道晨光偏振谱一笔落定。',
  spring: '偏谱三百二十一章 · 樱粉花徽伴春阳蔚蓝偏振带，自记笔尖划出蜜蜂寻花的导航弧。',
  lantern: '偏谱三百二十一章 · 朱灯圆影悬于双柱之巅，上元灯彩在波片双穹间流转生辉。',
  valentine: '偏谱三百二十一章 · 丹心星扣藏两心同向振动的星光，发丝轻扬皆成专一读数。',
  dragonboat: '偏谱三百二十一章 · 龙舟竞渡消去端午水面眩光，分光偏振星仪记下清澈水纹。',
  qixi: '偏谱三百二十一章 · 星桥拱门连结银河星光偏振轴，七夕双影在双折射穹镜间重逢。',
  midautumn: '偏谱三百二十一章 · 冰轮清辉洒下中秋柔和线偏振，钟阁定格万里无云的皎洁刻度。'
});

/**
 * 按章节序号或节日代号查询天途分光偏振自记星仪钟阁与栗发脊发扣三百二十一章诗篇，兼容数字与前缀格式。
 */
export function getSpectropolarimeterBelfryClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return SPECTROPOLARIMETER_BELFRY_CLASP_SONNETS[normalized] || '';
}

const REFRACTOMETER_BELVEDERE_CLASP_CANTICLES = Object.freeze({
  'story-0': '折光三百二十二章 · 云海大气折光自记星仪观云阁悬雪象牙台，拾光冠扣校地平蒙气差星位。',
  'story-1': '折光三百二十二章 · 冰晶棱塔析寒空密度梯度折光，双柱共准霜雪云海的真高度角。',
  'story-2': '折光三百二十二章 · 金钩弦月映流金天顶距折光环，栗发微动而晨昏蒙气曲线自记成行。',
  'story-3': '折光三百二十二章 · 兰舟载晴空平仪破云东行，星湖水汽折射与观云阁北斗金星同归准线。',
  'story-4': '折光三百二十二章 · 齿轮转自记卷筒录昼夜温压折光常数，皇家蓝环座澄明高天视界。',
  'story-5': '折光三百二十二章 · 五芒金星照彻观云阁终章苍穹，雪羽翼下破晓晨星跃出地平真轨。',
  halloween: '折光三百二十二章 · 南瓜琥珀映暖橙夜雾微折星光，万圣幻影中星仪仍锁定真实航标。',
  thanksgiving: '折光三百二十二章 · 麦穗锥柱记丰年秋高气爽低折光差，感恩之光静栖于发冠金环。',
  christmas: '折光三百二十二章 · 冬青金锥立新雪观云阁之上，圣夜寒晶折射出清澈无瑕的北辰星芒。',
  newyear: '折光三百二十二章 · 赤绯新星跃出云海东隅地平线，元旦首道曙光折光角一笔落定。',
  spring: '折光三百二十二章 · 樱粉花徽伴春风暖流轻折晨曦，自记笔尖划出柔和升腾的朝霞弧。',
  lantern: '折光三百二十二章 · 朱灯圆影悬于双柱之巅，上元万盏灯辉经清气折射愈显澄澈。',
  valentine: '折光三百二十二章 · 丹心星扣藏两心毫无偏差的清澈目光，发丝轻扬皆成真挚读数。',
  dragonboat: '折光三百二十二章 · 龙舟竞渡迎端午江面晴朗日晖，折光星仪记下笔直透亮的天际线。',
  qixi: '折光三百二十二章 · 星桥拱门连结银河澄明大气窗，七夕双星不因云气折射而分毫错位。',
  midautumn: '折光三百二十二章 · 冰轮清辉初升地平蒙气柔金，观云阁定格中秋明月最圆满的真姿。'
});

/**
 * 按章节序号或节日代号查询云海大气折光自记星仪观云阁与栗发冠扣三百二十二章歌咏，兼容数字与前缀格式。
 */
export function getRefractometerBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return REFRACTOMETER_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const PYRHELIOGRAPH_ROTUNDA_CLASP_SONNETS = Object.freeze({
  'story-0': '银射三百二十三章 · 天途银盘日射自记星仪穹阁悬雪象牙台，拾光顶弧扣测高空太阳常数真值。',
  'story-1': '银射三百二十三章 · 冰晶棱塔凝寒霄纯净直射光束，双柱共校霜雪天途的银盘热流。',
  'story-2': '银射三百二十三章 · 金钩弦月映流金准直遮光刻度环，栗发微动而直射日射量自记成行。',
  'story-3': '银射三百二十三章 · 兰舟载晴空平仪穿云东渡，星湖朗照与穹阁北斗金星共沐金晖。',
  'story-4': '银射三百二十三章 · 齿轮转自记卷筒录昼夜大气透射积分，皇家蓝环座定格赤道追日轨。',
  'story-5': '银射三百二十三章 · 五芒金星照彻穹阁终章天路，雪羽翼下万丈纯金晨曦直迎破晓。',
  halloween: '银射三百二十三章 · 南瓜琥珀映暖橙夜空余温，万圣银盘亦记下秋夜澄澈微芒。',
  thanksgiving: '银射三百二十三章 · 麦穗锥柱记丰年秋阳饱满分贝，感恩暖意静栖于发顶金环。',
  christmas: '银射三百二十三章 · 冬青金锥立新雪穹阁之上，圣夜晴雪反照冬日暖金光束。',
  newyear: '银射三百二十三章 · 赤绯新星跃出天途东檐，元旦首束直射晨阳读数一笔落定。',
  spring: '银射三百二十三章 · 樱粉花徽伴春昼日射渐暖，自记笔尖划出万物苏醒的灿烂曲线。',
  lantern: '银射三百二十三章 · 朱灯圆影悬于双柱之巅，上元银盘辉映千门灯火如昼。',
  valentine: '银射三百二十三章 · 丹心星扣藏两心恒久如一的炽热光芒，发丝轻扬皆成温暖读数。',
  dragonboat: '银射三百二十三章 · 龙舟竞渡迎端午正午朗日金辉，银盘星仪记下最充沛的阳和气象。',
  qixi: '银射三百二十三章 · 星桥拱门连结银河晴朗天窗，七夕双影在追日双穹间重逢。',
  midautumn: '银射三百二十三章 · 冰轮清辉映照中秋银盘如镜，穹阁定格秋空最透亮的团圆刻度。'
});

/**
 * 按章节序号或节日代号查询天途银盘日射自记星仪穹阁与栗发顶弧发扣三百二十三章诗篇，兼容数字与前缀格式。
 */
export function getPyrheliographRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return PYRHELIOGRAPH_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const INTERFEROGRAPH_PAVILION_CLASP_ODES = Object.freeze({
  'story-0': '干涉三百二十四章 · 云海天光干涉自记星仪华亭映雪象牙台，拾光冠扣析高空夜气辉同心圆环。',
  'story-1': '干涉三百二十四章 · 冰晶棱塔叠法布里标准具相干光波，双柱共校霜雪云海的多普勒风速。',
  'story-2': '干涉三百二十四章 · 金钩弦月映流金光程差刻度环，栗发微动而精细干涉条纹自记成行。',
  'story-3': '干涉三百二十四章 · 兰舟载晴空平仪穿云东行，星湖涟漪与华亭北斗金星相干辉映。',
  'story-4': '干涉三百二十四章 · 齿轮转自记卷筒录昼夜气辉谱线位移，皇家蓝环座定格亚埃级精度。',
  'story-5': '干涉三百二十四章 · 五芒金星照彻华亭终章天穹，雪羽翼下万道同相星波汇成破晓。',
  halloween: '干涉三百二十四章 · 南瓜琥珀映暖橙夜空相干微环，万圣灯彩亦漾开层层金纹。',
  thanksgiving: '干涉三百二十四章 · 麦穗锥柱记丰年高空平稳气辉，感恩之光静栖于发冠金环。',
  christmas: '干涉三百二十四章 · 冬青金锥立新雪华亭之上，圣夜星光凝成纯净同心银冕。',
  newyear: '干涉三百二十四章 · 赤绯新星跃出云海东隅，元旦首组天光干涉圆环一笔落定。',
  spring: '干涉三百二十四章 · 樱粉花徽伴春夜晴空澄澈光波，自记笔尖划出如水波般匀称的条纹。',
  lantern: '干涉三百二十四章 · 朱灯圆影悬于双柱之巅，上元灯晕与星仪干涉环同心共圆。',
  valentine: '干涉三百二十四章 · 丹心星扣藏两心同频相干的明亮波峰，发丝轻扬皆成共振读数。',
  dragonboat: '干涉三百二十四章 · 龙舟竞渡激起端午江面同心水纹，干涉星仪记下天地相映的节拍。',
  qixi: '干涉三百二十四章 · 星桥拱门连结银河相干双星，七夕双影在分束双穹间重逢。',
  midautumn: '干涉三百二十四章 · 冰轮清辉漾开中秋层层月华圆环，华亭定格团圆夜最和谐的相位。'
});

/**
 * 按章节序号或节日代号查询云海天光干涉自记星仪华亭与栗发冠扣三百二十四章颂辞，兼容数字与前缀格式。
 */
export function getInterferographPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return INTERFEROGRAPH_PAVILION_CLASP_ODES[normalized] || '';
}

const BOLIDEGRAPH_BELFRY_CLASP_SONNETS = Object.freeze({
  'story-0': '流火三百二十五章 · 天途火流星天光自记星仪钟阁立雪象牙台，拾光发脊扣测全天流火辐射点真轨。',
  'story-1': '流火三百二十五章 · 冰晶棱塔映旋转快门斩波闪光，双柱共校霜雪天途的流星角速度。',
  'story-2': '流火三百二十五章 · 金钩弦月映流金全天方位刻度环，栗发微动而亮流星光变曲线自记成行。',
  'story-3': '流火三百二十五章 · 兰舟载晴空平仪穿云东渡，星湖流影与钟阁北斗金星遥映飞星。',
  'story-4': '流火三百二十五章 · 齿轮转自记卷筒录彻夜流星雨峰值通量，皇家蓝环座定格万里银弧。',
  'story-5': '流火三百二十五章 · 五芒金星照彻钟阁终章苍穹，雪羽翼下群星划破长夜直迎破晓。',
  halloween: '流火三百二十五章 · 南瓜琥珀映暖橙夜空金芒飞星，万圣许愿亦在全天穹镜中定格。',
  thanksgiving: '流火三百二十五章 · 麦穗锥柱记丰年秋夜狮子座流光，感恩心愿静栖于发脊金环。',
  christmas: '流火三百二十五章 · 冬青金锥立新雪钟阁之上，圣夜双子座银星划过澄澈冬穹。',
  newyear: '流火三百二十五章 · 赤绯新星跃出天途东檐，元旦象限仪座首道流星弧一笔落定。',
  spring: '流火三百二十五章 · 樱粉花徽伴春夜天琴座微光划过，自记笔尖划出轻盈明亮的弧线。',
  lantern: '流火三百二十五章 · 朱灯圆影悬于双柱之巅，上元灯火与高天飞星交相辉映。',
  valentine: '流火三百二十五章 · 丹心星扣藏两心同看流星的心愿轨迹，发丝轻扬皆成璀璨读数。',
  dragonboat: '流火三百二十五章 · 龙舟竞渡迎端午夏夜清朗星穹，流火星仪记下破空疾驰的锋芒。',
  qixi: '流火三百二十五章 · 星桥拱门连结银河英仙座星雨，七夕双影在全天穹镜间重逢。',
  midautumn: '流火三百二十五章 · 冰轮清辉静照中秋澄澈天幕，钟阁定格月畔飞星最闪耀的瞬息。'
});

/**
 * 按章节序号或节日代号查询天途火流星天光自记星仪钟阁与栗发脊发扣三百二十五章诗篇，兼容数字与前缀格式。
 */
export function getBolidegraphBelfryClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return BOLIDEGRAPH_BELFRY_CLASP_SONNETS[normalized] || '';
}

const ZODIACOGRAPH_BELVEDERE_CLASP_CANTICLES = Object.freeze({
  'story-0': '黄光三百二十六章 · 云海黄道光光度自记星仪观云阁悬雪象牙台，拾光冠扣绘破晓前淡金黄道光锥。',
  'story-1': '黄光三百二十六章 · 冰晶棱塔析行星际微尘散射银辉，双柱共准霜雪云海的对日照中心。',
  'story-2': '黄光三百二十六章 · 金钩弦月映流金黄经距日刻度环，栗发微动而晨昏黄道等照度线自记成行。',
  'story-3': '黄光三百二十六章 · 兰舟载晴空平仪循黄道光桥东行，星湖柔光与观云阁北斗金星同归春分点。',
  'story-4': '黄光三百二十六章 · 齿轮转自记卷筒录彻夜对日照微光起伏，皇家蓝环座澄澈无月深空。',
  'story-5': '黄光三百二十六章 · 五芒金星照彻观云阁终章苍穹，雪羽翼下黄道银锥化作万丈曙光。',
  halloween: '黄光三百二十六章 · 南瓜琥珀映暖橙秋晓东方假曙光，万圣夜尽亦有柔金引路。',
  thanksgiving: '黄光三百二十六章 · 麦穗锥柱记丰年深秋澄净对日照，感恩微光静栖于发冠金环。',
  christmas: '黄光三百二十六章 · 冬青金锥立新雪观云阁之上，圣夜寒空黄道光桥横跨天际。',
  newyear: '黄光三百二十六章 · 赤绯新星跃出云海东隅黄道带，元旦首幅黄道光度图一笔落定。',
  spring: '黄光三百二十六章 · 樱粉花徽伴春分暮色西天黄道金锥，自记笔尖划出最挺拔的光度峰。',
  lantern: '黄光三百二十六章 · 朱灯圆影悬于双柱之巅，上元夜阑仍见天际柔和星尘光带。',
  valentine: '黄光三百二十六章 · 丹心星扣藏两心跨越黄道十二宫的守望，发丝轻扬皆成温柔读数。',
  dragonboat: '黄光三百二十六章 · 龙舟竞渡迎端午夏夜清透星尘，黄道光星仪记下浩瀚天河余晖。',
  qixi: '黄光三百二十六章 · 星桥拱门连结银河与黄道光带交汇处，七夕双影在微光穹镜间重逢。',
  midautumn: '黄光三百二十六章 · 冰轮清辉与中秋秋分晨光金锥相望，观云阁定格天地澄明的刻度。'
});

/**
 * 按章节序号或节日代号查询云海黄道光光度自记星仪观云阁与栗发冠扣三百二十六章歌咏，兼容数字与前缀格式。
 */
export function getZodiacographBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ZODIACOGRAPH_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const TELLUROGRAPH_ROTUNDA_CLASP_SONNETS = Object.freeze({
  'story-0': '地流三百二十七章 · 天途地电流自记星仪穹阁悬雪象牙台，拾光顶弧扣感大地与高天同频微脉。',
  'story-1': '地流三百二十七章 · 冰晶棱塔连南北正交基准线，双柱共校霜雪天途的地电位波纹。',
  'story-2': '地流三百二十七章 · 金钩弦月映流金检流梯度刻度环，栗发微动而昼夜大地脉动自记成行。',
  'story-3': '地流三百二十七章 · 兰舟载晴空平仪穿云东渡，星湖潮汐与穹阁北斗金星天地相通。',
  'story-4': '地流三百二十七章 · 齿轮转自记卷筒录晨昏太阳风感应微流，皇家蓝环座守护静谧山河。',
  'story-5': '地流三百二十七章 · 五芒金星照彻穹阁终章天路，雪羽翼下地脉安宁共迎破晓。',
  halloween: '地流三百二十七章 · 南瓜琥珀映暖橙秋夜大地微温，万圣步履亦化作轻快波纹。',
  thanksgiving: '地流三百二十七章 · 麦穗锥柱记丰年沃野平稳地流，感恩脉搏静栖于发顶金环。',
  christmas: '地流三百二十七章 · 冬青金锥立新雪穹阁之上，圣夜大地深处流淌温暖安详的和弦。',
  newyear: '地流三百二十七章 · 赤绯新星跃出天途东檐，元旦首道大地晨曦脉动一笔落定。',
  spring: '地流三百二十七章 · 樱粉花徽伴春雷复苏大地生机，自记笔尖划出万物萌发的律动。',
  lantern: '地流三百二十七章 · 朱灯圆影悬于双柱之巅，上元灯街欢声与大地脉搏同频共鸣。',
  valentine: '地流三百二十七章 · 丹心星扣藏两心贴近大地的踏实心跳，发丝轻扬皆成默契读数。',
  dragonboat: '地流三百二十七章 · 龙舟竞渡激荡端午江岸回响，地电流星仪记下整齐划一的鼓点。',
  qixi: '地流三百二十七章 · 星桥拱门连结天河与人间脉络，七夕双影在感应双穹间重逢。',
  midautumn: '地流三百二十七章 · 冰轮清辉静抚中秋万里山川，穹阁定格天地同频的澄澈刻度。'
});

/**
 * 按章节序号或节日代号查询天途地电流自记星仪穹阁与栗发顶弧发扣三百二十七章诗篇，兼容数字与前缀格式。
 */
export function getTellurographRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return TELLUROGRAPH_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const SELENOPOLARIMETER_PAVILION_CLASP_ODES = Object.freeze({
  'story-0': '月偏三百二十八章 · 云海月华偏振自记星仪华亭映雪象牙台，拾光冠扣测利奥月海相位偏振真谱。',
  'story-1': '月偏三百二十八章 · 冰晶棱塔析弦月银辉负偏振分支，双柱共校霜雪云海的月壤粒径曲线。',
  'story-2': '月偏三百二十八章 · 金钩弦月映流金月龄相位角刻度环，栗发微动而月华偏振度自记成行。',
  'story-3': '月偏三百二十八章 · 兰舟载晴空平仪沐月东行，星湖波影与华亭北斗金星偏振相映。',
  'story-4': '月偏三百二十八章 · 齿轮转自记卷筒录朔望周期月光偏振角，皇家蓝环座定格澄澈银轮。',
  'story-5': '月偏三百二十八章 · 五芒金星照彻华亭终章天穹，雪羽翼下残月清辉渐融破晓晨曦。',
  halloween: '月偏三百二十八章 · 南瓜琥珀映暖橙秋夜凸月偏振光，万圣夜空愈显柔和晶莹。',
  thanksgiving: '月偏三百二十八章 · 麦穗锥柱记丰年秋月清朗偏振带，感恩银辉静栖于发冠金环。',
  christmas: '月偏三百二十八章 · 冬青金锥立新雪华亭之上，圣夜寒月与雪原偏振相映成辉。',
  newyear: '月偏三百二十八章 · 赤绯新星跃出云海东隅，元旦首轮新月偏振读数一笔落定。',
  spring: '月偏三百二十八章 · 樱粉花徽伴春夜娥眉新月轻悬，自记笔尖划出温润的偏振初弧。',
  lantern: '月偏三百二十八章 · 朱灯圆影悬于双柱之巅，上元满月零相角银光纯净无瑕。',
  valentine: '月偏三百二十八章 · 丹心星扣藏两心共沐月华的清澈波段，发丝轻扬皆成温柔读数。',
  dragonboat: '月偏三百二十八章 · 龙舟竞渡迎端午初夏晴夜半月，月偏星仪记下江天澄明银弧。',
  qixi: '月偏三百二十八章 · 星桥拱门连结银河上弦清月，七夕双影在检偏双穹间重逢。',
  midautumn: '月偏三百二十八章 · 冰轮清辉洒满中秋冲日圆月，华亭定格团圆夜最纯净的月华零偏角。'
});

/**
 * 按章节序号或节日代号查询云海月华偏振自记星仪华亭与栗发冠扣三百二十八章颂辞，兼容数字与前缀格式。
 */
export function getSelenopolarimeterPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return SELENOPOLARIMETER_PAVILION_CLASP_ODES[normalized] || '';
}

const HELIOPOLARIGRAPH_BELFRY_CLASP_SONNETS = Object.freeze({
  'story-0': '日偏三百二十九章 · 天途日冕偏振自记星仪钟阁立雪象牙台，拾光发脊扣绘外冕汉勒效应偏振流线。',
  'story-1': '日偏三百二十九章 · 冰晶棱塔解塞曼磁光分束偏振，双柱共校霜雪天途的色球矢量磁力图。',
  'story-2': '日偏三百二十九章 · 金钩弦月映流金日边缘切向偏振环，栗发微动而第二太阳光谱自记成行。',
  'story-3': '日偏三百二十九章 · 兰舟载晴空平仪穿云东渡，星湖金波与钟阁北斗金星共沐晴朗日冕。',
  'story-4': '日偏三百二十九章 · 齿轮转自记卷筒录昼夜日珥线偏振方位，皇家蓝环座定格赤金拱弧。',
  'story-5': '日偏三百二十九章 · 五芒金星照彻钟阁终章苍穹，雪羽翼下金冕偏振光绽放破晓。',
  halloween: '日偏三百二十九章 · 南瓜琥珀映暖橙暮日余冕偏振，万圣天际亦流转柔金弧线。',
  thanksgiving: '日偏三百二十九章 · 麦穗锥柱记丰年秋日澄朗色球谱，感恩暖光静栖于发脊金环。',
  christmas: '日偏三百二十九章 · 冬青金锥立新雪钟阁之上，圣夜冬阳映出清亮纯净的偏振金环。',
  newyear: '日偏三百二十九章 · 赤绯新星跃出天途东檐，元旦首幅日冕矢量偏振图一笔落定。',
  spring: '日偏三百二十九章 · 樱粉花徽伴春阳日冕羽流舒展，自记笔尖划出蓬勃向上的光弧。',
  lantern: '日偏三百二十九章 · 朱灯圆影悬于双柱之巅，上元灯彩与金冕偏振环同辉共灿。',
  valentine: '日偏三百二十九章 · 丹心星扣藏两心如向日葵般同向追光，发丝轻扬皆成炽热读数。',
  dragonboat: '日偏三百二十九章 · 龙舟竞渡迎端午晴昼灿烂金阳，日偏星仪记下最明朗的光冕纹。',
  qixi: '日偏三百二十九章 · 星桥拱门连结白昼金冕与夜幕银河，七夕双影在磁光双穹间重逢。',
  midautumn: '日偏三百二十九章 · 冰轮清辉承接白昼柔金日冕余韵，钟阁定格中秋昼夜皆明的刻度。'
});

/**
 * 按章节序号或节日代号查询天途日冕偏振自记星仪钟阁与栗发脊发扣三百二十九章诗篇，兼容数字与前缀格式。
 */
export function getHeliopolarigraphBelfryClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return HELIOPOLARIGRAPH_BELFRY_CLASP_SONNETS[normalized] || '';
}

const COSMOGRAPH_BELVEDERE_CLASP_CANTICLES = Object.freeze({
  'story-0': '寰象三百三十章 · 云海寰宇星象自记星仪观云阁悬雪象牙台，拾光冠扣合赤道黄道银道三球星历。',
  'story-1': '寰象三百三十章 · 冰晶棱塔定岁差章动千年基准，双柱共校霜雪云海的万象星辰坐标。',
  'story-2': '寰象三百三十章 · 金钩弦月映流金三球同轴刻度环，栗发微动而周天星轨自记成行。',
  'story-3': '寰象三百三十章 · 兰舟载晴空平仪凌云东行，星湖天河与观云阁北斗金星共绘寰宇全图。',
  'story-4': '寰象三百三十章 · 齿轮转自记卷筒录四季廿八宿升落周期，皇家蓝环座总揽浩瀚穹苍。',
  'story-5': '寰象三百三十章 · 五芒金星照彻观云阁终章苍穹，雪羽翼下群星归位直迎三百三十章破晓。',
  halloween: '寰象三百三十章 · 南瓜琥珀映暖橙深秋全天星图，万圣夜穹群星璀璨如炬。',
  thanksgiving: '寰象三百三十章 · 麦穗锥柱记丰年四时顺遂星历，感恩华光静栖于发冠金环。',
  christmas: '寰象三百三十章 · 冬青金锥立新雪观云阁之上，圣夜冬季大三角闪耀银白穹顶。',
  newyear: '寰象三百三十章 · 赤绯新星跃出云海东隅，元旦新一轮岁首寰宇星历一笔落定。',
  spring: '寰象三百三十章 · 樱粉花徽伴春季大弧线东升，自记笔尖划出欣欣向荣的周天轨。',
  lantern: '寰象三百三十章 · 朱灯圆影悬于双柱之巅，上元地上灯海与天上星图浑然一体。',
  valentine: '寰象三百三十章 · 丹心星扣藏两心在浩瀚寰宇中注定交汇的星轨，发丝轻扬皆成永恒读数。',
  dragonboat: '寰象三百三十章 · 龙舟竞渡迎端午苍龙七宿中天朗照，寰象星仪记下壮阔天象。',
  qixi: '寰象三百三十章 · 星桥拱门连结夏季大三角璀璨银河，七夕双影在全天穹镜间重逢。',
  midautumn: '寰象三百三十章 · 冰轮清辉统领中秋澄明周天星宿，观云阁定格圆满恢弘的团圆刻度。'
});

/**
 * 按章节序号或节日代号查询云海寰宇星象自记星仪观云阁与栗发冠扣三百三十章歌咏，兼容数字与前缀格式。
 */
export function getCosmographBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return COSMOGRAPH_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const ECHELLEGRAPH_ROTUNDA_CLASP_SONNETS = Object.freeze({
  'story-0': '阶谱三百三十一章 · 天途阶梯光栅高色散摄谱星仪穹阁悬雪象牙台，拾光顶弧扣析百阶交叉色散星谱。',
  'story-1': '阶谱三百三十一章 · 冰晶棱塔叠闪耀角精细谱级，双柱共校霜雪天途的米级视向速度。',
  'story-2': '阶谱三百三十一章 · 金钩弦月映流金钍氩定标刻度环，栗发微动而双星轨道微移自记成行。',
  'story-3': '阶谱三百三十一章 · 兰舟载晴空平仪穿云东渡，星湖折光与穹阁北斗金星谱阶共鸣。',
  'story-4': '阶谱三百三十一章 · 齿轮转自记卷筒录彻夜恒星丰度超精细线，皇家蓝环座定格光梳基准。',
  'story-5': '阶谱三百三十一章 · 五芒金星照彻穹阁终章天路，雪羽翼下千阶星虹汇聚成破晓清辉。',
  halloween: '阶谱三百三十一章 · 南瓜琥珀映暖橙秋夜钠双线微芒，万圣星火亦展层层金谱。',
  thanksgiving: '阶谱三百三十一章 · 麦穗锥柱记丰年高色散纯净吸收线，感恩华彩静栖于发顶金环。',
  christmas: '阶谱三百三十一章 · 冬青金锥立新雪穹阁之上，圣夜寒星析出如琴键般齐整的银谱。',
  newyear: '阶谱三百三十一章 · 赤绯新星跃出天途东檐，元旦首帧阶梯二维星谱一笔落定。',
  spring: '阶谱三百三十一章 · 樱粉花徽伴春夜亮星清澈谱阶，自记笔尖划出细腻跃动的韵律。',
  lantern: '阶谱三百三十一章 · 朱灯圆影悬于双柱之巅，上元灯彩在闪耀光栅间层叠生辉。',
  valentine: '阶谱三百三十一章 · 丹心星扣藏两心如双星共舞的视向节拍，发丝轻扬皆成默契读数。',
  dragonboat: '阶谱三百三十一章 · 龙舟竞渡迎端午朗日夫琅禾费谱线，阶谱星仪记下分毫毕现的晴光。',
  qixi: '阶谱三百三十一章 · 星桥拱门连结织女牛郎精细谱线，七夕双影在交叉色散双穹间重逢。',
  midautumn: '阶谱三百三十一章 · 冰轮清辉映照中秋百阶晶莹月谱，穹阁定格团圆夜最清透的光栅刻度。'
});

/**
 * 按章节序号或节日代号查询天途阶梯光栅高色散摄谱星仪穹阁与栗发顶弧发扣三百三十一章诗篇，兼容数字与前缀格式。
 */
export function getEchellegraphRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ECHELLEGRAPH_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const ASTROPOLARIMETER_PAVILION_CLASP_ODES = Object.freeze({
  'story-0': '星偏三百三十二章 · 云海恒星偏振自记星仪华亭映雪象牙台，拾光冠扣描银河星际尘埃排列磁力线。',
  'story-1': '星偏三百三十二章 · 冰晶棱塔析沃拉斯顿正交双光束，双柱共校霜雪云海的塞尔科夫波长峰值。',
  'story-2': '星偏三百三十二章 · 金钩弦月映流金半波片旋转刻度环，栗发微动而旋臂恒星线偏振自记成行。',
  'story-3': '星偏三百三十二章 · 兰舟载晴空平仪循银道东行，星湖微芒与华亭北斗金星偏振同向。',
  'story-4': '星偏三百三十二章 · 齿轮转自记卷筒录彻夜星云反射偏振矢量，皇家蓝环座澄澈深空纹路。',
  'story-5': '星偏三百三十二章 · 五芒金星照彻华亭终章天穹，雪羽翼下群星偏振矢量齐指破晓东方。',
  halloween: '星偏三百三十二章 · 南瓜琥珀映暖橙秋夜仙后座星偏光，万圣夜空勾勒绚烂银丝。',
  thanksgiving: '星偏三百三十二章 · 麦穗锥柱记丰年天鹅座清朗星偏带，感恩星辉静栖于发冠金环。',
  christmas: '星偏三百三十二章 · 冬青金锥立新雪华亭之上，圣夜猎户星云折射柔美同心偏振花瓣。',
  newyear: '星偏三百三十二章 · 赤绯新星跃出云海东隅，元旦首幅银河恒星偏振矢量图一笔落定。',
  spring: '星偏三百三十二章 · 樱粉花徽伴春夜银极高纬纯净星光，自记笔尖划出零消光清朗基准。',
  lantern: '星偏三百三十二章 · 朱灯圆影悬于双柱之巅，上元万点星光与人间灯彩偏振相融。',
  valentine: '星偏三百三十二章 · 丹心星扣藏两心跨越光年仍同向排列的星芒，发丝轻扬皆成深情读数。',
  dragonboat: '星偏三百三十二章 · 龙舟竞渡迎端午夏夜天蝎心宿星辉，星偏星仪记下澄澈银河脉络。',
  qixi: '星偏三百三十二章 · 星桥拱门连结银河两岸同向星偏丝缕，七夕双影在双光束穹镜间重逢。',
  midautumn: '星偏三百三十二章 · 冰轮清辉伴中秋万里星汉无尘，华亭定格团圆夜最齐整的星光矢量。'
});

/**
 * 按章节序号或节日代号查询云海恒星偏振自记星仪华亭与栗发冠扣三百三十二章颂辞，兼容数字与前缀格式。
 */
export function getAstropolarimeterPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ASTROPOLARIMETER_PAVILION_CLASP_ODES[normalized] || '';
}

const ZEEMANOGRAPH_BELFRY_CLASP_SONNETS = Object.freeze({
  'story-0': '磁裂三百三十三章 · 天途恒星塞曼磁谱自记星仪钟阁立雪象牙台，拾光发脊扣测巴布科克磁星三线分裂距。',
  'story-1': '磁裂三百三十三章 · 冰晶棱塔析左右旋圆偏振翼位移，双柱共校霜雪天途的朗德因子纵向场。',
  'story-2': '磁裂三百三十三章 · 金钩弦月映流金电光晶体调制环，栗发微动而恒星偶极磁场自记成行。',
  'story-3': '磁裂三百三十三章 · 兰舟载晴空平仪穿云东渡，星湖波影与钟阁北斗金星磁极呼应。',
  'story-4': '磁裂三百三十三章 · 齿轮转自记卷筒录磁变星自转周期曲线，皇家蓝环座定格高斯级精度。',
  'story-5': '磁裂三百三十三章 · 五芒金星照彻钟阁终章苍穹，雪羽翼下群星磁层护佑破晓长空。',
  halloween: '磁裂三百三十三章 · 南瓜琥珀映暖橙秋夜猎犬座常陈一磁谱，万圣星辉璀璨分明。',
  thanksgiving: '磁裂三百三十三章 · 麦穗锥柱记丰年日星平稳磁活动周，感恩暖光静栖于发脊金环。',
  christmas: '磁裂三百三十三章 · 冬青金锥立新雪钟阁之上，圣夜寒星塞曼三线如银铃对称齐鸣。',
  newyear: '磁裂三百三十三章 · 赤绯新星跃出天途东檐，元旦首幅全盘纵向磁图一笔落定。',
  spring: '磁裂三百三十三章 · 樱粉花徽伴春夜亮星温和磁环，自记笔尖划出匀称清亮的分裂翼。',
  lantern: '磁裂三百三十三章 · 朱灯圆影悬于双柱之巅，上元灯阵如三线谱翼般对称舒展。',
  valentine: '磁裂三百三十三章 · 丹心星扣藏两心南北磁极般相伴不离的星光，发丝轻扬皆成恒定读数。',
  dragonboat: '磁裂三百三十三章 · 龙舟竞渡迎端午朗日精细铁线分裂，磁裂星仪记下刚健澄明的节拍。',
  qixi: '磁裂三百三十三章 · 星桥拱门连结银河双星磁力拱桥，七夕双影在圆偏振双穹间重逢。',
  midautumn: '磁裂三百三十三章 · 冰轮清辉静照中秋澄明夜穹，钟阁定格星辰磁场最和谐的团圆刻度。'
});

/**
 * 按章节序号或节日代号查询天途恒星塞曼磁谱自记星仪钟阁与栗发脊发扣三百三十三章诗篇，兼容数字与前缀格式。
 */
export function getZeemanographBelfryClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ZEEMANOGRAPH_BELFRY_CLASP_SONNETS[normalized] || '';
}

const CHRONOMICROMETER_BELVEDERE_CLASP_CANTICLES = Object.freeze({
  'story-0': '时微三百三十四章 · 云海天文记时测微自记星仪观云阁悬雪象牙台，拾光冠扣录中天恒星过境毫秒真时。',
  'story-1': '时微三百三十四章 · 冰晶棱塔消雷普索尔游丝个人差，双柱共校霜雪云海的恒星时基准钟。',
  'story-2': '时微三百三十四章 · 金钩弦月映流金电接点鼓轮刻度环，栗发微动而赤经中天脉冲自记成行。',
  'story-3': '时微三百三十四章 · 兰舟载晴空平仪准时东行，星湖更漏与观云阁北斗金星分秒不差。',
  'story-4': '时微三百三十四章 · 齿轮转自记卷筒录彻夜基本星表过境点，皇家蓝环座定格毫角秒节拍。',
  'story-5': '时微三百三十四章 · 五芒金星照彻观云阁终章苍穹，雪羽翼下晨钟准点敲响破晓第一瞬。',
  halloween: '时微三百三十四章 · 南瓜琥珀映暖橙秋夜子夜报时星，万圣钟点亦精准清脆。',
  thanksgiving: '时微三百三十四章 · 麦穗锥柱记丰年四时匀称恒星日，感恩韶光静栖于发冠金环。',
  christmas: '时微三百三十四章 · 冬青金锥立新雪观云阁之上，圣夜零点星辰过境与钟声同响。',
  newyear: '时微三百三十四章 · 赤绯新星跃出云海东隅，元旦零时首颗授时星脉冲一笔落定。',
  spring: '时微三百三十四章 · 樱粉花徽伴春分点赤经零时过中天，自记笔尖划出岁时新起点。',
  lantern: '时微三百三十四章 · 朱灯圆影悬于双柱之巅，上元良宵分秒皆被星仪温柔珍藏。',
  valentine: '时微三百三十四章 · 丹心星扣藏两心相逢分秒不误的约定，发丝轻扬皆成守时读数。',
  dragonboat: '时微三百三十四章 · 龙舟竞渡迎端午正午日过子午线，时微星仪记下夺标毫厘瞬间。',
  qixi: '时微三百三十四章 · 星桥拱门连结银河良辰准点，七夕双影在追星游丝双穹间重逢。',
  midautumn: '时微三百三十四章 · 冰轮清辉准时升至中秋正南中天，观云阁定格最圆满的团圆时刻。'
});

/**
 * 按章节序号或节日代号查询云海天文记时测微自记星仪观云阁与栗发冠扣三百三十四章歌咏，兼容数字与前缀格式。
 */
export function getChronomicrometerBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return CHRONOMICROMETER_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const HELIOMETROGRAPH_ROTUNDA_CLASP_SONNETS = Object.freeze({
  'story-0': '日径三百三十五章 · 天途日径测微自记星仪穹阁悬雪象牙台，拾光顶弧扣校对剖物镜双像外切角秒。',
  'story-1': '日径三百三十五章 · 冰晶棱塔测近日点与远日点视直径微差，双柱共准霜雪天途的轨道偏心率。',
  'story-2': '日径三百三十五章 · 金钩弦月映流金赤道极向扁率刻度环，栗发微动而日轮等径曲线自记成行。',
  'story-3': '日径三百三十五章 · 兰舟载晴空平仪穿云东渡，星湖金轮与穹阁北斗金星圆融相映。',
  'story-4': '日径三百三十五章 · 齿轮转自记卷筒录周年日轮角直径谐波，皇家蓝环座定格毫角秒游标。',
  'story-5': '日径三百三十五章 · 五芒金星照彻穹阁终章天路，雪羽翼下浑圆初日跃出破晓云端。',
  halloween: '日径三百三十五章 · 南瓜琥珀映暖橙秋暮圆润日影，万圣天际金轮澄明温和。',
  thanksgiving: '日径三百三十五章 · 麦穗锥柱记丰年秋阳圆满视径，感恩金晖静栖于发顶金环。',
  christmas: '日径三百三十五章 · 冬青金锥立新雪穹阁之上，圣夜冬至近日点金阳愈显饱满温暖。',
  newyear: '日径三百三十五章 · 赤绯新星跃出天途东檐，元旦近日点最大日轮视径一笔落定。',
  spring: '日径三百三十五章 · 樱粉花徽伴春分日轮匀称东升，自记笔尖划出标准圆融的金弧。',
  lantern: '日径三百三十五章 · 朱灯圆影悬于双柱之巅，上元圆灯与白昼金轮皆成圆满之象。',
  valentine: '日径三百三十五章 · 丹心星扣藏两心如双像相切般严丝合缝的默契，发丝轻扬皆成圆满读数。',
  dragonboat: '日径三百三十五章 · 龙舟竞渡迎端午夏至远日点清朗金轮，日径星仪记下高远晴空。',
  qixi: '日径三百三十五章 · 星桥拱门连结对剖双镜合二为一的光影，七夕双影在测微双穹间重逢。',
  midautumn: '日径三百三十五章 · 冰轮清辉与白昼日轮同呈三十二角分圆姿，穹阁定格日月同圆的刻度。'
});

/**
 * 按章节序号或节日代号查询天途日径测微自记星仪穹阁与栗发顶弧发扣三百三十五章诗篇，兼容数字与前缀格式。
 */
export function getHeliometrographRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return HELIOMETROGRAPH_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const DOPPLEROGRAPH_PAVILION_CLASP_ODES = Object.freeze({
  'story-0': '频移三百三十六章 · 云海天体多普勒频移自记星仪华亭映雪象牙台，拾光冠扣听恒星五分钟声波脉动和弦。',
  'story-1': '频移三百三十六章 · 冰晶棱塔析谱线红蓝双翼光强差，双柱共绘霜雪云海的全盘速度场。',
  'story-2': '频移三百三十六章 · 金钩弦月映流金差动自转等速刻度环，栗发微动而星震球谐模自记成行。',
  'story-3': '频移三百三十六章 · 兰舟载晴空平仪破云东行，星湖微澜与华亭北斗金星声学共振。',
  'story-4': '频移三百三十六章 · 齿轮转自记卷筒录昼夜超米粒对流流速，皇家蓝环座定格厘米每秒精度。',
  'story-5': '频移三百三十六章 · 五芒金星照彻华亭终章天穹，雪羽翼下群星共鸣奏响破晓交响。',
  halloween: '频移三百三十六章 · 南瓜琥珀映暖橙秋夜造父变星呼吸脉动，万圣星穹节律悠扬。',
  thanksgiving: '频移三百三十六章 · 麦穗锥柱记丰年日星温润声学本征频，感恩清音静栖于发冠金环。',
  christmas: '频移三百三十六章 · 冬青金锥立新雪华亭之上，圣夜恒星内部泛音如管风琴般澄澈。',
  newyear: '频移三百三十六章 · 赤绯新星跃出云海东隅，元旦首幅全盘多普勒速度图一笔落定。',
  spring: '频移三百三十六章 · 樱粉花徽伴春昼日面声波轻快起伏，自记笔尖划出如心跳般的曲线。',
  lantern: '频移三百三十六章 · 朱灯圆影悬于双柱之巅，上元欢歌与高天星震泛音遥相唱和。',
  valentine: '频移三百三十六章 · 丹心星扣藏两心向彼此靠近时的甜美蓝移，发丝轻扬皆成心动读数。',
  dragonboat: '频移三百三十六章 · 龙舟竞渡迎端午江风鼓浪节拍，频移星仪记下激越同频的律动。',
  qixi: '频移三百三十六章 · 星桥拱门连结银河相向奔赴的双星，七夕双影在双翼滤光穹镜间重逢。',
  midautumn: '频移三百三十六章 · 冰轮清辉伴中秋静谧星海声波，华亭定格团圆夜最平和的韵律。'
});

/**
 * 按章节序号或节日代号查询云海天体多普勒频移自记星仪华亭与栗发冠扣三百三十六章颂辞，兼容数字与前缀格式。
 */
export function getDopplerographPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return DOPPLEROGRAPH_PAVILION_CLASP_ODES[normalized] || '';
}

const ETALONOGRAPH_BELFRY_CLASP_SONNETS = Object.freeze({
  'story-0': '叠镜三百三十七章 · 天途法布里标准具叠镜自记星仪钟阁立雪象牙台，拾光发脊扣映多光束等倾同心明环。',
  'story-1': '叠镜三百三十七章 · 冰晶棱塔析平行石英镜腔自由光谱区，双柱共校霜雪天途的艾里函数锐峰。',
  'story-2': '叠镜三百三十七章 · 金钩弦月映流金高精细度镀膜刻度环，栗发微动而星云超精细发射线自记成行。',
  'story-3': '叠镜三百三十七章 · 兰舟载晴空平仪穿云东渡，星湖涟漪与钟阁北斗金星同心共振。',
  'story-4': '叠镜三百三十七章 · 齿轮转自记卷筒录压电扫描干涉级次，皇家蓝间隔环定格亚埃级分辨精度。',
  'story-5': '叠镜三百三十七章 · 五芒金星照彻钟阁终章苍穹，雪羽翼下万千同心星环齐迎破晓东方。',
  halloween: '叠镜三百三十七章 · 南瓜琥珀映暖橙秋夜猎户大星云双氧线环，万圣星辉层叠如涟。',
  thanksgiving: '叠镜三百三十七章 · 麦穗锥柱记丰年日冕绿禁线外清朗钠黄双环，感恩暖光静栖于发脊金环。',
  christmas: '叠镜三百三十七章 · 冬青金锥立新雪钟阁之上，圣夜寒星等倾明环如银花层层盛放。',
  newyear: '叠镜三百三十七章 · 赤绯新星跃出天途东檐，元旦首幅标准具高分辨星环图一笔落定。',
  spring: '叠镜三百三十七章 · 樱粉花徽伴春夜星云氢阿尔法柔亮圆环，自记笔尖划出丝滑锐利的轮廓。',
  lantern: '叠镜三百三十七章 · 朱灯圆影悬于双柱之巅，上元千重灯晕与标准具同心光环交相辉映。',
  valentine: '叠镜三百三十七章 · 丹心星扣藏两心在平行双镜间往复共鸣的星芒，发丝轻扬皆成清透读数。',
  dragonboat: '叠镜三百三十七章 · 龙舟竞渡迎端午晴昼精细日谱扫描，叠镜星仪记下清越分明的波峰。',
  qixi: '叠镜三百三十七章 · 星桥拱门连结银河双星谐振腔道，七夕双影在多光束叠镜穹心重逢。',
  midautumn: '叠镜三百三十七章 · 冰轮清辉静照中秋圆满同心光环，钟阁定格团圆夜最澄澈的干涉级次。'
});

/**
 * 按章节序号或节日代号查询天途法布里标准具叠镜自记星仪钟阁与栗发脊发扣三百三十七章诗篇，兼容数字与前缀格式。
 */
export function getEtalonographBelfryClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ETALONOGRAPH_BELFRY_CLASP_SONNETS[normalized] || '';
}

const CHROMOSPHEROGRAPH_BELVEDERE_CLASP_CANTICLES = Object.freeze({
  'story-0': '色球三百三十八章 · 云海日珥色球自记星仪观云阁悬雪象牙台，拾光冠扣描日轮边缘腾跃的色球光拱。',
  'story-1': '色球三百三十八章 · 冰晶棱塔滤李奥双折射氢阿尔法单色带，双柱共校霜雪云海的超米粒组织网。',
  'story-2': '色球三百三十八章 · 金钩弦月映流金恒温冰洲石偏光刻度环，栗发微动而宁静日珥长卷自记成行。',
  'story-3': '色球三百三十八章 · 兰舟载晴空平仪逐光东行，星湖霞影与观云阁北斗金星遥相辉映。',
  'story-4': '色球三百三十八章 · 齿轮转自记卷筒录全日面暗条与谱斑演化，皇家蓝环座定格亚角秒纤维纹。',
  'story-5': '色球三百三十八章 · 五芒金星照彻观云阁终章苍穹，雪羽翼下瑰丽日珥花冠共迎破晓朝阳。',
  halloween: '色球三百三十八章 · 南瓜琥珀映暖橙秋昼边缘高耸环状日珥，万圣晴空跳跃金焰。',
  thanksgiving: '色球三百三十八章 · 麦穗锥柱记丰年温润色球钙线亮斑，感恩金辉静栖于发冠金环。',
  christmas: '色球三百三十八章 · 冬青金锥立新雪观云阁之上，圣夜晨曦色球针状体如绒羽轻舞。',
  newyear: '色球三百三十八章 · 赤绯新星跃出云海东隅，元旦首幅全日面色球单色像一笔落定。',
  spring: '色球三百三十八章 · 樱粉花徽伴春昼日缘花冠型日珥舒展，自记笔尖划出蓬勃生机。',
  lantern: '色球三百三十八章 · 朱灯圆影悬于双柱之巅，上元长街灯火与日轮色球华彩一脉相通。',
  valentine: '色球三百三十八章 · 丹心星扣藏两心如双足日珥拱桥相连的暖意，发丝轻扬皆成炽热读数。',
  dragonboat: '色球三百三十八章 · 龙舟竞渡迎端午盛夏烈日活跃谱斑，色球星仪记下昂扬跃动的波澜。',
  qixi: '色球三百三十八章 · 星桥拱门连结天际悬空日珥长虹，七夕双影在单色滤光双穹间重逢。',
  midautumn: '色球三百三十八章 · 冰轮清辉承接白昼色球澄明余晖，观云阁定格秋日最清朗的光华。'
});

/**
 * 按章节序号或节日代号查询云海日珥色球自记星仪观云阁与栗发冠扣三百三十八章歌咏，兼容数字与前缀格式。
 */
export function getChromospherographBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return CHROMOSPHEROGRAPH_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const ABERRATOGRAPH_ROTUNDA_CLASP_SONNETS = Object.freeze({
  'story-0': '行差三百三十九章 · 天途恒星光行差自记星仪穹阁立雪象牙台，拾光发顶扣绘天龙座天棓四周年光行椭圆。',
  'story-1': '行差三百三十九章 · 冰晶棱塔校布拉德雷天顶扇形镜铅垂线，双柱共测霜雪天途的二十点五角秒常数。',
  'story-2': '行差三百三十九章 · 金钩弦月映流金地球公转光速倾角刻度环，栗发微动而黄极星正圆轨迹自记成行。',
  'story-3': '行差三百三十九章 · 兰舟载晴空平仪迎星雨斜倾东渡，星湖倒影与穹阁北斗金星前向同偏。',
  'story-4': '行差三百三十九章 · 齿轮转自记卷筒录四季赤纬极值相位，皇家蓝环座见证光速有限与大地奔行。',
  'story-5': '行差三百三十九章 · 五芒金星照彻穹阁终章苍穹，雪羽翼下群星光束共赴破晓前路。',
  halloween: '行差三百三十九章 · 南瓜琥珀映暖橙秋分后天顶亮星北偏峰值，万圣星轨清朗圆融。',
  thanksgiving: '行差三百三十九章 · 麦穗锥柱记丰年黄道面平直往复星迹，感恩星光静栖于发顶金环。',
  christmas: '行差三百三十九章 · 冬青金锥立新雪穹阁之上，圣夜冬至天顶星循周年椭圆优雅回旋。',
  newyear: '行差三百三十九章 · 赤绯新星跃出天途东穹，元旦近日点公转最快处光行差一笔落定。',
  spring: '行差三百三十九章 · 樱粉花徽伴春分天顶恒星南移极点，自记笔尖划出四时对称弧线。',
  lantern: '行差三百三十九章 · 朱灯圆影悬于双柱之巅，上元夜行迎风赏星亦含光速微倾浪漫。',
  valentine: '行差三百三十九章 · 丹心星扣藏两心向星光奔行时迎面偏转的默契，发丝轻扬皆成同行读数。',
  dragonboat: '行差三百三十九章 · 龙舟竞渡迎端午夏至天顶星清澈弧影，行差星仪记下大地巡天节拍。',
  qixi: '行差三百三十九章 · 星桥拱门连结织女天顶附近精微周年小椭圆，七夕双影在天顶双穹间重逢。',
  midautumn: '行差三百三十九章 · 冰轮清辉静照中秋黄纬群星匀称椭圆，穹阁定格团圆夜最精确的天行尺度。'
});

/**
 * 按章节序号或节日代号查询天途恒星光行差自记星仪穹阁与栗发顶发扣三百三十九章诗篇，兼容数字与前缀格式。
 */
export function getAberratographRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ABERRATOGRAPH_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const NUTATOGRAPH_PAVILION_CLASP_ODES = Object.freeze({
  'story-0': '章动三百四十章 · 云海天轴章动自记星仪华亭映雪象牙台，拾光冠扣描北天极十八点六年微摆花边。',
  'story-1': '章动三百四十章 · 冰晶棱塔校九点二一角秒黄赤交角章动，双柱共测霜雪云海的白道升交点退行。',
  'story-2': '章动三百四十章 · 金钩弦月映流金日月潮汐力矩刻度环，栗发微动而真天极点头椭圆自记成行。',
  'story-3': '章动三百四十章 · 兰舟载晴空平仪循岁差大圆东行，星湖波纹与华亭北斗金星柔波叠韵。',
  'story-4': '章动三百四十章 · 齿轮转自记卷筒录平赤道至真赤道转换矩阵，皇家蓝环座定格三百四十版整十华章。',
  'story-5': '章动三百四十章 · 五芒金星照彻华亭整十里程碑苍穹，雪羽翼下天轴稳健点头共迎破晓晨光。',
  halloween: '章动三百四十章 · 南瓜琥珀映暖橙秋夜勾陈一极距微移，万圣天穹静美井然。',
  thanksgiving: '章动三百四十章 · 麦穗锥柱记丰年地月和谐引力节律，感恩星辉静栖于发冠金环。',
  christmas: '章动三百四十章 · 冬青金锥立新雪华亭之上，圣夜北极星绕真天极轻绘银丝波纹。',
  newyear: '章动三百四十章 · 赤绯新星跃出云海东隅，元旦新历首组真春分点章动修正一笔落定。',
  spring: '章动三百四十章 · 樱粉花徽伴春分点黄经章动微澜，自记笔尖划出温润周期弧。',
  lantern: '章动三百四十章 · 朱灯圆影悬于双柱之巅，上元圆月牵引天轴轻点如颔首致意。',
  valentine: '章动三百四十章 · 丹心星扣藏两心如地月引力相依微摆的柔情，发丝轻扬皆成隽永读数。',
  dragonboat: '章动三百四十章 · 龙舟竞渡迎端午半月周期短章动谐波，章动星仪记下清朗节拍。',
  qixi: '章动三百四十章 · 星桥拱门连结真天极与平天极交织轨迹，七夕双影在章动双穹间重逢。',
  midautumn: '章动三百四十章 · 冰轮清辉映照中秋白道交点韵律，华亭定格团圆夜最温婉的天轴曲线。'
});

/**
 * 按章节序号或节日代号查询云海天轴章动自记星仪华亭与栗发冠扣三百四十章颂辞，兼容数字与前缀格式。
 */
export function getNutatographPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return NUTATOGRAPH_PAVILION_CLASP_ODES[normalized] || '';
}

const LIBRATOGRAPH_BELFRY_CLASP_SONNETS = Object.freeze({
  'story-0': '平动三百四十一章 · 天途月球天平动自记星仪钟阁立雪象牙台，拾光发脊扣测月轮百分之五十九展露全貌。',
  'story-1': '平动三百四十一章 · 冰晶棱塔析椭圆轨道经度天平动七度偏摆，双柱共校霜雪天途的莫斯汀基准点。',
  'story-2': '平动三百四十一章 · 金钩弦月映流金赤白倾角纬度天平动刻度环，栗发微动而月南北极环形山自记成行。',
  'story-3': '平动三百四十一章 · 兰舟载晴空平仪趁月出周日视差东渡，星湖清影与钟阁北斗金星微倾相望。',
  'story-4': '平动三百四十一章 · 齿轮转自记卷筒录卡西尼三定律共面旋进，皇家蓝环座定格危海与东方海边缘轮廓。',
  'story-5': '平动三百四十一章 · 五芒金星照彻钟阁终章苍穹，雪羽翼下月轮轻摇回眸共迎破晓东方。',
  halloween: '平动三百四十一章 · 南瓜琥珀映暖橙秋夜月东缘危海探首，万圣清辉灵动深邃。',
  thanksgiving: '平动三百四十一章 · 麦穗锥柱记丰年满月温润经纬微倾，感恩银光静栖于发脊金环。',
  christmas: '平动三百四十一章 · 冬青金锥立新雪钟阁之上，圣夜寒月北极高地迎光展露银白山脊。',
  newyear: '平动三百四十一章 · 赤绯新星跃出天途东檐，元旦首幅月面天平动位移图一笔落定。',
  spring: '平动三百四十一章 · 樱粉花徽伴春夜新月西缘静谧风暴洋，自记笔尖划出轻盈摆幅。',
  lantern: '平动三百四十一章 · 朱灯圆影悬于双柱之巅，上元望月轻侧玉颜多露一分澄澈月海。',
  valentine: '平动三百四十一章 · 丹心星扣藏两心潮汐锁定仍轻轻侧首凝望的温柔，发丝轻扬皆成眷恋读数。',
  dragonboat: '平动三百四十一章 · 龙舟竞渡迎端午夏夜南天低月视差摆角，平动星仪记下江天月影。',
  qixi: '平动三百四十一章 · 星桥拱门连结上弦月面明暗界线微摆弧，七夕双影在双轴倾摆穹间重逢。',
  midautumn: '平动三百四十一章 · 冰轮清辉静照中秋最阔月面天平动窗口，钟阁定格团圆夜最丰盈的月华。'
});

/**
 * 按章节序号或节日代号查询天途月球天平动自记星仪钟阁与栗发脊发扣三百四十一章诗篇，兼容数字与前缀格式。
 */
export function getLibratographBelfryClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return LIBRATOGRAPH_BELFRY_CLASP_SONNETS[normalized] || '';
}

const PRECESSIOGRAPH_BELVEDERE_CLASP_CANTICLES = Object.freeze({
  'story-0': '岁差三百四十二章 · 云海岁差春分点自记星仪观云阁悬雪象牙台，拾光冠扣描二万五千八百年北天极大圆。',
  'story-1': '岁差三百四十二章 · 冰晶棱塔校喜帕恰斯黄赤交点年退五十点三角秒，双柱共测霜雪云海的历元岁差。',
  'story-2': '岁差三百四十二章 · 金钩弦月映流金J2000标准历元赤经刻度环，栗发微动而极星千年更替轨迹自记成行。',
  'story-3': '岁差三百四十二章 · 兰舟载晴空平仪沿黄道十二宫逆行基准东渡，星湖灯影与观云阁北斗金星跨纪呼应。',
  'story-4': '岁差三百四十二章 · 齿轮转自记卷筒录赤道隆起日月岁差力矩，皇家蓝环座定格虞喜分天差与地差之理。',
  'story-5': '岁差三百四十二章 · 五芒金星照彻观云阁终章苍穹，雪羽翼下从勾陈一至织女星的极环共迎破晓。',
  halloween: '岁差三百四十二章 · 南瓜琥珀映暖橙秋分点千年西移轨迹，万圣星图镌刻光阴尺度。',
  thanksgiving: '岁差三百四十二章 · 麦穗锥柱记丰年回归年与恒星年微差二十分，感恩节令四时常准。',
  christmas: '岁差三百四十二章 · 冬青金锥立新雪观云阁之上，圣夜冬至点静栖人马星云清辉之间。',
  newyear: '岁差三百四十二章 · 赤绯新星跃出云海东隅，元旦新历元恒星赤经赤纬岁差表一笔落定。',
  spring: '岁差三百四十二章 · 樱粉花徽伴双鱼座春分零点温润晨星，自记笔尖划出世纪长弧。',
  lantern: '岁差三百四十二章 · 朱灯圆影悬于双柱之巅，上元灯火照见古今观星人同一片北极圆环。',
  valentine: '岁差三百四十二章 · 丹心星扣藏两心跨越二万六千载大回归年亦重逢的誓约，发丝轻扬皆成恒久读数。',
  dragonboat: '岁差三百四十二章 · 龙舟竞渡迎端午苍龙七宿岁时方位演进，岁差星仪记下华夏星历传承。',
  qixi: '岁差三百四十二章 · 星桥拱门连结未来北极织女星璀璨王座，七夕双影在岁差大圆穹间重逢。',
  midautumn: '岁差三百四十二章 · 冰轮清辉静照中秋古今同辉黄赤交线，观云阁定格团圆夜最悠远的时空坐标。'
});

/**
 * 按章节序号或节日代号查询云海岁差春分点自记星仪观云阁与栗发冠扣三百四十二章歌咏，兼容数字与前缀格式。
 */
export function getPrecessiographBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return PRECESSIOGRAPH_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const OCCULTOGRAPH_ROTUNDA_CLASP_SONNETS = Object.freeze({
  'story-0': '掩星三百四十三章 · 天途掩星菲涅耳衍射自记星仪穹阁立雪象牙台，拾光发顶扣录月缘掠过亮星的毫秒衍射纹。',
  'story-1': '掩星三百四十三章 · 冰晶棱塔析无大气月缘直边菲涅耳积分曲线，双柱共反演霜雪天途的红巨星毫角秒角径。',
  'story-2': '掩星三百四十三章 · 金钩弦月映流金暗缘掩入与亮缘复现双相刻度环，栗发微动而密近双星阶梯光变自记成行。',
  'story-3': '掩星三百四十三章 · 兰舟载晴空平仪沿掩星地面影带东渡，星湖微澜与穹阁北斗金星毫秒同频。',
  'story-4': '掩星三百四十三章 · 齿轮转自记卷筒录天王星光环掩星窄谷脉冲，皇家蓝环座定格百米级环带截面。',
  'story-5': '掩星三百四十三章 · 五芒金星照彻穹阁终章苍穹，雪羽翼下复现星光跃出月脊共迎破晓晨曦。',
  halloween: '掩星三百四十三章 · 南瓜琥珀映暖橙秋夜毕宿五掩入月暗缘，万圣星芒瞬息复明。',
  thanksgiving: '掩星三百四十三章 · 麦穗锥柱记丰年昴星团群星次第掩映，感恩清辉静栖于发顶金环。',
  christmas: '掩星三百四十三章 · 冬青金锥立新雪穹阁之上，圣夜北河三掠掩月极峰峦闪烁如铃。',
  newyear: '掩星三百四十三章 · 赤绯新星跃出天途东穹，元旦首场亮星掠掩多站弦长剖面一笔落定。',
  spring: '掩星三百四十三章 · 樱粉花徽伴春夜轩辕十四毫秒级衍射余振，自记笔尖划出精巧波纹。',
  lantern: '掩星三百四十三章 · 朱灯圆影悬于双柱之巅，上元圆月边缘星光隐现如灯谜揭晓。',
  valentine: '掩星三百四十三章 · 丹心星扣藏两心短暂相掩后更显璀璨的复现星辉，发丝轻扬皆成重逢读数。',
  dragonboat: '掩星三百四十三章 · 龙舟竞渡迎端午夏夜心宿二红超巨星宽缓衍射翼，掩星星仪记下壮阔星径。',
  qixi: '掩星三百四十三章 · 星桥拱门连结密近双星相隔毫角秒的双阶光迹，七夕双影在高速光度双穹间重逢。',
  midautumn: '掩星三百四十三章 · 冰轮清辉映照中秋月脊轮廓与星芒交会，穹阁定格团圆夜最清澈的光变瞬间。'
});

/**
 * 按章节序号或节日代号查询天途掩星菲涅耳衍射自记星仪穹阁与栗发顶发扣三百四十三章诗篇，兼容数字与前缀格式。
 */
export function getOccultographRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return OCCULTOGRAPH_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const GRANULOGRAPH_PAVILION_CLASP_ODES = Object.freeze({
  'story-0': '米粒三百四十四章 · 云海日面米粒组织对流自记星仪华亭映雪象牙台，拾光冠扣描光球千公里级蜂窝亮斑网。',
  'story-1': '米粒三百四十四章 · 冰晶棱塔析G波段高衬比米粒间磁亮点，双柱共校霜雪云海的亚角秒衍射极限。',
  'story-2': '米粒三百四十四章 · 金钩弦月映流金八分钟热胞翻涌演化刻度环，栗发微动而黑子半影纤维自记成行。',
  'story-3': '米粒三百四十四章 · 兰舟载晴空平仪趁晨间极佳视宁度东渡，星湖金麟与华亭北斗金星细密相映。',
  'story-4': '米粒三百四十四章 · 齿轮转自记卷筒录爆炸米粒环向膨胀序列，皇家蓝环座定格光球对流顶层脉动。',
  'story-5': '米粒三百四十四章 · 五芒金星照彻华亭终章天穹，雪羽翼下百万金色米粒齐涌破晓晨光。',
  halloween: '米粒三百四十四章 · 南瓜琥珀映暖橙秋昼澄澈日盘蜂窝纹，万圣晴晖如碎金铺陈。',
  thanksgiving: '米粒三百四十四章 · 麦穗锥柱记丰年饱满如金色谷粒的光球热胞，感恩暖阳静栖于发冠金环。',
  christmas: '米粒三百四十四章 · 冬青金锥立新雪华亭之上，圣夜晴空高纬清凛大气映出锐利光球细纹。',
  newyear: '米粒三百四十四章 · 赤绯新星跃出云海东隅，元旦首帧亚角秒日面米粒连续谱像一笔落定。',
  spring: '米粒三百四十四章 · 樱粉花徽伴春晨高山湖面平流层视宁窗，自记笔尖划出晶莹多边轮廓。',
  lantern: '米粒三百四十四章 · 朱灯圆影悬于双柱之巅，上元万家灯格与光球金色蜂窝交织生辉。',
  valentine: '米粒三百四十四章 · 丹心星扣藏两心源源不断涌升的光热暖流，发丝轻扬皆成温煦读数。',
  dragonboat: '米粒三百四十四章 · 龙舟竞渡迎端午正午日心明亮对流胞，米粒星仪记下旺盛生命热力。',
  qixi: '米粒三百四十四章 · 星桥拱门连结相邻米粒暗巷间璀璨磁亮点，七夕双影在高分辨穹镜间重逢。',
  midautumn: '米粒三百四十四章 · 冰轮清辉承接秋日平流大气清透日像，华亭定格团圆时节最细腻的光影。'
});

/**
 * 按章节序号或节日代号查询云海日面米粒组织对流自记星仪华亭与栗发冠扣三百四十四章颂辞，兼容数字与前缀格式。
 */
export function getGranulographPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return GRANULOGRAPH_PAVILION_CLASP_ODES[normalized] || '';
}

const FACULOGRAPH_BELFRY_CLASP_SONNETS = Object.freeze({
  'story-0': '光斑三百四十五章 · 天途日面光斑自记星仪钟阁立雪象牙台，拾光发脊扣映日轮临边昏暗背景上皎洁如炬的热壁光斑。',
  'story-1': '光斑三百四十五章 · 冰晶棱塔析稀薄磁流管斜视热壁增亮效应，双柱共校霜雪天途的总太阳辐照度正补偿。',
  'story-2': '光斑三百四十五章 · 金钩弦月映流金极区光斑太阳极小期计数刻度环，栗发微动而极性翻转先兆自记成行。',
  'story-3': '光斑三百四十五章 · 兰舟载晴空平仪迎紫蓝连续谱波段东渡，星湖清辉与钟阁北斗金星遥相映亮。',
  'story-4': '光斑三百四十五章 · 齿轮转自记卷筒录活动区丝状光斑长寿网络，皇家蓝环座定格三百四十五版整五华章。',
  'story-5': '光斑三百四十五章 · 五芒金星照彻钟阁整五里程碑苍穹，雪羽翼下日轮边缘金丝光斑共迎破晓朝阳。',
  halloween: '光斑三百四十五章 · 南瓜琥珀映暖橙秋昼日东缘新转入光斑亮带，万圣晴空先传暖讯。',
  thanksgiving: '光斑三百四十五章 · 麦穗锥柱记丰年光斑超越黑子亏损的净增光能，感恩暖阳恒久明亮。',
  christmas: '光斑三百四十五章 · 冬青金锥立新雪钟阁之上，圣夜日极清朗极区光斑如银星点缀冠冕。',
  newyear: '光斑三百四十五章 · 赤绯新星跃出天途东檐，元旦首幅全日面临边光斑分布图一笔落定。',
  spring: '光斑三百四十五章 · 樱粉花徽伴春昼日缘绵延雪白光斑脉络，自记笔尖划出清亮轮廓。',
  lantern: '光斑三百四十五章 · 朱灯圆影悬于双柱之巅，上元灯海恰似日轮边缘团簇生辉的光斑带。',
  valentine: '光斑三百四十五章 · 丹心星扣藏两心在斜阳边缘愈发璀璨的热壁光芒，发丝轻扬皆成温暖读数。',
  dragonboat: '光斑三百四十五章 · 龙舟竞渡迎端午太阳峰年丰沛光斑辐射，光斑星仪记下昂扬总辐照。',
  qixi: '光斑三百四十五章 · 星桥拱门连结日面东西两缘对称光斑群，七夕双影在临边双穹间重逢。',
  midautumn: '光斑三百四十五章 · 冰轮清辉承接白昼日缘柔和增亮银边，钟阁定格团圆夜最温润的光华。'
});

/**
 * 按章节序号或节日代号查询天途日面光斑自记星仪钟阁与栗发脊发扣三百四十五章诗篇，兼容数字与前缀格式。
 */
export function getFaculographBelfryClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return FACULOGRAPH_BELFRY_CLASP_SONNETS[normalized] || '';
}

const ASTEROSEISMOGRAPH_BELVEDERE_CLASP_CANTICLES = Object.freeze({
  'story-0': '星震三百四十六章 · 云海星震声模本征频自记星仪观云阁悬雪象牙台，拾光冠扣录远方恒星球谐声波脉动。',
  'story-1': '星震三百四十六章 · 冰晶棱塔析阶梯功率谱大频率间隔与平均密度，双柱共探霜雪云海的类日恒星内核。',
  'story-2': '星震三百四十六章 · 金钩弦月映流金红巨星混合重力模周期刻度环，栗发微动而氢壳层与氦核演化自记成行。',
  'story-3': '星震三百四十六章 · 兰舟载晴空平仪听群星低吟东渡，星湖微澜与观云阁北斗金星泛音和鸣。',
  'story-4': '星震三百四十六章 · 齿轮转自记卷筒录微赫兹级频率旋转分裂，皇家蓝环座定格星核对流层边界深度。',
  'story-5': '星震三百四十六章 · 五芒金星照彻观云阁终章苍穹，雪羽翼下群星钟磬般本征和弦共迎破晓晨光。',
  halloween: '星震三百四十六章 · 南瓜琥珀映暖橙秋夜仙王造父泛音脉动，万圣星海律动悠长。',
  thanksgiving: '星震三百四十六章 · 麦穗锥柱记丰年类日亮星平稳五分钟声模梳状谱，感恩星音静栖于发冠金环。',
  christmas: '星震三百四十六章 · 冬青金锥立新雪观云阁之上，圣夜白矮星重力模清响如水晶钟琴。',
  newyear: '星震三百四十六章 · 赤绯新星跃出云海东隅，元旦首幅恒星阶梯星震折迭图一笔落定。',
  spring: '星震三百四十六章 · 樱粉花徽伴春夜亚巨星清越避免交叉频峰，自记笔尖划出精密星龄。',
  lantern: '星震三百四十六章 · 朱灯圆影悬于双柱之巅，上元丝竹与天外星辰声学本征频遥相呼应。',
  valentine: '星震三百四十六章 · 丹心星扣藏两心穿透星辰外层直抵内核的共鸣，发丝轻扬皆成知音读数。',
  dragonboat: '星震三百四十六章 · 龙舟竞渡迎端午夏夜天琴亮星微星等功率峰，星震星仪记下清朗节拍。',
  qixi: '星震三百四十六章 · 星桥拱门连结双星各自独特的声学指纹谱，七夕双影在球谐双穹间重逢。',
  midautumn: '星震三百四十六章 · 冰轮清辉静照中秋群星柔和脉动和声，观云阁定格团圆夜最悠扬的天籁。'
});

/**
 * 按章节序号或节日代号查询云海星震声模本征频自记星仪观云阁与栗发冠扣三百四十六章歌咏，兼容数字与前缀格式。
 */
export function getAsteroseismographBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ASTEROSEISMOGRAPH_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const ASTROLUMINOGRAPH_ROTUNDA_CLASP_SONNETS = Object.freeze({
  'story-0': '星度三百四十七章 · 天途星光微光度自记星仪穹阁立雪象牙台，拾光发顶扣测织女零星等基准与百万分星等微澜。',
  'story-1': '星度三百四十七章 · 冰晶棱塔校波格森二点五一二对数光比，双柱共消霜雪天途的大气消光气团差。',
  'story-2': '星度三百四十七章 · 金钩弦月映流金约翰逊五波段标准滤光刻度环，栗发微动而系外行星凌星浅谷自记成行。',
  'story-3': '星度三百四十七章 · 兰舟载晴空平仪循北极标准星序东渡，星湖清辉与穹阁北斗金星光度同准。',
  'story-4': '星度三百四十七章 · 齿轮转自记卷筒录双通道目标星与比较星同步比值，皇家蓝环座定格单光子级线性响应。',
  'story-5': '星度三百四十七章 · 五芒金星照彻穹阁终章苍穹，雪羽翼下群星清澈星等序列共迎破晓晨光。',
  halloween: '星度三百四十七章 · 南瓜琥珀映暖橙秋夜英仙大陵五食甚光谷，万圣星辉起落精准。',
  thanksgiving: '星度三百四十七章 · 麦穗锥柱记丰年恒定标准比较星清朗光流，感恩星芒静栖于发顶金环。',
  christmas: '星度三百四十七章 · 冬青金锥立新雪穹阁之上，圣夜全天最亮天狼负一点四六星等璀璨澄明。',
  newyear: '星度三百四十七章 · 赤绯新星跃出天途东穹，元旦首条百万分星等高精度光变曲线一笔落定。',
  spring: '星度三百四十七章 · 樱粉花徽伴春夜大角橙金零星等柔和光芒，自记笔尖划出温润色指数。',
  lantern: '星度三百四十七章 · 朱灯圆影悬于双柱之巅，上元灯火与天阶一至六等星序相映成趣。',
  valentine: '星度三百四十七章 · 丹心星扣藏两心永不衰减的恒定绝对星等，发丝轻扬皆成明亮读数。',
  dragonboat: '星度三百四十七章 · 龙舟竞渡迎端午夏夜夏季大三角三颗一等亮星，星度星仪记下清澈光比。',
  qixi: '星度三百四十七章 · 星桥拱门连结零等织女与零点七七等河鼓二，七夕双影在五波段双穹间重逢。',
  midautumn: '星度三百四十七章 · 冰轮清辉映照中秋南鱼北落师门一等清光，穹阁定格团圆夜最纯净的星等刻度。'
});

/**
 * 按章节序号或节日代号查询天途星光微光度自记星仪穹阁与栗发顶发扣三百四十七章诗篇，兼容数字与前缀格式。
 */
export function getAstroluminographRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ASTROLUMINOGRAPH_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const SPICULOGRAPH_PAVILION_CLASP_ODES = Object.freeze({
  'story-0': '针流三百四十八章 · 云海色球针状体喷流自记星仪华亭映雪象牙台，拾光冠扣描日缘万千如金色草原摇曳的针丛。',
  'story-1': '针流三百四十八章 · 冰晶棱塔析超米粒边界百公里每秒II型针状喷流，双柱共探霜雪云海的阿尔芬横波振幅。',
  'story-2': '针流三百四十八章 · 金钩弦月映流金镁二K与硅四紫外过渡区刻度环，栗发微动而日冕加热能流通道自记成行。',
  'story-3': '针流三百四十八章 · 兰舟载晴空平仪伴日缘针羽轻拂东渡，星湖金芒与华亭北斗金星灵动齐舞。',
  'story-4': '针流三百四十八章 · 齿轮转自记卷筒录抛物线型I型针状体升降轨迹，皇家蓝环座定格十秒级动态演化。',
  'story-5': '针流三百四十八章 · 五芒金星照彻华亭终章天穹，雪羽翼下日轮金绒针冠共迎破晓晨光。',
  halloween: '针流三百四十八章 · 南瓜琥珀映暖橙秋昼日缘密集跃动针丛，万圣晴空金丝飞扬。',
  thanksgiving: '针流三百四十八章 · 麦穗锥柱记丰年如风吹金麦浪般齐整倾斜的色球针羽，感恩暖意静栖于发冠金环。',
  christmas: '针流三百四十八章 · 冬青金锥立新雪华亭之上，圣夜极区冕洞开场磁力线托起高耸针状流。',
  newyear: '针流三百四十八章 · 赤绯新星跃出云海东隅，元旦首组高时间分辨色球针状体序列一笔落定。',
  spring: '针流三百四十八章 · 樱粉花徽伴春昼日缘新萌发的纤细光针，自记笔尖划出蓬勃向上的弧线。',
  lantern: '针流三百四十八章 · 朱灯圆影悬于双柱之巅，上元焰火银丝与日缘色球喷流遥相竞艳。',
  valentine: '针流三百四十八章 · 丹心星扣藏两心向高空执着奔涌的炽热喷流，发丝轻扬皆成赤诚读数。',
  dragonboat: '针流三百四十八章 · 龙舟竞渡迎端午晴昼色球磁簇奔腾浪尖，针流星仪记下矫健节律。',
  qixi: '针流三百四十八章 · 星桥拱门连结色球至过渡区贯通光羽，七夕双影在磁簇双穹间重逢。',
  midautumn: '针流三百四十八章 · 冰轮清辉承接白昼日缘柔美金绒轮廓，华亭定格团圆夜最灵动的光华。'
});

/**
 * 按章节序号或节日代号查询云海色球针状体喷流自记星仪华亭与栗发冠扣三百四十八章颂辞，兼容数字与前缀格式。
 */
export function getSpiculographPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return SPICULOGRAPH_PAVILION_CLASP_ODES[normalized] || '';
}

const HELIOTACHOGRAPH_BELFRY_CLASP_SONNETS = Object.freeze({
  'story-0': '日速三百四十九章 · 天途日面较差自转测速自记星仪钟阁立雪象牙台，拾光发脊扣测日赤道二公里每秒疾旋流速。',
  'story-1': '日速三百四十九章 · 冰晶棱塔析赤道二十五日与极区三十五日纬度角速度梯度，双柱共校霜雪天途的卡林顿经度零点。',
  'story-2': '日速三百四十九章 · 金钩弦月映流金零点七太阳半径差旋层剪切刻度环，栗发微动而扭转振荡带状流自记成行。',
  'story-3': '日速三百四十九章 · 兰舟载晴空平仪沿子午环流缓缓东渡，星湖金波与钟阁北斗金星顺畅同行。',
  'story-4': '日速三百四十九章 · 齿轮转自记卷筒录东西日缘铁线吸收谷位移差，皇家蓝环座定格太阳发电机剪切源泉。',
  'story-5': '日速三百四十九章 · 五芒金星照彻钟阁终章苍穹，雪羽翼下各纬度金流协奏共迎破晓东方。',
  halloween: '日速三百四十九章 · 南瓜琥珀映暖橙秋昼中纬黑子群稳步东向西旋，万圣日历脉络清晰。',
  thanksgiving: '日速三百四十九章 · 麦穗锥柱记丰年卡林顿自转周首尾相连，感恩岁月周行不殆。',
  christmas: '日速三百四十九章 · 冬青金锥立新雪钟阁之上，圣夜极区平缓旋流托起澄明银白日极冠。',
  newyear: '日速三百四十九章 · 赤绯新星跃出天途东檐，元旦首幅全日面纬度较差自转速度廓线一笔落定。',
  spring: '日速三百四十九章 · 樱粉花徽伴春昼赤道暖流轻快领跑，自记笔尖划出平滑余弦平方律。',
  lantern: '日速三百四十九章 · 朱灯圆影悬于双柱之巅，上元走马花灯恰似日面层层差速回旋的金带。',
  valentine: '日速三百四十九章 · 丹心星扣藏两心纵处不同纬度仍同绕一心旋转的默契，发丝轻扬皆成相伴读数。',
  dragonboat: '日速三百四十九章 · 龙舟竞渡迎端午日赤道最快角速度奔流，日速星仪记下奋楫领航之势。',
  qixi: '日速三百四十九章 · 星桥拱门连结南北半球对称扭转振荡流带，七夕双影在差速双穹间重逢。',
  midautumn: '日速三百四十九章 · 冰轮清辉承接白昼浑圆日轮和谐旋韵，钟阁定格团圆夜最从容的天体节拍。'
});

/**
 * 按章节序号或节日代号查询天途日面较差自转测速自记星仪钟阁与栗发脊发扣三百四十九章诗篇，兼容数字与前缀格式。
 */
export function getHeliotachographBelfryClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return HELIOTACHOGRAPH_BELFRY_CLASP_SONNETS[normalized] || '';
}

const ASTROTACHOGRAPH_BELVEDERE_CLASP_CANTICLES = Object.freeze({
  'story-0': '星速三百五十章 · 云海恒星视向速度交相关自记星仪观云阁悬雪象牙台，拾光冠扣录千条铁线掩模厘米级星速。',
  'story-1': '星速三百五十章 · 冰晶棱塔校太阳系质心岁差与激光频率梳标尺，双柱共探霜雪云海的宜居带类地伴星微摆。',
  'story-2': '星速三百五十章 · 金钩弦月映流金双光纤真空恒温稳频刻度环，栗发微动而分光双星开普勒轨道自记成行。',
  'story-3': '星速三百五十章 · 兰舟载晴空平仪伴飞马五十一里程碑星音东渡，星湖清辉与观云阁北斗金星同庆三百五十章。',
  'story-4': '星速三百五十章 · 齿轮转自记卷筒录交相关高斯吸收谷半高宽与平分线，皇家蓝环座定格三百五十版半百盛典。',
  'story-5': '星速三百五十章 · 五芒金星照彻观云阁整五十里程碑苍穹，雪羽翼下群星携远方世界共迎破晓朝阳。',
  halloween: '星速三百五十章 · 南瓜琥珀映暖橙秋夜仙女系外行星母星柔缓速度曲线，万圣深空暗藏新世界。',
  thanksgiving: '星速三百五十章 · 麦穗锥柱记丰年视向速度零漂移基准星清朗读数，感恩星光静栖于发冠金环。',
  christmas: '星速三百五十章 · 冬青金锥立新雪观云阁之上，圣夜寒星激光频率梳等距亮齿如银琴整齐排列。',
  newyear: '星速三百五十章 · 赤绯新星跃出云海东隅，元旦首条十厘米每秒极高精度视向速度曲线一笔落定。',
  spring: '星速三百五十章 · 樱粉花徽伴春夜室女邻近矮星温和周期微摆，自记笔尖划出生命宜居圆轨。',
  lantern: '星速三百五十章 · 朱灯圆影悬于双柱之巅，上元万盏明灯恰似频率梳校准齿点亮整段光谱。',
  valentine: '星速三百五十章 · 丹心星扣藏两心绕共同质心相拥回旋的速度正弦波，发丝轻扬皆成引力读数。',
  dragonboat: '星速三百五十章 · 龙舟竞渡迎端午夏夜天鹅星场交相关锐谷，星速星仪记下同心合拍的速度峰。',
  qixi: '星速三百五十章 · 星桥拱门连结双谱分光双星反相交错的速度双线，七夕双影在质心交点重逢。',
  midautumn: '星速三百五十章 · 冰轮清辉静照中秋圆满低偏心率星轨，观云阁定格三百五十章团圆华彩。'
});

/**
 * 按章节序号或节日代号查询云海恒星视向速度交相关自记星仪观云阁与栗发冠扣三百五十章歌咏，兼容数字与前缀格式。
 */
export function getAstrotachographBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ASTROTACHOGRAPH_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const CORONASCOPOGRAPH_ROTUNDA_CLASP_SONNETS = Object.freeze({
  'story-0': '冕巡三百五十一章 · 天途日冕白光散射巡测自记星仪穹阁立雪象牙台，拾光发顶扣映三级外遮光盘外舒展的盔状冕流。',
  'story-1': '冕巡三百五十一章 · 冰晶棱塔析自由电子汤姆孙散射K冕与黄道尘埃F冕，双柱共校霜雪天途的三十太阳半径广角视场。',
  'story-2': '冕巡三百五十一章 · 金钩弦月映流金日冕物质抛射三部分前沿激波刻度环，栗发微动而极羽辐射扇面自记成行。',
  'story-3': '冕巡三百五十一章 · 兰舟载晴空平仪伴太阳风开场流线东渡，星湖银澜与穹阁北斗金星万里同辉。',
  'story-4': '冕巡三百五十一章 · 齿轮转自记卷筒录全周方位角日冕亮度径向梯度，皇家蓝环座抑制十亿分之一杂散光。',
  'story-5': '冕巡三百五十一章 · 五芒金星照彻穹阁终章苍穹，雪羽翼下银白日冕双翼舒展共迎破晓东方。',
  halloween: '冕巡三百五十一章 · 南瓜琥珀映暖橙秋昼广角视场掠日彗星长尾，万圣天穹奇景绚烂。',
  thanksgiving: '冕巡三百五十一章 · 麦穗锥柱记丰年赤道对称双翼宁静盔状冕流，感恩银辉静栖于发顶金环。',
  christmas: '冕巡三百五十一章 · 冬青金锥立新雪穹阁之上，圣夜南北日极纤细极羽如雪松银针向空辐射。',
  newyear: '冕巡三百五十一章 · 赤绯新星跃出天途东穹，元旦首幅全周白光外日冕巡测全景图一笔落定。',
  spring: '冕巡三百五十一章 · 樱粉花徽伴春昼白光日冕花瓣状流线，自记笔尖划出柔美径向丝缕。',
  lantern: '冕巡三百五十一章 · 朱灯圆影悬于双柱之巅，上元圆盘灯罩外溢出的银晕恰似人工日全食奇观。',
  valentine: '冕巡三百五十一章 · 丹心星扣藏两心穿透数千万公里仍温柔环抱的冕流光翼，发丝轻扬皆成守护读数。',
  dragonboat: '冕巡三百五十一章 · 龙舟竞渡迎端午太阳极大期全周放射状玫瑰日冕，冕巡星仪记下壮美气象。',
  qixi: '冕巡三百五十一章 · 星桥拱门连结外日冕视场同框闪烁的背景亮星，七夕双影在白光双穹间重逢。',
  midautumn: '冕巡三百五十一章 · 冰轮清辉静照中秋澄明夜穹，穹阁定格白昼银冕与良宵皓月相承的圆满光华。'
});

/**
 * 按章节序号或节日代号查询天途日冕白光散射巡测自记星仪穹阁与栗发顶发扣三百五十一章诗篇，兼容数字与前缀格式。
 */
export function getCoronascopographRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return CORONASCOPOGRAPH_ROTUNDA_CLASP_SONNETS[normalized] || '';
}

const PHOTOPOLARIGRAPH_PAVILION_CLASP_ODES = Object.freeze({
  'story-0': '光偏三百五十二章 · 云海光电偏振自记星仪华亭立雪象牙台，拾光发冠扣映沃拉斯顿棱镜分出的正交双光束银辉。',
  'story-1': '光偏三百五十二章 · 冰晶棱塔以五十千赫光弹调制消尽大气闪烁，双柱共测霜夜星尘百万分之一的斯托克斯线偏振。',
  'story-2': '光偏三百五十二章 · 金钩弦月映流金半波片四方位旋转刻度环，栗发微动而月面瑞利散射偏振度曲线自记成章。',
  'story-3': '光偏三百五十二章 · 兰舟载晴空平仪溯星际磁力线排列尘埃偏振方向东渡，星湖银波与华亭北斗金星上下澄澈。',
  'story-4': '光偏三百五十二章 · 金轮锁定双通道光电倍增管同步相敏检波节拍，破晓钟楼见证微弱圆偏振信号毫厘毕现。',
  'story-5': '光偏三百五十二章 · 晨星破晓照彻云海长空，双柱与发冠同镌星光振动平面穿越光年仍守初心的黎明矢量。',
  halloween: '光偏三百五十二章 · 琥珀南瓜悬映秋夜行星际尘埃反射偏振角，万圣幽风掠过华亭而不扰双通道零点平衡。',
  thanksgiving: '光偏三百五十二章 · 麦穗锥柱记丰年晚晴天顶最大偏振带清辉，感恩微风静拂发冠流金环座。',
  christmas: '光偏三百五十二章 · 冬青金锥立新雪华亭之上，圣夜六角冰晶水平取向散射出的纯净线偏振光澄明如镜。',
  newyear: '光偏三百五十二章 · 赤绯新星跃出云海东脊，元旦首条全斯托克斯四参量光电自记星图一笔开篇。',
  spring: '光偏三百五十二章 · 樱粉花徽伴春昼行星大气云滴米氏散射偏振零点，自记笔尖描出温润相位转折。',
  lantern: '光偏三百五十二章 · 朱灯圆影悬于双柱之巅，上元灯彩经方解石双折射凝作两枚对称清澈星斑。',
  valentine: '光偏三百五十二章 · 丹心星扣藏双星反射相干偏振椭圆轨迹，发丝轻扬皆成共振的偏振方位读数。',
  dragonboat: '光偏三百五十二章 · 龙舟竞渡迎仲夏晴昼蓝天九十度散射极值带，光偏星仪记下浩瀚天光秩序。',
  qixi: '光偏三百五十二章 · 星桥拱门连结银汉两侧平行于旋臂磁场的星光偏振矢量，七夕双影在双光束视场重逢。',
  midautumn: '光偏三百五十二章 · 冰轮清辉静照中秋零相位冲日效应，华亭定格满月正演与负偏振分支交汇的圆满银芒。'
});

/**
 * 按章节序号或节日代号查询云海光电偏振自记星仪华亭与栗发冠发扣三百五十二章颂诗，兼容数字与前缀格式。
 */
export function getPhotopolarigraphPavilionClaspOde(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return PHOTOPOLARIGRAPH_PAVILION_CLASP_ODES[normalized] || '';
}

const PLAGEOGRAPH_BELFRY_CLASP_SONNETS = Object.freeze({
  'story-0': '谱斑三百五十三章 · 天途色球谱斑自记星仪钟楼立雪象牙台，拾光发脊扣映电离钙K线窄带下璀璨的色球谱斑云团。',
  'story-1': '谱斑三百五十三章 · 冰晶棱塔析393.4纳米钙K2双反转发射峰，双柱共校霜雪天途的全日面谱斑面积指数。',
  'story-2': '谱斑三百五十三章 · 金钩弦月映流金超米粒边界磁网络刻度环，栗发微动而双极活动区亮斑轮廓自记成行。',
  'story-3': '谱斑三百五十三章 · 兰舟载晴空平仪循中纬度蝴蝶图谱斑迁移带东渡，星湖银澜与钟楼北斗金星万里交辉。',
  'story-4': '谱斑三百五十三章 · 金轮锁定双狭缝光栅匀速扫掠日面节拍，破晓钟楼见证黑子消散后仍长明数周的残余谱斑。',
  'story-5': '谱斑三百五十三章 · 晨星破晓照彻天途长空，双柱与发脊同镌色球紫外辐射滋养行星高层大气的黎明光谱。',
  halloween: '谱斑三百五十三章 · 琥珀南瓜悬映秋昼高纬极区网络亮斑微光，万圣长风掠过钟楼而不改狭缝准直。',
  thanksgiving: '谱斑三百五十三章 · 麦穗锥柱记丰年十一年太阳周谱斑总面积平稳曲线，感恩暖辉静栖发脊金环。',
  christmas: '谱斑三百五十三章 · 冬青金锥立新雪钟楼之上，圣夜钙K单色像里谱斑如霜叶银花铺满日面赤道带。',
  newyear: '谱斑三百五十三章 · 赤绯新星跃出天途东穹，元旦首幅全分辨率色球钙K谱斑分布星图一笔落定。',
  spring: '谱斑三百五十三章 · 樱粉花徽伴春昼新生磁浮现区初绽亮斑，自记笔尖描出温润的色球增亮脉络。',
  lantern: '谱斑三百五十三章 · 朱灯圆影悬于双柱之巅，上元灯火与氢阿尔法谱线旁明亮的色球谱斑遥相呼应。',
  valentine: '谱斑三百五十三章 · 丹心星扣藏正负极性共轭谱斑相依相伴的磁拱足点，发丝轻扬皆成温暖读数。',
  dragonboat: '谱斑三百五十三章 · 龙舟竞渡迎端午日面群星般连绵的巨型活动区谱斑带，谱斑星仪记下盛夏光华。',
  qixi: '谱斑三百五十三章 · 星桥拱门连结跨赤道冕环两端对称点亮的色球谱斑，七夕双影在单色视场重逢。',
  midautumn: '谱斑三百五十三章 · 冰轮清辉静照中秋澄澈夜穹，钟楼定格白昼色球银斑与良宵满月同源的恒星光芒。'
});

/**
 * 按章节序号或节日代号查询天途色球谱斑自记星仪钟楼与栗发脊发扣三百五十三章诗篇，兼容数字与前缀格式。
 */
export function getPlageographBelfryClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return PLAGEOGRAPH_BELFRY_CLASP_SONNETS[normalized] || '';
}

const SELENOTACHOGRAPH_BELVEDERE_CLASP_CANTICLES = Object.freeze({
  'story-0': '月速三百五十四章 · 云海月轨视动测速自记星仪观云阁立雪象牙台，拾光发冠扣映月球每日东移十三点二度的银白航迹。',
  'story-1': '月速三百五十四章 · 冰晶棱塔扣除观测站地平周日视差漂移，双柱共校霜夜白道近地点与远地点的角速度涨落。',
  'story-2': '月速三百五十四章 · 金钩弦月映流金恒星月二十七点三二日刻度环，栗发微动而月缘穿越多道定时游丝的瞬时速率自记成篇。',
  'story-3': '月速三百五十四章 · 兰舟载晴空平仪循开普勒第二定律面积速度守恒律东渡，星湖银澜与观云阁北斗金星万里相应。',
  'story-4': '月速三百五十四章 · 金轮锁定日地摄动出差与二均差速度修正节拍，破晓钟楼见证月行缓急毫角秒不爽。',
  'story-5': '月速三百五十四章 · 晨星破晓照彻云海长空，双柱与发冠同镌地月角动量守恒长河里亘古稳健的黎明律动。',
  halloween: '月速三百五十四章 · 琥珀南瓜悬映深秋远地点缓行弦月清辉，万圣夜风掠过观云阁而不扰游丝电键计时。',
  thanksgiving: '月速三百五十四章 · 麦穗锥柱记丰年黄白交点平稳进动速率，感恩银光静栖于发冠流金环座。',
  christmas: '月速三百五十四章 · 冬青金锥立新雪观云阁之上，圣夜高赤纬冬月掠过双子星场的视动速度清亮可辨。',
  newyear: '月速三百五十四章 · 赤绯新星跃出云海东脊，元旦首卷全朔望周月轨赤经赤纬双分量测速星历一笔写成。',
  spring: '月速三百五十四章 · 樱粉花徽伴春夜蛾眉月掠过昴星团边缘的均匀步履，自记笔尖划出轻盈弧线。',
  lantern: '月速三百五十四章 · 朱灯圆影悬于双柱之巅，上元望月过中天时东移速率与灯河节律同频共振。',
  valentine: '月速三百五十四章 · 丹心星扣藏近地点加速相赴又在远地点温柔驻望的椭圆舞步，发丝轻扬皆成深情读数。',
  dragonboat: '月速三百五十四章 · 龙舟竞渡迎仲夏低赤纬快行月影掠过沧浪，月速星仪记下江天潮汐脉搏。',
  qixi: '月速三百五十四章 · 星桥拱门连结上弦半月东移掠过河鼓织女的银色轨迹，七夕双影在双游丝视场重逢。',
  midautumn: '月速三百五十四章 · 冰轮清辉静照中秋近地点超级满月峰值角速度，观云阁定格万里婵娟奔赴团圆的璀璨时刻。'
});

/**
 * 按章节序号或节日代号查询云海月轨视动测速自记星仪观云阁与栗发冠发扣三百五十四章颂歌，兼容数字与前缀格式。
 */
export function getSelenotachographBelvedereClaspCanticle(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return SELENOTACHOGRAPH_BELVEDERE_CLASP_CANTICLES[normalized] || '';
}

const ASTROGONIOMETER_ROTUNDA_CLASP_SONNETS = Object.freeze({
  'story-0': '星角三百五十五章 · 天途恒星测角自记星仪穹阁立雪象牙台，拾光发顶扣映双读数显微游标定格的天球大圆星角。',
  'story-1': '星角三百五十五章 · 冰晶棱塔以对径双显微镜消尽刻度盘偏心差，双柱共校霜夜目视双星北起顺时针位置角。',
  'story-2': '星角三百五十五章 · 金钩弦月映流金三百六十度银圈精密分度环，栗发微动而伴星绕主星周年方位曲线自记成行。',
  'story-3': '星角三百五十五章 · 兰舟载晴空平仪循天球球面三角余弦律东渡，星湖银澜与穹阁北斗金星万里同心。',
  'story-4': '星角三百五十五章 · 金轮锁定旋转十字丝与赤道零点平行对准节拍，破晓钟楼见证大气蒙气差修正后毫角秒真值。',
  'story-5': '星角三百五十五章 · 晨星破晓照彻天途长空，双柱与发顶同镌三百五十五版里程碑下群星几何秩序的黎明坐标。',
  halloween: '星角三百五十五章 · 琥珀南瓜悬映秋夜仙后座宽距双星方位角，万圣长风掠过穹阁而不改游标零位。',
  thanksgiving: '星角三百五十五章 · 麦穗锥柱记丰年基本星表基准星对稳定大圆角距，感恩银辉静栖发顶金环。',
  christmas: '星角三百五十五章 · 冬青金锥立新雪穹阁之上，圣夜猎户四边形四星互测内角闭合和澄明无差。',
  newyear: '星角三百五十五章 · 赤绯新星跃出天途东穹，元旦首幅全天基准星对位置角与角距自记图谱一笔落定。',
  spring: '星角三百五十五章 · 樱粉花徽伴春夜室女伽马双星百年轨道转角，自记笔尖描出优雅开普勒椭圆切线。',
  lantern: '星角三百五十五章 · 朱灯圆影悬于双柱之巅，上元灯阵与天鹅座辇道增七双色伴星方位角遥相辉映。',
  valentine: '星角三百五十五章 · 丹心星扣藏引力相系双星永不离散的倾角与升交点位置角，发丝轻扬皆成恒久读数。',
  dragonboat: '星角三百五十五章 · 龙舟竞渡迎仲夏大三角三顶点球面角超，星角星仪记下苍穹曲率华章。',
  qixi: '星角三百五十五章 · 星桥拱门精确丈量织女一与河鼓二跨银汉三十四度大圆角距，七夕双影在十字丝中心重逢。',
  midautumn: '星角三百五十五章 · 冰轮清辉静照中秋澄澈夜穹，穹阁定格满月边缘距背景亮星方位角的圆满银芒。'
});

/**
 * 按章节序号或节日代号查询天途恒星测角自记星仪穹阁与栗发顶发扣三百五十五章诗篇，兼容数字与前缀格式。
 */
export function getAstrogoniometerRotundaClaspSonnet(key) {
  const raw = String(key ?? '').trim().toLowerCase();
  if (!raw) return '';
  const normalized = /^[0-5]$/.test(raw) ? `story-${raw}` : raw.replace(/^chapter-/, 'story-');
  return ASTROGONIOMETER_ROTUNDA_CLASP_SONNETS[normalized] || '';
}
