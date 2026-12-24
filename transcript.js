// Reads a Dublin High transcript or report card (a PDF from Infinite Campus) into the classes this site uses.
// Everything here runs in the student's browser. Only class names, years, marks and credits are taken from the file.
// This part has no page code in it, so it can be tested on its own. page.js shows the result and asks the student to check it.
const TRANSCRIPT = (() => {
  // ---------- class names ----------
  // Schools shorten titles, so both sides are spelled out the same way first: "AP Eng Lang/Comp(HP)" and "AP English Language and Composition".
  const LONG = { adv: 'advanced', hon: 'honors', hnrs: 'honors', honor: 'honors', honours: 'honors', h: 'honors', alg: 'algebra', algb: 'algebra', geom: 'geometry', calc: 'calculus', precalc: 'precalculus', trig: 'trigonometry', stat: 'statistics', stats: 'statistics', mathematics: 'math', maths: 'math', int: 'integrated', integ: 'integrated',
    eng: 'english', engl: 'english', lang: 'language', lit: 'literature', comp: 'composition', writ: 'writing', environ: 'environmental', env: 'environmental', enviro: 'environmental', envir: 'environmental', sci: 'science', scie: 'science', sciences: 'science', bio: 'biology', biol: 'biology', chem: 'chemistry', phys: 'physics', phy: 'physics', anat: 'anatomy', physiol: 'physiology', physio: 'physiology', biomed: 'biomedical', biotech: 'biotechnology', forensics: 'forensic', cs: 'computer science',
    hist: 'history', hst: 'history', gov: 'government', govt: 'government', pol: 'politics', econ: 'economics', macro: 'macroeconomics', micro: 'microeconomics', psych: 'psychology', psy: 'psychology', geog: 'geography', geo: 'geography', wrld: 'world', wld: 'world', amer: 'american', afr: 'african',
    span: 'spanish', fren: 'french', mand: 'mandarin', chin: 'mandarin', chinese: 'mandarin', asl: 'american sign language', spkrs: 'speakers', herit: 'heritage', introduction: 'intro', introd: 'intro', prin: 'principles', princ: 'principles', prncpls: 'principles', engr: 'engineering', engin: 'engineering', engineer: 'engineering', tech: 'technology', des: 'design', dsgn: 'design', dev: 'development', mfg: 'manufacturing', manuf: 'manufacturing', arch: 'architecture', archi: 'architecture', integr: 'integrated',
    comm: 'communications', communication: 'communications', communicat: 'communications', mktg: 'marketing', mkt: 'marketing', mrktng: 'marketing', ent: 'entertainment', entertain: 'entertainment', bus: 'business', fin: 'financial', app: 'applications', apps: 'applications', applic: 'applications', math1: 'math 1',
    ens: 'ensemble', ensemb: 'ensemble', orch: 'orchestra', symph: 'symphonic', phil: 'philharmonic', philharm: 'philharmonic', theatre: 'theater', thtr: 'theater', vid: 'video', prod: 'production', graph: 'graphic', pub: 'publications', pubs: 'publications', yrbk: 'yearbook', anim: 'animation', sculp: 'sculpture', ceram: 'ceramics', draw: 'drawing', studies: 'studies', ed: 'education', educ: 'education', const: 'construction', constr: 'construction', automotive: 'automotive', auto: 'automotive', crim: 'criminal', just: 'justice', med: 'medical', occup: 'occupations', occ: 'occupations', lead: 'leadership', ldrshp: 'leadership', asst: 'assistant', aide: 'assistant', stu: 'student', expos: 'expository', contemp: 'contemporary', hlth: 'health', wt: 'weight', univ: 'universe', soc: 'society', pers: 'personal', cyber: 'cybersecurity', intl: 'international', wwii: 'world war 2', apush: 'ap us history', jr: 'junior' };
  const DROP = new Set('and of the in to a an for with through on csu pltw rop dusd cp p hp sem semester course class culture cult'.split(' '));
  const ROMAN = { i: '1', ii: '2', iii: '3', iv: '4', v: '5' };
  function words(text) {
    let t = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/\bu\.? ?s\.?(?=\W|$)/g, ' us ').replace(/\bp\.? ?e\.?(?=\W|$)/g, ' pe ').replace(/\((?:p|hp|cp|sem)\)/g, ' ').replace(/\s+r\s*$/, '').replace(/[^a-z0-9]+/g, ' ').trim(); t = ' ' + t + ' ';
    t = t.replace(/ united states /g, ' us ').replace(/ (?:physical|phys) ed(?:uc(?:ation)?)? /g, ' pe ').replace(/ comp(?:uter)? sci(?:ence)? /g, ' computer science ').replace(/ comp (gov\w*|pol\w*) /g, ' comparative $1 ').replace(/ english lang\w* dev\w* /g, ' eld ').replace(/ ww ?(?:2|ii) /g, ' world war 2 ').replace(/ (internet|civil|aerospace|digital) eng /g, ' $1 engineering ').replace(/ a b $/, ' ab ').replace(/ calc(\w*) b c /, ' calc$1 bc ').replace(/ ap (?:cs|computer science) p /, ' ap computer science principles ').replace(/ (intro\w* to|principles of|prin\w* of) eng /, ' $1 engineering ').replace(/ pre (calc\w*) /g, ' pre$1 ').replace(/ (?:two|2) ?(?:d|dim\w*) /g, ' 2d ').replace(/ (?:three|3) ?(?:d|dim\w*) /g, ' 3d ').replace(/ non native /g, ' ').replace(/ phys(?:ical)? sci(?:ence)? /g, ' physical science ').replace(/ sports med /g, ' sports medicine ').replace(/ ([1-4]) ([ab]) (?=$)/, ' $1$2 ');
    return t.trim().split(' ').flatMap((w, i, all) => i && ROMAN[w] ? [ROMAN[w]] : (LONG[w] || w).split(' ')).filter(w => !DROP.has(w)).map((w, i, all) => /^[1-4][ab]$/.test(w) && !(w[0] === '1' && all.includes('algebra')) ? w[0] : w); // French 1B is French 1, but Algebra 1A is its own class
  }
  // Titles that mean one of the classes here but share few words with its short name.
  const ALSO = {
    'English 1': 'English 9', 'English 2': 'English 10', 'English 3': 'English 11', 'English 4': 'English 12', 'AP English Language': 'AP English Language Composition|AP Lang', 'AP English Literature': 'AP English Literature Composition|AP Lit', 'AP Government and Politics': 'AP Government|AP US Government|AP US Government Politics|AP American Government', 'AP U.S. History': 'AP American History|APUSH', 'Forensic Science': 'Forensics', Biology: 'Biology Living Earth', 'SAI Biology or Life Science': 'SAI Biology|SAI Life Science', 'SAI Physics or Physical Science': 'SAI Physics|SAI Physical Science', 'SAI Algebra or Algebra Skills': 'SAI Algebra|SAI Algebra Skills', 'SAI Life Skills or Transition Skills': 'SAI Life Skills|SAI Transition Skills', 'SAI Civics': 'SAI Government', 'U.S. History': 'American History', Civics: 'Government|American Government|US Government|Civics American Government',
    'AP World History': 'AP World History Modern|AP World', 'AP Macroeconomics': 'AP Macroeconomics Economics|AP Economics Macroeconomics', 'AP Microeconomics': 'AP Microeconomics Economics|AP Economics Microeconomics', Economics: 'Economics Macroeconomics|Microeconomics', 'AP French': 'AP French Language', 'AP Chinese Language': 'AP Chinese', 'AP Spanish Language': 'AP Spanish', 'AP Environmental Science': 'APES', 'Expository Writing': 'Expository Reading Writing|ERWC|English 4 ERWC|CSU Expository Reading Writing', 'AP Physics C Mechanics': 'AP Physics C|AP Physics Mechanics', 'Physics in the Universe': 'Physics Universe|Physics of Universe', 'Earth and Space Science': 'Earth Science|Earth Space',
    'Freshman PE': 'PE 9|Frosh PE|PE Freshman', 'PE, any class (full year)': 'PE|PE 10|PE 11|PE 12|PE 10 12|PE 2|PE 3|PE 4|Team Sports|Weight Training|Weights|Football Weights|Intro Weight Lifting|Weight Lifting|Yoga|Yoga Stretch Strength|Running Fitness|Walking Fitness|Cooperative PE|Dance PE|Dance 1 PE|Dance 2 PE|Dance 3 PE|Aerobics|Swimming|Lifetime Fitness|Fitness|Speed Strength Training|Fundamentals Track Field',
    'Contemporary Health': 'Health|Health Education', 'Computer Science Essentials': 'CSE', 'AP Computer Science A': 'AP Computer Science', 'AP Computer Science Principles': 'AP CSP', 'Intro to Engineering Design': 'IED|Engineering Design', 'Honors Principles of Engineering': 'Principles Engineering|POE', 'Honors Digital Electronics': 'Digital Electronics', 'Honors Civil Engineering and Architecture': 'Civil Engineering Architecture', 'Honors Aerospace Engineering': 'Aerospace Engineering', 'Computer Integrated Manufacturing': 'CIM', 'Engineering Capstone': 'Engineering Design Development|Capstone Engineering',
    'Principles of Biomedical Science': 'Principles Biomedical|PBS', 'Human Body Systems': 'HBS', 'Honors Medical Interventions': 'Medical Interventions', 'Honors Biomedical Innovations': 'Biomedical Innovations|Biomedical Innovation', 'Two Dimensional Design': '2D Design|2D Art', 'AP 2-D Art and Design': 'AP Studio Art 2D|AP 2D Design', 'AP 3-D Art and Design': 'AP Studio Art 3D|AP 3D Design', 'AP Drawing': 'AP Studio Art Drawing|AP Art Drawing', 'Graphic Publications (Yearbook)': 'Yearbook|Graphic Publications', 'Sculpture and Ceramics': 'Ceramics Sculpture|Ceramics|Sculpture',
    'Concert Band': 'Band 1', 'Symphonic Band': 'Band 2', 'String Orchestra': 'Orchestra 1|Orchestra', 'Philharmonic Orchestra': 'Orchestra 2', 'Honors Chamber Orchestra': 'Orchestra 3|Chamber Orchestra', 'Concert Choir': 'Choir 1|Choir', 'Musical Theater': 'Intro Musical Theater', 'Algebra 1A': 'Algebra 1 A', 'Algebra 1B': 'Algebra 1 B', 'Integrated Math 1': 'Math 1|Secondary Math 1', 'Integrated Math 2': 'Math 2|Secondary Math 2', 'Integrated Math 3': 'Math 3|Secondary Math 3', Precalculus: 'Math Analysis|Precalculus Trigonometry', Trigonometry: 'Trigonometry Functions', Statistics: 'Probability Statistics',
    'French 1': 'French 1B', 'Spanish 1': 'Spanish 1B', 'Mandarin 1': 'Mandarin 1B', 'Student Leadership': 'Leadership|ASB|Leadership ASB', 'Student Assistant': 'Teacher Assistant|TA|Office Assistant|Library Assistant', 'Economics of Business Ownership': 'Economics Business', 'Intro to Criminal Justice': 'Criminal Justice', 'Nursing Careers': 'CNA', 'Emergency Medical Responder': 'EMR', 'ELD 1': 'ELD Level 1', 'ELD 2': 'ELD Level 2', 'ELD 3': 'ELD Level 3', 'ELD 4': 'ELD Level 4', 'Honors U.S. Government (We the People)': 'We the People', 'Personal Finance': 'Personal Financial Literacy', 'Animation and Motion Graphics': 'Animation Motion Graphics 1', 'Intro to Health Careers': 'Health Careers',
    'Contemporary Issues through Science Fiction': 'Science Fiction', 'Podcasting and Storytelling': 'Podcasting', 'Cybersecurity and ICT Essentials': 'Cybersecurity ICT', 'Internet Engineering 1': 'Cisco CCNA', 'Drawing 1': 'Drawing|Art 1|Studio Art', 'Drama 1': 'Drama', 'Video Production 1': 'Video Production', 'Guitar 1': 'Guitar', 'Culinary Arts': 'Culinary', 'Anatomy and Physiology': 'Anatomy|Human Anatomy Physiology',
  };
  const TITLES = Object.values(COURSES).filter(c => !c.sport && !/^(Other |Another |Not sure)/.test(c.name) && c.name !== 'PE, any class (one semester)').flatMap(c => [c.name, ...(ALSO[c.name] || '').split('|').filter(Boolean)].map(t => ({ c, w: words(t) })));
  const digits = l => l.filter(w => /\d/.test(w)).join();
  const same = (a, b) => a === b ? 1 : a.length > 2 && b.length > 2 && !/\d/.test(a + b) && (a.startsWith(b) || b.startsWith(a)) ? .9 : 0;
  // The class a title stands for, and how sure that is, from 0 to 1.
  function match(title, area = '') {
    const w = words(title), honors = /\(hp\)/i.test(title) || w.includes('honors'), sai = /\b(sai|sdc|rsp|spec(ial)?\.? ed)\b/i.test(title); if (!w.length) return { score: 0 };
    let best = { score: 0 }, next = 0;
    for (const { c, w: x } of TITLES) {
      if (sai !== (c.group === 'Special education') || w.includes('ap') !== x.includes('ap')) continue;
      const left = x.filter(t => t !== 'honors'), mine = w.filter(t => t !== 'honors' && !(sai && /^([1-4]|9|1[0-2])$/.test(t))); let hit = 0, over = 0; const used = new Set();
      for (const a of mine) { let top = 0, at = -1; left.forEach((b, i) => { const s = used.has(i) ? 0 : same(a, b); if (s > top) { top = s; at = i; } }); if (at >= 0) { used.add(at); hit += top; } else over++; }
      let s = mine.length + left.length ? 2 * hit / (mine.length + left.length) : 0;
      if (digits(mine) !== digits(left)) s *= digits(mine) && digits(left) ? .3 : .75;
      if (x.includes('ap') && over) s -= .15; // AP Comparative Government is not AP Government
      if (!x.includes('ap')) { const top = /Honors/.test(c.name); if (top && !honors) s -= .2; else if (!top && honors) s -= .06; if (w.includes('honors') && !/Honors|Advanced/.test(c.name)) s -= .12; }
      if (area && c.area) s += area === c.area ? .02 : -.05;
      if (s > best.score) { if (best.course !== c.name) next = best.score; best = { course: c.name, score: s, up: /Honors/.test(c.name) && !honors }; } else if (c.name !== best.course && s > next) next = s;
    }
    if (best.score < .8 && w.includes('pe') && !w.includes('exemption')) return { course: 'PE, any class (full year)', score: .9, sure: true };
    return { ...best, sure: best.score >= .8 && best.score - next > .02 && !best.up };
  }
  // When no class here fits, UC's letter next to the class says what it counts as.
  function kindOf(title, area) {
    const w = words(title), n = (w.find(x => /^[1-4]$/.test(x)) || '1');
    if (!area && w.includes('english')) area = 'B'; if (w.includes('ap') || !area) return w.includes('pe') ? 'PE, any class (full year)' : area === 'B' ? 'Other English class' : area ? byArea(area, n, w) : "Other class that is not on UC's list";
    return byArea(area, n, w);
  }
  const byArea = (a, n, w) => ({ A: w.includes('us') || w.includes('american') ? 'Other U.S. history class' : 'Other world history class', B: 'Other English class', C: 'Other math class above Algebra 2', D: w.includes('physics') ? 'Other physics class' : 'Other earth, environmental or combined science class', E: 'Another language, level ' + n, F: w.includes('dance') ? 'Other dance class' : w.some(x => /^(band|choir|orchestra|music|ensemble|guitar|piano)$/.test(x)) ? 'Other music class' : w.some(x => /^(theater|drama|acting)$/.test(x)) ? 'Other theater class' : 'Other art, music or drama class' }[a] || "Other elective that is on UC's list as G");
  const SEASON = [['Marching band or color guard', /march|color ?guard|irish guard/i], ['Fall sport', /foot|cross ?country|\bxc\b|girls'? (golf|tennis|volley)|water ?polo|sideline|^(?!.*(comp|stunt)).*cheer/i], ['Winter sport', /basket|soccer|wrest|comp\w* cheer|dance/i], ['Spring sport', /badminton|base ?ball|soft ?ball|beach|div(e|ing)|swim|golf|lacrosse|stunt|tennis|track|volley/i]];

  // ---------- the words on the page ----------
  // pages: [{ width, items: [{ x, y, w, s }] }], y counted from the bottom, as in the PDF
  function lines(items) { // words on one height are one line, left to right
    const out = [];
    for (const i of [...items].sort((a, b) => b.y - a.y || a.x - b.x)) { const l = out.at(-1); if (l && Math.abs(l.y - i.y) < 2.5) l.items.push(i); else out.push({ y: i.y, items: [i] }); }
    for (const l of out) { l.items.sort((a, b) => a.x - b.x); l.text = join(l.items); l.x = l.items[0].x; }
    return out;
  }
  const join = l => l.reduce((t, i, k) => t + (k && i.x - (l[k - 1].x + l[k - 1].w) > .8 && !/\s$/.test(t) ? ' ' : '') + i.s, '').replace(/\s+/g, ' ').trim();
  const MARK = /^(?:([ABCDF])[+-]?|CR|NC|NM|P|NP|W ?\/? ?F|WF|W|I|INC|IP|NG)$/i;
  const letter = m => { const t = (m || '').toUpperCase().replace(/ /g, ''); return /^[ABCDF][+-]?$/.test(t) ? t[0] : /^W\/?F$/.test(t) ? 'F' : ''; };
  const tidy = t => t.replace(/\s*\((?:P|HP|CP|Sem)\)/gi, '').replace(/\s+R$/, '').replace(/\s+/g, ' ').trim();
  const isHome = s => /^(dublin high|emerald high|valley high|dublin unified|dusd)\b/i.test(s) && !/,\s*(?!CA\b)[A-Z]{2}\b/.test(s);

  function readTranscript(pages) {
    const rows = [], now = []; let school = '', year = '', grade = 0, term = 0, mode = 'done', row = null, last = null;
    for (const p of pages) {
      const heads = lines(p.items).filter(l => l.items.some(i => /^Course\b/.test(i.s)) && /\bMark\b/.test(l.text)).flatMap(l => l.items.filter(i => /^Course\b/.test(i.s)).map(i => i.x));
      const xs = [...new Set(heads.map(Math.round))].sort((a, b) => a - b).filter((x, i, a) => !i || x - a[i - 1] > 60); if (!xs.length) { if (!p.items.some(i => /^In-? ?Progress/i.test(i.s))) continue; xs.push(Math.round(p.width * .044)); }
      const gaps = xs.slice(1).map((x, i) => x - xs[i]), step = gaps.length ? Math.min(...gaps) : p.width * .307, starts = []; for (let x = xs[0]; x < p.width - 60; x += step) starts.push(x); while (starts[0] - step > 0) starts.unshift(starts[0] - step);
      const cols = starts.map(() => []); for (const i of p.items) { let k = starts.findLastIndex(x => i.x >= x - 12); cols[Math.max(0, k)].push(i); }
      cols.forEach((items, k) => {
        const all = lines(items); let markX = starts[k] + step * .585; row = null;
        all.forEach((l, n) => {
          if (/^Course\b.*\bMark\b/.test(l.text)) { markX = l.items.find(i => /^Mark\b/.test(i.s))?.x ?? markX; let t = '', found = ''; for (let j = n - 1; j >= 0 && j > n - 4 && !/^Credit:|College Code|\d\.\d/.test(all[j].text); j--) { t = all[j].text + ' ' + t; if (/^#?\d{4,}\s/.test(all[j].text)) { found = t.replace(/^#?\d+\s+/, ''); break; } if (!found && /school|academy|college|\bhigh\b|universit/i.test(all[j].text)) found = t; } if (found) school = found.trim(); mode = 'done'; row = null; return; }
          const y = l.text.match(/(20\d\d) ?- ?(20\d\d) Grade:? ?(\d\d?)/); if (y) { year = y[1]; grade = +y[3]; const t = l.text.match(/\b(?:Term|Semester|Sem|Trimester|Quarter) ?(\d)/i); term = t ? +t[1] : /summer/i.test(l.text) ? 6 : 0; mode = 'done'; row = null; return; }
          if (/^In-? ?Progress Courses/i.test(l.text)) { mode = 'now'; row = null; return; }
          if (/^(Credit Summary|Comments|High School Earned|GPA Summary|Official's Signature)/i.test(l.text)) { mode = 'off'; row = null; return; }
          if (mode === 'off') return;
          const code = l.text.match(/College Code: ?([A-G])/i); if (code) { if (last) last.area = code[1].toUpperCase(); row = null; return; }
          if (/^Credit: ?[\d.]|^U\/W GPA/.test(l.text)) { row = null; return; }
          const left = l.items.filter(i => i.x < (mode === 'now' ? starts[k] + step * .82 : markX - 6)), right = l.items.filter(i => !left.includes(i)), name = join(left), m = name.match(/^([A-Z]{0,3}\d[\w-]*)\s+(\S.*)$/);
          const nums = join(right).split(' ').filter(Boolean);
          if (m && mode === 'now') { row = last = { title: m[2], area: '', cr: parseFloat(nums.at(-1)) || 0, x: left[0].x }; now.push(row); return; }
          if (m && year && MARK.test(nums[0] || '')) { row = last = { title: m[2], area: '', mark: nums[0], cr: nums.length > 1 ? parseFloat(nums.at(-1)) || 0 : 0, school, year, grade, term, x: left[0].x }; rows.push(row); return; }
          if (row && name && !right.length && Math.abs(left[0].x - row.x) < 4) row.title += (/[-/]$/.test(row.title) ? '' : ' ') + name; // a long title goes on in the next line
          else if (row && name) row = null;
        });
      });
    }
    return { rows, now };
  }

  function readReport(pages) {
    const out = [];
    for (const p of pages) {
      const all = lines(p.items), h = all.findIndex(l => /^Course\b/.test(l.text) && /\bTask\b/.test(l.text)); if (h < 0) continue;
      const taskX = all[h].items.find(i => /^Task\b/.test(i.s)).x, cols = all[h].items.filter(i => i.x > taskX + 30).map(i => ({ x: i.x + i.w / 2, name: i.s })); let from = h + 1;
      for (; from < all.length && !all[from].items.some(i => i.x < taskX - 40); from++) for (const i of all[from].items) { const c = near(cols, i); if (c) c.name += /^\d|^S\d/.test(i.s) ? ' ' + i.s : i.s; }
      let row = null;
      for (const l of all.slice(from)) {
        const left = join(l.items.filter(i => i.x < taskX - 6)), mid = join(l.items.filter(i => i.x >= taskX - 6 && i.x < (cols[0]?.x ?? 1e4) - 30)), m = left.match(/^(?:\d+\) ?)?([A-Z]{0,3}\d[\w-]*)\s+(\S.*)$/);
        if (m) out.push(row = { title: m[2], cells: [] }); else if (left && row && !/\]\s*$/.test(row.title) && l.x < 60) row.title += ' ' + left; else if (left) { row = null; continue; }
        if (row) for (const i of l.items) if (i.x > taskX + 30 && MARK.test(i.s.trim())) { const c = near(cols, i); if (c) row.cells.push({ col: c.name.replace(/\s+/g, ' '), task: mid, mark: i.s.trim() }); }
      }
    }
    return out.map(r => ({ ...r, title: r.title.replace(/\s*\[.*$/, '') }));
  }
  const near = (cols, i) => cols.map(c => [Math.abs(c.x - i.x - i.w / 2), c]).sort((a, b) => a[0] - b[0]).filter(([d]) => d < 28)[0]?.[1];

  // ---------- from lines on paper to classes on this site ----------
  const PART = /[,:-]?\s*\b(?:part|semester|sem|term)\s*([12]|i{1,2}|a|b|one|two)\s*$/i;
  const HALF = /(?:\s|(?<=\d))([AB])\s*$/, halfOf = (t, home) => (t.match(PART) || (/comp\w*\.? ?sci|computer|\bCSA?\b/i.test(t) || home && /algebra|\balg/i.test(t) ? null : t.match(home ? /\s([AB])\s*$/ : HALF)) || [])[1]; // "Geometry B" is the second half of Geometry, but AP Computer Science A isn't half of anything
  function place(title, area, home, college) { // which class is it, and does the student have to look at it?
    const name = tidy(title), hp = /\(hp\)/i.test(title) ? ' (HP)' : '', base = college || !halfOf(name, home) ? name : name.replace(PART, '').replace(home ? /\s[AB]\s*$/ : HALF, '').trim(), m = match(base + hp, area);
    if (college && /^(English|Integrated|AP |ELD)/.test(m.course)) m.sure = false; // Las Positas English 1A is not 9th grade English
    if (!m.sure && m.up && m.score > .7 && area !== 'D') return { course: m.course, title: name, base, check: true };
    if (m.sure) return { course: m.course, title: name, base, check: m.score < .86 || !!college || !!hp && !/^AP |Honors/.test(m.course) && !COURSES[m.course].ucHonors };
    return { course: kindOf(base, area), title: name, base, as: base.slice(0, 60), check: true };
  }
  const early = x => { const c = COURSES[x.course]; return !x.as && 'CE'.includes(c.area || '-') && c.subj !== 'cs'; }; // what counts from middle school
  function build(files, today = new Date()) {
    const list = [], skipped = [], dropped = [], seen = new Set(), rowsSeen = {}; let grade = 0, total = 0, kind = '', tentative = false;
    const thisYear = today.getFullYear() - (today.getMonth() < 7 ? 1 : 0);
    const put = (x, half, mark, more = {}) => { // both semesters of one class become one line
      const c = COURSES[x.course], slot = c.semester || x.from === 'college' ? 's1' : half === 2 ? 's2' : 's1';
      let e = list.find(o => o.course === x.course && o.when === x.when && (o.from || '') === (x.from || '') && (o.as || '') === (x.as || '') && !(o.done || {})[slot] && !(c.semester && o.done?.s1));
      const again = !e && x.join && list.find(o => o.course === x.course && o.when === x.when && (o.from || '') === (x.from || '') && (o.as || '') === (x.as || '') && !c.semester); if (again) { again[slot] = mark || again[slot]; if (x.from !== 'old') again.cr = Math.min(10, (again.cr || 0) + (x.cr || 0)); return again; } // quarters and trimesters: the last mark of a semester stands
      if (!e && c.semester && x.from && list.some(o => o.course === x.course && o.when === x.when && o.from === x.from && o.title === x.title)) return put({ ...x, course: "Other elective that is on UC's list as G", as: x.title.slice(0, 60), check: true }, half, mark); // a full year somewhere else of what is one semester here
      if (!e) { e = { course: x.course, when: x.when, s1: '', s2: '', ...(x.as ? { as: x.as } : {}), ...(x.from ? { from: x.from } : {}), title: x.title, check: x.check, done: {} }; list.push(e); }
      e[slot] = mark; e.done[slot] = true; if (!e.title.split(' and ').includes(x.title) && !PART.test(x.title)) e.title += ' and ' + x.title; if (x.from && x.from !== 'old') e.cr = Math.min(10, (e.cr || 0) + (x.cr || 0)); Object.assign(e, more); return e;
    };
    const texts = files.map(pages => [pages, pages.map(p => lines(p.items).map(l => l.text).join('\n')).join('\n')]).map(([p, t]) => [p, t, /\bCourse\b.*\bMark\b/.test(t) && /20\d\d ?- ?20\d\d Grade/.test(t) || /In-? ?Progress Courses/i.test(t)]).sort((a, b) => b[2] - a[2]); // transcripts first
    for (const [pages, text, full] of texts) {
      if (seen.has(text)) continue; seen.add(text); const g = +(text.match(/\bGrade: ?(\d\d?)\b/) || [])[1] || 0;
      if (full) {
        const t = readTranscript(pages); if (!t.rows.length && !t.now.length) continue; const isR = r => /\sR\s*$/.test(r.title); t.rows = [...t.rows.filter(r => !isR(r)), ...t.rows.filter(isR)]; // made-up classes ("English 1 R") after the first try
        const mine = {}, fresh = t.rows.filter(r => { const k = [r.title, r.year, r.grade, r.term, r.school, r.mark, r.cr].join('|'); mine[k] = (mine[k] || 0) + 1; return mine[k] > (rowsSeen[k] || 0); }); for (const k in mine) rowsSeen[k] = Math.max(rowsSeen[k] || 0, mine[k]); // last year's transcript next to this year's
        kind ||= 'transcript'; const top = Math.max(0, ...t.rows.map(r => r.grade)); grade = Math.max(grade, g || top);
        const tot = text.match(/Total Credits\s+([\d.]+)/); if (tot) total = Math.max(total, parseFloat(tot[1]));
        const homeYears = new Set([...t.rows.filter(r => isHome(r.school)).map(r => r.year), ...(t.now.length ? [String(thisYear)] : [])]);
        const lastTerm = {}; for (const r of t.rows) (lastTerm[r.year + r.school] ??= new Set()).add(r.term);
        for (const r of fresh) {
          const terms = [...lastTerm[r.year + r.school]].filter(k => k < 5), small = !isHome(r.school) && terms.includes(1) && Math.max(...terms) < 3, thirds = !isHome(r.school) && terms.length > 2 && terms.includes(1); // a school that counts two semesters, not four quarters
          const summer = r.term > 4, half = small ? r.term : r.term > 2 ? 2 : 1, middle = r.grade < 9 && !(r.grade === 8 && summer), home = middle || isHome(r.school);
          if (/exempt|\bPE\b.*\bcr\b/i.test(r.title) && /^(CR|P)$/i.test(r.mark)) { const s = SEASON.find(([, re]) => re.test(r.title.replace(/.*exempt\w*/i, '')))?.[0] || (half === 1 ? 'Fall sport' : 'Spring sport'); list.push({ course: s, when: String(r.grade), s1: 'P', s2: '', title: tidy(r.title), check: false, done: { s1: true } }); continue; }
          if (r.grade < 7) continue; const college = !home && /college|universit/i.test(r.school) && !/high|academy|prep/i.test(r.school), mark = letter(r.mark) || (/^(P|CR)$/i.test(r.mark) && r.cr ? 'P' : '');
          if (!mark && /^(W|NC|NM|NP|NG)$/i.test(r.mark)) { dropped.push(`${tidy(r.title)} (${r.mark.toUpperCase()})`); continue; } // no grade and no credit
          let x = place(r.title, r.area, home, college); if (thirds) x.join = true; const when = middle ? 'ms' : (summer ? 's' : '') + r.grade;
          if (middle) { if (!early(x)) { if (!skipped.includes(x.title)) skipped.push(x.title); continue; } }
          const crowd = t.rows.filter(o => o.year === r.year && o.school === r.school && o.term === r.term).length;
          const from = home ? '' : college ? 'college' : !summer && (!homeYears.has(r.year) || crowd > 3) ? 'old' : 'hs', part = !college && halfOf(tidy(r.title), home);
          let h = part ? /^(2|ii|b|two)$/i.test(part) ? 2 : 1 : half;
          if (summer && !part) { const was = list.filter(o => o.course === x.course && o.when !== when && ORDER[o.when] < ORDER[when]).at(-1), bad = was ? ['F', 'D'].map(g => [1, 2].filter(k => was['s' + k] === g)).find(l => l.length) || [] : [], here = list.find(o => o.course === x.course && o.when === when && (o.from || '') === from); h = here ? (here.done.s1 ? 2 : 1) : bad.length === 1 ? bad[0] : 1; } // one summer term is the semester that went wrong, or else the first
          if (!summer && !part && h === 2 && isR(r) && list.some(o => o.course === x.course && o.done.s1 && !o.from && ORDER[o.when] <= ORDER[when] && /[DF]/.test(o.s1) && !/[DF]/.test(o.s2))) h = 1; // failed in fall, made up the same spring
          put({ ...x, when, from, cr: r.cr >= 10 ? 10 : r.cr >= 2.5 ? 5 : 0, ...(from && x.base !== x.course ? { as: x.base.slice(0, 60) } : {}) }, h, mark);
          if (r.cr >= 10 && (summer || !home) && !college && !COURSES[x.course].semester && !COURSES[x.course].twoPeriods) put({ ...x, when, from, cr: 0, ...(from && x.base !== x.course ? { as: x.base.slice(0, 60) } : {}) }, 3 - h, mark); // a whole year on one line
        }
        const now = g || top || 9, when = now < 9 ? 'ms' : String(now);
        const nows = {}; for (const r of t.now) { // classes being taken: no grade yet
          const x = place(r.title, r.area, true); if (when === 'ms' && !early(x)) { if (!skipped.includes(x.title)) skipped.push(x.title); continue; }
          if (x.course === 'PE, any class (full year)' && r.cr === 5) x.course = 'PE, any class (one semester)';
          const nth = nows[x.title] = (nows[x.title] || 0) + 1, more = COURSES[x.course].repeatable;
          if (list.filter(o => o.when === when && !o.from && (o.title.split(' and ').includes(x.title) || !more && o.course === x.course && !o.as && !x.as)).length < (more ? nth : 1)) list.push({ course: x.course, when, s1: '', s2: '', ...(x.as ? { as: x.as } : {}), title: x.title, check: x.check, done: {}, now: true });
        }
        // Semester 2 made up in a later school year stands under semester 1 there. Move it to the half that went wrong.
        for (const e of list) { const c = COURSES[e.course], one = e.done.s1 !== e.done.s2; if (e.from && (e.from !== 'hs' || halfOf(e.title)) || e.when === 'ms' || !one || c.semester || c.repeatable || t.now.some(r => tidy(r.title) === e.title) || /^s/.test(e.when)) continue;
          const was = list.filter(o => o !== e && o.course === e.course && (ORDER[o.when] < ORDER[e.when] || o.when === e.when && o.done.s1 && o.done.s2)).at(-1), bad = was ? ['F', 'D'].map(g => [1, 2].filter(k => was['s' + k] === g)).find(l => l.length) || [] : [], at = e.done.s1 ? 1 : 2; if (bad.length === 1 && bad[0] !== at) { e['s' + bad[0]] = e['s' + at]; e['s' + at] = ''; } }
      } else if (/Report Card|Grade Report/i.test(text) && /\bTask\b/.test(text)) {
        const rows = readReport(pages); if (!rows.length) continue; kind ||= 'report';
        const y = +(text.match(/(20\d\d) ?- ?20\d\d/) || [])[1] || thisYear, then = g || 9, whenG = then < 9 ? 'ms' : String(then), claimed = new Set(); grade = Math.max(grade, Math.min(12, then + Math.max(0, thisYear - y)));
        for (const r of rows) {
          const x = place(r.title, '', true), c = COURSES[x.course];
          if (whenG === 'ms' && !early(x)) { if (!skipped.includes(x.title)) skipped.push(x.title); continue; }
          let e = list.find(o => o.when === whenG && !o.from && !claimed.has(o) && o.title.split(' and ').includes(x.title)) || list.find(o => o.course === x.course && o.when === whenG && !o.from && !claimed.has(o) && (o.as || '') === (x.as || '') && (!c.repeatable || !o.done?.s1)); if (!e) { e = { course: x.course, when: whenG, s1: '', s2: '', ...(x.as ? { as: x.as } : {}), title: x.title, check: x.check, done: {} }; list.push(e); } claimed.add(e); e.done ??= {};
          for (const h of [1, 2]) {
            const slot = c.semester ? 's1' : 's' + h, sem = r.cells.filter(k => !/exam/i.test(k.col + k.task) && new RegExp(`^(?:semester|sem|s) ?${h}|final ${h}`, 'i').test(k.col)), firm = sem.filter(k => !/progress/i.test(k.task)).at(-1), soft = sem.at(-1) || r.cells.filter(k => new RegExp(h === 1 ? '^(?:q|quarter|term) ?[12]' : '^(?:q|quarter|term) ?[34]', 'i').test(k.col)).at(-1);
            if (firm && letter(firm.mark)) { if (!e[slot]) e[slot] = letter(firm.mark); e.done[slot] = true; }
            else if (soft && letter(soft.mark) && !e[slot]) { (e.soft ??= {})[slot] = letter(soft.mark); tentative = true; }
          }
        }
      }
    }
    // Half of French 1A and half of 1B: one level spread over two middle school years.
    for (const e of list.filter(o => /\b1 ?A\b/i.test(o.title) && COURSES[o.course].grad === 'lang')) { const b = list.find(o => o !== e && o.course === e.course && /\b1 ?B\b/i.test(o.title)); e.s1 = e.s2 || e.s1; e.s2 = ''; if (b && b.when === e.when) { e.s2 = b.s2 || b.s1; list.splice(list.indexOf(b), 1); e.title += ' and ' + b.title; } }
    for (const e of list) if (e.soft) { for (const k of ['s1', 's2']) if (e[k]) delete e.soft[k]; if (!e.soft.s1 && !e.soft.s2) delete e.soft; } tentative = list.some(e => e.soft); // a final grade beats a progress grade
    list.forEach(e => delete e.done); list.sort((a, b) => ORDER[a.when] - ORDER[b.when]);
    return { kind, grade: Math.min(12, Math.max(9, grade || 9)), list, skipped, dropped, total, tentative, both: texts.some(t => t[2]) && texts.some(t => !t[2]) };
  }
  return { build, match, words, lines, readTranscript, readReport };
})();
if (typeof module !== 'undefined') module.exports = TRANSCRIPT;
