// Corta-frutas: regras puras (sem DOM), testáveis no Node.
(function (g) {
  // k: figura, c: suco, f: polpa
  const FRUITS = [['🍎', '#F0525F', '#FFF1D6'], ['🍊', '#FF9A2E', '#FFC36B'], ['🍋', '#FFD93B', '#FFF6B8'], ['🍌', '#FFD84A', '#FFF7CF'], ['🍉', '#FF4F64', '#FF7A86'], ['🍇', '#9B5BD6', '#D9BDF5'], ['🍓', '#FF3F5B', '#FFC2C2'], ['🍑', '#FF9A72', '#FFD9A8'], ['🍍', '#FFC933', '#FFF0A0'], ['🥝', '#8CC63F', '#D6F0A0'], ['🍐', '#B7D63C', '#F5FBD2'], ['🍅', '#EE4035', '#FF9A8A'], ['🍒', '#D9213F', '#FF8FA0'], ['🍏', '#8FCB3A', '#F3FAD8']].map(([k, c, f]) => ({ k, c, f }));
  const CACTUS = '🌵', STAR = '🌟', ICE = '❄️', PHASES = 30;
  // Parecidas entre si: no Difícil a proibida vem acompanhada da sósia.
  const TWIN = { '🍎': '🍅', '🍅': '🍎', '🍏': '🍐', '🍐': '🍏', '🍊': '🍑', '🍑': '🍊', '🍓': '🍒', '🍒': '🍓', '🍋': '🍌', '🍌': '🍋' };
  // air: segundos no ar; n: frutas por leva; bad: chance de vir algo proibido; hug: folga do corte; lives 0 = não perde
  const MODES = [
    { air: 3.3, n: [1, 2], more: 1, bad: .12, rule: 0, r: 46, hug: 1.4, tap: true, lives: 0, giant: 6, s3: .75, s2: .45, gap: .5 },
    { air: 2.8, n: [1, 3], more: 1, bad: .17, rule: 0, r: 43, hug: 1.2, lives: 0, giant: 9, s3: .82, s2: .55, gap: .4 },
    { air: 2.4, n: [2, 4], more: 1, bad: .23, rule: 1, r: 40, hug: 1.08, lives: 4, heal: 4, giant: 12, s3: .86, s2: .65, gap: .35 },
    { air: 1.95, n: [2, 5], more: 2, bad: .28, rule: 1, swap: 5, r: 37, hug: 1, lives: 3, heal: 6, giant: 15, s3: .88, s2: .7, gap: .25 } ];
  const TRAILS = [0, 80, 200, 400, 700, 1100, 1700, 2500];
  const trails = n => TRAILS.filter(t => n >= t).length;

  function create(mode, phase, W, H, r = Math.random) {
    const M = MODES[mode], d = Math.min(1, phase / 24), s = { M, mode, phase, W, H, r, d, t: 0, hold: 1.7, obj: [], line: [], wave: 0, goal: Math.round([22, 26, 36, 42][mode] * (1 + .45 * d)), lives: M.lives, pts: 0, cut: 0, seen: 0, err: 0, safe: 0, combo: 0, comboT: 0, best: 0, slow: 0, rain: 0, rainT: 0, safeT: 0, giant: null, ban: [], ev: [], over: null };
    s.starAt = 3 + Math.floor(r() * 4); s.iceAt = mode && phase > 1 ? 8 + Math.floor(r() * 3) : -1; rule(s); return s;
  }
  function rule(s) { const old = s.ban, M = s.M; s.ban = s.mode || s.phase ? [CACTUS] : []; if (M.rule && s.phase > 0) { const l = FRUITS.map(f => f.k).filter(k => !old.includes(k) && (s.mode < 3 || TWIN[k])); s.ban.unshift(l[Math.floor(s.r() * l.length)]); } s.ev.push(['rule', s.ban]); }
  const info = k => FRUITS.find(f => f.k === k) || { k, c: '#7CC04B', f: '#D9F2B0' };
  function toss(s, k, o = {}) { const T = s.M.air * (1 - .16 * s.d) * (.92 + s.r() * .16) * (o.T || 1), mid = s.W / 2, half = Math.min(s.W / 2 - 50, 330), bad = s.ban.includes(k), foes = s.obj.filter(q => !q.done && q.bad !== bad); let x, to, p, top = -1;
    // entre 10 caminhos sorteados, fica o que passa mais longe do tipo oposto: ninguém erra por sobreposição
    for (let i = 0; i < (foes.length ? 10 : 1); i++) { const X = mid + (s.r() * 2 - 1) * half, O = mid + (s.r() * 2 - 1) * half * .7, P = s.H * (.58 + s.r() * .27) + 50; let m = 1e9; for (let j = 1; j < 12; j++) { const t = T * j / 12, a = X + (O - X) * j / 12, b = s.H + 50 - 4 * P * j / 12 * (1 - j / 12); for (const q of foes) m = Math.min(m, Math.hypot(q.x + q.vx * t - a, q.y + q.vy * t + q.g * t * t / 2 - b)); } if (m > top) { top = m; x = X; to = O; p = P; } }
    s.obj.push({ k, x, y: s.H + 50, vx: (to - x) / T, vy: -4 * p / T, g: 8 * p / (T * T), a: s.r() * 6, w: (s.r() - .5) * 4, r: s.M.r * (k === '🍉' || k === '🍍' ? 1.16 : k === '🍓' || k === '🍒' ? .9 : 1), bad, gold: !!o.gold }); }
  function launch(s) {
    const M = s.M, n = M.n[0] + Math.floor(s.r() * (M.n[1] - M.n[0] + 1 + M.more * s.d)), good = FRUITS.map(f => f.k).filter(k => !s.ban.includes(k)), pick = () => s.mode > 2 && s.ban[0] !== CACTUS && s.r() < .22 ? TWIN[s.ban[0]] : good[Math.floor(s.r() * good.length)]; let bad = 0;
    // sempre há algo para cortar; o proibido entra no meio, nunca sozinho
    for (let i = 0; i < n; i++) { const b = i > 0 && s.ban.length && bad < Math.ceil(n / 3) && s.r() < M.bad * (1 + s.d * .4) * 1.6; if (b) bad++; const k = b ? (s.ban.length > 1 && s.r() < .75 ? s.ban[0] : CACTUS) : pick(); s.line.push({ at: s.t + i * (.16 + s.r() * .22), k, gold: !b && s.r() < .06 }); }
    if (s.wave === s.starAt) s.line.push({ at: s.t + .5, k: STAR }); if (s.wave === s.iceAt) s.line.push({ at: s.t + .5, k: ICE }); s.wave++;
  }
  const near = (o, a, b, c, d) => { const u = c - a, v = d - b, q = u * u + v * v, t = q ? Math.max(0, Math.min(1, ((o.x - a) * u + (o.y - b) * v) / q)) : 0; return Math.hypot(o.x - a - u * t, o.y - b - v * t); };
  function slice(s, a, b, c, d) { // um pedacinho do deslize, de (a,b) até (c,d)
    if (s.over) return; const ang = Math.atan2(d - b, c - a);
    if (s.giant && !s.giant.end) { const G = s.giant; if (s.t - G.last > .1 && near(G, a, b, c, d) < G.r) { G.last = s.t; G.hp--; s.pts++; s.ev.push(['chop', G, ang]); if (G.hp <= 0) { G.end = 1; s.pts += 10; s.ev.push(['boom', G]); } } }
    for (const o of s.obj) { if (o.done) continue; const lim = o.bad ? o.r * .62 : o.r * s.M.hug; if (near(o, a, b, c, d) > lim) continue;
      if (o.bad) { if (s.t < s.safeT) continue; s.safeT = s.t + .9; o.done = 'hit'; o.vy = -Math.abs(o.vy) * .4 - 160; o.w = 14; s.err++; s.combo = 0; s.ev.push(['bad', o]); if (s.M.lives && --s.lives <= 0) { s.over = 'lost'; s.ev.push(['over', 'lost']); return; } continue; }
      o.done = 'cut'; if (o.k === STAR) { s.rain = 16; s.rainT = 0; s.obj.forEach(q => { if (q.bad && !q.done) q.done = 'gone'; }); s.line = s.line.filter(q => !s.ban.includes(q.k)); s.ev.push(['star', o, ang]); continue; } if (o.k === ICE) { s.slow = 4; s.ev.push(['ice', o, ang]); continue; }
      s.cut++; s.pts += o.gold ? 5 : 1; s.combo = s.t < s.comboT ? s.combo + 1 : 1; s.comboT = s.t + .6; s.best = Math.max(s.best, s.combo); if (s.combo >= 3) s.pts++; s.ev.push(['cut', o, ang, s.combo]); }
  }
  function step(s, dt0) {
    const dt = dt0 * (s.slow > 0 ? .42 : 1); s.t += dt0; if (s.slow > 0) s.slow -= dt0;
    for (const o of s.obj) { o.vy += o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.w * dt;
      if (o.y > s.H + 60 && o.vy > 0 && !o.out) { o.out = 1; if (o.done) continue; if (o.bad) { s.safe++; s.pts++; s.ev.push(['safe', o]); if (s.M.lives && s.safe % s.M.heal === 0 && s.lives < s.M.lives) { s.lives++; s.ev.push(['heal', o]); } } else if (o.k === STAR) s.starAt = s.wave + 1; else if (o.k !== ICE) { s.seen++; s.ev.push(['miss', o]); } } }
    for (const o of s.obj) if (o.done === 'cut' && !o.count) { o.count = 1; if (o.k !== STAR && o.k !== ICE) s.seen++; }
    s.obj = s.obj.filter(o => !o.out && o.done !== 'cut' && o.done !== 'gone'); if (s.over) return; if ((s.hold -= dt0) > 0) return;
    if (s.rain > 0) { if ((s.rainT -= dt0) < 0) { s.rainT = .2; s.rain--; const good = FRUITS.filter(f => !s.ban.includes(f.k)); toss(s, good[Math.floor(s.r() * good.length)].k, { T: 1.05, gold: s.r() < .1 }); } return; }
    for (const q of s.line) if (q.at <= s.t) { toss(s, q.k, q); q.go = 1; } s.line = s.line.filter(q => !q.go); if (s.line.length) return;
    const left = s.obj.filter(o => !o.done).length;
    if (s.giant) { const G = s.giant; G.t += dt0; G.y += (s.H * .46 - G.y) * Math.min(1, dt0 * 3.2); G.a = Math.sin(G.t * 2) * .12; if (G.end && (G.end += dt0) > 1.9) { s.over = 'won'; s.ev.push(['over', 'won']); } return; }
    if (s.cut >= s.goal) { if (!left) { const good = FRUITS.filter(f => !s.ban.includes(f.k) && !['🍌', '🍒', '🍇'].includes(f.k)); s.giant = { k: good[Math.floor(s.r() * good.length)].k, x: s.W / 2, y: s.H + 170, r: Math.min(s.W, s.H) * .29, hp: s.M.giant, max: s.M.giant, t: 0, a: 0, last: -1, end: 0 }; s.ev.push(['giant', s.giant]); } return; }
    if (s.M.swap && s.phase > 0 && s.wave && s.wave % s.M.swap === 0 && s.swapped !== s.wave) { if (left) return; s.swapped = s.wave; rule(s); s.hold = 1.9; return; }
    if (left <= (s.mode > 1 ? 1 : 0)) { s.hold = s.M.gap; launch(s); }
  }
  // tela girou: tudo o que está no ar acompanha, para nada ficar fora do alcance
  function resize(s, W, H) { const a = W / s.W, b = H / s.H; for (const o of s.obj) { o.x *= a; o.vx *= a; o.y *= b; o.vy *= b; o.g *= b; } if (s.giant) { s.giant.x = W / 2; s.giant.y = Math.min(s.giant.y * b, H + 170); s.giant.r = Math.min(W, H) * .29; } s.W = W; s.H = H; }
  const stars = s => { const q = s.seen ? Math.min(1, s.cut / s.seen) : 1; return q >= s.M.s3 && s.err < 3 ? 3 : q >= s.M.s2 && s.err < 6 ? 2 : 1; };
  const api = { FRUITS, CACTUS, STAR, ICE, PHASES, MODES, TRAILS, trails, create, slice, step, resize, stars, info };
  if (typeof module !== 'undefined') module.exports = api; else g.CortaCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
