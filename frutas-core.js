// Juntar frutas: física e regras puras (sem DOM), testáveis no Node.
(function (g) {
  const W = 360, LINE = 84, R = [15, 20, 26, 32, 39, 47, 56, 66, 77, 89, 102], TOP = R.length - 1, h = 1 / 240, G = 1500;
  // 0 Iniciante, 1 Fácil, 2 Médio, 3 Difícil. save = quantas vezes o bicho come frutas quando a caixa enche.
  const MODES = [{ size: .84, kinds: 3, save: Infinity, charge: 9 }, { size: .92, kinds: 4, save: 2, charge: 12 }, { size: 1, kinds: 5, save: 1, charge: 15 }, { size: 1.06, kinds: 5, save: 0, charge: 20 }];
  const rad = (s, k) => (k < 0 ? 22 : R[k]) * s.M.size;
  function pick(s) { const n = s.M.kinds; return { k: Math.min(Math.floor(s.r() * n), Math.floor(s.r() * (n + 1))) }; }
  function create(mode, H, r = Math.random, d = null) {
    const s = { mode, M: MODES[mode], H, r, t: 0, acc: 0, balls: [], score: 0, cd: 0, merges: 0, charge: 0, combo: 0, comboT: 0, best: 0, saves: MODES[mode].save, over: false, danger: 0, ev: [], id: 1, drops: 0 };
    if (d) { Object.assign(s, { H: d.H, score: d.score, charge: d.charge, best: d.best, saves: mode ? d.saves : Infinity, cur: d.cur, next: d.next, drops: d.drops || 0 }); for (const [k, x, y, a, sp] of d.balls) { const b = ball(s, k, x, y, a); if (k < 0) b.sp = sp || 'wild'; s.balls.push(b); } }
    else { s.cur = pick(s); s.next = pick(s); } return s;
  }
  const pack = s => ({ H: s.H, score: s.score, charge: s.charge, best: s.best, saves: s.mode ? s.saves : 0, cur: s.cur, next: s.next, drops: s.drops, balls: s.balls.map(b => [b.k, Math.round(b.x * 10) / 10, Math.round(b.y * 10) / 10, Math.round(b.a * 100) / 100, ...(b.k < 0 ? [b.sp] : [])]) });
  function ball(s, k, x, y, a = 0) { const R = rad(s, k); return { id: s.id++, k, x, y, px: x, py: y, vx: 0, vy: 0, r: R, R, a, age: 9, up: 0, hit: 0 }; }
  const aim = (s, x) => { const q = rad(s, s.cur.k); return Math.max(q + 1, Math.min(W - q - 1, x)); };
  function drop(s, x) {
    if (s.over || s.cd > 0) return false; const b = ball(s, s.cur.k, aim(s, x) + (s.r() - .5) * .4, LINE - 44); b.age = 0; b.vy = 120; b.sp = s.cur.sp; s.balls.push(b); s.cur = s.next; s.drops++;
    if (s.charge >= s.M.charge) { s.charge = 0; s.next = { k: -1, sp: s.r() < .6 ? 'wild' : 'bomb' }; s.ev.push(['special', s.next.sp]); } else s.next = pick(s);
    s.cd = .5; s.ev.push(['drop', b]); return true;
  }
  function join(s, a, b, k) { // duas iguais viram a próxima; duas melancias viram prêmio
    a.dead = b.dead = true; s.merges++; s.charge++; s.combo = s.comboT > 0 ? s.combo + 1 : 1; s.comboT = 1.1; const big = a.R > b.R ? a : b, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    if (k > TOP) { s.score += 200; s.ev.push(['super', { x, y }]); return; }
    const n = ball(s, k, x, y, big.a); n.r = big.r; n.age = 1; n.vx = (a.vx + b.vx) / 2; n.vy = Math.min(0, (a.vy + b.vy) / 2) - 40; n.up = 0; s.balls.push(n);
    const pts = (k + 1) * (k + 2) / 2 * Math.min(5, s.combo); s.score += pts; const fresh = k > s.best; s.best = Math.max(s.best, k); s.ev.push(['join', n, s.combo, pts, fresh]);
  }
  function touch(s, a, b) {
    if (a.dead || b.dead) return; if (a.k < 0 && b.k < 0) return;
    if (a.k < 0 || b.k < 0) { const q = a.k < 0 ? a : b, o = q === a ? b : a; if (q.sp === 'bomb') return boom(s, q); return join(s, q, o, o.k + 1); }
    if (a.k === b.k && a.r > a.R * .8 && b.r > b.R * .8) join(s, a, b, a.k + 1);
  }
  function boom(s, q) { q.dead = true; for (const b of s.balls) if (!b.dead && b.k >= 0 && b.k <= 6 && Math.hypot(b.x - q.x, b.y - q.y) < 78 + b.r) { b.dead = true; s.score += b.k + 1; s.ev.push(['pop', b]); } s.ev.push(['boom', q]); }
  function rescue(s) { // o bicho come as frutas pequenas e o jogo continua
    const l = s.balls.filter(b => !b.dead).sort((a, b) => a.k - b.k || a.y - b.y), n = Math.ceil(l.length * .55); l.forEach((b, i) => { if (i < n || b.y - b.r < LINE) { b.dead = true; s.ev.push(['eat', b]); } b.up = 0; }); s.saves--; s.danger = 0; s.cd = 1.2; s.ev.push(['rescue']);
  }
  function sub(s) {
    const B = s.balls, n = B.length, vmax = 1100;
    for (const b of B) { b.vy += G * h; b.px = b.x; b.py = b.y; b.x += b.vx * h; b.y += b.vy * h; b.age += h; if (b.r < b.R) b.r = Math.min(b.R, b.r + b.R * 3.2 * h); b.on = false; }
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < n; i++) { const a = B[i]; if (a.dead) continue;
        for (let j = i + 1; j < n; j++) { const b = B[j]; if (b.dead) continue; const dx = b.x - a.x, dy = b.y - a.y, m = a.r + b.r; if (dx > m || dx < -m || dy > m || dy < -m) continue; const d2 = dx * dx + dy * dy; if (d2 >= m * m) continue;
          if (it === 0) { const was = a.dead; touch(s, a, b); if (a.dead || b.dead) { if (a.dead) break; continue; } }
          const d = Math.sqrt(d2) || .01, wa = 1 / (a.R * a.R), wb = 1 / (b.R * b.R), q = Math.min(m - d, 1.6) * .8 / (wa + wb), nx = dx / d, ny = dy / d; a.x -= nx * q * wa; a.y -= ny * q * wa; b.x += nx * q * wb; b.y += ny * q * wb; a.on = b.on = true; } }
      for (const b of B) { if (b.x < b.r) b.x = b.r; else if (b.x > W - b.r) b.x = W - b.r; if (b.y > s.H - b.r) { b.y = s.H - b.r; b.on = true; } } }
    for (const b of B) { let vx = (b.x - b.px) / h, vy = (b.y - b.py) / h; if (b.on) { if (b.vy > 260 && !b.hit) { b.hit = .22; } if (b.sp === 'bomb') boom(s, b); vx *= .994; vy *= .994; if (Math.abs(vx) < 3) vx *= .8; } b.vx = Math.max(-vmax, Math.min(vmax, vx)); b.vy = Math.max(-vmax, Math.min(vmax, vy)); b.a += b.vx * h / b.r * (b.on ? 1 : .3); if (b.hit > 0) b.hit = Math.max(0, b.hit - h); }
    if (B.some(b => b.dead)) s.balls = B.concat(s.balls.slice(n)).filter((b, i, l) => !b.dead && l.indexOf(b) === i);
  }
  function step(s, dt) {
    if (s.over) return; s.t += dt; s.cd -= dt; if ((s.comboT -= dt) < 0) s.combo = 0; s.acc += dt; while (s.acc >= h) { s.acc -= h; sub(s); }
    s.danger = 0; for (const b of s.balls) { if (b.k >= 0 && b.age > 1 && b.y - b.r < LINE && Math.abs(b.vy) < 160) b.up += dt; else b.up = Math.max(0, b.up - dt * 2); s.danger = Math.max(s.danger, b.up / 2.2); }
    if (s.danger >= 1) { if (s.saves > 0) rescue(s); else { s.over = true; s.ev.push(['over']); } }
  }
  const api = { W, LINE, R, TOP, MODES, rad, create, pack, drop, step, aim };
  if (typeof module !== 'undefined') module.exports = api; else g.FrutasCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
