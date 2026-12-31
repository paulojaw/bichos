// Trem: regras puras (sem DOM). Fase: w, h, b (obstáculos), t (pares de túnel), g (trens: s início, e estação, c bichos), n (menor número de trilhos), p (solução).
(function (g) {
  const PHASES = 30, SPARE = [99, 99, 2, 0]; // trilhos a mais do que o mínimo; 99 = sem limite
  const LOCOS = [0, 12, 30, 55, 90, 135, 190, 260], locos = n => LOCOS.filter(t => n >= t).length;
  const spare = (m, ph) => m === 2 && ph < 10 ? (ph < 5 ? 6 : 4) : m === 2 && ph >= 15 ? 1 : m === 3 && ph < 10 ? 1 : SPARE[m];
  const near = (L, a, b) => { const w = L.w, d = Math.abs(a - b); return d === w || d === 1 && Math.floor(a / w) === Math.floor(b / w); };
  const around = (L, a) => [a - L.w, a + L.w, a - 1, a + 1].filter(b => b >= 0 && b < L.w * L.h && near(L, a, b));
  const pair = (L, c) => { for (const [a, b] of L.t) { if (a === c) return b; if (b === c) return a; } return -1; };
  const cost = (L, k, c) => c === L.g[k].e || pair(L, c) >= 0 ? 0 : 1;
  // célula que este trem nunca pode usar
  const shut = (L, k, c) => L.b.includes(c) || L.g.some((q, i) => q.s === c || i !== k && (q.e === c || q.c.includes(c)));
  const create = (L, limit = Infinity) => ({ L, limit, p: L.g.map(q => [q.s]) });
  const used = s => s.p.reduce((n, P, k) => n + P.slice(1).reduce((m, c) => m + cost(s.L, k, c), 0), 0);
  function step(s, k, c) { // 'add' | 'back' | 'few' | ''
    const L = s.L, P = s.p[k], tip = P[P.length - 1];
    if (P.length > 1 && c === P[P.length - 2]) { P.pop(); if (pair(L, c) === tip) P.pop(); return 'back'; }
    if (tip === L.g[k].e || !near(L, tip, c) || shut(L, k, c) || s.p.some(q => q.includes(c))) return '';
    if (used(s) + cost(L, k, c) > s.limit) return 'few'; P.push(c); const o = pair(L, c); if (o >= 0) P.push(o); return 'add';
  }
  const cut = (s, k, c) => { const i = s.p[k].indexOf(c); if (i < 0) return; s.p[k].length = i + 1; const P = s.p[k], o = pair(s.L, c); if (o >= 0 && P[P.length - 2] !== o) P.push(o); };
  // Refaz os trilhos guardados passo a passo: só entra o que ainda vale nas regras.
  function restore(s, p) { if (!Array.isArray(p)) return; s.p.forEach((P, k) => (p[k] || []).slice(1).every(c => c === P[P.length - 1] || step(s, k, c) === 'add')); }
  const arrived = (s, k) => s.p[k][s.p[k].length - 1] === s.L.g[k].e, missing = (s, k) => s.L.g[k].c.filter(c => !s.p[k].includes(c));
  const won = s => s.p.every((_, k) => arrived(s, k) && !missing(s, k).length);
  // Dica: continua o caminho da criança. Só propõe tirar trilho quando dali não dá mais para chegar, e o mínimo possível.
  function hint(s) { if (won(s)) return null; const copy = () => ({ L: s.L, limit: s.limit, p: s.p.map(P => P.slice()) }), t0 = Date.now();
    const go = (q, ck) => { const r = solve(s.L, Math.min(60, s.limit - used(q)), 6e3, q.p); if (!r) return null; let k = ck; if (k < 0 || !r.p[k].length) k = r.p.findIndex(e => e.length); return k < 0 ? null : { k, keep: q.p[k].length, show: r.p[k].slice(0, 5), out: s.p[k].slice(q.p[k].length) }; };
    let h = go(copy(), -1); if (h) return h; const most = Math.max(...s.p.map(P => P.length));
    for (let j = 1; j < most && Date.now() - t0 < 250; j++) for (let k = 0; k < s.p.length; k++) { if (s.p[k].length <= j) continue; const q = copy(); cut(q, k, s.p[k][s.p[k].length - 1 - j]); if (q.p[k].length === s.p[k].length) continue; if (h = go(q, k)) return h; }
    return plain(s); }
  function plain(s) { let best = null; // último recurso: a solução da fase. Primeiro volta quem saiu dela; só mostra casas livres agora
    s.p.forEach((P, k) => { const Q = s.L.p[k]; let i = 0; while (i < P.length && i < Q.length && P[i] === Q[i]) i++; if (i >= Q.length && i >= P.length || best && (best.out.length || i >= P.length)) return; best = { k, keep: Math.max(1, i), show: Q.slice(i, i + 5), out: P.slice(i) }; });
    if (!best) return null; const q = { L: s.L, limit: s.limit, p: s.p.map(P => P.slice()) }, k = best.k; if (best.out.length) cut(q, k, q.p[k][best.keep - 1]);
    const ok = []; for (const c of best.show) { if (q.p[k][q.p[k].length - 1] !== c && step(q, k, c) !== 'add') break; ok.push(c); } best.show = ok; return best; }
  function stars(s, m, tips) { const x = used(s) - s.L.n, q = x <= (m < 2 ? Math.max(2, Math.ceil(s.L.n * .3)) : 0) ? 3 : 2; return Math.max(1, q - (tips > 3 ? 1 : 0)); }

  // menor solução: busca em profundidade com limite crescente e estimativa que nunca exagera
  function solve(L, cap = 60, budget = 4e5, from = null) { // from: trilhos já postos; devolve só o que falta
    const N = L.w * L.h, T = L.g.map((q, k) => { const ok = c => !shut(L, k, c); const nx = Array.from({ length: N }, (_, a) => around(L, a).filter(ok).map(c => { const o = pair(L, c); return [c, o >= 0 ? o : c, cost(L, k, c)]; }));
      const pts = [...q.c, q.e], D = pts.map(t => { const d = Array(N).fill(1e3); d[t] = 0; for (let ch = 1; ch;) { ch = 0; for (let a = 0; a < N; a++) for (const [, to, w] of nx[a]) if (d[to] + w < d[a]) { d[a] = d[to] + w; ch = 1; } } return d; });
      const m = q.c.length, memo = new Map(), rem = (a, mask) => { if (!mask) return D[m][a]; const key = a * 64 + mask; if (memo.has(key)) return memo.get(key); let b = 1e3; for (let i = 0; i < m; i++) if (mask >> i & 1) b = Math.min(b, D[i][a] + rem(q.c[i], mask & ~(1 << i))); memo.set(key, b); return b; }; const F = from && from[k], full = q.c.reduce((a, c, i) => F && F.includes(c) ? a : a | 1 << i, 0); return { nx, rem, full, q, s: F ? F[F.length - 1] : q.s }; });
    const base = T.map(t => t.rem(t.s, t.full)), tail = T.map((_, k) => base.slice(k + 1).reduce((a, b) => a + b, 0)), seen = new Uint8Array(N); let nodes = 0;
    for (let lim = base.reduce((a, b) => a + b, 0); lim <= cap; lim++) { const out = T.map(t => from ? [] : [t.q.s]); seen.fill(0); if (from) for (const P of from) for (const c of P) seen[c] = 1;
      const go = (k, a, mask, left) => { if (++nodes > budget) return false; const t = T[k]; if (a === t.q.e) { if (mask) return false; return k + 1 === T.length || go(k + 1, T[k + 1].s, T[k + 1].full, left); }
        for (const [c, o, w] of t.nx[a].map(q => q).sort((x, y) => t.rem(x[1], mask) - t.rem(y[1], mask))) { if (seen[c] || seen[o] || c === t.q.e && mask) continue; const i = t.q.c.indexOf(c), m2 = i >= 0 ? mask & ~(1 << i) : mask; if (w + t.rem(o, m2) + tail[k] > left) continue; seen[c] = seen[o] = 1; out[k].push(c); if (o !== c) out[k].push(o); if (go(k, o, m2, left - w)) return true; seen[c] = seen[o] = 0; out[k].pop(); if (o !== c) out[k].pop(); } return false; };
      if (go(0, T[0].s, T[0].full, lim)) return { n: lim, p: out, nodes }; if (nodes > budget) return null; }
    return null;
  }
  // quem vai sempre ao bicho mais perto: serve para saber se a fase pede plano
  function greedy(L, limit) { const s = create(L, limit); for (let k = 0; k < L.g.length; k++) { let left = L.g[k].c.slice(); for (;;) { const goal = left.length ? left : [L.g[k].e], P = s.p[k], a = P[P.length - 1], from = new Map([[a, null]]), q = [a]; let hit = -1; while (q.length && hit < 0) { const u = q.shift(); for (const c of around(L, u)) { if (shut(L, k, c) || s.p.some(z => z.includes(c)) || c === L.g[k].e && left.length) continue; const o = pair(L, c), v = o >= 0 ? o : c; if (from.has(v)) continue; from.set(v, [u, c]); if (goal.includes(v)) { hit = v; break; } q.push(v); } } if (hit < 0) return false; const w = []; for (let v = hit; from.get(v); v = from.get(v)[0]) w.unshift(from.get(v)[1]); for (const c of w) if (step(s, k, c) !== 'add') return false; left = left.filter(c => !s.p[k].includes(c)); if (arrived(s, k)) break; } } return won(s); }
  const api = { PHASES, LOCOS, locos, spare, near, around, pair, cost, create, used, step, cut, restore, arrived, missing, won, hint, stars, solve, greedy };
  if (typeof module !== 'undefined') module.exports = api; else g.TremCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
