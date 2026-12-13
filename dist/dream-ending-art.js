// 原创自包含破晓结局插画模块（v138.0.0 高对比晨星白金邮差版）。
// 角色规范：
// - 阿拾：香槟金蓬松短发、自然人族少年的温暖面庞、雪绒白红边邮差礼服、绯红围巾与红金双肩邮包、白金双翼邮差帽。
// - 拾光：栗色长发、雪绒白披肩外套、绯红围巾与新月金胸针的完整人类灵光少女。
// - 橘球：暖橘奶白邮差小猫（珊瑚红领巾与黄铜响铃）。
// 纯表现层函数：仅消费已结算的 endingId，不修改任何游戏存档或运行态。

const SCENES = Object.freeze({
  dawn: Object.freeze({
    title: '一起向前 · 日出的第一封信',
    description: '蓝金邮局迎来破晓晨光。身着雪绒白与绯红礼服的阿拾把新信送进朱红金边邮筒，拾光与橘球陪在身边，远处的第一班列车正驶向天亮。',
    caption: '下一封信，带着我们一起出发。',
    action: 'posting', sky: ['#0f2158', '#284ca8', '#ffd898'],
    hills: ['#243c84', '#162860'], ground: ['#1d3272', '#0c173c'],
  }),
  lanterns: Object.freeze({
    title: '长夜有灯 · 留给明天的座位',
    description: '太阳还没有升起。暖金纸灯照亮深海蓝夜下的邮局长桌，阿拾掀开脑洞小剧场，拾光与橘球守着小满的信和一张留给朋友的空椅。',
    caption: '不急着天亮，也有人为你留灯。',
    action: 'paper-lights', sky: ['#07112e', '#132864', '#2b4a96'],
    hills: ['#182d6c', '#101f4e'], ground: ['#1a2e68', '#0a1436'],
  }),
  tender: Object.freeze({
    title: '慢慢天亮 · 并肩读完这一页',
    description: '淡金微蓝的拂晓停在窗沿。阿拾和拾光在长椅上并肩读信，纸鲸压住窗台上信纸的折角，邮局为明天留着一扇暖亮天窗。',
    caption: '这一页慢慢读，明天慢慢来。',
    action: 'companionship', sky: ['#101d4c', '#284ca8', '#ffcf9e'],
    hills: ['#263878', '#17265c'], ground: ['#1f316c', '#0d183e'],
  }),
});

/** 生成 SVG 线性渐变节点字符串，支持自定义坐标方向与多色阶插值。 */
const gradient = (id, colors, attrs = 'x1="0" y1="0" x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${attrs}>${colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('')}</linearGradient>`;

/** 生成带结局专属前缀的内部 SVG url(#...) 引用字符串。 */
const paint = (prefix, id) => `url(#${prefix}-${id})`;

/** 绘制四角星芒装饰路径，用于夜空星辰与角色灵光点缀。 */
const star = (x, y, size, color = '#ffedc7', opacity = 1) =>
  `<path d="M${x} ${y - size} Q${x + 1} ${y - 1} ${x + size} ${y} Q${x + 1} ${y + 1} ${x} ${y + size} Q${x - 1} ${y + 1} ${x - size} ${y} Q${x - 1} ${y - 1} ${x} ${y - size}Z" fill="${color}" opacity="${opacity}"/>`;

/** 构建单幅结局插画所需的全部独立渐变、光晕、纹理与圆角裁剪定义。 */
function definitions(prefix, scene) {
  const g = (id, colors, attrs) => gradient(`${prefix}-${id}`, colors, attrs);
  return `<defs>
    ${g('sky', scene.sky)}${g('ground', scene.ground)}
    ${g('roof', ['#3b64b8', '#25428a', '#16285c'])}
    ${g('stone', ['#2a4692', '#1c316e', '#111f4c'], 'x1="0" y1="0" x2="1" y2="1"')}
    ${g('brass', ['#fff2bd', '#ffd86b', '#c99035'], 'x1="0" y1="0" x2="1" y2="1"')}
    ${g('skin', ['#fff0dc', '#f6cbb0', '#de9e86'], 'x1="0" y1="0" x2="0.8" y2="1"')}
    ${g('ashi-hair', ['#fff6c4', '#ffd866', '#dc982e'], 'x1="0" y1="0" x2="0.7" y2="1"')}
    ${g('hair', ['#8f5b3c', '#683f2a', '#44271b'], 'x1="0" y1="0" x2="0.7" y2="1"')}
    ${g('jacket', ['#ffffff', '#fffaf0', '#edd9c0'], 'x1="0" y1="0" x2="1" y2="1"')}
    ${g('girl-coat', ['#ffffff', '#fff8ec', '#ead6bc'], 'x1="0" y1="0" x2="0.8" y2="1"')}
    ${g('red-scarf', ['#ff5270', '#ff2e55', '#b81638'], 'x1="0" y1="0" x2="1" y2="1"')}
    ${g('pack', ['#ff5474', '#d9224b', '#981434'], 'x1="0" y1="0" x2="1" y2="1"')}
    ${g('paper', ['#fff9e6', '#f2dcb4'], 'x1="0" y1="0" x2=".8" y2="1"')}
    ${g('mailbox', ['#ff4d6d', '#d9224b', '#8e1432'], 'x1="0" y1="0" x2="1" y2="1"')}
    ${g('lamp', ['#fffbe4', '#ffe08c', '#e2a248'])}
    <radialGradient id="${prefix}-halo"><stop stop-color="#ffe8a8" stop-opacity=".76"/><stop offset="1" stop-color="#ffe8a8" stop-opacity="0"/></radialGradient>
    <radialGradient id="${prefix}-spirit-halo"><stop stop-color="#ffe8a4" stop-opacity=".54"/><stop offset="1" stop-color="#9ed4ff" stop-opacity="0"/></radialGradient>
    <linearGradient id="${prefix}-haze" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9ec8ff" stop-opacity="0"/><stop offset="1" stop-color="#ffd89c" stop-opacity=".24"/></linearGradient>
    <pattern id="${prefix}-grain" width="31" height="29" patternUnits="userSpaceOnUse"><circle cx="3" cy="8" r=".6" fill="#fff8df" opacity=".14"/><circle cx="22" cy="25" r=".7" fill="#091336" opacity=".14"/></pattern>
    <clipPath id="${prefix}-frame"><rect x="1" y="1" width="638" height="338" rx="22"/></clipPath>
  </defs>`;
}

/** 绘制带朱红火漆印章的信封道具，支持封口或展开读信两种状态。 */
function envelope(prefix, x, y, scale = 1, angle = 0, open = false) {
  return `<g data-art="letter" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
    ${open ? `<path d="M-24 -8L0 -29 24 -8Z" fill="#e6ca9c" stroke="#c49e6c" stroke-width="1.2"/><path d="M-19 -24H19V7H-19Z" fill="${paint(prefix, 'paper')}"/><path d="M-13 -18H11M-13 -12H14M-13 -6H6" stroke="#c49e6c" stroke-width="1.3"/>` : ''}
    <rect x="-25" y="-12" width="50" height="32" rx="3" fill="${paint(prefix, 'paper')}" stroke="#c9a26e" stroke-width="1.4"/>
    <path d="M-23 18L-4 2Q0 -1 4 2L23 18" fill="#faecd0" stroke="#cfa978" stroke-width="1"/>
    ${!open ? '<path d="M-24 -10L-3 6Q0 8 3 6L24 -10" fill="#fff8e2" stroke="#cfa978" stroke-width="1.1"/>' : ''}
    <circle cx="0" cy="6" r="4.8" fill="#ff2e55"/><circle cx="0" cy="5.5" r="2.6" fill="none" stroke="#ffd86b" stroke-width=".9"/>
  </g>`;
}

/** 绘制灵光少女拾光：栗色长发、雪绒白披肩大衣、绯红围巾与新月金胸针、暖金背光晕。 */
function shiguang(prefix, x, y, scale = 1, pose = 'happy') {
  const rest = pose === 'rest';
  return `<g data-character="shiguang" data-ending-hotspot="shiguang" tabindex="0" role="button" transform="translate(${x} ${y}) scale(${scale})">
    <circle cx="0" cy="-6" r="64" fill="${paint(prefix, 'spirit-halo')}"/>
    <path d="M-14 -16Q-32 -24 -36 -8Q-28 2 -14 -4ZM14 -16Q32 -24 36 -8Q28 2 14 -4Z" fill="#fff8e8" opacity=".72"/>
    <path d="M-16 -22C-28 -4 -31 18 -24 34C-16 28 -11 22 -8 28C-3 36 6 35 12 27C18 33 25 29 27 19C26 2 22 -14 14 -24Z" fill="${paint(prefix, 'hair')}" stroke="#3f2820" stroke-width="1.2"/>
    <g stroke="#fff8ee" stroke-width="5.2" stroke-linecap="round"><path d="M-6 18L-9 38"/><path d="M6 18L10 38"/></g>
    <ellipse cx="-10" cy="40" rx="5.6" ry="3.3" fill="#b82648"/><ellipse cx="11" cy="40" rx="5.6" ry="3.3" fill="#b82648"/>
    <path d="M-14 -12Q0 -19 14 -12L19 20Q0 26 -19 20Z" fill="${paint(prefix, 'girl-coat')}" stroke="#d4b898" stroke-width="1.3"/>
    <path d="M-18 19Q0 24 18 19" fill="none" stroke="#ffd86b" stroke-width="1.8"/>
    <path d="M-13 -9Q-22 1 -19 11M13 -9Q22 0 20 10" fill="none" stroke="#fff6e6" stroke-width="5.2"/>
    <circle cx="-19" cy="12" r="3.4" fill="${paint(prefix, 'skin')}"/><circle cx="20" cy="11" r="3.4" fill="${paint(prefix, 'skin')}"/>
    <path d="M-11 -13C-24 -10 -34 -2 -42 8L-36 14Q-24 4 -10 -5Z" fill="${paint(prefix, 'red-scarf')}"/>
    <rect x="-14" y="-16" width="28" height="8.5" rx="4.2" fill="${paint(prefix, 'red-scarf')}" stroke="#9e1434" stroke-width="1"/>
    <circle cx="-2" cy="-12" r="2.6" fill="${paint(prefix, 'brass')}"/>
    <circle cx="0" cy="-31" r="17.5" fill="${paint(prefix, 'skin')}" stroke="#cca089" stroke-width="1.2"/>
    <path d="M-18 -33C-19 -51 19 -51 18 -33C15 -40 7 -43 0 -41C-7 -43 -14 -39 -18 -33Z" fill="${paint(prefix, 'hair')}"/>
    <path d="M-17 -34Q-20 -20 -15 -9M17 -34Q20 -20 15 -9" fill="none" stroke="#69412d" stroke-width="4.5"/>
    <rect x="-13" y="-42" width="6" height="2.5" rx="1.2" transform="rotate(-18 -10 -41)" fill="${paint(prefix, 'brass')}"/>
    ${rest
      ? '<path d="M-9 -30Q-6 -34 -3 -30M3 -30Q6 -34 9 -30" fill="none" stroke="#5c3628" stroke-width="1.9"/>'
      : '<ellipse cx="-6.5" cy="-30" rx="2.7" ry="3.6" fill="#2450a8"/><ellipse cx="6.5" cy="-30" rx="2.7" ry="3.6" fill="#2450a8"/><circle cx="-5.7" cy="-31.3" r="1.15" fill="#ffffff"/><circle cx="7.3" cy="-31.3" r="1.15" fill="#ffffff"/>'}
    <ellipse cx="-11.5" cy="-25.5" rx="3.5" ry="1.6" fill="#f28c92" opacity=".64"/><ellipse cx="11.5" cy="-25.5" rx="3.5" ry="1.6" fill="#f28c92" opacity=".64"/>
    <path d="M-3 -22Q0 -19 3 -22" fill="none" stroke="#a2545c" stroke-width="1.4"/>
    ${star(18, -48, 4.6, '#ffe89c')}
  </g>`;
}

/** 绘制晨星白金邮差阿拾：香槟金短发、雪绒白红边邮差大衣、绯红围巾与长靴、红金邮包与白金大檐帽。 */
function ashi(prefix, x, y, { scale = 1, pose = 'posting', open = false } = {}) {
  const sitting = pose === 'reading';
  const arms = pose === 'posting'
    ? '<path d="M-18 -58Q-28 -42 -18 -34M18 -58Q33 -68 50 -75"/>'
    : sitting
      ? '<path d="M-19 -56Q-27 -41 -12 -37M19 -56Q28 -41 13 -37"/>'
      : '<path d="M-19 -58Q-39 -66 -38 -88M19 -58Q34 -52 44 -63"/>';
  return `<g data-character="ashi" data-ending-hotspot="ashi" tabindex="0" role="button" data-pose="${pose}" transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cy="1" rx="44" ry="7.5" fill="#070e28" opacity=".52"/>
    <ellipse cy="1" rx="34" ry="4.5" fill="#ffd86b" opacity=".28"/>
    <g transform="translate(-22 -48) rotate(-7)">
      <rect x="-12" y="-16" width="24" height="33" rx="6" fill="${paint(prefix, 'pack')}" stroke="#8c122e" stroke-width="1.4"/>
      <rect x="-13" y="-17" width="26" height="9" rx="4" fill="#fffbf2" stroke="#d4b898" stroke-width="1"/>
      <rect x="-2" y="-7" width="5.5" height="8" rx="1.6" fill="${paint(prefix, 'brass')}"/>
    </g>
    <g fill="none" stroke="#fffbf4" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round">
      ${sitting ? '<path d="M-11 -30L-21 -17 -20 -2M11 -30L23 -18 26 -2"/>' : '<path d="M-10 -31L-12 -16 -15 -2M10 -31L15 -17 19 -2"/>'}
    </g>
    <path d="M-24 -7Q-17 -11 -9 -6L-5 -1H-25Z" fill="#ff2e55" stroke="#9e1432" stroke-width="1.2"/>
    <path d="M${sitting ? 19 : 12} -6Q24 -10 30 -4L34 -1H${sitting ? 17 : 11}Z" fill="#ff2e55" stroke="#9e1432" stroke-width="1.2"/>
    <g fill="none" stroke="#fffaf0" stroke-width="6.4" stroke-linecap="round">${arms}</g>
    <path d="M-20 -65Q0 -76 20 -64L26 -29Q0 -20 -25 -30Z" fill="${paint(prefix, 'jacket')}" stroke="#d4b494" stroke-width="1.4"/>
    <path d="M-24 -30Q0 -21 25 -29" fill="none" stroke="#ff2e55" stroke-width="2.8"/>
    <path d="M-4 -64H4V-28H-4Z" fill="#ff2e55"/>
    <path d="M-18 -46Q0 -41 18 -46" fill="none" stroke="#ffd86b" stroke-width="2.6"/>
    <g fill="${paint(prefix, 'brass')}"><circle cx="0" cy="-56" r="2.1"/><circle cx="0" cy="-45" r="2.6"/><circle cx="0" cy="-35" r="2.1"/></g>
    <path d="M-15 -66Q-31 -62 -39 -50L-32 -44Q-23 -54 -12 -59Z" fill="${paint(prefix, 'red-scarf')}"/>
    <rect x="-17" y="-69" width="34" height="9" rx="4.5" fill="${paint(prefix, 'red-scarf')}" stroke="#9e1434" stroke-width="1.1"/>
    <rect x="-5" y="-74" width="10" height="9" rx="4" fill="${paint(prefix, 'skin')}"/>
    <g data-art="head">
      ${open ? `<ellipse cx="0" cy="-120" rx="29" ry="6.8" fill="#162a68" stroke="#ffd86b" stroke-width="2.2"/><path d="M6 -140A10 10 0 1 0 17 -125A9 9 0 0 1 6 -140Z" fill="#ffe49c"/>${star(-11, -131, 3.8, '#fff4be')}` : ''}
      <circle cx="-24" cy="-91" r="4.2" fill="#eab59c"/><circle cx="24" cy="-91" r="4.2" fill="#eab59c"/>
      <ellipse cx="0" cy="-92" rx="24.5" ry="25.5" fill="${paint(prefix, 'skin')}" stroke="#cfa088" stroke-width="1.3"/>
      <path d="M-25 -95C-27 -123 27 -123 25 -95C21 -104 12 -108 3 -105L-2 -99L-6 -105C-15 -107 -21 -102 -25 -95Z" fill="${paint(prefix, 'ashi-hair')}" stroke="#9e681c" stroke-width="1.2"/>
      <path d="M-25 -96L-22 -82M25 -96L22 -82" fill="none" stroke="#e0a032" stroke-width="3.2"/>
      ${!open ? `<g data-art="postman-cap"><path d="M-24 -109Q0 -127 24 -109L20 -102Q0 -108 -20 -102Z" fill="#fffbf2" stroke="#d4b490" stroke-width="1.2"/><path d="M-21 -104Q0 -110 21 -104L20 -99Q0 -105 -20 -99Z" fill="#ff2e55"/><path d="M-16 -100Q2 -104 22 -97Q8 -95 -16 -100Z" fill="#1b2d66" stroke="#ffd86b" stroke-width="1.1"/><circle cx="2" cy="-105" r="3.2" fill="#ffd86b"/></g>` : ''}
      <path d="M-14 -97Q-9 -100 -5 -97M5 -97Q10 -100 14 -97" fill="none" stroke="#8c5a20" stroke-width="1.8"/>
      <ellipse cx="-9.5" cy="-90" rx="4.2" ry="4.8" fill="#fff8ee"/><ellipse cx="9.5" cy="-90" rx="4.2" ry="4.8" fill="#fff8ee"/>
      <ellipse cx="${pose === 'posting' ? -8.3 : -9.2}" cy="-90" rx="2.7" ry="3.3" fill="#7c4c32"/>
      <ellipse cx="${pose === 'posting' ? 10.7 : 9.8}" cy="-90" rx="2.7" ry="3.3" fill="#7c4c32"/>
      <circle cx="-7.8" cy="-91.5" r="1.2" fill="#ffffff"/><circle cx="11.2" cy="-91.5" r="1.2" fill="#ffffff"/>
      <path d="M0 -89L1.5 -84.5H-1.2" fill="none" stroke="#cf967e" stroke-width="1.4"/>
      <ellipse cx="-16" cy="-83" rx="4.6" ry="2.1" fill="#f08c8e" opacity=".58"/><ellipse cx="16" cy="-83" rx="4.6" ry="2.1" fill="#f08c8e" opacity=".58"/>
      <path d="M-5 -78Q0 -73.5 5.5 -78" fill="none" stroke="#9e5658" stroke-width="1.6"/>
    </g>
    ${pose === 'reading' ? envelope(prefix, 1, -39, .78, -4, true) : ''}
    <g fill="${paint(prefix, 'skin')}" stroke="#cfa088" stroke-width="1">
      ${pose === 'posting'
        ? '<circle cx="50" cy="-75" r="4.8"/><circle cx="-18" cy="-34" r="4.6"/>'
        : sitting
          ? '<circle cx="-13" cy="-37" r="4.5"/><circle cx="14" cy="-37" r="4.5"/>'
          : '<circle cx="-38" cy="-88" r="4.8"/><circle cx="44" cy="-63" r="4.8"/>'}
    </g>
  </g>`;
}

/** 绘制随行暖橘奶白邮差小猫“橘球”（珊瑚红领巾与黄铜铃铛）。 */
function companionCat(x, y, scale = 1) {
  return `<g data-art="companion-cat" data-ending-hotspot="cat" tabindex="0" role="button" transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cy="2" rx="16" ry="3.8" fill="#070e28" opacity=".48"/>
    <path d="M-9 -6C-21 -7 -23 -20 -15 -23" fill="none" stroke="#ffaa5c" stroke-width="4.6"/>
    <circle cx="-15" cy="-23" r="2.6" fill="#fff7ea"/>
    <ellipse cy="-11" rx="11.5" ry="12.2" fill="#ffaa5c"/><ellipse cy="-9" rx="7" ry="8.5" fill="#fff7ea"/>
    <path d="M-8 -16Q0 -13 8 -16" fill="none" stroke="#ff4d68" stroke-width="3.2"/>
    <circle cx="0" cy="-14" r="2.4" fill="#ffd86b"/>
    <path d="M-9 -20L-12 -31L-3 -24H3L12 -31L9 -20Z" fill="#ff9e48"/>
    <circle cx="0" cy="-20" r="9.8" fill="#ffb468"/>
    <circle cx="-3.6" cy="-21" r="1.7" fill="#232846"/><circle cx="3.6" cy="-21" r="1.7" fill="#232846"/>
    <circle cx="-3.1" cy="-21.6" r=".6" fill="#ffffff"/><circle cx="4.1" cy="-21.6" r=".6" fill="#ffffff"/>
    <path d="M-2 -17.5Q0 -15.8 2 -17.5" fill="none" stroke="#9e5a5c" stroke-width="1.1"/>
  </g>`;
}

/** 绘制深海蓝金拱窗黎明邮局建筑外观。 */
function house(prefix, x, y, scale = 1, lit = true) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" data-art="post-office">
    <path d="M0 109V12Q58 -2 116 12V109Z" fill="${paint(prefix, 'stone')}" stroke="#486cc0" stroke-width="2"/>
    <path d="M-9 15L22 -17Q58 -27 93 -17L125 15Z" fill="${paint(prefix, 'roof')}" stroke="#6e98ec" stroke-width="2"/>
    <path d="M-4 13H121M24 -15L13 9M49 -22L46 9M77 -22L80 9M92 -15L106 9" fill="none" stroke="#9ec8ff" stroke-opacity=".48" stroke-width="1.4"/>
    <path d="M20 108V54Q20 27 58 25Q96 27 96 54V108Z" fill="#101e4a" stroke="#ffd86b" stroke-width="4.2"/>
    <path d="M28 103V55Q28 33 58 33Q88 33 88 55V103Z" fill="${lit ? paint(prefix, 'lamp') : '#243c7a'}" opacity=".88"/>
    <path d="M58 33V104M28 68H88" stroke="#24428e" stroke-width="3.6"/>
    <rect x="14" y="105" width="88" height="7" rx="2" fill="#ffd86b"/><circle cx="58" cy="14" r="6.2" fill="${paint(prefix, 'brass')}"/>
  </g>`;
}

/** 绘制三幕结局共用的远山天幕、小镇剪影、黎明邮局与橘球猫前景。 */
function backdrop(prefix, scene, endingId) {
  const night = endingId === 'lanterns';
  return `<rect width="640" height="340" fill="${paint(prefix, 'sky')}"/>
    ${endingId === 'dawn' ? `<g data-art="rising-sun"><circle cx="468" cy="88" r="116" fill="${paint(prefix, 'halo')}"/><circle cx="468" cy="88" r="38" fill="#ffe89c"/><path d="M432 97Q468 105 504 97" stroke="#ffd084" stroke-width="2" fill="none"/></g>` : ''}
    ${endingId !== 'dawn' ? `<g data-art="night-sky">${[[58, 51, 2.4], [201, 47, 3.2], [424, 39, 2.4], [550, 74, 2.8], [334, 70, 2.0], [103, 91, 1.8]].map(([x, y, s]) => star(x, y, s, '#fff0be', night ? .92 : .58)).join('')}</g>` : ''}
    <path d="M0 160Q95 93 194 150Q279 88 381 138Q475 111 640 153V246H0Z" fill="${scene.hills[0]}"/>
    <path d="M0 192Q80 155 179 179Q286 142 361 176Q489 143 640 184V259H0Z" fill="${scene.hills[1]}"/>
    <g opacity=".72" fill="#14255c"><path d="M220 179V123L242 112 265 124V179ZM265 179V140L285 126 307 140V179ZM362 178V125L391 104 420 125V178ZM423 187V144L452 124 482 144V187Z"/><path d="M240 113V97H246V114M387 107V81H395V107"/></g>
    <g fill="#ffe29a" opacity="${night ? '.82' : '.52'}"><rect x="237" y="142" width="7" height="12" rx="3"/><rect x="279" y="149" width="7" height="12" rx="3"/><rect x="385" y="131" width="10" height="16" rx="4"/><rect x="447" y="153" width="8" height="12" rx="3"/></g>
    <rect y="156" width="640" height="84" fill="${paint(prefix, 'haze')}"/>
    ${house(prefix, 52, 138, 1.08, true)}${house(prefix, 492, 129, .72, night)}
    <path d="M0 245Q196 215 334 235Q480 215 640 234V340H0Z" fill="${paint(prefix, 'ground')}"/>
    <path d="M-10 297Q174 259 337 274T655 262L655 282Q498 308 339 294T-10 324Z" fill="#78a4f0" opacity=".16"/>
    <g fill="none" stroke="#9ec8ff" stroke-opacity=".22" stroke-width="1.2"><path d="M34 303H100M132 292H179M484 291H538M553 309H608M226 320H286M369 313H416"/></g>
    <g stroke="#78aff2" stroke-width="2" fill="none"><path d="M31 315Q29 295 18 291M31 315Q41 297 50 298M606 317Q610 298 619 294"/></g>
    <g fill="#9ed0ff"><ellipse cx="18" cy="292" rx="7" ry="3" transform="rotate(30 18 292)"/><ellipse cx="49" cy="298" rx="7" ry="3" transform="rotate(-26 49 298)"/><ellipse cx="619" cy="294" rx="7" ry="3" transform="rotate(-28 619 294)"/></g>
    ${companionCat(182, 272, 0.96)}`;
}

/** 绘制悬挂暖金纸灯笼与柔光晕。 */
function lantern(prefix, x, y, scale = 1) {
  return `<g data-art="paper-lantern" transform="translate(${x} ${y}) scale(${scale})">
    <circle cy="16" r="61" fill="${paint(prefix, 'halo')}"/>
    <path d="M-17 -8Q-27 15 -16 38Q0 45 16 38Q27 15 17 -8Z" fill="${paint(prefix, 'lamp')}" stroke="#ffd86b" stroke-width="1.6"/>
    <path d="M-10 -8Q-18 16 -9 39M0 -8V42M10 -8Q18 16 9 39M-21 7H21M-21 25H21" fill="none" stroke="#e2a248" stroke-width="1"/>
    <path d="M-15 -9H15M-14 39H14" stroke="#b81638" stroke-width="4"/><path d="M0 42V51M-3 53H3" stroke="#ffd86b" stroke-width="2"/>
  </g>`;
}

/** 绘制“一起向前”破晓结局前景：首班星光列车、朱红金边黎明邮筒与投信动作。 */
function dawn(prefix) {
  return `<g data-art="first-train" transform="translate(241 150)" fill="#203878" stroke="#9ec8ff" stroke-width="1.1"><path d="M-8 11H79M1 7V-8H20V7ZM23 7V-8H43V7ZM46 7V-8H68L73 7Z"/><path d="M4 -5H16V0H4ZM27 -5H39V0H27ZM50 -5H63V0H50Z" fill="#ffe49c"/><circle cx="6" cy="8" r="3"/><circle cx="18" cy="8" r="3"/><circle cx="28" cy="8" r="3"/><circle cx="40" cy="8" r="3"/><circle cx="53" cy="8" r="3"/><circle cx="68" cy="8" r="3"/></g>
    <ellipse cx="463" cy="303" rx="68" ry="10" fill="#070e28" opacity=".46"/>
    <g data-art="delivery-slot" data-ending-hotspot="keepsake" tabindex="0" role="button" transform="translate(432 164)"><path d="M0 134V32Q0 0 34 0Q68 0 68 32V134Z" fill="${paint(prefix, 'mailbox')}" stroke="#ffd86b" stroke-width="3"/><path d="M5 132V32Q5 7 34 7Q63 7 63 32V132" fill="none" stroke="#fff4d2" stroke-opacity=".55" stroke-width="1.5"/><rect x="11" y="44" width="46" height="15" rx="3" fill="${paint(prefix, 'brass')}"/><rect x="15" y="49" width="38" height="5" rx="2" fill="#18224e"/><path d="M18 87H50V108H18Z" fill="#fffbf2" stroke="#ffd86b" stroke-width="1.5"/><path d="M20 90L34 99 48 90" fill="none" stroke="#d9224b" stroke-width="1.8"/><circle cx="34" cy="25" r="10.5" fill="${paint(prefix, 'brass')}"/>${star(34, 25, 6, '#b81638')}<rect x="-5" y="130" width="78" height="10" rx="3" fill="#ffd86b"/></g>
    <path d="M236 196Q295 152 358 186T446 214" fill="none" stroke="#ffe8a4" stroke-opacity=".62" stroke-width="2.2" stroke-dasharray="2 9"/>
    ${shiguang(prefix, 242, 206, .92)}${ashi(prefix, 345, 303, { scale: 1.16, pose: 'posting' })}
    ${envelope(prefix, 418, 211, .88, -13)}
    ${star(409, 179, 5.2, '#ffe89c')}${star(511, 221, 3.4, '#ffe89c', .85)}
    <g data-art="new-morning" stroke="#ffe8a8" stroke-width="1.6" opacity=".82"><path d="M129 86Q136 78 143 86Q150 78 157 86M168 72Q173 67 178 72Q183 67 188 72" fill="none"/></g>`;
}

/** 绘制“长夜有灯”结局前景：三盏暖金纸灯、留给朋友的空椅、长桌与掀开脑洞小剧场的阿拾。 */
function lanterns(prefix) {
  return `<g data-art="night-gathering"><path d="M62 70Q166 98 292 73T581 91" fill="none" stroke="#ffd86b" stroke-opacity=".68" stroke-width="1.6"/><path d="M126 82V108M467 77V103M552 87V143" stroke="#ffd86b" stroke-width="1.6"/>
    ${lantern(prefix, 126, 116, .84)}${lantern(prefix, 467, 112, .92)}${lantern(prefix, 552, 153, .65)}
    <g data-art="empty-chair" data-ending-hotspot="keepsake" tabindex="0" role="button" transform="translate(438 219)"><path d="M-21 65V6Q-21 -5 -10 -5H10Q21 -5 21 6V65M-20 36H20M-13 2V29M0 2V29M13 2V29" fill="none" stroke="#e5b878" stroke-width="5"/><path d="M-25 36H26V43H-25Z" fill="#ffd86b"/><path d="M-23 38H24" stroke="#fff9e2" stroke-width="1.2"/></g>
    <g data-art="long-table"><path d="M164 268L168 310M483 268L487 310" stroke="#182960" stroke-width="8"/><path d="M152 260H500L492 274H160Z" fill="#2b4894" stroke="#ffd86b" stroke-width="1.5"/><path d="M157 262H495" stroke="#ffe8a8" stroke-width="2"/></g>
    ${envelope(prefix, 438, 248, .55, 7)}
    <g transform="translate(202 250)"><ellipse cy="7" rx="16" ry="3" fill="#091234" opacity=".5"/><path d="M-8 -8H8L6 7H-6Z" fill="#fffbf2" stroke="#ffd86b" stroke-width="1.4"/><path d="M8 -5Q18 -5 12 3H7" fill="none" stroke="#ffd86b" stroke-width="2"/><path d="M-2 -13Q-7 -19 -1 -25" fill="none" stroke="#ffe8a8" stroke-opacity=".65" stroke-width="1.4"/></g>
    ${ashi(prefix, 311, 314, { scale: 1.12, pose: 'inviting', open: true })}${shiguang(prefix, 388, 206, .84, 'rest')}
    ${star(246, 173, 4.4, '#ffe89c')}${star(361, 141, 2.8, '#fff0c4')}
  </g>`;
}

/** 绘制“慢慢天亮”结局前景：窗沿折纸蓝鲸、阅读长椅、空白信纸与并肩读信的阿拾拾光。 */
function tender(prefix) {
  return `<g data-art="window-dawn"><path d="M104 180L220 280H79L76 181Z" fill="#ffe49c" opacity=".18"/><path d="M94 181L178 272" stroke="#fff4d0" stroke-width="1.2" opacity=".32"/>
    <g data-art="folded-whale" data-ending-hotspot="keepsake" tabindex="0" role="button" transform="translate(111 247)"><path d="M-20 -4Q-16 -17 2 -15Q16 -13 20 -3L31 -10 28 1 18 5Q1 13 -17 4Z" fill="#9ecfff" stroke="#ffd86b" stroke-width="1.2"/><path d="M-17 2Q0 9 18 3L1 -9Z" fill="#eef6ff"/><path d="M1 -9L8 3 -4 5" fill="#78b0f2"/><circle cx="-10" cy="-4" r="1.5" fill="#1b2d66"/></g>
    ${envelope(prefix, 113, 252, .58, -5)}
    <g data-art="reading-bench"><path d="M217 277L209 316M438 277L447 316" stroke="#142354" stroke-width="8"/><path d="M213 275V224Q213 215 223 215H432Q442 215 442 224V275" fill="none" stroke="#3656a8" stroke-width="7"/><path d="M218 231H438M218 247H438" stroke="#486ec4" stroke-width="9"/><path d="M218 228H438M218 244H438" stroke="#ffd86b" stroke-width="1.6"/><path d="M202 276H454V284H202Z" fill="#26428a" stroke="#ffd86b" stroke-width="1.4"/></g>
    ${ashi(prefix, 294, 312, { scale: 1.06, pose: 'reading' })}${shiguang(prefix, 378, 238, .90, 'rest')}
    <g data-art="blank-page" transform="translate(423 272) rotate(9)"><path d="M-13 -24H13V8H-13Z" fill="${paint(prefix, 'paper')}" stroke="#d4af76" stroke-width="1.1"/><path d="M6 -24V-17H13" fill="#e8ca96"/></g>
    <path d="M342 291Q366 294 386 286" stroke="#ffd86b" stroke-opacity=".55" stroke-width="1.4" fill="none"/>
    ${star(375, 175, 3.4, '#ffe89c', .8)}${star(415, 207, 2.8, '#fff2c8', .75)}
  </g>`;
}

/** 根据结算后的结局 ID 渲染自包含的静态 SVG 破晓画卷；未知或非法入参安全返回空字符串。 */
export function renderEndingScene(endingId) {
  if (typeof endingId !== 'string' || !Object.hasOwn(SCENES, endingId)) return '';
  const scene = SCENES[endingId], prefix = `tgg-ending-${endingId}`;
  const illustration = endingId === 'dawn' ? dawn(prefix) : endingId === 'lanterns' ? lanterns(prefix) : tender(prefix);
  return `<figure class="ending-vignette" data-ending-scene="${endingId}" data-ending-action="${scene.action}">
    <svg class="ending-vignette-art" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 340" width="640" height="340" role="img" aria-labelledby="${prefix}-title ${prefix}-description" focusable="false">
      <title id="${prefix}-title">${scene.title}</title><desc id="${prefix}-description">${scene.description}</desc>
      ${definitions(prefix, scene)}
      <g clip-path="url(#${prefix}-frame)" stroke-linecap="round" stroke-linejoin="round">
        ${backdrop(prefix, scene, endingId)}<g class="ending-vignette-cast">${illustration}</g>
        <rect width="640" height="340" fill="${paint(prefix, 'grain')}" pointer-events="none"/>
        <rect x="8" y="8" width="624" height="324" rx="17" fill="none" stroke="#ffd86b" stroke-opacity=".46" stroke-width="1.5"/>
        <path d="M22 38V24H36M604 24H618V38M22 302V316H36M604 316H618V302" fill="none" stroke="#ffe8a4" stroke-opacity=".85" stroke-width="1.5"/>
      </g>
    </svg>
    <figcaption class="ending-vignette-caption"><span>${scene.caption}</span><span class="ending-choice-labels"><span data-ending-sky-label data-ending-badge="sky" tabindex="0" role="button"></span><span data-ending-letter-label data-ending-badge="letter" tabindex="0" role="button"></span><span data-ending-clock-label data-ending-badge="clock" tabindex="0" role="button"></span></span></figcaption>
  </figure>`;
}
