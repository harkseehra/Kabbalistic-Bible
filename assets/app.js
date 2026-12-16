'use strict';
/* Kabbalistic Bible — name view. English story, names in original Hebrew.
   Touch a name: the Tree of Life opens directly, gates numbered in
   spelling order, each gate's properties compact (titles only):
   mother = element, double = day · foundation, simple = organ · month.
   Letter data: Sefer Yetzirah via Kabbalistic Meditations letters.js. */

const LETTERS = {
  Alef:{glyph:'א',brit:'Alef',pointed:'אָלֶף',prop:'mother · breath'},
  Bet:{glyph:'ב',brit:'Beth',pointed:'בֵּית',prop:'double · Sunday · Life'},
  Gimel:{glyph:'ג',brit:'Gimel',pointed:'גִּימֶל',prop:'double · Monday · Peace'},
  Dalet:{glyph:'ד',brit:'Daleth',pointed:'דָּלֶת',prop:'double · Tuesday · Wisdom'},
  He:{glyph:'ה',brit:'He',pointed:'הֵא',prop:'simple · right hand · Nisan'},
  Vav:{glyph:'ו',brit:'Vav',pointed:'וָו',prop:'simple · left hand · Iyyar'},
  Zayin:{glyph:'ז',brit:'Zayn',pointed:'זַיִן',prop:'simple · right leg · Siwan'},
  Chet:{glyph:'ח',brit:'Cheth',pointed:'חֵית',prop:'simple · left leg · Tammuz'},
  Tet:{glyph:'ט',brit:'Teth',pointed:'טֵית',prop:'simple · right kidney · Av'},
  Yud:{glyph:'י',brit:'Yod',pointed:'יוּד',prop:'simple · left kidney · Elul'},
  Kaf:{glyph:'כ',brit:'Kaph',pointed:'כַּף',prop:'double · Wednesday · Wealth'},
  Lamed:{glyph:'ל',brit:'Lamed',pointed:'לָמֶד',prop:'simple · liver · Tishri'},
  Mem:{glyph:'מ',brit:'Mem',pointed:'מֵם',prop:'mother · water'},
  Nun:{glyph:'נ',brit:'Nun',pointed:'נוּן',prop:'simple · spleen · Marcheshwan'},
  Samekh:{glyph:'ס',brit:'Samekh',pointed:'סָמֶךְ',prop:'simple · bile · Kislew'},
  Ayin:{glyph:'ע',brit:'Ayin',pointed:'עַיִן',prop:'simple · first stomach · Tevet'},
  Peh:{glyph:'פ',brit:'Pe',pointed:'פֵּא',prop:'double · Thursday · Beauty'},
  Tzadi:{glyph:'צ',brit:'Tzaddi',pointed:'צָדִי',prop:'simple · stomach · Shevat'},
  Kuf:{glyph:'ק',brit:'Qoph',pointed:'קוּף',prop:'simple · gizzard · Adar'},
  Resh:{glyph:'ר',brit:'Resh',pointed:'רֵישׁ',prop:'double · Friday · Fertility'},
  Shin:{glyph:'ש',brit:'Shin',pointed:'שִׁין',prop:'mother · fire'},
  Tav:{glyph:'ת',brit:'Tav',pointed:'תָּו',prop:'double · Shabbat · Dominion'},
};
const GLYPH2NAME = {};
for (const [name, r] of Object.entries(LETTERS)) GLYPH2NAME[r.glyph] = name;
Object.assign(GLYPH2NAME, {'ך':'Kaf','ם':'Mem','ן':'Nun','ף':'Peh','ץ':'Tzadi'});

/* ---- The Tree of Life: original MOBILE diagram, copied faithfully
   from Kabbalistic Meditations tree-of-life.astro (mobileTreeSvg) —
   viewBox 1640x5790, pillars 580 apart, circles r180, Da'at 150
   dashed, glyphs at the same t along their paths. Not desktop
   scaled down. ---- */
const RADIUS = 180;
const DAAT_RADIUS = 150;
const MOBILE_NODES = {
  Keter:{x:820,y:375}, Binah:{x:240,y:975}, Chakhmah:{x:1400,y:975},
  Daat:{x:820,y:1762.5}, Gevurah:{x:240,y:2550}, Chesed:{x:1400,y:2550},
  Tiferet:{x:820,y:3000}, Hod:{x:240,y:3900}, Netzach:{x:1400,y:3900},
  Yesod:{x:820,y:4575}, Malkhut:{x:820,y:5550},
};
/* 22 paths as drawn; t = glyph position along path (original). */
const PATHS = [
  {letter:'He',from:'Keter',to:'Chakhmah',t:0.5},
  {letter:'Vav',from:'Keter',to:'Binah',t:0.5},
  {letter:'Dalet',from:'Keter',to:'Tiferet',t:0.678},
  {letter:'Shin',from:'Binah',to:'Chakhmah',t:0.5},
  {letter:'Gimel',from:'Binah',to:'Gevurah',t:0.75},
  {letter:'Kuf',from:'Binah',to:'Chesed',t:0.28},
  {letter:'Ayin',from:'Binah',to:'Tiferet',t:0.4},
  {letter:'Bet',from:'Chakhmah',to:'Chesed',t:0.75},
  {letter:'Zayin',from:'Chakhmah',to:'Gevurah',t:0.28},
  {letter:'Tet',from:'Chakhmah',to:'Tiferet',t:0.4},
  {letter:'Alef',from:'Gevurah',to:'Chesed',t:0.5},
  {letter:'Tzadi',from:'Gevurah',to:'Tiferet',t:0.5},
  {letter:'Peh',from:'Gevurah',to:'Hod',t:0.5},
  {letter:'Chet',from:'Chesed',to:'Tiferet',t:0.5},
  {letter:'Kaf',from:'Chesed',to:'Netzach',t:0.5},
  {letter:'Yud',from:'Tiferet',to:'Netzach',t:0.5},
  {letter:'Samekh',from:'Tiferet',to:'Hod',t:0.5},
  {letter:'Resh',from:'Tiferet',to:'Yesod',t:0.29},
  {letter:'Mem',from:'Netzach',to:'Hod',t:0.5},
  {letter:'Nun',from:'Netzach',to:'Yesod',t:0.5},
  {letter:'Lamed',from:'Hod',to:'Yesod',t:0.5},
  {letter:'Tav',from:'Yesod',to:'Malkhut',t:0.5},
];
const PATH_BY_LETTER = Object.fromEntries(PATHS.map((q) => [q.letter, q]));
function pathDir(q) {
  const a = MOBILE_NODES[q.from], b = MOBILE_NODES[q.to];
  return b.y === a.y ? 'horiz' : b.x === a.x ? 'vert' : 'diag';
}
/* Sefirot: pointed Hebrew (prayer rows), body part inside circle
   (Patach Eliyahu), divine name only where the map gives one,
   Zohar 1:15a colours only on Chesed/Gevurah/Tiferet/Malkhut. */
const SEFIROT = [
  {name:'Keter',pointed:'כֶּתֶר',body:'Crown of Kingship'},
  {name:'Chakhmah',pointed:'חָכְמָה',body:'brain'},
  {name:'Binah',pointed:'בִּינָה',body:'heart'},
  {name:'Chesed',pointed:'חֶסֶד',body:'right arm',colour:'chesed',divine:{name:'El',pointed:'אֵל'}},
  {name:'Gevurah',pointed:'גְּבוּרָה',body:'left arm',colour:'gevurah',divine:{name:'Elohim',pointed:'אֱלֹהִים'}},
  {name:'Tiferet',pointed:'תִּפְאֶרֶת',body:'torso',colour:'tiferet',divine:{name:'YHWH',pointed:'יְהוָה'}},
  {name:'Netzach',pointed:'נֶצַח',body:'right thigh',divine:{name:'YHWH Tzvaot',pointed:'יְהוָה צְבָאוֹת'}},
  {name:'Hod',pointed:'הוֹד',body:'left thigh',divine:{name:'Elohim Tzvaot',pointed:'אֱלֹהִים צְבָאוֹת'}},
  {name:'Yesod',pointed:'יְסוֹד',body:'culmination',divine:{name:'Shaddai',pointed:'שַׁדַּי'}},
  {name:'Malkhut',pointed:'מַלְכוּת',body:'mouth',colour:'malkhut',divine:{name:'Adonai',pointed:'אֲדֹנָי'}},
];

/* Worked routes, verbatim from prophets.js — traffic only: dashed
   amber arrowed lines, route letters plain/dimmed, gates strongest.
   Keyed by the English name as it stands in the text. */
const ROUTES = {
  Adam:[{letters:['Vav','Gimel','Peh']},{letters:['He','Bet','Kaf']}],
  Eve:[{letters:['Tzadi','Gimel'],reverse:true}],
  Sarah:[{letters:['Dalet','Nun','Kaf','Bet'],reverseLetters:['Nun','Kaf','Bet']}],
  Noah:[{letters:['Kaf'],reverse:true},{letters:['Yud'],reverse:true}],
  Joseph:[{letters:['Dalet','Tzadi','Gimel'],reverseLetters:['Tzadi','Gimel']},
          {letters:['Ayin'],reverse:true}],
  Moses:[{letters:['Peh','Gimel'],reverse:true},
         {letters:['Resh','Dalet','Alef'],reverseLetters:['Resh','Dalet']},
         {letters:['Kaf','Bet'],reverse:true}],
  Jesus:[{letters:['Kaf','Bet','He'],reverse:true},
         {letters:['Dalet'],reverse:true}],
  Yeshua:[{letters:['Kaf','Bet','He'],reverse:true},
          {letters:['Dalet'],reverse:true}],
};

/* Traditional Hebrew numerals — the letters are the numbers.
   Units א–ט, tens י–צ, hundreds ק–ת (500–900 תק–תתק).
   15 and 16 take the avoidance forms טו / טז, never יה / יו.
   Punctuation as in printed Tanakh numbering: a lone letter takes
   geresh (א׳), a longer numeral takes gershayim before its last
   letter (ט״ו, כ״ד, ס״ז). Covers 1–999; Genesis needs 1–67. */
function hebrewNumeral(n) {
  if (!Number.isInteger(n) || n < 1 || n > 999) return '';
  const ones = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
  const tens = ['', 'י', 'כ', 'ל', 'מ', 'נ', 'ס', 'ע', 'פ', 'צ'];
  const hundreds = ['', 'ק', 'ר', 'ש', 'ת', 'תק', 'תר', 'תש', 'תת', 'תתק'];
  let s = hundreds[Math.floor(n / 100)];
  const r = n % 100;
  if (r === 15) s += 'טו';
  else if (r === 16) s += 'טז';
  else s += tens[Math.floor(r / 10)] + ones[r % 10];
  return s.length === 1 ? s + '׳' : s.slice(0, -1) + '״' + s.slice(-1);
}

const $ = (s) => document.querySelector(s);
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const bare = (he) => he.replace(/[֑-ׇֽֿׁׂׅׄ]/g, '');

function gatesOf(hebrew) {
  return [...bare(hebrew)].map((c) => GLYPH2NAME[c]).filter(Boolean);
}

function treeSVG(gates, english) {
  const gateSet = new Set(gates);
  const sefs = new Set();
  for (const l of gateSet) { sefs.add(PATH_BY_LETTER[l].from); sefs.add(PATH_BY_LETTER[l].to); }
  const byLetter = {};
  gates.forEach((l, i) => { (byLetter[l] = byLetter[l] || []).push(i + 1); });

  let s = '<svg class="tree-svg tree-svg-mobile" viewBox="0 0 1640 5790" role="img" aria-label="The Tree of Life: ten sefirot joined by twenty-two paths, one for each Hebrew letter">';
  s += '<defs><radialGradient id="sefirahGradM" cx="38%" cy="30%" r="80%">'
    + '<stop offset="0%" class="grad-stop-hi" />'
    + '<stop offset="55%" class="grad-stop-mid" />'
    + '<stop offset="100%" class="grad-stop-edge" />'
    + '</radialGradient>'
    + '<marker id="routeArrowM" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5.2" markerHeight="5.2" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" class="tree-route-arrowhead" /></marker></defs>';
  s += '<rect x="0" y="0" width="1640" height="5790" class="tree-ground" />';
  for (const q of PATHS) {
    const a = MOBILE_NODES[q.from], b = MOBILE_NODES[q.to];
    const gx = a.x + (b.x - a.x) * q.t, gy = a.y + (b.y - a.y) * q.t;
    const on = gateSet.has(q.letter);
    const dim = on ? '' : ' tree-prophets-dim';
    s += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="tree-line tree-line-${pathDir(q)}${on ? ' tree-prophets-line' : dim}" data-letter="${q.letter}" />`;
    s += `<text x="${gx}" y="${gy}" class="tree-letter${dim}" data-letter="${q.letter}" text-anchor="middle" dominant-baseline="central">${LETTERS[q.letter].glyph}</text>`;
    const nums = byLetter[q.letter];
    if (nums) {
      const label = nums.join('·');
      const w = Math.max(104, 52 + label.length * 34);
      s += `<g class="tree-order-badge is-on" data-letter="${q.letter}"><rect x="${gx - w / 2}" y="${gy - 233}" width="${w}" height="96" rx="48" class="tree-order-badge-box" /><text x="${gx}" y="${gy - 185}" class="tree-order-badge-num" text-anchor="middle" dominant-baseline="central">${label}</text></g>`;
    }
  }
  for (const route of ROUTES[english] || []) {
    for (const letter of route.letters) {
      const q = PATH_BY_LETTER[letter];
      const reverse = route.reverse || (route.reverseLetters || []).includes(letter);
      const a = MOBILE_NODES[reverse ? q.to : q.from];
      const b = MOBILE_NODES[reverse ? q.from : q.to];
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
      const trim = 215 / len;
      s += `<line x1="${a.x + dx * trim}" y1="${a.y + dy * trim}" x2="${b.x - dx * trim}" y2="${b.y - dy * trim}" class="tree-route-overlay is-on" data-route-letter="${letter}" marker-end="url(#routeArrowM)" />`;
    }
  }
  const d = MOBILE_NODES.Daat;
  s += `<g class="tree-sefirah${sefs.has('Daat') ? '' : ' tree-prophets-dim'}" data-name="Daat">`
    + `<circle cx="${d.x}" cy="${d.y}" r="${DAAT_RADIUS}" class="tree-circle tree-circle-daat" />`
    + `<circle cx="${d.x}" cy="${d.y}" r="${DAAT_RADIUS - 15}" class="tree-circle-ring" />`
    + `<text x="${d.x}" y="${d.y - 27}" class="tree-sefirah-name" text-anchor="middle">Da’at</text>`
    + `<text x="${d.x}" y="${d.y + 48}" class="tree-sefirah-heb" text-anchor="middle">דַּעַת</text>`
    + `</g>`;
  for (const sf of SEFIROT) {
    const n = MOBILE_NODES[sf.name];
    s += `<g class="tree-sefirah${sefs.has(sf.name) ? '' : ' tree-prophets-dim'}" data-name="${sf.name}">`
      + `<circle cx="${n.x}" cy="${n.y}" r="${RADIUS}" class="tree-circle" />`
      + (sf.colour ? `<circle cx="${n.x}" cy="${n.y}" r="${RADIUS - 2.625}" class="tree-tint tree-tint-${sf.colour}" />` : '')
      + `<circle cx="${n.x}" cy="${n.y}" r="${RADIUS - 18}" class="tree-circle-ring" />`
      + `<text x="${n.x}" y="${n.y - 57}" class="tree-sefirah-name" text-anchor="middle">${sf.name}</text>`
      + `<text x="${n.x}" y="${n.y + 15}" class="tree-sefirah-heb" text-anchor="middle">${sf.pointed}</text>`
      + `<text x="${n.x}" y="${n.y + 57}" class="tree-sefirah-body" text-anchor="middle">${sf.body}</text>`
      + (sf.divine ? `<text x="${n.x}" y="${n.y + 102}" class="tree-sefirah-divine" text-anchor="middle">${sf.divine.name}</text>` : '')
      + (sf.divine ? `<text x="${n.x}" y="${n.y + 130}" class="tree-sefirah-divine-heb" text-anchor="middle">${sf.divine.pointed}</text>` : '')
      + `</g>`;
  }
  return s + '</svg>';
}

function openName(english, hebrew) {
  const gates = gatesOf(hebrew);
  $('#sheet-title').innerHTML = `<span class="he" dir="rtl">${esc(hebrew)}</span> ${esc(english)}`;
  $('#sheet-gates').textContent = gates.map((g) => LETTERS[g].brit).join(' → ');
  $('#tree').innerHTML = treeSVG(gates, english);
  $('#gate-props').innerHTML = gates.map((g, i) => {
    const r = LETTERS[g];
    return `<li><span class="num">${i + 1}</span><strong>${r.brit}</strong> ` +
      `<span class="he" dir="rtl">${r.pointed}</span> <span class="prop">— ${r.prop}</span></li>`;
  }).join('');
  const sheet = $('#sheet');
  sheet.classList.remove('closing');
  sheet.hidden = false;
  sheet.querySelector('.sheet-inner').scrollTop = 0;
  document.body.style.overflow = 'hidden';
  $('#sheet-close').focus();
}
function closeSheet() {
  const sheet = $('#sheet');
  if (sheet.hidden || sheet.classList.contains('closing')) return;
  sheet.classList.add('closing');
  document.body.style.overflow = '';
  setTimeout(() => { sheet.hidden = true; sheet.classList.remove('closing'); }, 300);
}
$('#sheet-close').addEventListener('click', closeSheet);
$('#sheet').addEventListener('click', (e) => { if (e.target.id === 'sheet') closeSheet(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

let current = 1;
let gridOpen = window.matchMedia('(min-width: 701px)').matches;

function setGrid(open) {
  gridOpen = open;
  const grid = $('#chapter-grid');
  grid.hidden = !open;
  grid.classList.toggle('is-open', open);
  for (const id of ['#chapter-toggle', '#chapter-toggle-foot']) {
    const b = $(id);
    b.setAttribute('aria-expanded', String(open));
    b.querySelector('.caret').textContent = open ? '▴' : '▾';
  }
}
function render(chapter, scroll = true) {
  current = Math.min(50, Math.max(1, chapter));
  const data = window.GENESIS[current - 1];
  const he = hebrewNumeral(current);
  $('#chapter-title-text').textContent = `Genesis ${current}`;
  $('#chapter-title-he').textContent = he;
  $('#chapter-foot-text').textContent = `Chapter ${current}`;
  $('#chapter-foot-he').textContent = he;
  for (const id of ['#prev', '#prev-foot']) $(id).disabled = current === 1;
  for (const id of ['#next', '#next-foot']) $(id).disabled = current === 50;
  document.querySelectorAll('.tile').forEach((t) => {
    const on = Number(t.dataset.chapter) === current;
    t.classList.toggle('is-current', on);
    if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
  });
  let html = '';
  data.verses.forEach((verse, i) => {
    html += `<p class="verse"><span class="vnum">${i + 1}<span class="vnum-he" lang="he" dir="rtl" aria-hidden="true">${hebrewNumeral(i + 1)}</span></span>`;
    for (const seg of verse.segments) {
      if (seg.length === 1 || !seg[1]) html += esc(seg[0]);
      else html += `<button type="button" class="name" data-en="${esc(seg[1])}" data-he="${esc(seg[2])}" aria-label="${esc(seg[1])} — open the Tree of Life"><span class="he" dir="rtl">${esc(seg[2])}</span> ${esc(seg[0])}</button>`;
    }
    html += '</p>';
  });
  const reader = $('#reader');
  reader.innerHTML = html;
  reader.classList.remove('chapter-in');
  void reader.offsetWidth;
  reader.classList.add('chapter-in');
  if (scroll) window.scrollTo(0, 0);
  history.replaceState(null, '', '#genesis-' + current);
}
$('#reader').addEventListener('click', (e) => {
  const btn = e.target.closest('.name');
  if (btn) openName(btn.dataset.en, btn.dataset.he);
});

/* Chapter tiles: ten to a row on desktop, as in the Cambridge
   discipline; the heading itself opens and closes the grid. */
const grid = $('#chapter-grid');
for (let i = 1; i <= 50; i++) {
  grid.insertAdjacentHTML('beforeend',
    `<button type="button" class="tile" data-chapter="${i}" aria-label="Genesis chapter ${i}"><span class="tile-num">${i}</span><span class="tile-he" lang="he" dir="rtl" aria-hidden="true">${hebrewNumeral(i)}</span></button>`);
}
grid.addEventListener('click', (e) => {
  const t = e.target.closest('.tile');
  if (t) render(Number(t.dataset.chapter));
});
$('#chapter-toggle').addEventListener('click', () => setGrid(!gridOpen));
$('#chapter-toggle-foot').addEventListener('click', () => {
  setGrid(!gridOpen);
  if (gridOpen) $('#chapter-grid').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
for (const id of ['#prev', '#prev-foot']) $(id).addEventListener('click', () => render(current - 1));
for (const id of ['#next', '#next-foot']) $(id).addEventListener('click', () => render(current + 1));

/* Bible index: Genesis stands open; Exodus is named forthcoming
   until its text is built — no dead click, no invented content. */
const bibleToggle = $('#bible-toggle');
const bookIndex = $('#book-index');
bibleToggle.addEventListener('click', () => {
  const open = bookIndex.hidden;
  bookIndex.hidden = !open;
  bibleToggle.setAttribute('aria-expanded', String(open));
  bibleToggle.querySelector('.caret').textContent = open ? '▴' : '▾';
  if (open) {
    bookIndex.classList.remove('index-in');
    void bookIndex.offsetWidth;
    bookIndex.classList.add('index-in');
  }
});
bookIndex.addEventListener('click', (e) => {
  const row = e.target.closest('[data-book="genesis"]');
  if (!row) return;
  bookIndex.hidden = true;
  bibleToggle.setAttribute('aria-expanded', 'false');
  bibleToggle.querySelector('.caret').textContent = '▾';
  render(1);
});

setGrid(gridOpen);
const start = Number((location.hash.match(/genesis-(\d+)/) || [])[1]) || 1;
render(start, false);

/* Day/night, the sister app's own switch: saved choice, Royal Ink night. */
$('#theme-toggle').addEventListener('click', () => {
  const root = document.documentElement;
  const night = root.getAttribute('data-theme') !== 'night';
  localStorage.setItem('theme', night ? 'night' : 'day');
  if (night) root.setAttribute('data-theme', 'night');
  else root.removeAttribute('data-theme');
});
