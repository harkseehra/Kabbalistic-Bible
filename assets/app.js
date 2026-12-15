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

/* Tree paths (letter: sefirah — sefirah), as drawn on Kabbalistic Meditations. */
const PATHS = {
  He:['Keter','Chakhmah'], Vav:['Keter','Binah'], Dalet:['Keter','Tiferet'],
  Shin:['Binah','Chakhmah'], Gimel:['Binah','Gevurah'], Kuf:['Binah','Chesed'],
  Ayin:['Binah','Tiferet'], Bet:['Chakhmah','Chesed'], Zayin:['Chakhmah','Gevurah'],
  Tet:['Chakhmah','Tiferet'], Alef:['Gevurah','Chesed'], Tzadi:['Gevurah','Tiferet'],
  Peh:['Gevurah','Hod'], Chet:['Chesed','Tiferet'], Kaf:['Chesed','Netzach'],
  Yud:['Tiferet','Netzach'], Samekh:['Tiferet','Hod'], Resh:['Tiferet','Yesod'],
  Mem:['Netzach','Hod'], Nun:['Netzach','Yesod'], Lamed:['Hod','Yesod'],
  Tav:['Yesod','Malkhut'],
};
const SEFIROT = {
  Keter:[180,42,'כֶּתֶר'], Binah:[62,116,'בִּינָה'], Chakhmah:[298,116,'חָכְמָה'],
  Daat:[180,190,'דַּעַת'], Gevurah:[62,268,'גְּבוּרָה'], Chesed:[298,268,'חֶסֶד'],
  Tiferet:[180,318,'תִּפְאֶרֶת'], Hod:[62,408,'הוֹד'], Netzach:[298,408,'נֶצַח'],
  Yesod:[180,478,'יְסוֹד'], Malkhut:[180,566,'מַלְכוּת'],
};
/* Zohar tints inside the circles, as on Kabbalistic Meditations;
   the rest of the drawing takes the theme through CSS tokens. */
const SEF_CLASS = {Chesed:'sef-chesed', Gevurah:'sef-gevurah', Tiferet:'sef-tiferet', Malkhut:'sef-malkhut'};

/* Worked routes (author's, one prophet at a time) — traffic only. */
const ROUTES = {
  Adam:[{letters:['Vav','Gimel','Peh']},{letters:['He','Bet','Kaf']}],
  Eve:[{letters:['Tzadi','Gimel'],reverse:true}],
  Sarah:[{letters:['Dalet','Nun','Kaf','Bet'],reverseLetters:['Nun','Kaf','Bet']}],
  Noah:[{letters:['Kaf'],reverse:true},{letters:['Yud'],reverse:true}],
  Joseph:[{letters:['Dalet','Tzadi','Gimel'],reverseLetters:['Tzadi','Gimel']},
          {letters:['Ayin'],reverse:true}],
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
  const routes = ROUTES[english] || [];
  const routeSegs = [];
  for (const r of routes) for (const l of r.letters) {
    const rev = r.reverse || (r.reverseLetters || []).includes(l);
    routeSegs.push({letter:l, rev});
  }
  let s = '<svg viewBox="0 0 360 612" role="img" aria-label="Tree of Life">';
  s += '<defs><marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="route-arrowhead"/></marker></defs>';
  for (const [letter, [a, b]] of Object.entries(PATHS)) {
    const [x1, y1] = SEFIROT[a], [x2, y2] = SEFIROT[b];
    const on = gateSet.has(letter);
    s += `<line class="${on ? 'path-on' : 'path'}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke-width="${on ? 5 : 2}" opacity="${on ? 1 : .55}"/>`;
  }
  for (const {letter, rev} of routeSegs) {
    let [a, b] = PATHS[letter]; if (rev) [a, b] = [b, a];
    const [x1, y1] = SEFIROT[a], [x2, y2] = SEFIROT[b];
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), trim = 40;
    const ux = dx / len, uy = dy / len;
    s += `<line x1="${x1 + ux * trim}" y1="${y1 + uy * trim}" x2="${x2 - ux * trim}" y2="${y2 - uy * trim}" class="route" stroke-width="3.5" stroke-dasharray="7 5" marker-end="url(#arr)"/>`;
  }
  const lit = new Set();
  gates.forEach((g) => PATHS[g].forEach((x) => lit.add(x)));
  for (const [name, [x, y, he]] of Object.entries(SEFIROT)) {
    const on = lit.has(name), daat = name === 'Daat';
    const ink = name === 'Malkhut' ? ' sef-malkhut-ink' : '';
    s += `<circle class="sef ${SEF_CLASS[name] || ''}${on ? ' sef-on' : ''}" cx="${x}" cy="${y}" r="${daat ? 27 : 34}" stroke-width="${on ? 3 : 1.5}" ${daat ? 'stroke-dasharray="5 4"' : ''} opacity="${on || daat ? 1 : .75}"/>`;
    s += `<text class="sef-name${ink}" x="${x}" y="${y - 2}" text-anchor="middle" font-size="13">${name}</text>`;
    s += `<text class="sef-he${ink}" x="${x}" y="${y + 15}" text-anchor="middle" font-size="13">${he}</text>`;
  }
  const seen = {};
  gates.forEach((g, i) => { (seen[g] = seen[g] || []).push(i + 1); });
  for (const [g, nums] of Object.entries(seen)) {
    const [a, b] = PATHS[g];
    const mx = (SEFIROT[a][0] + SEFIROT[b][0]) / 2, my = (SEFIROT[a][1] + SEFIROT[b][1]) / 2;
    const label = nums.join('·'), w = 15 + label.length * 8;
    s += `<g><rect class="badge" x="${mx - w / 2}" y="${my - 13}" width="${w}" height="26" rx="13" stroke-width="2"/>` +
         `<text class="badge-num" x="${mx}" y="${my + 5}" text-anchor="middle" font-size="14">${label}</text></g>`;
    s += `<text class="gate-glyph" x="${mx}" y="${my - 20}" text-anchor="middle" font-size="19">${LETTERS[g].glyph}</text>`;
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
function render(chapter) {
  current = Math.min(50, Math.max(1, chapter));
  const data = window.GENESIS[current - 1];
  $('#chapter').value = String(current);
  $('#prev').disabled = current === 1;
  $('#next').disabled = current === 50;
  let html = `<h2>Genesis ${current} <span class="chap-he" lang="he" dir="rtl">${hebrewNumeral(current)}</span></h2>`;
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
  window.scrollTo(0, 0);
  history.replaceState(null, '', '#genesis-' + current);
}
$('#reader').addEventListener('click', (e) => {
  const btn = e.target.closest('.name');
  if (btn) openName(btn.dataset.en, btn.dataset.he);
});
const sel = $('#chapter');
for (let i = 1; i <= 50; i++) sel.insertAdjacentHTML('beforeend', `<option value="${i}">${i} · ${hebrewNumeral(i)}</option>`);
sel.addEventListener('change', () => render(Number(sel.value)));
$('#prev').addEventListener('click', () => render(current - 1));
$('#next').addEventListener('click', () => render(current + 1));
const start = Number((location.hash.match(/genesis-(\d+)/) || [])[1]) || 1;
render(start);

/* Day/night, the sister app's own switch: saved choice, Royal Ink night. */
$('#theme-toggle').addEventListener('click', () => {
  const root = document.documentElement;
  const night = root.getAttribute('data-theme') !== 'night';
  localStorage.setItem('theme', night ? 'night' : 'day');
  if (night) root.setAttribute('data-theme', 'night');
  else root.removeAttribute('data-theme');
});
