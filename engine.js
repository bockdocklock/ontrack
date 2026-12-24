// The rules. No page code in here, so every rule can be tested on its own (see test.js).
// A class the student entered looks like: { course: 'Biology', when: '9', s1: 'A', s2: 'B' }
// A blank grade means "in progress or planned".
// A class from outside Dublin High also has from: 'hs' (online or another high school) or 'college', and cr: the credits
// Dublin High approved, 0 if none. It can also have as: the name on the student's own transcript, only for showing.
// from: 'old' is the school a student moved from: those classes count like Dublin High's own, with no limit.
// Dublin High's own classes never need any of this. A sport season has no grade, only 'P' once it is finished.

const WHENS = [
  ['ms', 'Middle school'], ['s8', 'Summer before 9th'], ['9', '9th grade'], ['s9', 'Summer after 9th'],
  ['10', '10th grade'], ['s10', 'Summer after 10th'], ['11', '11th grade'],
  ['s11', 'Summer after 11th'], ['12', '12th grade'],
];
const ORDER = Object.assign(Object.create(null), Object.fromEntries(WHENS.map(([k], i) => [k, i]))); // no built-in names like "constructor" in here
const POINTS = Object.assign(Object.create(null), { A: 4, B: 3, C: 2, D: 1, F: 0 });
const cOrBetter = g => g === 'A' || g === 'B' || g === 'C';

// Dublin High diploma: credits per subject, 230 in total. One passed semester = 5 credits.
const GRAD = [
  ['eng', 'English', 40], ['math', 'Math', 20], ['life', 'Life science', 10], ['phys', 'Physical science', 10],
  ['world', 'World history', 10], ['us', 'U.S. history', 10], ['civ', 'Civics', 5], ['econ', 'Economics', 5],
  ['art', 'Visual, performing or applied art', 10], ['lang', 'World language', 20], ['pe', 'PE', 20],
  ['health', 'Health', 5], ['elec', 'Electives', 65],
];
// UC and CSU: years per area, 15 in total. One semester = half a year.
const AG = [
  ['A', 'History', 2], ['B', 'English', 4], ['C', 'Math', 3], ['D', 'Science', 2],
  ['E', 'Language other than English', 2], ['F', 'Visual and performing arts', 1], ['G', 'College-prep elective', 1],
];

// Turn classes into single semesters, oldest first.
function semesters(entries, COURSES) {
  const out = [];
  entries.forEach((e, row) => {
    const c = COURSES[e.course];
    if (!c || !(e.when in ORDER)) return;
    const ask = c.grad === 'ask', away = ask || e.from === 'hs' || e.from === 'college', cr = ask ? 0 : away ? +e.cr || 0 : 5; // an unclear class counts for nothing until a counselor says what it is
    const name = e.as || c.name, id = e.as && /^(Other|Another)/.test(c.name) ? c.name + '|' + e.as : c.name;
    const lang = c.grad === 'lang' ? c.subj.replace(/\d/, '') + (/^Another/.test(c.name) ? tongue(e.as || '') : '') : ''; // Korean 1 and Japanese 1 are not two levels of one language
    const add = (half, grade, more) => out.push({ c, name, id, lang, row, when: e.when, half, grade: grade || '', away, onTranscript: !away || cr > 0,
      weighted: c.weighted && !away, honors: c.ucHonors && (!away || /^AP /.test(c.name)), cr: away ? (half * 5 <= cr ? 5 : 0) : c.twoPeriods ? 10 : 5, ...more });
    if (e.from === 'college') return add(2, e.s1, { college: true, cr, honors: !!c.area && !BASIC.test(c.name) }); // one term, one grade, but a full year for A-G
    add(1, e.s1); if (!c.semester) add(2, e.s2);
  });
  return out.sort((a, b) => ORDER[a.when] - ORDER[b.when]);
}
const BASIC = /^((Advanced )?Algebra|Geometry|Integrated Math|Trigonometry)/; // UC gives a college class the extra point only if it transfers to UC, and these don't
// "Honors Korean 2", "Beginning Korean" and "KOR 1" are all one language: the first word that isn't a level or a tag, cut to three letters.
const TAGS = /^(honou?rs?|hon|h|ap|ib|adv|advanced|beginn\w*|beg|interm\w*|int|intro\w*|to|conversational|college|elementary|elem|high|school|level|lvl|first|second|third|fourth|year|yr|heritage|native|speakers?|for|the|of|and|world|foreign|modern|language|lang|i|ii|iii|iv)$/;
const tongue = name => (name.toLowerCase().match(/[\p{L}\p{M}]+/gu) || []).find(w => !TAGS.test(w))?.slice(0, 3).replace('jpn', 'jap') || '';
const halves = s => s.college ? [1, 2] : [s.half]; // a college class covers both halves of a year

// ---------- GPA ----------
function schoolGpa(sems) {
  // Every letter grade from 9th grade on. A, B and C in weighted classes get one extra point; D and F never do.
  let n = 0, plain = 0, weighted = 0;
  for (const s of sems) {
    if (s.when === 'ms' || !s.onTranscript || !(s.grade in POINTS)) continue;
    n++; plain += POINTS[s.grade];
    weighted += POINTS[s.grade] + (s.weighted && cOrBetter(s.grade) ? 1 : 0);
  }
  return { n, plain: n ? plain / n : null, weighted: n ? weighted / n : null };
}
function ucGpa(sems) {
  // A-G classes only, from the summer after 9th through the summer after 11th.
  const seen = {}; // same class and same half taken twice
  const used = [];
  for (const s of sems) {
    if (!s.c.area || !(s.grade in POINTS)) continue;
    if (ORDER[s.when] < ORDER.s9 || ORDER[s.when] > ORDER.s11) {
      // A 9th grade C or better still blocks a later repeat from counting.
      if (ORDER[s.when] < ORDER.s9 && s.when !== 'ms' && !s.c.repeatable && cOrBetter(s.grade)) for (const h of halves(s)) seen[s.id + h] = { done: true };
      continue;
    }
    const keys = halves(s).map(h => s.id + h), before = keys.map(k => seen[k]).filter(Boolean);
    if (!s.c.repeatable) {
      if (before.length === keys.length && before.every(b => b.done)) continue; // already had a C or better: the repeat does not count
      if (cOrBetter(s.grade)) for (const t of before.flatMap(b => b.done ? [] : b.sems)) if (used.includes(t)) used.splice(used.indexOf(t), 1); // the new grade replaces every D and F before it
    }
    used.push(s);
    for (const k of keys) seen[k] = { done: cOrBetter(s.grade), sems: [...(seen[k]?.sems || []), s] };
  }
  let points = 0, h10 = 0, h11 = 0;
  for (const s of used) {
    points += POINTS[s.grade];
    if (s.honors && cOrBetter(s.grade)) (ORDER[s.when] <= ORDER['10'] ? h10++ : h11++);
  }
  const honors = Math.min(8, Math.min(4, h10) + h11); // at most 8 semesters, at most 4 of them from 10th grade
  const n = used.length, cut = x => Math.floor(x * 100 + 1e-9) / 100; // UC cuts off, it does not round
  return { n, honors, low: used.some(s => !cOrBetter(s.grade)), plain: n ? cut(points / n) : null, capped: n ? cut((points + honors) / n) : null };
}

// ---------- Graduation ----------
// counts(s): does this semester count? Used twice: finished only, then finished plus planned.
function graduation(sems, counts) {
  const got = Object.fromEntries(GRAD.map(([k]) => [k, 0]));
  const langs = {}, had = new Set();
  let msLang = 0, algebra = false, healthDone = false, sports = 0, away = 0, over = false;
  const awayIn = {};
  for (const s of sems) {
    if (!counts(s) || !s.cr) continue;
    const c = s.c;
    if (c.sport) { if (['10', '11'].includes(s.when) && sports < 10) sports += 5; continue; } // takes 5 PE credits off a season in 10th or 11th, 10 at most, and earns none
    if (s.when === 's8' && !'CDE'.includes(c.area || '-')) continue; // before 9th grade only math, science and language count
    if (['alg1', 'alg1b', 'int1', 'int2', 'int3', 'alg2', 'adv'].includes(c.subj)) algebra = true;
    if (s.when === 'ms') { // no credit for middle school, but it can cover a language level
      if (c.grad === 'lang') { const l = s.lang; (langs[l] ??= { hs: 0, ms: new Set() }).ms.add(s.id + s.half); }
      continue;
    }
    const keys = halves(s).map(h => s.id + h);
    if (keys.every(k => had.has(k)) && !c.repeatable) continue; // credit for the same class only once
    if (s.away) { // at most 40 credits from outside, and 20 in one subject
      if (away + s.cr > 40 || (awayIn[c.grad] || 0) + s.cr > 20) { over = true; continue; }
      away += s.cr; awayIn[c.grad] = (awayIn[c.grad] || 0) + s.cr;
    }
    for (const k of keys) had.add(k);
    if (c.grad === 'lang') { (langs[s.lang] ??= { hs: 0, ms: new Set() }).hs += s.cr; continue; }
    if (c.grad === 'health') { if (healthDone) got.elec += s.cr; else { got.health += s.cr; healthDone = true; } continue; }
    got[c.grad] += s.cr;
  }
  for (const l of Object.values(langs)) l.ms = 5 * [...l.ms].filter(k => !had.has(k)).length; // a level taken again in high school is still one level
  // Two levels of the SAME language: use the best one, everything else is elective credit.
  const best = Object.values(langs).sort((a, b) => (b.hs + b.ms) - (a.hs + a.ms))[0];
  let langNeed = 20;
  if (best) { msLang = Math.min(20, best.ms); langNeed = 20 - msLang; got.lang = best.hs; }
  for (const l of Object.values(langs)) if (l !== best) got.elec += l.hs;
  const need = Object.fromEntries(GRAD);
  for (const [k, , n] of GRAD) need[k] = n;
  need.lang = langNeed; need.pe -= sports; need.elec += msLang + sports; // 230 credits are still needed in total
  for (const [k] of GRAD) if (k !== 'elec' && got[k] > need[k]) { got.elec += got[k] - need[k]; got[k] = need[k]; }
  const total = Object.values(got).reduce((a, b) => a + b, 0);
  got.elec = Math.min(got.elec, need.elec);
  return { got, need, total, algebra, langFromMiddle: msLang > 0, peOff: sports, over };
}

// ---------- UC and CSU A-G ----------
// early(s): was it finished before fall 2026? UC's math rules got stricter for classes taken after that.
function ag(sems, counts, early = () => false) {
  const good = sems.filter(s => counts(s) && s.c.area).flatMap(s => halves(s).map(half => ({ ...s, half })));
  const uniq = [], had = new Set();
  for (const s of good) {
    if (s.when === 'ms' && s.c.area !== 'C' && s.c.area !== 'E') continue; // only math and language count from middle school
    if (s.when === 's8' && !'CDE'.includes(s.c.area)) continue;
    const key = s.id + s.half;
    if (had.has(key) && !s.c.repeatable) { const first = uniq.find(u => u.id === s.id && u.half === s.half); if (first?.when === 'ms') first.again = true; continue; } // taken again in high school
    had.add(key);
    // Algebra 1A and 1B are one year of algebra spread over two years, so each year is worth one semester here.
    if (/^alg1[ab]$/.test(s.c.subj)) { if (s.half === 2) uniq.push({ ...s, half: s.c.subj === 'alg1a' ? 1 : 2, c: { ...s.c, subj: 'alg1' } }); continue; }
    uniq.push({ ...s });
  }
  const n = (f) => uniq.filter(f).length;
  const subj = (area, name) => n(s => s.c.area === area && s.c.subj === name);
  const done = {}, notes = {}, extra = {};

  // A: one year of world history, plus one year of U.S. history (or half U.S. and half civics)
  const w = Math.min(2, subj('A', 'world')), us = subj('A', 'us'), civ = subj('A', 'civ');
  const usPart = Math.min(2, us >= 2 ? 2 : us + Math.min(1, civ));
  done.A = (w + (us ? usPart : Math.min(1, civ))) / 2;
  extra.A = n(s => s.c.area === 'A') - done.A * 2;
  const missA = []; if (w < 2) missA.push('world history'); if ((us ? usPart : Math.min(1, civ)) < 2) missA.push('U.S. history');
  if (missA.length) notes.A = 'Still needs ' + missA.join(' and ') + '.';

  // B: four years, at most one of them ELD
  const eng = subj('B', 'eng') + Math.min(2, subj('B', 'eld'));
  done.B = Math.min(8, eng) / 2; extra.B = Math.max(0, eng - 8);

  // C: three years that include Algebra 1, Geometry and Algebra 2, or Integrated Math 1, 2 and 3.
  // UC takes Integrated Math 2 in place of Geometry, and each integrated class covers the one before it.
  const sem = (name, half) => uniq.some(s => s.c.subj === name && (!half || s.half === half));
  const stats = uniq.some(s => s.c.subj === 'stat' && early(s)); // statistics covers Algebra 1 and 2 only if it was finished before fall 2026
  const algebra2 = sem('alg2', 2) || sem('int3', 2) || sem('adv') || stats;
  const algebra1 = stats || sem('alg1', 2) || sem('int1', 2) || sem('int2') || sem('int3') || sem('alg2') || sem('adv');
  // A D or F in a full year of Geometry (not a skipped one) is covered by precalculus, calculus or statistics finished before fall 2026.
  // Algebra 2 never covers it. Integrated Math 3 covers Integrated Math 2, but next to Algebra 1 or Geometry alone UC reads it as Algebra 2.
  const took = (...names) => sems.some(s => names.includes(s.c.subj)), integrated = took('int1', 'int2') || !took('alg1', 'alg1a', 'alg1b', 'geo');
  const tried = new Set(sems.filter(s => ['geo', 'int2'].includes(s.c.subj) && s.c.area && s.grade in POINTS).flatMap(halves)).size === 2;
  const geometry = sem('geo', 2) || sem('int2', 2) || sem('int3') && integrated || tried && uniq.some(s => ['adv', 'stat'].includes(s.c.subj) && early(s));
  const TWIN = { alg1: 'int1', geo: 'int2', alg2: 'int3' }, taken = k => subj('C', k) + subj('C', TWIN[k]);
  let math = n(s => s.c.area === 'C');
  // Semester 2 with a C or better also covers a D or F in semester 1 of the same class. Computer science never does that.
  for (const s of uniq) if (s.c.area === 'C' && s.half === 2 && !s.college && ['adv', 'stat'].includes(s.c.subj) && !uniq.some(u => u.id === s.id && u.half === 1) && sems.some(u => u.id === s.id && u.half === 1 && u.grade in POINTS)) math++;
  // Two versions of one year, like Geometry and Integrated Math 2 or Algebra 2 and Advanced Algebra 2, count as one year.
  for (const k in TWIN) math -= Math.max(0, taken(k) - 2);
  // A higher class with a C or better covers Algebra 1 and 2, also when they were skipped. Nothing covers a skipped Geometry.
  const lift = (name, ok) => { const have = Math.min(2, taken(name)); if (ok && have < 2) math += 2 - have; };
  lift('alg1', algebra1); lift('alg2', algebra2); lift('geo', geometry);
  const missC = [];
  let missSem = 0; // semesters of the three must-have classes that are still open
  const must = (ok, name, title) => { if (!ok) { missC.push(title); missSem += Math.max(1, 2 - taken(name)); } };
  must(algebra1, 'alg1', 'Algebra 1'); must(geometry, 'geo', sem('int1') ? 'Geometry or Integrated Math 2' : 'Geometry'); must(algebra2, 'alg2', 'Algebra 2');
  done.C = Math.min(math, 6 - missSem) / 2;
  if (missC.length) notes.C = 'Still needs ' + missC.join(', ') + '.';
  else if (math < 6) notes.C = 'Needs one more year of math.';
  // While a must-have class is open, only computer science and statistics are free to count as the elective year.
  extra.C = missC.length ? Math.max(0, Math.min(math - done.C * 2, n(s => s.c.area === 'C' && ['cs', 'stat'].includes(s.c.subj)))) : Math.max(0, math - 6);

  // D: two years from two different sciences out of biology, chemistry, physics; one year can be earth or combined science
  const base = ['bio', 'chem', 'physics'].map(x => Math.min(2, subj('D', x))).reduce((a, b) => a + b, 0);
  const inter = Math.min(2, subj('D', 'inter'));
  const sci = Math.min(4, base + inter);
  done.D = sci / 2; extra.D = n(s => s.c.area === 'D') - sci;
  if (sci < 4) notes.D = 'Needs 2 different sciences: biology, chemistry or physics. One year can be an earth or combined science. Computer science and engineering only count as extra years.';
  else if (!subj('D', 'bio')) notes.D = 'Fine for UC. CSU also asks for a year of biology.';

  // E: finishing level 2 of one language is enough. A higher level covers the lower ones.
  // UC counts a first college class in a language as two years of high school, in most cases.
  const tongues = {};
  for (const s of uniq) if (s.c.area === 'E') { const lvl = +s.c.subj.slice(-1) + (s.college ? 1 : 0), t = tongues[s.lang] ??= { e: 0, all: 0, hs: 0 }; t.e = Math.max(t.e, (lvl - 1) * 2 + (s.half === 2 ? 2 : 1)); t.all++; if (s.when !== 'ms' || s.again) t.hs++; }
  const [main, ...others] = Object.values(tongues).sort((a, b) => Math.min(4, b.e) - Math.min(4, a.e) || a.hs - b.hs);
  done.E = main ? Math.min(4, main.e) / 2 : 0;
  extra.E = main ? Math.min(main.hs, Math.max(0, main.all - 4)) + others.reduce((a, t) => a + t.hs, 0) : 0; // a second language counts as the elective year

  // F: one year in one art form
  const arts = {}; for (const s of uniq) if (s.c.area === 'F') arts[s.c.subj] = (arts[s.c.subj] || 0) + 1;
  const bestArt = Math.max(0, ...Object.values(arts));
  done.F = Math.min(2, bestArt) / 2; extra.F = n(s => s.c.area === 'F') - done.F * 2;

  // G: one more year of anything on the A-G list
  const g = subj('G', 'g') + Object.values(extra).reduce((a, b) => a + b, 0);
  done.G = Math.min(2, g) / 2;

  const total = Object.values(done).reduce((a, b) => a + b, 0);
  return { done, notes, total };
}

// ---------- Everything together ----------
const schoolYear = (d = new Date()) => d.getFullYear() - (d.getMonth() < 7 ? 1 : 0); // the year this school year started in
const level = s => s.name.replace(/^(Honors|AP|Advanced) | (Honors|Advanced|Intensive)$/g, ''); // English 2 and English 2 Advanced are the same step
function check(entries, grade, COURSES, fall = schoolYear()) {
  const sems = semesters(entries, COURSES);
  const early = s => fall - (grade - (s.when === 'ms' ? 8 : +s.when.replace('s', ''))) < 2026;
  const passed = s => s.grade === 'P' || s.grade in POINTS && s.grade !== 'F';
  const orPlanned = f => s => s.grade === '' || f(s);
  const cPlus = s => cOrBetter(s.grade);
  const grad = { now: graduation(sems, passed), plan: graduation(sems, orPlanned(passed)) };
  const uc = { now: ag(sems, cPlus, early), plan: ag(sems, orPlanned(cPlus), early) };
  const before12 = ag(sems.filter(s => s.when !== '12'), orPlanned(cPlus), early).total;
  const gpa = schoolGpa(sems), ucg = ucGpa(sems);
  const yearsLeft = 12 - grade;

  const gradGaps = GRAD.filter(([k]) => grad.plan.got[k] < grad.plan.need[k]).map(([k, label]) => ({ k, label, short: grad.plan.need[k] - grad.plan.got[k] }));
  const agGaps = AG.filter(([k, , y]) => uc.plan.done[k] < y).map(([k, label, y]) => ({ k, label, short: y - uc.plan.done[k], note: uc.plan.notes[k] }));

  // Problems: things that will not fix themselves
  const problems = [], covered = [];
  const good = t => t.grade === '' || cOrBetter(t.grade);
  // Taken again: with a C or better (or still going), or simply a newer try, which then carries the problem.
  const later = s => sems.some(t => t.row !== s.row && level(t) === level(s) && (t.half === s.half || t.college) && (good(t) ? ORDER[t.when] >= ORDER[s.when] : t.grade && (ORDER[t.when] > ORDER[s.when] || t.when === s.when && t.row > s.row)));
  const label = s => s.name + (s.c.semester || s.college ? '' : ', semester ' + s.half);
  // Would a C here change anything? If not, the credits or the year are already covered another way.
  const gap = g => GRAD.reduce((sum, [k]) => sum + Math.max(0, g.need[k] - g.got[k]), 0), asC = s => sems.map(t => t === s ? { ...s, grade: 'C' } : t);
  for (const s of sems) {
    if (s.when === 'ms' || s.c.grad === 'ask' || !(s.grade === 'D' || s.grade === 'F') || later(s)) continue;
    const fixed = graduation(asC(s), orPlanned(passed)), noAlgebra = s.grade === 'F' && !grad.plan.algebra && fixed.algebra;
    const noCredit = s.grade === 'F' && (noAlgebra || gap(fixed) < gap(grad.plan));
    const noYear = !!s.c.area && ag(asC(s), orPlanned(cPlus), early).done[s.c.area] > uc.plan.done[s.c.area];
    if (s.half === 1 && 'CE'.includes(s.c.area || '-') && s.c.subj !== 'cs' && sems.some(t => t.row === s.row && t.half === 2 && t.grade === '')) covered.push(s.name);
    if (!noCredit && !noYear) continue;
    const open = gradGaps.find(g => g.k === s.c.grad && !['elec', 'art'].includes(g.k) && fixed.need[g.k] - fixed.got[g.k] < g.short);
    const text = noAlgebra ? 'an F earns no credit, and the diploma needs Algebra 1 or Integrated Math 1.' : noCredit ? `an F earns no credit.${open ? ` You still need those ${s.cr} credits in ${/^(English|PE|U\.S\.)/.test(open.label) ? open.label : open.label.toLowerCase()}.` : ` You can make up the ${s.cr} credits with another ${s.c.grad === 'art' && grad.plan.got.art < grad.plan.need.art ? 'art ' : ''}class.`}`
      : s.c.subj === 'chem' && s.half === 1 && sems.some(t => t.row === s.row && t.half === 2 && cOrBetter(t.grade)) ? `UC needs a C. CSU accepts the C or better from semester 2.`
      : s.grade === 'F' || !s.cr ? 'UC and CSU need a C.' : 'a D counts for graduation, but UC and CSU need a C.';
    problems.push({ type: noCredit ? 'F' : 'D', text: `${label(s)}: ${text}`, course: s.name, area: s.c.area, grade: s.grade, block: noYear ? s.c.area : '' });
    // 9th grade marks are not in the UC GPA, so repeating them helps with A-G but not with that GPA.
    if (s.c.area) problems[problems.length - 1].tip = grade > 11 ? 'Ask your counselor whether there is still time to repeat it.'
      : ORDER[s.when] <= ORDER['9'] ? `Repeat it with a C or better and it counts for A-G. ${s.when === '9' ? '9th grade marks' : 'Marks from before 9th grade'} are not part of the UC GPA.`
      : 'If you repeat it by the summer after 11th grade, the new grade replaces the old one in your UC GPA.';
  }
  if (ucg.n && ucg.capped < 2.5) problems.push({ type: 'gpa', text: `Your UC/CSU GPA is ${ucg.capped.toFixed(2)}. CSU asks for 2.50 and UC asks for 3.00.` });
  else if (ucg.n && ucg.capped < 3) problems.push({ type: 'gpa', text: `Your UC/CSU GPA is ${ucg.capped.toFixed(2)}. That meets CSU's 2.50, but UC asks for 3.00.` });
  if (grade === 12) {
    for (const g of gradGaps) problems.push({ type: 'grad', text: `${g.label}: ${g.short} graduation credits have no class yet.` });
  } else {
    const short = 230 - grad.plan.total;
    if (short > yearsLeft * 60) problems.push({ type: 'grad', text: `You would still need ${short} credits after this year. Six classes a year gives ${yearsLeft * 60}.` });
    const langGrad = (grad.plan.need.lang - grad.plan.got.lang) / 10;
    if (langGrad > yearsLeft) problems.push({ type: 'grad', text: 'World language: two levels take two years, so a regular schedule no longer fits. Ask about summer or outside classes.' });
    // English and math come one year at a time, so they can run out of years before the credits do.
    const eng = gradGaps.find(g => g.k === 'eng')?.short || 0, math = agGaps.find(g => g.k === 'C')?.short || 0, ucEng = agGaps.find(g => g.k === 'B')?.short || 0, left = `${yearsLeft} school ${yearsLeft === 1 ? 'year' : 'years'}`;
    if (short <= yearsLeft * 60) {
      if (eng > yearsLeft * 10) problems.push({ type: 'grad', text: `English: you still need ${eng} credits, and a normal year gives 10. You have ${left} left. Ask about summer or outside classes.` });
      else if (ucEng > yearsLeft) problems.push({ type: 'ag', text: `English: UC and CSU need ${ucEng} more years, and you have ${left} left. Ask about two English classes at once, or a summer or outside class.` });
      if (math > yearsLeft) problems.push({ type: 'ag', text: `Math: UC and CSU need ${math} more years, and you have ${left} left. Ask about two math classes at once, or a summer or outside class.` });
    }
  }
  if (grade >= 11 && before12 < 11) problems.push({ type: 'ag', text: `UC wants 11 of the 15 A-G years finished before 12th grade. You have ${before12} so far, counting classes in progress.` });

  const ask = [...new Set(sems.filter(s => s.c.grad === 'ask').map(s => s.name))]; // names only the counselor can place
  return { ask, covered: [...new Set(covered)], sems, grad, uc, before12, gpa, ucg, yearsLeft, gradGaps, agGaps, problems };
}
if (typeof module !== 'undefined') module.exports = { check, semesters, schoolGpa, ucGpa, graduation, ag, WHENS, GRAD, AG, cOrBetter };
