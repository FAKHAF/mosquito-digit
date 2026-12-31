// Pictures drawn in code: the number paper, the mosquito, the bill.
const NIGHT = '#1b2440', TAN = '#d9541e';
// paper: 320 x 320, sign = squares to draw as dots
function paper(x, dots = [], { grid = 1, pop = -1, cursor = -1 } = {}) {
  let o = '<rect width="320" height="320" fill="#fff6e3"/>';
  for (let c = 0; c < CELLS; c++) if (x[c] > .04) o += `<rect x="${c % N * 20}" y="${(c / N | 0) * 20}" width="20.4" height="20.4" fill="${NIGHT}" opacity="${x[c].toFixed(2)}"/>`;
  if (grid) o += `<path d="${Array.from({ length: 15 }, (_, i) => `M${(i + 1) * 20} 0V320M0 ${(i + 1) * 20}H320`).join('')}" stroke="${NIGHT}" stroke-width=".7" opacity=".16"/>`;
  dots.forEach((d, i) => { const k = i === pop ? 1.5 : 1; o += `<rect x="${d % N * 20 + 10 - 10 * k}" y="${(d / N | 0) * 20 + 10 - 10 * k}" width="${20 * k}" height="${20 * k}" rx="3" fill="${TAN}"/>`; });
  if (cursor >= 0) o += `<rect x="${cursor % N * 20 + 1}" y="${(cursor / N | 0) * 20 + 1}" width="18" height="18" fill="none" stroke="#2f6bff" stroke-width="4"/>`;
  return o;
}
function skeeter(x, y, s, t = 0, { fly = 1, flip = 1, innocent = 0, line = NIGHT } = {}) {
  const w = fly ? Math.sin(t * 70) * 24 : 8, blink = (t % 2.6) > 2.48 ? .15 : 1, leg = fly ? Math.sin(t * 9) * 4 : 0;
  return `<g transform="translate(${x} ${y + (fly ? Math.sin(t * 8) * 5 * s : 0)}) scale(${s * flip} ${s})"><g stroke="${line}" stroke-width="4" fill="none" stroke-linecap="round"><path d="M-8 14L-26 ${34 + leg}L-34 62M2 16L-4 ${40 - leg}L-12 66M12 14L22 ${36 + leg}L20 64"/></g>
  <ellipse cx="-18" cy="-28" rx="13" ry="36" fill="#a9c8ee" opacity=".85" transform="rotate(${-42 + w} 0 -2)"/><ellipse cx="4" cy="-32" rx="13" ry="36" fill="#c9def7" opacity=".9" transform="rotate(${-8 - w} 4 -2)"/>
  <path d="M-62 22Q-58-4-16-6 12-8 14 6 10 20-18 20-44 22-62 22Z" fill="#5a4a7a"/><path d="M-46 4l4 16M-32-2l4 21M-17-5l3 24" stroke="#f3b52e" stroke-width="6"/>
  <circle cx="28" cy="-4" r="23" fill="#5a4a7a"/><path d="M46 4L78 24" stroke="${line}" stroke-width="5" stroke-linecap="round"/><path d="M18-24Q14-44 2-46M32-26Q36-46 48-46" fill="none" stroke="${line}" stroke-width="4" stroke-linecap="round"/>
  <ellipse cx="22" cy="-8" rx="9" ry="${11 * blink}" fill="#fff"/><ellipse cx="41" cy="-7" rx="8" ry="${10 * blink}" fill="#fff"/><circle cx="${innocent ? 22 : 25}" cy="${innocent ? -13 : -6}" r="${5 * blink}" fill="${NIGHT}"/><circle cx="${innocent ? 41 : 43}" cy="${innocent ? -12 : -5}" r="${5 * blink}" fill="${NIGHT}"/>${innocent ? '<path d="M24 8q8 6 15 0" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' : ''}</g>`;
}
