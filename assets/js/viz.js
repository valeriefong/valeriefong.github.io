/* Live interactive visuals & UI controllers for valeriefong.github.io.
   Every visual is numerically honest; each module runs only if its elements exist on the page.
   Archived modules (mode, torus, gainDemo, sequence) are preserved at the bottom. */
(() => {
'use strict';

// ---------- shared helpers ----------
function mulberry32(a){
  return function(){
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const gauss = r => {
  let u = 0; while (u === 0) u = r();
  const v = r();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
};
const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const FONT_UI = '12.5px -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif';
const FONT_UI_B = '600 12.5px -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif';
const FONT_SM = '11.5px -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, sans-serif';
const FONT = '13px -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, "Greek Math", sans-serif';
const FONT_I = 'italic 13px -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, "Greek Math", sans-serif';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = id => document.getElementById(id);

function fit(c){
  const d = Math.min(window.devicePixelRatio || 1, 2.5);
  const b = c.getBoundingClientRect();
  const w = Math.max(1, b.width), h = Math.max(1, b.height);
  const pw = Math.round(w * d), ph = Math.round(h * d);
  if (c.width !== pw || c.height !== ph){ c.width = pw; c.height = ph; }
  const ctx = c.getContext('2d');
  ctx.setTransform(d, 0, 0, d, 0, 0);
  return [ctx, w, h];
}
function hex(h){ h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }
function mix(a, b, t){
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
}
function withAlpha(h, a){ const [r, g, b] = hex(h); return `rgba(${r},${g},${b},${a})`; }
const fmtMinus = s => String(s).replace(/-/g, '−');

// Precomputed exact eigenvalues of the N=160 Gaussian matrix W (SEED = 20271206, g = 1)
const EIG_160 = [[0.2244,0.9649],[0.2244,-0.9649],[-0.3744,0.9055],[-0.3744,-0.9055],[-0.9591,0.1762],[-0.9591,-0.1762],[-0.8178,0.4939],[-0.8178,-0.4939],[-0.15,0.9548],[-0.15,-0.9548],[-0.7264,0.5877],[-0.7264,-0.5877],[0.6711,0.7148],[0.6711,-0.7148],[0.9487,0.0],[0.7542,0.6191],[0.7542,-0.6191],[0.7342,0.6143],[0.7342,-0.6143],[-0.4868,0.7883],[-0.4868,-0.7883],[0.8161,0.4078],[0.8161,-0.4078],[0.9018,0.0583],[0.9018,-0.0583],[-0.9189,0.1436],[-0.9189,-0.1436],[0.8734,0.1975],[0.8734,-0.1975],[0.2924,0.8443],[0.2924,-0.8443],[0.0806,0.888],[0.0806,-0.888],[0.7305,0.472],[0.7305,-0.472],[0.6901,0.5391],[0.6901,-0.5391],[0.3882,0.7711],[0.3882,-0.7711],[0.06,0.8613],[0.06,-0.8613],[-0.7185,0.4818],[-0.7185,-0.4818],[-0.2923,0.7706],[-0.2923,-0.7706],[0.3099,0.7531],[0.3099,-0.7531],[0.8144,0.0],[0.4856,0.6578],[0.4856,-0.6578],[-0.6111,0.5423],[-0.6111,-0.5423],[-0.8182,0.0825],[-0.8182,-0.0825],[-0.3876,0.7097],[-0.3876,-0.7097],[-0.7744,0.1829],[-0.7744,-0.1829],[0.7202,0.3193],[0.7202,-0.3193],[0.1939,0.7623],[0.1939,-0.7623],[-0.494,0.6332],[-0.494,-0.6332],[0.0064,0.7716],[0.0064,-0.7716],[0.498,0.5736],[0.498,-0.5736],[-0.0773,0.7279],[-0.0773,-0.7279],[-0.6468,0.372],[-0.6468,-0.372],[-0.6347,0.3274],[-0.6347,-0.3274],[0.6952,0.0247],[0.6952,-0.0247],[-0.7106,0.0295],[-0.7106,-0.0295],[0.412,0.5341],[0.412,-0.5341],[-0.4085,0.5477],[-0.4085,-0.5477],[-0.6651,0.0914],[-0.6651,-0.0914],[0.1796,0.6449],[0.1796,-0.6449],[-0.3532,0.5553],[-0.3532,-0.5553],[-0.4495,0.4818],[-0.4495,-0.4818],[0.6367,0.1334],[0.6367,-0.1334],[0.5562,0.2859],[0.5562,-0.2859],[0.1887,0.5913],[0.1887,-0.5913],[-0.6276,0.0],[-0.4817,0.3866],[-0.4817,-0.3866],[0.453,0.3673],[0.453,-0.3673],[-0.0326,0.5786],[-0.0326,-0.5786],[-0.582,0.0],[0.5905,0.0],[-0.1402,0.5401],[-0.1402,-0.5401],[0.5724,0.0],[0.2794,0.4656],[0.2794,-0.4656],[0.1968,0.5008],[0.1968,-0.5008],[-0.2775,0.4802],[-0.2775,-0.4802],[-0.5176,0.2025],[-0.5176,-0.2025],[0.5153,0.153],[0.5153,-0.153],[0.3211,0.4026],[0.3211,-0.4026],[0.4278,0.2692],[0.4278,-0.2692],[-0.0116,0.4929],[-0.0116,-0.4929],[-0.4604,0.2322],[-0.4604,-0.2322],[-0.2067,0.4558],[-0.2067,-0.4558],[-0.4551,0.0],[0.4269,0.0762],[0.4269,-0.0762],[0.4016,0.0177],[0.4016,-0.0177],[0.1885,0.3002],[0.1885,-0.3002],[0.0162,0.3639],[0.0162,-0.3639],[-0.2336,0.3035],[-0.2336,-0.3035],[0.2661,0.1941],[0.2661,-0.1941],[-0.3179,0.0715],[-0.3179,-0.0715],[-0.1243,0.3176],[-0.1243,-0.3176],[0.1109,0.2614],[0.1109,-0.2614],[-0.2486,0.2184],[-0.2486,-0.2184],[0.2383,0.0],[-0.203,0.2062],[-0.203,-0.2062],[0.0232,0.2195],[0.0232,-0.2195],[-0.0642,0.0831],[-0.0642,-0.0831],[-0.0753,0.0],[-0.0229,0.0],[0.1169,0.0],[0.057,0.0]];

// Redraw hooks for resizes, font loading, and opening <details> drawers
const redraws = [];
function onRedraw(fn){ redraws.push(fn); }
let rz = 0;
const fireRedraws = () => {
  cancelAnimationFrame(rz);
  rz = requestAnimationFrame(() => redraws.forEach(f => f()));
};
addEventListener('resize', fireRedraws);
if (document.fonts) document.fonts.ready.then(fireRedraws);
document.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => { if (d.open) fireRedraws(); }));

// Visibility-aware animation loop
function loop(el, frame){
  let running = false, visible = false, raf = 0;
  const tick = ts => { frame(ts); if (running) raf = requestAnimationFrame(tick); };
  const start = () => {
    if (!running && visible && !reduce && !document.hidden){
      running = true; raf = requestAnimationFrame(tick);
    }
  };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
    visible ? start() : stop();
  }, { rootMargin: '80px' }).observe(el);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : start());
  return { start, stop };
}

// ======================================================================
// UI: Scroll reveal, figure lightbox, and Research sticky jump-bar spy
// ======================================================================
(function initUI(){
  document.documentElement.classList.add('js-ready');
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && !reduce && 'IntersectionObserver' in window){
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting){ e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('is-visible'));
  }

  // Lightbox for manuscript figures
  const triggers = document.querySelectorAll('[data-lightbox-src]');
  if (triggers.length){
    const modal = document.createElement('div');
    modal.className = 'lightbox';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-hidden', 'true');
    modal.innerHTML = `
      <div class="lightbox-inner">
        <div class="lightbox-bar">
          <span class="lightbox-title" id="lb-title"></span>
          <button type="button" class="lightbox-close" id="lb-close">Close (Esc)</button>
        </div>
        <div class="lightbox-stage"><img id="lb-img" alt=""></div>
      </div>`;
    document.body.appendChild(modal);
    const lbImg = $('lb-img'), lbTitle = $('lb-title'), lbClose = $('lb-close');
    const close = () => { modal.classList.remove('is-open'); modal.setAttribute('aria-hidden', 'true'); };
    const open = (src, title, alt) => {
      lbImg.src = src; lbImg.alt = alt || title || '';
      lbTitle.textContent = title || 'Figure preview';
      modal.classList.add('is-open'); modal.setAttribute('aria-hidden', 'false');
      lbClose.focus();
    };
    triggers.forEach(t => {
      t.addEventListener('click', e => {
        e.preventDefault();
        open(t.dataset.lightboxSrc, t.dataset.lightboxTitle, t.dataset.lightboxAlt);
      });
    });
    lbClose.addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('is-open')) close(); });
  }

  // Scroll-spy for Research jump bar
  const jumpLinks = Array.from(document.querySelectorAll('.jump-bar a[href^="#"]'));
  if (jumpLinks.length){
    const pairs = jumpLinks.map(a => [a, document.querySelector(a.getAttribute('href'))]).filter(p => p[1]);
    const setActive = id => {
      pairs.forEach(([a, sec]) => a.classList.toggle('is-current', sec.id === id));
    };
    const spy = new IntersectionObserver(entries => {
      const vis = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
      if (vis.length) setActive(vis[0].target.id);
    }, { rootMargin: '-22% 0px -65% 0px', threshold: 0 });
    pairs.forEach(([, sec]) => spy.observe(sec));
    if (pairs.length) setActive(pairs[0][1].id);
  }
})();

// ======================================================================
// A. HERO ANIMATION (index.html): Eigenvalues crossing Re = 1 + Twin Traces
//    Exact N=160 Gaussian network W (SEED=20271206) with exact eigenvalues EIG_160.
//    Simulates two twin copies x(t) and x_tilde(t) separated by a small perturbation.
// ======================================================================
(function heroEdge(){
  const specC = $('hero-spec'), trC = $('hero-trace'); if (!specC || !trC) return;
  const slider = $('hero-g'), gout = $('hero-gout'), readout = $('hero-readout'), statusPill = $('hero-status');
  const presets = Array.from(document.querySelectorAll('[data-hero-g]'));
  const N = 160, SEED = 20271206, DT = 0.05, SUB = 3, WINDOW = 260, BG_SHOW = 3;
  const rng = mulberry32(SEED);
  const W = new Float64Array(N * N);
  const scaleW = 1 / Math.sqrt(N);
  for (let i = 0; i < N * N; i++) W[i] = gauss(rng) * scaleW;
  const maxRe = Math.max(...EIG_160.map(e => e[0])), gCrit = 1 / maxRe;

  const kickRng = mulberry32(19);
  const x = new Float64Array(N), x2 = new Float64Array(N);
  const r = new Float64Array(N), r2 = new Float64Array(N);
  const dx = new Float64Array(N), dx2 = new Float64Array(N);
  const histA = new Float32Array(WINDOW), histB = new Float32Array(WINDOW);
  const bgHist = Array.from({ length: BG_SHOW }, () => new Float32Array(WINDOW));
  let head = 0, g = parseFloat(slider.value), quietFor = 0, scaleY = 2.2;

  function perturbOnly(){
    let nrm = 0;
    const d = new Float64Array(N);
    for (let i = 0; i < N; i++){ d[i] = gauss(kickRng); nrm += d[i] * d[i]; }
    // ~1.5% relative perturbation in N=160 state space (||x|| ~ 15-30 when chaotic)
    const eps = 0.28 / Math.sqrt(nrm);
    for (let i = 0; i < N; i++) x2[i] = x[i] + d[i] * eps;
    quietFor = 0;
  }
  function kickAll(){
    for (let i = 0; i < N; i++) x[i] = 1.4 * gauss(kickRng);
    if (g > gCrit){
      // Let base trajectory reach the attractor briefly before launching the twin
      for (let k = 0; k < 60; k++){
        for (let i = 0; i < N; i++) r[i] = Math.tanh(x[i]);
        for (let i = 0; i < N; i++){
          let a1 = 0; const o = i * N;
          for (let j = 0; j < N; j++) a1 += W[o + j] * r[j];
          dx[i] = -x[i] + g * a1;
        }
        for (let i = 0; i < N; i++) x[i] += DT * dx[i];
      }
    }
    perturbOnly();
    for (let k = 0; k < WINDOW; k++){
      histA[k] = x[0];
      histB[k] = x2[0];
      for (let b = 0; b < BG_SHOW; b++) bgHist[b][k] = x[(b + 1) * 29];
    }
    head = 0;
  }
  function step(){
    for (let i = 0; i < N; i++){ r[i] = Math.tanh(x[i]); r2[i] = Math.tanh(x2[i]); }
    for (let i = 0; i < N; i++){
      let a1 = 0, a2 = 0; const o = i * N;
      for (let j = 0; j < N; j++){ const w = W[o + j]; a1 += w * r[j]; a2 += w * r2[j]; }
      dx[i] = -x[i] + g * a1;
      dx2[i] = -x2[i] + g * a2;
    }
    for (let i = 0; i < N; i++){ x[i] += DT * dx[i]; x2[i] += DT * dx2[i]; }
  }
  function advance(){
    for (let k = 0; k < SUB; k++) step();
    const va = x[0], vb = x2[0];
    histA[head] = va; histB[head] = vb;
    let maxA = Math.max(Math.abs(va), Math.abs(vb));
    for (let b = 0; b < BG_SHOW; b++){
      const v = x[(b + 1) * 29];
      bgHist[b][head] = v;
      maxA = Math.max(maxA, Math.abs(v));
    }
    head = (head + 1) % WINDOW;
    return maxA;
  }
  function drawSpec(){
    const [ctx, w, h] = fit(specC);
    const muted = css('--muted'), rule = css('--rule'), ord = css('--ordered'), cha = css('--chaotic');
    ctx.clearRect(0, 0, w, h);
    const R = Math.max(2.3, g * 1.15);
    const topPad = 36, pad = 16;
    const sc = Math.min((w / 2 - pad) / R, ((h - topPad) / 2 - pad) / R);
    const cx = w / 2, cy = topPad + (h - topPad) / 2;
    const X = v => cx + v * sc, Y = v => cy - v * sc;

    // Unstable region tint (Re > 1)
    const x1 = X(1);
    if (x1 < w - 8){
      ctx.fillStyle = withAlpha(cha, 0.055);
      ctx.fillRect(x1, topPad, w - 8 - x1, h - topPad - 8);
    }
    // Axes
    ctx.strokeStyle = rule; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(10, cy); ctx.lineTo(w - 10, cy);
    ctx.moveTo(cx, topPad); ctx.lineTo(cx, h - 8);
    ctx.stroke();

    // Spectral circle of radius g
    ctx.setLineDash([3, 4]); ctx.strokeStyle = withAlpha(muted, 0.45); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx, cy, g * sc, 0, 2 * Math.PI); ctx.stroke();
    ctx.setLineDash([]);

    // Stability boundary Re = 1
    ctx.strokeStyle = cha; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x1, topPad); ctx.lineTo(x1, h - 8); ctx.stroke();

    // Eigenvalues
    let unstable = 0;
    for (const [re, im] of EIG_160){
      const a = g * re, b = g * im;
      const past = a > 1;
      if (past) unstable++;
      const px = X(a), py = Y(b);
      if (past){
        ctx.fillStyle = withAlpha(cha, 0.22);
        ctx.beginPath(); ctx.arc(px, py, 4.5, 0, 2 * Math.PI); ctx.fill();
        ctx.fillStyle = cha;
        ctx.beginPath(); ctx.arc(px, py, 2.3, 0, 2 * Math.PI); ctx.fill();
      } else {
        ctx.fillStyle = withAlpha(ord, 0.78);
        ctx.beginPath(); ctx.arc(px, py, 2.1, 0, 2 * Math.PI); ctx.fill();
      }
    }

    // Two clean non-overlapping header lines
    ctx.fillStyle = muted; ctx.font = FONT_UI_B; ctx.textAlign = 'left';
    ctx.fillText('Eigenvalues of gW', 8, 14);
    ctx.font = FONT_SM;
    ctx.fillStyle = unstable ? cha : ord;
    ctx.fillText(unstable ? `${unstable} / 160 past Re = 1` : 'All 160 stable (Re < 1)', 8, 29);
    ctx.fillStyle = cha;
    ctx.textAlign = x1 > w - 58 ? 'right' : 'left';
    ctx.fillText('Re = 1', x1 > w - 58 ? x1 - 5 : x1 + 5, topPad + 12);
    ctx.textAlign = 'left';
  }
  function drawTrace(){
    const [ctx, w, h] = fit(trC);
    const rule = css('--rule'), ord = css('--ordered'), cha = css('--chaotic'), muted = css('--muted');
    ctx.clearRect(0, 0, w, h);
    const L = 10, Rr = w - 10, top = 42, bot = h - 14, mid = (top + bot) / 2, amp = (bot - top) / 2;

    // Smooth auto-scale on raw pre-activation x_i(t) so tanh saturation never flattens differences
    let peak = 1.6;
    for (let k = 0; k < WINDOW; k++){
      peak = Math.max(peak, Math.abs(histA[k]), Math.abs(histB[k]));
    }
    scaleY += (peak * 1.15 - scaleY) * 0.08;
    const Y = v => mid - Math.max(-1, Math.min(1, v / scaleY)) * amp;

    // Subtle horizontal grid
    ctx.strokeStyle = withAlpha(rule, 0.75); ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(L, mid); ctx.lineTo(Rr, mid);
    ctx.moveTo(L, top + 4); ctx.lineTo(Rr, top + 4);
    ctx.moveTo(L, bot - 4); ctx.lineTo(Rr, bot - 4);
    ctx.stroke();

    // Background units
    ctx.strokeStyle = withAlpha(ord, 0.14); ctx.lineWidth = 1; ctx.lineJoin = 'round';
    for (let b = 0; b < BG_SHOW; b++){
      ctx.beginPath();
      for (let k = 0; k < WINDOW; k++){
        const px = L + (Rr - L) * k / (WINDOW - 1), py = Y(bgHist[b][(head + k) % WINDOW]);
        k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.stroke();
    }

    // Shaded divergence band between base & perturbed twin
    ctx.fillStyle = withAlpha(cha, 0.16);
    ctx.beginPath();
    for (let k = 0; k < WINDOW; k++){
      const px = L + (Rr - L) * k / (WINDOW - 1), py = Y(histA[(head + k) % WINDOW]);
      k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    for (let k = WINDOW - 1; k >= 0; k--){
      const px = L + (Rr - L) * k / (WINDOW - 1), py = Y(histB[(head + k) % WINDOW]);
      ctx.lineTo(px, py);
    }
    ctx.closePath(); ctx.fill();

    // Trajectory A (base)
    ctx.strokeStyle = ord; ctx.lineWidth = 2.1; ctx.beginPath();
    for (let k = 0; k < WINDOW; k++){
      const px = L + (Rr - L) * k / (WINDOW - 1), py = Y(histA[(head + k) % WINDOW]);
      k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke();

    // Trajectory B (perturbed twin)
    ctx.strokeStyle = cha; ctx.lineWidth = 2.0; ctx.setLineDash([5, 3]); ctx.beginPath();
    for (let k = 0; k < WINDOW; k++){
      const px = L + (Rr - L) * k / (WINDOW - 1), py = Y(histB[(head + k) % WINDOW]);
      k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.stroke(); ctx.setLineDash([]);

    // Leading dots
    const lastIdx = (head + WINDOW - 1) % WINDOW;
    ctx.fillStyle = ord; ctx.beginPath(); ctx.arc(Rr, Y(histA[lastIdx]), 3.8, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = cha; ctx.beginPath(); ctx.arc(Rr, Y(histB[lastIdx]), 3.8, 0, 2 * Math.PI); ctx.fill();

    // Clean two-row header: title on row 1, legend neatly on row 2 (zero overlap!)
    ctx.fillStyle = muted; ctx.font = FONT_UI_B; ctx.textAlign = 'left';
    ctx.fillText('Unit state x₁(t): base vs. perturbed twin', L, 14);
    ctx.font = FONT_SM;
    ctx.fillStyle = ord; ctx.fillText('━━ base x(t)', L, 30);
    ctx.fillStyle = cha; ctx.fillText('╌╌ perturbed x(t) + Δx(t)', L + 92, 30);
  }
  function updateUI(){
    gout.textContent = g.toFixed(2);
    const lead = g * maxRe;
    presets.forEach(b => b.classList.toggle('is-active', Math.abs(parseFloat(b.dataset.heroG) - g) < 0.04));
    if (lead < 0.995){
      const tau = 1 / (1 - lead);
      if (statusPill){ statusPill.className = 'status-pill is-stable'; statusPill.textContent = `Stable · max Re = ${lead.toFixed(2)}`; }
      readout.innerHTML = `<span class="state-ordered">Stable.</span> Connections are weak enough that activity fades back to rest (decay timescale ≈ ${tau < 90 ? tau.toFixed(1) : Math.round(tau)}τ).`;
    } else if (lead < 1.12){
      if (statusPill){ statusPill.className = 'status-pill is-marginal'; statusPill.textContent = `Near edge · max Re = ${lead.toFixed(2)}`; }
      readout.innerHTML = `<span class="state-marginal">At the threshold.</span> The leading eigenvalue just crossed the boundary (<i class="m">g<sub>c</sub></i> ≈ ${gCrit.toFixed(2)}), so fluctuations linger slowly.`;
    } else {
      const cnt = EIG_160.filter(e => g * e[0] > 1).length;
      if (statusPill){ statusPill.className = 'status-pill is-chaotic'; statusPill.textContent = `Chaotic · ${cnt} modes > 1`; }
      readout.innerHTML = `<span class="state-chaotic">Chaotic.</span> ${cnt} modes have crossed the stability line: a tiny nudge (red dashed line) peels away from the blue trajectory. Click <b>Perturb again</b> to watch them split.`;
    }
  }
  function settleStatic(){ kickAll(); for (let k = 0; k < WINDOW; k++) advance(); drawTrace(); }
  slider.addEventListener('input', () => {
    g = parseFloat(slider.value); updateUI(); drawSpec();
    if (reduce) settleStatic();
  });
  slider.addEventListener('change', () => { if (!reduce) perturbOnly(); });
  presets.forEach(btn => btn.addEventListener('click', () => {
    g = parseFloat(btn.dataset.heroG); slider.value = g;
    updateUI(); drawSpec();
    if (reduce) settleStatic(); else {
      kickAll();
      // Pre-roll so the divergence is immediately clear when clicking Chaotic
      if (g > 1.5) for (let k = 0; k < 140; k++) advance();
      drawTrace();
    }
  }));
  const perturbBtn = $('hero-perturb');
  if (perturbBtn) perturbBtn.addEventListener('click', () => {
    if (reduce) settleStatic(); else {
      let nrm = 0; for (let i = 0; i < N; i++) nrm += x[i] * x[i];
      if (nrm < 0.08) kickAll(); else perturbOnly();
    }
  });
  loop($('hero-edge'), () => {
    const m = advance();
    if (m < 0.02){ if (++quietFor > 75) kickAll(); } else quietFor = 0;
    drawTrace();
  });
  kickAll();
  updateUI();
  if (reduce) settleStatic();
  else for (let k = 0; k < 165; k++) advance(); // Start right as the twin visibly peels apart!
  drawSpec(); drawTrace();
  onRedraw(() => { drawSpec(); drawTrace(); });
})();

// ======================================================================
// B. RESEARCH CONCEPT 1 (#div-demo): Sensitive Dependence & Butterfly Effect
//    N=100 random RNN, RK4 integration (dt=0.05). Twin trajectories separated
//    by ||Δx_0|| = 1e-3 on the attractor; interactive rotatable 3D projection
//    with long persistent trails + live semilog ||Δx(t)|| separation curve.
// ======================================================================
(function divergenceDemo(){
  const phaseC = $('div-phase'), logC = $('div-log'); if (!phaseC || !logC) return;
  const slider = $('div-g'), gout = $('div-gout'), readout = $('div-readout'), statusPill = $('div-status');
  const mSep = $('div-m-sep'), mAmp = $('div-m-amp'), mTime = $('div-m-time'), mRate = $('div-m-rate');
  const playB = $('div-play'), resetB = $('div-reset');
  const presets = Array.from(document.querySelectorAll('[data-div-g]'));

  const N = 100, DT = 0.05, EPS0 = 1e-3, T_MAX = 65, STEPS_PER_FRAME = 3, MAX_TRAIL = 1100;
  const rng = mulberry32(4242);
  const W = new Float64Array(N * N);
  const scW = 1 / Math.sqrt(N);
  for (let i = 0; i < N * N; i++) W[i] = gauss(rng) * scW;

  // Three orthonormal projection vectors (u1, u2, u3) for true 3D state-space projection
  const U = [new Float64Array(N), new Float64Array(N), new Float64Array(N)];
  for (let m = 0; m < 3; m++){
    for (let i = 0; i < N; i++) U[m][i] = gauss(rng);
    for (let p = 0; p < m; p++){
      let dot = 0; for (let i = 0; i < N; i++) dot += U[m][i] * U[p][i];
      for (let i = 0; i < N; i++) U[m][i] -= dot * U[p][i];
    }
    let nrm = 0; for (let i = 0; i < N; i++) nrm += U[m][i] * U[m][i];
    nrm = Math.sqrt(nrm);
    for (let i = 0; i < N; i++) U[m][i] /= nrm;
  }

  const xA = new Float64Array(N), xB = new Float64Array(N);
  const k1 = new Float64Array(N), k2 = new Float64Array(N), k3 = new Float64Array(N), k4 = new Float64Array(N), tmp = new Float64Array(N);
  let g = parseFloat(slider.value), t = 0, paused = false, pertSeed = 7;
  let trailA = [], trailB = [], logHist = [], slopeEst = null;
  // Interactive 3D camera angles
  let yaw = 0.65, pitch = 0.38, dragging = false, lastDragX = 0, lastDragY = 0, smoothBound = 3.5;

  phaseC.style.cursor = 'grab';
  phaseC.addEventListener('pointerdown', e => {
    dragging = true; lastDragX = e.clientX; lastDragY = e.clientY;
    phaseC.style.cursor = 'grabbing'; phaseC.setPointerCapture(e.pointerId);
  });
  phaseC.addEventListener('pointermove', e => {
    if (!dragging) return;
    yaw += (e.clientX - lastDragX) * 0.008;
    pitch = Math.max(-1.15, Math.min(1.15, pitch + (e.clientY - lastDragY) * 0.008));
    lastDragX = e.clientX; lastDragY = e.clientY;
    drawPhase();
  });
  const endDrag = () => { dragging = false; phaseC.style.cursor = 'grab'; };
  phaseC.addEventListener('pointerup', endDrag);
  phaseC.addEventListener('pointercancel', endDrag);

  function rhs(state, out){
    for (let i = 0; i < N; i++) tmp[i] = Math.tanh(state[i]);
    for (let i = 0; i < N; i++){
      let s = 0; const o = i * N;
      for (let j = 0; j < N; j++) s += W[o + j] * tmp[j];
      out[i] = -state[i] + g * s;
    }
  }
  function rk4(state){
    rhs(state, k1);
    for (let i = 0; i < N; i++) k4[i] = state[i] + 0.5 * DT * k1[i];
    rhs(k4, k2);
    for (let i = 0; i < N; i++) k4[i] = state[i] + 0.5 * DT * k2[i];
    rhs(k4, k3);
    for (let i = 0; i < N; i++) tmp[i] = state[i] + DT * k3[i];
    rhs(tmp, k4);
    for (let i = 0; i < N; i++) state[i] += (DT / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
  }
  function proj3(state){
    let p0 = 0, p1 = 0, p2 = 0;
    for (let i = 0; i < N; i++){ const v = state[i]; p0 += v * U[0][i]; p1 += v * U[1][i]; p2 += v * U[2][i]; }
    return [p0, p1, p2];
  }
  function dist(){
    let s = 0; for (let i = 0; i < N; i++){ const d = xA[i] - xB[i]; s += d * d; }
    return Math.sqrt(s);
  }
  function reset(){
    const pr = mulberry32(101 + pertSeed * 17);
    for (let i = 0; i < N; i++) xA[i] = 1.3 * gauss(pr);
    const warm = g > 1.05 ? 200 : 8;
    for (let k = 0; k < warm; k++) rk4(xA);
    let dn = 0;
    for (let i = 0; i < N; i++){ k1[i] = gauss(pr); dn += k1[i] * k1[i]; }
    const f = EPS0 / Math.sqrt(dn);
    for (let i = 0; i < N; i++) xB[i] = xA[i] + k1[i] * f;
    t = 0; trailA = [proj3(xA)]; trailB = [proj3(xB)];
    logHist = [[0, Math.log10(EPS0)]]; slopeEst = null;
  }
  function advance(){
    if (t >= T_MAX){ pertSeed++; reset(); return; }
    rk4(xA); rk4(xB); t += DT;
    trailA.push(proj3(xA)); trailB.push(proj3(xB));
    if (trailA.length > MAX_TRAIL){ trailA.shift(); trailB.shift(); }
    const d = Math.max(1e-12, dist());
    const lg = Math.log10(d);
    logHist.push([t, lg]);
    if (t > 4 && logHist.length > 30){
      const pts = logHist.filter(p => p[0] >= 2.0 && p[1] > -8.5 && p[1] < 0.1);
      if (pts.length > 20){
        let mx = 0, my = 0;
        for (const p of pts){ mx += p[0]; my += p[1]; }
        mx /= pts.length; my /= pts.length;
        let num = 0, den = 0;
        for (const p of pts){ const dx = p[0] - mx; num += dx * (p[1] - my); den += dx * dx; }
        if (den > 1e-6) slopeEst = (num / den) * Math.LN10;
      }
    }
  }
  function drawPhase(){
    const [ctx, w, h] = fit(phaseC);
    const muted = css('--muted'), rule = css('--rule'), ord = css('--ordered'), cha = css('--chaotic'), ink = css('--ink');
    ctx.clearRect(0, 0, w, h);

    let bound = 1.1;
    for (const p of trailA) bound = Math.max(bound, Math.abs(p[0]), Math.abs(p[1]), Math.abs(p[2]));
    for (const p of trailB) bound = Math.max(bound, Math.abs(p[0]), Math.abs(p[1]), Math.abs(p[2]));
    smoothBound += (bound * 1.15 - smoothBound) * 0.1;
    const B = Math.max(1.1, smoothBound);

    const cyA = Math.cos(yaw), syA = Math.sin(yaw);
    const cpA = Math.cos(pitch), spA = Math.sin(pitch);
    const topPad = 42, botPad = 14;
    const cx = w / 2, cy = topPad + (h - topPad - botPad) / 2;
    const sc = Math.min(w * 0.44, (h - topPad - botPad) * 0.48);

    const to2D = (x, y, z) => {
      const nx = x / B, ny = y / B, nz = z / B;
      const rx = nx * cyA - nz * syA;
      const rz1 = nx * syA + nz * cyA;
      const ry = ny * cpA - rz1 * spA;
      const rz = ny * spA + rz1 * cpA;
      const persp = 3.4 / (3.4 - rz * 0.65);
      return [cx + rx * sc * persp, cy - ry * sc * persp, rz];
    };

    // Subtle 3D bounding cube wireframe + floor grid
    const corners = [[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1],[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]].map(c => to2D(c[0]*B, c[1]*B, c[2]*B));
    const edges = [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]];
    ctx.strokeStyle = withAlpha(rule, 0.85); ctx.lineWidth = 1;
    for (const [i, j] of edges){
      ctx.beginPath(); ctx.moveTo(corners[i][0], corners[i][1]); ctx.lineTo(corners[j][0], corners[j][1]); ctx.stroke();
    }
    // 3D origin axes
    const orig = to2D(0, 0, 0);
    for (const [ax, ay, az, lbl] of [[B,0,0,'u₁'], [0,B,0,'u₂'], [0,0,B,'u₃']]){
      const tip = to2D(ax, ay, az);
      ctx.strokeStyle = withAlpha(muted, 0.35); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(orig[0], orig[1]); ctx.lineTo(tip[0], tip[1]); ctx.stroke();
      ctx.fillStyle = withAlpha(muted, 0.75); ctx.font = FONT_SM;
      ctx.fillText(lbl, tip[0] + 3, tip[1] + 3);
    }

    // Subtle floor shadow projections (y = -B) to anchor 3D depth
    const n = trailA.length;
    if (n > 1){
      ctx.lineWidth = 1; ctx.strokeStyle = withAlpha(ord, 0.1); ctx.beginPath();
      for (let i = 0; i < n; i += 2){
        const p = to2D(trailA[i][0], -B, trailA[i][2]);
        i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]);
      }
      ctx.stroke();
      ctx.strokeStyle = withAlpha(cha, 0.1); ctx.beginPath();
      for (let i = 0; i < n; i += 2){
        const p = to2D(trailB[i][0], -B, trailB[i][2]);
        i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]);
      }
      ctx.stroke();
    }

    // Persistent 3D ribbons (long tail: high minimum opacity 0.40 -> 1.0, modulated by depth)
    const pA = trailA.map(p => to2D(p[0], p[1], p[2]));
    const pB = trailB.map(p => to2D(p[0], p[1], p[2]));
    ctx.lineCap = 'round';
    const CHUNK = 14;
    for (let i = 1; i < n; i += CHUNK){
      const end = Math.min(n - 1, i + CHUNK);
      const age = end / n; // 0..1
      const zA = pA[end][2], zB = pB[end][2];
      const depthA = 0.72 + 0.28 * Math.max(-1, Math.min(1, zA));
      const depthB = 0.72 + 0.28 * Math.max(-1, Math.min(1, zB));

      ctx.strokeStyle = withAlpha(ord, Math.min(1, (0.40 + 0.60 * age) * depthA));
      ctx.lineWidth = 1.45 + 0.9 * age;
      ctx.beginPath();
      ctx.moveTo(pA[i - 1][0], pA[i - 1][1]);
      for (let k = i; k <= end; k++) ctx.lineTo(pA[k][0], pA[k][1]);
      ctx.stroke();

      ctx.strokeStyle = withAlpha(cha, Math.min(1, (0.40 + 0.60 * age) * depthB));
      ctx.lineWidth = 1.45 + 0.9 * age;
      ctx.beginPath();
      ctx.moveTo(pB[i - 1][0], pB[i - 1][1]);
      for (let k = i; k <= end; k++) ctx.lineTo(pB[k][0], pB[k][1]);
      ctx.stroke();
    }

    // Chord connecting current A and B
    const a = pA[n - 1], b = pB[n - 1];
    ctx.setLineDash([4, 3]); ctx.strokeStyle = withAlpha(ink, 0.55); ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.setLineDash([]);

    // Current leading beads
    ctx.fillStyle = withAlpha(ord, 0.24); ctx.beginPath(); ctx.arc(a[0], a[1], 8.5, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = ord; ctx.beginPath(); ctx.arc(a[0], a[1], 4.5, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = withAlpha(cha, 0.24); ctx.beginPath(); ctx.arc(b[0], b[1], 8.5, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = cha; ctx.beginPath(); ctx.arc(b[0], b[1], 4.5, 0, 2 * Math.PI); ctx.fill();

    // Two-row non-overlapping header + drag hint
    ctx.fillStyle = muted; ctx.font = FONT_UI_B; ctx.textAlign = 'left';
    ctx.fillText('State-space trajectories (3D projection)', 8, 14);
    ctx.font = FONT_SM;
    ctx.fillStyle = ord; ctx.fillText('● base x(t)', 8, 30);
    ctx.fillStyle = cha; ctx.fillText('● perturbed x(t) + Δx(t)', 88, 30);
    ctx.fillStyle = withAlpha(muted, 0.75); ctx.textAlign = 'right';
    ctx.fillText('Drag to rotate', w - 8, h - 6);
    ctx.textAlign = 'left';
  }
  function drawLog(){
    const [ctx, w, h] = fit(logC);
    const muted = css('--muted'), rule = css('--rule'), ord = css('--ordered'), cha = css('--chaotic');
    ctx.clearRect(0, 0, w, h);
    const L = 44, Rr = w - 14, top = 36, bot = h - 28;
    const YMIN = -7, YMAX = 2;
    const X = tv => L + (Rr - L) * (tv / T_MAX);
    const Y = lv => top + (YMAX - Math.max(YMIN, Math.min(YMAX, lv))) / (YMAX - YMIN) * (bot - top);

    ctx.strokeStyle = withAlpha(rule, 0.8); ctx.lineWidth = 1;
    ctx.fillStyle = muted; ctx.font = FONT_SM; ctx.textAlign = 'right';
    for (const v of [2, 0, -2, -3, -5, -7]){
      ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(Rr, Y(v)); ctx.stroke();
      const sup = { '2': '²', '0': '⁰', '-2': '⁻²', '-3': '⁻³', '-5': '⁻⁵', '-7': '⁻⁷' }[String(v)];
      ctx.fillText(`10${sup}`, L - 6, Y(v) + 4);
    }
    ctx.textAlign = 'left';

    // Initial separation reference line
    ctx.setLineDash([4, 4]); ctx.strokeStyle = withAlpha(muted, 0.6);
    ctx.beginPath(); ctx.moveTo(L, Y(-3)); ctx.lineTo(Rr, Y(-3)); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = muted; ctx.fillText('initial Δx₀ = 10⁻³', L + 6, Y(-3) - 5);

    if (logHist.length > 1){
      const cur = logHist[logHist.length - 1][1];
      const col = cur > -2.85 ? cha : ord;
      ctx.fillStyle = withAlpha(col, 0.13);
      ctx.beginPath();
      ctx.moveTo(X(logHist[0][0]), Y(-3));
      for (const p of logHist) ctx.lineTo(X(p[0]), Y(p[1]));
      ctx.lineTo(X(logHist[logHist.length - 1][0]), Y(-3));
      ctx.closePath(); ctx.fill();

      ctx.strokeStyle = col; ctx.lineWidth = 2.2; ctx.lineJoin = 'round';
      ctx.beginPath();
      logHist.forEach((p, i) => i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])));
      ctx.stroke();

      const last = logHist[logHist.length - 1];
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(last[0]), Y(last[1]), 4.2, 0, 2 * Math.PI); ctx.fill();
    }

    ctx.fillStyle = muted; ctx.font = FONT_UI_B;
    ctx.fillText('Euclidean separation ‖Δx(t)‖ (log scale)', L, 14);
    ctx.font = FONT_SM; ctx.fillText('0', L, h - 8);
    ctx.textAlign = 'right'; ctx.fillText(`time (${T_MAX}τ)`, Rr, h - 8);
    ctx.textAlign = 'left';
  }
  function updateTelemetry(){
    gout.textContent = g.toFixed(1);
    presets.forEach(b => b.classList.toggle('is-active', Math.abs(parseFloat(b.dataset.divG) - g) < 0.05));
    const d = dist();
    const sepStr = d < 0.001 ? d.toExponential(1) : d.toFixed(3);
    const factor = d / EPS0;
    const ampStr = factor >= 100 ? `${Math.round(factor).toLocaleString()}×` : (factor >= 1 ? `${factor.toFixed(1)}×` : `${factor.toFixed(3)}×`);
    if (mSep) mSep.textContent = sepStr;
    if (mAmp) mAmp.textContent = ampStr;
    if (mTime) mTime.textContent = `${t.toFixed(1)} τ`;
    if (mRate) mRate.textContent = slopeEst !== null ? fmtMinus(`${slopeEst >= 0 ? '+' : ''}${slopeEst.toFixed(2)} / τ`) : 'measuring…';
    if (g < 1.0){
      if (statusPill){ statusPill.className = 'status-pill is-stable'; statusPill.textContent = 'Stable · perturbations vanish'; }
      readout.innerHTML = `<span class="state-ordered">Stable:</span> both trajectories collapse together (current distance ${sepStr}).`;
    } else {
      if (statusPill){ statusPill.className = 'status-pill is-chaotic'; statusPill.textContent = 'Chaotic · exponential divergence'; }
      readout.innerHTML = `<span class="state-chaotic">Chaotic:</span> distance has grown to ${sepStr} (${ampStr} the initial nudge). The straight climb on the log plot is the largest Lyapunov exponent λ<sub>1</sub>.`;
    }
  }
  slider.addEventListener('input', () => { g = parseFloat(slider.value); gout.textContent = g.toFixed(1); });
  slider.addEventListener('change', () => { reset(); if (reduce){ for (let k = 0; k < 600; k++) advance(); } updateTelemetry(); drawPhase(); drawLog(); });
  presets.forEach(b => b.addEventListener('click', () => {
    g = parseFloat(b.dataset.divG); slider.value = g;
    reset();
    if (reduce){ for (let k = 0; k < 600; k++) advance(); }
    else if (g > 1.5){ for (let k = 0; k < 220; k++) advance(); }
    updateTelemetry(); drawPhase(); drawLog();
  }));
  resetB.addEventListener('click', () => {
    pertSeed++; reset();
    if (reduce){ for (let k = 0; k < 600; k++) advance(); }
    updateTelemetry(); drawPhase(); drawLog();
  });
  playB.addEventListener('click', () => {
    paused = !paused;
    playB.textContent = paused ? 'Play' : 'Pause';
  });
  let fCount = 0;
  loop($('div-demo'), () => {
    if (!paused){
      for (let k = 0; k < STEPS_PER_FRAME; k++) advance();
      if (!dragging) yaw += 0.0035;
      if (++fCount % 2 === 0) updateTelemetry();
      drawPhase(); drawLog();
    }
  });
  reset();
  if (reduce){ for (let k = 0; k < 600; k++) advance(); }
  else { for (let k = 0; k < 320; k++) advance(); } // Pre-roll so the 3D ribbons are visibly splitting on load!
  updateTelemetry(); drawPhase(); drawLog();
  onRedraw(() => { drawPhase(); drawLog(); });
})();

// ======================================================================
// C. RESEARCH CONCEPT 2 (#arch-demo): Three Network Architectures
//    Smoothly morphs the N=160 eigenvalue spectrum between:
//      - Random: circular disk of W (EIG_160)
//      - Dynamically Critical (DC): rightmost ~30% complex-conjugate pairs
//        (purely real eigenvalues untouched) shifted horizontally to Re = 0.99,
//        keeping exact imaginary parts (Section 2.1.2 of manuscript)
//      - Activity-dependent leak (ADL): mean-shifted connectivity (mu/N) 11^T + gW,
//        illustrating bulk disk + global inhibitory outlier at Re ~ mu
// ======================================================================
(function archDemo(){
  const eigC = $('arch-eig'), histC = $('arch-hist'); if (!eigC || !histC) return;
  const tabs = Array.from(document.querySelectorAll('[data-arch]'));
  const cards = Array.from(document.querySelectorAll('[data-arch-card]'));
  const statusPill = $('arch-status'), readout = $('arch-readout');

  // 1. Random = EIG_160
  const ptsRand = EIG_160.map(([re, im]) => [re, im]);

  // 2. Dynamically critical (exact Section 2.1.2 rule):
  //    Select complex-conjugate pairs (Im != 0) with largest Re comprising ~30% (48 of 160);
  //    purely real eigenvalues are not selected; shift selected pairs to Re = 0.99 (eps = 0.01).
  const complexIdx = [];
  EIG_160.forEach(([re, im], i) => { if (Math.abs(im) > 1e-6) complexIdx.push([re, i]); });
  complexIdx.sort((a, b) => b[0] - a[0]);
  const selected = new Set(complexIdx.slice(0, 48).map(p => p[1]));
  const ptsDC = EIG_160.map(([re, im], i) => selected.has(i) ? [0.99, im] : [re >= 1 ? 0.9 : re, im]);
  const dcCount = selected.size;

  // 3. Activity-dependent leak (ADL): bulk circular disk + 1 negative global-inhibition outlier (mu = -40, off-axis)
  let outIdx = 0, minRe = Infinity;
  EIG_160.forEach(([re, im], i) => { if (Math.abs(im) < 1e-6 && re < minRe){ minRe = re; outIdx = i; } });
  const ptsADL = EIG_160.map(([re, im], i) => i === outIdx ? [-2.15, 0] : [re, im]);

  const MODELS = {
    random: {
      pts: ptsRand, color: () => css('--ordered'), pill: 'is-stable',
      pillText: 'Random · Circular law',
      desc: '<b>Random baseline:</b> Unstructured Gaussian weights <i class="m">W<sub>ij</sub></i> ~ 𝒩(0, 1/<i class="m">N</i>) (<i class="m">W<sub>ii</sub></i> = 0) fill the unit disk. As gain increases, chaos emerges smoothly past <i class="m">g<sub>c</sub></i> = 1.'
    },
    dc: {
      pts: ptsDC, color: () => css('--chaotic'), pill: 'is-chaotic',
      pillText: `Dynamically critical · ${dcCount}/160 complex modes at Re = 0.99`,
      desc: `<b>Dynamically critical (DC):</b> Complex-conjugate pairs comprising ~30% of the spectrum (${dcCount} of 160; purely real eigenvalues untouched) are shifted to Re = 1 − ε = 0.99, keeping imaginary parts and eigenvectors—producing an abrupt jump in dimension at onset.`
    },
    adl: {
      pts: ptsADL, color: () => css('--adl'), pill: 'is-adl',
      pillText: 'Activity-dependent leak · Global inhibition + dynamic leak',
      desc: '<b>Activity-dependent leak (ADL):</b> Replaces tanh saturation and a fixed leak with ReLU units, fixed global inhibition (μ = −40, creating an off-axis inhibitory outlier), and a multiplicative leak <i class="m">l</i>(<b>x</b>) proportional to total positive activity (α = 20).'
    }
  };

  let active = 'dc';
  let cur = ptsRand.map(p => [...p]);
  let from = ptsRand.map(p => [...p]);
  let target = ptsDC.map(p => [...p]);
  let prog = 0, lastTs = 0;

  function select(key, instant){
    active = key;
    from = cur.map(p => [...p]);
    target = MODELS[key].pts;
    prog = instant || reduce ? 1 : 0;
    if (prog === 1) cur = target.map(p => [...p]);
    tabs.forEach(t => {
      const on = t.dataset.arch === key;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-pressed', String(on));
    });
    cards.forEach(c => c.classList.toggle('is-selected', c.dataset.archCard === key));
    if (statusPill){ statusPill.className = `status-pill ${MODELS[key].pill}`; statusPill.textContent = MODELS[key].pillText; }
    readout.innerHTML = MODELS[key].desc;
    draw();
  }

  function drawEig(){
    const [ctx, w, h] = fit(eigC);
    const muted = css('--muted'), rule = css('--rule'), col = MODELS[active].color();
    ctx.clearRect(0, 0, w, h);
    const xmin = -2.45, xmax = 1.38, yspan = 1.35;
    const L = 18, Rr = w - 16, top = 30, bot = h - 24;
    const sc = Math.min((Rr - L) / (xmax - xmin), (bot - top) / (2 * yspan));
    const cx = L + (-xmin) * sc + ((Rr - L) - (xmax - xmin) * sc) / 2;
    const cy = (top + bot) / 2;
    const X = v => cx + v * sc, Y = v => cy - v * sc;

    // Axes
    ctx.strokeStyle = rule; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(L, cy); ctx.lineTo(Rr, cy);
    ctx.moveTo(cx, top); ctx.lineTo(cx, bot);
    ctx.stroke();

    // Unit circle
    ctx.setLineDash([3, 4]); ctx.strokeStyle = withAlpha(muted, 0.5);
    ctx.beginPath(); ctx.arc(cx, cy, sc, 0, 2 * Math.PI); ctx.stroke();
    ctx.setLineDash([]);

    // Critical line Re = g
    ctx.strokeStyle = withAlpha(css('--chaotic'), 0.65); ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(X(1), top); ctx.lineTo(X(1), bot); ctx.stroke();
    ctx.fillStyle = css('--chaotic'); ctx.font = FONT_SM;
    ctx.fillText('Re = g', X(1) + 4, top + 12);

    // Draw eigenvalues
    for (let i = 0; i < cur.length; i++){
      const [re, im] = cur[i];
      const px = X(re), py = Y(im);
      const isSpecial = (active === 'dc' && selected.has(i)) || (active === 'adl' && re < -1.3);
      if (isSpecial){
        ctx.fillStyle = withAlpha(col, 0.24);
        ctx.beginPath(); ctx.arc(px, py, 5.2, 0, 2 * Math.PI); ctx.fill();
      }
      ctx.fillStyle = isSpecial ? col : withAlpha(col, 0.78);
      ctx.beginPath(); ctx.arc(px, py, isSpecial ? 2.6 : 2.2, 0, 2 * Math.PI); ctx.fill();
    }

    // ADL outlier callout
    if (active === 'adl' && prog > 0.5){
      const [ore, oim] = cur[outIdx];
      const ox = X(ore), oy = Y(oim);
      ctx.fillStyle = col; ctx.font = FONT_SM;
      ctx.textAlign = 'center';
      ctx.fillText('outlier ≈ μ', ox, oy - 14);
      ctx.textAlign = 'left';
    }

    // Axis ticks & header
    ctx.fillStyle = muted; ctx.font = FONT_UI_B;
    ctx.fillText('Connectivity eigenvalues (units of g)', L, 16);
    ctx.font = FONT_SM; ctx.textAlign = 'center';
    ctx.fillText('−g', X(-1), bot + 14);
    ctx.fillText('0', X(0), bot + 14);
    ctx.fillText('+g', X(1), bot + 14);
    ctx.textAlign = 'left';
  }

  function drawHist(){
    const [ctx, w, h] = fit(histC);
    const muted = css('--muted'), rule = css('--rule'), col = MODELS[active].color();
    ctx.clearRect(0, 0, w, h);
    const L = 34, Rr = w - 16, top = 32, bot = h - 28;
    const BINS = 24, LO = -1.15, HI = 1.15;
    const counts = new Int32Array(BINS);
    let leftOutlier = 0;
    for (const [re] of cur){
      if (re < LO){ leftOutlier++; continue; }
      const bi = Math.max(0, Math.min(BINS - 1, Math.floor((re - LO) / (HI - LO) * BINS)));
      counts[bi]++;
    }
    const maxC = Math.max(24, ...counts);
    const X = v => L + (Rr - L) * (v - LO) / (HI - LO);
    const bw = (Rr - L) / BINS;

    // Baseline
    ctx.strokeStyle = rule; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(L, bot); ctx.lineTo(Rr, bot); ctx.stroke();

    // Critical line Re = g
    ctx.setLineDash([3, 3]); ctx.strokeStyle = withAlpha(css('--chaotic'), 0.65);
    ctx.beginPath(); ctx.moveTo(X(1), top); ctx.lineTo(X(1), bot); ctx.stroke();
    ctx.setLineDash([]);

    // Bars
    for (let i = 0; i < BINS; i++){
      const bh = (counts[i] / maxC) * (bot - top - 6);
      const x0 = L + i * bw + 1.5, y0 = bot - bh;
      const isCritBin = i >= BINS - 3 && active === 'dc';
      ctx.fillStyle = isCritBin ? col : withAlpha(col, 0.38);
      ctx.fillRect(x0, y0, Math.max(2, bw - 3), bh);
      if (counts[i] > 0){
        ctx.strokeStyle = col; ctx.lineWidth = 1;
        ctx.strokeRect(x0, y0, Math.max(2, bw - 3), bh);
      }
    }

    // Labels
    ctx.fillStyle = muted; ctx.font = FONT_UI_B;
    ctx.fillText('Distribution of Re(λ)', L, 16);
    ctx.font = FONT_SM; ctx.textAlign = 'center';
    ctx.fillText('−g', X(-1), bot + 15);
    ctx.fillText('0', X(0), bot + 15);
    ctx.fillText('+g', X(1), bot + 15);
    if (active === 'dc'){
      ctx.fillStyle = col; ctx.textAlign = 'right';
      ctx.fillText('30% piled at edge →', X(0.95), top + 14);
    } else if (leftOutlier > 0){
      ctx.fillStyle = col; ctx.textAlign = 'left';
      ctx.fillText(`← ${leftOutlier} inhibitory outlier off-scale`, L + 4, top + 14);
    }
    ctx.textAlign = 'left';
  }

  function draw(){ drawEig(); drawHist(); }
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  loop($('arch-demo'), ts => {
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (prog < 1){
      prog = Math.min(1, prog + dt / 0.72);
      const e = ease(prog);
      for (let i = 0; i < cur.length; i++){
        cur[i][0] = from[i][0] + (target[i][0] - from[i][0]) * e;
        cur[i][1] = from[i][1] + (target[i][1] - from[i][1]) * e;
      }
      draw();
    }
  });

  tabs.forEach(t => t.addEventListener('click', () => select(t.dataset.arch, false)));
  cards.forEach(c => c.addEventListener('click', () => select(c.dataset.archCard, false)));
  select('random', true);
  // Gently morph into Dynamically Critical after a moment when visible, or stay interactive
  let autoDone = false;
  if (!reduce){
    new IntersectionObserver(es => {
      if (es[0].isIntersecting && !autoDone){
        autoDone = true;
        setTimeout(() => { if (active === 'random') select('dc', false); }, 1100);
      }
    }, { threshold: 0.35 }).observe($('arch-demo'));
  }
  onRedraw(draw);
})();

// ======================================================================
// D. RESEARCH CONCEPT 3 (#spec-explorer): Real-Data Lyapunov Spectrum Explorer
//    Powered by Valerie's actual production dataset: Random, N=1000, g=5, seed 0
//    (window.SPECTRUM_DATA from assets/js/spectrum-data.js)
// ======================================================================
(function spectrumExplorer(){
  const fullC = $('exp-full'), zoomC = $('exp-zoom');
  if (!fullC || !zoomC || !window.SPECTRUM_DATA) return;
  const data = window.SPECTRUM_DATA;
  const lam = data.lambda, N = data.N, nPos = data.nPos, H_TRUE = data.H, D_TRUE = data.D;
  const cum = new Float64Array(N);
  let s = 0; for (let i = 0; i < N; i++){ s += lam[i]; cum[i] = s; }

  const modeBtns = Array.from(document.querySelectorAll('[data-exp-mode]'));
  const scrub = $('exp-i'), scrubOut = $('exp-iout');
  const mLam = $('exp-m-lam'), mCum = $('exp-m-cum'), mState = $('exp-m-state'), readout = $('exp-readout');

  const M = 120;
  let mode = 'all'; // 'all' | 'npos' | 'entropy' | 'dim'
  let animP = 1, lastTs = 0, focusIdx = 37; // 1-indexed

  function setMode(m){
    mode = m;
    animP = reduce ? 1 : 0;
    modeBtns.forEach(b => {
      const on = b.dataset.expMode === m;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    if (m === 'npos') focusIdx = nPos;
    else if (m === 'entropy') focusIdx = 18;
    else if (m === 'dim') focusIdx = Math.round(D_TRUE);
    scrub.value = focusIdx;
    updateReadout();
    draw();
  }

  function updateReadout(){
    const idx = Math.max(1, Math.min(N, focusIdx));
    if (scrubOut) scrubOut.textContent = idx;
    const lv = lam[idx - 1], cv = cum[idx - 1];
    if (mLam) mLam.textContent = fmtMinus(lv.toFixed(3)) + ' / τ';
    if (mCum) mCum.textContent = fmtMinus(cv.toFixed(2));
    if (mState) mState.innerHTML = lv > 0 ? '<span class="state-chaotic">Expanding</span>' : '<span class="state-ordered">Contracting</span>';
    if (mode === 'npos'){
      readout.innerHTML = `<b>37 expanding directions:</b> Only the first 37 of 1,000 directions have λ<sub><i class="m">i</i></sub> &gt; 0 and stretch small nudges; the other 963 shrink them.`;
    } else if (mode === 'entropy'){
      readout.innerHTML = `<b>Entropy rate <i class="m">H</i> = ${H_TRUE.toFixed(2)} nats/τ:</b> The shaded red area above zero—adding up every expanding direction measures how fast the network generates uncertainty.`;
    } else if (mode === 'dim'){
      readout.innerHTML = `<b>Attractor dimension <i class="m">D</i> = ${D_TRUE.toFixed(1)}:</b> The dashed running sum rises over positive modes and returns to zero at ${D_TRUE.toFixed(1)}—meaning the activity lives in ~79 of 1,000 available dimensions.`;
    } else {
      readout.innerHTML = `<b>Direction ${idx} of 1,000:</b> rate λ<sub>${idx}</sub> = ${fmtMinus(lv.toFixed(3))} (${lv > 0 ? 'expanding' : 'contracting'}), running sum = ${fmtMinus(cv.toFixed(2))}. Hover or scrub either plot to inspect any mode.`;
    }
  }

  function drawFull(){
    const [ctx, w, h] = fit(fullC);
    const muted = css('--muted'), rule = css('--rule'), ord = css('--ordered'), cha = css('--chaotic'), ink = css('--ink');
    ctx.clearRect(0, 0, w, h);
    const L = 42, Rr = w - 14, top = 30, bot = h - 30;
    const YMAX = 0.55, YMIN = -2.55;
    const X = i => L + (Rr - L) * ((i - 1) / (N - 1));
    const Y = v => top + (YMAX - Math.max(YMIN, Math.min(YMAX, v))) / (YMAX - YMIN) * (bot - top);

    // Zoom window highlight [1..120]
    ctx.fillStyle = withAlpha(ord, 0.055);
    ctx.fillRect(X(1), top, X(M) - X(1), bot - top);
    ctx.strokeStyle = withAlpha(ord, 0.25); ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(X(M), top); ctx.lineTo(X(M), bot); ctx.stroke();
    ctx.setLineDash([]);

    // Grid
    ctx.strokeStyle = withAlpha(rule, 0.8); ctx.lineWidth = 1;
    ctx.fillStyle = muted; ctx.font = FONT_SM; ctx.textAlign = 'right';
    for (const v of [0.5, 0, -1, -2]){
      ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(Rr, Y(v)); ctx.stroke();
      ctx.fillText(fmtMinus(v), L - 6, Y(v) + 4);
    }
    ctx.strokeStyle = withAlpha(muted, 0.7); ctx.beginPath(); ctx.moveTo(L, Y(0)); ctx.lineTo(Rr, Y(0)); ctx.stroke();

    // Shaded positive area
    const posEnd = mode === 'npos' || mode === 'entropy' ? Math.max(1, Math.round(nPos * animP)) : nPos;
    ctx.fillStyle = withAlpha(cha, mode === 'entropy' ? 0.34 : 0.22);
    ctx.beginPath();
    ctx.moveTo(X(1), Y(0));
    for (let i = 1; i <= posEnd; i++) ctx.lineTo(X(i), Y(lam[i - 1]));
    ctx.lineTo(X(posEnd), Y(0));
    ctx.closePath(); ctx.fill();

    // Spectrum curve
    ctx.strokeStyle = ord; ctx.lineWidth = 2.1; ctx.beginPath();
    for (let i = 1; i <= N; i++){
      const px = X(i), py = Y(lam[i - 1]);
      i === 1 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Positive segment highlight
    ctx.strokeStyle = cha; ctx.lineWidth = 2.6; ctx.beginPath();
    for (let i = 1; i <= posEnd; i++){
      const px = X(i), py = Y(lam[i - 1]);
      i === 1 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Cursor line & dot
    const fx = X(focusIdx), fy = Y(lam[focusIdx - 1]);
    ctx.strokeStyle = withAlpha(ink, 0.35); ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
    ctx.beginPath(); ctx.moveTo(fx, top); ctx.lineTo(fx, bot); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = lam[focusIdx - 1] > 0 ? cha : ord;
    ctx.beginPath(); ctx.arc(fx, fy, 4.3, 0, 2 * Math.PI); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();

    // Labels
    ctx.fillStyle = muted; ctx.font = FONT_UI_B; ctx.textAlign = 'left';
    ctx.fillText('All 1,000 Lyapunov exponents (Random, g = 5)', L, 16);
    ctx.font = FONT_SM; ctx.fillStyle = ord;
    ctx.fillText('zoomed →', X(M) + 5, top + 14);
    ctx.fillStyle = muted; ctx.textAlign = 'center';
    for (const tk of [1, 250, 500, 750, 1000]) ctx.fillText(tk, X(tk), bot + 16);
    ctx.textAlign = 'left';
  }

  function drawZoom(){
    const [ctx, w, h] = fit(zoomC);
    const muted = css('--muted'), rule = css('--rule'), ord = css('--ordered'), cha = css('--chaotic'), ink = css('--ink');
    ctx.clearRect(0, 0, w, h);
    const L = 42, Rr = w - 42, top = 30, bot = h - 30;
    const lo = -0.32, hi = 0.46;
    const topCum = 7.7;
    const loCum = topCum * lo / hi; // aligned zeros!
    const X = i => L + (Rr - L) * ((i - 1) / (M - 1));
    const YL = v => top + (hi - Math.max(lo, Math.min(hi, v))) / (hi - lo) * (bot - top);
    const YC = v => top + (topCum - Math.max(loCum, Math.min(topCum, v))) / (topCum - loCum) * (bot - top);

    // Zero axis (aligned for both λ and running sum)
    ctx.strokeStyle = withAlpha(muted, 0.75); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(L, YL(0)); ctx.lineTo(Rr, YL(0)); ctx.stroke();

    // Light horizontal grid
    ctx.strokeStyle = withAlpha(rule, 0.7);
    for (const v of [0.4, 0.2, -0.2]){
      ctx.beginPath(); ctx.moveTo(L, YL(v)); ctx.lineTo(Rr, YL(v)); ctx.stroke();
    }

    // Shaded H area
    const posEnd = mode === 'npos' || mode === 'entropy' ? Math.max(1, Math.round(nPos * animP)) : nPos;
    ctx.fillStyle = withAlpha(cha, mode === 'entropy' ? 0.36 : 0.2);
    ctx.beginPath();
    ctx.moveTo(X(1), YL(0));
    for (let i = 1; i <= posEnd; i++) ctx.lineTo(X(i), YL(lam[i - 1]));
    ctx.lineTo(X(posEnd), YL(0));
    ctx.closePath(); ctx.fill();

    // Exponent curve
    ctx.strokeStyle = ord; ctx.lineWidth = 2.1; ctx.beginPath();
    for (let i = 1; i <= M; i++){
      const px = X(i), py = YL(lam[i - 1]);
      i === 1 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Positive curve accent
    ctx.strokeStyle = cha; ctx.lineWidth = 2.6; ctx.beginPath();
    for (let i = 1; i <= posEnd; i++){
      const px = X(i), py = YL(lam[i - 1]);
      i === 1 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Running sum curve (animated in 'dim' mode)
    const sumEnd = mode === 'dim' ? Math.max(1, Math.round(M * animP)) : M;
    ctx.strokeStyle = ink; ctx.lineWidth = 2; ctx.setLineDash([6, 3]);
    ctx.beginPath();
    for (let i = 1; i <= sumEnd; i++){
      const px = X(i), py = YC(cum[i - 1]);
      i === 1 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke(); ctx.setLineDash([]);

    // Kaplan-Yorke dimension marker D = 79.3
    if (mode !== 'dim' || sumEnd >= Math.floor(D_TRUE)){
      const dx = X(D_TRUE), dy = YC(0);
      ctx.fillStyle = withAlpha(ink, 0.16);
      ctx.beginPath(); ctx.arc(dx, dy, 9, 0, 2 * Math.PI); ctx.fill();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(dx, dy, 4.5, 0, 2 * Math.PI); ctx.fill();
      ctx.font = FONT_UI_B; ctx.textAlign = 'left';
      ctx.fillText(`D = ${D_TRUE.toFixed(1)}`, dx + 8, dy - 8);
    }

    // Entropy label
    if (mode === 'entropy' || mode === 'all'){
      let hNow = 0; for (let i = 0; i < posEnd; i++) hNow += lam[i];
      ctx.fillStyle = cha; ctx.font = FONT_UI_B;
      ctx.fillText(`H = ${hNow.toFixed(2)}`, X(14), YL(0.11));
    }

    // Active hover cursor if inside [1..120]
    if (focusIdx <= M){
      const fx = X(focusIdx);
      ctx.strokeStyle = withAlpha(ink, 0.3); ctx.lineWidth = 1; ctx.setLineDash([2, 3]);
      ctx.beginPath(); ctx.moveTo(fx, top); ctx.lineTo(fx, bot); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = lam[focusIdx - 1] > 0 ? cha : ord;
      ctx.beginPath(); ctx.arc(fx, YL(lam[focusIdx - 1]), 4.2, 0, 2 * Math.PI); ctx.fill();
      ctx.fillStyle = ink;
      ctx.beginPath(); ctx.arc(fx, YC(cum[focusIdx - 1]), 3.8, 0, 2 * Math.PI); ctx.fill();
    }

    // Left & right y-axis ticks
    ctx.font = FONT_SM; ctx.textAlign = 'right'; ctx.fillStyle = ord;
    for (const v of [0.4, 0.2, 0, -0.2]) ctx.fillText(fmtMinus(v.toFixed(1)), L - 6, YL(v) + 4);
    ctx.textAlign = 'left'; ctx.fillStyle = ink;
    for (const v of [6, 3, 0, -3]) ctx.fillText(fmtMinus(v), Rr + 6, YC(v) + 4);

    // X ticks & header
    ctx.fillStyle = muted; ctx.textAlign = 'center';
    for (const tk of [1, 40, 80, 120]) ctx.fillText(tk, X(tk), bot + 16);
    ctx.font = FONT_UI_B; ctx.textAlign = 'left';
    ctx.fillText('First 120 modes & running sum Σλ', L, 16);
  }

  function draw(){ drawFull(); drawZoom(); }

  function bindHover(canvas, maxIdx, L, Rpad){
    const pick = e => {
      const b = canvas.getBoundingClientRect();
      const x = e.clientX - b.left;
      const frac = Math.max(0, Math.min(1, (x - L) / (b.width - L - Rpad)));
      focusIdx = 1 + Math.round(frac * (maxIdx - 1));
      scrub.value = focusIdx;
      updateReadout(); draw();
    };
    canvas.addEventListener('pointermove', e => { if (e.pointerType !== 'touch' || e.buttons) pick(e); });
    canvas.addEventListener('pointerdown', pick);
  }
  bindHover(fullC, N, 42, 14);
  bindHover(zoomC, M, 42, 42);

  scrub.addEventListener('input', () => {
    focusIdx = parseInt(scrub.value, 10);
    updateReadout(); draw();
  });
  modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.expMode)));

  loop($('spec-explorer'), ts => {
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (animP < 1){
      animP = Math.min(1, animP + dt / 1.15);
      draw();
    }
  });

  setMode('all');
  onRedraw(draw);
})();

// ======================================================================
// E. QR / BENETTIN ALGORITHM (#qr-demo) — Upgraded visuals, same exact N=80 math
// ======================================================================
(function qrDemo(){
  const fc = $('qr-frame'), rc = $('qr-run'); if (!fc) return;
  const slider = $('qr-g'), gout = $('qr-gout'), playB = $('qr-play'), nextB = $('qr-next'), fastB = $('qr-fast'), readout = $('qr-readout');
  const chips = Array.from(document.querySelectorAll('[data-qr-step]'));
  const statusPill = $('qr-status');
  const N = 80, DT = 0.05, SUB = 20, T_TRANS = 40;
  const DUR = [1700, 1200, 1300, 900];
  const rng = mulberry32(1);
  const W = new Float64Array(N * N); const s = 1 / Math.sqrt(N);
  for (let i = 0; i < N * N; i++) W[i] = gauss(rng) * s;
  const x = new Float64Array(N), th = new Float64Array(N), Dg = new Float64Array(N), dx = new Float64Array(N);
  const v1 = new Float64Array(N), v2 = new Float64Array(N), d1 = new Float64Array(N), d2 = new Float64Array(N);
  let g = parseFloat(slider.value), S1 = 0, S2 = 0, T = 0, count = 0, hist = [], shapes = [[1, 0, 1]], R = [1, 0, 1];
  let phase = 0, u = 0, paused = false, fast = false, prev = 0, unit = 0, ox = 0;

  function step(tangent){
    for (let i = 0; i < N; i++){ th[i] = Math.tanh(x[i]); Dg[i] = 1 - th[i] * th[i]; }
    for (let i = 0; i < N; i++){
      let acc = 0, a1 = 0, a2 = 0; const o = i * N;
      for (let j = 0; j < N; j++){
        const w = W[o + j]; acc += w * th[j];
        if (tangent){ const wd = w * Dg[j]; a1 += wd * v1[j]; a2 += wd * v2[j]; }
      }
      dx[i] = -x[i] + g * acc; d1[i] = -v1[i] + g * a1; d2[i] = -v2[i] + g * a2;
    }
    for (let i = 0; i < N; i++){ x[i] += DT * dx[i]; if (tangent){ v1[i] += DT * d1[i]; v2[i] += DT * d2[i]; } }
  }
  function rOf(){
    let n1 = 0, dot = 0, n2 = 0;
    for (let i = 0; i < N; i++){ n1 += v1[i] * v1[i]; dot += v1[i] * v2[i]; n2 += v2[i] * v2[i]; }
    const r11 = Math.sqrt(n1), r12 = dot / r11;
    return [r11, r12, Math.sqrt(Math.max(0, n2 - r12 * r12))];
  }
  function orthonormalize(r){
    for (let i = 0; i < N; i++){ v1[i] /= r[0]; v2[i] = (v2[i] - r[1] * v1[i]) / r[2]; }
  }
  function interval(){
    shapes = [[1, 0, 1]];
    for (let k = 0; k < SUB; k++){ step(true); shapes.push(rOf()); }
    R = shapes[SUB]; orthonormalize(R);
    S1 += Math.log(R[0]); S2 += Math.log(R[2]); T += SUB * DT; count++;
    hist.push([T, S1 / T, S2 / T]); if (hist.length > 3000) hist.shift();
  }
  function reset(){
    const kr = mulberry32(99);
    for (let i = 0; i < N; i++){ x[i] = gauss(kr); v1[i] = gauss(kr); v2[i] = gauss(kr); }
    for (let k = 0; k < Math.round(T_TRANS / DT); k++) step(false);
    orthonormalize(rOf());
    S1 = 0; S2 = 0; T = 0; count = 0; hist = []; phase = 0; u = 0; unit = 0;
    interval();
  }

  const ease = t => t * t * (3 - 2 * t);
  function shape(){
    if (phase === 0){
      const f = u * SUB, k = Math.min(SUB - 1, Math.floor(f)), t = f - k, A = shapes[k], B = shapes[k + 1];
      return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t];
    }
    if (phase === 1) return [R[0], R[1] * (1 - ease(u)), R[2]];
    if (phase === 2) return [R[0], 0, R[2]];
    const e = ease(u); return [Math.pow(R[0], 1 - e), 0, Math.pow(R[2], 1 - e)];
  }
  const fmt = v => (v < 0 ? '−' : '+') + Math.abs(v).toFixed(2);
  function arrow(ctx, x0, y0, x1, y1, color){
    const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), hd = Math.min(12, L * 0.38);
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1 - Math.cos(a) * hd * 0.8, y1 - Math.sin(a) * hd * 0.8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - hd * Math.cos(a - 0.4), y1 - hd * Math.sin(a - 0.4));
    ctx.lineTo(x1 - hd * Math.cos(a + 0.4), y1 - hd * Math.sin(a + 0.4));
    ctx.closePath(); ctx.fill();
  }
  function updateStepChips(){
    chips.forEach((c, idx) => c.classList.toggle('is-active', idx === phase));
  }
  function drawFrame(){
    const [ctx, w, h] = fit(fc);
    const muted = css('--muted'), rule = css('--rule'), c1 = css('--ordered'), c2 = css('--c3');
    ctx.clearRect(0, 0, w, h);
    updateStepChips();

    let xmin = 0, xmax = 1, ymax = 1;
    for (const q of shapes){
      xmin = Math.min(xmin, q[1]);
      xmax = Math.max(xmax, q[0], q[1], q[0] + q[1]);
      ymax = Math.max(ymax, q[2]);
    }
    const top = 42, bot = 36, padX = 36;
    const target = Math.min((w - 2 * padX) / (xmax - xmin), (h - top - bot) / ymax, Math.min(w, h) * 0.56);
    const oxT = (w - (xmax - xmin) * target) / 2 - xmin * target;
    if (!unit){ unit = target; ox = oxT; } else { unit += (target - unit) * 0.12; ox += (oxT - ox) * 0.12; }
    const oy = h - bot, X = v => ox + v * unit, Y = v => oy - v * unit;
    const [a, b, c] = shape();

    // Subtle baseline axes
    ctx.strokeStyle = withAlpha(rule, 0.75); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(12, oy); ctx.lineTo(w - 12, oy); ctx.moveTo(X(0), top - 8); ctx.lineTo(X(0), oy + 6); ctx.stroke();

    // Unit square
    ctx.strokeStyle = withAlpha(muted, 0.5); ctx.lineWidth = 1.1; ctx.setLineDash([4, 4]);
    ctx.strokeRect(X(0), Y(1), unit, unit); ctx.setLineDash([]);

    // Shaded spanned parallelogram (area = R11 * R22, invariant during orthogonalization)
    ctx.fillStyle = withAlpha(c1, 0.11);
    ctx.beginPath();
    ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(a), Y(0)); ctx.lineTo(X(a + b), Y(c)); ctx.lineTo(X(b), Y(c));
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = withAlpha(c1, 0.28); ctx.lineWidth = 1; ctx.stroke();

    if (phase === 1){
      ctx.strokeStyle = c2; ctx.globalAlpha = 0.6; ctx.setLineDash([4, 4]); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(X(R[1]), Y(c)); ctx.lineTo(X(b), Y(c)); ctx.stroke();
      ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    if (phase >= 1 && Math.abs(b) < 0.025){
      const m = 10; ctx.strokeStyle = muted; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(X(0) + m, Y(0)); ctx.lineTo(X(0) + m, Y(0) - m); ctx.lineTo(X(0), Y(0) - m); ctx.stroke();
    }

    arrow(ctx, X(0), Y(0), X(a), Y(0), c1);
    arrow(ctx, X(0), Y(0), X(b), Y(c), c2);

    const len2 = Math.hypot(b, c);
    ctx.font = FONT_UI_B; ctx.textAlign = 'center'; ctx.fillStyle = c1;
    ctx.fillText(phase === 2 ? `‖v₁‖ = ${a.toFixed(2)}  (log ${fmt(Math.log(a))})` : `‖v₁‖ = ${a.toFixed(2)}`, X(a / 2), Y(0) + 22);
    ctx.fillStyle = c2; ctx.textAlign = b < 0 ? 'right' : 'left';
    const lx = X(b) + (b < 0 ? -10 : 10), ly = Math.max(top - 4, Y(c) - 8);
    ctx.fillText(phase === 2 ? `‖v₂‖ = ${len2.toFixed(2)}  (log ${fmt(Math.log(len2))})` : `‖v₂‖ = ${len2.toFixed(2)}`, lx, ly);
    ctx.textAlign = 'left';

    ctx.fillStyle = muted; ctx.font = FONT_UI_B;
    ctx.fillText('Tangent plane spanned by v₁, v₂', 8, 16);
  }
  function drawRun(){
    const [ctx, w, h] = fit(rc);
    const muted = css('--muted'), rule = css('--rule'), c1 = css('--ordered'), c2 = css('--c3');
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = muted; ctx.font = FONT_UI_B;
    ctx.fillText('Running averages of log Rᵢᵢ / time', 8, 16);
    const n = phase >= 2 ? hist.length : hist.length - 1;
    const L = 42, Rr = w - 82, top = 38, bot = h - 32;
    const tmax = Math.max(20, n ? hist[n - 1][0] : 0);
    let lo = -0.25, hi = 0.25;
    for (let i = Math.min(4, Math.max(0, n - 1)); i < n; i++){
      lo = Math.min(lo, hist[i][1], hist[i][2]);
      hi = Math.max(hi, hist[i][1], hist[i][2]);
    }
    const pad = (hi - lo) * 0.14; lo -= pad; hi += pad;
    const X = t => L + (Rr - L) * t / tmax;
    const Y = v => top + (hi - Math.max(lo, Math.min(hi, v))) / (hi - lo) * (bot - top);

    ctx.strokeStyle = withAlpha(muted, 0.65); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(L, Y(0)); ctx.lineTo(Rr, Y(0)); ctx.stroke();
    ctx.strokeStyle = rule;
    ctx.beginPath(); ctx.moveTo(L, top); ctx.lineTo(L, bot); ctx.stroke();

    ctx.fillStyle = muted; ctx.font = FONT_SM; ctx.textAlign = 'right';
    ctx.fillText('0', L - 6, Y(0) + 4);
    const tick = hi > 0.6 ? 0.5 : 0.2;
    for (const v of [tick, -tick]) if (v < hi && v > lo){
      ctx.strokeStyle = withAlpha(rule, 0.7);
      ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(Rr, Y(v)); ctx.stroke();
      ctx.fillText(fmtMinus(v.toFixed(1)), L - 6, Y(v) + 4);
    }
    ctx.textAlign = 'left'; ctx.fillText(`elapsed: ${Math.round(tmax)} τ`, L, h - 9);
    if (n < 1) return;

    [[1, c1, 'λ₁'], [2, c2, 'λ₂']].forEach(([col, color, label]) => {
      ctx.strokeStyle = color; ctx.lineWidth = 2.1; ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i < n; i++){
        const xx = X(hist[i][0]), yy = Y(hist[i][col]);
        i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy);
      }
      ctx.stroke();
      const v = hist[n - 1][col]; let yy = Y(v) + 4;
      if (col === 2 && Math.abs(Y(v) - Y(hist[n - 1][1])) < 16) yy = Y(hist[n - 1][1]) + 20;
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(X(hist[n - 1][0]), Y(v), 3.6, 0, 2 * Math.PI); ctx.fill();
      ctx.font = FONT_UI_B;
      ctx.fillText(`${label} ≈ ${fmtMinus(v.toFixed(2))}`, X(hist[n - 1][0]) + 8, yy);
    });
  }
  function describe(){
    gout.textContent = g.toFixed(1);
    if (phase < 2 && count <= 1){
      readout.textContent = 'Each cycle through the four steps adds one pair of log-stretching rates to the running averages.';
      return;
    }
    const n = phase >= 2 ? hist.length : hist.length - 1; if (n < 1) return;
    const [t, l1, l2] = hist[n - 1];
    if (statusPill){
      statusPill.className = `status-pill ${l1 > 0.02 ? 'is-chaotic' : (l1 > -0.02 ? 'is-marginal' : 'is-stable')}`;
      statusPill.textContent = `λ₁ ≈ ${fmtMinus(l1.toFixed(2))} · λ₂ ≈ ${fmtMinus(l2.toFixed(2))}`;
    }
    const state = l1 > 0.02
      ? '<span class="state-chaotic">Chaotic:</span> λ₁ &gt; 0, so nearby states diverge exponentially.'
      : (l1 > -0.02 ? '<span class="state-marginal">Marginal:</span> λ₁ is near zero.' : '<span class="state-ordered">Stable:</span> both exponents are negative.');
    readout.innerHTML = `After ${Math.round(t)}τ: λ<sub>1</sub> ≈ ${fmtMinus(l1.toFixed(2))}, λ<sub>2</sub> ≈ ${fmtMinus(l2.toFixed(2))}. ${count < 25 ? 'Estimates are still settling…' : state}`;
  }
  function draw(){ drawFrame(); drawRun(); }
  function advancePhase(){ phase++; u = 0; if (phase === 4){ phase = 0; interval(); } if (phase === 2 || phase === 0) describe(); }
  function frame(ts){
    const dt = Math.min(60, ts - (prev || ts)); prev = ts;
    if (paused) return;
    let left = dt * (fast ? 14 : 1);
    while (left > 0){
      const need = (1 - u) * DUR[phase];
      if (left >= need){ left -= need; advancePhase(); }
      else { u += left / DUR[phase]; left = 0; }
    }
    draw();
  }
  playB.addEventListener('click', () => { paused = !paused; playB.textContent = paused ? 'Play' : 'Pause'; });
  nextB.addEventListener('click', () => { paused = true; playB.textContent = 'Play'; if (u >= 1) advancePhase(); u = 1; if (phase === 2) describe(); unit = 0; draw(); });
  fastB.addEventListener('click', () => { fast = !fast; fastB.setAttribute('aria-pressed', String(fast)); });
  slider.addEventListener('input', () => { g = parseFloat(slider.value); gout.textContent = g.toFixed(1); });
  slider.addEventListener('change', () => { reset(); describe(); draw(); });
  loop($('qr-demo'), frame);
  reset();
  if (reduce){ for (let k = 0; k < 200; k++) interval(); phase = 2; u = 1; paused = true; playB.hidden = true; fastB.hidden = true; }
  describe(); draw(); onRedraw(() => { unit = 0; draw(); });
  window.__qr = { get hist(){ return hist; }, get R(){ return R; }, run: n => { for (let k = 0; k < n; k++) interval(); } };
})();

// ======================================================================
// F. FULL LIVE LYAPUNOV SPECTRUM (#ly-spec) — Upgraded visuals, same exact N=80 math
// ======================================================================
(function lyapunov(){
  const specC = $('ly-spec'), convC = $('ly-conv'); if (!specC) return;
  const slider = $('ly-g'), gout = $('ly-gout'), readout = $('ly-readout'), statusPill = $('ly-status');
  const mL1 = $('ly-m-l1'), mNpos = $('ly-m-npos'), mH = $('ly-m-h'), mD = $('ly-m-d');
  const presets = Array.from(document.querySelectorAll('[data-ly-g]'));

  const N = 80, DT = 0.05, STEPS = 6, QR_EVERY = 4, T_TRANS = 40;
  const rng = mulberry32(1);
  const W = new Float64Array(N * N); const s = 1 / Math.sqrt(N);
  for (let i = 0; i < N * N; i++) W[i] = gauss(rng) * s;
  const x = new Float64Array(N), th = new Float64Array(N), D = new Float64Array(N), dx = new Float64Array(N);
  const Q = new Float64Array(N * N), JQ = new Float64Array(N * N), WD = new Float64Array(N * N);
  const S = new Float64Array(N), est = new Float64Array(N);
  let g = parseFloat(slider.value), t = 0, tAvg = 0, nstep = 0, hist = [];
  const kr = mulberry32(99);

  function reset(){
    for (let i = 0; i < N; i++) x[i] = gauss(kr);
    Q.fill(0); for (let i = 0; i < N; i++) Q[i * N + i] = 1;
    S.fill(0); est.fill(0); t = 0; tAvg = 0; nstep = 0; hist = [];
  }
  function qr(){
    for (let j = 0; j < N; j++){
      for (let k = 0; k < j; k++){
        let d = 0; for (let i = 0; i < N; i++) d += Q[i * N + k] * Q[i * N + j];
        for (let i = 0; i < N; i++) Q[i * N + j] -= d * Q[i * N + k];
      }
      let nrm = 0; for (let i = 0; i < N; i++) nrm += Q[i * N + j] * Q[i * N + j]; nrm = Math.sqrt(nrm);
      for (let i = 0; i < N; i++) Q[i * N + j] /= nrm;
      if (t > T_TRANS) S[j] += Math.log(nrm);
    }
  }
  function step(){
    for (let i = 0; i < N; i++){ th[i] = Math.tanh(x[i]); D[i] = 1 - th[i] * th[i]; }
    for (let i = 0; i < N; i++){
      let acc = 0; const o = i * N;
      for (let j = 0; j < N; j++){ acc += W[o + j] * th[j]; WD[o + j] = g * W[o + j] * D[j]; }
      dx[i] = -x[i] + g * acc;
    }
    for (let i = 0; i < N; i++){
      const o = i * N;
      for (let j = 0; j < N; j++){
        let acc = -Q[o + j]; for (let k = 0; k < N; k++) acc += WD[o + k] * Q[k * N + j];
        JQ[o + j] = acc;
      }
    }
    for (let i = 0; i < N * N; i++) Q[i] += DT * JQ[i];
    for (let i = 0; i < N; i++) x[i] += DT * dx[i];
    t += DT; nstep++;
    if (nstep % QR_EVERY === 0){
      qr();
      if (t > T_TRANS){
        tAvg = t - T_TRANS;
        for (let j = 0; j < N; j++) est[j] = S[j] / tAvg;
        hist.push([tAvg, est[0]]);
        if (hist.length > 4000) hist.splice(0, hist.length - 4000);
      }
    }
  }
  function kyDim(){
    let sum = 0;
    for (let k = 0; k < N; k++){
      if (sum + est[k] < 0) return k === 0 ? 0 : k + sum / Math.abs(est[k]);
      sum += est[k];
    }
    return N;
  }
  function drawSpec(){
    const [ctx, w, h] = fit(specC);
    const muted = css('--muted'), rule = css('--rule'), ord = css('--ordered'), cha = css('--chaotic'), ink = css('--ink');
    ctx.clearRect(0, 0, w, h);
    const L = 38, R = w - 12, top = 30, bot = h - 28, YMAX = 0.65, YMIN = -2.45;
    const Y = v => top + (YMAX - Math.max(YMIN, Math.min(YMAX, v))) / (YMAX - YMIN) * (bot - top);
    const X = i => L + (R - L) * (i + 0.5) / N;

    ctx.strokeStyle = withAlpha(rule, 0.8); ctx.lineWidth = 1;
    for (const v of [0.5, -1, -2]){ ctx.beginPath(); ctx.moveTo(L, Y(v)); ctx.lineTo(R, Y(v)); ctx.stroke(); }
    ctx.strokeStyle = withAlpha(muted, 0.75); ctx.beginPath(); ctx.moveTo(L, Y(0)); ctx.lineTo(R, Y(0)); ctx.stroke();
    ctx.fillStyle = muted; ctx.font = FONT_SM; ctx.textAlign = 'right';
    for (const v of [0.5, 0, -1, -2]) ctx.fillText(fmtMinus(v), L - 6, Y(v) + 4);
    ctx.textAlign = 'left'; ctx.font = FONT_UI_B;
    ctx.fillText('All 80 Lyapunov exponents (live)', L, 16);
    ctx.font = FONT_SM; ctx.textAlign = 'right'; ctx.fillText('index i (1 → 80)', R, h - 8); ctx.textAlign = 'left';

    if (tAvg <= 0){
      ctx.fillStyle = muted; ctx.fillText('Settling past the 40τ transient…', L + 10, (top + bot) / 2);
      return;
    }

    // Shaded area under positive exponents
    let lastPos = -1;
    for (let i = 0; i < N; i++) if (est[i] > 0) lastPos = i;
    if (lastPos >= 0){
      ctx.fillStyle = withAlpha(cha, 0.2);
      ctx.beginPath(); ctx.moveTo(X(0), Y(0));
      for (let i = 0; i <= lastPos; i++) ctx.lineTo(X(i), Y(est[i]));
      ctx.lineTo(X(lastPos), Y(0)); ctx.closePath(); ctx.fill();
    }

    // Kaplan-Yorke dimension vertical marker
    const dim = kyDim();
    if (dim > 0.5 && dim < N){
      const dx = L + (R - L) * (dim / N);
      ctx.strokeStyle = withAlpha(ink, 0.45); ctx.setLineDash([3, 3]); ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(dx, top + 6); ctx.lineTo(dx, Y(0) + 14); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = ink; ctx.font = FONT_SM;
      ctx.fillText(`D ≈ ${dim.toFixed(1)}`, dx + 4, top + 16);
    }

    // Spectrum dots
    for (let i = 0; i < N; i++){
      ctx.fillStyle = est[i] > 0.005 ? cha : ord;
      ctx.beginPath(); ctx.arc(X(i), Y(est[i]), 2.9, 0, 2 * Math.PI); ctx.fill();
    }
  }
  function drawConv(){
    const [ctx, w, h] = fit(convC);
    const muted = css('--muted'), rule = css('--rule'), ink = css('--ink'), cha = css('--chaotic'), ord = css('--ordered');
    ctx.clearRect(0, 0, w, h);
    const L = 40, R = w - 12, top = 30, bot = h - 28;
    ctx.fillStyle = muted; ctx.font = FONT_UI_B;
    ctx.fillText('Largest exponent λ₁ settling', 10, 16);
    if (hist.length < 2) return;
    const tmax = Math.max(50, hist[hist.length - 1][0]);
    let lo = Infinity, hi = -Infinity;
    const from = hist.findIndex(p => p[0] > tmax * 0.15);
    for (let i = Math.max(0, from); i < hist.length; i++){ lo = Math.min(lo, hist[i][1]); hi = Math.max(hi, hist[i][1]); }
    lo = Math.min(lo, -0.05); hi = Math.max(hi, 0.05);
    const padv = (hi - lo) * 0.16; lo -= padv; hi += padv;
    const X = tv => L + (R - L) * tv / tmax;
    const Y = v => top + (hi - Math.max(lo, Math.min(hi, v))) / (hi - lo) * (bot - top);

    ctx.strokeStyle = withAlpha(muted, 0.65); ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(L, Y(0)); ctx.lineTo(R, Y(0)); ctx.stroke();
    ctx.strokeStyle = rule; ctx.beginPath(); ctx.moveTo(L, top); ctx.lineTo(L, bot); ctx.stroke();

    ctx.fillStyle = muted; ctx.font = FONT_SM; ctx.textAlign = 'right';
    ctx.fillText('0', L - 6, Y(0) + 4); ctx.textAlign = 'left';
    ctx.fillText(`averaged: ${Math.round(tmax)} τ`, L, h - 8);

    const lastV = hist[hist.length - 1][1];
    const col = lastV > 0.01 ? cha : (lastV < -0.01 ? ord : ink);
    ctx.strokeStyle = col; ctx.lineWidth = 1.9; ctx.beginPath();
    hist.forEach((p, i) => { const xx = X(p[0]), yy = Y(p[1]); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); });
    ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(X(hist[hist.length - 1][0]), Y(lastV), 3.6, 0, 2 * Math.PI); ctx.fill();
  }
  function describe(){
    gout.textContent = g.toFixed(2);
    presets.forEach(b => b.classList.toggle('is-active', Math.abs(parseFloat(b.dataset.lyG) - g) < 0.04));
    if (tAvg < 15){
      if (mL1) mL1.textContent = '…';
      if (mNpos) mNpos.textContent = '…';
      if (mH) mH.textContent = '…';
      if (mD) mD.textContent = '…';
      readout.innerHTML = 'Averaging the 80 perturbation directions along the trajectory…';
      return;
    }
    const l1 = est[0];
    let nPos = 0, H = 0;
    for (let i = 0; i < N; i++){ if (est[i] > 0.005){ nPos++; H += est[i]; } }
    const dim = kyDim();
    if (mL1) mL1.textContent = fmtMinus(l1.toFixed(3));
    if (mNpos) mNpos.textContent = `${nPos} / ${N}`;
    if (mH) mH.textContent = `${H.toFixed(2)} / τ`;
    if (mD) mD.textContent = dim.toFixed(1);

    if (l1 > 0.01){
      if (statusPill){ statusPill.className = 'status-pill is-chaotic'; statusPill.textContent = `Chaotic · D ≈ ${dim.toFixed(1)}`; }
      readout.innerHTML = `<span class="state-chaotic">Chaotic.</span> ${nPos} expanding directions produce entropy rate <i class="m">H</i> ≈ ${H.toFixed(2)} nats/τ and Kaplan–Yorke dimension <i class="m">D</i> ≈ ${dim.toFixed(1)}.`;
    } else if (l1 > -0.01){
      if (statusPill){ statusPill.className = 'status-pill is-marginal'; statusPill.textContent = 'Marginal · λ₁ ≈ 0'; }
      readout.innerHTML = `<span class="state-marginal">Marginal.</span> Largest exponent ≈ ${fmtMinus(l1.toFixed(3))}: periodic or quasiperiodic activity near the transition.`;
    } else {
      if (statusPill){ statusPill.className = 'status-pill is-stable'; statusPill.textContent = 'Stable · all λᵢ < 0'; }
      readout.innerHTML = `<span class="state-ordered">Stable.</span> Every exponent is negative (λ<sub>1</sub> ≈ ${fmtMinus(l1.toFixed(3))}); all perturbations decay.`;
    }
  }
  slider.addEventListener('input', () => { g = parseFloat(slider.value); gout.textContent = g.toFixed(2); });
  slider.addEventListener('change', () => { reset(); describe(); drawSpec(); drawConv(); });
  presets.forEach(b => b.addEventListener('click', () => {
    g = parseFloat(b.dataset.lyG); slider.value = g;
    reset(); if (reduce) run(Math.round((T_TRANS + 200) / DT));
    describe(); drawSpec(); drawConv();
  }));
  $('ly-restart').addEventListener('click', () => { reset(); describe(); drawSpec(); drawConv(); });
  let frames = 0;
  function run(n){ for (let k = 0; k < n; k++) step(); }
  loop(specC, () => { run(STEPS); if (++frames % 3 === 0) describe(); drawSpec(); drawConv(); });
  reset();
  if (reduce){ run(Math.round((T_TRANS + 200) / DT)); }
  else { run(Math.round((T_TRANS + 35) / DT)); } // Pre-warm past transient so spectrum renders immediately!
  describe(); drawSpec(); drawConv(); onRedraw(() => { drawSpec(); drawConv(); });
  window.__lyap = { setG: v => { g = v; reset(); }, run, est, get t(){ return t; }, W, N };
})();

// ======================================================================
// ARCHIVED SECTIONS (preserved intact per CLAUDE.md; inactive unless elements exist)
// ======================================================================
(function mode(){
  const c = $('mode-canvas'); if (!c) return;
  const slider = $('mode-alpha'), out = $('mode-aout'), readout = $('mode-readout');
  const BETA = 1.6, T = 32;
  let alpha = parseFloat(slider.value), t = 0, last = 0;
  function draw(){
    const [ctx, w, h] = fit(c);
    const muted = css('--muted'), rule = css('--rule'), ord = css('--ordered'), cha = css('--chaotic');
    ctx.clearRect(0, 0, w, h);
    const col = alpha > 0.005 ? cha : ord, amp = Math.max(1, Math.exp(alpha * T));
    const S = Math.min(h, w * 0.42), pad = 14, R = S / 2 - pad, cx = pad + R, cy = h / 2;
    ctx.strokeStyle = rule; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx - R, cy); ctx.lineTo(cx + R, cy); ctx.moveTo(cx, cy - R); ctx.lineTo(cx, cy + R); ctx.stroke();
    ctx.setLineDash([2, 4]); ctx.strokeStyle = muted; ctx.globalAlpha = .5;
    ctx.beginPath(); ctx.arc(cx, cy, R / amp, 0, 2 * Math.PI); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    const P = s => { const r = Math.exp(alpha * s) / amp * R; return [cx + r * Math.cos(BETA * s), cy - r * Math.sin(BETA * s)]; };
    ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath();
    const n = Math.max(2, Math.floor(t / 0.04));
    for (let k = 0; k <= n; k++){ const [x, y] = P(k * t / n); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    const [dx, dy] = P(t); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(dx, dy, 3.5, 0, 2 * Math.PI); ctx.fill();
    ctx.fillStyle = muted; ctx.font = FONT; ctx.fillText('Complex plane', 8, 17);
    const x0 = cx + R + 22, x1 = w - 10, mid = h / 2, A = h / 2 - 22;
    ctx.strokeStyle = rule; ctx.beginPath(); ctx.moveTo(x0, mid); ctx.lineTo(x1, mid); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath();
    const m = Math.max(2, Math.floor(t / 0.05));
    for (let k = 0; k <= m; k++){ const s = k * t / m, x = x0 + (x1 - x0) * s / T, y = mid - Math.exp(alpha * s) * Math.cos(BETA * s) / amp * A; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    ctx.fillStyle = muted; ctx.font = FONT; ctx.fillText('Activity over time', x0, 17);
  }
  function describe(){
    out.textContent = alpha.toFixed(2).replace('-', '−');
    readout.innerHTML = alpha < -0.005 ? `<span class="state-ordered">Decaying.</span>` : (alpha <= 0.005 ? `<span class="state-ordered">On the edge.</span>` : `<span class="state-chaotic">Growing.</span>`);
  }
  slider.addEventListener('input', () => { alpha = parseFloat(slider.value); describe(); if (reduce) t = T; draw(); });
  loop(c, ts => { const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts; t += dt * 5; if (t > T + 3) t = 0; draw(); });
  describe(); t = reduce ? T : T * 0.7; draw(); onRedraw(draw);
})();

(function torus(){
  const c = $('torus-canvas'); if (!c) return;
  const bRat = $('torus-rational'), bIrr = $('torus-golden'), readout = $('torus-readout');
  const PHI = (Math.sqrt(5) - 1) / 2;
  let rho = PHI, t = 0, spin = 0.6, last = 0;
  const TMAX = 140, Rm = 1, rt = 0.42, TILT = 1.05;
  function proj(a, b, w, h){
    const x0 = (Rm + rt * Math.cos(b)) * Math.cos(a), y0 = (Rm + rt * Math.cos(b)) * Math.sin(a), z0 = rt * Math.sin(b);
    const x1 = x0 * Math.cos(spin) - y0 * Math.sin(spin), y1 = x0 * Math.sin(spin) + y0 * Math.cos(spin);
    const y2 = y1 * Math.cos(TILT) - z0 * Math.sin(TILT), z2 = y1 * Math.sin(TILT) + z0 * Math.cos(TILT);
    const s = Math.min(w / 3.0, h / 2.1);
    return [w / 2 + x1 * s, h / 2 + y2 * s, z2];
  }
  function draw(){
    const [ctx, w, h] = fit(c);
    const muted = css('--muted'), rule = css('--rule'), ord = css('--ordered');
    ctx.clearRect(0, 0, w, h);
    ctx.lineWidth = 1; ctx.strokeStyle = rule;
    for (let i = 0; i < 16; i++){ const a = i * 2 * Math.PI / 16; ctx.beginPath(); for (let k = 0; k <= 40; k++){ const [x, y] = proj(a, k * 2 * Math.PI / 40, w, h); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
    const n = Math.max(2, Math.floor(t / 0.03)), pts = new Array(n + 1);
    for (let k = 0; k <= n; k++){ const s = k * t / n; pts[k] = proj(s, s / rho, w, h); }
    ctx.lineWidth = 1.3; ctx.strokeStyle = ord; ctx.beginPath();
    pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke();
    ctx.fillStyle = muted; ctx.font = FONT; ctx.fillText(rho === PHI ? 'Frequency ratio: golden ratio' : 'Frequency ratio: 3 : 2', 8, 17);
  }
  function setMode(r){ rho = r; t = 30; bRat.setAttribute('aria-pressed', r !== PHI); bIrr.setAttribute('aria-pressed', r === PHI); if (readout) readout.textContent = ''; if (reduce) t = TMAX; draw(); }
  bRat.addEventListener('click', () => setMode(2 / 3));
  bIrr.addEventListener('click', () => setMode(PHI));
  loop(c, ts => { const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts; t += dt * 4.5; spin += dt * 0.12; if (t > TMAX) t = 0; draw(); });
  setMode(PHI); onRedraw(draw);
})();

(function gainDemo(){
  const specC = $('spec'), trC = $('trace'); if (!specC) return;
  const N = 160, SEED = 20271206, DT = 0.05, SUB = 4, WINDOW = 300, SHOW = 6;
  const rng = mulberry32(SEED), W = new Float64Array(N * N), s = 1 / Math.sqrt(N);
  for (let i = 0; i < N * N; i++) W[i] = gauss(rng) * s;
  const maxRe = Math.max(...EIG_160.map(e => e[0])), gCrit = 1 / maxRe, kickRng = mulberry32(7);
  const x = new Float64Array(N), r = new Float64Array(N), dx = new Float64Array(N);
  const hist = Array.from({ length: SHOW }, () => new Float32Array(WINDOW));
  let head = 0, g = 1.0, quietFor = 0;
  function kick(){ for (let i = 0; i < N; i++) x[i] = 1.2 * gauss(kickRng); quietFor = 0; }
  function step(){
    for (let i = 0; i < N; i++) r[i] = Math.tanh(x[i]);
    for (let i = 0; i < N; i++){ let acc = 0; const o = i * N; for (let j = 0; j < N; j++) acc += W[o + j] * r[j]; dx[i] = -x[i] + g * acc; }
    for (let i = 0; i < N; i++) x[i] += DT * dx[i];
  }
  function advance(){
    for (let k = 0; k < SUB; k++) step();
    let m = 0; for (let n = 0; n < SHOW; n++){ const v = Math.tanh(x[n * 17]); hist[n][head] = v; m = Math.max(m, Math.abs(v)); }
    head = (head + 1) % WINDOW; return m;
  }
  function drawSpec(){
    const [ctx, w, h] = fit(specC), ord = css('--ordered'), cha = css('--chaotic');
    ctx.clearRect(0, 0, w, h);
    const R = 1.75, pad = 14, sc = (Math.min(w, h) / 2 - pad) / R, cx = w / 2, cy = h / 2;
    for (const [re, im] of EIG_160){ const a = g * re, b = g * im; ctx.fillStyle = a > 1 ? cha : ord; ctx.beginPath(); ctx.arc(cx + a * sc, cy - b * sc, 2.3, 0, 2 * Math.PI); ctx.fill(); }
  }
  function drawTrace(){
    const [ctx, w, h] = fit(trC), ord = css('--ordered'), cha = css('--chaotic');
    ctx.clearRect(0, 0, w, h);
    const top = 28, bot = h - 12, mid = (top + bot) / 2, amp = (bot - top) / 2;
    ctx.strokeStyle = mix(ord, cha, Math.max(0, Math.min(1, (g - 0.8) / (gCrit + 0.25 - 0.8)))); ctx.lineWidth = 1.4;
    for (let n = 0; n < SHOW; n++){ ctx.beginPath(); for (let k = 0; k < WINDOW; k++){ const px = 10 + (w - 20) * k / (WINDOW - 1), py = mid - hist[n][(head + k) % WINDOW] * amp; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
  }
  const gain = $('gain'), gout = $('gout');
  gain.addEventListener('input', () => { g = parseFloat(gain.value); gout.textContent = g.toFixed(2); drawSpec(); });
  $('kick').addEventListener('click', kick);
  loop($('edge'), () => { const m = advance(); if (m < 0.01){ if (++quietFor > 90) kick(); } else quietFor = 0; drawTrace(); });
  kick(); drawSpec(); drawTrace(); onRedraw(() => { drawSpec(); drawTrace(); });
})();

(function sequence(){
  const trajC = $('seq-traj'), plotC = $('seq-plot'); if (!trajC) return;
  const slider = $('seq-k'), kout = $('seq-kout'), readout = $('seq-readout');
  const T = 400, DTS = 0.2, NS = Math.round(T/DTS)+1, THETA = 0.9;
  const TARGETS = [60, 140, 235, 330];
  let K = parseInt(slider.value,10), seed = 11, play = 240, last = 0;
  let a, al, om, P1, P2, P3, cos0, ys, firstRet, fires;
  function build(){
    const r = mulberry32(seed*1000 + K);
    a = []; al = []; om = []; P1 = []; P2 = []; P3 = [];
    for (let k=0;k<K;k++){
      a.push(0.6 + 0.4*r()); al.push(-(0.001 + 0.003*r())); om.push(0.1 + 0.5*r());
      P1.push([gauss(r),gauss(r)]); P2.push([gauss(r),gauss(r)]); P3.push([gauss(r),gauss(r)]);
    }
    const norm2 = t => { let s=0; for (let k=0;k<K;k++) s += a[k]*a[k]*Math.exp(2*al[k]*t); return s; };
    const dot = (t,s) => { let v=0; for (let k=0;k<K;k++) v += a[k]*a[k]*Math.exp(al[k]*(t+s))*Math.cos(om[k]*(t-s)); return v; };
    cos0 = new Float32Array(NS); ys = TARGETS.map(()=>new Float32Array(NS));
    const n0 = norm2(0), nT = TARGETS.map(norm2);
    for (let i=0;i<NS;i++){
      const t = i*DTS, nt = norm2(t);
      cos0[i] = dot(t,0)/Math.sqrt(nt*n0);
      TARGETS.forEach((tj,j) => { const c = dot(t,tj)/Math.sqrt(nt*nT[j]); ys[j][i] = Math.max(0,(c-THETA)/(1-THETA)); });
    }
    firstRet = null; let left = false;
    for (let i=1;i<NS;i++){ if (!left && cos0[i] < THETA) left = true; else if (left && cos0[i] >= THETA){ firstRet = i*DTS; break; } }
    fires = ys.map(y => { let n=0, on=false; for (let i=0;i<NS;i++){ if (y[i]>0.02 && !on){ n++; on=true; } else if (y[i]<=0.02) on=false; } return n; });
  }
  function traj(t){
    let p=0,q=0,s=0;
    for (let k=0;k<K;k++){ const e=a[k]*Math.exp(al[k]*t), c=Math.cos(om[k]*t)*e, si=Math.sin(om[k]*t)*e;
      p += c*P1[k][0]+si*P1[k][1]; q += c*P2[k][0]+si*P2[k][1]; s += c*P3[k][0]+si*P3[k][1]; }
    return [p,q,s];
  }
  const colors = () => [css('--ordered'), css('--chaotic'), css('--c3'), css('--c4')];
  function drawTraj(){
    const [ctx,w,h] = fit(trajC), muted=css('--muted'), ord=css('--ordered'), cha=css('--chaotic');
    ctx.clearRect(0,0,w,h);
    const pts = []; let mx = 1e-9;
    for (let i=0;i<NS;i+=2){ const [p,q,s] = traj(i*DTS); const X = p*0.82 + s*0.35, Y = q*0.82 - s*0.3; pts.push([X,Y]); mx = Math.max(mx, Math.abs(X), Math.abs(Y)); }
    const sc = (Math.min(w,h)/2 - 16)/mx, cx = w/2, cy = h/2 + 6, upto = reduce ? pts.length : Math.max(2, Math.floor(play/T*pts.length));
    ctx.lineWidth = 1.1; ctx.lineJoin = 'round';
    for (let i=1;i<upto;i++){ ctx.strokeStyle = mix(ord, cha, i/pts.length); ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(cx+pts[i-1][0]*sc, cy-pts[i-1][1]*sc); ctx.lineTo(cx+pts[i][0]*sc, cy-pts[i][1]*sc); ctx.stroke(); }
    ctx.globalAlpha = 1;
    const e = pts[Math.min(upto, pts.length)-1]; ctx.fillStyle = css('--ink'); ctx.beginPath(); ctx.arc(cx+e[0]*sc, cy-e[1]*sc, 3.5, 0, 2*Math.PI); ctx.fill();
    ctx.fillStyle = muted; ctx.font = FONT; ctx.fillText('Activity, projected to 2D', 8, 17);
  }
  function drawPlot(){
    const [ctx,w,h] = fit(plotC), muted=css('--muted'), rule=css('--rule'), ink=css('--ink'), cha=css('--chaotic'), cols = colors();
    ctx.clearRect(0,0,w,h);
    const L = 12, Rr = w-10, X = t => L + (Rr-L)*t/T, t0 = 28, t1 = h*0.55, yC = v => t1 - (v+1)/2*(t1-t0);
    ctx.strokeStyle = rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L,yC(0)); ctx.lineTo(Rr,yC(0)); ctx.stroke();
    ctx.setLineDash([3,4]); ctx.strokeStyle = muted; ctx.beginPath(); ctx.moveTo(L,yC(THETA)); ctx.lineTo(Rr,yC(THETA)); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = ink; ctx.lineWidth = 1.2; ctx.beginPath();
    for (let i=0;i<NS;i++){ const x=X(i*DTS), y=yC(cos0[i]); i?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.stroke();
    if (firstRet !== null){ ctx.strokeStyle = cha; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(X(firstRet), t0+4); ctx.lineTo(X(firstRet), t1); ctx.stroke(); }
    ctx.fillStyle = muted; ctx.font = FONT; ctx.fillText('Similarity to the starting direction', L, 17);
    const b0 = h*0.62 + 14, b1 = h - 10, lane = (b1-b0)/TARGETS.length;
    TARGETS.forEach((tj,j) => {
      const base = b0 + lane*(j+1) - 3, A = lane - 6;
      ctx.strokeStyle = rule; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(L,base); ctx.lineTo(Rr,base); ctx.stroke();
      ctx.strokeStyle = cols[j]; ctx.lineWidth = 1.5; ctx.beginPath();
      for (let i=0;i<NS;i++){ const x=X(i*DTS), y=base - ys[j][i]*A; i?ctx.lineTo(x,y):ctx.moveTo(x,y); } ctx.stroke();
    });
  }
  function describe(){
    kout.textContent = K;
    const extra = fires.reduce((s,n)=>s+n,0) - TARGETS.length;
    const ret = firstRet === null ? `<span class="state-ordered">No return</span> to within 0.9 of the starting direction in ${T} time units.` : `<span class="state-chaotic">First return</span> to within 0.9 of the starting direction at <i class="m">t</i> ≈ ${firstRet.toFixed(0)}.`;
    if (readout) readout.innerHTML = `${ret} ${extra <= 0 ? 'Each readout fires once, at its own moment.' : `The readouts fire ${extra} extra times.`}`;
  }
  function rebuild(){ build(); describe(); drawTraj(); drawPlot(); }
  slider.addEventListener('input', () => { K = parseInt(slider.value,10); play = Math.max(play, 120); rebuild(); });
  $('seq-new').addEventListener('click', () => { seed++; play = Math.max(play, 120); rebuild(); });
  loop(trajC, ts => { const dt = last ? Math.min(0.05,(ts-last)/1000) : 0; last = ts; play += dt*28; if (play > T + 40) play = 40; drawTraj(); drawPlot(); });
  rebuild(); onRedraw(() => { drawTraj(); drawPlot(); });
})();

})();
