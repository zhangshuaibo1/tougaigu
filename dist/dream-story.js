export const DREAM_SAVE_KEY = 'tougaigu.dream.v1';
export const DREAM_TITLE = '掀起你的头盖骨';

export const CAST = {
  ashi: { name: '阿拾', role: '黎明邮差 · 头顶有座小剧场', portrait: './assets/portrait-hero.svg', color: '#ffbd7a' },
  light: { name: '拾光', role: '住在脑洞里的勇气 · 兼任追光', portrait: './assets/portrait-soul.svg', color: '#a9ead6' },
  moth: { name: '绒绒', role: '夜班检票员 · 月光剧场兼职', portrait: './assets/portrait-moth.svg', color: '#cfb7ef' },
  keeper: { name: '归先生', role: '黎明邮局 · 守钟人', portrait: './assets/portrait-keeper.svg', color: '#9ac4e3' },
  whale: { name: '蓝页', role: '鲸落图书馆 · 记忆保管员', portrait: './assets/portrait-whale.svg', color: '#9fd8e1' },
};

export const CHAPTERS = [
  {
    id: 'platform', title: '苔灯站台', subtitle: '给明天的一封信', stamp: '第一声汽笛', color: '#b8d8b3', icon: 'station',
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
    id: 'greenhouse', title: '倒流温室', subtitle: '让没有开过的花开一次', stamp: '一朵迟开的花', color: '#9ce2c1', icon: 'flower',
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
  lanterns: { id: 'lanterns', eyebrow: 'ENDING 03 · 长夜有灯', title: '这一夜，不再只有你。', color: '#a9dfd4', text: ['太阳还没升起，小镇已经摆好长桌。归先生把守钟的椅子搬来，坐在朋友中间。', '阿拾掀起头盖骨，请大家看脑内小剧场。纸月亮亮着，小鲸笨拙地谢了三次幕。', '小满的信放在空座旁。拾光替还没准备出发的人留灯，也替想去远方的人开窗。'], lastLine: '头顶的窗开着。明天，随时可以进来。' },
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
  { title: '风铃钥匙', icon: 'key', color: '#b8d8b3', text: '不负责开锁，负责提醒你：站台还有人等你回来。', chapterIndex: 0 },
  { title: '青芽瓶', icon: 'flower', color: '#9ce2c1', text: '一粒终于愿意发芽的种子。小小的明天，也值得随身带着。', chapterIndex: 1 },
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

export function getPuzzle(chapterIndex, sealIndex) {
  return PUZZLES.find(puzzle => puzzle.chapterIndex === chapterIndex && puzzle.sealIndex === sealIndex) || null;
}

export function checkPuzzleAnswer(puzzleId, answer) {
  const puzzle = PUZZLES.find(item => item.id === puzzleId);
  return Boolean(puzzle && Number.isInteger(answer) && answer === puzzle.answer);
}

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

export function createDreamSave() {
  return { version: 1, chapters: CHAPTERS.map(emptyChapter), choices: { letter: null, clock: null }, lastChapter: 0, settings: { sound: true, reducedMotion: false }, discoveredEndings: [], riddles: {} };
}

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

export function loadDreamSave(storage) {
  try {
    const target = storage === undefined ? globalThis.localStorage : storage;
    const raw = target?.getItem(DREAM_SAVE_KEY);
    if (!raw || raw.length > 32000) return createDreamSave();
    return validateDreamSave(JSON.parse(raw));
  } catch { return createDreamSave(); }
}

export function persistDreamSave(save, storage) {
  try {
    const target = storage === undefined ? globalThis.localStorage : storage;
    if (!target) return false;
    target.setItem(DREAM_SAVE_KEY, JSON.stringify(validateDreamSave(save)));
    return true;
  } catch { return false; }
}

export function getUnlockedChapter(save) {
  const first = save.chapters.findIndex(chapter => !chapter.completed);
  return first === -1 ? 5 : first;
}

export function getJourneyStats(save) {
  const completed = save.chapters.filter(chapter => chapter.completed).length;
  const memories = save.chapters.reduce((sum, chapter) => sum + chapter.bestMemories, 0);
  const stars = save.chapters.reduce((sum, chapter) => sum + chapter.bestStars, 0);
  return { completed, memories, stars, endings: save.discoveredEndings.length, riddles: Object.keys(save.riddles).length };
}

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

export function chooseStoryReply(save, key, id) {
  if (!Object.hasOwn(STORY_CHOICES, key)) return false;
  const choice = STORY_CHOICES[key];
  if (!save.chapters[choice.chapterIndex].completed || !choice.options.some(option => option.id === id)) return false;
  save.choices[key] = id;
  return true;
}

export function getEnding(save) {
  if (!save?.chapters?.[5]?.completed || !save?.choices?.letter || !save?.choices?.clock) return null;
  if (save.choices.letter === 'send' && save.choices.clock === 'release') return ENDINGS.dawn;
  if (save.choices.letter === 'keep' && save.choices.clock === 'hold') return ENDINGS.lanterns;
  return ENDINGS.tender;
}

export function rememberEnding(save) {
  const ending = getEnding(save);
  if (ending && !save.discoveredEndings.includes(ending.id)) save.discoveredEndings.push(ending.id);
  return ending;
}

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
    color: '#a9ead6',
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
    name: '苔球',
    role: '随行邮票小猫 · 拾光的头号观众',
    portrait: './assets/portrait-hero-open.svg',
    color: '#8de4a6',
    unlockChapter: 2,
    bio: '背着迷你邮票皮挎包、头顶长着嫩绿苔芽的圆滚滚小猫。只要拾光飞向半空，它的耳朵就会跟着光影转来转去。',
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
  moss_cat: '同行私信 · 苔球：「喵呜！（皮挎包里塞着两枚沾着晨露的四叶草邮票，一枚贴在拾光裙角，一枚悄悄按在你的手背上。）」',
  whale: '同行私信 · 蓝页：「鲸落书库最顶层那册《未寄出的歌》我已经替你掸去灰尘啦，空白的最后一页只等你和明天一起落笔。」',
});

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
  dawn: '破晓晨信：「清晨六点零一分，黎明邮局铜顶升起第一缕金橘晨雾。阿拾与拾光并肩坐在台阶上喝热牛奶，苔球把盖满太阳邮戳的回信轻轻推到你面前。」',
  tender: '破晓晨信：「半明的天色像一封折好一半的淡紫信笺。绒绒替温室与剧场留着两盏小夜灯，允许一部分心事勇敢出发，也允许另一部分慢慢醒来。」',
  lanterns: '破晓晨信：「海崖钟声替疲惫的旅人多停泊了片刻，整座小镇的苔灯与书库星火彻夜温热。原来在天亮之前，陪自己安稳坐一会儿也是一种抵达。」',
});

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
  'greenhouse-1': '灯笺回音：「苔球用鼻尖轻轻碰了碰新抽出的嫩叶，薄荷香顺着灯影漫满了整条走廊。」',
  'theater-0': '灯笺回音：「追光灯在绒幕边停了一秒，替所有不好意思开口的想念补上了一句台词。」',
  'theater-1': '灯笺回音：「纸月亮背面贴着演员们的签名，每一笔都在说：不完美但真诚的登场最动人。」',
  'library-0': '灯笺回音：「蓝页摇了摇挂满银铃的尾鳍，最高一排书架自动滑开了一条通往星光的木梯。」',
  'library-1': '灯笺回音：「夹进扉页的羽毛书签微微发亮，替未写完的明天留出了宽敞的空白行。」',
  'coast-0': '灯笺回音：「海崖风铃与浪花合奏出慢拍摇篮曲，连礁石缝里的贝壳都盛满了柔光。」',
  'coast-1': '灯笺回音：「停摆怀表的分针轻轻跳动一格，像有人在海风里温柔拍了拍你的肩膀。」',
  'postoffice-0': '灯笺回音：「黎明邮筒的黄铜投信口泛起暖金微光，整座小镇的早安都在这一封信里醒来。」',
  'postoffice-1': '灯笺回音：「当天边第一抹橘光漫过屋脊，阿拾与拾光的影子终于在晨风里叠成了圆满的一笔。」',
});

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
  greenhouse: '苔球把小爪子揣在玻璃花房的暖雾里，陪你等雨声慢下来。',
  theater: '剧场的绒幕先替你挡住夜风，借来的月光一直亮在台口。',
  library: '蓝页先生替你夹好了这一页书签，歇一口气再往高处翻页。',
  coast: '潮水正轻拍停钟礁石，拾光把海风折成纸船放在你脚边。',
  postoffice: '晨光已经在邮筒檐角候场，你写给明天的信随时可以投递。',
});

export function getPauseCompanionshipWhisper(chapterIndex = 0, festival = null) {
  if (festival && festival.title) {
    const host = festival.npc?.name || '老朋友';
    return `${festival.title} · 拾光与${host}正替你守着街口暖灯，歇够了再接着走。`;
  }
  const ch = CHAPTERS[Math.max(0, Math.min(CHAPTERS.length - 1, Number(chapterIndex) || 0))] || CHAPTERS[0];
  const note = CHAPTER_PAUSE_WHISPERS[ch.id] || '拾光与苔球正安静陪在你身边。';
  return `${ch.title} · ${note}`;
}

export const CHOICE_HEART_ECHOES = Object.freeze({
  'letter:send': '回信心声：乘风出发的约定，会在温室窗外开成不惧风雨的花。',
  'letter:keep': '回信心声：留在靠窗处的信笺，正陪着还没准备好的人慢慢变暖。',
  'clock:release': '回信心声：当钟摆重新向前走动，昨日的思念也终于看见了晨光。',
  'clock:hold': '回信心声：不落锁的安静书页，替守钟人留住了一盏随时能回来看的灯。',
});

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

export function getStampInscription(stampId) {
  if (!stampId) return '';
  return STAMP_POSTMARK_INSCRIPTIONS[stampId] || '';
}

export const STAMP_ORIGIN_VIGNETTES = Object.freeze({
  first: '盖戳往事：「绒绒第一次替阿拾盖下站台铜印时，特意往金粉印泥里兑了一滴热可可香。」',
  gentle: '盖戳往事：「苔球全程蹲在邮包盖上数步子，确认一朵夜露都没踩碎后，得意地按下了梅花爪印。」',
  pages: '盖戳往事：「拾光把收集回来的残页按月色深浅排好，书脊折痕在台灯下连成了一座纸拱桥。」',
  constellation: '盖戳往事：「归先生用钟楼望远镜核对过，你收入囊中的章节晨星刚好拼出黎明邮局的屋顶轮廓。」',
  letters: '盖戳往事：「十八片记忆一页不少地归档那晚，蓝页在书库穹顶吹起了一串发光的银铃泡泡。」',
  tomorrow: '盖戳往事：「小满把亲手画的小太阳刻成了最后一枚橡胶章，盖下去时整座邮局都闻到了橘子晨风。」',
});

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

export function getLetterTrailHint(chapterIndex = 0) {
  const idx = Math.floor(Number(chapterIndex));
  if (!Number.isFinite(idx) || idx < 0 || idx >= LETTER_FRAGMENT_TRAIL_HINTS.length) return '';
  return LETTER_FRAGMENT_TRAIL_HINTS[idx] || '';
}

export function getChapterPerformancePraise(stars = 0, deaths = 0) {
  const s = Math.max(0, Math.floor(Number(stars) || 0));
  const d = Math.max(0, Math.floor(Number(deaths) || 0));
  if (s >= 3 && d === 0) {
    return '投递评语：满星无伤送达！拾光与苔球一路轻步相随，连一滴夜露都没有惊落。';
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
  '重访小记：「海崖钟楼的海鸥已经认得苔球的小邮包，顺风滑翔时会陪你们飞过整座齿轮长桥。」',
  '重访小记：「黎明邮局的铜顶风向标朝着晨光轻转，无论重读多少遍，明天都会热情地向你招手。」',
]);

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
  christmas: '裁衣手记：「松绿大衣下摆缀着微型黄铜雪铃，在风雪夜赶路时能让拾光一眼认出你的位置。」',
  newyear: '裁衣手记：「袖口金线按钟楼十二刻度排布，抬手投信时恰好折射出新年的第一束光。」',
  spring: '裁衣手记：「迎春披肩采用轻盈云锦裁成，跳跃起落时流苏会像红灯笼穗一样欢快舒展。」',
  lantern: '裁衣手记：「元宵杏纱斗篷浸过桂花香露，走近诗灯时衣角会泛起温润的糯白柔晕。」',
  valentine: '裁衣手记：「信封翻领背面绣着半枚玫瑰邮戳，与拾光围巾上的新月别针正好遥相呼应。」',
  dragonboat: '裁衣手记：「苍青劲装袖口缠有五彩安康丝绦，攀爬高处书架与藤蔓时格外利落合身。」',
  qixi: '裁衣手记：「银汉星纱织入了蓝页赠送的星尘丝，转身时披风尾羽会洒下点点鹊桥微光。」',
  midautumn: '裁衣手记：「月白长衫领口镶有金桂暗纹，在借月剧场的追光下宛如一轮清朗满月。」',
  starlight: '裁衣手记：「晨星披风由六章夜色微光与黎明第一缕金霞合织而成，是守夜邮差的最高礼赞。」',
});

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
    motto: '邮差勋阶：邮包刚刚系紧，阿拾、拾光与苔球的第一段夜路正要启程。',
  }),
]);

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
    motto: '知交勋阶：夜行列车正驶向下一座灯火站台，沿途与苔球、蛾先生、蓝页和晷先生相逢即可结下温暖知交。',
  }),
]);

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
  '信物来历：拾光捧着旧皮靴里破土的金种化作青芽小瓶，苔球猫用鼻尖蹭了蹭瓶塞，瓶底还留着玻璃花房第一场春雨的甜味。',
  '信物来历：露天剧场卸妆台抽屉最深处留着这面斜边铜镜，镜背刻着旧剧团的座右铭——“借月光登台的人，自己也会发光”。',
  '信物来历：鲸落书库管理员蓝页从古籍夹层抽出这枚靛青小鲸书签，替总爱把心事折角藏起来的旅人留下一整页温柔空白。',
  '信物来历：钟表匠归先生用放大镜拭去齿轮上的夜露，把停在告别时刻的旧怀表重新拨动一格，让遗憾第一次学会继续往前走。',
  '信物来历：清晨第一缕阳光照进黎明邮局铜顶时，小满蘸着橘金色水彩手绘了这枚无面额太阳邮票——专寄给认真活到明天的你。',
]);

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
  '重逢茶话：「玻璃花房的新芽刚冒出第二片叶，归先生泡好清甜的雨后薄荷茶，连苔球都乖乖把下巴搁在茶托边打呼噜。」',
  '重逢茶话：「月光剧场散场后没急着熄灯，绒绒端来温热的桂花酿米露，把谢幕时没说完的悄悄话慢慢续上。」',
  '重逢茶话：「海崖钟楼的风停在栏杆外，归先生往热红茶里添了一勺海盐奶盖，每一声钟鸣都像替远行人暖手。」',
  '重逢茶话：「漂浮书库的借书桌摆上了洋甘菊蜂蜜茶，蓝页轻轻摇着尾鳍翻页，把整夜星光都折进温热的茶香里。」',
  '重逢茶话：「黎明邮局推开天窗迎接第一缕晨风，大家围坐分饮清香的陈皮橘子晨茶，替每一封寄往明天的信盖下圆满邮戳。」',
]);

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

export function getCapDramaturgeRank({ openedCaps = 0, capMemories = 0, completedActivities = 0 } = {}) {
  const oc = Math.max(0, Math.floor(Number(openedCaps) || 0));
  const cm = Math.max(0, Math.floor(Number(capMemories) || 0));
  const ca = Math.max(0, Math.floor(Number(completedActivities) || 0));
  if (oc >= 14 && cm >= 30) return CAP_DRAMATURGE_RANKS[0];
  if (oc >= 8 || cm >= 18 || ca >= 6) return CAP_DRAMATURGE_RANKS[1];
  if (oc >= 3 || cm >= 6) return CAP_DRAMATURGE_RANKS[2];
  return CAP_DRAMATURGE_RANKS[3];
}
