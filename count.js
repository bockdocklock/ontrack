// Counts visits, so we know how many people use the site. It sends one of four words and nothing else:
// "New visitor", "Came back" (once a day), "Got a result" (once ever) or "Test". Never a class, a grade or a name.
// A small note in this browser remembers what was counted already. If the counter is blocked, nothing changes on the page.
'use strict';
{
const TO = 'https://docs.google.com/forms/d/e/1FAIpQLSfcg7e_oOc_w1Pc6_Or8cPfjh7NUTLW_VKIgFlLn7noSeJj3Q/formResponse', FIELD = 'entry.1881270723', NOTE = 'on-track-count';
const read = () => { try { const n = JSON.parse(localStorage.getItem(NOTE)); return n && typeof n === 'object' ? n : {}; } catch { return {}; } };
const keep = n => { try { localStorage.setItem(NOTE, JSON.stringify(n)); return localStorage.getItem(NOTE) !== null; } catch { return false; } };
const home = location.hostname === 'bockdocklock.github.io', word = home ? location.hash : '';
const person = home && !navigator.webdriver && !/bot|crawl|spider|headless|lighthouse|preview/i.test(navigator.userAgent) && navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl;
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'); };
const send = what => fetch(TO, { method: 'POST', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true, body: new URLSearchParams({ [FIELD]: what }) });
// The note is written first, so two tabs don't count twice, and taken back if the message didn't leave.
const once = async (what, change) => { const before = read(); if (!keep({ ...before, ...change })) return; try { await send(what); } catch { keep(before); } };
const looked = new Promise(done => { const look = () => { if (document.visibilityState !== 'visible') return; document.removeEventListener('visibilitychange', look); setTimeout(done, 1500); }; document.addEventListener('visibilitychange', look); look(); }); // a tab nobody looked at isn't a visit
let line = Promise.resolve(); const next = job => { line = line.then(() => looked).then(job).catch(() => {}); };
const visit = async () => { const n = read(), d = today(); if (!n.off && n.day !== d) await once(n.day ? 'Came back' : 'New visitor', { day: d }); };
const COUNT = { result() { if (person && !read().result) next(async () => { await visit(); const n = read(); if (!n.off && n.day && !n.result) await once('Got a result', { result: true }); }); } };
if (word === '#dontcount') COUNT.say = keep({ ...read(), off: true }) ? 'Visits from this browser won\'t be counted.' : 'This browser can\'t remember that, so its visits may be counted.';
else if (word === '#docount') { const n = read(); delete n.off; keep(n); COUNT.say = 'Visits from this browser are counted again.'; }
else if (word === '#counttest') send('Test').catch(() => {});
if (person) next(visit);
window.COUNT = COUNT;
}
