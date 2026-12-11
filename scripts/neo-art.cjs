/* Bold, animated, dark "neo" profile artwork. Pure SVG + CSS animations (GitHub READMEs block JS). */
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' }[c]));
const SANS = "'Segoe UI',Inter,'Helvetica Neue',Helvetica,Arial,sans-serif";
const MONO = "ui-monospace,SFMono-Regular,Consolas,'Liberation Mono',Menlo,monospace";
const NEON = ['#facc15', '#fb923c', '#fef3c7', '#eab308', '#fdba74', '#fde047', '#d97706', '#a8a29e'];
const BG = '#0b0804';

const t = (x, y, v, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="${SANS}" font-size="${size}" fill="${fill}" ${extra}>${esc(v)}</text>`;
const m = (x, y, v, size, fill, extra = '') => `<text x="${x}" y="${y}" font-family="${MONO}" font-size="${size}" fill="${fill}" ${extra}>${esc(v)}</text>`;
const fmt = n => Number(n || 0).toLocaleString('en-US');

const BASE_CSS = `
.fade{opacity:0;animation:fade .9s cubic-bezier(.2,.7,.2,1) forwards}
@keyframes fade{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.pulse{animation:pulse 2.4s ease-in-out infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.25}}
.drift{animation:drift 16s ease-in-out infinite alternate}
.drift2{animation:drift 22s ease-in-out infinite alternate-reverse}
@keyframes drift{from{transform:translate(0,0)}to{transform:translate(-90px,40px)}}
.sweep{stroke-dasharray:120 1400;animation:sweep 6s linear infinite}
@keyframes sweep{to{stroke-dashoffset:-1520}}
.rimrun{stroke-dasharray:70 930;animation:rimrun 10s linear infinite}
@keyframes rimrun{to{stroke-dashoffset:-1000}}
.glide{stroke-opacity:0;animation:glide 4s cubic-bezier(.6,0,1,.5) infinite}
@media (prefers-reduced-motion:reduce){*{animation:none!important}.anim{display:none}.fade,.cell{opacity:1!important;transform:none!important}.grow{transform:none!important}.draw{stroke-dashoffset:0!important}}`;

function frame(w, h, title, defs, css, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title"><title id="title">${esc(title)}</title>
<defs>
<linearGradient id="neon" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#fef3c7"/><stop offset=".5" stop-color="#facc15"/><stop offset="1" stop-color="#f59e0b"/></linearGradient>
<linearGradient id="card" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#2a2110"/><stop offset="1" stop-color="#110d06"/></linearGradient>
<filter id="blur" x="-1" y="-1" width="3" height="3"><feGaussianBlur stdDeviation="50"/></filter>
<filter id="glow" x="-.5" y="-.5" width="2" height="2"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<clipPath id="cardClip"><rect width="${w}" height="${h}" rx="22"/></clipPath>
<pattern id="scanP" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fffbeb" opacity=".028"/></pattern>
${defs}
</defs>
<style>${BASE_CSS}${css}</style>
<radialGradient id="warm" cx="0" cy="0" r="1.1"><stop stop-color="#facc15" stop-opacity=".1"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient>
<linearGradient id="rim" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fffbeb" stop-opacity=".5"/><stop offset=".3" stop-color="#facc15" stop-opacity=".14"/><stop offset=".75" stop-color="#facc15" stop-opacity=".06"/><stop offset="1" stop-color="#fbbf24" stop-opacity=".35"/></linearGradient>
<rect width="${w}" height="${h}" rx="22" fill="${BG}"/><rect width="${w}" height="${h}" rx="22" fill="url(#warm)"/>
${body}
<rect width="${w}" height="${h}" rx="22" fill="url(#scanP)"/>
<rect x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="22" fill="none" stroke="url(#rim)" stroke-width="1.5"/>
<rect class="rimrun" x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="22" fill="none" stroke="#facc15" stroke-opacity=".35" stroke-width="5" pathLength="1000"/>
<rect class="rimrun" x=".75" y=".75" width="${w - 1.5}" height="${h - 1.5}" rx="22" fill="none" stroke="#fffbeb" stroke-width="1.6" pathLength="1000"/><path d="M28 1 H${Math.min(w - 28, 420)}" stroke="#fffbeb" stroke-opacity=".5" stroke-linecap="round"/>
</svg>`;
}

/* Sri Lanka time (UTC+5:30), used for the greeting and the "updated" stamp. */
function slt(iso) {
  const d = new Date(Date.parse(iso) + 5.5 * 3600000);
  const h = d.getUTCHours();
  const greeting = h < 5 ? 'Late night coding' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : h < 21 ? 'Good evening' : 'Late night coding';
  const stamp = d.toISOString().slice(0, 16).replace('T', ' ') + ' SLT';
  return { greeting, stamp };
}
function ago(iso, now) {
  const days = Math.max(0, Math.floor((Date.parse(now) - Date.parse(iso)) / 86400000));
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}
function wrap(str, max, lines) {
  const words = String(str || '').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean), out = [];
  let cur = '';
  for (const w of words) {
    if ((cur + ' ' + w).trim().length > max) { if (cur) out.push(cur); cur = w; } else cur = (cur + ' ' + w).trim();
    if (out.length === lines) break;
  }
  if (out.length < lines && cur) out.push(cur);
  if (out.length === lines && words.join(' ').length > out.join(' ').length) out[lines - 1] = out[lines - 1].replace(/\s*\S*$/, '') + '…';
  return out;
}

function projectsOf(data) {
  const list = (data.projects && data.projects.length ? data.projects : data.recent || []);
  return list.filter(p => p.name.toLowerCase() !== String(data.username).toLowerCase());
}

/* ---------- HERO ---------- */
/* "Citrine": a real-time 3D brilliant-cut glass gem (geometry rotated + lit per frame in Node, played back
   with SMIL path morphs), glass lettering with a moving specular light, frosted amber glass panel. No JS. */
const DISPLAY = "'Segoe UI Black','Arial Black','Segoe UI',Inter,'Helvetica Neue',Arial,sans-serif";
function rng(seed) {
  return () => { seed = (seed + 0x6D2B79F5) | 0; let x = Math.imul(seed ^ (seed >>> 15), 1 | seed); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
}
const f1 = n => Math.round(n * 10) / 10;
const hex2 = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => '#' + hex2(a).map((v, i) => Math.round(v + (hex2(b)[i] - v) * Math.max(0, Math.min(1, k))).toString(16).padStart(2, '0')).join('');

/* Brilliant cut with n-fold symmetry. Rotating by one symmetry step maps the gem onto itself,
   so a single step of frames loops seamlessly. Returns animated + static markup per layer. */
function makeGem({ cx, cy, R, n = 8, frames = 8, tilt = .27, dur = 3 }) {
  const V = [], T = [], G = [], Lw = [], step = 2 * Math.PI / n;
  for (let i = 0; i < n; i++) T.push(V.push([.56 * Math.cos(i * step), -.36, .56 * Math.sin(i * step)]) - 1);
  for (let i = 0; i < n; i++) G.push(V.push([Math.cos((i + .5) * step), 0, Math.sin((i + .5) * step)]) - 1);
  for (let i = 0; i < n; i++) Lw.push(V.push([.52 * Math.cos(i * step), .56, .52 * Math.sin(i * step)]) - 1);
  const C = V.push([0, 1.08, 0]) - 1, F = [T.slice()];
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, k = (i - 1 + n) % n;
    F.push([T[i], T[j], G[i]], [G[k], T[i], G[i]], [G[k], G[i], Lw[i]], [Lw[i], G[i], Lw[j]], [Lw[i], Lw[j], C]);
  }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
  const N = F.map(f => {
    let nn = unit(cross(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[0]])));
    const c = f.reduce((s, i) => s.map((v, a) => v + V[i][a] / f.length), [0, 0, 0]);
    return dot(nn, sub(c, [0, .15, 0])) < 0 ? nn.map(v => -v) : nn;
  });
  const rot = (p, th) => {
    const x = p[0] * Math.cos(th) + p[2] * Math.sin(th), z = -p[0] * Math.sin(th) + p[2] * Math.cos(th);
    return [x, p[1] * Math.cos(tilt) + z * Math.sin(tilt), -p[1] * Math.sin(tilt) + z * Math.cos(tilt)];
  };
  const proj = p => { const s = 5 / (5 - p[2]); return `${f1(cx + R * p[0] * s)} ${f1(cy + R * p[1] * s)}`; };
  const L = unit([-.45, -.75, .55]), Hv = unit([L[0], L[1], L[2] + 1]);
  const layers = { back: [], front: [], backS: [], frontS: [] };
  F.forEach((face, fi) => {
    const fr = { d: [], back: [], front: [] };
    for (let k = 0; k <= frames; k++) {
      const th = k / frames * step, nn = rot(N[fi], th), facing = nn[2] > 0;
      fr.d.push('M' + face.map(i => proj(rot(V[i], th))).join(' L') + ' Z');
      const d = Math.max(0, dot(nn, L)), sp = Math.max(0, dot(nn, Hv)) ** 36;
      fr.front.push([mix(mix('#a16207', '#fef08a', d * 1.1), '#ffffff', sp * 1.4), facing ? Math.min(.92, .12 + .34 * d + .6 * sp) : 0]);
      fr.back.push([mix('#713f12', '#facc15', Math.max(0, -dot(nn, L)) * .9 + .15), facing ? 0 : .5]);
    }
    for (const side of ['back', 'front']) {
      const vals = fr[side];
      const st = side === 'front' ? 'stroke="#fffbeb" stroke-opacity=".75" stroke-width="1.2" stroke-linejoin="round"' : 'stroke="#fde68a" stroke-opacity=".5" stroke-width=".9"';
      if (vals[0][1] > 0) layers[side + 'S'].push(`<path d="${fr.d[0]}" fill="${vals[0][0]}" opacity="${f1(vals[0][1] * 100) / 100}" ${st}/>`);
      if (vals.every(v => v[1] === 0)) continue;
      const a = (attr, list) => `<animate attributeName="${attr}" values="${list.join(';')}" dur="${dur}s" repeatCount="indefinite"/>`;
      layers[side].push(`<path d="${fr.d[0]}" ${st}>${a('d', fr.d)}${a('fill', vals.map(v => v[0]))}${a('opacity', vals.map(v => f1(v[1] * 100) / 100))}</path>`);
    }
  });
  const crown = T.map(i => rot(V[i], 0)).filter(p => p[2] > 0).map(p => [f1(cx + R * p[0] * 5 / (5 - p[2])), f1(cy + R * p[1] * 5 / (5 - p[2]))]);
  return { ...Object.fromEntries(Object.entries(layers).map(([k, v]) => [k, v.join('')])), faces: F.length, crown };
}

function makeHero(data, shipping) {
  const W = 1200, H = 600, GX = 880, GY = 255, HZ = 452, Rr = rng(1336);
  const { greeting, stamp } = slt(data.generatedAt), s = data.stats || {}, u = data.user || {};
  // A hand-picked project wins; otherwise the most recently pushed public repo
  let latest = shipping || projectsOf(data)[0]?.name || 'something new';
  if (latest.length > 34) latest = latest.slice(0, 33) + '…';
  const top = data.languages?.[0];
  const roles = ['Computer Vision Builder', 'AI Engineer', 'Machine Learning Tinkerer', 'Computer Science Student'];
  const cycle = roles.length * 3;
  const gem = makeGem({ cx: GX, cy: GY, R: 172 });

  // honeycomb glass tiles (pattern) + glinting cells on the same lattice
  const hr = 26, hw = Math.sqrt(3) * hr;
  const hexPath = (x, y, r) => 'M' + Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 6 + i * Math.PI / 3; return `${f1(x + r * Math.cos(a))} ${f1(y + r * Math.sin(a))}`; }).join(' L') + ' Z';
  let glints = '';
  for (let i = 0; i < 22; i++) {
    const j = Math.floor(Rr() * 14), c = Math.floor(Rr() * 26), x = c * hw + (j % 2 ? 0 : hw / 2), y = hr + j * 1.5 * hr;
    glints += `<path class="hx" d="${hexPath(x, y, hr - 2)}" style="animation-delay:-${f1(Rr() * 8)}s;animation-duration:${f1(5 + Rr() * 5)}s"/>`;
  }
  // god rays from a light source beyond the top-right corner
  const rays = [[420, 520, .09], [560, 640, .07], [700, 760, .1], [830, 900, .06], [-40, 160, .05], [200, 300, .06]].map(([a, b, o], i) =>
    `<path class="ray" d="M1180 -60 L${a} ${H + 40} L${b} ${H + 40} Z" fill="url(#rayG)" opacity="${o}" style="animation-delay:-${i * 1.7}s"/>`).join('');
  // dispersion leaving the gem
  const disp = [['#fef9c3', 1015, 1080], ['#facc15', 1080, 1150], ['#fb923c', 1150, 1230], ['#fde68a', 960, 1010]].map(([c, a, b], i) =>
    `<path class="disp" d="M${GX + 40} ${GY + 70} L${a} ${H} L${b} ${H} Z" fill="${c}" style="animation-delay:-${i * .9}s"/>`).join('');
  // golden motes
  let motes = '';
  for (let i = 0; i < 30; i++) {
    const d = f1(9 + Rr() * 9);
    motes += `<circle class="mote" cx="${f1(Rr() * W)}" cy="${f1(120 + Rr() * 470)}" r="${f1(.7 + Rr() * 1.8)}" fill="${['#fef9c3', '#facc15', '#fbbf24'][i % 3]}" style="animation-duration:${d}s;animation-delay:-${f1(Rr() * d)}s"/>`;
  }
  // sparkles on the crown
  const star = (x, y, r) => `M${x} ${f1(y - r)} Q${x} ${y} ${f1(x + r)} ${y} Q${x} ${y} ${x} ${f1(y + r)} Q${x} ${y} ${f1(x - r)} ${y} Q${x} ${y} ${x} ${f1(y - r)} Z`;
  const sparkles = [...gem.crown.slice(0, 3), [GX - 172, GY + 4], [GX + 60, GY + 150]].map(([x, y], i) =>
    `<path class="spark" d="${star(x, y, 16)}" fill="#fffbeb" style="transform-origin:${x}px ${y}px;animation-delay:${f1(.8 + i * 1.13)}s"/>`).join('');

  // glass name
  const NX = 70, NY = 210, NW = 530;
  const nameAttrs = `x="${NX}" y="${NY}" font-family="${DISPLAY}" font-size="112" font-weight="900" textLength="${NW}" lengthAdjust="spacingAndGlyphs"`;
  const cmd = `now shipping → ${latest}`, CW = 8.4, TX = 104, TY = 482, cmdW = f1(cmd.length * CW);
  const chips = [[fmt(s.total), 'CONTRIBUTIONS · 12MO'], [fmt(u.publicRepos), 'PUBLIC REPOS'], [top?.name || '—', 'TOP LANGUAGE']].map(([v, l], i) => {
    const x = 70 + i * 185;
    return `<g class="fade" style="animation-delay:${(1.7 + i * .12).toFixed(2)}s"><rect x="${x}" y="420" width="172" height="48" rx="12" fill="url(#chipG)" stroke="url(#rimG)"/>
<line x1="${x + 12}" y1="421" x2="${x + 160}" y2="421" stroke="#fffbeb" stroke-opacity=".45"/>
${t(x + 14, 446, v, String(v).length > 6 ? 17 : 21, '#fffbeb', 'font-weight="800"')}${m(x + 14, 460, l, 8.5, '#c9b78e', 'letter-spacing="1.5"')}</g>`;
  }).join('');
  const roleSvg = roles.map((r, i) => `<g class="role role${i}" style="animation-delay:${i * 3}s">${t(72, 346, r, 32, 'url(#goldText)', 'font-weight="800"')}</g>`).join('');

  const defs = `
<clipPath id="hc"><rect width="${W}" height="${H}" rx="22"/></clipPath>
<clipPath id="panel"><rect x="40" y="56" width="600" height="492" rx="26"/></clipPath>
<clipPath id="nc"><text ${nameAttrs}>THARINDU</text></clipPath>
<clipPath id="term"><rect x="70" y="${TY}" width="542" height="40" rx="10"/></clipPath>
<pattern id="honey" width="${f1(hw)}" height="${3 * hr}" patternUnits="userSpaceOnUse"><path d="${hexPath(hw / 2, hr, hr - 1)} ${hexPath(0, 2.5 * hr, hr - 1)} ${hexPath(hw, 2.5 * hr, hr - 1)}" fill="none" stroke="#facc15" stroke-opacity=".09"/></pattern>
<radialGradient id="honeyFade" cx=".72" cy=".42" r=".7"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<mask id="honeyMask"><rect width="${W}" height="${H}" fill="url(#honeyFade)"/></mask>
<radialGradient id="sun" cx="1" cy="0" r="1"><stop stop-color="#fde047" stop-opacity=".38"/><stop offset=".35" stop-color="#f59e0b" stop-opacity=".12"/><stop offset="1" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>
<radialGradient id="gemGlow"><stop stop-color="#facc15" stop-opacity=".55"/><stop offset=".4" stop-color="#f59e0b" stop-opacity=".18"/><stop offset="1" stop-color="#b45309" stop-opacity="0"/></radialGradient>
<radialGradient id="core"><stop stop-color="#fffbeb" stop-opacity=".9"/><stop offset=".35" stop-color="#fde047" stop-opacity=".45"/><stop offset="1" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>
<radialGradient id="caustic"><stop stop-color="#fde047" stop-opacity=".55"/><stop offset=".5" stop-color="#f59e0b" stop-opacity=".15"/><stop offset="1" stop-color="#f59e0b" stop-opacity="0"/></radialGradient>
<linearGradient id="rayG" gradientUnits="userSpaceOnUse" x1="1180" y1="-60" x2="500" y2="${H}"><stop stop-color="#fef9c3"/><stop offset=".6" stop-color="#facc15" stop-opacity=".4"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></linearGradient>
<linearGradient id="panelG" x1="0" y1="0" x2=".4" y2="1"><stop stop-color="#fff3c4" stop-opacity=".13"/><stop offset=".5" stop-color="#facc15" stop-opacity=".05"/><stop offset="1" stop-color="#f59e0b" stop-opacity=".08"/></linearGradient>
<linearGradient id="rimG" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fffbeb" stop-opacity=".7"/><stop offset=".3" stop-color="#fde047" stop-opacity=".18"/><stop offset=".75" stop-color="#facc15" stop-opacity=".08"/><stop offset="1" stop-color="#fbbf24" stop-opacity=".45"/></linearGradient>
<linearGradient id="chipG" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff7d6" stop-opacity=".12"/><stop offset="1" stop-color="#facc15" stop-opacity=".04"/></linearGradient>
<linearGradient id="glassFill" x1="0" y1="0" x2="0" y2="1"><stop offset=".12" stop-color="#fffbeb" stop-opacity=".95"/><stop offset=".5" stop-color="#fde047" stop-opacity=".78"/><stop offset=".55" stop-color="#eab308" stop-opacity=".9"/><stop offset="1" stop-color="#b45309" stop-opacity=".88"/></linearGradient>
<linearGradient id="goldText" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#fef9c3"/><stop offset=".45" stop-color="#facc15"/><stop offset="1" stop-color="#fb923c"/></linearGradient>
<linearGradient id="shineG" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".8"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="panelShine" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fffbeb" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#facc15" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>
<linearGradient id="horizonG" x1="0" y1="0" x2="1" y2="0"><stop offset=".45" stop-color="#facc15" stop-opacity="0"/><stop offset=".73" stop-color="#fef9c3"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></linearGradient>
<linearGradient id="sepG"><stop stop-color="#facc15" stop-opacity=".9"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></linearGradient>
<linearGradient id="reflFade" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".55"/><stop offset=".7" stop-color="#fff" stop-opacity="0"/></linearGradient>
<mask id="reflMask" maskUnits="userSpaceOnUse" x="0" y="${HZ}" width="${W}" height="${H - HZ}"><rect y="${HZ}" width="${W}" height="${H - HZ}" fill="url(#reflFade)"/></mask>
<radialGradient id="vig" r=".78"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".72"/></radialGradient>
<filter id="grain" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="7"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .95  0 0 0 0 .8  0 0 0 .06 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
<filter id="soft" x="-.3" y="-.6" width="1.6" height="2.2"><feGaussianBlur stdDeviation="16"/></filter>
<filter id="glassText" x="-.05" y="-.25" width="1.1" height="1.5">
  <feGaussianBlur in="SourceAlpha" stdDeviation="3.6" result="b"/>
  <feSpecularLighting in="b" surfaceScale="5" specularConstant="1.1" specularExponent="22" lighting-color="#fffbeb" result="s">
    <fePointLight x="${NX}" y="110" z="160"><animate attributeName="x" values="${NX - 40};${NX + NW + 40};${NX - 40}" dur="7s" repeatCount="indefinite"/></fePointLight>
  </feSpecularLighting>
  <feComposite in="s" in2="SourceAlpha" operator="in" result="sp"/>
  <feComposite in="SourceGraphic" in2="sp" operator="arithmetic" k2="1" k3="1"/>
</filter>
<filter id="glassTextStill" x="-.05" y="-.25" width="1.1" height="1.5">
  <feGaussianBlur in="SourceAlpha" stdDeviation="3.6" result="b"/>
  <feSpecularLighting in="b" surfaceScale="5" specularConstant="1.1" specularExponent="22" lighting-color="#fffbeb" result="s"><fePointLight x="${NX + 120}" y="110" z="160"/></feSpecularLighting>
  <feComposite in="s" in2="SourceAlpha" operator="in" result="sp"/>
  <feComposite in="SourceGraphic" in2="sp" operator="arithmetic" k2="1" k3="1"/>
</filter>`;

  const css = `
.intro{animation:intro 1.6s cubic-bezier(.2,.7,.2,1) both}
@keyframes intro{from{opacity:0}to{opacity:1}}
.flare{transform-origin:1180px -60px;animation:flare 2.2s ease-out both}
@keyframes flare{0%{opacity:0;transform:scale(.2)}30%{opacity:1;transform:scale(1.4)}100%{opacity:.85;transform:none}}
.gemIn{transform-origin:${GX}px ${GY}px;animation:gemIn 1.8s cubic-bezier(.16,1,.3,1) .3s both}
@keyframes gemIn{from{opacity:0;transform:scale(.55) rotate(-25deg)}to{opacity:1;transform:none}}
.bob{animation:bob 6s ease-in-out infinite}
@keyframes bob{50%{transform:translateY(-10px)}}
.breath{transform-origin:${GX}px ${GY}px;animation:breath 3s ease-in-out infinite}
@keyframes breath{50%{opacity:.6;transform:scale(.9)}}
.ray{transform-origin:1180px -60px;animation:sway 14s ease-in-out infinite alternate;mix-blend-mode:screen}
@keyframes sway{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
.disp{opacity:.1;mix-blend-mode:screen;animation:flick 4s ease-in-out infinite}
@keyframes flick{50%{opacity:.22}}
.hx{fill:#facc15;opacity:0;animation:hx 7s ease-in-out infinite}
@keyframes hx{0%,100%{opacity:0}45%{opacity:.16}}
.mote{opacity:0;animation:float 12s linear infinite}
@keyframes float{0%{transform:translate(0,0);opacity:0}20%{opacity:.9}100%{transform:translate(-40px,-200px);opacity:0}}
.spark{opacity:0;animation:spark 5.6s ease-in-out infinite}
@keyframes spark{0%,100%{opacity:0;transform:scale(0) rotate(0)}8%{opacity:1;transform:scale(1) rotate(45deg)}16%{opacity:0;transform:scale(0) rotate(90deg)}}
.pshine{animation:pshine 8s ease-in-out infinite 2s}
@keyframes pshine{0%{transform:translateX(0)}30%,100%{transform:translateX(1100px)}}
.shine{animation:shine 6s ease-in-out infinite 2.8s}
@keyframes shine{0%{transform:translateX(0)}35%,100%{transform:translateX(980px)}}
.cover{animation:type ${(cmd.length * .045).toFixed(2)}s steps(${cmd.length}) 2.4s both}
@keyframes type{to{transform:translateX(${cmdW}px)}}
.caret{animation:pulse 1s steps(1) infinite}
.role{opacity:0;animation:role ${cycle}s infinite}
@keyframes role{0%{opacity:0;transform:translateY(16px)}3%,22%{opacity:1;transform:none}25%,100%{opacity:0;transform:translateY(-16px)}}
.still{display:none}
@media (prefers-reduced-motion:reduce){.anim,.mote,.cover,.shine,.pshine,.spark,.hx,.flare{display:none}.still{display:inline}.role{opacity:0!important}.role0,.intro,.gemIn{opacity:1!important}.gname{filter:url(#glassTextStill)}}`;

  const orbit = (sweep, x0, x1) => `M${x0} ${GY + 15} A250 44 0 0 ${sweep} ${x1} ${GY + 15}`;
  const body = `<g clip-path="url(#hc)">
<rect width="${W}" height="${H}" fill="${BG}"/>
<g class="intro">
<rect width="${W}" height="${H}" fill="url(#sun)" class="flare"/>
<rect width="${W}" height="${H}" fill="url(#honey)" mask="url(#honeyMask)"/>
<g mask="url(#honeyMask)">${glints}</g>
<g>${rays}</g>
<circle cx="${GX}" cy="${GY}" r="330" fill="url(#gemGlow)"/>

<!-- glass floor + reflection -->
<rect y="${HZ}" width="${W}" height="${H - HZ}" fill="url(#floorG)"/>
<ellipse cx="${GX}" cy="${HZ + 14}" rx="300" ry="42" fill="url(#caustic)" class="breath"/>
<g mask="url(#reflMask)" opacity=".7"><use href="#gemBody" transform="translate(0 ${2 * HZ}) scale(1 -1)"/></g>
<rect y="${HZ - .5}" width="${W}" height="1.2" fill="url(#horizonG)"/>
<g>${disp}</g>

<!-- the gem -->
<g class="gemIn"><g id="gemBody"><g class="bob">
  <path d="${orbit(1, GX - 250, GX + 250)}" fill="none" stroke="#fde68a" stroke-opacity=".35" stroke-dasharray="3 6" transform="rotate(-9 ${GX} ${GY})"/>
  <g class="anim">${gem.back}</g><g class="still">${gem.backS}</g>
  <ellipse class="breath" cx="${GX}" cy="${GY + 34}" rx="120" ry="96" fill="url(#core)"/>
  <g class="anim">${gem.front}</g><g class="still">${gem.frontS}</g>
  <path d="${orbit(1, GX + 250, GX - 250)}" fill="none" stroke="#fef3c7" stroke-opacity=".6" stroke-width="1.3" transform="rotate(-9 ${GX} ${GY})"/>
  <g class="anim" transform="rotate(-9 ${GX} ${GY})">
    <circle r="4.5" fill="#fde68a" opacity=".5"><animateMotion dur="9s" repeatCount="indefinite" path="${orbit(1, GX - 250, GX + 250)}" keyPoints="0;1;1" keyTimes="0;.5;1" calcMode="linear"/><animate attributeName="opacity" values=".5;0" keyTimes="0;.5" calcMode="discrete" dur="9s" repeatCount="indefinite"/></circle>
    <circle r="5.5" fill="#fffbeb"><animateMotion dur="9s" repeatCount="indefinite" path="${orbit(1, GX + 250, GX - 250)}" keyPoints="0;0;1" keyTimes="0;.5;1" calcMode="linear"/><animate attributeName="opacity" values="0;1" keyTimes="0;.5" calcMode="discrete" dur="9s" repeatCount="indefinite"/></circle>
  </g>
  ${sparkles}
</g></g></g>
${m(GX, 64, `◆ REAL-TIME 3D · ${gem.faces} FACETS · PURE SVG · ZERO JAVASCRIPT`, 10.5, '#fde68a', 'text-anchor="middle" letter-spacing="2"')}
<g>${motes}</g>

<!-- frosted glass panel -->
<g class="fade" style="animation-delay:.4s">
  <rect x="40" y="56" width="600" height="492" rx="26" fill="#0b0804" fill-opacity=".55"/>
  <rect x="40" y="56" width="600" height="492" rx="26" fill="url(#panelG)"/>
  <rect x="40" y="56" width="600" height="492" rx="26" fill="#fff" filter="url(#grain)"/>
  <g clip-path="url(#panel)"><g transform="skewX(-24)"><rect class="pshine" x="-180" y="40" width="200" height="520" fill="url(#panelShine)"/></g></g>
  <rect x="40.5" y="56.5" width="599" height="491" rx="25.5" fill="none" stroke="url(#rimG)" stroke-width="1.4"/>
  <path d="M70 57 H420" stroke="#fffbeb" stroke-opacity=".55" stroke-linecap="round"/>
</g>

<g class="fade" style="animation-delay:.7s">
  <rect x="66" y="80" width="${312 + greeting.length * 6.8}" height="26" rx="13" fill="url(#chipG)" stroke="url(#rimG)"/>
  <circle class="pulse" cx="82" cy="93" r="4.5" fill="#facc15"/>
  ${m(94, 97, `ONLINE · KANDY, SRI LANKA · ${greeting.toUpperCase()}`, 11, '#f3e7c3', 'letter-spacing="1.8"')}
</g>
<g class="fade" style="animation-delay:1s">
  <text ${nameAttrs} fill="#f59e0b" opacity=".45" filter="url(#soft)">THARINDU</text>
  <text class="gname" ${nameAttrs} fill="url(#glassFill)" stroke="#fffbeb" stroke-opacity=".75" stroke-width="1.2" filter="url(#glassText)">THARINDU</text>
  <g clip-path="url(#nc)"><rect x="${NX}" y="150" width="${NW}" height="3" fill="#fff" opacity=".35"/><g transform="skewX(-20)"><rect class="shine" x="-120" y="100" width="130" height="130" fill="url(#shineG)"/></g></g>
  <text x="${NX + 3}" y="254" font-family="${SANS}" font-size="26" font-weight="600" textLength="${NW - 6}" fill="#fde68a" fill-opacity=".85">ABEYSINGHE</text>
  <rect x="${NX}" y="276" width="${NW}" height="1" fill="url(#sepG)"/>
</g>
<g class="fade" style="animation-delay:1.3s">${m(72, 306, '// I BUILD AS AN', 11.5, '#a8956a', 'letter-spacing="3"')}</g>
${roleSvg}
<g class="fade" style="animation-delay:1.5s">
  ${t(72, 380, 'Computer Science @ Open University of Sri Lanka.', 15, '#f3e7c3')}
  ${t(72, 401, 'Teaching machines to see, predict and help — one repo at a time.', 15, '#c9b78e')}
</g>
${chips}
<g class="fade" style="animation-delay:2s">
  <rect x="70" y="${TY}" width="542" height="40" rx="10" fill="#0b0804" fill-opacity=".7" stroke="url(#rimG)"/>
  ${m(86, TY + 25, '$', 14, '#facc15')}
  <text x="${TX}" y="${TY + 25}" font-family="${MONO}" font-size="14" fill="#fef3c7" textLength="${cmdW}" lengthAdjust="spacingAndGlyphs">${esc(cmd)}</text>
  <g clip-path="url(#term)"><g class="cover"><rect x="${TX - 2}" y="${TY + 1}" width="560" height="38" fill="#0d0a05"/><rect class="caret" x="${TX}" y="${TY + 11}" width="8" height="18" fill="#facc15"/></g></g>
</g>

${m(64, 580, `SYNCED ${stamp} · AUTO-REFRESH 3H`, 10, '#a8956a', 'letter-spacing="2"')}
${m(1150, 580, 'CUT FROM LIGHT · TEACHING MACHINES TO SEE', 10, '#a8956a', 'text-anchor="end" letter-spacing="2"')}
</g>
<rect width="${W}" height="${H}" fill="url(#vig)"/>
</g>`;
  return frame(W, H, `Tharindu Abeysinghe — computer vision and AI engineer. A real-time 3D yellow glass gem rendered in pure SVG. ${greeting} from Kandy, Sri Lanka. Now shipping ${latest}. Synced ${stamp}.`, defs, css, body);
}

/* ---------- HUD KIT (shared by every card below the hero) ---------- */
const corners = (x, y, w, h, l, c, o = .85) => `<path d="M${x} ${y + l}V${y}H${x + l}M${x + w - l} ${y}H${x + w}V${y + l}M${x + w} ${y + h - l}V${y + h}H${x + w - l}M${x + l} ${y + h}H${x}V${y + h - l}" fill="none" stroke="${c}" stroke-opacity="${o}" stroke-width="1.5"/>`;
const daysSince = (iso, now) => Math.max(0, Math.floor((Date.parse(now) - Date.parse(iso)) / 86400000));

/* Perspective floor: rays into a vanishing point + horizon lines that accelerate toward the viewer (ease-in ≈ 1/z). */
function floorGrid(W, top, bottom, vx, n = 7, dur = 4) {
  const rays = Array.from({ length: 31 }, (_, i) => `<line x1="${vx}" y1="${top}" x2="${f1(-W * .8 + i * (W * 2.6 / 30))}" y2="${bottom}"/>`).join('');
  const lines = Array.from({ length: n }, (_, i) => `<line class="glide" x1="0" y1="${top}" x2="${W}" y2="${top}" style="animation-delay:-${f1(i * dur / n)}s;animation-duration:${dur}s"/>`).join('');
  return {
    svg: `<g clip-path="url(#cardClip)"><g stroke="#facc15" stroke-opacity=".07">${rays}</g><g stroke="#facc15">${lines}</g></g>`,
    css: `@keyframes glide{from{transform:translateY(0);stroke-opacity:0}to{transform:translateY(${bottom - top}px);stroke-opacity:.2}}`
  };
}

/* Gamified levels: every stat climbs a ladder, so the card changes as the numbers grow. */
const LADDER = {
  contrib: [10, 25, 50, 100, 250, 500, 1000, 2500, 5000],
  days: [5, 15, 30, 60, 100, 150, 200, 300, 365],
  streak: [2, 3, 5, 7, 14, 30, 60, 100, 365],
  repos: [3, 5, 10, 15, 25, 40, 60, 100],
  stars: [1, 3, 5, 10, 25, 50, 100, 250, 1000]
};
function level(v, th) {
  let l = 0; while (l < th.length && v >= th[l]) l++;
  if (l >= th.length) return { l, next: null, p: 1 };
  const lo = l ? th[l - 1] : 0, hi = th[l];
  return { l, next: hi, p: Math.max(0, Math.min(1, (v - lo) / (hi - lo))) };
}

/* Odometer: each digit is a clipped strip that rolls up from 0. Keyframes only define `from`,
   so with animation disabled (reduced motion) the final value is what renders. */
function odometer(x, y, str, size, fill, clipId, delay, kf) {
  const adv = size * .6, lh = size * 1.2;
  let out = `<g font-family="${MONO}" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle">`;
  [...str].forEach((ch, i) => {
    const cx = f1(x + i * adv + adv / 2);
    if (!/\d/.test(ch)) { out += `<text x="${cx}" y="${y}">${esc(ch)}</text>`; return; }
    const d = +ch, n = 10 + d, dist = f1(n * lh), name = 'r' + String(dist).replace('.', '_');
    kf.add(`@keyframes ${name}{from{transform:translateY(${dist}px)}}`);
    let strip = '';
    for (let k = 0; k <= n; k++) strip += `<text x="${cx}" y="${f1(y - k * lh)}">${(d - k + 100) % 10}</text>`;
    out += `<g clip-path="url(#${clipId})"><g class="roll" style="animation-name:${name};animation-delay:${f1(delay + i * .09)}s">${strip}</g></g>`;
  });
  return out + '</g>';
}
const charRow = (x, y, str, size, fill, extra = '') => {
  const adv = size * .6;
  return `<g font-family="${MONO}" font-size="${size}" font-weight="700" fill="${fill}" text-anchor="middle" ${extra}>${[...str].map((ch, i) => `<text x="${f1(x + i * adv + adv / 2)}" y="${y}">${esc(ch)}</text>`).join('')}</g>`;
};

/* ---------- STATS: "telemetry deck" ---------- */
function makeStats(data) {
  const W = 1200, H = 226, s = data.stats, u = data.user, lang = data.languages?.[0];
  const top = lang?.name || '—', pct = lang?.percent || 0;
  const tiles = [
    ['CONTRIBUTIONS', fmt(s.total), 'last 12 months', level(s.total, LADDER.contrib)],
    ['ACTIVE DAYS', fmt(s.activeDays), `${(s.activeRate * 100).toFixed(1)}% of the year`, level(s.activeDays, LADDER.days)],
    ['BEST STREAK', `${s.longestStreak}d`, s.currentStreak ? `${s.currentStreak}d running now` : 'next one loading…', level(s.longestStreak, LADDER.streak)],
    ['PUBLIC REPOS', fmt(u.publicRepos), `${s.ownRepos} original`, level(u.publicRepos, LADDER.repos)],
    ['STARS EARNED', fmt(s.stars), `${fmt(u.followers)} followers`, level(s.stars, LADDER.stars)],
    ['TOP LANGUAGE', top, `${pct.toFixed(1)}% of all code`, { l: Math.round(pct), next: null, p: pct / 100, lang: true }]
  ];
  const tw = 178, gap = 12, x0 = (W - (tw * 6 + gap * 5)) / 2, y0 = 54, th = 148, kf = new Set();
  let defs = '';
  const body = tiles.map(([label, value, sub, lv], i) => {
    const x = x0 + i * (tw + gap), c = NEON[i % NEON.length], numeric = /\d/.test(value);
    const size = numeric ? Math.min(38, (tw - 36) / (value.length * .6)) : Math.min(30, (tw - 36) / (value.length * .58));
    const vy = y0 + 84, cid = `oc${i}`;
    defs += `<clipPath id="${cid}"><rect x="${x}" y="${f1(vy - size * .95)}" width="${tw}" height="${f1(size * 1.25)}"/></clipPath>`;
    const valueSvg = numeric
      ? odometer(x + 16, vy, value, size, '#fffbeb', cid, .5 + i * .12, kf)
      : t(x + 16, vy, value, size, '#fffbeb', 'font-weight="800" letter-spacing="-.5"');
    const ghost = (dx, col, k) => numeric ? charRow(x + 16 + dx, vy, value, size, col, `class="gl gl${k}"`) : t(x + 16 + dx, vy, value, size, col, `font-weight="800" letter-spacing="-.5" class="gl gl${k}"`);
    const cx = x + tw - 30, cy = y0 + 27, r = 14, C = f1(2 * Math.PI * r), arc = f1(lv.p * C);
    const bw = tw - 36, fillW = f1(Math.max(3, lv.p * bw));
    const foot = lv.lang ? 'DOMINANT STACK' : lv.next == null ? 'MAX LEVEL ✦' : `LVL ${lv.l} ▸ ${lv.l + 1} · ${fmt(lv.next)}`;
    return `<g class="fade" style="animation-delay:${(i * .1).toFixed(2)}s">
<rect x="${x}" y="${y0}" width="${tw}" height="${th}" rx="16" fill="url(#card)" fill-opacity=".9" stroke="#ffffff" stroke-opacity=".08"/>
<rect class="sweep" x="${x}" y="${y0}" width="${tw}" height="${th}" rx="16" fill="none" stroke="${c}" stroke-width="1.6" style="animation-delay:-${i}s"/>
${corners(x + 6, y0 + 6, tw - 12, th - 12, 9, c, .55)}
${m(x + 18, y0 + 31, label, 10, '#a8956a', 'letter-spacing="2"')}
<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ffffff" stroke-opacity=".08" stroke-width="3"/>
<circle class="ring" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${arc} ${C}" transform="rotate(-90 ${cx} ${cy})" style="--a:${arc}px;animation-delay:${f1(.6 + i * .12)}s"/>
${m(cx, cy + 3.5, lv.lang ? `${lv.l}` : `L${lv.l}`, 9.5, c, 'text-anchor="middle" font-weight="700"')}
${ghost(-2.5, '#fb923c', 1)}${ghost(2.5, '#fef3c7', 2)}
<g class="jit" style="animation-delay:${f1(i * 1.3)}s">${valueSvg}</g>
${t(x + 18, y0 + 106, sub, 12.5, c)}
<rect x="${x + 18}" y="${y0 + 119}" width="${bw}" height="3" rx="1.5" fill="#ffffff" fill-opacity=".08"/>
<rect class="grow" x="${x + 18}" y="${y0 + 119}" width="${fillW}" height="3" rx="1.5" fill="${c}" style="animation-delay:${f1(.7 + i * .12)}s"/>
<circle class="pulse" cx="${f1(x + 18 + +fillW)}" cy="${y0 + 120.5}" r="3" fill="#fffbeb" filter="url(#glow)"/>
${m(x + 18, y0 + 137, foot, 9, '#8f8269', 'letter-spacing="1.2"')}
</g>`;
  }).join('');

  // rotating system log, built from real numbers
  const best = s.bestDay || {}, proj = projectsOf(data)[0], cl = level(s.total, LADDER.contrib);
  const logs = [
    proj && `LAST PUSH → ${proj.name.toUpperCase()} · ${ago(proj.pushedAt, data.generatedAt).toUpperCase()}`,
    best.count && `PEAK DAY · ${best.count} COMMITS ON ${best.date}`,
    cl.next != null && `NEXT UNLOCK · ${cl.next - s.total} CONTRIBUTIONS TO LVL ${cl.l + 1}`,
    `NETWORK · ${fmt(u.followers)} FOLLOWERS · ${fmt(u.following)} FOLLOWING`,
    `${data.languages?.length || 0} LANGUAGES DETECTED · ${top.toUpperCase()} LEADS`
  ].filter(Boolean).map(v => v.length > 62 ? v.slice(0, 61) + '…' : v);
  const cyc = logs.length * 3.5;
  const logSvg = logs.map((v, i) => `<g class="log log${i}" style="animation-delay:${f1(i * 3.5)}s">${m(W - 36, 36, v, 10.5, '#fde68a', 'text-anchor="end" letter-spacing="1.5"')}</g>`).join('');
  const floor = floorGrid(W, 118, H, W / 2, 6, 4.5);
  const css = `.roll{animation-duration:2.2s;animation-timing-function:cubic-bezier(.12,.9,.25,1);animation-fill-mode:both}
${[...kf].join('\n')}
.ring{animation:ring 1.6s cubic-bezier(.2,.7,.2,1) both}
@keyframes ring{from{stroke-dasharray:0 999}}
.grow{transform-box:fill-box;transform-origin:left;animation:grow 1.4s cubic-bezier(.2,.7,.2,1) both}
@keyframes grow{from{transform:scaleX(0)}}
.gl{opacity:0;animation:gl 7s steps(1) infinite}
.gl2{animation-delay:.05s}
@keyframes gl{0%,91%,93.5%,100%{opacity:0}91.5%{opacity:.7}92.5%{opacity:.45}}
.jit{animation:jit 7s steps(1) infinite}
@keyframes jit{0%,91%,94%,100%{transform:none}91.5%{transform:translateX(3px)}92.5%{transform:translateX(-2px)}}
.log{opacity:0;animation:log ${cyc}s infinite}
@keyframes log{0%{opacity:0;transform:translateY(8px)}${f1(3 / cyc * 100 * .12)}%,${f1(3 / cyc * 100)}%{opacity:1;transform:none}${f1(3.5 / cyc * 100)}%,100%{opacity:0;transform:translateY(-8px)}}
${floor.css}
@media (prefers-reduced-motion:reduce){.log0{opacity:1!important}}`;
  const body2 = `${floor.svg}
<rect x="0" y="117" width="${W}" height="1" fill="url(#horizonS)"/>
<g class="fade">
<circle class="pulse" cx="42" cy="32" r="4" fill="#facc15" filter="url(#glow)"/>
${m(54, 36, 'TELEMETRY // LIVE FEED', 10.5, '#facc15', 'letter-spacing="3"')}
${m(268, 36, `SYNC ${slt(data.generatedAt).stamp}`, 10, '#6f6450', 'letter-spacing="1.5"')}
</g>
${logSvg}
${body}`;
  const defs2 = defs + `<linearGradient id="horizonS"><stop offset="0" stop-color="#facc15" stop-opacity="0"/><stop offset=".5" stop-color="#fde68a" stop-opacity=".5"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></linearGradient>`;
  return frame(W, H, `Live GitHub telemetry: ${s.total} contributions (level ${cl.l}), ${s.activeDays} active days, longest streak ${s.longestStreak} days, ${u.publicRepos} public repositories, ${s.stars} stars, top language ${top}.`, defs2, css, body2);
}

/* ---------- PROJECT CARD (one SVG per repo so each is clickable) ---------- */
function makeProjectCard(p, i, now) {
  const W = 390, H = 190, c = NEON[i % NEON.length], R = rng(97 + i * 31);
  const desc = wrap(p.description || 'Fresh experiment — README coming soon.', 46, 3);
  const name = p.name.length > 30 ? p.name.slice(0, 29) + '…' : p.name;
  const age = daysSince(p.pushedAt, now), sig = age < 7 ? 5 : age < 30 ? 4 : age < 90 ? 3 : age < 365 ? 2 : 1;
  // circuit traces entering from the right edge, each carrying a travelling pulse
  let traces = '', pulses = '';
  for (let k = 0; k < 4; k++) {
    const y = f1(26 + k * 34 + R() * 14), x1 = f1(W - 40 - R() * 70), dy = (R() < .5 ? -1 : 1) * f1(10 + R() * 12), x2 = f1(x1 - Math.abs(dy)), x3 = f1(x2 - 30 - R() * 60);
    const d = `M${W} ${y} H${x1} L${x2} ${f1(+y + dy)} H${x3}`;
    traces += `<path d="${d}" fill="none" stroke="${c}" stroke-opacity=".22" stroke-width="1.2"/><circle cx="${x3}" cy="${f1(+y + dy)}" r="2.6" fill="none" stroke="${c}" stroke-opacity=".5"/>`;
    const dur = f1(2.4 + R() * 2.2);
    pulses += `<circle r="2.2" fill="#fffbeb" filter="url(#glow)"><animateMotion dur="${dur}s" begin="-${f1(R() * dur)}s" repeatCount="indefinite" path="${d}"/><animate attributeName="opacity" values="0;1;1;0" keyTimes="0;.15;.8;1" dur="${dur}s" begin="-${f1(R() * dur)}s" repeatCount="indefinite"/></circle>`;
  }
  const bars = Array.from({ length: 5 }, (_, k) => `<rect x="${W - 52 + k * 6}" y="${32 - (4 + k * 2.2)}" width="4" height="${f1(4 + k * 2.2)}" rx="1" fill="${k < sig ? c : '#ffffff'}" fill-opacity="${k < sig ? 1 : .12}"${k === sig - 1 ? ' class="pulse"' : ''}/>`).join('');
  const css = `.holo{animation:holo 7s cubic-bezier(.5,0,.5,1) infinite}
@keyframes holo{0%{transform:translateX(0)}35%,100%{transform:translateX(720px)}}
.nudge{animation:nudge 2.4s ease-in-out infinite}
@keyframes nudge{50%{transform:translate(2px,-2px)}}
.idx{animation:idx 6s ease-in-out infinite}
@keyframes idx{50%{stroke-opacity:.26}}`;
  const defs = `<linearGradient id="holoG" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fef3c7" stop-opacity=".09"/><stop offset=".55" stop-color="${c}" stop-opacity=".14"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`;
  const body = `
<circle class="drift" cx="${W - 20}" cy="10" r="90" fill="${c}" opacity=".2" filter="url(#blur)"/>
<rect x="1" y="1" width="${W - 2}" height="${H - 2}" rx="21" fill="url(#card)" fill-opacity=".72"/>
<text class="idx" x="${W - 18}" y="150" font-family="${DISPLAY}" font-size="118" font-weight="900" text-anchor="end" fill="none" stroke="${c}" stroke-opacity=".1" stroke-width="1.4">${String(i + 1).padStart(2, '0')}</text>
${traces}<g class="anim">${pulses}</g>
<g clip-path="url(#cardClip)"><g transform="skewX(-24)"><rect class="holo" x="-200" y="0" width="120" height="${H}" fill="url(#holoG)" style="animation-delay:${f1(1 + i * 1.15)}s"/></g></g>
<rect class="sweep" x="1" y="1" width="${W - 2}" height="${H - 2}" rx="21" fill="none" stroke="${c}" stroke-width="1.6" style="animation-delay:-${i * 1.3}s"/>
${corners(10, 10, W - 20, H - 20, 10, c, .5)}
<g class="fade" style="animation-delay:${f1(i * .08)}s">
${m(24, 38, `PROJECT_${String(i + 1).padStart(2, '0')}`, 10, c, 'letter-spacing="2.5"')}
${m(W - 60, 31, ago(p.pushedAt, now).toUpperCase(), 9.5, '#8f8269', 'text-anchor="end" letter-spacing="1"')}${bars}
${t(24, 72, name, 22, '#fffbeb', 'font-weight="700"')}
${desc.map((l, j) => t(24, 100 + j * 19, l, 13, '#c9b78e')).join('')}
<line x1="24" y1="158" x2="${W - 24}" y2="158" stroke="#ffffff" stroke-opacity=".07"/>
<circle class="pulse" cx="30" cy="174" r="7" fill="${c}" opacity=".25"/><circle cx="30" cy="174" r="4.5" fill="${c}"/>
${m(42, 178, p.language || 'Mixed', 11, '#e9dcb8')}
${m(W - 70, 178, `★ ${p.stars ?? 0}`, 11, '#e9dcb8', 'text-anchor="end"')}
<g class="nudge">${m(W - 24, 178, 'OPEN ↗', 11, c, 'text-anchor="end" font-weight="700"')}</g>
</g>`;
  return frame(W, H, `${p.name}: ${p.description || 'project'} (${p.language || 'mixed'}). Last pushed ${ago(p.pushedAt, now)}.`, defs, css, body);
}

/* ---------- ACTIVITY: "Commit City" — every day is a 3D tower, swept by a scanning laser ---------- */
function makeActivity(data) {
  const W = 1200, H = 462, days = data.days || [], s = data.stats, Rr = rng(2026);
  const first = new Date(days[0]?.date + 'T00:00:00Z').getUTCDay() || 0;
  const max = Math.max(1, ...days.map(d => d.count));
  const levels = ['#2c2210', '#7c5a0c', '#ca8a04', '#facc15', '#fef08a'];
  const CW = 20, w = 16, DX = 7, DY = 8, dx = 5.4, dy = 6.2, ox = 46, oy = 396, P = 8, span = 1400, bx0 = -75;
  const hitAt = x => f1((x - bx0) / span * .75 * P);
  const towers = days.map((d, i) => {
    const idx = i + first, col = Math.floor(idx / 7), row = idx % 7, dz = 6 - row;
    const lvl = d.count === 0 ? 0 : Math.min(4, 1 + Math.floor((d.count / max) * 3.999));
    const h = d.count ? 12 + Math.sqrt(d.count / max) * 138 : 1.5;
    return { d, col, dz, lvl, h, X: ox + col * CW + dz * DX, Y: oy - dz * DY };
  }).sort((a, b) => b.dz - a.dz || a.col - b.col);
  const kf = levels.map((c, l) => `@keyframes p${l}{0%{fill:#fffbeb}${l ? 14 : 9}%,100%{fill:${l ? mix(c, '#fffbeb', .3) : c}}}`).join('\n');
  const city = towers.map(({ d, col, dz, lvl, h, X, Y }) => {
    const c = levels[lvl], topC = lvl ? mix(c, '#fffbeb', .3) : c;
    const P2 = (x, y) => `${f1(x)} ${f1(y)}`;
    const top = `M${P2(X, Y - h)} L${P2(X + w, Y - h)} L${P2(X + w + dx, Y - dy - h)} L${P2(X + dx, Y - dy - h)} Z`;
    const ping = `class="tp p${lvl}" style="animation-delay:${hitAt(X + w / 2)}s"`;
    if (!lvl) return `<path d="${top}" fill="${c}" stroke="#facc15" stroke-opacity=".07" stroke-width=".6" ${ping}><title>${esc(d.date)}: 0</title></path>`;
    const side = `M${P2(X + w, Y)} L${P2(X + w + dx, Y - dy)} L${P2(X + w + dx, Y - dy - h)} L${P2(X + w, Y - h)} Z`;
    return `<g class="tw${lvl >= 3 ? ' hot' : ''}" style="animation-delay:${f1(.4 + col * .025 + dz * .03)}s"><title>${esc(d.date)}: ${d.count} contribution${d.count === 1 ? '' : 's'}</title>
<rect x="${f1(X)}" y="${f1(Y - h)}" width="${w}" height="${f1(h)}" fill="url(#face${lvl})"/><path d="${side}" fill="${mix(c, '#000000', .5)}"/><path d="${top}" fill="${topC}" ${ping}/>
<path d="M${P2(X, Y - h)} H${f1(X + w)}" stroke="#fffbeb" stroke-opacity=".7" stroke-width=".8"/></g>`;
  }).join('');
  const faceDefs = levels.map((c, l) => `<linearGradient id="face${l}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${mix(c, '#000000', .05)}"/><stop offset="1" stop-color="${mix(c, '#000000', .55)}"/></linearGradient>`).join('');

  // floor slab + lattice
  const cols = Math.ceil((days.length + first) / 7), fx1 = ox + cols * CW;
  const floorPts = `${ox - 6} ${oy + 4} ${fx1 + 4} ${oy + 4} ${fx1 + 4 + 7 * DX} ${oy + 4 - 7 * DY} ${ox - 6 + 7 * DX} ${oy + 4 - 7 * DY}`;
  // month labels along the front edge
  let lastM = '', months = '';
  for (let col = 0; col < cols; col++) {
    const di = Math.max(0, col * 7 - first), dd = days[di]; if (!dd) continue;
    const mo = dd.date.slice(0, 7);
    if (mo !== lastM) { if (col < cols - 2) months += m(ox + col * CW, oy + 26, new Date(dd.date + 'T00:00:00Z').toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }).toUpperCase(), 9, '#7d6f52', 'letter-spacing="1.5"'); lastM = mo; }
  }
  const lit = towers.filter(tw => tw.lvl);
  const pools = lit.map(({ X, Y, lvl }) => `<ellipse class="pool" cx="${f1(X + 11)}" cy="${f1(Y - 2)}" rx="${18 + lvl * 7}" ry="${5 + lvl * 2}" fill="url(#poolG)" style="animation-delay:-${f1(Rr() * 3)}s"/>`).join('');
  let sparks = '';
  for (const { X, Y, h, lvl } of lit.filter(tw => tw.lvl >= 2)) for (let k = 0; k < lvl; k++) {
    const dur = f1(3 + Rr() * 3);
    sparks += `<circle class="spk" cx="${f1(X + 3 + Rr() * 16)}" cy="${f1(Y - h - 4)}" r="${f1(.8 + Rr() * 1.2)}" fill="#fef9c3" style="animation-duration:${dur}s;animation-delay:-${f1(Rr() * dur)}s"/>`;
  }
  // the peak-day beacon
  const peak = towers.reduce((a, b) => (b.d.count > (a?.d.count || 0) ? b : a), null);
  let beacon = '';
  if (peak && peak.d.count) {
    const bx = f1(peak.X + (w + dx) / 2), by = f1(peak.Y - peak.h - dy / 2), ly = 118;
    const lx = bx > W - 260 ? bx - 14 : bx + 14, anchor = bx > W - 260 ? 'end' : 'start';
    beacon = `<rect class="beam" x="${bx - 3}" y="${ly}" width="6" height="${f1(by - ly)}" fill="url(#beamG)"/>
<ellipse class="shock" cx="${bx}" cy="${by}" rx="16" ry="5" fill="none" stroke="#fef08a" stroke-width="1.5"/>
<ellipse class="shock" cx="${bx}" cy="${by}" rx="16" ry="5" fill="none" stroke="#fef08a" stroke-width="1.5" style="animation-delay:1.2s"/>
<circle class="pulse" cx="${bx}" cy="${ly}" r="4" fill="#fffbeb" filter="url(#glow)"/>
<path d="M${bx} ${ly} H${anchor === 'end' ? bx - 10 : bx + 10}" stroke="#fde68a" stroke-opacity=".6"/>
${m(lx, ly - 6, `PEAK · ${peak.d.count} COMMITS`, 11, '#fef3c7', `text-anchor="${anchor}" font-weight="700" letter-spacing="1.5"`)}
${m(lx, ly + 10, peak.d.date, 9.5, '#a8956a', `text-anchor="${anchor}" letter-spacing="1.5"`)}`;
  }
  const readouts = [['ACTIVE DAYS', fmt(s.activeDays)], ['LONGEST STREAK', `${s.longestStreak}d`], ['LAST 30 DAYS', fmt(s.last30)]].map(([l, v], i) => {
    const x = 860 + i * 102;
    return `<g class="fade" style="animation-delay:${f1(.2 + i * .1)}s"><rect x="${x}" y="30" width="94" height="52" rx="10" fill="#ffffff" fill-opacity=".03" stroke="#facc15" stroke-opacity=".18"/>
${m(x + 10, 47, l, 8, '#8f8269', 'letter-spacing="1.2"')}${t(x + 10, 72, v, 20, '#fffbeb', 'font-weight="800"')}</g>`;
  }).join('');
  const css = `.tw{transform-box:fill-box;transform-origin:50% 100%;animation:rise 1.1s cubic-bezier(.2,1.3,.4,1) both}
@keyframes rise{from{transform:scaleY(0)}}
.tp{animation-duration:${P}s;animation-iteration-count:infinite;animation-timing-function:ease-out}
${levels.map((_, l) => `.p${l}{animation-name:p${l}}`).join('')}
${kf}
.hot{animation:rise 1.1s cubic-bezier(.2,1.3,.4,1) both,hot 3s ease-in-out 2s infinite}
@keyframes hot{50%{filter:brightness(1.35) drop-shadow(0 0 6px #facc15)}}
.scan{animation:scan ${P}s linear infinite}
@keyframes scan{from{transform:translateX(0)}75%,100%{transform:translateX(${span}px)}}
.beam{transform-box:fill-box;transform-origin:50% 100%;animation:beam 2.6s ease-in-out infinite}
@keyframes beam{50%{opacity:.45;transform:scaleX(.5)}}
.shock{transform-box:fill-box;transform-origin:center;opacity:0;animation:shock 2.4s ease-out infinite}
@keyframes shock{0%{opacity:.9;transform:scale(.4)}100%{opacity:0;transform:scale(2.6)}}
.pool{animation:poolP 3s ease-in-out infinite}
@keyframes poolP{50%{opacity:.55}}
.spk{opacity:0;animation:spk 4s linear infinite}
@keyframes spk{0%{opacity:0;transform:translateY(0)}15%{opacity:.9}100%{opacity:0;transform:translateY(-70px)}}
@media (prefers-reduced-motion:reduce){.scan{display:none}}`;
  const defs = `${faceDefs}
<radialGradient id="poolG"><stop stop-color="#facc15" stop-opacity=".45"/><stop offset="1" stop-color="#facc15" stop-opacity="0"/></radialGradient>
<linearGradient id="slab" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#facc15" stop-opacity=".09"/><stop offset="1" stop-color="#facc15" stop-opacity=".02"/></linearGradient>
<linearGradient id="beamG" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fffbeb" stop-opacity="0"/><stop offset=".3" stop-color="#fef08a" stop-opacity=".55"/><stop offset="1" stop-color="#facc15" stop-opacity=".9"/></linearGradient>
<linearGradient id="scanG" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#facc15" stop-opacity="0"/><stop offset=".75" stop-color="#facc15" stop-opacity=".07"/><stop offset=".96" stop-color="#fef9c3" stop-opacity=".42"/><stop offset="1" stop-color="#fef9c3" stop-opacity="0"/></linearGradient>`;
  const body = `
<circle class="drift" cx="1100" cy="40" r="170" fill="#ca8a04" opacity=".16" filter="url(#blur)"/>
<circle class="drift2" cx="160" cy="420" r="150" fill="#f59e0b" opacity=".1" filter="url(#blur)"/>
<g class="fade">${m(60, 46, 'COMMIT CITY // 12-MONTH SKYLINE', 11, '#facc15', 'letter-spacing="3"')}
${t(60, 76, `${fmt(s.total)} contributions — every tower is a day, height is output`, 17, '#f6ecd0', 'font-weight="600"')}</g>
${readouts}
<polygon points="${floorPts}" fill="url(#slab)" stroke="#facc15" stroke-opacity=".2"/>
<path d="M${ox - 6} ${oy + 4} H${fx1 + 4}" stroke="#fde68a" stroke-opacity=".45"/>
${pools}
${city}
<g class="anim">${sparks}</g>
${beacon}
<g class="anim"><g class="scan"><rect x="${bx0 - 35}" y="100" width="40" height="${oy + 10 - 100}" fill="url(#scanG)" style="mix-blend-mode:screen"/></g></g>
${months}
${m(W - 40, H - 16, 'LASER SCAN · 1 TOWER = 1 DAY · HOVER FOR DATE', 9, '#6f6450', 'text-anchor="end" letter-spacing="1.5"')}`;
  return frame(W, H, `Commit City: a 3D skyline of ${s.total} contributions over the last year. Peak day ${s.bestDay?.count || 0} on ${s.bestDay?.date || '—'}, longest streak ${s.longestStreak} days.`, defs, css, body);
}

/* ---------- LANGUAGES: a rotating DNA double helix, rungs coloured by code share ---------- */
function makeLanguages(data) {
  const W = 1200, H = 280, langs = (data.languages || []).slice(0, 8);
  const N = 68, x0 = 72, x1 = 1128, cy = 128, A = 42, Pd = 7, twist = 2 * Math.PI / 22, step = (x1 - x0) / (N - 1);
  const total = langs.reduce((n, l) => n + l.percent, 0) || 1;
  // assign rungs to languages by cumulative share
  let acc = 0; const owner = [];
  langs.forEach((l, li) => { acc += l.percent / total; while (owner.length < Math.round(acc * N)) owner.push(li); });
  while (owner.length < N) owner.push(Math.max(0, langs.length - 1));
  const rungs = [], dots = [];
  for (let i = 0; i < N; i++) {
    const x = f1(x0 + i * step), ph = i * twist, c = NEON[owner[i]] || '#a8a29e';
    const del = -((ph / (2 * Math.PI)) % 1) * Pd, cs = Math.cos(ph), sn = Math.sin(ph);
    rungs.push(`<g transform="translate(${x} ${cy})"><line class="rg" y1="${-A}" y2="${A}" stroke="${c}" stroke-width="2.4" stroke-linecap="round" style="animation-delay:${f1(del)}s;transform:scaleY(${f1(cs * 100) / 100})"/></g>`);
    for (const [off, zs] of [[0, 1], [Pd / 2, -1]]) {
      const y = f1(-A * cs * (off ? -1 : 1)), z = sn * zs;
      dots.push(`<g transform="translate(${x} ${cy})"><g class="osc" style="animation-delay:${f1(del - off)}s;transform:translateY(${y}px)"><circle class="dep" r="4.2" fill="${off ? c : '#fef3c7'}" style="animation-delay:${f1(del - off + Pd / 4)}s;transform:scale(${f1(.95 + .4 * z)});opacity:${f1(.65 + .35 * z)}"/></g></g>`);
    }
  }
  const per = Math.max(1, langs.length), colW = (x1 - x0) / per, topPct = langs[0]?.percent || 1;
  const legend = langs.map((l, i) => {
    const lx = x0 + i * colW;
    return `<g class="fade" style="animation-delay:${(.6 + i * .1).toFixed(2)}s">
<circle cx="${f1(lx + 6)}" cy="222" r="5" fill="${NEON[i]}"/>
${t(f1(lx + 18), 227, l.name, 14, '#f6ecd0', 'font-weight="600"')}
${m(f1(lx + 18), 246, `${l.percent.toFixed(1)}%`, 11.5, '#8f8269')}
<rect x="${f1(lx + 18)}" y="254" width="${f1(colW - 40)}" height="2" rx="1" fill="#ffffff" fill-opacity=".07"/>
<rect class="grow" x="${f1(lx + 18)}" y="254" width="${f1(Math.max(2, (colW - 40) * l.percent / topPct))}" height="2" rx="1" fill="${NEON[i]}" style="animation-delay:${(.8 + i * .1).toFixed(2)}s"/></g>`;
  }).join('');
  const css = `.osc{animation:osc ${Pd}s ease-in-out infinite}
@keyframes osc{0%,100%{transform:translateY(${-A}px)}50%{transform:translateY(${A}px)}}
.dep{transform-box:fill-box;transform-origin:center;animation:dep ${Pd}s ease-in-out infinite}
@keyframes dep{0%,100%{transform:scale(1.35);opacity:1}50%{transform:scale(.55);opacity:.3}}
.rg{animation:rg ${Pd}s ease-in-out infinite;opacity:.85}
@keyframes rg{0%,100%{transform:scaleY(1)}50%{transform:scaleY(-1)}}
.grow{transform-box:fill-box;transform-origin:left;animation:grow 1.2s cubic-bezier(.2,.7,.2,1) both}
@keyframes grow{from{transform:scaleX(0)}}
.helixIn{animation:fade 1.4s ease-out both}`;
  const body = `
<circle class="drift" cx="200" cy="60" r="150" fill="#f59e0b" opacity=".12" filter="url(#blur)"/>
<circle class="drift2" cx="1000" cy="200" r="150" fill="#facc15" opacity=".1" filter="url(#blur)"/>
<g class="fade">${m(60, 44, 'LANGUAGE DNA // SEQUENCED FROM SOURCE', 11, '#fde68a', 'letter-spacing="3"')}
${m(1140, 44, `1 RUNG ≈ ${(100 / N).toFixed(1)}% OF CODE · OWNED PUBLIC REPOS`, 10, '#6f6450', 'text-anchor="end" letter-spacing="1"')}</g>
<rect x="${x0 - 20}" y="${cy - .5}" width="${x1 - x0 + 40}" height="1" fill="#facc15" opacity=".12"/>
<g class="helixIn" filter="url(#glow)">${rungs.join('')}${dots.join('')}</g>
${legend}`;
  return frame(W, H, `Language DNA: ${langs.map(l => `${l.name} ${l.percent.toFixed(1)}%`).join(', ')}.`, '', css, body);
}

/* ---------- FOOTER ---------- */
function makeFooter() {
  const W = 1200, H = 100, phrase = 'LEARN  ✦  MAKE  ✦  REPEAT  ✦  ', R = rng(42);
  const eq = Array.from({ length: 80 }, (_, k) => {
    const h = f1(16 + R() * 60);
    return `<rect class="eq" x="${4 + k * 15}" y="${f1(50 - h / 2)}" width="6" height="${h}" rx="3" fill="url(#neon)" style="animation-duration:${f1(.8 + R() * 1.6)}s;animation-delay:-${f1(R() * 2)}s"/>`;
  }).join('');
  const css = `.marq{animation:marq 18s linear infinite}@keyframes marq{to{transform:translateX(-600px)}}
.eq{opacity:.13;transform-box:fill-box;transform-origin:center;animation:eq 1.2s ease-in-out infinite}
@keyframes eq{50%{transform:scaleY(.2)}}`;
  const row = Array.from({ length: 4 }, (_, i) => m(i * 600, 61, phrase, 22, 'url(#neon)', 'font-weight="700" letter-spacing="4"')).join('');
  return frame(W, H, 'Learn. Make. Repeat.', '', css, `<g clip-path="url(#cardClip)">${eq}<rect y="49.5" width="${W}" height="1" fill="#facc15" opacity=".15"/><g class="marq" filter="url(#glow)">${row}</g></g>`);
}

/* ---------- README ---------- */
function makeReadme(data, portfolio, linkedin, live = []) {
  const projects = projectsOf(data).slice(0, 6), u = data.username;
  const liveBlock = live.length ? `
<h3 align="center">🟢 Live now</h3>

${live.map(p => `<p align="center">
  <a href="${esc(p.url)}"><img src="https://img.shields.io/badge/${encodeURIComponent(p.name.replaceAll('-', '--'))}-${encodeURIComponent((p.action || 'Open live site').replaceAll('-', '--'))}-1a1408?style=for-the-badge&logo=${encodeURIComponent(p.logo || 'vercel')}&logoColor=4ade80" alt="${esc(p.name)} ${esc((p.action || 'live site').toLowerCase())}"></a><br>
  <sub>${esc(p.blurb)} · <a href="${esc(p.url)}">${esc(p.linkText || p.url.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a></sub>
</p>`).join('\n\n')}
` : '';
  const rows = [];
  for (let i = 0; i < projects.length; i += 3) {
    rows.push('<p align="center">\n' + projects.slice(i, i + 3).map((p, j) =>
      `  <a href="${esc(p.url)}"><img src="./generated/neo/project-${i + j + 1}.svg" alt="${esc(p.name)} — ${esc(p.description || 'project')}" width="32%"></a>`).join('\n') + '\n</p>');
  }
  return `<!-- This README is regenerated automatically by scripts/generate-profile.cjs. Edit the script, not this file. -->
<p align="center">
  <a href="${portfolio}"><img src="./generated/neo/hero.svg" alt="Hi, I'm Tharindu — AI Engineer and computer science student from Kandy, Sri Lanka" width="100%"></a>
</p>

<p align="center">
  <a href="${portfolio}"><img src="https://img.shields.io/badge/Portfolio-1a1408?style=for-the-badge&logo=vercel&logoColor=facc15" alt="Portfolio"></a>
  <a href="${linkedin}"><img src="https://img.shields.io/badge/LinkedIn-1a1408?style=for-the-badge&logo=linkedin&logoColor=fde68a" alt="LinkedIn"></a>
  <a href="https://github.com/${u}?tab=repositories"><img src="https://img.shields.io/badge/Repositories-1a1408?style=for-the-badge&logo=github&logoColor=fb923c" alt="Repositories"></a>
  <img src="https://komarev.com/ghpvc/?username=${u}&label=VISITORS&color=ca8a04&style=for-the-badge" alt="Profile visitors">
</p>
${liveBlock}
<img src="./generated/neo/stats.svg" alt="Live GitHub stats" width="100%">

<h3 align="center">⚡ Latest builds — auto-picked from my most recently pushed repos</h3>

${rows.join('\n\n')}

<img src="./generated/neo/activity.svg" alt="Contribution radar for the last 12 months" width="100%">

<img src="./generated/neo/languages.svg" alt="Language mix across my original public repositories" width="100%">

<p align="center">
  <a href="${portfolio}">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="./profile-snake-still.svg">
      <img src="./profile-snake.gif" alt="Autopilot Snake — play the full game in the interactive portfolio" width="100%">
    </picture>
  </a>
</p>

<img src="./generated/neo/footer.svg" alt="Learn. Make. Repeat." width="100%">

<p align="center"><sub>Every card above is rebuilt from live GitHub data every 3 hours · last sync ${esc(slt(data.generatedAt).stamp)}</sub></p>
`;
}

module.exports = { makeHero, makeStats, makeProjectCard, makeActivity, makeLanguages, makeFooter, makeReadme, projectsOf, wrap, slt };
