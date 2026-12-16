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

function treeSVG(gates, english, highlightSefirah) {
  const gateSet = new Set(gates);
  const sefs = new Set(highlightSefirah ? [highlightSefirah] : []);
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

/* ---- Learning layer: sefirot and Hebrew alphabet, full spellings ----
   Detection runs on the pointed Hebrew of each verse (Sefaria).
   Rules, audited against every candidate form in Genesis:
   - Cantillation and nikkud stripped for matching; maqaf, paseq and
     sof pasuq are word boundaries; final letters normalised
     (ךםןףץ -> כמנפצ) on both sides.
   - A token matches only as [prefix][full spelling][suffix], never
     as a substring of a longer word. Prefixes: ו ה ב ל מ כ ש and
     ו+one of those. Suffixes: pronominal/plural endings
     (י ך ה ו נו כם כן הם הן ים ות יו יה יך תי תם תן ת).
     Feminine ה may take construct ת (חכמה -> חכמת).
   - Short spellings that are also ordinary word-parts (הא וו פה
     תו מם הוד) match only as the whole token: בתו "his daughter"
     is not Tav, ממנו "from him" is not Mem, שפה "language" is
     not Pe. Cheth matches חית only (להחית is root חיה, to keep
     alive). Da'at matches הדעת, the noun "the knowledge", only —
     לדעת "to know" is the infinitive and is not counted. Ayin
     takes no מ prefix (מעין "spring" is a different spelling).
   - Presentation says exact spelling occurrence, never that the
     verse intends the sefirah or letter name: בית is house,
     עין is eye/spring, חסד is lovingkindness, as they stand. */
const SEFIRAH_TERMS = [
  {key:'Keter',brit:'Keter',pointed:'כֶּתֶר',core:'כתר'},
  {key:'Chakhmah',brit:'Chokhmah',pointed:'חָכְמָה',core:'חכמה'},
  {key:'Binah',brit:'Binah',pointed:'בִּינָה',core:'בינה'},
  {key:'Chesed',brit:'Chesed',pointed:'חֶסֶד',core:'חסד'},
  {key:'Gevurah',brit:'Gevurah',pointed:'גְּבוּרָה',core:'גבורה'},
  {key:'Tiferet',brit:'Tiferet',pointed:'תִּפְאֶרֶת',core:'תפארת'},
  {key:'Netzach',brit:'Netzach',pointed:'נֶצַח',core:'נצח'},
  {key:'Hod',brit:'Hod',pointed:'הוֹד',core:'הוד',exact:true},
  {key:'Yesod',brit:'Yesod',pointed:'יְסוֹד',core:'יסוד'},
  {key:'Malkhut',brit:'Malkhut',pointed:'מַלְכוּת',core:'מלכות'},
  {key:'Daat',brit:'Da’at',pointed:'דַּעַת',core:'דעת',daat:true},
];
const LETTER_TERMS = [
  ['Alef','Alef','אָלֶף','אלף'],['Bet','Beth','בֵּית','בית'],
  ['Gimel','Gimel','גִּימֶל','גימל'],['Dalet','Daleth','דָּלֶת','דלת'],
  ['He','He','הֵא','הא'],['Vav','Vav','וָו','וו'],
  ['Zayin','Zayn','זַיִן','זין'],['Chet','Cheth','חֵית','חית'],
  ['Tet','Teth','טֵית','טית'],['Yud','Yod','יוֹד','יוד'],
  ['Kaf','Kaph','כַּף','כף'],['Lamed','Lamed','לָמֶד','למד'],
  ['Mem','Mem','מֵם','מם'],['Nun','Nun','נוּן','נון'],
  ['Samekh','Samekh','סָמֶךְ','סמך'],['Ayin','Ayin','עַיִן','עין'],
  ['Peh','Pe','פֶּה','פה'],['Tzadi','Tzaddi','צַדִּי','צדי'],
  ['Kuf','Qoph','קוֹף','קוף'],['Resh','Resh','רֵישׁ','ריש'],
  ['Shin','Shin','שִׁין','שין'],['Tav','Tav','תָּו','תו'],
].map(([key,brit,pointed,core]) => ({key,brit,pointed,core,
  exact:['He','Vav','Mem','Peh','Tav'].includes(key)}));
const FINALS = {'ך':'כ','ם':'מ','ן':'נ','ף':'פ','ץ':'צ'};
const normHe = (s) => s.replace(/&[a-z]+;/g,' ').replace(/\{[^}]*\}/g,' ')
  .replace(/[־׀׃]/g,' ').replace(/[֑-ׇ]/g,'')
  .replace(/[ךםןףץ]/g,(c)=>FINALS[c]);
const PREFIXES = ['וה','וב','ול','ומ','וכ','וש','ו','ה','ב','ל','מ','כ','ש',''];
const SUFFIXES = ['יכם','יהם','יהן','ינו','כם','כן','הם','הן','ים','ות','יו','יה','יך','תי','נו','תם','תן','י','ך','ה','ו','ת','']
  .map((s)=>normHe(s));
function termVariants(term) {
  const core = normHe(term.core);
  if (term.exact) return new Set([core]);
  const cores = core.endsWith('ה') ? [core, core.slice(0,-1)+'ת'] : [core];
  const out = new Set();
  for (const p of PREFIXES) {
    if (term.key === 'Ayin' && p.includes('מ')) continue;
    if (term.daat && !['ה','וה'].includes(p)) continue;
    if (term.key === 'Chet' && !['','ה','וה','ו'].includes(p)) continue;
    for (const c of cores)
      for (const suf of (term.key === 'Chet' || term.daat) ? [''] : SUFFIXES)
        out.add(p + c + suf);
  }
  if (term.key === 'Samekh') out.add('סמכתיו'); /* סְמַכְתִּיו, Gen 27:37 */
  return out;
}
for (const t of [...SEFIRAH_TERMS, ...LETTER_TERMS]) t.variants = termVariants(t);
const pointedForm = (tok) => tok.replace(/&[a-z]+;/g,'').replace(/\{[^}]*\}/g,'')
  .replace(/[֑-ֿ֯׀׃]/g,'').replace(/[ךםןףץ](?=[֑-ׇ])/g,(c)=>c);
function verseHits(he) {
  const hits = [];
  const parts = he.split(/(\s+|־)/);
  parts.forEach((part, idx) => {
    if (!part || /^\s+$/.test(part) || part === '־') return;
    const clean = part.replace(/׃$/,'');
    const norm = normHe(clean).trim();
    if (!norm) return;
    for (const t of SEFIRAH_TERMS)
      if (t.variants.has(norm)) hits.push({kind:'sefirah',term:t,part:idx,form:pointedForm(clean)});
    for (const t of LETTER_TERMS)
      if (t.variants.has(norm)) hits.push({kind:'letter',term:t,part:idx,form:pointedForm(clean)});
  });
  return {parts, hits};
}
const layersOn = {names:true, sefirot:true, letters:true};
function studyLine(verse) {
  const {parts, hits} = verseHits(verse.he);
  const shown = hits.filter((h) => h.kind === 'sefirah' ? layersOn.sefirot : layersOn.letters);
  if (!shown.length) return '';
  const byPart = {};
  for (const h of shown) (byPart[h.part] = byPart[h.part] || []).push(h);
  let heHtml = '';
  parts.forEach((part, idx) => {
    if (/^\s+$/.test(part)) { heHtml += ' '; return; }
    if (part === '־') { heHtml += '־'; return; }
    const clean = part.replace(/&[a-z]+;/g,'').replace(/\{[^}]*\}/g,'');
    if (!clean) return;
    const hs = byPart[idx];
    if (!hs) heHtml += esc(pointedForm(clean));
    else {
      const kind = hs.some((h)=>h.kind==='sefirah') ? 'sefirah' : 'letter';
      heHtml += `<mark class="hit hit-${kind}${hs[0].term.daat ? ' hit-daat' : ''}">${esc(pointedForm(clean))}</mark>`;
    }
  });
  const chips = shown.map((h) => {
    const t = h.term;
    const label = h.kind === 'sefirah'
      ? (t.daat ? 'Da’at — hidden, dashed' : 'Sefirah')
      : `Letter ${LETTERS[t.key].glyph} · ${LETTERS[t.key].prop}`;
    return `<button type="button" class="mark-chip mark-${h.kind}${t.daat ? ' mark-daat' : ''}" data-kind="${h.kind}" data-key="${t.key}" aria-label="${esc(t.brit)} — open the Tree of Life"><strong>${esc(t.brit)}</strong> <span class="he" dir="rtl">${esc(t.pointed)}</span><span class="mark-form">in <span class="he" dir="rtl">${esc(h.form)}</span></span><span class="mark-label">${esc(label)}</span></button>`;
  }).join('');
  return `<span class="study"><span class="study-he" lang="he" dir="rtl">${heHtml}</span><span class="study-chips">${chips}</span></span>`;
}
function openSefirah(key) {
  const t = SEFIRAH_TERMS.find((x)=>x.key===key);
  const sf = SEFIROT.find((x)=>x.name===key);
  $('#sheet-title').innerHTML = `${esc(t.brit)} <span class="he" dir="rtl">${esc(t.pointed)}</span>`;
  $('#sheet-gates').textContent = t.daat
    ? 'Da’at — hidden, dashed; not counted among the ten'
    : `Sefirah · ${sf.body}${sf.divine ? ' · ' + sf.divine.name : ''}`;
  $('#tree').innerHTML = treeSVG([], '', key);
  $('#gate-props').innerHTML = `<li><strong>${esc(t.brit)}</strong> <span class="he" dir="rtl">${esc(t.pointed)}</span> <span class="prop">— exact spelling occurrence in Genesis</span></li>`;
  showSheet();
}
function openLetter(key) {
  const t = LETTER_TERMS.find((x)=>x.key===key);
  const r = LETTERS[key];
  $('#sheet-title').innerHTML = `${esc(t.brit)} <span class="he" dir="rtl">${esc(t.pointed)}</span>`;
  $('#sheet-gates').textContent = `${r.glyph} · ${r.prop}`;
  $('#tree').innerHTML = treeSVG([key], '');
  $('#gate-props').innerHTML = `<li><span class="num">1</span><strong>${r.brit}</strong> <span class="he" dir="rtl">${r.pointed}</span> <span class="prop">— ${r.prop}</span></li>`;
  showSheet();
}
function showSheet() {
  const sheet = $('#sheet');
  sheet.classList.remove('closing');
  sheet.hidden = false;
  sheet.querySelector('.sheet-inner').scrollTop = 0;
  document.body.style.overflow = 'hidden';
  $('#sheet-close').focus();
}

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
      if (seg.length === 1 || !seg[1] || !layersOn.names) html += esc(seg[0]);
      else html += `<button type="button" class="name" data-en="${esc(seg[1])}" data-he="${esc(seg[2])}" aria-label="${esc(seg[1])} — open the Tree of Life"><span class="he" dir="rtl">${esc(seg[2])}</span> ${esc(seg[0])}</button>`;
    }
    html += studyLine(verse) + '</p>';
  });
  const counts = {sefirot:0, letters:0};
  for (const verse of data.verses)
    for (const h of verseHits(verse.he).hits)
      counts[h.kind === 'sefirah' ? 'sefirot' : 'letters']++;
  document.querySelectorAll('[data-count]').forEach((el) => {
    el.textContent = counts[el.dataset.count] ? `· ${counts[el.dataset.count]}` : '· 0';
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
  const chip = e.target.closest('.mark-chip');
  if (chip) {
    if (chip.dataset.kind === 'sefirah') openSefirah(chip.dataset.key);
    else openLetter(chip.dataset.key);
    return;
  }
  const btn = e.target.closest('.name');
  if (btn) openName(btn.dataset.en, btn.dataset.he);
});
document.querySelectorAll('.layer-toggle').forEach((b) => {
  b.addEventListener('click', () => {
    const layer = b.dataset.layer;
    layersOn[layer] = !layersOn[layer];
    b.classList.toggle('is-on', layersOn[layer]);
    b.setAttribute('aria-pressed', String(layersOn[layer]));
    render(current, false);
  });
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
