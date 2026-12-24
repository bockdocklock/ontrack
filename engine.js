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
    const ask = c.grad === 'ask', away = ask || e.when !== 'ms' && (e.from === 'hs' || e.from === 'college'), // a middle school class gives no credits, so there is nothing to approve
      cr = ask ? 0 : away ? +e.cr || 0 : 5; // an unclear class counts for nothing until a counselor says what it is
    const name = e.as || c.name, id = e.as && /^(Other|Another)/.test(c.name) ? c.name + '|' + e.as : c.name;
    const lang = c.grad !== 'lang' ? '' : /^Another/.test(c.name) ? tongue(e.as || '') || 'other' : c.subj.replace(/\d/, ''); // Korean 1 and Japanese 1 are not two levels of one language
    // 5 credits go to the semester still missing from another try at this class, or else to the one that was passed.
    const ok = g => g in POINTS && g !== 'F', had = h => !/^(Other|Another)/.test(c.name) && entries.some(o => o !== e && o.course === e.course && ok(o['s' + h])), redo = had(1) !== had(2) ? had(1) : !ok(e.s1) && ok(e.s2) && (e.s1 === '' || !e.s1 || e.s1 === 'F');
    const add = (half, grade, more) => out.push({ c, name, id, lang, row, when: e.when, half, grade: grade || '', away, onTranscript: !away || cr > 0,
      weighted: c.weighted && !away, honors: c.ucHonors && (!away || /^AP /.test(c.name)), cr: away ? (cr >= 10 || cr && (c.semester || half === (redo ? 2 : 1)) ? 5 : 0) : c.twoPeriods ? 10 : 5, ...more });
    if (e.from === 'college') return add(2, e.s1, { college: true, cr, honors: !!c.area && !BASIC.test(c.name) }); // one term, one grade, but a full year for A-G
    add(1, e.s1); if (!c.semester) add(2, e.s2);
  });
  return out.sort((a, b) => ORDER[a.when] - ORDER[b.when]);
}
const BASIC = /^((Advanced )?Algebra|Geometry|Integrated Math|Trigonometry)/; // UC gives a college class the extra point only if it transfers to UC, and these don't
// "Honors Korean 2", "Beginning Korean" and "KOR 1" are all one language: the first word that isn't a level or a tag, cut to three letters.
const TAGS = /^(honou?rs?|hon|h|ap|ib|adv|advanced|beginn\w*|beg|interm\w*|int|intro\w*|to|conversational|college|elementary|elem|high|school|level|lvl|first|second|third|fourth|year|yr|heritage|native|speakers?|for|the|of|and|world|foreign|modern|basics?|online|virtual|summer|accelerated|regular|general|language|lang|i|ii|iii|iv)$/;
const KNOWN = /(?:^|[^\p{L}])(korean|japanese|german|latin|hindi|telugu|tamil|arabic|italian|russian|vietnamese|farsi|persian|punjabi|urdu|hebrew|portuguese|tagalog|filipino|polish|swedish|turkish|ukrainian|greek|dutch|bengali|gujarati|marathi|malayalam|kannada|thai|indonesian|czech|hungarian|romanian|serbian|croatian|armenian|swahili|somali|hmong|khmer|cantonese|chinese|mandarin|spanish|french|american sign|sign language|(?:asl|kor|jpn|jap|ger|lat|rus|ital|viet)(?!\p{L}))/u; // the common languages, wherever they stand in the name
const SAME = { jpn: 'jap', far: 'per', fil: 'tag', chi: 'mandarin', man: 'mandarin', spa: 'spanish', fre: 'french', asl: 'asl', ame: 'asl', sig: 'asl' }; // the last ones are taught at Dublin High, so "Intermediate Spanish" goes with Spanish 1
const tongue = name => { const t = name.toLowerCase(), k = (t.match(KNOWN)?.[1] || (t.match(/[\p{L}\p{M}]+/gu) || []).find(w => !TAGS.test(w)) || '').slice(0, 3); return SAME[k] || k; };
const early8 = c => 'CDE'.includes(c.area || '-') || ['math', 'lang', 'life', 'phys'].includes(c.grad); // before 9th grade only math, science and language count
const halves = s => s.college ? [1, 2] : [s.half]; // a college class covers both halves of a year

// ---------- GPA ----------
function schoolGpa(sems) {
  // Every letter grade from 9th grade on. A, B and C in weighted classes get one extra point; D and F never do.
  let n = 0, plain = 0, weighted = 0;
  for (const s of sems) {
    if (s.when === 'ms' || s.when === 's8' && !early8(s.c) || !s.onTranscript || !(s.grade in POINTS)) continue;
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
  return { n, honors, low: used.some(s => !cOrBetter(s.grade) && !s.c.repeatable), plain: n ? cut(points / n) : null, capped: n ? cut((points + honors) / n) : null };
}

// ---------- Graduation ----------
// counts(s): does this semester count? Used twice: finished only, then finished plus planned.
// English 1 and English 1 Advanced are one class at two speeds, so taking both earns credit once. Bands, choirs and cooking classes can be taken again.
const step = s => s.c.repeatable || !['eng', 'math', 'phys', 'life'].includes(s.c.grad) ? s.id : s.id.replace(/^(Honors|Advanced) | (Honors|Advanced|Intensive)$/g, '');
function graduation(sems, counts, pick) {
  const got = Object.fromEntries(GRAD.map(([k]) => [k, 0]));
  const langs = {}, had = new Set(), levels = new Map();
  let msLang = 0, algebra = false, healthDone = false, sports = 0, away = 0, over = false;
  const awayIn = {};
  for (const s of sems) {
    if (!counts(s) || !s.cr) continue;
    const c = s.c;
    if (c.sport) { const k = s.when + c.name; if (['10', '11'].includes(s.when) && sports < 10 && !had.has(k)) sports += 5; had.add(k); continue; } // takes 5 PE credits off a season in 10th or 11th, 10 at most, and earns none
    if (s.when === 's8' && !early8(c)) continue;
    if (['alg1', 'alg1b', 'int1', 'int2', 'int3', 'alg2', 'adv'].includes(c.subj)) algebra = true;
    if (s.when === 'ms') { // no credit for middle school, but it can cover a language level
      if (c.grad === 'lang') { const l = s.lang; for (const h of halves(s)) (langs[l] ??= { hs: 0, ms: new Set() }).ms.add(s.id + h); for (const h of halves(s)) { const k = l + c.subj.slice(-1) + h; if (!levels.has(k)) levels.set(k, s.id); } }
      continue;
    }
    const keys = halves(s).map(h => step(s) + h);
    if (keys.every(k => had.has(k)) && !c.repeatable) continue; // credit for the same class only once
    const cr = s.college ? Math.min(s.cr, 5 * keys.filter(k => !had.has(k) || c.repeatable).length) : s.cr; // a semester already earned doesn't count twice
    if (s.away) { // at most 40 credits from outside, and 20 in one subject
      if (away + cr > 40 || (awayIn[c.grad] || 0) + cr > 20) { over = true; continue; }
      away += cr; awayIn[c.grad] = (awayIn[c.grad] || 0) + cr;
    }
    for (const k of s.college && s.cr === 5 ? keys.filter(k => !had.has(k)).slice(0, 1) : keys) had.add(k); // a college class approved for one semester leaves the other one open
    // The same level under two names, like Spanish 1 and Elementary Spanish, is one level. The second one is an elective.
    const lvl = c.grad === 'lang' && +c.subj.slice(-1) < 4 ? keys.map(k => s.lang + c.subj.slice(-1) + k.slice(-1)) : [], again = lvl.length && lvl.every(k => levels.has(k) && levels.get(k) !== s.id); for (const k of lvl) if (!levels.has(k)) levels.set(k, s.id);
    if (again) { got.elec += cr; continue; }
    if (c.grad === 'lang') { (langs[s.lang] ??= { hs: 0, ms: new Set() }).hs += cr; continue; }
    if (c.grad === 'health') { if (healthDone) got.elec += cr; else { got.health += cr; healthDone = true; } continue; }
    got[c.grad] += cr;
  }
  for (const l of Object.values(langs)) l.ms = 5 * [...l.ms].filter(k => !had.has(k)).length; // a level taken again in high school is still one level
  // Two levels of the SAME language: use the best one, everything else is elective credit.
  const enough = l => Math.min(20, l.hs + l.ms), tongue = pick || Object.keys(langs).sort((a, b) => enough(langs[b]) - enough(langs[a]) || langs[b].hs - langs[a].hs)[0], best = langs[tongue];
  let langNeed = 20;
  if (best) { msLang = Math.min(20, best.ms); langNeed = 20 - msLang; got.lang = best.hs; }
  for (const l of Object.values(langs)) if (l !== best) got.elec += l.hs;
  const need = Object.fromEntries(GRAD);
  for (const [k, , n] of GRAD) need[k] = n;
  need.lang = langNeed; need.pe -= sports; need.elec += msLang + sports; // 230 credits are still needed in total
  for (const [k] of GRAD) if (k !== 'elec' && got[k] > need[k]) { got.elec += got[k] - need[k]; got[k] = need[k]; }
  const total = Object.values(got).reduce((a, b) => a + b, 0);
  got.elec = Math.min(got.elec, need.elec);
  return { got, need, total, algebra, langFromMiddle: msLang > 0, peOff: sports, over, tongue, spoken: !!best && enough(best) === 20 };
}

// ---------- UC and CSU A-G ----------
// early(s): was it finished before fall 2026? UC's math rules got stricter for classes taken after that.
function ag(sems, counts, early = () => false) {
  const good = sems.filter(s => counts(s) && s.c.area).flatMap(s => halves(s).map(half => ({ ...s, half })));
  const uniq = [], had = new Set();
  for (const s of good) {
    if (s.when === 'ms' && s.c.area !== 'C' && s.c.area !== 'E') continue; // only math and language count from middle school
    if (s.when === 's8' && !'CDE'.includes(s.c.area)) continue;
    const key = step(s) + s.half;
    if (had.has(key) && !s.c.repeatable) { const first = uniq.find(u => step(u) === step(s) && u.half === s.half); if (first?.when === 'ms') first.again = true; if (first && s.college) first.college = true; continue; } // taken again in high school
    had.add(key);
    // Algebra 1A and 1B are one year of algebra spread over two years, so each year is worth one semester here.
    if (/^alg1[ab]$/.test(s.c.subj)) { if (s.half === 2) uniq.push({ ...s, half: s.c.subj === 'alg1a' ? 1 : 2, c: { ...s.c, subj: 'alg1' } }); continue; }
    uniq.push({ ...s });
  }
  const twice = uniq.some(s => s.college && s.c.area === 'E' && s.c.subj.endsWith('1')) ? 1 : 0, real = uniq.length / 2 + twice; // a first college language class is two years
  // Real years are the ones taken. UC doesn't add a covered year to the number of A-G classes.
  // In math and languages, semester 2 with a C or better also covers semester 1 of the same class. Computer science never does that.
  for (const s of [...uniq]) if ('CE'.includes(s.c.area) && s.c.subj !== 'cs' && s.half === 2 && !s.college && !/^Algebra 1[AB]$/.test(s.c.name) && !s.c.semester && !uniq.some(u => step(u) === step(s) && u.half === 1)) uniq.push({ ...s, half: 1, covered: true });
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
  const inLane = k => uniq.filter(s => s.c.area === k && !s.covered).length / 2;
  return { done, notes, total, real, lifted: total > real || done.C > inLane('C') || done.E > inLane('E') + twice }; // lifted: a lane counts years that a higher class covers
}

// ---------- Everything together ----------
const schoolYear = (d = new Date()) => d.getFullYear() - (d.getMonth() < 7 ? 1 : 0); // the year this school year started in
const level = s => s.name.replace(/^(Honors|AP|Advanced) | (Honors|Advanced|Intensive)$/g, ''); // English 2 and English 2 Advanced are the same step
function check(entries, grade, COURSES, fall = schoolYear()) {
  // In a class from a past term, an empty semester next to a graded one was not taken, like half of a summer retake.
  const half = s => s.grade === '' && ORDER[s.when] < ORDER[grade], all = semesters(entries, COURSES), sems = all.filter(s => !(half(s) && (s.c.sport || all.some(t => t.row === s.row && t.grade)))); // and a past sport season without the tick has no exemption
  const early = s => fall - (grade - (s.when === 'ms' ? 8 : +s.when.replace('s', ''))) < 2026;
  const passed = s => s.grade === 'P' || s.grade in POINTS && s.grade !== 'F';
  const orPlanned = f => s => s.grade === '' || f(s);
  const cPlus = s => cOrBetter(s.grade);
  const grad = { now: graduation(sems, passed), plan: graduation(sems, orPlanned(passed)) };
  // Finished and planned credits must be about the same language: the one already finished, or else the one the plan finishes.
  if (grad.now.tongue && grad.now.tongue !== grad.plan.tongue) grad.now.spoken ? grad.plan = graduation(sems, orPlanned(passed), grad.now.tongue) : grad.now = graduation(sems, passed, grad.plan.tongue);
  const uc = { now: ag(sems, cPlus, early), plan: ag(sems, orPlanned(cPlus), early) };
  for (const [k] of AG) if (uc.plan.done[k] < uc.now.done[k]) { uc.plan.total += uc.now.done[k] - uc.plan.done[k]; uc.plan.done[k] = uc.now.done[k]; } // two half-finished languages can swap places; a plan never shows less than what is done
  const junior = ag(sems.filter(s => s.when !== '12'), orPlanned(cPlus), early), before12 = Math.min(junior.total, junior.real);
  const gpa = schoolGpa(sems), ucg = ucGpa(sems);
  const yearsLeft = 12 - grade;

  const gradGaps = GRAD.filter(([k]) => grad.plan.got[k] < grad.plan.need[k]).map(([k, label]) => ({ k, label, short: grad.plan.need[k] - grad.plan.got[k] }));
  const agGaps = AG.filter(([k, , y]) => uc.plan.done[k] < y).map(([k, label, y]) => ({ k, label, short: y - uc.plan.done[k], note: uc.plan.notes[k] }));

  // Algebra 2 with a C also covers Algebra 1, so a student who already moved on needs one class for both, not two.
  const mathGap = agGaps.find(g => g.k === 'C'), first = sems.filter(s => /^(alg1|int1)/.test(s.c.subj)), tried1 = h => first.some(s => (/^alg1[ab]$/.test(s.c.subj) ? s.c.subj === (h === 1 ? 'alg1a' : 'alg1b') : halves(s).includes(h)) && (s.grade === 'D' || cOrBetter(s.grade)));
  if (/Algebra 1.*Algebra 2/.test(mathGap?.note || '') && (tried1(1) && tried1(2) || sems.some(s => ['geo', 'int2'].includes(s.c.subj)))) {
    const gain = ag([...sems, ...semesters([{ course: 'Algebra 2', when: '12' }], COURSES)], orPlanned(cPlus), early).done.C - uc.plan.done.C;
    if (gain > 1) { mathGap.short -= gain - 1; mathGap.note = mathGap.note.replace('Algebra 1, ', '') + ' Algebra 2 also covers Algebra 1.'; }
  }

  // Problems: things that will not fix themselves
  const problems = [], covered = [];
  const good = t => t.grade === '' || cOrBetter(t.grade);
  // Taken again: with a C or better (or still going), or simply a newer try, which then carries the problem.
  const later = s => !s.c.repeatable && sems.some(t => t.row !== s.row && level(t) === level(s) && (t.half === s.half || t.college) && (good(t) ? ORDER[t.when] >= ORDER[s.when] : t.grade && (ORDER[t.when] > ORDER[s.when] || t.when === s.when && t.row > s.row)));
  const label = s => s.name + (s.c.semester || s.college ? '' : ', semester ' + s.half);
  // Would a C here change anything? If not, the credits or the year are already covered another way.
  const MUST = { geo: 'this class', int2: 'this class or Geometry', alg1: 'this class or a higher one', alg1a: 'this class or a higher one', alg1b: 'this class or a higher one', int1: 'this class or a higher one', alg2: 'this class or a higher one', int3: 'this class or a higher one' };
  const HIGHER = { alg1: 'Algebra 2', alg1a: 'Algebra 2', alg1b: 'Algebra 2', int1: 'Algebra 2', alg2: 'Precalculus', int3: 'Precalculus' };
  const gap = g => GRAD.reduce((sum, [k]) => sum + Math.max(0, g.need[k] - g.got[k]), 0), asC = s => sems.map(t => t === s ? { ...s, grade: 'C' } : t);
  for (const s of sems) {
    if (s.when === 'ms' || s.c.grad === 'ask' || !(s.grade === 'D' || s.grade === 'F') || later(s)) continue;
    const fixed = graduation(asC(s), orPlanned(passed)), noAlgebra = s.grade === 'F' && /^(alg1|int1)/.test(s.c.subj) && !grad.plan.algebra && fixed.algebra;
    const noCredit = s.grade === 'F' && (noAlgebra || gap(fixed) < gap(grad.plan));
    const noYear = !!s.c.area && ag(asC(s), orPlanned(cPlus), early).done[s.c.area] > uc.plan.done[s.c.area];
    if (s.half === 1 && 'CE'.includes(s.c.area || '-') && s.c.subj !== 'cs' && sems.some(t => t.row === s.row && t.half === 2 && t.grade === '')) covered.push(s.name);
    if (!noCredit && !noYear) continue;
    const open = gradGaps.find(g => g.k === s.c.grad && !['elec', 'art'].includes(g.k) && fixed.need[g.k] - fixed.got[g.k] < g.short);
    const text = noAlgebra ? 'an F earns no credit, and the diploma needs Algebra 1 or Integrated Math 1.' : noCredit ? `an F earns no credit.${open ? ` You still need those ${s.cr} credits in ${/^(English|PE|U\.S\.)/.test(open.label) ? open.label : open.label.toLowerCase()}.` : ` You can make up the ${s.cr} credits with another ${s.c.grad === 'art' && grad.plan.got.art < grad.plan.need.art ? 'art ' : ''}class.`}${noYear && MUST[s.c.subj] ? ` UC and CSU need ${MUST[s.c.subj]} with a C or better.` : ''}`
      : s.c.subj === 'chem' && s.half === 1 && sems.some(t => t.row === s.row && t.half === 2 && cOrBetter(t.grade)) ? `UC needs a C. CSU accepts the C or better from semester 2.`
      : s.grade === 'F' || !s.cr ? 'UC and CSU need a C.' : 'a D counts for graduation, but UC and CSU need a C.';
    problems.push({ type: noCredit ? 'F' : 'D', text: `${label(s)}: ${text}`, course: s.name, area: s.c.area, grade: s.grade, block: noYear ? s.c.area : '', k: noCredit && gradGaps.find(g => fixed.need[g.k] - fixed.got[g.k] < g.short)?.k || '', cr: s.cr });
    // 9th grade marks are not in the UC GPA, so repeating them helps with A-G but not with that GPA.
    if (s.c.area) problems[problems.length - 1].tip = grade > 11 ? 'Ask your counselor whether there is still time to repeat it.'
      : ORDER[s.when] <= ORDER['9'] ? `${noYear ? 'Repeat it with a C or better and it counts for A-G.' : 'Ask your counselor how to make up the credits.'} ${s.when === '9' ? '9th grade marks' : 'Marks from before 9th grade'} are not part of the UC GPA.`
      : s.c.repeatable ? 'Another year of it counts as a new class, so the old grade stays in your UC GPA.'
      : 'If you repeat it by the summer after 11th grade, the new grade replaces the old one in your UC GPA.';
    if (s.c.area && noYear && HIGHER[s.c.subj] && grade < 12 && ag([...sems, ...semesters([{ course: HIGHER[s.c.subj], when: '12' }], COURSES)], orPlanned(cPlus), early).done.C > uc.plan.done.C) problems[problems.length - 1].tip += ` A C or better in ${HIGHER[s.c.subj]} covers it too.`;
  }
  if (ucg.n && ucg.capped < 2.5) problems.push({ type: 'gpa', text: `Your UC/CSU GPA is ${ucg.capped.toFixed(2)}. CSU asks for 2.50 and UC asks for 3.00.` });
  else if (ucg.n && ucg.capped < 3) problems.push({ type: 'gpa', text: `Your UC/CSU GPA is ${ucg.capped.toFixed(2)}. That meets CSU's 2.50, but UC asks for 3.00.` });
  // The diploma needs Algebra 1 or Integrated Math 1. Say what is wrong with the one entered, if there is one.
  const alg1 = sems.filter(s => /^(alg1|int1)/.test(s.c.subj)), algebra = grad.plan.algebra || !sems.some(s => s.c.grad === 'math') || problems.some(p => /Integrated Math 1\.$/.test(p.text)) ? null
    : alg1.some(s => s.away && !s.cr && s.grade !== 'F') ? ['Yours has no approved credits yet.', 'Ask your counselor to approve it.'] : alg1.length && alg1.every(s => s.c.subj === 'alg1a') ? ['Algebra 1A is only the first half.', 'Plan Algebra 1B too.'] : alg1.length ? ['The one you entered doesn\'t cover it.', 'Ask your counselor how you can cover it.'] : ['It isn\'t in what you entered.', 'Took it in middle school? Add it. If not, ask your counselor.'];
  if (algebra && grade === 12) problems.push({ type: 'grad', text: `The diploma needs Algebra 1 or Integrated Math 1. ${algebra[0]}`, tip: algebra[1] });
  // What still fits after this year: six classes a year, and one class a year in English, math or a language. Classes already planned take their place.
  const ahead = [10, 11, 12].filter(y => y > grade).map(y => sems.filter(s => s.when === String(y) && !s.c.sport));
  const space = ahead.map(l => Math.max(0, 60 - l.reduce((n, s) => n + (s.c.twoPeriods ? 10 : 5), 0))), room = space.reduce((a, b) => a + b, 0);
  const freeYears = f => ahead.reduce((a, l, i) => a + Math.max(0, Math.min(space[i] / 10, 1 - l.filter(f).length / 2)), 0);
  const short = gap(grad.plan); // by subject, so extra electives never hide a missing class
  if (grade === 12) {
    for (const g of gradGaps) { const listed = problems.reduce((a, p) => a + (p.k === g.k ? p.cr : 0), 0); if (listed < g.short) problems.push({ type: 'grad', text: `${g.label}: ${g.short - listed}${listed ? ' more' : ''} graduation credits have no class yet.` }); } // an F above already stands for its own credits
  } else {
    // English, math and a language come one year at a time, so they can run out of years before the credits do.
    const years = y => y === .5 ? 'half a year' : y === 1 ? '1 year' : `${y} years`, more = y => y === .5 ? 'half a year more' : y === 1 ? '1 more year' : `${y} more years`;
    const tail = (free, f, thing) => free === yearsLeft ? `and you have ${yearsLeft} school ${yearsLeft === 1 ? 'year' : 'years'} left` : free ? `and what you planned leaves room for ${years(free)} of it` : ahead.every(l => l.filter(f).length > 1) ? `and every year left already has ${thing} class planned` : 'and what you planned leaves no room for it';
    if (short > room) problems.push({ type: 'grad', text: `You would still need ${short} credits after ${room === yearsLeft * 60 ? `this year. Six classes a year gives ${room}.` : `the classes you planned. At six classes a year, there is ${room ? `room for ${room} more` : 'no room left'}.`}` });
    const listed = problems.length;
    const isLang = s => s.c.grad === 'lang', lang = Math.max(0, grad.plan.need.lang - grad.plan.got.lang), freeLang = freeYears(isLang);
    if (lang > freeLang * 10) problems.push({ type: 'grad', text: lang === 20 && yearsLeft < 2 ? 'World language: two levels take two years, so a regular schedule no longer fits. Ask about summer or outside classes.' : `World language: you still need ${lang} credits, and a normal year gives 10, ${tail(freeLang, isLang, 'a language')}. Ask about summer or outside classes.` });
    const gapOf = (l, k) => l.find(g => g.k === k)?.short || 0, eng = gapOf(gradGaps, 'eng'), math = gapOf(agGaps, 'C'), ucEng = gapOf(agGaps, 'B');
    const isEng = s => s.c.grad === 'eng', isUcEng = s => s.c.area === 'B', isMath = s => s.c.area === 'C' && s.c.subj !== 'cs', freeEng = freeYears(isEng), freeUcEng = freeYears(isUcEng), freeMath = freeYears(isMath);
    if (short <= room) {
      if (eng > freeEng * 10) problems.push({ type: 'grad', text: `English: you still need ${eng} credits, and a normal year gives 10, ${tail(freeEng, isEng, 'an English')}. Ask about summer or outside classes.` });
      else if (ucEng > freeUcEng) problems.push({ type: 'ag', text: `English: UC and CSU need ${more(ucEng)}, ${tail(freeUcEng, isUcEng, 'an English')}. Ask about two English classes at once, or a summer or outside class.` });
      if (math > freeMath) problems.push({ type: 'ag', text: `Math: UC and CSU need ${more(math)}, ${tail(freeMath, isMath, 'a math')}. Ask about two math classes at once, or a summer or outside class.` });
      // All A-G subjects together. A C or better in level 2 covers a D in level 1, so those two years take one class.
      const tried = sems.some(s => s.c.area === 'E' && s.c.subj.endsWith('1') && s.grade === 'D') ? 1 : 2, ags = agGaps.reduce((a, g) => a + (g.k === 'E' ? Math.min(g.short, tried) : g.short), 0);
      // One class can fill a diploma gap and an A-G gap only in the same subject, so PE and an art class need two places.
      const same = { A: ['world', 'us', 'civ'], B: ['eng'], C: ['math'], D: ['life', 'phys'], E: ['lang'], F: ['art'], G: ['econ'] }; let extra = 0, spare = 0; // spare: academic classes left over for the A-G elective
      for (const g of [...AG.filter(([k]) => k !== 'G').map(([k]) => k), 'G']) {
        const own = same[g].reduce((a, k) => a + gapOf(gradGaps, k), g === 'G' ? spare : 0), y = 10 * (g === 'E' ? Math.min(gapOf(agGaps, g), tried) : gapOf(agGaps, g));
        extra += Math.max(0, y - own); if (g !== 'F') spare += Math.max(0, own - y);
      }
      const both = short + Math.max(0, extra - gapOf(gradGaps, 'elec'));
      if (problems.length === listed && ags * 10 <= room && both > room) problems.push({ type: 'ag', text: `The diploma and UC/CSU together still take ${both} credits of classes, and what you planned leaves room for ${room}. Swap one out, or ask about a summer or outside class.` });
      // The places can also be in the wrong years: English, math and a language each go in once a year. Try every group of years.
      const steps = [[isEng, Math.max(eng, ucEng * 10)], [isMath, math * 10], [isLang, Math.max(lang, 10 * Math.min(gapOf(agGaps, 'E'), tried))]], rest = Math.max(0, both - steps.reduce((a, [, n]) => a + n, 0));
      const tight = m => steps.reduce((a, [f, n]) => a + Math.max(0, n - ahead.reduce((b, l, i) => b + (m >> i & 1 ? 0 : Math.max(0, 10 - 5 * l.filter(f).length)), 0)), m === (1 << ahead.length) - 1 ? rest : 0) > space.reduce((a, n, i) => a + (m >> i & 1 ? n : 0), 0);
      if (problems.length === listed && both <= room && ags * 10 <= room && [...Array(1 << ahead.length).keys()].some(tight)) problems.push({ type: short ? 'grad' : 'ag', text: 'What is left does not fit around the classes you planned. English, math and a language each go in once a year, and one of those years is too full. Swap a class out, or ask about a summer or outside class.' });
      if (problems.length === listed && ags * 10 > room) problems.push({ type: 'ag', text: `UC and CSU: you still need ${more(ags)} of A-G classes, and what you planned leaves ${room ? `room for ${years(room / 10)}` : 'no room'}. Swap in an A-G class, or ask about a summer or outside class.` });
    }
  }
  if (grade >= 11 && before12 < 11) problems.push({ type: 'ag', text: `UC wants 11 of the 15 A-G years finished before 12th grade. You have ${before12} so far, counting classes in progress.${junior.real < junior.total ? ' A year that a higher class covers doesn\'t add to this count. If you took it in middle school, add it.' : ''}` });

  const ask = [...new Set(sems.filter(s => s.c.grad === 'ask').map(s => s.name))]; // names only the counselor can place
  return { ask, algebra, short, room, covered: [...new Set(covered)], sems, grad, uc, before12, gpa, ucg, yearsLeft, gradGaps, agGaps, problems };
}
if (typeof module !== 'undefined') module.exports = { early8, check, semesters, schoolGpa, ucGpa, graduation, ag, WHENS, GRAD, AG, cOrBetter };
