// Original, self-contained epilogue illustrations with sculpted 3D-like shading.
// Strict compliance with CHARACTER-ART-CONSTRAINTS.md:
// - Ashi: chestnut-brown short hair, natural human face, blue jacket, cream undershirt, two-strap travel rucksack.
// - Shiguang: complete human girl with long chestnut hair, red scarf, beige outer coat.
// Pure presentation: consumes resolved endingId without mutating any game state.

const SCENES = Object.freeze({
  dawn: Object.freeze({
    title: '一起向前 · 日出的第一封信',
    description: '铜顶邮局迎来晨光。阿拾把一封新信送进投递口，拾光陪在身边，远处的第一班列车正驶向天亮。',
    caption: '下一封信，带着我们一起出发。',
    action: 'posting', sky: ['#25384f', '#ca9692', '#f6d4a6'],
    hills: ['#747d92', '#52677e'], ground: ['#81929c', '#394d62'],
  }),
  lanterns: Object.freeze({
    title: '长夜有灯 · 留给明天的座位',
    description: '太阳还没有升起。纸灯照亮邮局长桌，阿拾打开头顶的小剧场，拾光守着小满的信和一张留给朋友的空椅。',
    caption: '不急着天亮，也有人为你留灯。',
    action: 'paper-lights', sky: ['#17253e', '#384969', '#627387'],
    hills: ['#435976', '#33465f'], ground: ['#607f87', '#293e55'],
  }),
  tender: Object.freeze({
    title: '慢慢天亮 · 并肩读完这一页',
    description: '淡紫色的拂晓停在窗沿。阿拾和拾光并肩读信，小鲸压住窗台上信纸的折角，邮局为明天留着一扇亮窗。',
    caption: '这一页慢慢读，明天慢慢来。',
    action: 'companionship', sky: ['#31314d', '#9b88ad', '#d5b5bc'],
    hills: ['#827e9b', '#5a667f'], ground: ['#90909e', '#42475f'],
  }),
});

const gradient = (id, colors, attrs = 'x1="0" y1="0" x2="0" y2="1"') =>
  `<linearGradient id="${id}" ${attrs}>${colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('')}</linearGradient>`;
const paint = (prefix, id) => `url(#${prefix}-${id})`;
const star = (x, y, size, color = '#ffedc7', opacity = 1) =>
  `<path d="M${x} ${y - size} Q${x + 1} ${y - 1} ${x + size} ${y} Q${x + 1} ${y + 1} ${x} ${y + size} Q${x - 1} ${y + 1} ${x - size} ${y} Q${x - 1} ${y - 1} ${x} ${y - size}Z" fill="${color}" opacity="${opacity}"/>`;

function definitions(prefix, scene) {
  const g = (id, colors, attrs) => gradient(`${prefix}-${id}`, colors, attrs);
  return `<defs>
    ${g('sky', scene.sky)}${g('ground', scene.ground)}
    ${g('roof', ['#e7c4a0', '#b88178', '#655a70'])}
    ${g('stone', ['#d4c2b2', '#938e9a', '#657285'], 'x1="0" y1="0" x2="1" y2="1"')}
    ${g('brass', ['#f6dba8', '#d7ae76', '#94755c'], 'x1="0" y1="0" x2="1" y2="1"')}
    ${g('skin', ['#fde1cb', '#f2c4a8', '#d89d84'], 'x1="0" y1="0" x2="0.8" y2="1"')}
    ${g('hair', ['#9e6948', '#754931', '#4d2f21'], 'x1="0" y1="0" x2="0.7" y2="1"')}
    ${g('jacket', ['#6da0c8', '#3d6f9d', '#284c70'], 'x1="0" y1="0" x2="1" y2="1"')}
    ${g('girl-coat', ['#fbf0de', '#ead8c0', '#c8b198'], 'x1="0" y1="0" x2="0.8" y2="1"')}
    ${g('red-scarf', ['#ef7678', '#d6555a', '#9c3640'], 'x1="0" y1="0" x2="1" y2="1"')}
    ${g('pack', ['#648594', '#466478', '#2d4456'], 'x1="0" y1="0" x2="1" y2="1"')}
    ${g('paper', ['#fff7dc', '#ead3ac'], 'x1="0" y1="0" x2=".8" y2="1"')}
    ${g('mailbox', ['#8ba1a3', '#4b727b', '#2c4e60'], 'x1="0" y1="0" x2="1" y2="1"')}
    ${g('lamp', ['#fff8db', '#ffdb92', '#d8a76f'])}
    <radialGradient id="${prefix}-halo"><stop stop-color="#ffe8b5" stop-opacity=".68"/><stop offset="1" stop-color="#ffe8b5" stop-opacity="0"/></radialGradient>
    <radialGradient id="${prefix}-spirit-halo"><stop stop-color="#b6f0d9" stop-opacity=".44"/><stop offset="1" stop-color="#b6f0d9" stop-opacity="0"/></radialGradient>
    <linearGradient id="${prefix}-haze" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#e6dcce" stop-opacity="0"/><stop offset="1" stop-color="#e6dcce" stop-opacity=".35"/></linearGradient>
    <pattern id="${prefix}-grain" width="31" height="29" patternUnits="userSpaceOnUse"><circle cx="3" cy="8" r=".6" fill="#fff8df" opacity=".14"/><circle cx="22" cy="25" r=".7" fill="#102d46" opacity=".12"/></pattern>
    <clipPath id="${prefix}-frame"><rect x="1" y="1" width="638" height="338" rx="22"/></clipPath>
  </defs>`;
}

function envelope(prefix, x, y, scale = 1, angle = 0, open = false) {
  return `<g data-art="letter" transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">
    ${open ? `<path d="M-24 -8L0 -29 24 -8Z" fill="#d4b88f" stroke="#b99c7d" stroke-width="1.2"/><path d="M-19 -24H19V7H-19Z" fill="${paint(prefix, 'paper')}"/><path d="M-13 -18H11M-13 -12H14M-13 -6H6" stroke="#a6978d" stroke-width="1.3"/>` : ''}
    <rect x="-25" y="-12" width="50" height="32" rx="3" fill="${paint(prefix, 'paper')}" stroke="#b99c7d" stroke-width="1.4"/>
    <path d="M-23 18L-4 2Q0 -1 4 2L23 18" fill="#f5e6c9" stroke="#c5ad90" stroke-width="1"/>
    ${!open ? '<path d="M-24 -10L-3 6Q0 8 3 6L24 -10" fill="#fff4d7" stroke="#c5ad90" stroke-width="1.1"/>' : ''}
    <circle cx="0" cy="6" r="4.5" fill="#c18477"/><circle cx="0" cy="5.5" r="2.5" fill="none" stroke="#e7b79a" stroke-width=".8"/>
  </g>`;
}

/** Complete human girl Shiguang: long chestnut hair, red scarf, beige outer coat, stockings & Mary-Jane shoes. */
function shiguang(prefix, x, y, scale = 1, pose = 'happy') {
  const rest = pose === 'rest';
  return `<g data-character="shiguang" transform="translate(${x} ${y}) scale(${scale})">
    <circle cx="0" cy="-6" r="62" fill="${paint(prefix, 'spirit-halo')}"/>
    <path d="M-16 -22C-28 -4 -31 18 -24 34C-16 28 -11 22 -8 28C-3 36 6 35 12 27C18 33 25 29 27 19C26 2 22 -14 14 -24Z" fill="${paint(prefix, 'hair')}" stroke="#3f2820" stroke-width="1.2"/>
    <g stroke="#efe2d0" stroke-width="5.2" stroke-linecap="round"><path d="M-6 18L-9 38"/><path d="M6 18L10 38"/></g>
    <ellipse cx="-10" cy="40" rx="5.5" ry="3.2" fill="#5c4340"/><ellipse cx="11" cy="40" rx="5.5" ry="3.2" fill="#5c4340"/>
    <path d="M-14 -12Q0 -19 14 -12L19 20Q0 26 -19 20Z" fill="${paint(prefix, 'girl-coat')}" stroke="#9b8472" stroke-width="1.3"/>
    <path d="M-4 -10V19M4 -8L9 17M-4 -8L-9 17" fill="none" stroke="#fff7ea" stroke-opacity=".7" stroke-width="1.2"/>
    <path d="M-13 -9Q-22 1 -19 11M13 -9Q22 0 20 10" fill="none" stroke="#e6d3bc" stroke-width="5.2"/>
    <circle cx="-19" cy="12" r="3.4" fill="${paint(prefix, 'skin')}"/><circle cx="20" cy="11" r="3.4" fill="${paint(prefix, 'skin')}"/>
    <path d="M-11 -13C-24 -10 -34 -2 -42 8L-36 14Q-24 4 -10 -5Z" fill="${paint(prefix, 'red-scarf')}"/>
    <rect x="-14" y="-16" width="28" height="8.5" rx="4.2" fill="${paint(prefix, 'red-scarf')}" stroke="#8f323b" stroke-width="1"/>
    <circle cx="0" cy="-31" r="17.5" fill="${paint(prefix, 'skin')}" stroke="#cca089" stroke-width="1.2"/>
    <path d="M-18 -33C-19 -51 19 -51 18 -33C15 -40 7 -43 0 -41C-7 -43 -14 -39 -18 -33Z" fill="${paint(prefix, 'hair')}"/>
    <path d="M-17 -34Q-20 -20 -15 -9M17 -34Q20 -20 15 -9" fill="none" stroke="#69412d" stroke-width="4.5"/>
    <rect x="-13" y="-42" width="5.5" height="2.4" rx="1.2" transform="rotate(-18 -10 -41)" fill="${paint(prefix, 'brass')}"/>
    ${rest
      ? '<path d="M-9 -30Q-6 -34 -3 -30M3 -30Q6 -34 9 -30" fill="none" stroke="#46322e" stroke-width="1.9"/>'
      : '<ellipse cx="-6.5" cy="-30" rx="2.7" ry="3.5" fill="#46322e"/><ellipse cx="6.5" cy="-30" rx="2.7" ry="3.5" fill="#46322e"/><circle cx="-5.7" cy="-31.3" r="1.1" fill="#fffaf0"/><circle cx="7.3" cy="-31.3" r="1.1" fill="#fffaf0"/>'}
    <ellipse cx="-11.5" cy="-25.5" rx="3.4" ry="1.5" fill="#ea968b" opacity=".58"/><ellipse cx="11.5" cy="-25.5" rx="3.4" ry="1.5" fill="#ea968b" opacity=".58"/>
    <path d="M-3 -22Q0 -19 3 -22" fill="none" stroke="#9b5c56" stroke-width="1.4"/>
    ${star(18, -48, 4.4, '#ffe5a3')}
  </g>`;
}

/** Traveler Ashi: chestnut-brown short hair, natural human face, blue jacket, cream undershirt & two-strap rucksack. */
function ashi(prefix, x, y, { scale = 1, pose = 'posting', open = false } = {}) {
  const sitting = pose === 'reading';
  const arms = pose === 'posting'
    ? '<path d="M-18 -58Q-28 -42 -18 -34M18 -58Q33 -68 50 -75"/>'
    : sitting
      ? '<path d="M-19 -56Q-27 -41 -12 -37M19 -56Q28 -41 13 -37"/>'
      : '<path d="M-19 -58Q-39 -66 -38 -88M19 -58Q34 -52 44 -63"/>';
  return `<g data-character="ashi" data-pose="${pose}" transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cy="1" rx="43" ry="7" fill="#162c43" opacity=".3"/>
    <g transform="translate(-22 -48) rotate(-7)">
      <rect x="-12" y="-16" width="24" height="33" rx="6" fill="${paint(prefix, 'pack')}" stroke="#263b4b" stroke-width="1.4"/>
      <rect x="-13" y="-17" width="26" height="9" rx="4" fill="#6f909e"/>
      <rect x="-9" y="-21" width="18" height="5" rx="2.5" fill="#dec8a2"/>
      <rect x="-2" y="-7" width="5" height="8" rx="1.5" fill="${paint(prefix, 'brass')}"/>
    </g>
    <g fill="none" stroke="#dfd3b7" stroke-width="6.2" stroke-linecap="round" stroke-linejoin="round">
      ${sitting ? '<path d="M-11 -30L-21 -17 -20 -2M11 -30L23 -18 26 -2"/>' : '<path d="M-10 -31L-12 -16 -15 -2M10 -31L15 -17 19 -2"/>'}
    </g>
    <path d="M-23 -7Q-17 -11 -10 -6L-6 -2H-24Z" fill="#779f95" stroke="#314c50" stroke-width="1.3"/>
    <path d="M${sitting ? 19 : 12} -6Q24 -10 29 -4L34 -1H${sitting ? 17 : 11}Z" fill="#779f95" stroke="#314c50" stroke-width="1.3"/>
    <g fill="none" stroke="#3c6d99" stroke-width="6.2" stroke-linecap="round">${arms}</g>
    <path d="M-20 -65Q0 -76 20 -64L25 -29Q0 -20 -24 -30Z" fill="${paint(prefix, 'jacket')}" stroke="#274766" stroke-width="1.4"/>
    <path d="M-8 -65H8L6 -30H-6Z" fill="#f5e6c8"/>
    <path d="M-9 -65L-5 -43M9 -65L5 -43" stroke="#78a7ce" stroke-width="2.6"/>
    <path d="M-13 -64V-35M13 -64V-35" stroke="#294866" stroke-width="3.2"/>
    <g fill="${paint(prefix, 'brass')}"><circle cx="-7" cy="-51" r="1.9"/><circle cx="-7" cy="-42" r="1.9"/><circle cx="-7" cy="-34" r="1.9"/></g>
    <rect x="-5" y="-73" width="10" height="9" rx="4" fill="${paint(prefix, 'skin')}"/>
    <g data-art="head">
      ${open ? `<ellipse cx="0" cy="-114" rx="28" ry="6.5" fill="#35525c" stroke="#a6ecd8" stroke-width="2"/><path d="M6 -134A10 10 0 1 0 17 -119A9 9 0 0 1 6 -134Z" fill="#ffe4a8"/>${star(-11, -125, 3.4, '#b8f2df')}` : ''}
      <circle cx="-24" cy="-91" r="4.2" fill="#e5b199"/><circle cx="24" cy="-91" r="4.2" fill="#e5b199"/>
      <ellipse cx="0" cy="-92" rx="24.5" ry="25.5" fill="${paint(prefix, 'skin')}" stroke="#cfa088" stroke-width="1.3"/>
      <path d="M-25 -95C-26 -122 26 -122 25 -95C21 -104 12 -108 3 -106L-2 -100L-6 -106C-15 -107 -21 -102 -25 -95Z" fill="${paint(prefix, 'hair')}" stroke="#492c1e" stroke-width="1.2"/>
      <path d="M-16 -112Q-8 -119 4 -116M-25 -96L-22 -84M25 -96L22 -84" fill="none" stroke="#8a583c" stroke-width="2.2"/>
      <path d="M-14 -97Q-9 -100 -5 -97M5 -97Q10 -100 14 -97" fill="none" stroke="#59392c" stroke-width="1.8"/>
      <ellipse cx="-9.5" cy="-90" rx="4.2" ry="4.8" fill="#fff8ee"/><ellipse cx="9.5" cy="-90" rx="4.2" ry="4.8" fill="#fff8ee"/>
      <ellipse cx="${pose === 'posting' ? -8.3 : -9.2}" cy="-90" rx="2.7" ry="3.3" fill="#6e4430"/>
      <ellipse cx="${pose === 'posting' ? 10.7 : 9.8}" cy="-90" rx="2.7" ry="3.3" fill="#6e4430"/>
      <circle cx="-7.8" cy="-91.5" r="1.15" fill="#fffdf5"/><circle cx="11.2" cy="-91.5" r="1.15" fill="#fffdf5"/>
      <path d="M0 -89L1.5 -84.5H-1.2" fill="none" stroke="#cf967e" stroke-width="1.4"/>
      <ellipse cx="-16" cy="-83" rx="4.5" ry="2" fill="#e58e82" opacity=".52"/><ellipse cx="16" cy="-83" rx="4.5" ry="2" fill="#e58e82" opacity=".52"/>
      <path d="M-5 -78Q0 -73.5 5.5 -78" fill="none" stroke="#9a5b54" stroke-width="1.6"/>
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

function companionCat(x, y, scale = 1) {
  return `<g data-art="companion-cat" transform="translate(${x} ${y}) scale(${scale})">
    <ellipse cy="2" rx="15" ry="3.5" fill="#182c3e" opacity=".32"/>
    <path d="M-9 -6C-21 -7 -23 -20 -15 -23" fill="none" stroke="#8eb19b" stroke-width="4.5"/>
    <ellipse cy="-11" rx="11" ry="12" fill="#b4cbb2"/><ellipse cy="-9" rx="6.5" ry="8" fill="#ebf0cf"/>
    <path d="M-9 -20L-12 -31L-3 -24H3L12 -31L9 -20Z" fill="#b4cbb2"/>
    <circle cx="0" cy="-20" r="9.5" fill="#c3d6b8"/>
    <circle cx="-3.6" cy="-21" r="1.6" fill="#2c4645"/><circle cx="3.6" cy="-21" r="1.6" fill="#2c4645"/>
    <path d="M-2 -17.5Q0 -15.8 2 -17.5" fill="none" stroke="#7b6862" stroke-width="1.1"/>
  </g>`;
}

function house(prefix, x, y, scale = 1, lit = true) {
  return `<g transform="translate(${x} ${y}) scale(${scale})" data-art="post-office">
    <path d="M0 109V12Q58 -2 116 12V109Z" fill="${paint(prefix, 'stone')}" stroke="#52627b" stroke-width="2"/>
    <path d="M-9 15L22 -17Q58 -27 93 -17L125 15Z" fill="${paint(prefix, 'roof')}" stroke="#655e74" stroke-width="2"/>
    <path d="M-4 13H121M24 -15L13 9M49 -22L46 9M77 -22L80 9M92 -15L106 9" fill="none" stroke="#edc7a2" stroke-opacity=".6" stroke-width="1.4"/>
    <path d="M20 108V54Q20 27 58 25Q96 27 96 54V108Z" fill="#2c405b" stroke="#d7bea0" stroke-width="5"/>
    <path d="M28 103V55Q28 33 58 33Q88 33 88 55V103Z" fill="${lit ? paint(prefix, 'lamp') : '#53637e'}" opacity=".82"/>
    <path d="M58 33V104M28 68H88" stroke="#8f827f" stroke-width="4"/>
    <path d="M14 112H103M0 30H16M99 28H116M0 57H14M101 57H116M0 84H14M101 83H116" stroke="#d9c7ae" stroke-opacity=".55" stroke-width="2"/>
    <rect x="14" y="105" width="88" height="7" rx="2" fill="#e2c5a3"/><circle cx="58" cy="15" r="6" fill="${paint(prefix, 'brass')}"/>
  </g>`;
}

function backdrop(prefix, scene, endingId) {
  const night = endingId === 'lanterns';
  return `<rect width="640" height="340" fill="${paint(prefix, 'sky')}"/>
    ${endingId === 'dawn' ? `<g data-art="rising-sun"><circle cx="468" cy="88" r="113" fill="${paint(prefix, 'halo')}"/><circle cx="468" cy="88" r="37" fill="#ffe5ad"/><path d="M432 97Q468 105 504 97" stroke="#f8cda5" stroke-width="2" fill="none"/></g>` : ''}
    ${endingId !== 'dawn' ? `<g data-art="night-sky">${[[58, 51, 2], [201, 47, 3], [424, 39, 2], [550, 74, 2.5], [334, 70, 1.7], [103, 91, 1.5]].map(([x, y, s]) => star(x, y, s, '#ede0cc', night ? .8 : .35)).join('')}</g>` : ''}
    <path d="M0 160Q95 93 194 150Q279 88 381 138Q475 111 640 153V246H0Z" fill="${scene.hills[0]}"/>
    <path d="M0 192Q80 155 179 179Q286 142 361 176Q489 143 640 184V259H0Z" fill="${scene.hills[1]}"/>
    <g opacity=".65" fill="#3b526e"><path d="M220 179V123L242 112 265 124V179ZM265 179V140L285 126 307 140V179ZM362 178V125L391 104 420 125V178ZM423 187V144L452 124 482 144V187Z"/><path d="M240 113V97H246V114M387 107V81H395V107"/></g>
    <g fill="#f9d2a0" opacity="${night ? '.65' : '.4'}"><rect x="237" y="142" width="7" height="12" rx="3"/><rect x="279" y="149" width="7" height="12" rx="3"/><rect x="385" y="131" width="10" height="16" rx="4"/><rect x="447" y="153" width="8" height="12" rx="3"/></g>
    <rect y="156" width="640" height="84" fill="${paint(prefix, 'haze')}"/>
    ${house(prefix, 52, 138, 1.08, true)}${house(prefix, 492, 129, .72, night)}
    <path d="M0 245Q196 215 334 235Q480 215 640 234V340H0Z" fill="${paint(prefix, 'ground')}"/>
    <path d="M-10 297Q174 259 337 274T655 262L655 282Q498 308 339 294T-10 324Z" fill="#b6b0a2" opacity=".18"/>
    <g fill="none" stroke="#d1c3ad" stroke-opacity=".18" stroke-width="1.2"><path d="M34 303H100M132 292H179M484 291H538M553 309H608M226 320H286M369 313H416M91 329H127"/><path d="M151 291L158 311M534 291L526 312M283 319L277 334"/></g>
    <g fill="#253e54" opacity=".5"><path d="M0 284Q20 279 35 289L42 340H0ZM604 299Q621 280 640 285V340H597Z"/></g>
    <g stroke="#829e94" stroke-width="2" fill="none"><path d="M31 315Q29 295 18 291M31 315Q41 297 50 298M606 317Q610 298 619 294"/></g>
    <g fill="#b7c4a2"><ellipse cx="18" cy="292" rx="7" ry="3" transform="rotate(30 18 292)"/><ellipse cx="49" cy="298" rx="7" ry="3" transform="rotate(-26 49 298)"/><ellipse cx="619" cy="294" rx="7" ry="3" transform="rotate(-28 619 294)"/></g>
    ${companionCat(182, 272, 0.92)}`;
}

function lantern(prefix, x, y, scale = 1) {
  return `<g data-art="paper-lantern" transform="translate(${x} ${y}) scale(${scale})">
    <circle cy="16" r="61" fill="${paint(prefix, 'halo')}"/>
    <path d="M-17 -8Q-27 15 -16 38Q0 45 16 38Q27 15 17 -8Z" fill="${paint(prefix, 'lamp')}" stroke="#c9a97e" stroke-width="1.5"/>
    <path d="M-10 -8Q-18 16 -9 39M0 -8V42M10 -8Q18 16 9 39M-21 7H21M-21 25H21" fill="none" stroke="#d6af7b" stroke-width="1"/>
    <path d="M-15 -9H15M-14 39H14" stroke="#81736f" stroke-width="4"/><path d="M0 42V51M-3 53H3" stroke="#dabb8a" stroke-width="2"/>
  </g>`;
}

function dawn(prefix) {
  return `<g data-art="first-train" transform="translate(241 150)" fill="#4b5b72" stroke="#c6b49e" stroke-width="1"><path d="M-8 11H79M1 7V-8H20V7ZM23 7V-8H43V7ZM46 7V-8H68L73 7Z"/><path d="M4 -5H16V0H4ZM27 -5H39V0H27ZM50 -5H63V0H50Z" fill="#e8c297"/><circle cx="6" cy="8" r="3"/><circle cx="18" cy="8" r="3"/><circle cx="28" cy="8" r="3"/><circle cx="40" cy="8" r="3"/><circle cx="53" cy="8" r="3"/><circle cx="68" cy="8" r="3"/></g>
    <ellipse cx="463" cy="303" rx="68" ry="10" fill="#243b51" opacity=".28"/>
    <g data-art="delivery-slot" transform="translate(432 164)"><path d="M0 134V32Q0 0 34 0Q68 0 68 32V134Z" fill="${paint(prefix, 'mailbox')}" stroke="#d5bc96" stroke-width="3"/><path d="M5 132V32Q5 7 34 7Q63 7 63 32V132" fill="none" stroke="#afc4bc" stroke-opacity=".4" stroke-width="1.5"/><rect x="11" y="44" width="46" height="15" rx="3" fill="${paint(prefix, 'brass')}"/><rect x="15" y="49" width="38" height="5" rx="2" fill="#20384f"/><path d="M18 87H50V108H18Z" fill="#5e7c85" stroke="#b8bea5" stroke-width="1.3"/><path d="M20 90L34 99 48 90" fill="none" stroke="#dfcfaa" stroke-width="1.6"/><circle cx="34" cy="25" r="10" fill="${paint(prefix, 'brass')}"/>${star(34, 25, 6, '#6d7775')}<rect x="-5" y="130" width="78" height="10" rx="3" fill="#a7a599"/></g>
    <path d="M236 196Q295 152 358 186T446 214" fill="none" stroke="#ffe5b4" stroke-opacity=".45" stroke-width="2" stroke-dasharray="2 9"/>
    ${shiguang(prefix, 242, 206, .92)}${ashi(prefix, 345, 303, { scale: 1.16, pose: 'posting' })}
    ${envelope(prefix, 418, 211, .88, -13)}
    ${star(409, 179, 5, '#ffe8bb')}${star(511, 221, 3, '#ffe8bb', .7)}
    <g data-art="new-morning" stroke="#f6d9aa" stroke-width="1.5" opacity=".7"><path d="M129 86Q136 78 143 86Q150 78 157 86M168 72Q173 67 178 72Q183 67 188 72" fill="none"/></g>`;
}

function lanterns(prefix) {
  return `<g data-art="night-gathering"><path d="M62 70Q166 98 292 73T581 91" fill="none" stroke="#baaa92" stroke-width="1.5"/><path d="M126 82V108M467 77V103M552 87V143" stroke="#baa78c" stroke-width="1.5"/>
    ${lantern(prefix, 126, 116, .84)}${lantern(prefix, 467, 112, .92)}${lantern(prefix, 552, 153, .65)}
    <g data-art="empty-chair" transform="translate(438 219)"><path d="M-21 65V6Q-21 -5 -10 -5H10Q21 -5 21 6V65M-20 36H20M-13 2V29M0 2V29M13 2V29" fill="none" stroke="#b48f7e" stroke-width="5"/><path d="M-25 36H26V43H-25Z" fill="#dfba93"/><path d="M-23 38H24" stroke="#fff0c7" stroke-width="1.2"/></g>
    <g data-art="long-table"><path d="M164 268L168 310M483 268L487 310" stroke="#665968" stroke-width="8"/><path d="M152 260H500L492 274H160Z" fill="${paint(prefix, 'roof')}" stroke="#7a6b73" stroke-width="1.4"/><path d="M157 262H495" stroke="#edd3ad" stroke-width="2"/></g>
    ${envelope(prefix, 438, 248, .55, 7)}
    <g transform="translate(202 250)"><ellipse cy="7" rx="16" ry="3" fill="#5b606f" opacity=".4"/><path d="M-8 -8H8L6 7H-6Z" fill="#a7b9af" stroke="#e0d3b6" stroke-width="1.4"/><path d="M8 -5Q18 -5 12 3H7" fill="none" stroke="#e0d3b6" stroke-width="2"/><path d="M-2 -13Q-7 -19 -1 -25" fill="none" stroke="#e6d9bd" stroke-opacity=".4" stroke-width="1.3"/></g>
    ${ashi(prefix, 311, 314, { scale: 1.12, pose: 'inviting', open: true })}${shiguang(prefix, 388, 206, .84, 'rest')}
    ${star(246, 173, 4, '#efdbad')}${star(361, 141, 2.5, '#f2dfbe')}
  </g>`;
}

function tender(prefix) {
  return `<g data-art="window-dawn"><path d="M104 180L220 280H79L76 181Z" fill="#ffdda3" opacity=".12"/><path d="M94 181L178 272" stroke="#fff0c5" stroke-width="1" opacity=".2"/>
    <g data-art="folded-whale" transform="translate(111 247)"><path d="M-20 -4Q-16 -17 2 -15Q16 -13 20 -3L31 -10 28 1 18 5Q1 13 -17 4Z" fill="#a5c7ce" stroke="#7795af" stroke-width="1.3"/><path d="M-17 2Q0 9 18 3L1 -9Z" fill="#d0e0dc"/><path d="M1 -9L8 3 -4 5" fill="#8facbe"/><circle cx="-10" cy="-4" r="1.4" fill="#3e5871"/></g>
    ${envelope(prefix, 113, 252, .58, -5)}
    <g data-art="reading-bench"><path d="M217 277L209 316M438 277L447 316" stroke="#4c4b63" stroke-width="8"/><path d="M213 275V224Q213 215 223 215H432Q442 215 442 224V275" fill="none" stroke="#967a80" stroke-width="7"/><path d="M218 231H438M218 247H438" stroke="#bd9a91" stroke-width="9"/><path d="M218 228H438M218 244H438" stroke="#ebc4aa" stroke-width="1.5"/><path d="M202 276H454V284H202Z" fill="${paint(prefix, 'roof')}" stroke="#635569" stroke-width="1.4"/></g>
    ${ashi(prefix, 294, 312, { scale: 1.06, pose: 'reading' })}${shiguang(prefix, 378, 238, .90, 'rest')}
    <g data-art="blank-page" transform="translate(423 272) rotate(9)"><path d="M-13 -24H13V8H-13Z" fill="${paint(prefix, 'paper')}" stroke="#bfa68d" stroke-width="1"/><path d="M6 -24V-17H13" fill="#d9bf9c"/></g>
    <path d="M342 291Q366 294 386 286" stroke="#e1e9cd" stroke-opacity=".5" stroke-width="1.4" fill="none"/>
    ${star(375, 175, 3, '#f1dfb8', .6)}${star(415, 207, 2.5, '#e6e5cb', .6)}
  </g>`;
}

/** Return one bounded static scene for a real ending; unknown values render nothing. */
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
        <rect x="8" y="8" width="624" height="324" rx="17" fill="none" stroke="#f4ddbc" stroke-opacity=".3"/>
        <path d="M22 38V24H36M604 24H618V38M22 302V316H36M604 316H618V302" fill="none" stroke="#edcf9d" stroke-opacity=".7" stroke-width="1.2"/>
      </g>
    </svg>
    <figcaption class="ending-vignette-caption"><span>${scene.caption}</span><span class="ending-choice-labels"><span data-ending-sky-label></span><span data-ending-letter-label></span><span data-ending-clock-label></span></span></figcaption>
  </figure>`;
}
