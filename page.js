{
const $ = id => document.getElementById(id), KEY = 'on-track-v1';
// Motion follows the device's own setting until the student picks for themselves.
const calm = () => document.documentElement.classList.contains('still');
function motion(on) {
  document.documentElement.classList.toggle('still', !on);
  document.querySelectorAll('[data-motion]').forEach(b => { b.textContent = on ? 'Pause motion' : 'Turn on motion'; });
}
{ let pick = null; try { pick = localStorage.getItem('on-track-motion'); } catch {}
  motion(pick ? pick === 'on' : !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches); }
const LABEL = Object.fromEntries(WHENS);
const SAMPLE = { grade: 10, sample: true, step: 'result', list: [
  ['Algebra 1', 'ms', 'A', 'A'], ['English 1', '9', 'A', 'B'], ['Geometry', '9', 'B', 'D'], ['Biology', '9', 'B', 'A'], ['Freshman PE', '9', 'A', 'A'], ['Contemporary Health', '9', 'A', 'A'], ['Spanish 1', '9', 'B', 'B'], ['Drawing 1', '9', 'A', 'A'],
  ['English 2', '10', 'A', ''], ['AP World History', '10', 'B', ''], ['Algebra 2', '10', 'B', ''], ['Chemistry', '10', 'C', ''], ['Spanish 2', '10', 'B', ''], ['Computer Science Essentials', '10', 'A', ''],
].map(([course, when, s1, s2]) => ({ course, when, s1, s2 })) };

// Classes offered as one-tap buttons. Everything else is in the search box.
const TAP = {
  ms: 'Integrated Math 1|Integrated Math 2|Algebra 1|Geometry|Spanish 1|Spanish 2|French 1|Mandarin 1|Mandarin 2',
  9: 'English 1|English 1 Advanced|Algebra 1|Geometry|Algebra 2|Biology|AP Human Geography|Spanish 1|Spanish 2|French 1|Mandarin 1|American Sign Language 1|Drawing 1|Concert Band|Concert Choir|Drama 1|Dance 1|Video Production 1|Freshman PE|Contemporary Health|Computer Science Essentials|Intro to Engineering Design|AVID 9',
  10: 'English 2|English 2 Advanced|Geometry|Algebra 2|Advanced Algebra 2|Precalculus|Chemistry|Honors Chemistry|Biology|World History|AP World History|Spanish 2|Spanish 3|French 2|Mandarin 2|American Sign Language 2|Drawing 1|Concert Band|Drama 1|Video Production 1|PE, any class (full year)|Contemporary Health|Computer Science Essentials|AP Computer Science Principles|AP Seminar',
  11: 'English 3|English 3 Honors|AP English Language|Algebra 2|Precalculus|AP Precalculus|AP Statistics|AP Calculus AB|AP Calculus BC|Physics in the Universe|Honors Physics|AP Chemistry|AP Biology|AP Environmental Science|U.S. History|AP U.S. History|AP Psychology|Spanish 3|Spanish 4 Honors|French 3|Mandarin 3|American Sign Language 3|PE, any class (full year)|AP Computer Science A|AP Research',
  12: 'Expository Writing|AP English Literature|Creative Writing|Film as Literature|Statistics|AP Statistics|Calculus|AP Calculus AB|AP Calculus BC|Honors Physics|AP Biology|AP Environmental Science|Anatomy and Physiology|Civics|AP Government and Politics|Economics|AP Macroeconomics|AP Microeconomics|Spanish 4 Honors|AP Spanish Language|French 4 Honors|Mandarin 4 Honors|PE, any class (full year)|AP Computer Science A|Personal Finance',
};
// One small picture per subject.
const ICON = {
  'English': '<path d="M14 7C11 4 6 4 3 5v17c3-1 8-1 11 2 3-3 8-3 11-2V5c-3-1-8-1-11 2Z" fill="#fff"/><path d="M14 7v17M7 10l3 .7M7 14l3 .7M21 10l-3 .7M21 14l-3 .7"/>',
  'Math': '<path d="M4 24V4l20 20Z" fill="#ffc928"/><path d="M9.5 18.500v-5l5 5Z" fill="#fff"/>',
  'Science': '<path d="M11 4v7L4 22c-1 2 0 3 2 3h16c2 0 3-1 2-3l-7-11V4" fill="#fff"/><path d="M8 17h12l3.5 5.500c.6 1 0 2-1.5 2H6c-1.5 0-2-1-1.5-2Z" fill="#8ed08a" stroke="none"/><path d="M9 4h10M11 4v7L4 22c-1 2 0 3 2 3h16c2 0 3-1 2-3l-7-11V4"/>',
  'Social studies': '<circle cx="14" cy="14" r="10.5" fill="#9fd4ff"/><path d="M3.5 14h21M14 3.500c-7 6-7 15 0 21M14 3.500c7 6 7 15 0 21"/>',
  'World language': '<path d="M3 6c0-1 1-2 2-2h18c1 0 2 1 2 2v12c0 1-1 2-2 2H13l-6 5v-5H5c-1 0-2-1-2-2Z" fill="#fff"/><path d="M8 10h12M8 14.500h8"/>',
  'Arts': '<path d="M14 3.500C7 3.5 3 8.5 3 14s4 10.5 10 10.500c3 0 3-2 2-3.5-1.5-2.5 0-4 2.5-4H21c3 0 4-2 4-4.500C25 7 20 3.5 14 3.500Z" fill="#fff"/><g stroke="none"><circle cx="9" cy="11" r="2" fill="#bd3d26"/><circle cx="14.5" cy="8" r="2" fill="#ffc928"/><circle cx="20" cy="11" r="2" fill="#3f8fd0"/><circle cx="8" cy="17" r="2" fill="#4c9a4a"/></g>',
  'PE and health': '<path d="M14 24.500C6 19 3 14.5 3 10.5 3 7 5.5 4.5 8.5 4.500c2.5 0 4.5 1.5 5.5 3.5 1-2 3-3.5 5.5-3.5 3 0 5.5 2.5 5.5 6 0 4-3 8.5-11 14Z" fill="#f0826d"/><path d="M4 14h5l2-4 4 7 2-3h7"/>',
  'Computer science and engineering': '<rect x="3" y="4" width="22" height="15" rx="2" fill="#9fd4ff"/><path d="M9 24.500h10M14 19v5M11 9l-3 2.7 3 2.700M17 9l3 2.7-3 2.7"/>',
  'Other electives': '<path d="m14 3 3.3 7 7.7 1-5.6 5.200L20.8 24 14 20.2 7.2 24l1.4-7.800L3 11l7.7-1Z" fill="#ffc928"/>',
};
ICON['Special education'] = ICON['Other electives'];
const CAP = '<g class="body"><path d="M31-6 55 3 31 12 7 3Z" fill="#12233f" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/><path d="M52 4v9" stroke="#fff" stroke-width="2"/><circle cx="52" cy="15" r="2.5" fill="#fff"/></g>';
const SPORTS = ['Fall sport', 'Winter sport', 'Spring sport', 'Marching band or color guard'];
const tapFor = when => TAP[when].split('|').concat(when === '10' || when === '11' ? SPORTS : []);
// Classes that can be added together in one tap
const USUAL = { 9: ['English 1', 'Biology', 'Freshman PE', 'Contemporary Health'], 10: ['English 2', 'World History', 'Chemistry', 'PE, any class (full year)'], 11: ['English 3', 'U.S. History'], 12: ['Civics', 'Economics'] };
const LOOK = window.LOOK || {}; // an optional richer look can swap the drawings (see stadium.js)
const ART = { runner: `<svg class="runner" viewBox="0 0 64 60" aria-hidden="true"><g class="a"><path class="leg" d="M26 40v13"/><path class="shoe" d="M25 55h7"/></g><g class="b"><path class="leg" d="M36 40v13"/><path class="shoe" d="M35 55h7"/></g><g class="body"><circle cx="31" cy="25" r="18" fill="#ffc928" stroke="#12233f" stroke-width="2"/><path d="M14.5 18 4 13l3 6-5 4 11.5 0Z" fill="#fff" stroke="#12233f" stroke-width="1.5" stroke-linejoin="round"/><path d="M14.4 18Q31 11 47.6 18L48.9 23.500Q31 16.5 13.1 23.500Z" fill="#fff" stroke="#12233f" stroke-width="1.5"/><g class="eye" fill="#12233f"><ellipse cx="34.5" cy="28" rx="2.3" ry="3.2"/><ellipse cx="43" cy="28" rx="2.3" ry="3.2"/></g><path d="M34 34.500q4.5 4 9 0" fill="none" stroke="#12233f" stroke-width="2" stroke-linecap="round"/></g></svg>`,
  hurdle: '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M5 25V8M21 25V8M2 25h6M18 25h6" stroke="var(--h,#fff)" stroke-width="2.5" fill="none" stroke-linecap="round"/><rect x="1.5" y="3" width="23" height="7" rx="2" fill="#fff" stroke="#12233f" stroke-width="1.5"/><path d="M7 3.500v6M13 3.500v6M19 3.500v6" stroke="#12233f" stroke-width="3"/></svg>', ...LOOK.art };

// ---------- sound: made in code, off until the student turns it on ----------
let loud = false, audio = null; try { loud = localStorage.getItem('on-track-sound') === 'on'; } catch {}
const SPEAKER = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4.500v-15L8 9Z" fill="currentColor"/><path d="${on ? 'M16.5 8.500q3 3.500 0 7M19 6q5 6 0 12' : 'm16.5 9.500 5 5m0-5-5 5'}"/></svg>`;
const nameSound = () => document.querySelectorAll('[data-sound]').forEach(b => { b.innerHTML = `${SPEAKER(loud)}<span>Turn sound ${loud ? 'off' : 'on'}</span>`; });
let played = false; // so one press never makes two sounds
function sound(kind) {
  played = true; if (!loud || !audio) return; const t = audio.currentTime; // audio only exists after a tap, so nothing ever plays by itself
  const out = (vol, len, at = 0) => { const g = audio.createGain(); g.gain.setValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(.0001, t + at + len); g.connect(audio.destination); return g; };
  const note = (hz, vol, len, at = 0, type = 'triangle', to = hz) => { const o = audio.createOscillator(); o.type = type; o.frequency.setValueAtTime(hz, t + at); o.frequency.exponentialRampToValueAtTime(to, t + at + len); o.connect(out(vol, len, at)); o.start(t + at); o.stop(t + at + len); };
  const hiss = (hz, vol, len, at = 0) => { const n = audio.createBufferSource(), size = Math.ceil(audio.sampleRate * len), b = audio.createBuffer(1, size, audio.sampleRate), d = b.getChannelData(0); for (let i = 0; i < size; i++) d[i] = Math.random() * 2 - 1; n.buffer = b; const f = audio.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = hz; n.connect(f); f.connect(out(vol, len, at)); n.start(t + at); };
  if (kind === 'tick') note(880, .13, .09, 0, 'triangle', 1320); // a class went in
  if (kind === 'tap') note(520, .1, .05, 0, 'triangle', 340); // any other press
  if (kind === 'hello') { note(523, .13, .16); note(784, .13, .26, .12); } // sound was just turned on
  if (kind === 'step') hiss(420, .12, .06);
  if (kind === 'stop') { note(330, .1, .16); note(247, .1, .22, .12); }
  if (kind === 'here') { note(523, .08, .14); note(659, .08, .2, .1); }
  if (kind === 'finish') { [523, 659, 784, 1047].forEach((hz, i) => note(hz, .11, .3, i * .12)); hiss(1100, .16, 1.8, .2); hiss(700, .12, 2.2, .3); }
}
const wakeAudio = () => { if (loud && !audio) try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { loud = false; nameSound(); try { localStorage.setItem('on-track-sound', 'off'); } catch {} toast('This browser can\'t play sound.'); } audio?.resume?.(); };
nameSound(); document.addEventListener('pointerdown', wakeAudio); document.addEventListener('keydown', wakeAudio);
document.querySelectorAll('[data-sound]').forEach(b => b.addEventListener('click', () => { loud = !loud; wakeAudio(); try { localStorage.setItem('on-track-sound', loud ? 'on' : 'off'); } catch {} nameSound(); sound('hello'); }));
// Every press clicks, unless it already made its own sound. Listening last means the button's own work is done.
document.addEventListener('click', e => { played = false; if (e.detail > 1 && Date.now() - go.when < 500) { e.preventDefault(); e.stopImmediatePropagation(); } }, true); // the second half of a double click must not press something on the next screen
document.addEventListener('click', e => { if (!played && e.target.closest?.('button,summary,a,input[type=radio],input[type=checkbox]')) sound('tap'); });
LOOK.sound = sound;

// A student can type a class name from any transcript, so it is never trusted: cleaned when saved, escaped when shown.
const clean = s => typeof s === 'string' ? s.replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2060-\u2069\ufeff]+/g, ' ').replace(/(^|\s)[\u200c\u200d]+|[\u200c\u200d]+(?=\s|$)/g, '$1').replace(/ +/g, ' ').trim().match(/^.{0,60}/su)[0].replace(/[\s\u200d]+$/, '') : ''; // never cuts a character in half
const esc = s => String(s).replace(/[&<>"'`]/g, c => `&#${c.charCodeAt(0)};`);
const nameOf = e => e.as || e.course;

// ---------- what the student entered ----------
const FILES = ['file', 'check'], ALONE = ['welcome', 'result', ...FILES]; // reading a transcript, and checking what was read
let got = null, cameFrom = ''; // what was read from a file, until the student says it is right
let state = load(), own = null, unsaved = false, editing = false, shown = { lap: 0, n: [0, 0, 0] };
function load() {
  try { // keep only what this version understands
    const s = JSON.parse(localStorage.getItem(KEY));
    if (s && Array.isArray(s.list)) {
      const list = s.list.slice(0, 200).filter(e => e && COURSES[e.course] && e.when in ORDER).map(e => {
        const c = COURSES[e.course], out = { course: e.course, when: e.when, s1: e.s1 in POINTS || e.s1 === 'P' ? e.s1 : '', s2: e.s2 in POINTS || e.s2 === 'P' && !c.sport ? e.s2 : '' };
        if (clean(e.as)) out.as = clean(e.as);
        return e.from === 'old' ? { ...out, from: 'old' } : ['hs', 'college'].includes(e.from) ? { ...out, from: e.from, cr: [5, 10].includes(e.cr) ? e.cr : 0 } : out;
      });
      const grade = [9, 10, 11, 12].includes(s.grade) ? s.grade : null;
      return { grade, sample: false, list, step: grade ? (typeof s.step === 'string' ? s.step : list.length ? 'result' : 'welcome') : list.length ? 'grade' : 'welcome' };
    }
  } catch {}
  return { grade: null, sample: false, list: [], step: 'welcome' };
}
function save() { if (!state.sample) try { if (!state.grade && !state.list.length) localStorage.removeItem(KEY); else localStorage.setItem(KEY, JSON.stringify({ grade: state.grade, list: state.list, step: editing || FILES.includes(state.step) && state.list.length ? 'result' : FILES.includes(state.step) ? 'grade' : state.step })); } catch { unsaved = true; } }
function warn() { if (!unsaved || warn.told || state.sample || !state.list.length || $('toast').firstChild) return; warn.told = true; toast('This browser isn\'t saving your classes. Closing the page clears them.', null, 8000); }
const rows = f => state.list.map((e, i) => [e, i]).filter(([e]) => f(e));
const summer = w => /^s\d/.test(w), isOut = e => e.from || summer(e.when);
const inYear = w => rows(e => w === 'out' ? isOut(e) : e.when === w && !e.from); // "out" is everything from summers and outside school
const ALT = 'Counselor approval first, 40 credits at most, 20 in one subject.';

// ---------- moving between screens ----------
function path() { // every screen for this student, in order. "9" picks classes, "9g" fills in grades.
  const out = ['grade'];
  if (state.grade) for (const w of ['ms', '9', '10', '11', '12']) { if (w !== 'ms' && +w > state.grade) break; out.push(w); if (inYear(w).length) out.push(w + 'g'); }
  if (state.grade) out.push('out');
  return out;
}
let at = 0, comeBack = null; // the place in the browser's history, and the year to return to after adding an outside class from it
const yearOf = step => step.replace(/g$/, '');
function go(step, dir = 'fwd', quiet) { // quiet: redraw only, for the browser's Back button or a change made in another tab
  const p = path(); if (step === 'check' && !got) step = 'file';
  if (FILES.includes(step)) editing = false; if (step === 'file' && !FILES.includes(state.step)) cameFrom = state.step;
  if (!editing && !ALONE.includes(step) && !p.includes(step)) step = p.includes(yearOf(step)) ? yearOf(step) : 'grade';
  if (step.endsWith('g') && !inYear(yearOf(step)).length) step = yearOf(step); // nothing left to grade
  let kept = '';
  if (state.step === 'out' && step !== 'out') { comeBack = null; if (draft) { if (ready()) { kept = `Added ${pending()}.`; keepDraft(); } else if (pending()) kept = `${pending()} isn't added yet. Finish it with your summer and outside classes.`; else draft = null; } }
  go.when = Date.now(); state.step = step; if (!editing && quiet !== 'tab') save();
  if (!quiet) try { at = go.used ? at + 1 : history.state?.n || 0; history[go.used ? 'pushState' : 'replaceState']({ step, editing, sample: state.sample, n: at, comeBack: step === 'out' ? comeBack : null }, ''); go.used = true; } catch {}
  $('welcome').hidden = step !== 'welcome'; $('result').hidden = step !== 'result'; $('quiz').hidden = ['welcome', 'result'].includes(step);
  $('toast').innerHTML = '';
  LOOK.view?.(step);
  let title;
  if (step === 'welcome') { $('begin').textContent = state.list.length ? 'See my result' : 'Enter classes by hand'; title = document.querySelector('#welcome h1'); }
  else if (step === 'result') { drawResult(true); title = $('verdict'); }
  else { drawStep(dir); title = $('step').querySelector('h1'); }
  if (quiet === 'tab') return;
  try { window.scrollTo(0, 0); } catch {}
  title?.focus({ preventScroll: true }); if (kept) toast(kept, null, 5000); warn();
}
function nextStep() {
  const s = state.step, w = yearOf(s); if (FILES.includes(s)) return 'result';
  if (s === 'out') return comeBack || 'result';
  if (s === w && inYear(w).length) return w + 'g';
  if (editing) return 'result';
  const p = path(); return p[p.indexOf(s) + 1] || 'result';
}
function prevStep() {
  const s = state.step; if (s === 'check') return 'file';
  if (s === 'file') return cameFrom && (cameFrom !== 'result' || state.list.length) ? cameFrom : state.list.length ? 'result' : 'welcome';
  if (editing) return s.endsWith('g') ? yearOf(s) : 'result';
  if (s === 'out' && comeBack) return comeBack;
  const p = path(); return p[p.indexOf(s) - 1] || 'welcome';
}
const short = w => w === 'ms' ? 'middle school' : w === 'out' ? 'summer and outside' : LABEL[w];
const stops = () => [...new Set([...path().map(yearOf), ...(editing ? [yearOf(state.step)] : [])])].sort((a, b) => STOPS.indexOf(a) - STOPS.indexOf(b)), STOPS = ['grade', 'ms', '9', '10', '11', '12', 'out'];

// ---------- one question at a time ----------
function drawStep(dir) {
  const s = state.step, w = yearOf(s), box = $('step'), file = FILES.includes(s);
  const p = path(), at = editing ? 1 : file ? (s === 'check' ? .6 : .1) : p.indexOf(s) / p.length, all = stops();
  $('steps').hidden = !state.grade || file;
  drawTabs(all, w);
  $('where').textContent = `Step ${all.indexOf(w) + 1} of ${all.length}`;
  if (!$('mini').firstChild) $('mini').innerHTML = ART.runner;
  $('mini').style.setProperty('--p', at); $('mini').setAttribute('aria-valuenow', Math.round(at * 100));
  jog($('mini').firstChild, 550);
  $('act').hidden = s === 'grade' || s === 'file'; $('where').hidden = !state.grade || file;
  if (s === 'file') drawFile();
  else if (s === 'check') drawCheck();
  else if (s === 'grade') {
    box.innerHTML = `<h1 tabindex="-1">What grade are you in?</h1><div class="tiles">${[9, 10, 11, 12].map(g => `<button class="tile" data-grade="${g}" aria-pressed="${state.grade === g}">${g}<span>${['Freshman', 'Sophomore', 'Junior', 'Senior'][g - 9]}</span></button>`).join('')}</div>${editing ? '' : '<p class="orline"><span>Have your transcript as a PDF?</span> <button class="line" id="tofile">Fill it in from my transcript</button></p>'}`;
  } else if (s === 'out') { drawOut();
  } else if (s === w) {
    const now = +w === state.grade, usual = usualFor(w);
    box.innerHTML = `<h1 tabindex="-1">${w === 'ms' ? 'Did you take any of these in middle school?' : now ? `What are you taking in ${LABEL[w]}?` : +w < state.grade ? `What did you take in ${LABEL[w]}?` : `Plan your ${LABEL[w]}.`}</h1>
      <p class="soft">${w === 'ms' ? 'Only math and languages count for UC and CSU. Skip this if you took none.' : 'Tap every class. Tap again to take it off. Summer and outside classes come later.'}</p>
      <div class="find"><label class="vh" for="q">Search all classes</label><input type="search" id="q" placeholder="${state.step === 'ms' ? 'Search math and languages' : 'Search, like APES or calc bc'}" autocomplete="off" enterkeyhint="done"><ul id="hits"></ul></div>${usual ? `<button class="line usual" id="usual">${usualText(usual)}</button>` : ''}<div id="groups" class="step" style="padding:0"></div>`;
    drawChips();
  } else {
    box.innerHTML = `<h1 tabindex="-1">${+w >= state.grade ? `Any grades yet in ${LABEL[w]}?` : `How did ${short(w)} go?`}</h1><p class="soft">No grade yet? Leave it empty. Tap a grade again to clear it.</p><div class="marks" id="marks"></div>`;
    drawMarks();
  }
  if (!calm()) { box.classList.remove('fwd', 'back'); void box.offsetWidth; box.classList.add(dir); }
  nameNext();
}
function drawTabs(all = stops(), w = yearOf(state.step)) {
  $('steps').innerHTML = all.map(k => { const n = k === 'grade' ? 0 : inYear(k).length, name = { grade: 'Grade', ms: 'Middle', out: 'Summer, outside' }[k] || LABEL[k].replace(' grade', ''); return `<li><button data-go="${k}" ${k === w ? 'aria-current="step"' : ''}>${name}${n ? ` <b>${n}<span class="vh"> added</span></b>` : ''}</button></li>`; }).join('');
}
function nameNext() {
  if (FILES.includes(state.step)) { const n = got?.list.length || 0; $('count').textContent = ''; $('next').textContent = n === 1 ? 'Use this class' : `Use these ${n} classes`; $('next').disabled = !n; return; }
  $('next').disabled = false;
  if (state.step !== 'grade') drawTabs(); // the counts in the row on top
  const k = inYear(yearOf(state.step)).length; $('count').textContent = state.step.endsWith('g') || state.step === 'out' || !k ? '' : k === 1 ? '1 class' : k + ' classes';
  const n = nextStep(), w = yearOf(state.step), none = !inYear(w).length;
  if (state.step === 'out') { $('next').textContent = comeBack ? `Back to ${short(yearOf(comeBack))}` : editing ? 'Done' : none ? 'None, see my result' : 'See my result'; return; }
  $('next').textContent = n === 'result' ? (editing ? 'Done' : 'See my result') : n.endsWith('g') && yearOf(n) === w ? 'Next: grades' : none && w === 'ms' ? 'None of these' : `Next: ${short(yearOf(n))}`;
}
const GROUPS = { 'Special education': 'Special education (SAI)', 'Computer science and engineering': 'Computer science and engineering', 'Other electives': 'Other classes' };
// The one-tap button leaves out what is already entered, in any year. It needs at least two classes left.
const leftOf = w => USUAL[w].filter(c => !state.list.some(e => e.course === c)), usualText = l => `Add ${l.slice(0, -1).join(', ')} and ${l.at(-1)}`;
function usualFor(w) { const l = USUAL[w] && !inYear(w).length ? leftOf(w) : []; return l.length > 1 ? l : null; }
function drawChips(fresh) {
  const w = yearOf(state.step), mine = inYear(w).map(([e]) => e.course), by = {}, SP = 'Sports and marching band';
  // Leave out a class already passed with a C or better in another year.
  const passed = new Set(state.list.filter(e => e.when !== w && [e.s1, COURSES[e.course].semester ? 'A' : e.s2].every(cOrBetter) && !COURSES[e.course].repeatable).map(e => e.course));
  for (const c of new Set([...tapFor(w).filter(c => !passed.has(c)), ...mine])) (by[COURSES[c].sport ? SP : COURSES[c].group] ??= []).push(c);
  $('groups').innerHTML = [...new Set(Object.values(COURSES).map(c => c.group)), SP].filter(g => by[g]).map(g => `<div class="group" role="group" aria-label="${GROUPS[g] || g}"><h3><svg viewBox="0 0 28 28" aria-hidden="true">${ICON[g] || ICON['PE and health']}</svg>${GROUPS[g] || g}</h3>${g === SP ? '<p class="soft small">In 10th and 11th grade, a school team season can take 5 credits off the 20 you need in PE, 10 at most, if you apply and it is approved. Seasons in 9th and 12th don\'t count. It earns no credits. Club teams don\'t count.</p>' : ''}<div class="chips">${by[g].map(c => {
    const n = mine.filter(x => x === c).length;
    return `<button class="chip${c === fresh ? ' new' : ''}" data-c="${c}" aria-pressed="${n > 0}">${c}${n > 1 ? ` (${n} times)` : ''}</button>`; }).join('')}</div></div>`).join('');
}
const semRow = (e, i, h, label) => `<fieldset class="sem"><legend class="vh">${esc(nameOf(e))}, ${label === 'Grade' ? 'grade' : label.replace('Sem', 'semester') + ' grade'}</legend><span aria-hidden="true">${label}</span>${['A', 'B', 'C', 'D', 'F', ...(e['s' + h] === 'P' ? ['P'] : [])].map(g => `<label><input type="radio" name="r${i}s${h}" data-i="${i}" data-s="s${h}" value="${g}" ${e['s' + h] === g ? 'checked' : ''}><i>${g}</i></label>`).join('')}</fieldset>`;
function marksFor(e, i) {
  const c = COURSES[e.course];
  if (c.sport) return `<label class="tick"><input type="checkbox" data-i="${i}" data-s="s1" value="P" ${e.s1 === 'P' ? 'checked' : ''}> Finished, and the PE exemption was approved<span class="vh">, ${esc(nameOf(e))}</span></label>`;
  return `<div class="sems">${e.from === 'college' || c.semester ? semRow(e, i, 1, 'Grade') : semRow(e, i, 1, 'Sem 1') + semRow(e, i, 2, 'Sem 2')}</div>`;
}
function drawMarks() { $('marks').innerHTML = inYear(yearOf(state.step)).map(([e, i]) => `<div class="mark"><h3>${esc(nameOf(e))}</h3>${marksFor(e, i)}</div>`).join(''); }

// ---------- summer, online and college classes
let draft = null;
const WHERE = { '': ['Dublin High or DUSD summer school', 'Counts like any class at school.'], hs: ['Online or another high school', 'Needs a yes from your counselor before you sign up.'], college: ['Community college', 'One term counts as a full year for UC and CSU, and a first language class usually as two.'], old: ['My old high school, before I moved here', 'Counts like a class at Dublin High.'] };
function drawOut() {
  const list = inYear('out');
  $('step').innerHTML = `<h1 tabindex="-1">Any summer, online or college classes?</h1>
    <p class="soft">Add every class you took outside the normal school year, or outside Dublin High. If the name looks different, type it the way your transcript shows it.</p>
    <div class="marks" id="outs">${list.map(([e, i]) => outCard(e, i)).join('')}</div>
    <div id="form">${draft ? outForm() : `<button class="line wide-btn" id="addout">${list.length ? 'Add another class' : 'Add a class'}</button>`}</div>`;
  if (draft?.q && $('q')) hits();
}
const UCLIST = '<a target="_blank" rel="noopener noreferrer" href="https://hs-articulation.ucop.edu/agcourselist">UC\'s A-G list</a>';
const UNSURE = 'Not sure what kind of class';
const KINDS = [['Math', ['Algebra 1', 'Geometry', 'Algebra 2', 'Integrated Math 1', 'Integrated Math 2', 'Integrated Math 3', 'Precalculus', 'Trigonometry', 'Calculus', 'Statistics', ['Other math class above Algebra 2', 'Another math class above Algebra 2']]],
  ['English', [['Other English class', 'English']]], ['Science', ['Biology', 'Chemistry', ['Other physics class', 'Physics'], ['Other earth, environmental or combined science class', 'Earth, environmental or combined science']]],
  ['Social studies', [['Other world history class', 'World history'], ['Other U.S. history class', 'U.S. history'], ['Civics', 'Government or civics'], 'Economics']],
  ['Language', ['Another language, level 1', 'Another language, level 2', 'Another language, level 3', 'Another language, level 4']],
  ['Arts', [['Other art, music or drama class', 'Art, photo, film or design'], ['Other music class', 'Music'], ['Other theater class', 'Theater'], ['Other dance class', 'Dance']]],
  ['PE and health', [['PE, any class (full year)', 'PE, full year'], ['PE, any class (one semester)', 'PE, one semester'], ['Contemporary Health', 'Health']]],
  ['Electives', [["Other elective that is on UC's list as G", "Elective on UC's list (area G)"], ["Other class that is not on UC's list", "Elective that is not on UC's list"]]],
  ['Not sure', [[UNSURE, "I'm not sure, I'll ask"]]]].map(([g, l]) => [g, l.map(x => Array.isArray(x) ? x : [x, x])]);
const kindName = c => KINDS.flatMap(([, l]) => l).find(([k]) => k === c)?.[1] || c;
const kindOptions = now => `${now ? '' : '<option value="">Pick the kind</option>'}${now && !KINDS.some(([, l]) => l.some(([k]) => k === now)) ? `<option value="${now}" selected>${now}</option>` : ''}${KINDS.map(([g, l]) => `<optgroup label="${g}">${l.map(([k, t]) => `<option value="${k}" ${k === now ? 'selected' : ''}>${t}</option>`).join('')}</optgroup>`).join('')}`;
// What a strange class name probably is. It is only ever a suggestion: the student has to agree.
const HINTS = [
  [/financ|martial|culinary|liberal arts|industrial arts|(?:spanish|french|mandarin|chinese|korean|japanese|german|latin) (?:lit|comp)/, ''],
  [/pre ?alg|\bmth\b/, ''], [/(?:linear|abstract|modern) alg/, 'Other math class above Algebra 2'], [/latin american? (?:hist|hst|stud)/, 'Other world history class'], [/biograph/, ''], [/pre ?cal|pcalc|math(ematical)? analysis/, 'Precalculus'], [/\b(?:alg|algebra) ?2\b/, 'Algebra 2'], [/trig/, 'Trigonometry'], [/\bcalc/, 'Calculus'], [/\bstat/, 'Statistics'],
  [/\b(?:math|mathematics|maths|im) ?([123])\b/, m => 'Integrated Math ' + m[1]], [/geom/, 'Geometry'], [/\b(?:alg|algebra|algebr)\w* ?2|(?:adv\w*|interm\w*|coll\w*) alg/, 'Algebra 2'], [/\balg/, 'Algebra 1'],
  [/physical ed|phys ed|\bpe\b|\bp e\b|weight|fitness/, 'PE, any class (full year)'], [/health ?(?:sci|care|occ)/, ''], [/health/, 'Contemporary Health'], [/bio|life sci|living (?:env|earth)/, 'Biology'], [/chem/, 'Chemistry'], [/(?:in|of) the universe/, ''], [/physics|\bphys\b(?! sci)/, 'Other physics class'], [/physical sci|phys sci|\bearth|geolog|astron|environ|marine|ocean|(?:integrated|int|general|gen) sci/, 'Other earth, environmental or combined science class'],
  [/(?:world|wrld|global|european|euro) ?(?:hist|hst|civ|stud|geo)/, 'Other world history class'], [/(?:\bus|american|amer|united states|u s) ?(?:hist|hst)/, 'Other U.S. history class'], [/\bgov|civic|politic/, 'Civics'], [/econ/, 'Economics'],
  [/\b(spanish|span|french|fren|mandarin|chinese|asl|american sign language)\D*([1234])/, m => ({ s: 'Spanish ', f: 'French ', m: 'Mandarin ', c: 'Mandarin ', a: 'American Sign Language ' })[m[1][0]] + m[2]], [/\b(?:korean|kor|japanese|japn?|jpn|german|ger|latin|hindi|telugu|tamil|arabic|italian|russian|vietnamese|farsi|persian|punjabi|urdu|hebrew|portuguese|tagalog|filipino)\D*([1234])/, m => 'Another language, level ' + m[1]],
  [/english|\beng ?\d|\bengl?\b|language arts|\bela\b|literature|\blit\b|composition|writing|rhetoric/, 'Other English class'], [/choir|chorus|\bband\b|orchestra|music|guitar|piano/, 'Other music class'], [/drama|theat|acting/, 'Other theater class'], [/dance/, 'Other dance class'], [/\barts?\b|drawing|paint|ceramic|photo|graphic design|film/, 'Other art, music or drama class'],
];
function guess(name, from) {
  const t = plainText(name);
  if (/\bap\b.*(art hist|european|comparative|german|italian|japanese|latin|physics [12])/.test(t)) return ''; // AP classes Dublin High doesn't have
  if (/\bap\b/.test(t)) { const w = t.split(' '); for (let k = w.length; k > 1; k--) { const hit = find(w.slice(0, k).join(' ')).find(c => c.startsWith('AP ')); if (hit) return hit; } return ''; }
  for (const [re, to] of HINTS) { const m = t.match(re); if (m) { const c = typeof to === 'function' ? to(m) : to; return from === 'college' && c.startsWith('Integrated') ? '' : COURSES[c] ? c : ''; } } // Math 1 at a college is not Integrated Math 1
  return '';
}
const crOf = e => COURSES[e.course].semester && e.from !== 'college' ? Math.min(5, e.cr) : e.cr; // a one-semester class gives 5 at most
const outCard = (e, i) => { const n = esc(nameOf(e)), ask = e.course === UNSURE, ms = e.when === 'ms';
  return `<div class="mark"><div class="cardhead"><h3>${n}</h3><button class="plain" data-drop="${i}">Remove<span class="vh"> ${n}</span></button></div>
  <p class="soft small">${LABEL[e.when]}.${ms ? '' : ` ${WHERE[e.from || ''][0]}.`}</p>${marksFor(e, i)}${e.as ? `<label class="field">Counted as<span class="vh">, ${n}</span><select data-i="${i}" data-kind>${kindOptions(e.course)}</select></label>` : ''}${ask ? `<p class="soft small">Ask your counselor what kind of class this is. Until you pick one, it counts for nothing here. You can also look for it on ${UCLIST}, under that school's name.</p>`
  : e.when === 's8' && !early8(COURSES[e.course]) ? '<p class="soft small">From the summer before 9th grade, only math, science and language classes count here. Ask your counselor about this one.</p>'
  : ms ? `<p class="soft small">${'CE'.includes(COURSES[e.course].area || '-') ? 'From 7th or 8th grade, it counts for UC and CSU. It gives no diploma credits.' : 'Only math and languages count from middle school.'}</p>`
  : e.from === 'old' ? '<p class="soft small">It counts like a class at Dublin High here. Your counselor decides how the credits from your old school move over.</p>'
  : e.from ? `<label class="field">Credits Dublin High approved<span class="vh"> for ${n}</span><select data-i="${i}" data-cr>${[[0, 'None yet, or not sure'], [5, '5 credits'], ...(COURSES[e.course].semester && e.from !== 'college' ? [] : [[10, '10 credits']])].map(([v, t]) => `<option value="${v}" ${crOf(e) === v ? 'selected' : ''}>${t}</option>`).join('')}</select></label>
  <p class="soft small">${e.cr ? 'It counts for your diploma and your school GPA, without the extra weighted point.' + (e.from === 'college' ? ' Dublin High\'s counseling page says summer college classes earn elective credit, so ask before you count on it for a required subject.' : '') : 'It counts for UC and CSU only. Dublin High adds it after a counselor approves it and gets the transcript.'}</p>` : ''}</div>`; };
const kindPart = () => { const g = guess(draft.as, draft.from); return `${g && g !== draft.course ? `<button class="line usual" id="agree" data-kindis="${g}">Sounds like ${kindName(g)}. Use that</button>` : ''}
  <label class="field">What kind of class is it?<select id="kind">${kindOptions(draft.course)}</select></label>
  <p class="soft small">Check it on ${UCLIST}, under that school's name. If it isn't there, it doesn't count for UC or CSU.</p>`; };
const whens = () => WHENS.filter(([k]) => k === 'ms' ? draft.from !== undefined : (draft.from || summer(k)) && (!summer(k) || +k.slice(1) <= Math.max(state.grade, 8)) && (summer(k) || +k <= Math.max(state.grade, 9)));
const outForm = () => `<div class="mark form"><h3>${esc(draft.as || draft.course || 'Which class?')}</h3>
  ${draft.course || draft.as ? `<button class="plain left" id="other-class">Pick a different class</button>${draft.as ? kindPart() : ''}
  <fieldset class="pickone"><legend>Where did you take it?</legend>${Object.entries(WHERE).map(([k, [t, d]]) => `<label><input type="radio" name="from" value="${k}" ${draft.from === k ? 'checked' : ''}><span><b>${t}</b><small>${d}</small></span></label>`).join('')}</fieldset>
  <label class="field">When?<select id="outwhen"><option value="">Pick one</option>${whens().map(([k, t]) => `<option value="${k}" ${draft.when === k ? 'selected' : ''}>${k === 'ms' ? 'Middle school, 7th or 8th grade' : t}</option>`).join('')}</select></label>
  <button class="go" id="saveout" ${ready() ? '' : 'disabled'}>Add this class</button><p class="soft small need" id="need">${need()}</p>`
  : `<div class="find"><label class="vh" for="q">Search all classes, or type the name on your transcript</label><input type="search" id="q" maxlength="60" value="${esc(draft.q || '')}" placeholder="Type the name on your transcript" autocomplete="off" enterkeyhint="done"><ul id="hits"></ul></div><p class="soft small">Any name works, even one Dublin High doesn't use, like "Secondary Math 2" or "MATH 20".</p>`}
  <button class="plain left" id="cancelout">Cancel</button></div>`;
const ready = () => draft.course && draft.from !== undefined && whens().some(([k]) => k === draft.when);
const pending = () => draft ? draft.as || draft.course || (/[\p{L}\p{N}]/u.test(draft.q || '') ? clean(draft.q) : '') : ''; // what a half-filled form is about
const need = () => { const l = [draft.course ? '' : 'the kind of class', draft.from === undefined ? 'where you took it' : '', whens().some(([k]) => k === draft.when) ? '' : 'when'].filter(Boolean); return l.length ? `Still to pick: ${l.join(', ').replace(/, ([^,]*)$/, ' and $1')}.` : ''; };
const formCheck = () => { $('saveout').disabled = !ready(); $('need').textContent = need(); };
const redrawOut = id => { drawOut(); nameNext(); ($(id) || $('step').querySelector('h1')).focus({ preventScroll: true }); };

// Short names students really type. Spaces, dots and capitals never matter.
const KEYS = { 'Integrated Math 1': 'honors int math 1 im1 im 1 math 1 integrated 1 secondary math 1', 'Integrated Math 2': 'honors int math 2 im2 im 2 math 2 integrated 2 secondary math 2', 'Integrated Math 3': 'int math 3 im3 im 3 math 3 integrated 3 secondary math 3', 'Algebra 1A': 'alg 1a', 'Algebra 1B': 'alg 1b', 'Financial Applications': 'fin app financial math', 'Trigonometry': 'trig', 'French 1': 'french 1a french 1b', 'Spanish 1': 'spanish 1a spanish 1b espanol 1', 'Spanish 2': 'espanol 2', 'Spanish 3': 'espanol 3', 'French 2': 'francais 2', 'Two Dimensional Design': '2d design 2 d design', 'English 4': 'eng 4 senior english english 12 eng 12',
  'Nursing Careers': 'rop cna', 'Medical Occupations': 'rop med occ', 'Emergency Medical Responder': 'rop emr emt', 'Criminal Justice Academy': 'rop cja', 'Developmental Psychology of Children 1': 'rop dev psych child development', 'Developmental Psychology of Children 2': 'rop dev psych child development', 'Cybersecurity and ICT Essentials': 'rop ict', 'Internet Engineering 1': 'rop ccna cisco networks', 'Internet Engineering 2': 'rop ccna cisco networks', 'Construction Technology 1': 'rop construction', 'Construction Technology 2': 'rop construction', 'Automotive Technology': 'rop auto shop car', 'Auto Body Repair 1': 'rop auto shop car', 'Auto Body Repair 2': 'rop auto shop car', 'Environmental Sustainability': 'pltw es', 'Honors American Sign Language 4': 'asl 4 honors', 'Not sure what kind of class': 'unknown',
  'AP Environmental Science': 'apes ap enviro envi sci', 'Computer Science Essentials': 'cse comp sci essentials', 'AP Computer Science A': 'apcsa csa ap comp sci java', 'AP Computer Science Principles': 'apcsp csp ap comp sci', 'AP U.S. History': 'apush ap us', 'U.S. History': 'ush us history', 'AP World History': 'apwh whap ap world ap world history modern', 'World History': 'wh', 'AP Government and Politics': 'ap gov apgov gopo apgopo', 'Civics': 'gov government', 'AP English Language': 'ap lang aplang apel ap english 11 ap eng 3 eng 3 ap', 'AP English Literature': 'ap lit aplit ap english 12 ap eng 4 eng 4 ap', 'English 1': 'eng 1 freshman english english 9 eng 9', 'English 2': 'eng 2 english 10 eng 10', 'English 2 Advanced': 'eng 2 honors english 2 h eng 2 h english 2', 'English 1 Advanced': 'eng 1 honors english 1 h eng 1 h english 1', 'English 3': 'eng 3 english 11 eng 11',
  'AP Calculus AB': 'calc ab ap calc apcalc', 'AP Calculus BC': 'calc bc ap calc apcalc', 'Calculus': 'calc', 'Precalculus': 'precalc pre calc math analysis', 'AP Precalculus': 'ap precalc ap pre calc', 'Honors Precalculus': 'honors precalc h precalc', 'Algebra 1': 'alg 1', 'Algebra 2': 'alg 2', 'Advanced Algebra 2': 'adv alg 2 honors algebra 2 alg 2 h h alg 2', 'Geometry': 'geo honors geometry h geo', 'AP Statistics': 'ap stats apstats', 'Statistics': 'stats', 'Biology': 'bio honors biology honors bio h bio', 'AP Biology': 'ap bio apbio', 'Chemistry': 'chem', 'Honors Chemistry': 'honors chem h chem', 'AP Chemistry': 'ap chem apchem', 'Honors Physics': 'h physics', 'AP Physics C Mechanics': 'ap physics apphys ap phys', 'Physics in the Universe': 'phys physics pitu', 'Anatomy and Physiology': 'a and p a p anatomy', 'Student Assistant': 'ta teacher assistant teacher aide', 'Marine Science': 'marine biology bio', 'English 3 Honors': 'eng 3 h honors english 3 eng 3 honors english 11 honors', 'Principles of Biomedical Science': 'pbs biomed', 'Human Body Systems': 'hbs biomed', 'Honors Medical Interventions': 'hmi mi biomed', 'Honors Biomedical Innovations': 'bi hbi biomed',
  'AP Human Geography': 'aphug hug ap human geo', 'AP Psychology': 'ap psych appsych', 'Psychology': 'psych pyschology physcology', 'AP Macroeconomics': 'ap macro ap econ', 'AP Microeconomics': 'ap micro ap econ', 'Economics': 'econ 1 2', 'AP African American Studies': 'apaas', 'American Sign Language 1': 'asl 1', 'American Sign Language 2': 'asl 2', 'American Sign Language 3': 'asl 3', 'American Sign Language 4': 'asl 4', 'AP Spanish Language': 'ap span', 'AP Chinese Language': 'ap chinese ap mandarin', 'Mandarin 1': 'chinese 1', 'Mandarin 2': 'chinese 2', 'Mandarin 3': 'chinese 3', 'Mandarin 4 Honors': 'chinese 4', 'AP Music Theory': 'apmt', 'AP Seminar': 'ap sem apsem', 'AP Research': 'apres', 'Contemporary Health': 'health', 'Freshman PE': 'pe 9 pe', 'PE, any class (full year)': 'pe dance pe weights weight lifting wt training weight training yoga running team sports walking pe 10 pe 11 pe 12', 'PE, any class (one semester)': 'pe weights yoga',
  'Intro to Engineering Design': 'ied', 'Honors Principles of Engineering': 'poe', 'Honors Digital Electronics': 'de', 'Computer Integrated Manufacturing': 'cim', 'Honors Civil Engineering and Architecture': 'cea', 'World War II': 'ww2 wwii', 'Graphic Publications (Yearbook)': 'yearbook', 'AP 2-D Art and Design': 'ap 2d art ap 2 d ap studio art', 'Drawing 1': 'studio art', 'AP 3-D Art and Design': 'ap 3d art ap 3 d ap studio art', 'Another language, level 1': 'korean japanese german latin hindi telugu tamil arabic 1', 'Another language, level 2': 'korean japanese german latin hindi telugu tamil arabic 2', 'Another language, level 3': 'korean japanese german latin hindi telugu tamil arabic 3', 'Another language, level 4': 'korean japanese german latin hindi telugu tamil arabic 4',
  'Fall sport': 'football flag football cross country xc girls golf girls tennis girls volleyball water polo sideline cheer', 'Winter sport': 'basketball soccer wrestling competitive cheer dance team', 'Spring sport': 'badminton baseball softball beach volleyball diving swimming swim boys golf lacrosse stunt boys tennis track and field boys volleyball', 'Marching band or color guard': 'irish guard colorguard' };
// The full titles on UC's list and on transcripts, where they differ from the short names here
const PE_NAMES = 'cooperative physical education|cooperative pe|dance 1 pe|dance 2 pe|dance 3 pe|team sports|walking for fitness|intro to weight lifting|yoga stretch and strength|running for fitness|football weights|fundamentals of track and field|fund of track field|speed and strength training baseball basketball|6th athletic gael';
const OFFICIAL = { 'PE, any class (full year)': PE_NAMES, 'PE, any class (one semester)': PE_NAMES, 'Freshman PE': 'freshman physical education', 'AP Government and Politics': 'ap government and politics united states|ap us government and politics', 'AP U.S. History': 'ap united states history', 'U.S. History': 'united states history', 'AP English Language': 'ap english language and composition', 'AP English Literature': 'ap english literature and composition', 'Expository Writing': 'csu expository reading and writing|erwc', 'ELD 3': 'eld level 3', 'ELD 4': 'eld level 4', 'ELD 1': 'eld level 1', 'ELD 2': 'eld level 2', 'Contemporary Issues through Science Fiction': 'examining contemporary issues through classic science fiction|contemporary issues through classic scientific literature', 'Dystopian Literature': 'exploring society through dystopian literature', 'Asian American Experience': 'the asian american experience literature to break barriers', 'Algebra 1A': 'algebra 1 a b', 'Algebra 1B': 'algebra 1 a b',
  'Honors Principles of Engineering': 'pltw principles of engineering honors', 'Honors Biomedical Innovations': 'biomedical innovation', 'Honors Digital Electronics': 'digital electronics honors', 'Honors Aerospace Engineering': 'aerospace engineering honors', 'Honors Medical Interventions': 'medical intervention', 'Engineering Capstone': 'capstone course engineering design and development', 'Intro to Engineering Design': 'introduction to engineering design', 'AP Chinese Language': 'ap chinese language and culture', 'AP French': 'ap french language and culture', 'AP Spanish Language': 'ap spanish language and culture', 'Animation and Motion Graphics': 'animation and motion graphics 1', 'Concert Band': 'band 1 concert band', 'Symphonic Band': 'band 2 symphonic band', 'Honors Jazz Ensemble': 'band 3 honors jazz ensemble', 'Honors Wind Ensemble': 'band 3 honors wind ensemble', 'String Orchestra': 'orchestra 1 string orchestra', 'Philharmonic Orchestra': 'orchestra 2 philharmonic orchestra', 'Honors Chamber Orchestra': 'orchestra 3 honors chamber orchestra',
  'Internet Engineering 1': 'cisco ccna introduction to networks', 'Cybersecurity and ICT Essentials': 'cybersecurity ict essentials 1', 'Ethnic Studies': 'ethnic studies 1', 'Intro to Criminal Justice': 'introduction to criminal justice cj csi', 'Personal Finance': 'personal finance ngpf semester course managing your money to meet your goals', 'Auto Body Repair 2': 'advanced auto body repair', 'Intro to Health Careers': 'introduction to health careers a and b', 'Sports Medicine': 'sports medicine athletic trainer 1', 'Drama 3 Honors': 'honors drama 3', 'Intermediate Painting': 'intermediate painting and printmaking', 'Musical Theater': 'intro to musical theatre', 'Honors U.S. Government (We the People)': 'honors us government and politics we the people emphasis', 'Mandarin 1': 'chinese mandarin 1', 'Mandarin 2': 'chinese mandarin 2', 'Mandarin 3': 'chinese mandarin 3', 'Mandarin 4 Honors': 'honors chinese mandarin 4', 'Trigonometry': 'trigonometry and other functions', 'Student Leadership': 'leadership asb' };
const NOISE = /\b(pltw|rop|cp|hp|p)\b/g; // tags schools add to a title
const plainText = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/u\.s\./g, 'us').replace(/\bp\.\s?e\b\.?/g, 'pe').replace(/[^a-z0-9]+/g, ' ').replace(/\biii\b/g, '3').replace(/\bii\b/g, '2').replace(/\biv\b/g, '4').replace(/ i\b/g, ' 1').trim();
const COMMON = new Set(Object.values(TAP).flatMap(l => l.split('|'))); // classes most students take win a tie
const INDEX = Object.values(COURSES).map(c => ({ c, name: plainText(c.name), words: plainText(c.name).split(' '), keys: plainText(KEYS[c.name] || '').split(' '), long: plainText((OFFICIAL[c.name] || '').replace(/\|/g, ' ')).split(' '), group: plainText(c.group).split(' '), joined: [c.name, KEYS[c.name], ...(OFFICIAL[c.name] || '').split('|')].filter(Boolean).map(s => ' ' + plainText(s) + ' ') }));
function slips(a, b) { // how many letters are wrong, missing, extra or swapped
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
  return d[a.length][b.length];
}
function find(text) { // "alg2" and "spanish3" are read with a space first
  const apart = text.replace(/([a-z])(\d)/gi, '$1 $2').replace(/(\d)h\b/gi, '$1 h'), l = look(apart); return l.length || apart === text ? l : look(text);
}
function look(text) {
  const raw = plainText(text.slice(0, 80).replace(/&/g, ' and ')), q = /^a (and )?p$/.test(raw) ? raw : /^rop\b/.test(raw) && !raw.includes(' ') ? raw : raw.replace(NOISE, ' ').replace(/ +/g, ' ').trim() || raw, words = q.split(' ').filter(Boolean); if (!words.length) return [];
  const one = (w, x) => { let best = 0; for (const [list, pts] of [[x.words, 10], [x.keys, 9], [x.long, 5], [x.group, 2]]) for (const t of list) { if (!t) continue; const s = t === w ? pts : t.startsWith(w) ? pts * .6 : w.length > 2 && list !== x.keys && t.includes(w) ? pts * .3 : w.length > 3 && t.length > 3 && slips(w, t.slice(0, Math.max(t.length, w.length))) <= (w.length > 7 ? 2 : 1) ? pts * .25 : 0; best = Math.max(best, s); } return best; };
  const tight = q.replace(/ /g, '');
  return INDEX.map(x => { let s = 0; for (const w of words) { const p = one(w, x); if (!p) { s = 0; break; } s += p; }
    if (!s && !(tight.length > 4 && x.joined.some(j => j.replace(/ /g, '').includes(tight)))) return [0, x];
    if (x.name === q) s += 60; if (x.joined.some(j => j.includes(' ' + q + ' '))) s += 20; if (x.keys.join('') === q.replace(/ /g, '') || x.keys[0] === q) s += 40; if (x.name.startsWith(words[0])) s += 3; if (x.c.group === 'Special education' && !/\b(sai|sdc|special|sped|apd)\b/.test(q)) s = Math.max(.1, s - 60); if (COMMON.has(x.c.name)) s += 2; return [s + 5 - x.words.length * .2, x]; })
    .filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]).map(([, x]) => x.c.name);
}
function hits() {
  const text = $('q').value, out = state.step === 'out', real = /[\p{L}\p{N}]/u.test(text), foreign = real && !/[a-z]/i.test(plainText(text)) && /[^\x00-\x7f]/.test(text);
  const found = foreign ? [] : find(text).filter(n => state.step !== 'ms' || 'CE'.includes(COURSES[n].area || '-') && COURSES[n].subj !== 'cs'); // middle school only counts for math and languages
  const own = clean(text), mine = real && own ? `<li><button class="own" data-own="${esc(own)}">${out ? `Use "${esc(own)}" as the name` : `Not at Dublin High? Add "${esc(own)}"`}<small>${out ? 'then say what kind of class it is' : 'as a class from another school'}</small></button></li>` : '';
  const list = found.filter(n => n !== UNSURE && !(out && COURSES[n].sport)).slice(0, 6);
  $('hits').innerHTML = !real ? '' : list.map(n => `<li><button data-add="${n}">${n}${COURSES[n].sport ? `<small>${plainText(text).split(' ').every(t => !plainText(n).includes(t)) ? 'your ' + n.toLowerCase().replace(' sport', '') + ' season, ' : ''}PE exemption</small>` : ''}</button></li>`).join('') + (out || list.length < 3 ? mine : '');
}
function toast(text, undo, ms = undo ? 8000 : 2200) {
  $('toast').innerHTML = `<div><span></span>${undo ? '<button>Undo</button>' : ''}</div>`; $('toast').querySelector('span').textContent = text;
  if (undo) $('toast').querySelector('button').addEventListener('click', () => { $('toast').innerHTML = ''; undo(); if (document.activeElement === document.body) document.querySelector('main:not([hidden]) h1')?.focus({ preventScroll: true }); });
  const me = $('toast').firstChild, leave = () => { if (!me.isConnected) return; if (me.contains(document.activeElement)) setTimeout(leave, 2000); else me.remove(); }; setTimeout(leave, ms);
}
const refresh = c => { const u = $('usual'), l = u && leftOf(yearOf(state.step)); if (u) l.length > 1 ? u.textContent = usualText(l) : u.remove(); drawChips(c); nameNext(); save(); warn(); };
function add(course) { if (COURSES[course].sport && !['10', '11'].includes(yearOf(state.step))) return toast(yearOf(state.step) === '12' ? 'Sports only take PE credits off in 10th and 11th grade. Seniors who still need PE take the class.' : 'PE exemptions for sports start in 10th grade. Everyone takes PE in 9th.'); sound('tick'); state.list.push({ course, when: yearOf(state.step), s1: '', s2: '' }); refresh(course); hop($('mini').firstChild); }
function drop(course) {
  const i = state.list.findLastIndex(e => e.course === course && e.when === yearOf(state.step) && !e.from); if (i < 0) return;
  const copies = () => state.list.filter(e => e.course === course && e.when === yearOf(state.step) && !e.from).length, before = copies(), [gone] = state.list.splice(i, 1); refresh(course);
  if (gone.s1 || gone.s2) toast(`Took off ${course}${COURSES[course].sport ? '' : ' and its grades'}.`, () => { const again = copies() < before ? -1 : state.list.findIndex(e => e.course === course && e.when === gone.when && !e.from && !e.s1 && !e.s2); if (again < 0) state.list.splice(i, 0, gone); else state.list[again] = gone; refresh(course); });
}

// ---------- reading a transcript ----------
// The PDF is opened here in the browser. Nothing in this page can send it anywhere (see the rules in index.html).
const bag = () => state.step === 'check' && got ? got.list : state.list, READ = 'on-track-read';
function stashRead() { try { if (got) sessionStorage.setItem(READ, JSON.stringify(got)); else sessionStorage.removeItem(READ); } catch {} }
function unstashRead() { // the same care as with saved classes: keep only what this version understands
  try { const d = JSON.parse(sessionStorage.getItem(READ)); if (!d || !Array.isArray(d.list)) return;
    const mark = (c, v) => v in POINTS || v === 'P' ? v : '';
    got = { kind: d.kind === 'report' ? 'report' : 'transcript', grade: [9, 10, 11, 12].includes(d.grade) ? d.grade : 9, total: +d.total || 0, both: !!d.both, dropped: (Array.isArray(d.dropped) ? d.dropped : []).map(clean).filter(Boolean).slice(0, 30), tentative: !!d.tentative, soft: !!d.soft, keep: !!d.keep, skipped: (Array.isArray(d.skipped) ? d.skipped : []).map(clean).filter(Boolean).slice(0, 30),
      list: d.list.slice(0, 200).filter(e => e && COURSES[e.course] && e.when in ORDER).map(e => { const c = COURSES[e.course]; return { course: e.course, when: e.when, s1: mark(c, e.s1), s2: mark({}, e.s2), title: clean(e.title) || e.course, check: !!e.check, open: !!e.open, ...(clean(e.as) ? { as: clean(e.as) } : {}), ...(['hs', 'college'].includes(e.from) ? { from: e.from, cr: [5, 10].includes(e.cr) ? e.cr : 0 } : e.from === 'old' ? { from: 'old' } : {}), ...(e.soft ? { soft: { s1: mark({}, e.soft.s1), s2: mark({}, e.soft.s2) } } : {}), ...(e.guess ? { guess: { s1: mark({}, e.guess.s1), s2: mark({}, e.guess.s2) } } : {}) }; }) };
  } catch {}
}
const WHY = {
  picture: 'is a picture. This site can only read the PDF from Infinite Campus, not photos or screenshots.', scan: 'is a scan or a photo inside a PDF, so there is no text to read. Download the PDF straight from Infinite Campus.', kind: 'isn\'t a PDF. Download your transcript from Infinite Campus as a PDF.', locked: 'is locked with a password. Download a new copy from Infinite Campus.',
  broken: 'couldn\'t be opened. It may be damaged or not finished downloading. Try downloading it again.', big: 'is too big to be a transcript.', other: 'doesn\'t look like a Dublin High transcript or report card.', load: 'couldn\'t be read, because the reader didn\'t load. Check your internet, refresh this page and try again.', old: 'can\'t be read by this browser. Update it, or try another browser or a computer.',
};
const bytesOf = f => f.arrayBuffer ? f.arrayBuffer() : new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsArrayBuffer(f); });
async function pdfPages(file) { // the words on every page and where they stand
  if (file.size > 2e7) throw 'big'; if (/^image\//.test(file.type) || /\.(png|jpe?g|heic|webp|gif)$/i.test(file.name)) throw 'picture';
  let data; try { data = new Uint8Array(await bytesOf(file)); } catch { throw 'broken'; }
  if (!String.fromCharCode(...data.subarray(0, 1024)).includes('%PDF')) throw 'kind';
  let lib; try { Promise.withResolvers ??= function () { let resolve, reject; const promise = new this((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; }; // browsers from before 2024
    lib = window.pdfjsLib || await import('./pdf.min.js'); if (lib.GlobalWorkerOptions && !lib.GlobalWorkerOptions.workerSrc) lib.GlobalWorkerOptions.workerSrc = new URL('pdf.start.js', document.baseURI).href; /* PDF.js puts itself on window while it loads */ } catch (e) { pdfPages.why = '1 ' + e?.message; throw 'load'; }
  let task, doc; try { task = lib.getDocument({ data, verbosity: 0 }); doc = await task.promise; } catch (e) { pdfPages.why = '2 ' + e?.message; throw e?.name === 'PasswordException' ? 'locked' : /worker|fetch|import/i.test(e?.message || '') ? 'load' : /^(TypeError|ReferenceError|SyntaxError)$/.test(e?.name) ? 'old' : 'broken'; }
  try { const pages = []; for (let n = 1; n <= Math.min(doc.numPages, 12); n++) { const p = await doc.getPage(n), t = await p.getTextContent(); pages.push({ width: p.view[2] - p.view[0], items: t.items.filter(i => i.str?.trim()).map(i => ({ x: i.transform[4] - p.view[0], y: i.transform[5], w: i.width, s: i.str })) }); }
    if (pages.reduce((a, p) => a + p.items.length, 0) < 5) throw 'scan'; return pages; } catch (e) { throw typeof e === 'string' ? e : /^(TypeError|ReferenceError)$/.test(e?.name) ? 'old' : 'broken'; } finally { task.destroy?.(); }
}
async function takeFiles(files) {
  files = [...files].slice(0, 6); if (!files.length) return; const me = takeFiles.last = {}, box = $('step').querySelector('.dropbox'); box?.classList.add('busy'); say('Reading your file…');
  const pages = [], bad = [];
  for (const f of files) try { const p = await pdfPages(f); if (TRANSCRIPT.build([p]).list.length) pages.push(p); else throw 'other'; } catch (e) { bad.push(`"${clean(f.name) || 'This file'}" ${WHY[e] || WHY.broken}${e === 'load' ? ` (For a bug report: ${clean(String(pdfPages.why)).slice(0, 90)})` : ''}`); }
  if (takeFiles.last !== me) return; box?.classList.remove('busy'); if (state.step !== 'file') return; // a newer file, or they moved on
  if (!pages.length) { const i = $('pdf'); if (i) i.value = ''; return say(bad.join(' '), true); }
  got = TRANSCRIPT.build(pages); got.list.forEach(e => { if (e.as) e.as = clean(e.as); e.title = clean(e.title) || e.course; }); got.keep = got.kind === 'report'; stashRead(); sound('finish'); go('check'); if (bad.length) toast(bad.join(' '), null, 9000);
}
function say(text, bad) { const n = $('filemsg'); if (!n) return; n.className = 'note' + (bad ? ' bad' : ''); n.textContent = text; if (bad) { const p = document.createElement('p'); p.innerHTML = '<button class="line" data-hand>Enter my classes by hand instead</button>'; n.append(p); sound('stop'); n.scrollIntoView?.({ block: 'nearest' }); } }
// Small drawings for the how-to. Made here, so they show the idea and not a copy of the real screens.
const shot = inner => `<svg viewBox="0 0 320 168" aria-hidden="true"><rect x="18" y="14" width="284" height="154" rx="12" fill="#fff" stroke="#12233f" stroke-width="2.500"/><path d="M18 36h284" stroke="#12233f" stroke-width="2"/><g fill="#9fb0c8"><circle cx="32" cy="25" r="4"/><circle cx="45" cy="25" r="4"/><circle cx="58" cy="25" r="4"/></g>${inner}</svg>`, bar = (x, y, w, c = '#dfe7f4') => `<rect x="${x}" y="${y}" width="${w}" height="10" rx="5" fill="${c}"/>`;
const HAND = (x, y) => `<path d="M${x} ${y}l0 22 6-5 5 11 6-3-5-10 8-1Z" fill="#fff" stroke="#12233f" stroke-width="2.500" stroke-linejoin="round"/>`;
const PICS = [
  shot(`<text x="160" y="66" font-size="16" text-anchor="middle">Infinite Campus</text><rect x="92" y="78" width="136" height="20" rx="6" fill="#f2f6fc" stroke="#9fb0c8"/><rect x="92" y="104" width="136" height="20" rx="6" fill="#f2f6fc" stroke="#9fb0c8"/><rect x="92" y="132" width="136" height="24" rx="8" fill="#ffc928"/><text x="160" y="149" font-size="14" text-anchor="middle">Log in</text>${HAND(214, 142)}`),
  shot(`<rect x="19" y="37" width="104" height="130" fill="#eef3fa"/>${bar(32, 50, 62, '#c3cfdf')}${bar(32, 72, 50, '#c3cfdf')}<rect x="24" y="90" width="94" height="26" rx="8" fill="#ffc928"/><text x="34" y="108" font-size="14">Documents</text>${bar(32, 126, 66, '#c3cfdf')}${bar(32, 146, 44, '#c3cfdf')}${bar(142, 54, 90)}${bar(142, 76, 140)}${bar(142, 98, 120)}${HAND(104, 104)}`),
  shot(`<text x="36" y="62" font-size="15">Documents</text><rect x="32" y="74" width="256" height="28" rx="8" fill="#ffc928"/><text x="44" y="93" font-size="14">Transcript</text><rect x="32" y="108" width="256" height="24" rx="8" fill="#eef3fa"/><text x="44" y="125" font-size="13">Report card</text><rect x="32" y="138" width="256" height="24" rx="8" fill="#eef3fa"/>${bar(44, 145, 70, '#c3cfdf')}${HAND(240, 88)}`),
  shot(`<rect x="19" y="37" width="282" height="26" fill="#12233f"/><g stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"><path d="M272 42v10m-5-4 5 5 5-5M265 58h14"/></g><circle cx="272" cy="50" r="19" fill="none" stroke="#ffc928" stroke-width="4"/><rect x="96" y="72" width="128" height="96" fill="#fff" stroke="#9fb0c8" stroke-width="2"/>${bar(108, 84, 64, '#9fb0c8')}${[0, 1, 2, 3].map(i => bar(108, 104 + i * 15, 74) + bar(196, 104 + i * 15, 14, '#ffc928')).join('')}`),
];
const ICLINK = text => `<a target="_blank" rel="noopener noreferrer" href="https://icampus.dublinusd.org/campus/portal/dublin.jsp">${text}<span class="vh"> (opens in a new tab)</span></a>`; // from Dublin High's own student help page
function drawFile() {
  $('step').innerHTML = `<h1 tabindex="-1">Fill in your classes from your transcript</h1><p class="soft">Choose the PDF from Infinite Campus. You check everything before it counts.</p>
    <label class="dropbox"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 6h26l12 12v40H14Z" fill="#fff" stroke="#12233f" stroke-width="3" stroke-linejoin="round"/><path d="M40 6v12h12" fill="#dfe7f4" stroke="#12233f" stroke-width="3" stroke-linejoin="round"/><path d="M22 28h14M22 37h14M22 46h14" stroke="#9fb0c8" stroke-width="3.500" stroke-linecap="round"/><g fill="#ffc928"><circle cx="44" cy="28" r="3"/><circle cx="44" cy="37" r="3"/><circle cx="44" cy="46" r="3"/></g></svg>
      <span class="go">Choose my PDF</span><span class="small soft">or drop it here. You can pick your transcript and your report card together.</span><input type="file" id="pdf" accept=".pdf,application/pdf" multiple aria-label="Choose your transcript or report card, as a PDF"></label>
    <div id="filemsg" class="note" role="alert"></div>
    <p class="small soft">The file is read here in your browser and isn't sent anywhere. Your name, ID and birthday are not saved.</p>
    <p class="orline"><span>Can't get the PDF?</span> <button class="line" data-hand>Enter my classes by hand</button></p>
    <section class="how"><h2>How to get your transcript</h2><p>${ICLINK('Open Infinite Campus').replace('<a ', '<a class="golink" ')}</p><p class="small soft">It opens in a new tab, so this page stays here. Check that the address starts with <b>icampus.dublinusd.org</b> before you log in.</p><ol>${[`<b>Log in to Infinite Campus.</b> ${ICLINK('Open the Dublin login page')} and pick <b>Campus Student</b>, or Campus Parent for a parent account.`, '<b>Open the menu</b> and press <b>Documents</b>.', '<b>Press your transcript.</b> It has every year. A report card only has this year.', '<b>Download the PDF.</b> Then come back here and choose it.'].map((t, i) => `<li>${PICS[i]}<p>${t}</p></li>`).join('')}</ol>
      <details><summary>On a phone</summary><ul><li>Open the Campus Student app, or Infinite Campus in your browser, and go to <b>Documents</b> the same way.</li><li>When the PDF is open, press share or download, and save it to your phone. On an iPhone, pick <b>Save to Files</b>.</li><li>Come back here, press <b>Choose my PDF</b> and pick it from your files.</li><li>If the app won't save it, do it on a computer or enter your classes by hand.</li></ul></details>
      <details><summary>No transcript under Documents?</summary><ul><li>Pick the right school year if there is a menu for it.</li><li>A report card works too, for this year's classes. Add the older ones by hand.</li><li>Your counselor can give you a transcript. If it's on paper, enter your classes by hand.</li></ul></details>
      <details><summary>What can and can't be read</summary><ul><li><b>Works:</b> the transcript and the report card that Infinite Campus makes for Dublin High, as PDFs.</li><li><b>Doesn't work:</b> photos, screenshots, scans of paper, and most transcripts from other schools.</li></ul></details></section>`;
}
const gradesOf = e => { const c = COURSES[e.course]; if (c.sport) return e.s1 === 'P' ? 'PE exemption' : '<i>sport</i>'; const l = c.semester || e.from === 'college' ? [e.s1] : [e.s1, e.s2]; return l.some(Boolean) ? l.map(g => g || '<i aria-label="no grade">·</i>').join(' ') : '<i>no grade yet</i>'; };
const allOptions = now => { const by = {}; for (const c of Object.values(COURSES)) if (c.name !== UNSURE) (by[/^(Other|Another) /.test(c.name) ? 'Not on this list' : c.group] ??= []).push(c.name); return Object.entries(by).sort((a, b) => (a[0] === 'Not on this list') - (b[0] === 'Not on this list')).map(([g, l]) => `<optgroup label="${GROUPS[g] || g}">${l.map(n => `<option value="${n}" ${n === now ? 'selected' : ''}>${kindName(n)}</option>`).join('')}</optgroup>`).join(''); };
function readRow(e, i) {
  const known = kindName(e.course), far = TRANSCRIPT.words(e.title).join() !== TRANSCRIPT.words(e.course).join(), where = e.from ? `${WHERE[e.from][0]}. ` : '';
  if (!e.open) return `<div class="rd${e.check ? ' look' : ''}"><b>${esc(known)}${far || where ? `<small>${where}${far ? `Your file says "${esc(e.title)}"` : ''}</small>` : ''}${e.check ? '<small>Is this the right class?</small>' : ''}</b><span class="g">${gradesOf(e)}</span><button class="plain" data-fix="${i}">Change<span class="vh"> ${esc(known)}</span></button></div>`;
  return `<div class="rd open${e.check ? ' look' : ''}"><b>${esc(known)}<small>${where}Your file says "${esc(e.title)}"</small></b><button class="plain" data-fix="${i}">Done<span class="vh"> with ${esc(known)}</span></button>
    <label class="field wide"><span>Class<span class="vh"> for ${esc(e.title)}</span></span><select data-i="${i}" data-rcourse>${allOptions(e.course)}</select></label><label class="field wide"><span>When<span class="vh">, ${esc(e.title)}</span></span><select data-i="${i}" data-rwhen>${WHENS.map(([k, t]) => `<option value="${k}" ${k === e.when ? 'selected' : ''}>${t}</option>`).join('')}</select></label><div class="wide">${marksFor(e, i)}</div><button class="plain left wide" data-rdrop="${i}">Take this class off<span class="vh">, ${esc(e.title)}</span></button></div>`;
}
const readSum = () => {
  const n = got.list.length;
  const real = got.list.map(e => ({ ...e, s1: e.guess?.s1 && e.guess.s1 === e.s1 ? '' : e.s1, s2: e.guess?.s2 && e.guess.s2 === e.s2 ? '' : e.s2 })), count = got.total && n ? check(real, got.grade, COURSES).grad.now.total : 0; // what this site makes of it, not just what the paper says
  const sum = !n ? '' : got.kind !== 'transcript' ? 'A report card only has one school year. Choose your transcript and report card together, or enter the other years by hand.' : !got.total ? '' : Math.abs(got.total - count) < .1 || got.both && count > got.total ? `These classes come to ${count} finished diploma credits${count === got.total ? ', the same as on your transcript' : ''}.` : `Your transcript says ${got.total} credits, but this site counts ${count} from these classes. Check each year for a class that is ${count < got.total ? 'missing or wrong' : 'in here twice'}.`;
  return sum + ' Nothing counts until you press the button below.';
};
function drawCheck() {
  const l = got.list.map((e, i) => [e, i]), look = l.filter(([e]) => e.check), rest = l.filter(([e]) => !e.check), n = l.length, mine = state.sample ? 0 : state.list.length;
  $('step').innerHTML = `<h1 tabindex="-1">${n ? `Found ${n} class${n === 1 ? '' : 'es'}. Is this right?` : 'No classes left.'}</h1><p class="soft" id="readsum">${readSum()}</p>
    <label class="field">Your grade level now<select id="rgrade">${[9, 10, 11, 12].map(g => `<option value="${g}" ${g === got.grade ? 'selected' : ''}>${LABEL[g]}</option>`).join('')}</select></label>
    ${got.tentative ? `<div class="note"><p>Some grades in your file are progress or quarter grades. They aren't final, so they are ${got.soft ? 'only a guess' : 'left out'}.</p><label class="tick"><input type="checkbox" id="soft" ${got.soft ? 'checked' : ''}> Use them for now, as a guess</label></div>` : ''}
    ${mine ? `<fieldset class="pickone"><legend>You already have ${mine} class${mine === 1 ? '' : 'es'} here</legend>${[[0, 'Replace them', 'Start over with what is in this file.'], [1, 'Keep them', 'Add this file to them. The same class in the same year gets the new grades.']].map(([v, a, b]) => `<label><input type="radio" name="keep" value="${v}" ${+got.keep === v ? 'checked' : ''}><span><b>${a}</b><small>${b}</small></span></label>`).join('')}</fieldset>` : ''}
    ${look.length ? `<section class="years"><h2>Look at ${look.length === 1 ? 'this one' : `these ${look.length}`} first</h2>${look.map(([e, i]) => readRow(e, i)).join('')}</section>` : ''}
    ${WHENS.map(([k, t]) => [t, rest.filter(([e]) => e.when === k)]).filter(([, r]) => r.length).map(([t, r]) => `<section class="years"><h2>${t}</h2>${r.map(([e, i]) => readRow(e, i)).join('')}</section>`).join('')}
    ${got.skipped.length ? `<p class="small soft">Left out, because only math and languages count from middle school: ${esc(got.skipped.join(', '))}.</p>` : ''}
    ${got.dropped.length ? `<p class="small soft">Left out, because they have no grade and no credits: ${esc(got.dropped.join(', '))}.</p>` : ''}
    <p class="orline"><button class="plain" data-refile>Choose another file</button></p>`;
}
const redrawRead = sel => { stashRead(); drawCheck(); nameNext(); ($('step').querySelector(sel) || $('step').querySelector('h1')).focus({ preventScroll: true }); };
function clickRead(t) {
  if (t.closest('[data-hand]')) { go(state.list.length && state.grade ? 'result' : 'grade'); return true; }
  if (t.closest('[data-refile]')) { go('file', 'back'); return true; }
  const f = t.closest('[data-fix]'), d = t.closest('[data-rdrop]');
  if (f) { const e = got.list[f.dataset.fix]; e.open = !e.open; if (!e.open) e.check = false; redrawRead(`[data-fix="${f.dataset.fix}"]`); return true; }
  if (d) { const i = +d.dataset.rdrop, [gone] = got.list.splice(i, 1), from = got; redrawRead('h1'); toast(`Took off ${kindName(gone.course)}.`, () => { if (got !== from) return; got.list.splice(i, 0, gone); redrawRead(`[data-fix="${i}"]`); }); return true; }
  return false;
}
function changeRead(t, x) {
  if (t.id === 'pdf') { takeFiles(t.files); return true; }
  if (t.id === 'rgrade') { got.grade = +t.value; stashRead(); return true; }
  if (t.id === 'soft') { got.soft = t.checked; for (const e of got.list) if (e.soft) { for (const k of ['s1', 's2']) if (t.checked) { if (!e[k] && e.soft[k] && !COURSES[e.course].sport) { e[k] = e.soft[k]; (e.guess ??= {})[k] = e[k]; } } else if (e.guess?.[k] && e.guess[k] === e[k]) e[k] = ''; if (!t.checked) delete e.guess; } redrawRead('#soft'); return true; }
  if (t.name === 'keep') { got.keep = t.value === '1'; stashRead(); return true; }
  if (t.dataset.rcourse !== undefined) { if (!COURSES[t.value]) return true; const was = COURSES[x.course], now = COURSES[t.value]; x.course = t.value; x.check = false; if (was.sport !== now.sport) x.s1 = x.s2 = ''; if (now.semester && !x.s1) for (const o of [x, x.soft, x.guess]) if (o && !o.s1 && o.s2) { o.s1 = o.s2; o.s2 = ''; } if (!x.from) { if (/^(Other|Another) /.test(t.value)) x.as = x.title; else delete x.as; } redrawRead(`[data-rcourse][data-i="${t.dataset.i}"]`); return true; }
  if (t.dataset.rwhen !== undefined) { if (t.value in ORDER) x.when = t.value; redrawRead(`[data-rwhen][data-i="${t.dataset.i}"]`); return true; }
  return false;
}
function useRead() {
  const before = structuredClone(state), form = draft, read = got, out = got.list.map(e => ({ course: e.course, when: e.when, s1: e.s1, s2: e.s2, ...(e.as ? { as: e.as } : {}), ...(e.from ? { from: e.from, ...(e.from === 'old' ? {} : { cr: e.cr || 0 }) } : {}) }));
  if (!out.length) return; const keep = got.keep && !state.sample && state.list.length, mine = keep ? [...state.list] : [];
  if (keep) for (const e of out) { const at = mine.findIndex(o => o && o.course === e.course && o.when === e.when && (o.from || '') === (e.from || '') && (o.as || '') === (e.as || '')); if (at < 0) state.list.push(e); else { for (const k of ['s1', 's2', 'cr']) if (e[k]) state.list[at][k] = e[k]; mine[at] = null; } } // each old class is matched once
  else { state.list = out; draft = null; }
  state.grade = got.grade; state.sample = false; own = null; editing = false; comeBack = got = null; stashRead(); stash(); warn.told = true; go('result'); save();
  toast(`Filled in ${out.length} class${out.length === 1 ? '' : 'es'}.${unsaved ? ' This browser isn\'t saving them, so closing the page clears them.' : ''}`, () => { state = before; draft = form; got = read; stash(); stashRead(); go(before.list.length ? 'result' : 'check'); save(); }, unsaved ? 12000 : 8000);
}
for (const kind of ['dragover', 'drop']) document.addEventListener(kind, e => { if (state.step !== 'file' || !e.dataTransfer) return; e.preventDefault(); $('step').querySelector('.dropbox')?.classList.toggle('over', kind === 'dragover'); if (kind === 'drop') takeFiles(e.dataTransfer.files); });
document.addEventListener('dragleave', e => { if (!e.relatedTarget) $('step').querySelector('.dropbox')?.classList.remove('over'); });
for (const kind of ['click', 'change', 'keydown']) $('step').addEventListener(kind, () => { if (state.step === 'check') setTimeout(() => { stashRead(); const p = $('readsum'); if (p && got && p.textContent !== readSum()) p.textContent = readSum(); }); });

// ---------- the result ----------
const years = (y, more = '') => y === .5 ? `1 ${more}semester` : y === 1 ? `1 ${more}year` : `${y} ${more}years`;
const IDEAS = {
  eng: 'your next English class', math: 'your next math class', life: 'Biology', phys: 'Chemistry, Physics in the Universe or Earth and Space Science', world: 'World History or AP World History', us: 'U.S. History or AP U.S. History',
  civ: 'Civics or AP Government', econ: 'Economics, AP Micro or AP Macro', art: 'any year of visual, performing or applied art', lang: 'the next level of the same language', pe: 'a PE class', health: 'Contemporary Health', elec: 'electives you like',
  A: 'a history class', B: 'an English class', C: 'a math class', D: 'a lab science', E: 'level 2 or higher of one language', F: 'a year of one art form', G: 'one more class from UC\'s list',
};
const cap = s => s[0].toUpperCase() + s.slice(1);
function moves(r) {
  const fix = r.problems.map(p => ({ text: p.text, tip: p.tip || (p.type === 'grad' && /^You would/.test(p.text) ? 'Did you enter every class? Add the ones you left out first, then ask your counselor.' : p.type === 'gpa' ? (state.grade > 11 ? 'It stops at the summer after 11th grade, so ask your counselor what your options are.' : r.ucg.low ? 'Repeating a D or F by the summer after 11th grade helps the most.' : 'Better grades in A-G classes up to the summer after 11th grade raise it.') : 'Bring this to your counselor first.') }));
  const seen = new Set(), pair = { eng: 'B', math: 'C', world: 'A', us: 'A', lang: 'E', life: 'D', phys: 'D' }, plan = [], tips = [];
  const tongue = r.sems.some(s => s.c.grad === 'lang' && s.grade !== 'F');
  for (const g of r.gradGaps) if (g.k !== 'elec') {
    const area = pair[g.k], ag = !seen.has(area) && r.agGaps.find(a => a.k === area), here = r.gradGaps.filter(x => pair[x.k] === area).reduce((a, x) => a + x.short, 0) / 10;
    const more = ag && (ag.short > here || area === 'C' && /^Still needs/.test(ag.note || '')) ? ` UC and CSU need ${years(ag.short, 'more ')}${/^Still needs/.test(ag.note || '') ? ': ' + ag.note.replace('Still needs ', '') : '.'}` : '';
    const idea = cap(g.k === 'lang' && !tongue ? 'level 1 of any language' : IDEAS[g.k]);
    plan.push({ name: g.label, need: g.short + ' credits', idea: more ? `${idea}.${more}`.replace(/\.$/, '') : idea }); seen.add(area);
  }
  for (const g of r.agGaps) if (!seen.has(g.k)) plan.push({ name: `${g.label} for UC/CSU`, need: years(g.short), idea: cap(g.note && g.note.startsWith('Still') ? g.note.replace('Still needs ', '').replace(/\.$/, '') : IDEAS[g.k]) });
  const el = r.gradGaps.find(g => g.k === 'elec');
  if (el && state.grade < 12) plan.push({ name: 'Electives', need: el.short + ' credits', idea: 'Any classes you like' });
  if (r.covered.length) tips.push(`A C or better in semester 2 of ${r.covered.join(' and ')} also covers semester 1 for UC and CSU.`);
  if (r.algebra && state.grade < 12) tips.push(`The diploma needs Algebra 1 or Integrated Math 1. ${r.algebra.join(' ')}`);
  if (state.grade < 12 && r.uc.plan.done.C >= 3 && r.sems.filter(s => s.c.area === 'C').length < 8) tips.push('UC asks for 3 years of math and recommends 4. For science it asks for 2 and recommends 3.');
  const old = state.list.filter(e => ORDER[e.when] < ORDER[state.grade] && !COURSES[e.course].sport && !e.s1 && !(e.s2 && !(COURSES[e.course].semester && e.from !== 'college'))).length;
  if (old && !ungraded(r)) tips.push(`${old} ${old === 1 ? 'class from an earlier year has' : 'classes from earlier years have'} no grade yet, so ${old === 1 ? 'it isn\'t' : 'they aren\'t'} counted as done.`);
  if (r.grad.plan.got.phys < 10 && r.sems.some(s => s.name === 'Computer Science Essentials')) tips.push('Computer Science Essentials counts as an elective here, like in the school catalog. Some transcripts seem to list it as physical science, so ask your counselor before you count on that.');
  const idle = state.list.filter(e => COURSES[e.course].sport && e.s1 !== 'P' && ['10', '11'].includes(e.when) && ORDER[e.when] < ORDER[state.grade]).length;
  if (idle) tips.push(`${idle === 1 ? 'One sport season isn\'t' : `${idle} sport seasons aren't`} marked as finished and approved, so ${idle === 1 ? 'it takes' : 'they take'} nothing off PE here. Tick ${idle === 1 ? 'it' : 'them'} under that year if the exemption was approved.`);
  const fewer = r.uc.plan.total === 15 && r.uc.plan.real < 15;
  if (fewer) tips.push(`UC doesn't count a covered year as a class, so this adds up to ${r.uc.plan.real} of its 15 A-G years. Ask your counselor if you need one more A-G class.`);
  if (r.ask.length) tips.push(`Ask your counselor what ${r.ask.length === 1 ? 'this class counts' : 'these classes count'} as: ${r.ask.join(', ')}. Until then ${r.ask.length === 1 ? 'it is' : 'they are'} left out here.`);
  const early = state.list.filter(e => e.when === 's8' && !early8(COURSES[e.course]) && e.course !== UNSURE).map(nameOf); if (early.length) tips.push(`From the summer before 9th grade, only math, science and language classes count here. Ask your counselor about ${early.join(', ')}.`);
  const half = state.list.filter(e => ORDER[e.when] < ORDER[state.grade] && !COURSES[e.course].semester && e.from !== 'college' && !!e.s1 !== !!e.s2 && !(e.from === 'hs' && e.cr === 5) && (COURSES[e.course].repeatable || state.list.filter(o => o.course === e.course).length < 2)).map(nameOf);
  if (half.length) tips.push(`${half.join(', ')}: one semester has no grade, so that semester isn't counted. Add the grade if you took it.`);
  if (r.grad.plan.over) tips.push('Dublin High counts at most 40 credits from outside, and 20 in one subject. The rest is left out here.');
  if (state.list.some(e => e.from && e.from !== 'old' && !e.cr && e.when !== 'ms' && e.course !== UNSURE)) tips.push('Ask your counselor if your outside classes can go on your Dublin High transcript. Until then they count for UC and CSU only.');
  if (!fix.length && !plan.length && !r.algebra && !idle && !fewer && state.list.length) tips.push('Nothing is missing in what you entered. Ask your counselor if they see the same thing.');
  return { fix, plan, tips };
}
const ungraded = r => inOrder().length > 0 && !r.sems.some(s => s.grade); // classes, but not one grade
const farOff = r => r.short > r.room || state.grade >= 11 && r.before12 < 8 || state.grade === 12 && r.agGaps.length > 0; // more than a normal schedule can still fit
const inOrder = () => ['ms', '9', '10', '11', '12', 'out'].filter(k => inYear(k).some(([e]) => !COURSES[e.course].sport));
function verdict(r) {
  const n = r.problems.length, passing = r.gradGaps.length || GRAD.every(([k]) => r.grad.now.got[k] >= r.grad.now.need[k]) ? '' : ' The diploma part holds if you pass what you\'re taking.', gaps = r.gradGaps.length + r.agGaps.length;
  if (!state.list.length) return ['No classes yet.', 'Add a few classes and your result shows up here.'];
  if (ungraded(r)) return ['Add your grades to see where you are.', `If you pass everything you entered, you'll have ${Math.min(230, r.grad.plan.total)} of 230 credits.`];
  if (n) return [`${n > 3 || farOff(r) ? 'Not yet' : 'Almost'}. ${n} ${n === 1 ? 'thing' : 'things'} to fix.`, r.problems[0].text];
  if (gaps && state.grade === 12) return ['Yes for the diploma, not yet for UC/CSU.', 'Some A-G lanes below are still open.' + passing];
  if (gaps) return ['Yes, so far.', 'Some requirements still need a class, and you have time to plan them.'];
  if (r.algebra) return ['Almost sure.', `The diploma needs Algebra 1 or Integrated Math 1. ${r.algebra[0]}`];
  if (r.uc.now.total === 15 && r.grad.now.algebra && GRAD.every(([k]) => r.grad.now.got[k] >= r.grad.now.need[k])) return ['You finished everything.', 'All 230 credits and all 7 UC/CSU lanes are done.'];
  return ['Yes, you\'re on track.', 'That holds if you pass what you\'re taking and planning.'];
}
const two = x => x === null ? '–' : x.toFixed(2);
// One lap is 230 credits. Runners go counterclockwise from the middle of the bottom straight.
const LAP = 'M180 180H260A70 70 0 0 0 260 40H100A70 70 0 0 0 100 180Z';
function lapPoint(t) {
  const arc = Math.PI * 70, total = 320 + 2 * arc; let d = Math.max(0, Math.min(1, t)) * total;
  if (d <= 80) return [180 + d, 180, 1]; d -= 80;
  if (d <= arc) { const a = Math.PI / 2 - d / 70; return [260 + 70 * Math.cos(a), 110 + 70 * Math.sin(a), a > 0 ? 1 : -1]; } d -= arc;
  if (d <= 160) return [260 - d, 40, -1]; d -= 160;
  if (d <= arc) { const a = -Math.PI / 2 - d / 70; return [100 + 70 * Math.cos(a), 110 + 70 * Math.sin(a), a > -Math.PI ? -1 : 1]; } d -= arc;
  return [100 + d, 180, 1];
}
function drawLap(now, plan) {
  const g = Math.min(230, now), p = Math.min(230, plan);
  $('lap').setAttribute('aria-label', `Diploma lap: ${now} of 230 credits done${plan > now ? `, ${plan} counting classes you are taking or planning` : ''}.`);
  document.documentElement.dataset.sky = g >= 230 ? 'night' : g >= 140 ? 'gold' : g >= 60 ? 'day' : 'dawn';
  $('lap').innerHTML = `<path d="${LAP}" fill="var(--grass)" stroke="var(--track)" stroke-width="50"/>
    <g fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="16"><path d="M124 67v86M156 67v86M188 67v86M220 67v86"/></g>
    <g fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"><path d="M180 188.300H260A78.3 78.3 0 0 0 260 31.700H100A78.3 78.3 0 0 0 100 188.300Z"/><path d="M180 171.700H260A61.7 61.7 0 0 0 260 48.300H100A61.7 61.7 0 0 0 100 171.700Z"/></g>
    <g fill="none" stroke="#fff" stroke-width="1.5"><path d="M180 205H260A95 95 0 0 0 260 15H100A95 95 0 0 0 100 205Z"/><path d="M180 155H260A45 45 0 0 0 260 65H100A45 45 0 0 0 100 155Z"/></g>
    ${p > g ? `<path class="soon" d="${LAP}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="${dashes(p)}" pathLength="230"/>` : ''}
    <path id="gold" d="${LAP}" fill="none" stroke="#ffc928" stroke-width="12" stroke-linecap="butt" pathLength="230"/>
    <path d="M180 155v50" stroke="#fff" stroke-width="5"/><path d="M180 155v50" stroke="#12233f" stroke-width="5" stroke-dasharray="5 5"/>
    <text class="big" x="180" y="118" id="cr"></text><text class="of" x="180" y="138">${g >= 230 ? 'of 230 credits, done' : `credits, ${230 - g} to go`}</text><g id="lapper" data-mood="${g >= 230 ? 'proud' : last?.problems.length ? 'worried' : ''}"><svg x="-23" y="-34" width="46" height="43">${g >= 230 ? ART.runner.replace(/<\/svg>$/, CAP + '</svg>') : ART.runner}</svg></g>`;
  tween(shown.lap, g, 900 + Math.abs(g - shown.lap) * 9, v => {
    const [x, y, face] = lapPoint(v / 230);
    $('gold').setAttribute('stroke-dasharray', `${v} 400`); $('gold').style.visibility = v ? '' : 'hidden';
    $('lapper').setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${face} 1)`); $('cr').textContent = Math.round(v);
  }, $('lapper'), g >= 230);
  shown.lap = g;
}
const dashes = p => { const n = Math.floor(p / 5); return n ? Array(n).fill('3 2').join(' ') + ' 0 400' : '0 400'; };
let turn = 0; // a new result stops the old count-up
function drawResult(fresh) {
  turn++;
  const r = check(state.list, state.grade || 9, COURSES), m = moves(r), [a, b] = verdict(r);
  last = r; if (fresh && state.sample !== shown.sample) LOOK.back?.forget?.(), shown = { lap: 0, n: [0, 0, 0], sample: state.sample };
  const hurdles = Object.values(Object.fromEntries(r.problems.filter(x => x.course).map(x => [x.course, { course: x.course, area: x.block, grade: x.grade }]))); // one per class
  $('demo').hidden = !state.sample; $('verdict').innerHTML = a.replace(/^([^.]+\.) (.+)$/, '<span class="keep">$1</span> <span class="keep">$2</span>'); const blank = ungraded(r), start = blank && inOrder().find(k => !(+k > state.grade)); $('why').textContent = m.fix[0] && !blank ? '' : b; $('why').hidden = !!m.fix[0] && !blank;
  const nextYear = [10, 11, 12].find(k => k > state.grade && !inYear(String(k)).length); // the first later year without classes
  const first = blank && !start ? [`Add your ${LABEL[state.grade]} classes.`, 'You only have later years so far.'] : blank ? ['Add your grades.', `Start with ${start === 'out' ? 'your summer and outside classes' : LABEL[start].toLowerCase()}. A class without a grade doesn't count as done yet.`] : m.fix[0] ? [m.fix[0].text, m.fix[0].tip] : m.plan[0] && nextYear ? [`Pick your ${LABEL[nextYear]} classes.`, `Start with ${m.plan[0].name}: ${m.plan[0].need} still to plan. ${m.plan[0].idea}.`] : m.plan[0] ? [`Find a class for ${m.plan[0].name}.`, `${m.plan[0].need} still open. ${m.plan[0].idea}.`] : null;
  $('first').hidden = !first || !state.list.length; if (first) $('first').innerHTML = `<h2>Do this first</h2><p><b>${esc(first[0])}</b> ${esc(first[1])}</p>${blank && !start ? `<button class="line" data-edit="${state.grade}">Add ${LABEL[state.grade]}</button>` : blank ? `<button class="line" data-edit="${start === 'out' ? 'out' : start + 'g'}">Add grades</button>` : !state.sample && !m.fix[0] && nextYear ? `<button class="line" data-edit="${nextYear}">Plan ${LABEL[nextYear]}</button>` : ''}`;
  $('nexthead').textContent = m.fix[0] || blank ? 'What to do after that' : 'What to do next';
  [r.gpa.plain, r.gpa.weighted, r.ucg.capped].forEach((x, i) => { const el = $('n' + (i + 1)); if (x === null) { el.textContent = '–'; shown.n[i] = 0; return; } tween(shown.n[i], x, 900, v => el.textContent = v === x ? two(x) : v.toFixed(2)); shown.n[i] = x; });
  drawLap(r.grad.now.total, r.grad.plan.total); LOOK.result?.(r.grad.now.total, r.grad.plan.total, hurdles);

  $('agline').textContent = `${r.uc.now.total} of 15 years done with a C or better${r.uc.now.lifted ? ', counting years that a higher class covers' : ''}.`; // kept as words, so the lanes are never the only way to read this
  const stuck = new Set(r.problems.map(p => p.block).filter(Boolean));
  $('ag').innerHTML = AG.map(([k, label, y], i) => {
    const now = r.uc.now.done[k], plan = r.uc.plan.done[k], note = r.uc.plan.notes[k], gap = r.agGaps.find(g => g.k === k), full = now >= y;
    const here = state.list.filter(e => COURSES[e.course].area === k && (e.when !== 'ms' || 'CE'.includes(k)) && (e.when !== 's8' || 'CDE'.includes(k)));
    return `<li class="lane${full ? ' full' : ''}"><button aria-expanded="false" aria-controls="lane${k}"><b><span class="vh">Lane </span>${k}</b><span class="n">${label}${stuck.has(k) ? `<small>In the way: ${hurdles.filter(x => x.area === k).map(x => `${esc(x.course)} (${x.grade})`).join(', ') || 'a D or F'}</small>` : ''}</span><span class="c">${full ? 'Done' : `${now} of ${years(y)}`}<span class="vh">${plan > now ? `, ${plan} with classes you are taking or planning` : ''}${stuck.has(k) ? ', a D or F needs fixing' : ''}</span></span>
      <span class="road" aria-hidden="true" data-x="${now / y}">${plan > now ? `<s class="plan" style="--x:${plan / y}"></s>` : ''}<s class="now"></s>${stuck.has(k) ? `<span class="hurdle" style="--x:${Math.min(1, now / y)}">${ART.hurdle}</span>` : ''}${ART.runner}</span></button>
      <div class="info" id="lane${k}" hidden>${here.length ? `<p>${here.map(e => `${esc(nameOf(e))}${e.as ? ` as ${kindName(e.course)}` : ''}${marks(e) ? ` <span class="nb">(${marks(e)})</span>` : ''}`).join(', ')}</p>` : '<p>No classes in this lane yet.</p>'}
        ${k === 'G' ? '<p>Extra years from lanes A to F count here too.</p>' : ''}${gap ? `<p>Still open: ${years(gap.short)}. ${gap.note || cap(IDEAS[k]) + '.'}</p>` : note && here.length ? `<p>${note}</p>` : ''}</div></li>`;
  }).join('');
  $('hkey').innerHTML = stuck.size ? ART.hurdle + 'a D or F to fix' : ''; startLanes();

  const from = blank ? 0 : 1; // the first one is already on top
  $('moves').innerHTML = `<div class="marks">${m.fix.slice(from, from + 3).map(fixCard).join('')}</div>${m.fix.length > from + 3 ? `<details class="rest"><summary>Show ${m.fix.length - from - 3} more to fix</summary><div class="marks">${m.fix.slice(from + 3).map(fixCard).join('')}</div></details>` : ''}` +
    (m.plan.length ? `<h3 style="padding:${m.fix.length > from ? 22 : 0}px 0 10px">${state.grade < 12 ? 'Classes to plan' : 'Still open'}</h3><ul class="todo">${m.plan.slice(0, 4).map(planRow).join('')}</ul>${m.plan.length > 4 ? `<details class="rest"><summary>Show ${m.plan.length - 4} more</summary><ul class="todo">${m.plan.slice(4).map(planRow).join('')}</ul></details>` : ''}` : '') +
    m.tips.map(t => `<p class="soft" style="padding-top:12px">${esc(t)}</p>`).join('') +
    (nextYear && !state.sample ? `<p style="padding-top:16px"><button class="line" data-edit="${nextYear}">Plan ${LABEL[nextYear]}</button></p>` : '');
  const kept = state.sample ? ['ms', '9', '10'] : ['ms', '9', '10', '11', '12', 'out'].filter(k => k === 'out' || inYear(k).length || +k <= state.grade);
  $('years').innerHTML = kept.map(k => { const mine = inYear(k), name = k === 'out' ? 'Summer, online and college' : LABEL[k]; return `<div class="yr"><h3>${name}</h3>${state.sample ? '<span></span>' : `<button class="plain" data-edit="${k}">${mine.length ? 'Edit' : 'Add'}<span class="vh"> ${name}</span></button>`}<p class="soft">${!mine.length ? 'Nothing yet' : state.sample ? mine.map(([e]) => `${esc(nameOf(e))} <span>${marks(e)}</span>`).join(', ') : mine.length === 1 ? '1 class' : mine.length + ' classes'}</p></div>`; }).join('');
  const ahead = ['10', '11', '12'].filter(k => +k > (state.grade || 9) && !inYear(k).length); $('other').hidden = !ahead.length; $('other').innerHTML = ahead.map(k => `<button class="plain" data-edit="${k}">Plan ${LABEL[k]}</button>`).join('');
  if (!state.list.length) $('moves').innerHTML = ''; $('nexthead').hidden = !$('moves').textContent.trim(); // no heading over nothing
  $('yhead').textContent = state.sample ? 'Their classes' : 'Your classes'; $('yrow').hidden = state.sample;
  const required = GRAD.reduce((a, [k]) => a + (k === 'elec' ? 0 : Math.min(r.grad.now.got[k], r.grad.plan.need[k])), 0); // every finished credit over a need is an elective
  $('grad').innerHTML = GRAD.map(([k, label]) => [k, label, k === 'elec' ? Math.min(r.grad.plan.got.elec, r.grad.now.total - required) : Math.min(r.grad.now.got[k], r.grad.plan.need[k]), r.grad.plan.got[k], r.grad.plan.need[k]]).sort((x, y) => (x[3] >= x[4]) - (y[3] >= y[4])).map(([k, label, now, plan, need]) => {
    const note = k === 'lang' ? (r.grad.plan.langFromMiddle ? ' Middle school covers a level, but not the credits, so electives go up.' : ' Two levels of the same language.') : k === 'math' ? ' Must include Algebra 1 or Integrated Math 1.' : k === 'pe' && r.grad.plan.peOff ? ` Sports take ${r.grad.plan.peOff} off the usual 20. They earn no credits, so electives go up.` : k === 'elec' ? ' Extra credits from other subjects count here. Your transcript lists them under their own subject.' : '';
    return `<li><b>${label}</b><span>${now} of ${need}${plan > now ? `, ${plan - now} on the way` : ''}</span><div class="bar" aria-hidden="true"><s style="width:${need ? plan / need * 100 : 100}%"></s><s style="width:${need ? now / need * 100 : 100}%"></s></div>${note ? `<span class="soft small" style="grid-column:1/-1">${note.trim()}</span>` : ''}</li>`;
  }).join('') + `<li><b>A-G years before 12th grade</b><span>${r.before12} of 11</span><span class="soft small" style="grid-column:1/-1">UC wants 11 of the 15 years finished before senior year starts. This counts classes in progress, but not years that a higher class covers.</span></li>`;
  $('addsome').hidden = !!state.list.length; $('sum').hidden = true; $('copied').textContent = '';
  if (fresh && !state.sample && !LOOK.result && a === 'You finished everything.') confetti();
}
const planRow = p => `<li><b>${p.name}</b><i>${p.need}</i><span>${p.idea}</span></li>`;
const fixCard = f => `<div class="fix">${ART.hurdle}<b>${esc(f.text)}</b><span class="soft">${esc(f.tip)}</span></div>`;
const marks = e => { if (COURSES[e.course].sport) return e.s1 ? 'exemption approved' : 'not finished'; const s = COURSES[e.course].semester || e.from === 'college' ? [e.s1] : [e.s1, e.s2]; return s.some(Boolean) ? s.map(x => x || '–').join('/') : ''; };
let last;

// ---------- motion: only answers what the student did ----------
function jog(el, ms) { if (!el || calm()) return; el.classList.add('run'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('run'), ms); }
function hop(el) { if (!el || calm()) return; el.classList.add('hop'); setTimeout(() => el.classList.remove('hop'), 1050); }
function tween(from, to, ms, set, runner, win) {
  if (calm() || from === to || !window.requestAnimationFrame || document.hidden) return set(to);
  const t0 = performance.now(), el = runner?.querySelector('.runner'); set(from); if (el) jog(el, ms);
  const mine = turn; let over = false; const end = () => { if (over || mine !== turn) return; over = true; set(to); if (win) hop(el); };
  const tick = t => { if (over || mine !== turn) return; const k = Math.min(1, Math.max(0, (t - t0) / ms)); if (k === 1) return end(); set(from + (to - from) * (1 - (1 - k) ** 3)); requestAnimationFrame(tick); };
  requestAnimationFrame(tick); setTimeout(end, ms + 400); // the true number always lands, even if the browser pauses drawing
}
let watch;
function startLanes() { // each lane runs when the student can actually see it
  watch?.disconnect(); clearTimeout(startLanes.t);
  const roads = [...document.querySelectorAll('.road')], waiting = new Set(roads);
  const run = (el, wait = 0) => { if (!waiting.delete(el)) return; watch?.unobserve(el); el.style.setProperty('--d', wait + 'ms'); el.style.setProperty('--x', el.dataset.x);
    const m = el.querySelector('.runner'); if (+el.dataset.x) setTimeout(() => jog(m, 1600), wait); if (+el.dataset.x === 1) setTimeout(() => { hop(m); burst(el, true); }, wait + 1600); };
  if (calm() || !window.IntersectionObserver) return roads.forEach(el => run(el));
  watch = new IntersectionObserver(es => es.filter(e => e.isIntersecting).forEach((e, i) => run(e.target, 150 + i * 180)), { threshold: .9 }); roads.forEach(el => watch.observe(el));
}
// A few dots fly out of what was just tapped.
function burst(el, right) {
  if (calm() || !el?.isConnected) return; const b = el.getBoundingClientRect(), x = right ? b.right - 20 : b.left + b.width / 2, y = b.top + b.height / 2;
  for (let i = 0; i < 10; i++) { const d = document.createElement('div'), a = i / 10 * 6.28; d.className = 'dot'; d.style.cssText = `left:${x}px;top:${y}px;background:${['#ffc928', '#bd3d26', '#8ed08a', '#3f8fd0'][i % 4]};--dx:${(Math.cos(a) * (b.width / 3 + 34)).toFixed()}px;--dy:${(Math.sin(a) * 42).toFixed()}px`; document.body.append(d); setTimeout(() => d.remove(), 700); }
}
function confetti() {
  if (calm()) return;
  for (let i = 0; i < 70; i++) { const c = document.createElement('div'); c.className = 'conf'; c.style.cssText = `left:${Math.random() * 100}%;background:${['#ffc928', '#bd3d26', '#8ed08a', '#fff'][i % 4]};--dx:${Math.random() * 160 - 80}px;--t:${1.8 + Math.random() * 1.4}s;--w:${Math.random() * .6}s`; document.body.append(c); setTimeout(() => c.remove(), 4200); }
}
function summary(r) {
  const m = moves(r), L = [state.sample ? 'EXAMPLE with a made-up student, from the "Am I on track?" checker' : 'My classes, from the "Am I on track?" checker (student project, please double-check)', `Grade ${state.grade}. GPA ${two(r.gpa.plain)}, weighted ${two(r.gpa.weighted)}, UC/CSU ${two(r.ucg.capped)}`, `Diploma: ${r.grad.now.total} of 230 credits done. A-G: ${r.uc.now.total} of 15 years done.`];
  if (m.fix.length) L.push('', 'To fix:', ...m.fix.map(f => `- ${f.text} ${f.tip}`));
  if (m.plan.length) L.push('', 'To plan:', ...m.plan.map(p => `- ${p.name}, ${p.need}: ${p.idea}`));
  if (m.tips.length) L.push('', ...m.tips);
  L.push('', 'Classes:'); for (const [k, label] of WHENS) for (const [e] of rows(x => x.when === k)) L.push(`- ${label}: ${nameOf(e)}${e.course === UNSURE ? ' (not sure what kind of class, so it is left out)' : e.as ? ` (counted as ${kindName(e.course)})` : ''} ${marks(e) || '(no grade yet)'}${e.from && e.when !== 'ms' ? `, ${e.from === 'old' ? 'old high school' : `${WHERE[e.from][0].toLowerCase()}, ${e.cr ? crOf(e) + ' credits approved' : 'credit not approved yet'}`}` : ''}`);
  return L.join('\n');
}

// ---------- taps ----------
const wayBack = from => { comeBack = from; try { history.replaceState({ ...history.state, comeBack }, ''); } catch {} };
function keepDraft() { state.list.push({ course: draft.course, when: draft.when, s1: '', s2: '', ...(draft.as ? { as: draft.as } : {}), ...(draft.from === 'old' ? { from: 'old' } : draft.from || draft.when === 'ms' ? { from: draft.from || 'hs', cr: 0 } : {}) }); draft = null; stash(); save(); }
// Leaving with a half-filled form: ask first, so nothing typed gets lost.
function unfinished() {
  if (state.step !== 'out' || !pending() || ready()) return false;
  toast(draft.as || draft.course ? `Finish ${pending()} first, or press Cancel.` : `Pick what fits "${pending()}" first, or press Cancel.`, null, 5000);
  ($(!draft.as && !draft.course ? 'q' : !draft.course ? 'kind' : draft.from === undefined ? 'form' : 'outwhen'))?.scrollIntoView?.({ block: 'center' }); return true;
}
function saveOut() { const name = pending(); keepDraft(); toast(`Added ${name}. Now fill in the grade.`); sound('tick'); hop($('mini').firstChild); redrawOut('addout'); }
// A half-filled form and the way back survive a refresh, in this tab only.
const FORM = 'on-track-form';
function stash() { try { if (draft && pending()) sessionStorage.setItem(FORM, JSON.stringify(draft)); else sessionStorage.removeItem(FORM); } catch {} }
function unstash() { try { const d = JSON.parse(sessionStorage.getItem(FORM)); if (!d || typeof d !== 'object') return; const out = {}; if (COURSES[d.course] && !COURSES[d.course].sport) out.course = d.course; if (clean(d.as)) out.as = clean(d.as); if (['', 'hs', 'college', 'old'].includes(d.from)) out.from = d.from; if (d.when in ORDER) out.when = d.when; if (clean(d.q)) out.q = clean(d.q); if (out.course || out.as || out.q) draft = out; } catch {} }
const yearStep = x => typeof x === 'string' && /^(ms|9|10|11|12)$/.test(x) ? x : null;
for (const kind of ['click', 'change', 'input']) document.addEventListener(kind, stash);
const fresh = () => { editing = false; draft = comeBack = got = null; stashRead(); state = { grade: null, sample: false, list: [], step: 'grade' }; };
$('hero').innerHTML = ART.runner;
const leave = to => {
  const el = $('hero'); if (calm() || el.hidden || !el.animate || el.away) return go(to);
  el.away = true; el.animate([{ transform: 'none' }, { transform: 'translateX(-14px)', offset: .2 }, { transform: 'translateX(80vw)' }], { duration: 620, easing: 'ease-in' }); setTimeout(() => { el.away = false; if (state.step === 'welcome' && !state.sample) go(to); }, 560);
};
$('begin').addEventListener('click', () => leave(state.list.length && state.grade ? 'result' : 'grade')); $('upload').addEventListener('click', () => leave('file'));
$('again').addEventListener('click', () => go('file'));
$('hero').addEventListener('click', () => hop($('hero').firstChild));
document.querySelectorAll('[data-motion]').forEach(b => b.addEventListener('click', () => {
  const on = calm(); motion(on); try { localStorage.setItem('on-track-motion', on ? 'on' : 'off'); } catch {}
  if (on && state.step === 'result') { shown.lap = 0; shown.n = [0, 0, 0]; drawResult(); }
}));
$('example').addEventListener('click', () => { own = structuredClone(state); state = structuredClone(SAMPLE); go('result'); });
$('mine').addEventListener('click', () => { state = own || load(); own = null; if (state.list.length || state.grade) return go(state.step !== 'welcome' ? state.step : state.list.length ? 'result' : 'grade'); const half = draft; fresh(); draft = half; go('grade'); });
$('steps').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (!b || unfinished()) return; const all = stops(); go(b.dataset.go, all.indexOf(b.dataset.go) < all.indexOf(yearOf(state.step)) ? 'back' : 'fwd'); });
$('back').addEventListener('click', () => { if (unfinished()) return; const to = prevStep(); if (to === 'result') editing = false; go(to, 'back'); });
$('next').addEventListener('click', e => {
  if (e.detail > 1) return; // a double click must not skip a screen
  if (unfinished()) return; if (state.step === 'out' && draft && ready()) return saveOut();
  if (state.step === 'check') return useRead();
  const to = nextStep(); if (to === 'result') editing = false; go(to); });
$('step').addEventListener('click', e => {
  const t = e.target.closest('[data-grade]'), c = e.target.closest('[data-c]'), h = e.target.closest('[data-add]');
  if (FILES.includes(state.step) && clickRead(e.target)) return;
  if (e.target.id === 'tofile') return go('file');
  if (t) { state.grade = +t.dataset.grade; const done = editing; editing = false; save(); go(done && state.list.length ? 'result' : 'ms'); }
  else if (c) { const name = c.dataset.c; c.getAttribute('aria-pressed') === 'true' ? drop(name) : add(name); const b = [...$('groups').querySelectorAll('[data-c]')].find(x => x.dataset.c === name); (b || $('step').querySelector('h1')).focus({ preventScroll: true }); if (b?.getAttribute('aria-pressed') === 'true') burst(b); }
  else if (e.target.id === 'usual') { for (const n of leftOf(yearOf(state.step))) add(n); e.target.remove(); $('next').focus({ preventScroll: true }); }
  else if (e.target.id === 'addout') { draft = {}; redrawOut('q'); }
  else if (e.target.id === 'cancelout') { draft = null; redrawOut('addout'); }
  else if (e.target.id === 'other-class') { draft = {}; redrawOut('q'); }
  else if (e.target.id === 'saveout') { if (ready()) saveOut(); }
  else if (e.target.closest('[data-drop]')) { const i = +e.target.closest('[data-drop]').dataset.drop, [gone] = state.list.splice(i, 1); save(); redrawOut('addout'); toast(`Took off ${nameOf(gone)}.`, () => { state.list.splice(i, 0, gone); save(); redrawOut('addout'); }); }
  else if (e.target.closest('[data-own]')) { const as = clean(e.target.closest('[data-own]').dataset.own); if (!as) return; if (state.step !== 'out' && (draft?.as || draft?.course)) { const from = state.step; go('out'); if (!editing) wayBack(from); nameNext(); unfinished(); return; } draft = { as }; if (state.step === 'out') redrawOut('kind'); else { const from = state.step; go('out'); if (!editing) wayBack(from); nameNext(); $('kind').focus({ preventScroll: true }); } }
  else if (e.target.id === 'agree') { draft.course = e.target.dataset.kindis; redrawOut('kind'); }
  else if (h && state.step === 'out') { draft = { course: h.dataset.add }; redrawOut('other-class'); }
  else if (h) { const name = h.dataset.add; $('q').value = ''; hits();
    if (inYear(yearOf(state.step)).some(([x]) => x.course === name) && (!COURSES[name].repeatable || COURSES[name].sport)) toast(`${name} is already in.`); else if (add(name) !== false && inYear(yearOf(state.step)).some(([x]) => x.course === name)) toast(`Added ${name}.`);
    $('q').focus(); }
  else if (e.target.matches('.sem input')) { const s = e.target.dataset, x = bag()[s.i]; if (x[s.s] === e.target.value) { x[s.s] = ''; e.target.checked = false; save(); } }
});
$('step').addEventListener('change', e => {
  const t = e.target, x = bag()[t.dataset.i]; if (FILES.includes(state.step) && changeRead(t, x)) return;
  if (t.id === 'kind') { draft.course = COURSES[t.value] ? t.value : undefined; if (draft.course) $('agree')?.remove(); formCheck(); return; }
  if (t.dataset.kind !== undefined) { if (!COURSES[t.value]) return; x.course = t.value; save(); // a hidden semester 2 grade stays, in case they switch back
    drawOut(); $('step').querySelector(`[data-kind][data-i="${t.dataset.i}"]`).focus({ preventScroll: true }); return; }
  if (t.name === 'from') { draft.from = t.value; if (t.value === 'college' && draft.as && /^Integrated/.test(draft.course)) draft.course = undefined; if (!t.value && draft.when !== 'ms' && !summer(draft.when || '')) draft.when = ''; drawOut(); $('step').querySelector(`[name=from][value="${t.value}"]`).focus({ preventScroll: true }); return; }
  if (t.id === 'outwhen') { draft.when = t.value; formCheck(); return; }
  if (t.dataset.cr !== undefined) { x.cr = +t.value; save(); drawOut(); $('step').querySelector(`[data-cr][data-i="${t.dataset.i}"]`).focus({ preventScroll: true }); return; }
  if (t.matches('.tick input')) { x.s1 = t.checked ? 'P' : ''; save(); if (t.checked) burst(t.parentNode); return; }
  if (!e.target.matches('.sem input')) return; const s = e.target.dataset; bag()[s.i][s.s] = e.target.value; save(); if (cOrBetter(e.target.value)) burst(e.target.parentNode); });
$('step').addEventListener('input', e => { if (e.target.id !== 'q') return; if (draft) draft.q = e.target.value; hits(); });
$('step').addEventListener('keydown', e => { if (e.isComposing || e.keyCode === 229) return; // still putting a Korean or Japanese letter together
  if (e.target.id === 'q' && e.key === 'Enter') { e.preventDefault(); $('hits').querySelector('button')?.click(); }
  if (e.key === ' ' && e.repeat && e.target.matches('.sem input')) return e.preventDefault(); // holding the key is one press
  if (e.key === ' ' && e.target.checked && e.target.matches('.sem input')) { e.preventDefault(); const s = e.target.dataset; bag()[s.i][s.s] = ''; e.target.checked = false; save(); } // the browser ignores Space on a chosen grade
  });
$('ag').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const open = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', open); $(b.getAttribute('aria-controls')).hidden = !open; if (open) hop(b.querySelector('.runner')); });
$('result').addEventListener('click', e => { const b = e.target.closest('[data-edit]'); if (!b) return; editing = true; go(b.dataset.edit); });
$('regrade').addEventListener('click', () => { editing = true; go('grade'); });
$('wipe').addEventListener('click', () => {
  const kept = state; fresh(); go('welcome'); save();
  toast('Cleared your classes.', () => { state = kept; go('result'); save(); });
});
$('copy').addEventListener('click', async () => {
  const text = summary(last);
  try { await navigator.clipboard.writeText(text); $('copied').textContent = 'Copied.'; }
  catch { $('sum').hidden = false; $('sum').value = text; $('sum').select(); $('copied').textContent = 'Copy it from the box below.'; }
});
// The browser's own Back and Forward move between screens.
window.addEventListener('popstate', e => {
  const h = e.state; if (!h?.step) return; const dir = (h.n ?? at - 1) < at ? -1 : 1, was = [state.step, editing, state.sample].join(); at = h.n ?? at - 1;
  const empty = !h.sample && !state.sample && !state.grade && !state.list.length; if (empty && !['welcome', 'grade', ...FILES].includes(h.step) && state.step === 'welcome') return history.go(dir); // screens from before Start over
  if (h.sample && !state.sample) { own = structuredClone(state); state = structuredClone(SAMPLE); } else if (!h.sample && state.sample) { state = own || load(); own = null; }
  editing = !!h.editing && state.list.length > 0; go(h.step === 'result' && !state.list.length && !state.grade || empty && !['grade', ...FILES].includes(h.step) ? 'welcome' : h.step, 'back', 'back');
  if (state.step === 'out' && !editing) { comeBack = yearStep(h.comeBack); nameNext(); }
  if (was === [state.step, editing, state.sample].join() && dir < 0 && at > 0) history.go(-1); // the same screen again: keep going
});
// The same page open in two tabs: take over what the other one saved.
window.addEventListener('storage', e => {
  if (e.key !== KEY && e.key !== null) return; if (state.sample) { own = null; const now = load(); if (!now.grade && !now.list.length) draft = comeBack = null; return; }
  const step = state.step; state = load(); if (!state.grade && !state.list.length) { editing = false; draft = comeBack = null; stash(); } else state.step = step; if (FILES.includes(step)) return; go(state.step, 'fwd', 'tab');
});
unstashRead(); try { const h = history.state; if (FILES.includes(h?.step) && !h.sample) state.step = h.step; } catch {} // a refresh in the middle of it
if (!ALONE.includes(state.step) && !path().includes(state.step)) state.step = state.list.length ? 'result' : 'welcome'; // for example, closed while planning a later year
if (state.grade || state.list.length) unstash(); else stash();
if (state.step === 'out') try { comeBack = yearStep(history.state?.comeBack); } catch {}
go(state.step);
if (state.step !== 'out' && pending()) toast(`${pending()} isn't added yet. Finish it with your summer and outside classes.`, null, 5000);
$('hero').firstChild.classList.add('run');
window.TAP = TAP; window.findClass = find; window.USUAL = USUAL; window.guessKind = guess;
}
