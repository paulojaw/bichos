// Quebra-blocos: física e regras puras (sem DOM), testáveis no Node.
(function (g) {
  const W = 360, BW = 38, BH = 19, X0 = 9, Y0 = 34;
  // letras = 1 golpe (cores) · 2,3 = resistentes · # = aço · * = explosivo · ? = sempre solta poder
  // m = fileiras que andam { fileira: velocidade }
  const L = (rows, m) => ({ rows: rows.split('/'), m: m || {} });
  const LEVELS = [
    L('rrrr?rrrr/ooooooooo/yy?yyy?yy/ggggggggg/bbbbbbbbb'),
    L('p.p.p.p.p/.b.b.b.b./g.g.?.g.g/.y.y.y.y./o.o.o.o.o/.r.r?r.r./2.2.2.2.2'),
    L('....y..../...y?y.../..ooooo../..o2*2o../.rrrrrrr./.r2r?r2r./222222222'),
    L('..g...g../...g.g.../..ggggg../.gg?g?gg./ggggggggg/g.ggggg.g/g.g...g.g/...g.g...'),
    L('b.b.b.b.b/b.b.b.b.b/b.b?b?b.b/2.2.2.2.2/#.#.*.#.#/p.p.p.p.p/p.p.p.p.p'),
    { boss: 0, rows: '........./........./........./........./........./........./2.2.2.2.2/.y.y?y.y.'.split('/'), m: {} },
    L('.yyyyyyy./yyyyyyyyy/yy3yyy3yy/yyyy?yyyy/y2yyyyy2y/yy22222yy/.yyyyyyy./...***...'),
    L('#.22222.#/#.2ooo2.#/#.2o?o2.#/#.2o*o2.#/#.22222.#/........./rrrrrrrrr/r?rrrrr?r'),
    L('gg*ggg*gg/g*ggggg*g/ggg*?*ggg/2g*ggg*g2/22*222*22/ggggggggg'),
    L('3......../r3......./or3....../yor3...../gyor3..../bgyor3.../pbgyor3../?pbgyor3./2222222?3'),
    L('.bbbbbbb./........./.p?ppp?p./........./.22*2*22./........./.ooooooo.', { 0: 1, 2: -1.3, 4: 1.6, 6: -1 }),
    { boss: 1, rows: '........./........./........./........./........./........./.g.g.g.g./3.2.*.2.3'.split('/'), m: {} },
    L('....w..../...www.../...wbw.../...wbw.../..rwwwr../.rrw?wrr./.r.www.r./...o*o.../..yo?oy../...y.y...'),
    L('.p.....p./..ppppp../.p2ppp2p./ppppppppp/p.p?.?p.p/........./.g.....g./..ggggg../.g3ggg3g./ggggggggg', { 0: 0 }),
    L('..bbbb..b/.bbbbbbbb/b3bb?bbb./bbbbbbbbb/.b22222bb/..bbbb..b/........./#.#.*.#.#'),
    L('2222#2222/2..?#?..2/2.##.##.2/2.#ooo#.2/2...*...2/2.#ooo#.2/2.##.##.2/2..?.?..2/222...222'),
    L('.wwwwwww./wwwwwwwww/w##www##w/w#?www?#w/wwww2wwww/.www3www./..w*w*w../..w2w2w../...www...'),
    { boss: 2, rows: '........./........./........./........./........./........./#...*...#/.2.2?2.2./3.3.3.3.3'.split('/'), m: {} },
    L('3.3.3.3.3/333333333/2o2o?o2o2/2222*2222/2#22222#2/2222.2222/22?...?22/333...333'),
    L('..33333../.3.....3./3.22222.3/3.2.?.2.3/3.2?*?2.3/3.2...2.3/3.22222.3/.3.....3./..33333..'),
    L('*2*2*2*2*/2#2#?#2#2/*2*2*2*2*/2?2#2#2?2/*2*2*2*2*/........./3#3.3.3#3'),
    L('gggggggg./.......g./.gggggg?g/.g......./.g?gggggg/........g/33333333g/3......../3222222*2'),
    L('.3333333./........./.2*2?2*2./........./.#.#.#.#./........./.2?222?2./........./.3333333.', { 0: 2, 2: -2.2, 4: 1.4, 6: 2.4, 8: -2 }),
    { boss: 3, rows: '........./........./........./........./........./........./.3.3.3.3./*.2?2?2.*/#.#...#.#'.split('/'), m: {} },
    L('3...3...3/33.333.33/33?3*3?33/333333333/3r3b3g3p3/333333333/222222222/........./#..#.#..#'),
    L('..#...#../..33333../.3#333#3./.33?3?33./.3#####3./..33*33../222222222/2.2?2?2.2/2.22222.2/..33.33..'),
    L('#2.....2#/3#2?.?2#3/.3#2.2#3./..3#2#3../...3*3.../..2#3#2../.2#3.3#2./2#3?.?3#2/#2.....2#'),
    L('333333333/3*33?33*3/333333333/33*333*33/333333333/3?33*33?3/333333333/222222222'),
    L('.333#333./.3?3#3?3./........./.3*333*3./........./.#33333#./........./.33?3?33./........./.2*222*2.', { 3: 2.2, 5: -1.8, 7: 2.6, 9: -2.4 }),
    { boss: 4, rows: '........./........./........./........./........./........./3.3.3.3.3/.*.3?3.*./3.3.3.3.3'.split('/'), m: {} }
  ];
  const GOOD = [['multi', 5], ['big', 4], ['laser', 4], ['fire', 3], ['magnet', 2], ['slow', 2], ['shield', 3], ['life', 1]], BAD = [['small', 2], ['fast', 2]];
  // 0 Iniciante, 1 Fácil, 2 Médio, 3 Difícil. soft = simplifica a própria fase.
  const MODES = [{ speed: 160, pad: 132, lives: 7, drop: .3, bad: 0, zap: 4, boss: .35, grow: .05, soft: 2, guard: true }, { speed: 238, pad: 92, lives: 4, drop: .22, bad: 0, zap: 7, boss: .7, grow: .18, soft: 1 }, { speed: 305, pad: 74, lives: 3, drop: .17, bad: .15, zap: 10, boss: 1, grow: .3 }, { speed: 365, pad: 60, lives: 3, drop: .13, bad: .33, zap: 16, boss: 1.5, grow: .45 }];
  const pick = (list, r) => { let n = r() * list.reduce((a, b) => a + b[1], 0); for (const [k, w] of list) if ((n -= w) < 0) return k; return list[0][0]; };
  const isBoss = l => l % 6 === 5;

  function create(level, mode, H, r = Math.random, mercy = false) {
    const M = MODES[mode], idx = level < LEVELS.length ? level : isBoss(level) ? 5 + 6 * (Math.floor(level / 6) % 5) : 12 + (level * 7) % 17;
    let def = LEVELS[idx]; if (!isBoss(level) && def.boss !== undefined) def = LEVELS[idx - 1];
    const extra = level >= LEVELS.length ? 1 : 0, tall = Math.min(1, H / 640), low = M.soft && def.boss === undefined ? Math.max(0, Math.min(70, H - 570)) : 0; // tela baixa: bola mais lenta e blocos no alto, para dar o mesmo tempo de reagir; // blocos mais perto: menos espera entre acertos
    const s = { level, mode, M, H, r, t: 0, bricks: [], drops: [], lasers: [], shots: [], balls: [], ev: [], fx: {}, lives: M.lives, lost: 0, combo: 0, sinceHit: 0, over: null,
      speed: tall * Math.min(M.speed * 1.45, M.speed * (1 + Math.min(level, 30) * .008)), pad: { x: W / 2, y: H - 46, w: M.pad, h: 13 } };
    def.rows.forEach((row, j) => [...row].forEach((c, i) => { if (c === '.') return; if (M.soft === 2 && c === '#') c = '2';
      const hp = Math.max(1, (c === '2' ? 2 + extra : c === '3' ? 3 + extra : 1) - (M.soft === 2 ? (c === '3' ? 1 + extra : 1) : M.soft === 1 && c === '3' ? 1 : 0));
      s.bricks.push({ x: X0 + i * BW, x0: X0 + i * BW, y: Y0 + low + j * BH, w: BW, h: BH, c, hp: c === '#' ? Infinity : hp, max: hp, on: true, m: (def.m[j] || 0) * (M.soft === 2 ? 0 : M.soft === 1 ? .6 : 1) }); }));
    if (def.boss !== undefined) { const hp = Math.round((14 + def.boss * 6) * M.boss * (1 + extra * .4)); s.boss = { k: def.boss, x: W / 2, y: 84, r: 42, hp, max: hp, shot: 2.5, hit: 0, tp: 6, spawn: 9 }; }
    if (mercy) { s.shield = true; s.fx.big = 20; }
    serve(s); return s;
  }
  function serve(s) { s.balls = (s.M.soft ? [-13, 13] : [0]).map(q => ({ x: s.pad.x + q, y: s.pad.y - 7, vx: 0, vy: 0, r: 6, stuck: q, pt: 0 })); s.waiting = true; if (s.M.guard) s.shield = true; }
  const padW = s => s.pad.w * (s.fx.big > 0 ? 1.55 : 1) * (s.fx.small > 0 ? .6 : 1);
  const curSpeed = s => s.speed * (1 + s.M.grow * Math.min(1, s.t / 90)) * (s.fx.slow > 0 ? .68 : 1) * (s.fx.fast > 0 ? 1.25 : 1);
  function launch(s) { let any = false; for (const b of s.balls) if (b.stuck !== null) { any = true; const a = b.stuck / 40 + (s.r() - .5) * .3; b.vx = Math.sin(a); b.vy = -Math.cos(a); b.stuck = null; b.pt = 0; } s.waiting = false; return any; }

  function dropFrom(s, b, sure) { if (!sure && s.r() > s.M.drop) return; if (s.drops.length > 3) return;
    const bad = !sure && s.r() < s.M.bad; s.drops.push({ x: b.x + b.w / 2, y: b.y + b.h / 2, k: pick(bad ? BAD : GOOD, s.r), bad }); }
  function damage(s, b, n = 1) {
    if (!b.on) return; if (b.c === '#') { s.ev.push(['tink', b]); return; }
    b.hp -= n; s.sinceHit = 0; if (b.hp > 0) { s.ev.push(['crack', b]); return; }
    b.on = false; s.combo++; s.ev.push(['break', b, s.combo]); dropFrom(s, b, b.c === '?');
    if (b.c === '*') { s.ev.push(['boom', b]); for (const o of s.bricks) if (o.on && Math.abs(o.x - b.x) < BW * 1.6 && Math.abs(o.y - b.y) < BH * 1.6) damage(s, o, 3); if (s.boss && Math.hypot(s.boss.x - b.x, s.boss.y - b.y) < 110) hitBoss(s, 2, true); }
  }
  function hitBoss(s, n, force) { const B = s.boss; if (!B || B.hp <= 0 || (B.hit > 0 && !force)) return; B.hp -= n; B.hit = .14; s.sinceHit = 0; s.ev.push(['boss', B]); if (B.hp <= 0) { s.over = 'win'; s.ev.push(['bossdead', B]); } }
  function power(s, k) {
    s.ev.push(['power', k]); const F = s.fx;
    if (k === 'multi') { const add = []; for (const b of s.balls) for (const d of [-.45, .45]) if (s.balls.length + add.length < 9) { const a = b.stuck !== null ? d : Math.atan2(b.vx, -b.vy) + d; add.push({ ...b, vx: Math.sin(a), vy: -Math.cos(a), stuck: null }); } s.balls.push(...add); if (add.length) s.waiting = s.balls.every(b => b.stuck !== null); }
    else if (k === 'life') { if (s.lives < 7) s.lives++; else s.shield = true; } else if (k === 'shield') s.shield = true;
    else if (k === 'big') { F.big = 14; F.small = 0; } else if (k === 'small') { F.small = 9; F.big = 0; }
    else if (k === 'slow') { F.slow = 9; F.fast = 0; } else if (k === 'fast') { F.fast = 8; F.slow = 0; }
    else F[k] = { laser: 8, fire: 6, magnet: 11 }[k];
  }
  // Evita bola presa em ângulo quase horizontal ou vertical.
  function tidy(b) { const n = Math.hypot(b.vx, b.vy) || 1; b.vx /= n; b.vy /= n; if (Math.abs(b.vy) < .24) { b.vy = b.vy < 0 ? -.24 : .24; b.vx = Math.sign(b.vx || 1) * .97; } }
  function moveBall(s, b, d) {
    b.x += b.vx * d; b.y += b.vy * d;
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx); } if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx); }
    if (b.y < b.r) { b.y = b.r; b.vy = Math.abs(b.vy); }
    const p = s.pad, w = padW(s);
    if (b.vy > 0 && b.y + b.r >= p.y && b.y - b.r < p.y + p.h && b.x > p.x - w / 2 - b.r && b.x < p.x + w / 2 + b.r) {
      const k = Math.max(-1, Math.min(1, (b.x - p.x) / (w / 2))), a = k * 1.05; b.y = p.y - b.r; b.vx = Math.sin(a); b.vy = -Math.cos(a); b.pt = 0; s.combo = 0; s.ev.push(['pad', b]);
      if (s.fx.magnet > 0) { b.stuck = Math.max(-w / 2, Math.min(w / 2, b.x - p.x)); b.hold = 1.6; return; }
    }
    if (s.shield && b.vy > 0 && b.y + b.r > s.H - 14) { b.y = s.H - 14 - b.r; b.vy = -Math.abs(b.vy); s.shield = false; s.ev.push(['shield', b]); }
    const fire = s.fx.fire > 0;
    for (const o of s.bricks) { if (!o.on || b.y + b.r < o.y || b.y - b.r > o.y + o.h || b.x + b.r < o.x || b.x - b.r > o.x + o.w) continue;
      const nx = Math.max(o.x, Math.min(b.x, o.x + o.w)), ny = Math.max(o.y, Math.min(b.y, o.y + o.h)), dx = b.x - nx, dy = b.y - ny; if (dx * dx + dy * dy > b.r * b.r) continue;
      if (fire && o.c !== '#') { damage(s, o, 3); continue; }
      const px = Math.min(b.x + b.r - o.x, o.x + o.w - b.x + b.r), py = Math.min(b.y + b.r - o.y, o.y + o.h - b.y + b.r);
      if (px < py) { const L = b.x < o.x + o.w / 2; b.x += L ? -px : px; b.vx = (L ? -1 : 1) * Math.abs(b.vx); } else { const T = b.y < o.y + o.h / 2; b.y += T ? -py : py; b.vy = (T ? -1 : 1) * Math.abs(b.vy); }
      damage(s, o, s.t > 75 ? 2 : 1); break; } // bola turbinada: evita fase arrastada
    const B = s.boss; if (B && B.hp > 0) { const dx = b.x - B.x, dy = b.y - B.y, q = Math.hypot(dx, dy); if (q < B.r + b.r) { const nx = dx / (q || 1), ny = dy / (q || 1), v = b.vx * nx + b.vy * ny; if (v < 0) { b.vx -= 2 * v * nx; b.vy -= 2 * v * ny; } b.x = B.x + nx * (B.r + b.r + .5); b.y = B.y + ny * (B.r + b.r + .5); tidy(b); hitBoss(s, fire ? 2 : 1); } }
    b.x = Math.max(b.r, Math.min(W - b.r, b.x)); b.y = Math.max(b.r, b.y); // blocos móveis e chefes podem empurrar
  }
  function boss(s, dt) {
    const B = s.boss; if (!B || B.hp <= 0) return; const rage = B.hp < B.max * .4 ? 1.5 : 1, q = s.M.boss; B.hit -= dt; B.t = (B.t || 0) + dt * rage; B.rage = rage > 1;
    B.x = W / 2 + Math.sin(B.t * (.7 + B.k * .1)) * (W / 2 - B.r - 8); B.y = 84 + Math.sin(B.t * 1.7) * (B.k > 1 ? 24 : 10);
    if (s.waiting) return; // chefão só ataca com a bola em jogo
    if ((B.shot -= dt * rage) < 0) { B.shot = (2.9 - B.k * .25) / Math.sqrt(q); const n = B.k >= 3 ? 3 : B.k >= 1 && rage > 1 ? 2 : 1;
      for (let i = 0; i < n; i++) { const a = Math.atan2(s.pad.x - B.x, s.pad.y - B.y) + (i - (n - 1) / 2) * .32; s.shots.push({ x: B.x, y: B.y + B.r, vx: Math.sin(a) * 150 * Math.sqrt(q), vy: Math.cos(a) * 150 * Math.sqrt(q) }); } s.ev.push(['shoot', B]); }
    // chefões mais avançados reconstroem a barreira
    if (B.k >= 2 && (B.spawn -= dt) < 0) { B.spawn = 9 / q; const dead = s.bricks.filter(b => !b.on && b.c !== '*' && b.c !== '?' && !s.balls.some(p => Math.abs(p.x - b.x - 19) < 34 && Math.abs(p.y - b.y - 10) < 26)); const b = dead[Math.floor(s.r() * dead.length)]; if (b) { b.on = true; b.hp = b.max; s.ev.push(['spawn', b]); } }
  }
  function step(s, dt) {
    if (s.over) return; const p = s.pad, w = padW(s); p.x = Math.max(w / 2 * .7, Math.min(W - w / 2 * .7, p.x));
    for (const k in s.fx) if (s.fx[k] > 0) s.fx[k] -= dt;
    for (const b of s.bricks) if (b.m) b.x = b.x0 + Math.sin(s.t * b.m) * (BW - 2);
    s.t += s.waiting ? 0 : dt; if (!s.waiting) s.sinceHit += dt; boss(s, dt);
    const v = curSpeed(s), n = Math.max(1, Math.ceil(v * dt / 4));
    for (const b of s.balls) { if (b.stuck !== null) { b.x = Math.max(b.r, Math.min(W - b.r, p.x + b.stuck)); b.y = p.y - b.r; if (!s.waiting && (b.hold -= dt) < 0) { const a = b.stuck / (w / 2) * 1.05; b.vx = Math.sin(a); b.vy = -Math.cos(a); b.stuck = null; } continue; }
      b.pt += dt; if (b.pt > 9) { b.pt = 5; const a = Math.atan2(p.x - b.x, p.y - b.y) + (s.r() - .5) * .8; b.vx = Math.sin(a); b.vy = Math.cos(a); }
      for (let i = 0; i < n && b.stuck === null && !s.over; i++) moveBall(s, b, v * dt / n); tidy(b); }
    s.balls = s.balls.filter(b => b.y < s.H + 20);
    if (s.fx.laser > 0 && !s.waiting && (s.gun = (s.gun || 0) - dt) < 0) { s.gun = .34; for (const q of [-1, 1]) s.lasers.push({ x: p.x + q * (w / 2 - 6), y: p.y }); }
    for (const l of s.lasers) { l.y -= 520 * dt; const o = s.bricks.find(o => o.on && l.x > o.x && l.x < o.x + o.w && l.y > o.y - 5 && l.y < o.y + o.h + 5); if (o) { l.y = -99; damage(s, o); } else if (s.boss && Math.hypot(l.x - s.boss.x, l.y - s.boss.y) < s.boss.r) { l.y = -99; hitBoss(s, .34, true); } }
    s.lasers = s.lasers.filter(l => l.y > -10);
    for (const d of s.drops) { d.y += (s.mode <= 1 ? 90 : 125) * dt; if (d.y > p.y - 12 && d.y < p.y + p.h + 12 && Math.abs(d.x - p.x) < w / 2 + 14) { d.y = 9999; power(s, d.k); } }
    s.drops = s.drops.filter(d => d.y < s.H + 20);
    for (const q of s.shots) { q.x += q.vx * dt; q.y += q.vy * dt; if (q.y > p.y - 7 && q.y < p.y + p.h && Math.abs(q.x - p.x) < w / 2 + 6) { q.y = 9999; s.fx.small = s.mode <= 1 ? 2 : 5; s.fx.big = 0; s.ev.push(['hurt', p]); } }
    s.shots = s.shots.filter(q => q.y < s.H + 20);
    const left = s.bricks.filter(b => b.on && b.c !== '#');
    // Ajuda: se nada é atingido por muito tempo, cai um raio. Garante que toda fase acaba.
    const slow = s.M.soft && left.length <= 3 ? 2.5 : s.M.zap * (left.length > 8 ? 1.5 : 1);
    if (s.boss && s.M.soft && s.boss.hp > 1 && s.sinceHit > 8) { s.ev.push(['zap', s.boss]); hitBoss(s, 1, true); }
    if (!s.boss && left.length && s.sinceHit > slow) { s.sinceHit = slow === 2.5 ? 0 : s.M.zap * .5; const b = left[Math.floor(s.r() * left.length)]; s.ev.push(['zap', b]); damage(s, b, 1); }
    if (!s.boss && !s.bricks.some(b => b.on && b.c !== '#')) { s.over = 'win'; return; }
    if (!s.over && !s.balls.length) { s.lives--; s.lost++; s.combo = 0; s.fx = {}; s.drops = []; s.lasers = []; s.shots = []; s.ev.push(['lost']); if (s.lives <= 0) s.over = 'lose'; else serve(s); }
  }
  // Fase pela metade: guarda blocos, chefão e vidas. A bola volta parada na barra, para ninguém ser pego de surpresa.
  const pack = s => ({ b: s.bricks.map(b => !b.on ? 0 : b.c === '#' ? -1 : b.hp), n: s.lives, l: s.lost, t: Math.round(s.t), h: s.shield ? 1 : 0, ...(s.boss ? { B: Math.round(s.boss.hp * 100) / 100 } : {}) });
  const touched = s => !s.over && (s.lost > 0 || s.bricks.some(b => !b.on || b.hp < b.max) || !!s.boss && s.boss.hp < s.boss.max);
  function restore(s, q) {
    if (!q || !Array.isArray(q.b) || q.b.length !== s.bricks.length || !(q.n > 0) || s.boss && !(q.B > 0)) return false;
    s.bricks.forEach((b, i) => { const v = q.b[i]; b.on = v !== 0; if (v > 0) b.hp = Math.min(b.max, v); }); s.lives = Math.min(7, q.n); s.lost = q.l || 0; s.t = q.t || 0; s.fx = {}; if (s.boss) s.boss.hp = Math.min(s.boss.max, q.B); serve(s); s.shield = !!q.h || !!s.M.guard; return true;
  }
  const api = { pack, touched, restore, W, BW, BH, LEVELS, MODES, isBoss, create, launch, step, padW };
  if (typeof module !== 'undefined') module.exports = api; else g.BlocosCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
