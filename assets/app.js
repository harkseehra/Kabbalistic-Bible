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
  const parts = he.replace(/&[a-z]+;/g,' ').split(/(\s+|־|׀)/);
  parts.forEach((part, idx) => {
    if (!part || /^\s+$/.test(part) || part === '־' || part === '׀') return;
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
/* ---- Nouns layer: simple nouns, Hebrew beside English ----
   Curated common nouns. A chip stands only where the English noun
   in the JPS line corresponds to a Hebrew word actually present
   in that verse: English occurrences and Hebrew tokens are paired
   in order within the verse, per noun. The chip shows the actual
   pointed form from the verse (cantillation stripped, nikkud
   kept); the Tree opens on the dictionary base spelling.
   Alignment guards: "well" the adverb, "deep sleep", "in place
   of", "other way", "at hand", sons/daughters-in-law and the
   verb "plant" never chip. Short/ambiguous spellings take exact
   inflected forms only (בנה "he built" is not בן "son"; וימלך
   "he reigned" is not מלך "king"). ימים is days or seas by its
   pointing: seas carries the dagesh (יַמִּים), days does not.
   Land maps per actual Hebrew: ארץ, אדמה or יבשה/חרבה dry land;
   sky/heaven שמים, expanse רקיע; plants עשב, vegetation דשא/צמח. */
const NOUN_TERMS = [
  ['heaven',['heaven','heavens'],[['שמים','שָׁמַיִם']]],
  ['sky',['sky'],[['שמים','שָׁמַיִם']]],
  ['earth',['earth'],[['ארץ','אֶרֶץ'],['אדמה','אֲדָמָה']]],
  ['land',['land','lands'],[['ארץ','אֶרֶץ'],['אדמה','אֲדָמָה'],['יבשה','יַבָּשָׁה'],['חרבה','חֲרָבָה']]],
  ['ground',['ground','soil'],[['אדמה','אֲדָמָה']]],
  ['light',['light'],[['אור','אוֹר'],['מאור','מָאוֹר']]],
  ['lights',['lights'],[['מאור','מָאוֹר'],['מאורות','מָאוֹר'],['מאורת','מָאוֹר'],['מארת','מָאוֹר']]],
  ['water',['water','waters'],[['מים','מַיִם'],['מי','מַיִם']]],
  ['darkness',['darkness'],[['חשך','חֹשֶׁךְ'],['חושך','חֹשֶׁךְ']]],
  ['day',['day','days'],[['יום','יוֹם'],['ימים','יוֹם'],['ימי','יוֹם']],{noDageshMem:true}],
  ['night',['night','nights'],[['לילה','לַיְלָה'],['לילות','לַיְלָה'],['ליל','לַיְלָה']]],
  ['evening',['evening'],[['ערב','עֶרֶב']]],
  ['morning',['morning'],[['בקר','בֹּקֶר'],['בוקר','בֹּקֶר']]],
  ['expanse',['expanse'],[['רקיע','רָקִיעַ']]],
  ['sea',['sea','seas'],[['ים','יָם'],['ימים','יָם'],['ימי','יָם']],{dageshMemPlural:true}],
  ['vegetation',['vegetation'],[['דשא','דֶּשֶׁא'],['צמח','צֶמַח']]],
  ['plants',['plants','herb','herbs'],[['עשב','עֵשֶׂב']]],
  ['tree',['tree','trees','wood'],[['עץ','עֵץ'],['עצים','עֵץ'],['עצי','עֵץ']]],
  ['fruit',['fruit'],[['פרי','פְּרִי']]],
  ['seed',['seed','seeds','offspring'],[['זרע','זֶרַע']]],
  ['sun',['sun'],[['שמש','שֶׁמֶשׁ']]],
  ['moon',['moon'],[['ירח','יָרֵחַ']]],
  ['star',['star','stars'],[['כוכב','כּוֹכָב'],['כוכבים','כּוֹכָב'],['כוכבי','כּוֹכָב']]],
  ['bird',['bird','birds'],[['עוף','עוֹף'],['צפור','צִפּוֹר']]],
  ['fish',['fish'],[['דג','דָּג'],['דגה','דָּג'],['דגים','דָּג']]],
  ['animal',['animal','animals','beast','beasts'],[['חיה','חַיָּה'],['חית','חַיָּה']]],
  ['cattle',['cattle','oxen','herd','herds'],[['בהמה','בְּהֵמָה'],['בקר','בָּקָר']]],
  ['sheep',['sheep','flock','flocks','lamb','lambs'],[['צאן','צֹאן'],['שה','שֶׂה'],['כבש','כֶּבֶשׂ'],['כבשים','כֶּבֶשׂ']]],
  ['goat',['goat','goats'],[['עז','עֵז'],['עזים','עֵז'],['תיש','תַּיִשׁ'],['תישים','תַּיִשׁ']]],
  ['donkey',['donkey','donkeys'],[['חמור','חֲמוֹר'],['חמורים','חֲמוֹר'],['חמרים','חֲמוֹר'],['אתון','אָתוֹן'],['אתונות','אָתוֹן']]],
  ['camel',['camel','camels'],[['גמל','גָּמָל'],['גמלים','גָּמָל']]],
  ['horse',['horse','horses'],[['סוס','סוּס'],['סוסים','סוּס']]],
  ['man',['man','men'],[['איש','אִישׁ'],['אנשים','אִישׁ'],['אנשי','אִישׁ'],['אישי','אִישׁ']],{exact:true}],
  ['woman',['woman','women','wife','wives'],[['אשה','אִשָּׁה'],['אשת','אִשָּׁה'],['נשים','אִשָּׁה'],['נשי','אִשָּׁה'],['אשתו','אִשָּׁה'],['אשתי','אִשָּׁה'],['אשתך','אִשָּׁה'],['נשיו','אִשָּׁה'],['נשיהם','אִשָּׁה']],{exact:true}],
  ['son',['son','sons'],[['בן','בֵּן'],['בני','בֵּן'],['בנים','בֵּן'],['בנו','בֵּן'],['בניו','בֵּן'],['בנך','בֵּן'],['בניך','בֵּן'],['בניכם','בֵּן'],['בניהם','בֵּן'],['בנינו','בֵּן']],{exact:true,excludeAfter:/^-in-law/i}],
  ['daughter',['daughter','daughters'],[['בת','בַּת'],['בנות','בַּת'],['בתו','בַּת'],['בנותיו','בַּת'],['בנותיך','בַּת'],['בנותיהם','בַּת'],['בנותינו','בַּת']],{exact:true,excludeAfter:/^-in-law/i}],
  ['father',['father','fathers'],[['אב','אָב'],['אבות','אָב'],['אבי','אָב'],['אביו','אָב'],['אביך','אָב'],['אביכם','אָב'],['אביהם','אָב'],['אבינו','אָב'],['אבותיו','אָב'],['אבותיך','אָב'],['אבותיהם','אָב']],{exact:true}],
  ['mother',['mother','mothers'],[['אם','אֵם'],['אמי','אֵם'],['אמו','אֵם'],['אמך','אֵם'],['אמהות','אֵם']],{exact:true}],
  ['brother',['brother','brothers'],[['אח','אָח'],['אחים','אָח'],['אחי','אָח'],['אחיו','אָח'],['אחיך','אָח'],['אחיהם','אָח'],['אחינו','אָח']],{exact:true}],
  ['sister',['sister','sisters'],[['אחות','אָחוֹת'],['אחיות','אָחוֹת'],['אחתי','אָחוֹת'],['אחתו','אָחוֹת']],{exact:true}],
  ['child',['child','boy','boys','girl','girls','lad'],[['ילד','יֶלֶד'],['ילדים','יֶלֶד'],['נער','נַעַר'],['נערה','נַעֲרָה']],{exact:true}],
  ['king',['king','kings'],[['מלך','מֶלֶךְ'],['מלכים','מֶלֶךְ'],['מלכי','מֶלֶךְ']],{exact:true}],
  ['servant',['servant','servants','slave','slaves'],[['עבד','עֶבֶד'],['עבדים','עֶבֶד'],['עבדי','עֶבֶד'],['עבדיו','עֶבֶד'],['עבדיך','עֶבֶד'],['עבדכם','עֶבֶד'],['עבדו','עֶבֶד']],{exact:true}],
  ['people',['people'],[['עם','עַם'],['עמים','עַם']]],
  ['house',['house','houses','household'],[['בית','בַּיִת'],['בתים','בַּיִת']]],
  ['tent',['tent','tents'],[['אהל','אֹהֶל'],['אהלים','אֹהֶל']]],
  ['bread',['bread'],[['לחם','לֶחֶם']]],
  ['stone',['stone','stones'],[['אבן','אֶבֶן'],['אבנים','אֶבֶן'],['אבני','אֶבֶן']]],
  ['mountain',['mountain','mountains','hill','hills'],[['הר','הַר'],['הרים','הַר'],['הרי','הַר']]],
  ['river',['river','rivers'],[['נהר','נָהָר'],['נהרות','נָהָר']]],
  ['field',['field','fields'],[['שדה','שָׂדֶה'],['שדי','שָׂדֶה'],['שדות','שָׂדֶה']]],
  ['garden',['garden'],[['גן','גַּן']]],
  ['city',['city','cities','town','towns'],[['עיר','עִיר'],['ערים','עִיר'],['ערי','עִיר']]],
  ['well',['well','wells'],[['באר','בְּאֵר'],['בארות','בְּאֵר']],{excludeBefore:/\b(as|go|went|may go)\s+$/i,excludeAfter:/^(up|watered|with)\b/i}],
  ['cave',['cave'],[['מערה','מְעָרָה'],['מערת','מְעָרָה']]],
  ['garment',['garment','garments','clothes','clothing'],[['בגד','בֶּגֶד'],['בגדים','בֶּגֶד'],['שמלה','שִׂמְלָה'],['שמלות','שִׂמְלָה'],['כתנת','כֻּתֹּנֶת'],['כתנות','כֻּתֹּנֶת']]],
  ['silver',['silver','money'],[['כסף','כֶּסֶף']]],
  ['gold',['gold'],[['זהב','זָהָב']]],
  ['oil',['oil'],[['שמן','שֶׁמֶן']]],
  ['wine',['wine'],[['יין','יַיִן']]],
  ['milk',['milk'],[['חלב','חָלָב']]],
  ['honey',['honey'],[['דבש','דְּבַשׁ']]],
  ['dust',['dust','dirt'],[['עפר','עָפָר']]],
  ['blood',['blood'],[['דם','דָּם']]],
  ['flesh',['flesh'],[['בשר','בָּשָׂר']]],
  ['bone',['bone','bones'],[['עצם','עֶצֶם'],['עצמות','עֶצֶם']]],
  ['hand',['hand','hands'],[['יד','יָד'],['ידים','יָד'],['ידי','יָד']],{excludeBefore:/\bat\s+$/i}],
  ['eye',['eye','eyes'],[['עין','עַיִן'],['עינים','עַיִן'],['עיני','עַיִן']],{noMemPrefix:true}],
  ['head',['head','heads'],[['ראש','רֹאשׁ'],['ראשים','רֹאשׁ'],['ראשי','רֹאשׁ']]],
  ['foot',['foot','feet'],[['רגל','רֶגֶל'],['רגלים','רֶגֶל'],['רגלי','רֶגֶל']]],
  ['face',['face'],[['פנים','פָּנִים'],['פני','פָּנִים'],['פניו','פָּנִים'],['פניך','פָּנִים'],['פניה','פָּנִים'],['פניהם','פָּנִים']],{exact:true}],
  ['place',['place'],[['מקום','מָקוֹם'],['מקמו','מָקוֹם']],{exact:true,excludeAfter:/^of\b/i}],
  ['way',['way','road'],[['דרך','דֶּרֶךְ'],['דרכים','דֶּרֶךְ'],['דרכי','דֶּרֶךְ']],{excludeBefore:/\bother\s+$/i,excludeAfter:/^(back|to)\b/i}],
  ['gate',['gate','gates'],[['שער','שַׁעַר'],['שערים','שַׁעַר']]],
  ['altar',['altar','altars'],[['מזבח','מִזְבֵּחַ'],['מזבחות','מִזְבֵּחַ']]],
  ['sword',['sword'],[['חרב','חֶרֶב']]],
  ['ark',['ark'],[['תבה','תֵּבָה'],['תבת','תֵּבָה'],['ארון','אָרוֹן'],['ארן','אָרוֹן']]],
  ['pit',['pit'],[['בור','בּוֹר']]],
  ['dream',['dream','dreams'],[['חלום','חֲלוֹם'],['חלומות','חֲלוֹם']]],
  ['wilderness',['wilderness'],[['מדבר','מִדְבָּר']]],
  ['valley',['valley'],[['עמק','עֵמֶק']]],
  ['deep',['deep'],[['תהום','תְּהוֹם']],{excludeAfter:/^sleep\b/i}],
  ['priest',['priest','priests'],[['כהן','כֹּהֵן'],['כהנים','כֹּהֵן'],['כהני','כֹּהֵן']],{exact:true}],
  ['fire',['fire'],[['אש','אֵשׁ']],{exact:true}],
  ['cloud',['cloud','clouds'],[['ענן','עָנָן']],{exact:true}],
  ['glory',['glory'],[['כבוד','כָּבוֹד']]],
  ['covenant',['covenant'],[['ברית','בְּרִית']]],
  ['sabbath',['sabbath'],[['שבת','שַׁבָּת'],['שבתו','שַׁבָּת']],{exact:true}],
  ['passover',['passover'],[['פסח','פֶּסַח']]],
  ['bronze',['bronze','copper'],[['נחשת','נְחֹשֶׁת'],['נחושת','נְחֹשֶׁת']]],
  ['bull',['bull','bulls'],[['פר','פַּר'],['פרים','פַּר']],{exact:true}],
  ['ram',['ram','rams'],[['איל','אַיִל'],['אילים','אַיִל']],{exact:true}],
  ['lamp',['lamp','lamps','lampstand'],[['מנרה','מְנֹרָה'],['מנרות','מְנֹרָה'],['מנורת','מְנֹרָה']]],
  ['incense',['incense'],[['קטרת','קְטֹרֶת'],['קטורת','קְטֹרֶת']]],
  ['curtain',['curtain','curtains'],[['יריעה','יְרִיעָה'],['יריעות','יְרִיעָה'],['יריעת','יְרִיעָה']]],
  ['veil',['veil'],[['פרכת','פָּרֹכֶת']]],
  ['offering',['offering','offerings'],[['קרבן','קָרְבָּן'],['קרבנות','קָרְבָּן'],['מנחה','מִנְחָה']]],
  ['firstborn',['firstborn'],[['בכור','בְּכוֹר'],['בכורים','בְּכוֹר']],{exact:true}],
  ['staff',['staff','rod'],[['מטה','מַטֶּה']],{exact:true}],
].map(([label,forms,cores,opts]) => ({label,forms,cores,...(opts || {})}));
function nounVariants(term) {
  const out = new Map();
  for (const [core, base] of term.cores) {
    const c = normHe(core);
    const cs = c.endsWith('ה') ? [c, c.slice(0,-1)+'ת'] : [c];
    for (const p of PREFIXES) {
      if (term.noMemPrefix && p.includes('מ')) continue;
      for (const cc of cs) {
        if (term.exact) { if (!out.has(p+cc)) out.set(p+cc, base); }
        else for (const suf of SUFFIXES) if (!out.has(p+cc+suf)) out.set(p+cc+suf, base);
      }
    }
  }
  return out;
}
for (const t of NOUN_TERMS) {
  t.variants = nounVariants(t);
  t.re = new RegExp('\\b(' + t.forms.join('|') + ')\\b', 'gi');
}
/* Pair English noun occurrences (plain segments only, never inside
   a name chip) with Hebrew tokens of the same noun, in order. */
function verseNouns(verse) {
  const toks = verse.he.replace(/&[a-z]+;/g,' ').split(/[\s־׀]+/).filter(Boolean)
    .map((t) => t.replace(/׃$/,''))
    .filter((t) => normHe(t).trim());
  const norms = toks.map((t) => normHe(t).trim());
  const matches = [];
  for (const term of NOUN_TERMS) {
    const heToks = [];
    norms.forEach((n, i) => {
      if (!term.variants.has(n)) return;
      const form = pointedForm(toks[i]);
      if (term.noDageshMem && /מּ/.test(form)) return;
      if (term.dageshMemPlural && (n === 'ימימ' || n === 'ימי') && !/מּ/.test(form)) return;
      heToks.push({form, base: term.variants.get(n)});
    });
    if (!heToks.length) continue;
    const occ = [];
    verse.segments.forEach((seg, segIdx) => {
      if (seg.length > 1 && seg[1]) return;
      term.re.lastIndex = 0;
      let m;
      while ((m = term.re.exec(seg[0])) !== null) {
        const before = seg[0].slice(0, m.index);
        const after = seg[0].slice(m.index + m[0].length);
        if (term.excludeBefore && term.excludeBefore.test(before)) continue;
        if (term.excludeAfter && term.excludeAfter.test(after)) continue;
        occ.push({segIdx, start: m.index, end: m.index + m[0].length, text: m[0]});
      }
    });
    occ.slice(0, heToks.length).forEach((o, i) => {
      matches.push({...o, label: term.label, form: heToks[i].form, base: heToks[i].base});
    });
  }
  return matches.sort((a,b) => a.segIdx - b.segIdx || a.start - b.start);
}
function plainWithNouns(text, segIdx, matches) {
  const here = matches.filter((m) => m.segIdx === segIdx);
  if (!here.length) return esc(text);
  let html = '', pos = 0;
  for (const m of here) {
    if (m.start < pos) continue;
    html += esc(text.slice(pos, m.start));
    html += `<button type="button" class="noun" data-en="${esc(m.text)}" data-label="${esc(m.label)}" data-base="${esc(m.base)}" data-form="${esc(m.form)}" aria-label="${esc(m.text)} — open the Tree of Life"><span class="he" dir="rtl">${esc(m.form)}</span> ${esc(m.text)}</button>`;
    pos = m.end;
  }
  return html + esc(text.slice(pos));
}
function openNoun(english, base, form) {
  const gates = gatesOf(base);
  $('#sheet-title').innerHTML = `${esc(english)} <span class="he" dir="rtl">${esc(base)}</span>`;
  $('#sheet-gates').textContent = gates.map((g) => LETTERS[g].brit).join(' → ');
  $('#tree').innerHTML = treeSVG(gates, '');
  $('#gate-props').innerHTML =
    `<li><strong>${esc(english)}</strong> <span class="he" dir="rtl">${esc(base)}</span> <span class="prop">— in the verse: <span class="he" dir="rtl">${esc(form)}</span></span></li>` +
    gates.map((g, i) => {
      const r = LETTERS[g];
      return `<li><span class="num">${i + 1}</span><strong>${r.brit}</strong> ` +
        `<span class="he" dir="rtl">${r.pointed}</span> <span class="prop">— ${r.prop}</span></li>`;
    }).join('');
  showSheet();
}
/* English translation in context for sefirah/letter spellings:
   the JPS wording that renders the exact Hebrew form in that
   verse, paired in order. Where no JPS wording corresponds,
   the dictionary gloss stands, labelled as a gloss — alignment
   is never invented. */
const TERM_GLOSS = {
  Keter:['crown'], Chakhmah:['wisdom'], Binah:['understanding','discernment'],
  Chesed:['lovingkindness','steadfast love','kindness','loyally','loyalty','graciously','favor'],
  Gevurah:['might','power'], Tiferet:['glory','beauty'], Netzach:['victory','endurance'],
  Hod:['majesty','splendor'], Yesod:['foundation'], Malkhut:['kingship','kingdom','royalty'],
  'Da’at':['knowledge'],
  Alef:['thousand','thousands','clan'],
  Beth:['household','homeborn','house','home','palace','inside','steward','posterity','Bethel'],
  Gimel:['camel'], Daleth:['door'], He:['behold','here'], Vav:['hook'],
  Zayn:['weapon'],
  Cheth:['living creature','living thing','wild beasts','wild beast','animals','animal','beasts','beast'],
  Teth:[], Yod:['hand'], Kaph:['palm','sole','hands','hand','foot'],
  Lamed:[], Mem:[], Nun:[], Samekh:['sustained','support'],
  Ayin:['eyes','eye','spring','favor','esteem','please','presence','sight','looked','looking'],
  Pe:['mouth','here'], Tzaddi:[], Qoph:[], Resh:['head'], Shin:['tooth'], Tav:['mark'],
};
function contextGloss(verse, shown) {
  const en = verse.segments.map((s) => s[0]).join(' ');
  const used = {};
  return shown.map((h) => {
    const cands = TERM_GLOSS[h.term.brit] || [];
    if (!cands.length) return {text:'', context:false};
    const re = new RegExp('\\b(' + cands.join('|') + ')\\b', 'gi');
    const occ = [...en.matchAll(re)].map((m) => m[0]);
    const i = used[h.term.brit] = (used[h.term.brit] || 0) + 1;
    return i <= occ.length
      ? {text: occ[i - 1], context: true}
      : {text: cands[0], context: false};
  });
}
function studyLine(verse) {
  const {parts, hits} = verseHits(verse.he);
  const shown = hits;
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
  const glosses = contextGloss(verse, shown);
  const chips = shown.map((h, hi) => {
    const t = h.term;
    const g = glosses[hi];
    const label = h.kind === 'sefirah'
      ? (t.daat ? 'Da’at — hidden, dashed' : 'Sefirah')
      : `Letter ${LETTERS[t.key].glyph} · ${LETTERS[t.key].prop}`;
    const trans = g.text
      ? `<span class="mark-trans">${g.context ? `“${esc(g.text)}”` : `gloss: ${esc(g.text)}`}</span>` : '';
    return `<button type="button" class="mark-chip mark-${h.kind}${t.daat ? ' mark-daat' : ''}" data-kind="${h.kind}" data-key="${t.key}" data-form="${esc(h.form)}" data-trans="${esc(g.text)}" data-context="${g.context ? '1' : ''}" aria-label="${esc(t.brit)} — open the Tree of Life"><strong>${esc(t.brit)}</strong> <span class="he" dir="rtl">${esc(t.pointed)}</span><span class="mark-form">in <span class="he" dir="rtl">${esc(h.form)}</span></span>${trans}<span class="mark-label">${esc(label)}</span></button>`;
  }).join('');
  return `<span class="study"><span class="study-he" lang="he" dir="rtl">${heHtml}</span><span class="study-chips">${chips}</span></span>`;
}
function openSefirah(key, form, trans, context) {
  const t = SEFIRAH_TERMS.find((x)=>x.key===key);
  const sf = SEFIROT.find((x)=>x.name===key);
  $('#sheet-title').innerHTML = `${esc(t.brit)} <span class="he" dir="rtl">${esc(t.pointed)}</span>`;
  $('#sheet-gates').textContent = t.daat
    ? 'Da’at — hidden, dashed; not counted among the ten'
    : `Sefirah · ${sf.body}${sf.divine ? ' · ' + sf.divine.name : ''}`;
  $('#tree').innerHTML = treeSVG([], '', key);
  $('#gate-props').innerHTML = `<li><strong>${esc(t.brit)}</strong> <span class="he" dir="rtl">${esc(t.pointed)}</span> <span class="prop">— in the verse: <span class="he" dir="rtl">${esc(form || t.pointed)}</span>${trans ? (context ? `, “${esc(trans)}”` : `, gloss: ${esc(trans)}`) : ''}</span></li>`;
  showSheet();
}
function openLetter(key, form, trans, context) {
  const t = LETTER_TERMS.find((x)=>x.key===key);
  const r = LETTERS[key];
  $('#sheet-title').innerHTML = `${esc(t.brit)} <span class="he" dir="rtl">${esc(t.pointed)}</span>`;
  $('#sheet-gates').textContent = `${r.glyph} · ${r.prop}`;
  $('#tree').innerHTML = treeSVG([key], '');
  $('#gate-props').innerHTML = `<li><span class="num">1</span><strong>${r.brit}</strong> <span class="he" dir="rtl">${r.pointed}</span> <span class="prop">— ${r.prop}; in the verse: <span class="he" dir="rtl">${esc(form || t.pointed)}</span>${trans ? (context ? `, “${esc(trans)}”` : `, gloss: ${esc(trans)}`) : ''}</span></li>`;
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

/* ---- Prayer layer, Genesis 1 only (General, 23 Dec 2026) ----
   The alphabet assignment of the Prayer on Kabbalistic
   Meditations, same order 1 Keter -> 32 Tau, set alongside the
   full Sefaria JPS verse. Plain marker only: red direction
   square with the Prayer number, pointed Hebrew, British name.
   No act text, no organ, no class, no map. This is the Prayer
   assignment, distinct from the spelling-occurrence study line
   below it (e.g. 1:25 Prayer Resh; Cheth spelling in חַיַּת).
   Verses 1:13, 1:15, 1:19, 1:23, 1:30 carry no step. */
const PRAYER_GENESIS1 = {
  1:[{n:1,kind:'sefirah',key:'Keter',brit:'Keter',pointed:'כֶּתֶר'}],
  2:[{n:2,kind:'letter',key:'He',brit:'He',pointed:'הֵא'}],
  3:[{n:3,kind:'sefirah',key:'Chakhmah',brit:'Chokhmah',pointed:'חָכְמָה'}],
  4:[{n:4,kind:'letter',key:'Bet',brit:'Beth',pointed:'בֵּית'},
     {n:5,kind:'letter',key:'Vav',brit:'Vau',pointed:'וָו'}],
  5:[{n:6,kind:'letter',key:'Zayin',brit:'Zayin',pointed:'זַיִן'}],
  6:[{n:7,kind:'sefirah',key:'Binah',brit:'Binah',pointed:'בִּינָה'}],
  7:[{n:8,kind:'letter',key:'Alef',brit:'Alef',pointed:'אָלֶף'}],
  8:[{n:9,kind:'letter',key:'Chet',brit:'Cheth',pointed:'חֵית'}],
  9:[{n:10,kind:'sefirah',key:'Chesed',brit:'Chesed',pointed:'חֶסֶד'}],
  10:[{n:11,kind:'letter',key:'Tet',brit:'Teth',pointed:'טֵית'},
      {n:12,kind:'letter',key:'Gimel',brit:'Gimel',pointed:'גִּימֶל'}],
  11:[{n:13,kind:'sefirah',key:'Gevurah',brit:'Gevurah',pointed:'גְּבוּרָה'}],
  12:[{n:14,kind:'letter',key:'Dalet',brit:'Daleth',pointed:'דָּלֶת'}],
  14:[{n:15,kind:'sefirah',key:'Tiferet',brit:'Tiferet',pointed:'תִּפְאֶרֶת'}],
  16:[{n:16,kind:'letter',key:'Mem',brit:'Mem',pointed:'מֵם'}],
  17:[{n:17,kind:'letter',key:'Yud',brit:'Yod',pointed:'יוּד'}],
  18:[{n:18,kind:'letter',key:'Kaf',brit:'Kaph',pointed:'כַּף'}],
  20:[{n:19,kind:'sefirah',key:'Netzach',brit:'Netzach',pointed:'נֶצַח'}],
  21:[{n:20,kind:'letter',key:'Lamed',brit:'Lamed',pointed:'לָמֶד'},
      {n:21,kind:'letter',key:'Peh',brit:'Pe',pointed:'פֵּא'}],
  22:[{n:22,kind:'letter',key:'Nun',brit:'Nun',pointed:'נוּן'}],
  24:[{n:23,kind:'sefirah',key:'Hod',brit:'Hod',pointed:'הוֹד'}],
  25:[{n:24,kind:'letter',key:'Shin',brit:'Shin',pointed:'שִׁין'},
      {n:25,kind:'letter',key:'Resh',brit:'Resh',pointed:'רֵישׁ'}],
  26:[{n:26,kind:'sefirah',key:'Yesod',brit:'Yesod',pointed:'יְסוֹד'}],
  27:[{n:27,kind:'letter',key:'Samekh',brit:'Samekh',pointed:'סָמֶךְ'},
      {n:28,kind:'letter',key:'Ayin',brit:'Ayin',pointed:'עַיִן'}],
  28:[{n:29,kind:'letter',key:'Tzadi',brit:'Tzaddi',pointed:'צָדִי'},
      {n:30,kind:'sefirah',key:'Malkhut',brit:'Malkhut',pointed:'מַלְכוּת'}],
  29:[{n:31,kind:'letter',key:'Kuf',brit:'Qoph',pointed:'קוּף'}],
  31:[{n:32,kind:'letter',key:'Tav',brit:'Tau',pointed:'תָּו'}],
};
function prayerMarks(verseNum) {
  const steps = PRAYER_GENESIS1[verseNum];
  if (!steps) return '';
  const marks = steps.map((s) =>
    `<button type="button" class="prayer-mark" data-kind="${s.kind}" data-key="${s.key}" data-n="${s.n}" aria-label="Prayer ${s.n} — ${esc(s.brit)} — open the Tree of Life"><span class="prayer-square" aria-hidden="true">${s.n}</span><span class="he" dir="rtl">${esc(s.pointed)}</span><span class="prayer-name">${esc(s.brit)}</span></button>`
  ).join('');
  return `<span class="prayer-marks">${marks}</span>`;
}

const BOOKS = {
  genesis: {title:'Genesis', data:() => window.GENESIS},
  exodus: {title:'Exodus', data:() => window.EXODUS},
};
let currentBook = 'genesis';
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
  const book = BOOKS[currentBook];
  const chapters = book.data();
  current = Math.min(chapters.length, Math.max(1, chapter));
  const data = chapters[current - 1];
  const he = hebrewNumeral(current);
  $('#chapter-title-text').textContent = `${book.title} ${current}`;
  $('#chapter-title-he').textContent = he;
  $('#chapter-foot-text').textContent = `Chapter ${current}`;
  $('#chapter-foot-he').textContent = he;
  for (const id of ['#prev', '#prev-foot']) $(id).disabled = current === 1;
  for (const id of ['#next', '#next-foot']) $(id).disabled = current === chapters.length;
  document.querySelectorAll('.tile').forEach((t) => {
    const on = Number(t.dataset.chapter) === current;
    t.classList.toggle('is-current', on);
    if (on) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
  });
  let html = '';
  data.verses.forEach((verse, i) => {
    const nouns = verseNouns(verse);
    html += `<p class="verse"><span class="vnum">${i + 1}<span class="vnum-he" lang="he" dir="rtl" aria-hidden="true">${hebrewNumeral(i + 1)}</span></span>`;
    verse.segments.forEach((seg, segIdx) => {
      if (seg.length === 1 || !seg[1]) html += plainWithNouns(seg[0], segIdx, nouns);
      else html += `<button type="button" class="name" data-en="${esc(seg[1])}" data-he="${esc(seg[2])}" aria-label="${esc(seg[1])} — open the Tree of Life"><span class="he" dir="rtl">${esc(seg[2])}</span> ${esc(seg[0])}</button>`;
    });
    if (currentBook === 'genesis' && current === 1) html += prayerMarks(i + 1);
    html += studyLine(verse) + '</p>';
  });
  const reader = $('#reader');
  reader.innerHTML = html;
  reader.classList.remove('chapter-in');
  void reader.offsetWidth;
  reader.classList.add('chapter-in');
  if (scroll) window.scrollTo(0, 0);
  history.replaceState(null, '', '#' + currentBook + '-' + current);
}
$('#reader').addEventListener('click', (e) => {
  const prayer = e.target.closest('.prayer-mark');
  if (prayer) {
    if (prayer.dataset.kind === 'sefirah') openSefirah(prayer.dataset.key, '', '', '');
    else openLetter(prayer.dataset.key, '', '', '');
    return;
  }
  const chip = e.target.closest('.mark-chip');
  if (chip) {
    if (chip.dataset.kind === 'sefirah') openSefirah(chip.dataset.key, chip.dataset.form, chip.dataset.trans, chip.dataset.context);
    else openLetter(chip.dataset.key, chip.dataset.form, chip.dataset.trans, chip.dataset.context);
    return;
  }
  const noun = e.target.closest('.noun');
  if (noun) { openNoun(noun.dataset.en, noun.dataset.base, noun.dataset.form); return; }
  const btn = e.target.closest('.name');
  if (btn) openName(btn.dataset.en, btn.dataset.he);
});

/* Chapter tiles: ten to a row on desktop, as in the Cambridge
   discipline; the heading itself opens and closes the grid. */
const grid = $('#chapter-grid');
function buildTiles() {
  const book = BOOKS[currentBook];
  grid.setAttribute('aria-label', `${book.title} chapters`);
  grid.innerHTML = '';
  for (let i = 1; i <= book.data().length; i++) {
    grid.insertAdjacentHTML('beforeend',
      `<button type="button" class="tile" data-chapter="${i}" aria-label="${book.title} chapter ${i}"><span class="tile-num">${i}</span><span class="tile-he" lang="he" dir="rtl" aria-hidden="true">${hebrewNumeral(i)}</span></button>`);
  }
}
function openBook(key, chapter = 1, scroll = true) {
  currentBook = key;
  const book = BOOKS[key];
  document.querySelector('.nav-book').textContent = book.title;
  document.querySelector('.chapter-foot-book').textContent = book.title;
  document.querySelectorAll('[data-book]').forEach((row) => {
    row.classList.toggle('is-current', row.dataset.book === key);
  });
  buildTiles();
  render(chapter, scroll);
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

/* Bible index: Genesis and Exodus stand open. */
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
  const row = e.target.closest('[data-book]');
  if (!row) return;
  bookIndex.hidden = true;
  bibleToggle.setAttribute('aria-expanded', 'false');
  bibleToggle.querySelector('.caret').textContent = '▾';
  openBook(row.dataset.book, 1);
});

setGrid(gridOpen);
const startMatch = location.hash.match(/#(genesis|exodus)-(\d+)/);
openBook(startMatch ? startMatch[1] : 'genesis',
         startMatch ? Number(startMatch[2]) : 1, false);

/* Day/night, the sister app's own switch: saved choice, Charcoal Ink night. */
$('#theme-toggle').addEventListener('click', () => {
  const root = document.documentElement;
  const night = root.getAttribute('data-theme') !== 'night';
  localStorage.setItem('theme', night ? 'night' : 'day');
  if (night) root.setAttribute('data-theme', 'night');
  else root.removeAttribute('data-theme');
});
