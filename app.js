const $ = q => document.querySelector(q), brains = [loadBrain(0), loadBrain(1)], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let seed = 10, x, dots = [], who = 0, cur = -1, busy = 0, answered = '', chosen = 0;
const write = () => { do x = toCells(draw(3, rng(seed), .5)); while ((run(brains[0], x).best !== 3 || run(brains[1], x).best !== 3) && ++seed); };
const say = t => $('#note').textContent = t;
function paint(pop = -1) {
  $('#pad').innerHTML = paper(x, dots, { pop, cursor: document.activeElement === $('#pad') ? cur : -1 });
  const r = run(brains[who], addDots(x, dots)), pc = v => v > .995 && v < 1 ? 99 : Math.round(v * 100), ok = r.best === 3, rows = r.best === 3 || r.best === 8 ? [3, 8] : [3, 8, r.best];
  $('#read').className = ok ? '' : 'wrong';
  $('#read').innerHTML = `<span class="n">${r.best}</span><div><b>${ok ? `The AI reads 3.` : `The AI reads ${r.best}. It is a 3!`}</b>${rows.map(d => `<div class="bar"><span>${d}</span><i style="--w:${pc(r.p[d])}%;--c:${d === 3 ? '#1b2440' : '#d9541e'}"></i><span>${pc(r.p[d])}%</span></div>`).join('')}</div>`;
  $('#ask').innerHTML = answered ? `<p class="bill">${answered}</p>` : `<p class="bill">We read: ${r.best} rotis. Is this right?</p><div class="row"><button id="yes">Yes, save it</button><button id="no">No, change it to 3</button></div>`;
  if (!answered) { $('#yes').onclick = () => done(ok ? 'Saved: 3 rotis. The bill is right.' : `Saved: ${r.best} rotis. Oh no. You ate 3, so look at the paper first.`); $('#no').onclick = () => done('Saved: 3 rotis. A person looked at the paper, so the bill is right.'); }
  return r;
}
function done(t) { answered = t; paint(); }
function change(d) { dots = d; answered = ''; return paint(dots.length - 1); }
function toggle(c) { if (busy) return; chosen = 0; if (dots.includes(c)) change(dots.filter(d => d !== c)); else if (x[c] > .3) return say('That square is part of the 3. Pick a clean one.'); else change([...dots, c]); const r = run(brains[who], addDots(x, dots)), n = dots.length; say(r.best === 3 ? (n ? `${n} dot${n > 1 ? 's' : ''}. Still a 3 for the AI.` : 'Clean paper again.') : `You fooled it with ${n} dot${n > 1 ? 's' : ''}!`); }
const lock = b => { busy = b; document.querySelectorAll('button').forEach(e => e.disabled = !!b); };
async function send() {
  const plan = mosquito(brains[who], x, 3, 8, 12); lock(1); change([]); say('The mosquito is looking for the weak squares.');
  let at = [330, -20]; const pad = $('#bug');
  for (const [i, c] of plan.entries()) { const to = [c % N * 20 + 10, (c / N | 0) * 20 + 10], from = at;
    if (!calm) await new Promise(ok => { const t0 = performance.now(), f = now => { const u = Math.min(1, (now - t0) / 480), e = u * u * (3 - 2 * u); pad.innerHTML = skeeter(from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e - 26, .62, now / 1000, { flip: to[0] < from[0] ? -1 : 1 }); u < 1 ? requestAnimationFrame(f) : ok(); }; requestAnimationFrame(f); });
    at = to; dots = plan.slice(0, i + 1); paint(i); }
  pad.innerHTML = ''; answered = ''; lock(0); chosen = 1; const r = paint();
  say(r.best === 8 ? `Fooled with ${plan.length} dot${plan.length > 1 ? 's' : ''}. You still see a 3. ${who ? 'School makes it harder, not impossible.' : 'Now tap "After school" and look at the same dots.'}` : `${plan.length} dots, and it is still not an 8. This time the AI wins.`);
}
$('#go').onclick = send;
$('#rand').onclick = () => { chosen = 0; const r = change(randomDots(x, 5, Math.random)); say(r.best === 3 ? '5 random dots. Still a 3. Random dots mostly do nothing.' : 'Wow, random dots fooled it. That is rare: 2 times in 200 in our test.'); };
$('#wipe').onclick = () => { chosen = 0; change([]); say('Clean paper again.'); };
$('#next').onclick = () => { seed++; write(); chosen = 0; change([]); say('The same number, written in a different way.'); };
document.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { who = +b.dataset.b; document.querySelectorAll('[data-b]').forEach(e => e.setAttribute('aria-pressed', e === b)); answered = ''; const r = paint(); say(!dots.length ? (who ? 'This AI had extra lessons with dotted numbers.' : 'This AI only saw clean numbers.') : r.best === 3 ? 'Same dots, and it reads 3.' + (who && chosen ? ' Send the mosquito again: it will look for new weak squares.' : '') : `Same dots, and it reads ${r.best}.`); });
const pad = $('#pad'); pad.onclick = e => { const b = pad.getBoundingClientRect(); if (e.clientX) toggle(Math.min(15, (e.clientX - b.x) / b.width * 16 | 0) + 16 * Math.min(15, (e.clientY - b.y) / b.height * 16 | 0)); };
pad.onkeydown = e => { const m = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -16, ArrowDown: 16 }[e.key]; if (m) { e.preventDefault(); cur = cur < 0 ? 0 : (cur + m + 256) % 256; paint(); } else if ((e.key === 'Enter' || e.key === ' ') && cur >= 0) { e.preventDefault(); toggle(cur); } }; pad.onfocus = pad.onblur = () => paint();
write(); paint(); say('Can you fool it? Tap some squares, or send the mosquito.');
