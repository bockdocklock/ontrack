// The moving stadium. Only drawings live here, no rules about classes or credits.
{
const N = '#12233f', make = (html) => { const t = document.createElement('div'); t.innerHTML = html; return t.firstElementChild; };
// Shared colours for every copy of the runner
document.body.prepend(make(`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <radialGradient id="rb" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#ffe27a"/><stop offset=".55" stop-color="#ffc21f"/><stop offset="1" stop-color="#ee8a1c"/></radialGradient>
  <linearGradient id="rs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff7b5c"/><stop offset="1" stop-color="#e8432a"/></linearGradient>
  <linearGradient id="gt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9583c"/><stop offset="1" stop-color="#a22f1d"/></linearGradient>
  <linearGradient id="gg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ecb6f"/><stop offset="1" stop-color="#3f9a4c"/></linearGradient>
  <linearGradient id="gd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb21a"/><stop offset="1" stop-color="#ffe27a"/></linearGradient></defs></svg>`));
const shoe = x => `<path d="M${x - 3} 53.500h7q5 1 5.500 4.500h-12.500Z" fill="url(#rs)" stroke="${N}" stroke-width="1.300" stroke-linejoin="round"/><path d="M${x - 3} 58h12.500" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>`;
const runner = `<svg class="runner rich" viewBox="0 0 64 60" aria-hidden="true"><ellipse class="shade" cx="32" cy="59" rx="18" ry="2.600"/>
  <g class="arm back"><path d="M18 30l-8 4 3 7"/></g>
  <g class="a"><path class="leg" d="M26 40v13"/>${shoe(26)}</g><g class="b"><path class="leg" d="M36 40v13"/>${shoe(36)}</g>
  <g class="body"><g class="tail"><path d="M14.500 18 2.500 12.500l3.500 5-6 4 13.500 1.500Z" fill="url(#rs)" stroke="${N}" stroke-width="1.300" stroke-linejoin="round"/></g>
    <circle cx="31" cy="25" r="18" fill="url(#rb)" stroke="${N}" stroke-width="1.600"/><ellipse cx="22.500" cy="31" rx="3.200" ry="2" fill="#ff8f5a" opacity=".7"/><ellipse cx="45" cy="33" rx="2.400" ry="1.800" fill="#ff8f5a" opacity=".7"/>
    <path d="M14.400 18Q31 11 47.600 18L48.900 23.500Q31 16.500 13.100 23.500Z" fill="url(#rs)" stroke="${N}" stroke-width="1.300"/><path d="M14 20.800Q31 13.700 48.200 20.800" fill="none" stroke="#fff" stroke-width="1.500"/>
    <ellipse cx="24" cy="12.200" rx="6" ry="2.600" fill="#fff" opacity=".55" transform="rotate(-18 24 12.200)"/>
    <g class="face go" fill="${N}"><g class="blink"><ellipse cx="34" cy="28" rx="2.500" ry="3.500"/><ellipse cx="42.500" cy="28" rx="2.500" ry="3.500"/><circle cx="35" cy="26.700" r="1" fill="#fff"/><circle cx="43.500" cy="26.700" r="1" fill="#fff"/></g><path d="M33 33.500h10q-1 6-5 6t-5-6Z"/><path d="M35.500 37.500q2.500-1.800 5 0-1 2-2.500 2t-2.500-2Z" fill="#ff7a6b"/></g>
    <g class="face worried" fill="${N}"><ellipse cx="34" cy="28.500" rx="2.400" ry="3"/><ellipse cx="42.500" cy="28.500" rx="2.400" ry="3"/><path d="M31 24.500l5-1.800M45.500 24.500l-4.500-1.800M34.500 37.500q3.800-3.500 7.500 0" fill="none" stroke="${N}" stroke-width="1.800" stroke-linecap="round"/><path d="M50 14q4 5 0 7-4-2 0-7Z" fill="#7cc8ff" stroke="${N}" stroke-width="1"/></g>
    <g class="face proud" fill="none" stroke="${N}" stroke-width="2.200" stroke-linecap="round"><path d="M31.500 29q2.500-4 5 0M40 29q2.500-4 5 0"/><path d="M32.500 33.500h11q-1 6.500-5.500 6.500t-5.500-6.500Z" fill="${N}"/></g></g>
  <g class="arm front"><path d="M27 33l7 5 6-3"/></g></svg>`.replace(/(\d\.\d)00\b/g, '$1');
const hurdle = `<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M5 25V8M21 25V8M2 25h6M18 25h6" stroke="var(--h,#e9eef6)" stroke-width="2.500" fill="none" stroke-linecap="round"/><rect x="1.500" y="2.500" width="23" height="8" rx="2" fill="#fff" stroke="${N}" stroke-width="1.300"/><path d="M5 3l-2 7M11.500 3l-2 7M18 3l-2 7M23.500 4l-1.500 6" stroke="#c22c2c" stroke-width="3"/></svg>`;

// ---------- the moving stadium, drawn on a canvas 360 units tall and as wide as the screen needs
const H = 360, GROUND = 292;
const SKY = [ // day, sunset, night. Everything in between is mixed.
  { top: [92, 176, 250], low: [226, 244, 255], far: [150, 205, 140], near: [96, 172, 108], stand: [206, 214, 232] },
  { top: [70, 52, 132], low: [255, 150, 96], far: [150, 92, 120], near: [92, 66, 112], stand: [130, 104, 150] },
  { top: [10, 16, 52], low: [52, 62, 140], far: [36, 48, 98], near: [22, 32, 74], stand: [52, 62, 110] }];
const mix = (a, b, u) => a.map((v, i) => v + (b[i] - v) * u), css = (v, a = 1) => `rgba(${v.map(Math.round)},${a})`, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const rnd = n => { const s = Math.sin(n * 127.1) * 43758.5; return s - Math.floor(s); };
const FANS = ['#ffc928', '#ff5a3c', '#fff', '#5fc9f3', '#8fd694'], SKIN = ['#f3c9a4', '#c98d62', '#8a5a3c', '#e8b48c'];
let runs = 0;
const still = () => document.documentElement.classList.contains('still');

function stadium(canvas, card) { // card: the box next to the runner on a wide screen, so the runner never ends up behind it
  const x = canvas.getContext?.('2d'); if (!x) return { flat: true, welcome() { hero.hidden = false; }, result() {}, wake() {}, frame() {} }; // no canvas: show the drawn runner instead
  let W = 640, k = 1, t = 0, dist = 0, speed = 0, y = 0, vy = 0, squash = 0, sky = 0, skyTo = 0, cheer = 0, bits = [], dust = [], hurdles = [], signs = [], mode = '', end = 0, goal = 0, credits = 0, plan = 0, stuck = false, won = false, at = .5, run = 0, before = null, beat = 0;
  const LENGTH = 1900; // how far 230 credits is
  const X = () => W * at;
  function size() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; const d = Math.min(2, window.devicePixelRatio || 1); canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); k = canvas.height / H; W = canvas.width / k; place(w); }
  function place(w) { // where the runner stands. Worked out again on every resize.
    if (mode === 'result') { at = w > 899 ? .42 : .36; return; }
    const c = card?.getBoundingClientRect?.(), o = canvas.getBoundingClientRect(), beside = c && c.width && o.width && c.top < o.bottom - o.height * .25;
    at = beside ? clamp((c.right - o.left + o.width) / 2 / o.width, .5, .85) : w > 899 ? .72 : .5;
  }
  const tone = n => { const i = Math.min(1, Math.floor(sky)); return mix(SKY[i][n], SKY[i + 1][n], Math.min(1, sky - i)); };
  const shape = (color, f) => { x.fillStyle = color; x.beginPath(); f(); x.fill(); };
  const line = (color, w, ...p) => { x.strokeStyle = color; x.lineWidth = w; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); };
  const box = (a, b, w, h, r) => x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h);
  const hills = (color, base, tall, slow, wave) => shape(color, () => { x.moveTo(0, H); for (let i = 0; i <= W + 10; i += 10) { const p = (i + dist * slow) * wave; x.lineTo(i, base - tall * (Math.sin(p) + .45 * Math.sin(p * 2.3 + 1))); } x.lineTo(W, H); });

  function person() { // legs with knees, arms, a tail that flutters, and a face that knows how it is going
    if (!Number.isFinite(y + vy + squash + speed + cheer + dist)) heal(); // one bad number would hide the runner for good
    const px = X(), step = dist * .085, air = y < -2, run = speed > .4, tall = 1 + clamp(-vy * .016, -.16, .16) - squash * .22, bob = run && !air ? Math.abs(Math.sin(step)) * 7 : Math.sin(t * 3) * 2;
    shape(`rgba(20,10,40,${.3 * Math.max(.25, 1 + y / 170)})`, () => x.ellipse(px, GROUND + 3, 34 * (1 + y / 300), 7, 0, 0, 7));
    x.save(); x.translate(px, GROUND + y); x.scale(1 / tall, tall); x.lineCap = x.lineJoin = 'round';
    const leg = (o, back) => { const a = air ? (back ? -.9 : .75) : run ? Math.sin(step + o) : (back ? -.16 : .16), hx = back ? -7 : 9, kx = hx + Math.sin(a) * 15, ky = -26 + Math.cos(a) * 14, b = air ? a - .5 : run ? a - Math.max(0, Math.cos(step + o)) * 1.25 : a, fx = kx + Math.sin(b) * 14, fy = ky + Math.cos(b) * 13;
      line(back ? '#0c1730' : '#14233f', 9, [hx, -26], [kx, ky], [fx, fy]); x.save(); x.translate(fx + 5, fy); x.rotate(run ? -b * .5 : 0); shape(back ? '#d9dde8' : '#fff', () => box(-9, -5, 24, 11, 5)); x.strokeStyle = '#14233f'; x.lineWidth = 2.5; x.stroke(); x.fillStyle = '#ff5a3c'; x.fillRect(-4, 1, 14, 2.6); x.restore(); };
    const arm = (o, back) => { const a = air ? -1.9 : cheer > 0 ? -2.6 + Math.sin(t * 18 + o) * .3 : run ? Math.sin(step + o) * .8 - .25 : -.3, sx = back ? 22 : -25, sy = (back ? -50 : -43) - bob, ex = sx + Math.sin(a) * 17, ey = sy + Math.cos(a) * 13, hx = ex + Math.cos(a) * 13, hy = ey - Math.abs(Math.sin(a)) * 9;
      x.strokeStyle = '#14233f'; x.lineWidth = 7; x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(ex, ey, hx, hy); x.stroke(); shape('#fff', () => x.arc(hx, hy, 6, 0, 7)); x.lineWidth = 2.5; x.stroke(); };
    arm(0, true); leg(Math.PI, true); leg(0, false);
    x.translate(0, -62 - bob); x.rotate(run ? .09 : 0);
    for (let j = 0; j < 2; j++) shape(j ? '#ff5a3c' : '#ff7b5c', () => { const len = run ? 44 : 26, drop = run ? 0 : 16, w = i => Math.sin(t * (run ? 20 : 5) - i * .8 + j) * i * .9; x.moveTo(-34, -16); for (let i = 0; i <= 8; i++) x.lineTo(-34 - len * i / 8, -17 + j * 5 + drop * i / 8 + w(i)); for (let i = 8; i >= 0; i--) x.lineTo(-34 - len * i / 8, -9 + j * 5 + drop * i / 8 + w(i)); });
    const g = x.createRadialGradient(10, -14, 4, 0, 0, 40); g.addColorStop(0, '#ffe486'); g.addColorStop(.5, '#ffc928'); g.addColorStop(1, '#f09a1a'); shape(g, () => x.arc(0, 0, 37, 0, 7));
    x.save(); x.clip(); shape('rgba(255,255,255,.5)', () => x.ellipse(15, -28, 11, 5, .5, 0, 7));
    shape('#ff5a3c', () => { x.moveTo(-40, -22); x.quadraticCurveTo(0, -32, 40, -20); x.lineTo(40, -8); x.quadraticCurveTo(0, -20, -40, -9); }); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.moveTo(-40, -15); x.quadraticCurveTo(0, -26, 40, -14); x.stroke(); x.restore();
    x.strokeStyle = '#14233f'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 37, 0, 7); x.stroke();
    const joy = air || cheer > 0 || won, worry = stuck && !run && !air, blink = !still() && t % 3.4 < .12 ? .12 : 1;
    for (const e of [8, 25]) { if (joy) { x.lineWidth = 3.5; x.beginPath(); x.arc(e, 4, 5, Math.PI, 0); x.stroke(); } else { shape('#14233f', () => x.ellipse(e, worry ? 2 : 1, 4.3, 6.4 * blink, 0, 0, 7)); if (blink === 1) shape('#fff', () => x.arc(e + 1.4, -1.5, 1.6, 0, 7)); } }
    if (worry) { line('#14233f', 3, [2, -7], [11, -10]); line('#14233f', 3, [31, -7], [22, -10]); shape('#7cc8ff', () => { x.moveTo(40, -24); x.quadraticCurveTo(48, -11, 40, -10); x.quadraticCurveTo(32, -11, 40, -24); }); }
    shape('rgba(255,110,90,.55)', () => { x.ellipse(-1, 12, 6, 4, 0, 0, 7); x.ellipse(31, 11, 4, 4, 0, 0, 7); });
    x.strokeStyle = '#14233f'; if (joy) { shape('#7a1f2b', () => { x.arc(16, 12, 8, 0, Math.PI); x.closePath(); }); x.lineWidth = 2.5; x.stroke(); } else { x.lineWidth = 3.2; x.beginPath(); worry ? x.arc(16, 22, 7, 3.7, 5.7) : x.arc(16, 10, 7.5, .35, 2.7); x.stroke(); }
    if (won) { shape('#14233f', () => { x.moveTo(2, -58); x.lineTo(48, -42); x.lineTo(4, -28); x.lineTo(-42, -42); }); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke(); line('#ffc928', 3, [40, -42], [42 + Math.sin(t * 4) * 3, -22]); shape('#ffc928', () => x.arc(42 + Math.sin(t * 4) * 3, -20, 4, 0, 7)); }
    x.rotate(run ? -.09 : 0); x.translate(0, 62 + bob); arm(Math.PI, false); x.restore();
  }

  function tag(text, cx, bottom, color, px) { // a label with a small pointer, always kept on screen
    x.font = `750 ${px}px Gabarito,sans-serif`; x.textAlign = 'center'; const w = (x.measureText(text)?.width || 60) + 20, mid = clamp(cx, w / 2 + 6, W - w / 2 - 6);
    shape(color, () => { box(mid - w / 2, bottom - px - 12, w, px + 12, 8); }); shape(color, () => { x.moveTo(cx - 6, bottom - 1); x.lineTo(cx + 6, bottom - 1); x.lineTo(cx, bottom + 7); }); x.fillStyle = '#14233f'; x.fillText(text, mid, bottom - px * .42 - 1);
  }
  function draw() {
    x.setTransform(k, 0, 0, k, 0, 0);
    x.textAlign = 'center'; // a new or resized canvas forgets this
    const night = Math.max(0, sky - 1), dusk = Math.min(1, sky); let g = x.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, css(tone('top'))); g.addColorStop(1, css(tone('low'))); x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (night) for (let i = 0; i < 80; i++) { x.fillStyle = `rgba(255,255,255,${night * (.4 + .6 * Math.abs(Math.sin(t * 1.3 + i)))})`; x.fillRect(rnd(i) * W, rnd(i + 90) * 130, 1.8, 1.8); }
    const sx = W * .82, sy = 52 + sky * 95; for (const [r, a] of [[86, .12], [60, .2], [44, .3]]) shape(css(mix([255, 226, 120], [255, 120, 80], dusk), a * (1 - night)), () => x.arc(sx, sy, r + Math.sin(t * 2) * 3, 0, 7)); shape(css(mix([255, 222, 96], [255, 112, 72], dusk), 1 - night), () => x.arc(sx, sy, 32, 0, 7));
    if (night) shape(`rgba(244,240,214,${night})`, () => { x.arc(sx, 58, 24, .35, 4.55); x.quadraticCurveTo(sx - 19, 66, sx + 24 * Math.cos(.35), 58 + 24 * Math.sin(.35)); });
    const wide = W + 260; for (let i = 0; i < Math.ceil(wide / 230); i++) { const cx = ((i * 230 - dist * .06 - t * 5) % wide + wide) % wide - 120, cy = 38 + i % 3 * 24; shape(css(mix([255, 255, 255], tone('far'), sky * .4), .78 - night * .5), () => { x.ellipse(cx, cy, 44, 12, 0, 0, 7); x.ellipse(cx - 16, cy - 9, 20, 13, 0, 0, 7); x.ellipse(cx + 13, cy - 13, 24, 17, 0, 0, 7); }); }
    hills(css(tone('far')), 172, 22, .12, .012); hills(css(tone('near')), 196, 15, .22, .018);
    // the stand: roof, crowd, subject boards
    const off = dist * .5, stand = tone('stand'); x.fillStyle = css(mix(stand, [255, 255, 255], .35)); x.fillRect(0, 180, W, 7); x.fillStyle = css(mix(stand, [20, 30, 60], .28)); x.fillRect(0, 187, W, 56); x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0, 187, W, 7);
    for (let r = 0; r < 3; r++) for (let n = Math.floor(off / 14) - 1; n < (off + W) / 14 + 1; n++) { const q = n * 3.7 + r * 51; if (rnd(q + 3) < .08) continue; const px = n * 14 - off + r % 2 * 7, py = 200 + r * 12 - (cheer > 0 ? Math.abs(Math.sin(t * 11 + q)) * 7 : Math.max(0, Math.sin(t * 2.4 + n * .35)) * 3); x.globalAlpha = .95 - night * .2; shape(FANS[Math.floor(rnd(q) * 5)], () => box(px - 4, py - 1, 9, 9, 3)); shape(SKIN[Math.floor(rnd(q + 7) * 4)], () => x.arc(px, py - 4, 3.6, 0, 7)); } x.globalAlpha = 1;
    x.fillStyle = '#14233f'; x.fillRect(0, 230, W, 14); x.fillStyle = '#ffc928'; x.fillRect(0, 230, W, 2);
    for (let n = Math.floor(off / 340) - 1; n < (off + W) / 340 + 1; n++) { const px = n * 340 - off + 90, lit = clamp((sky - .5) * 1.6); line(css(mix([120, 130, 160], [30, 36, 70], night)), 5, [px, 230], [px, 88]); shape(css(mix([90, 100, 130], [26, 30, 60], night)), () => box(px - 27, 72, 54, 24, 4)); if (lit) { g = x.createLinearGradient(0, 96, 0, H); g.addColorStop(0, `rgba(255,246,200,${.32 * lit})`); g.addColorStop(1, 'rgba(255,246,200,0)'); shape(g, () => { x.moveTo(px - 24, 96); x.lineTo(px + 24, 96); x.lineTo(px + 130, H); x.lineTo(px - 130, H); }); } for (let i = 0; i < 6; i++) shape(css(mix([205, 214, 232], [255, 248, 205], lit)), () => x.arc(px - 17 + i % 3 * 17, 79 + Math.floor(i / 3) * 10, 4.2, 0, 7)); }
    // grass and track, with a little grain
    const grass = mix([112, 190, 104], [34, 80, 74], night * .8); x.fillStyle = css(grass); x.fillRect(0, 243, W, 14); x.fillStyle = css(mix(grass, [255, 255, 255], .12)); for (let n = Math.floor(dist / 120) - 1; n < (dist + W) / 120; n++) x.fillRect(n * 120 - dist, 243, 60, 12);
    g = x.createLinearGradient(0, 254, 0, H); const clay = mix([190, 62, 38], [112, 40, 64], night * .75); g.addColorStop(0, css(mix(clay, [30, 10, 20], .18))); g.addColorStop(1, css(mix(clay, [255, 150, 110], .16))); x.fillStyle = g; x.fillRect(0, 254, W, H);
    for (let i = 0; i < 90; i++) { const deep = rnd(i + 200), px = ((rnd(i) * (W + 40) - dist * (.85 + deep * .3)) % (W + 40) + W + 40) % (W + 40) - 20; x.fillStyle = i % 2 ? 'rgba(255,220,190,.22)' : 'rgba(40,0,0,.2)'; x.fillRect(px, 258 + deep * 100, 2 + deep * 4, 1 + deep); }
    x.fillStyle = 'rgba(255,255,255,.92)'; x.fillRect(0, 254, W, 3); x.fillRect(0, 277, W, 2.6); x.fillRect(0, 316, W, 3.6);
    for (const s of signs) { const px = s.x - dist + X(); if (px < -60 || px > W + 60) continue; const half = s.text.length > 5 ? 38 : 24; line('#14233f', 4, [px, 254], [px, 222]); shape('#fff', () => box(px - half, 196, half * 2, 30, 6)); x.strokeStyle = '#14233f'; x.lineWidth = 2.5; x.stroke(); shape('#ff5a3c', () => box(px - half + 1.5, 197.5, half * 2 - 3, 6, 3)); x.fillStyle = '#14233f'; x.font = `800 ${half > 30 ? 13 : 17}px Gabarito,sans-serif`; x.fillText(s.text, px, half > 30 ? 219 : 221); }
    for (const h of hurdles) { const px = h.x - dist + X(); if (px < -40 || px > W + 40) continue; line('#14233f', 4, [px - 9, GROUND + 3], [px - 9, GROUND - 39]); line('#14233f', 4, [px + 12, GROUND + 3], [px + 12, GROUND - 39]); for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#ff5a3c' : '#fff'; x.fillRect(px - 20 + i * 8, GROUND - 43, 8, 13); } x.lineWidth = 2.5; x.strokeStyle = '#14233f'; x.strokeRect(px - 20, GROUND - 43, 48, 13); if (h.text) tag(h.text, px + 4, GROUND - 58, '#fff', 15); }
    if (mode === 'result') { const px = LENGTH - dist + X() + 20; if (px < W + 40) { for (let i = 0; i < 15; i++) for (let j = 0; j < 3; j++) { x.fillStyle = (i + j) % 2 ? '#14233f' : '#fff'; x.fillRect(px - 9 + j * 7 - i * 2.4, 257 + i * 7, 7, 7); } line('#14233f', 5, [px - 2, 258], [px - 2, 150]); line('#14233f', 5, [px + 120, 258], [px + 120, 150]); shape('#ffc928', () => box(px - 12, 136, 146, 34, 7)); x.strokeStyle = '#14233f'; x.lineWidth = 3; x.stroke(); x.fillStyle = '#14233f'; x.font = '800 18px Gabarito,sans-serif'; x.fillText('Graduation', px + 60, 159); } }
    for (const p of dust) shape(`rgba(255,226,205,${p.life * .7})`, () => x.arc(p.x - dist + X(), p.y, p.r * (1.5 - p.life), 0, 7));
    person();
    for (const p of bits) { x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.globalAlpha = Math.min(1, p.life); x.fillStyle = p.c; x.scale(1, Math.cos(p.a * 2.2)); x.fillRect(-p.w / 2, -3, p.w, 6); x.restore(); }
    if (mode === 'result' && dist === goal && !won) tag(`You are here: ${Math.round(credits)} credits, ${230 - Math.round(credits)} to go`, X() + 4, GROUND - 116, '#ffc928', 16);
    if (mode === 'result') { // the scoreboard
      const left = Math.max(12, (W - 1080 / (canvas.clientHeight || H) * H) / 2 + 20); shape('#0b1426', () => box(left, 14, 176, 66, 12)); x.strokeStyle = '#e9eef6'; x.lineWidth = 2.5; x.stroke(); x.textAlign = 'left'; x.fillStyle = '#ffd23f'; x.font = '850 32px Gabarito,sans-serif'; const n = String(Math.round(credits)); x.fillText(n, left + 14, 48); const w = x.measureText(n)?.width || 50; x.fillStyle = '#fff'; x.font = '500 15px Gabarito,sans-serif'; x.fillText('of 230 credits', left + 22 + w, 47);
      shape('rgba(255,255,255,.22)', () => box(left + 14, 60, 148, 9, 4)); if (plan > credits) shape('rgba(255,255,255,.6)', () => box(left + 14, 60, 148 * plan / 230, 9, 4)); if (credits > 5) shape('#ffc928', () => box(left + 14, 60, 148 * credits / 230, 9, 4)); x.textAlign = 'center'; }
  }

  function heal() { y = vy = squash = speed = cheer = 0; if (!Number.isFinite(dist)) dist = mode === 'result' ? goal : 0; dust = []; bits = []; }
  function puff(n, back) { for (let i = 0; i < n; i++) dust.push({ x: dist - 10 + Math.random() * 24, y: GROUND, vx: back ? -1 - Math.random() * 1.5 : (Math.random() - .5) * 4, vy: -Math.random() * 1.5, life: 1, r: 3 + Math.random() * 4 }); }
  function jump() { if (y >= 0) { vy = -11.4; puff(7, true); } }
  function party() { cheer = 3.2; window.LOOK?.sound?.('finish'); for (const u of [.25, .6, .85]) for (let i = 0; i < 50; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.3, v = 5 + Math.random() * 8; bits.push({ x: W * u, y: 180, vx: Math.cos(a) * v, vy: Math.sin(a) * v, a: Math.random() * 6, turn: (Math.random() - .5) * .4, life: 2 + Math.random(), w: 7 + Math.random() * 7, c: FANS[i % 5] }); } jump(); }
  let steps = 0;
  function move(sec) {
    const f = sec * 60, left = goal - dist, was = dist; t += sec;
    const want = mode === 'welcome' ? 5.2 : left > 1 ? clamp(left * .05, .5, 8.5) : 0; speed += (want - speed) * Math.min(1, .07 * f); if (mode === 'result' && dist + speed * f >= goal) { dist = goal; speed = 0; } else dist += speed * f;
    sky += (skyTo - sky) * Math.min(1, .03 * f);
    if (mode === 'welcome') { if (dist > signs.at(-1).x + 300) lay(); }
    else { credits = Math.min(end, 230 * dist / LENGTH); if (dist === goal) credits = end; skyTo = 2 * credits / 230; if (dist === goal && end >= 230 && !won) { won = true; party(); } }
    if (mode === 'result') { const n = Math.floor(dist * .085 / Math.PI); if (n !== steps && dist !== was) window.LOOK?.sound?.('step'); steps = n; if (dist === goal && was < goal && end < 230) window.LOOK?.sound?.(stuck ? 'stop' : 'here'); }
    if (y < 0 || vy < 0) { vy += .62 * f; y += vy * f; if (y >= 0) { y = vy = 0; squash = 1; puff(6); } }
    squash *= .84 ** f; cheer = Math.max(0, cheer - sec); if (speed > 2 && y >= 0 && Math.random() < .2 * f) puff(1, true);
    dust = dust.filter(p => { p.x += p.vx * f; p.y += p.vy * f; p.life -= .035 * f; return p.life > 0; });
    bits = bits.filter(p => { p.vx *= .97 ** f; p.vy = Math.min(3.4, p.vy + .2 * f); p.x += p.vx * f; p.y += p.vy * f; p.a += p.turn * f; p.life -= .012 * f; return p.life > 0 && p.y < H + 20; });
  }
  function lay() { const from = dist + 500; hurdles = []; signs = ['9th', '10th', '11th', '12th'].map((n, i) => ({ x: from + i * 430, text: n })); }
  const seen = () => !document.hidden && canvas.clientWidth > 0;
  function loop(now, id) { // the next frame is booked before anything is drawn, so one bad frame can never stop the picture
    if (id !== run) return; if (still() || !seen()) { run = 0; return; }
    beat = Date.now(); requestAnimationFrame(n => loop(n, id)); const sec = before === null ? .016 : clamp((now - before) / 1000, 0, .034); before = now; move(sec); draw();
  }
  function wake() { // start moving, or draw one finished picture if motion is off
    size(); if (still()) { run = 0; if (mode === 'result') { dist = goal; credits = end; sky = 2 * end / 230; won = end >= 230; } speed = 0; draw(); return; }
    if (seen() && (!run || Date.now() - beat > 500)) { run = ++runs; beat = Date.now(); before = null; draw(); requestAnimationFrame(n => loop(n, run)); }
  }
  let wide = 0, high = 0; const fit = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!mode || !w || !h || w === wide && h === high) return; wide = w; high = h; size(); draw(); };
  if (window.ResizeObserver) new ResizeObserver(fit).observe(canvas);
  for (const e of ['pageshow', 'focus']) window.addEventListener(e, () => { if (mode && seen()) wake(); });
  window.addEventListener('resize', () => { if (!mode) return; size(); draw(); }); document.addEventListener('visibilitychange', () => { if (mode) wake(); }); document.fonts?.ready?.then(() => { if (mode) draw(); });
  return { wake, frame: s => { move(s); draw(); }, party,
    welcome() { mode = 'welcome'; heal(); stuck = won = false; const h = new Date().getHours(); sky = skyTo = h >= 7 && h < 16 ? 0 : h >= 16 && h < 19 || h >= 5 && h < 7 ? 1 : 2; lay(); signs.unshift({ x: dist - 120, text: '9th' }); wake(); },
    skip() { if (mode !== 'result') return; dist = goal; speed = 0; credits = end; sky = skyTo = 2 * end / 230; wake(); },
    replay() { heal(); dist = credits = sky = skyTo = 0; won = false; wake(); },
    get runner() { return { x: X() / W, y, ok: Number.isFinite(y + vy + squash + speed + dist) }; },
    forget() { if (mode === 'result') mode = ''; }, // the next result starts from the line again
    get running() { return mode === 'result' && dist < goal && !still(); },
    result(now, planned, blocks) { const first = mode !== 'result'; mode = 'result'; end = Math.min(230, now); plan = Math.min(230, planned); goal = LENGTH * end / 230; stuck = blocks.length > 0 && end < 230; if (first) { dist = 0; sky = 0; credits = 0; heal(); } if (goal < dist) dist = goal; won = won && end >= 230;
      hurdles = stuck ? [{ x: goal + 100, text: `${blocks[0].course}: ${blocks[0].grade}${blocks.length > 1 ? `, and ${blocks.length - 1} more` : ''}` }] : []; signs = []; canvas.setAttribute('aria-label', `A runner on a stadium track: ${now} of 230 credits done${planned > now ? `, ${planned} counting classes being taken or planned` : ''}.${stuck ? ' In the way: ' + blocks.map(b => `${b.course}, ${b.grade}`).join('; ') + '.' : ''}`); wake(); } };
}

const at = (parent, before) => { const c = document.createElement('canvas'); parent.insertBefore(c, before); return c; };
const stage = document.querySelector('.scene > div[aria-hidden]'), hero = document.getElementById('hero');
stage.innerHTML = ''; hero.hidden = true; stage.append(hero);
const intro = at(stage, hero), track = at(document.getElementById('result'), document.querySelector('.answer')); track.className = 'track'; track.setAttribute('role', 'img');
const A = stadium(intro, document.querySelector('.pitch')), B = stadium(track);
if (B.flat) track.remove(); else document.getElementById('lap').style.display = 'none'; // no canvas: the drawn lap stays
new MutationObserver(() => { (document.getElementById('welcome').hidden ? B : A).wake(); watch(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
window.LOOK = { front: A, back: B, art: { runner, hurdle }, view: step => { clearInterval(watch.t); if (step === 'welcome') A.welcome(); }, result: (now, plan, blocks) => { ran = now > 0; B.result(now, plan, blocks); watch(); }, stadium };
// The run plays once by itself. One small button skips it, then offers it again.
const skip = document.createElement('button'); skip.className = 'motion skip'; if (!B.flat) document.getElementById('result').insertBefore(skip, track);
let ran = false;
function watch() { clearInterval(watch.t); const show = () => { skip.hidden = still() || !ran; // nothing to watch at 0 credits
    skip.textContent = B.running ? 'Skip' : 'Watch again'; if (!B.running) clearInterval(watch.t); }; show(); watch.t = setInterval(show, 200); }
skip.addEventListener('click', () => { B.running ? B.skip() : B.replay(); watch(); });
}
