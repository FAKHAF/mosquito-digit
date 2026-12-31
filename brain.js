// A small AI that reads one handwritten number. Plain JavaScript, no library, nothing is sent anywhere.
// The practice numbers are drawn by this code, so it knows only this style of writing.
const N = 16, CELLS = N * N;
function rng(seed) { return () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// each number is one or two pen lines, in a 0 to 1 box. A = part of an ellipse.
const A = (cx, cy, rx, ry, from, to, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = (from + (to - from) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const PEN = [
  [[A(.5, .5, .27, .4, 0, 360, 24)]],
  [[[[.5, .1], [.5, .9]]], [[[.34, .26], [.52, .1], [.52, .9]]]],
  [[[...A(.5, .32, .25, .22, 190, 380), [.26, .9], [.78, .9]]]],
  [[[...A(.47, .3, .25, .2, 205, 440), ...A(.47, .7, .28, .2, 280, 515)]], [[...A(.46, .3, .22, .2, 220, 430), ...A(.46, .69, .27, .21, 290, 500)]]],
  [[[[.6, .1], [.22, .62], [.8, .62]], [[.62, .36], [.62, .92]]], [[[.28, .12], [.26, .5], [.74, .5]], [[.72, .1], [.72, .92]]]],
  [[[[.74, .1], [.32, .1], [.29, .46], ...A(.47, .66, .27, .24, 235, 500)]]],
  [[[[.64, .1], [.36, .42], ...A(.5, .68, .24, .22, 180, 540, 20)]]],
  [[[[.24, .12], [.77, .12], [.42, .9]]], [[[.24, .12], [.77, .12], [.42, .9]], [[.36, .5], [.7, .5]]]],
  [[A(.5, .3, .21, .19, 90, 450, 18), A(.5, .7, .26, .21, -90, 270, 18)]],
  [[A(.5, .32, .23, .22, 0, 360, 18), [[.73, .32], [.66, .9]]]],
];
// calm = 0 gives the plain shape, 1 gives messy handwriting
function draw(d, r, calm = 1) {
  const form = PEN[d][Math.floor(r() * PEN[d].length)], z = k => (r() * 2 - 1) * k * calm;
  const sx = .92 + z(.16), sy = .92 + z(.12), sk = z(.22), ro = z(.16), dx = z(.07), dy = z(.06), w = .052 + z(.014), wob = [z(.03), z(.03), r() * 6, r() * 6];
  const lines = form.map(l => l.map(([x, y]) => { x += wob[0] * Math.sin(y * 7 + wob[2]) - .5; y += wob[1] * Math.sin(x * 7 + wob[3]) - .5; x = x * sx + y * sk; y *= sy; return [.5 + dx + x * Math.cos(ro) - y * Math.sin(ro), .5 + dy + x * Math.sin(ro) + y * Math.cos(ro)]; }));
  return { lines, w };
}
function toCells({ lines, w }) {
  const out = new Float32Array(CELLS), S = []; for (const l of lines) for (let i = 1; i < l.length; i++) S.push(l[i - 1][0], l[i - 1][1], l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]);
  const s = Float64Array.from(S);
  for (let c = 0; c < CELLS; c++) { const px = (c % N + .5) / N, py = ((c / N | 0) + .5) / N; let best = 9;
    for (let i = 0; i < s.length; i += 4) { const vx = s[i + 2], vy = s[i + 3], qx = px - s[i], qy = py - s[i + 1]; let u = (qx * vx + qy * vy) / (vx * vx + vy * vy || 1); u = u < 0 ? 0 : u > 1 ? 1 : u; const ex = qx - u * vx, ey = qy - u * vy, d = ex * ex + ey * ey; if (d < best) best = d; }
    out[c] = Math.max(0, Math.min(1, (w - Math.sqrt(best)) * N + .5)); }
  return out;
}
const HID = 32, INIT = .3;
function newBrain(seed = 1) { const r = rng(seed), g = k => (r() + r() + r() - 1.5) * k; return { a: Float32Array.from({ length: HID * CELLS }, () => g(INIT)), ab: new Float32Array(HID), b: Float32Array.from({ length: 10 * HID }, () => g(.3)), bb: new Float32Array(10) }; }
function run(m, x) {
  const h = new Float32Array(HID), o = new Float32Array(10);
  for (let j = 0; j < HID; j++) { let s = m.ab[j]; for (let i = 0, k = j * CELLS; i < CELLS; i++) if (x[i]) s += m.a[k + i] * x[i]; h[j] = s > 0 ? s : 0; }
  let top = -1e9; for (let c = 0; c < 10; c++) { let s = m.bb[c]; for (let j = 0; j < HID; j++) s += m.b[c * HID + j] * h[j]; o[c] = s; top = Math.max(top, s); }
  let sum = 0; const p = o.map(v => { const e = Math.exp(v - top); sum += e; return e; }).map(v => v / sum);
  let best = 0; for (let c = 1; c < 10; c++) if (p[c] > p[best]) best = c; return { h, o, p, best, sure: p[best] };
}
function learn(m, x, y, rate) {
  const { h, p } = run(m, x), back = new Float32Array(HID);
  for (let c = 0; c < 10; c++) { const e = p[c] - (c === y ? 1 : 0); for (let j = 0; j < HID; j++) { back[j] += e * m.b[c * HID + j]; m.b[c * HID + j] -= rate * e * h[j]; } m.bb[c] -= rate * e; }
  for (let j = 0; j < HID; j++) if (h[j] > 0) { const g = rate * back[j]; for (let i = 0, k = j * CELLS; i < CELLS; i++) if (x[i]) m.a[k + i] -= g * x[i]; m.ab[j] -= g; }
}
// which squares push the answer from "real" to "want"
function pull(m, x, real, want) { const { h } = run(m, x), g = new Float32Array(CELLS); for (let j = 0; j < HID; j++) if (h[j] > 0) { const v = m.b[want * HID + j] - m.b[real * HID + j]; for (let i = 0, k = j * CELLS; i < CELLS; i++) g[i] += v * m.a[k + i]; } return g; }
const DOT = 1; // a dot fills its square
const near = (a, b) => Math.abs(a % N - b % N) <= 1 && Math.abs((a / N | 0) - (b / N | 0)) <= 1;
const addDots = (x, dots) => { const y = Float32Array.from(x); for (const d of dots) y[d] = Math.min(1, y[d] + DOT); return y; };
// a dot may only sit on clean paper and never next to another dot, so it can not draw a line
const free = (x, dots, c) => x[c] < .05 && !dots.some(d => near(d, c));
function mosquito(m, x, real, want, max = 14) {
  const dots = [];
  while (dots.length < max) { const y = addDots(x, dots), g = pull(m, y, real, want); if (run(m, y).best === want) break;
    const pick = [...g.keys()].filter(c => free(x, dots, c)).sort((a, b) => g[b] - g[a]).slice(0, 12); if (!pick.length) break;
    let best = pick[0], v = -1e9; for (const c of pick) { const o = run(m, addDots(x, [...dots, c])).o, s = o[want] - o[real]; if (s > v) { v = s; best = c; } } dots.push(best); }
  return dots;
}
function randomDots(x, n, r) { const dots = []; let guard = 0; while (dots.length < n && guard++ < 3000) { const c = r() * CELLS | 0; if (free(x, dots, c)) dots.push(c); } return dots; }
// school = part of the homework that carries dots chosen against this same AI
function school(m, { seed = 7, count = 6000, dotted = 0, rate = .02 }) {
  const r = rng(seed); for (let i = 0; i < count; i++) { const y = r() * 10 | 0; let x = toCells(draw(y, r)); if (r() < dotted) { let w = r() * 9 | 0; if (w >= y) w++; x = r() < .8 ? addDots(x, mosquito(m, x, y, w, 2 + r() * 8 | 0)) : addDots(x, randomDots(x, 8, r)); } learn(m, x, y, rate * (1 - .8 * i / count)); }
  return m;
}
const exam = (m, n = 1000, seed = 999) => { const r = rng(seed); let ok = 0; for (let i = 0; i < n; i++) { const y = r() * 10 | 0; if (run(m, toCells(draw(y, r))).best === y) ok++; } return ok; };
if (typeof module !== 'undefined') module.exports = { N, CELLS, rng, draw, toCells, newBrain, run, learn, mosquito, randomDots, addDots, school, exam, free, DOT };
