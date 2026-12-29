// Estacionamento: regras e solução (sem DOM), testáveis no Node. Tabuleiro 6x6; o carro A sai pela direita da linha 3.
(function (g) {
  const N = 6, ROW = 2;
  // fase = 36 letras; '.' vazio, 'A' carro da criança
  function parse(str) { const m = {}; [...str].forEach((c, i) => { if (c !== '.') (m[c] = m[c] || []).push(i); }); return Object.keys(m).sort().map(c => { const a = m[c], h = a[1] - a[0] === 1; return { c, h, n: a.length, x: a[0] % N, y: Math.floor(a[0] / N) }; }); }
  function grid(cars) { const q = new Array(36).fill(-1); cars.forEach((v, i) => { for (let j = 0; j < v.n; j++) q[(v.y + (v.h ? 0 : j)) * N + v.x + (v.h ? j : 0)] = i; }); return q; }
  // até onde o carro i pode ir para cada lado
  function range(cars, i) { const q = grid(cars), v = cars[i], at = (d) => v.h ? v.y * N + d : d * N + v.x, p = v.h ? v.x : v.y; let a = p, b = p; while (a > 0 && q[at(a - 1)] < 0) a--; while (b + v.n < N && q[at(b + v.n)] < 0) b++; return [a, b]; }
  const won = cars => { const v = cars[0]; return range(cars, 0)[1] + v.n === N; };
  // Busca em largura; estado = posição de cada carro (base 6). Devolve [carro, nova posição] do melhor lance e o total.
  function explore(cars, all) {
    const n = cars.length, pow = Array.from({ length: n }, (_, i) => 6 ** i), key0 = cars.reduce((a, v, i) => a + (v.h ? v.x : v.y) * pow[i], 0), prev = new Map([[key0, null]]); let list = [key0], depth = 0; const wins = [], occ = new Int8Array(36), pos = new Int8Array(n);
    while (list.length) { const nx = [];
      for (const key of list) { occ.fill(0); let q = key; for (let i = 0; i < n; i++) { pos[i] = q % 6; q = Math.floor(q / 6); const v = cars[i]; for (let j = 0; j < v.n; j++) occ[v.h ? v.y * N + pos[i] + j : (pos[i] + j) * N + v.x] = 1; }
        let ok = true; for (let c = pos[0] + cars[0].n; c < N; c++) if (occ[ROW * N + c]) { ok = false; break; } if (ok) { wins.push(key); if (!all) return { depth, prev, end: key, pow }; if (all === 'seed') continue; }
        for (let i = 0; i < n; i++) { const v = cars[i], cell = d => v.h ? v.y * N + d : d * N + v.x; for (let p = pos[i] - 1; p >= 0 && !occ[cell(p)]; p--) { const k = key + (p - pos[i]) * pow[i]; if (!prev.has(k)) { prev.set(k, key); nx.push(k); } } for (let p = pos[i] + 1; p + v.n <= N && !occ[cell(p + v.n - 1)]; p++) { const k = key + (p - pos[i]) * pow[i]; if (!prev.has(k)) { prev.set(k, key); nx.push(k); } } } }
      list = nx; depth++; if (all && prev.size > 60000) return { depth, prev, wins, pow, big: true }; }
    return { depth, prev, wins, pow, end: null };
  }
  function hint(cars) { const e = explore(cars); if (e.end === null || e.end === undefined) return null; let k = e.end, p = e.prev.get(k); if (p === null) return { moves: 0 }; while (e.prev.get(p) !== null) { k = p; p = e.prev.get(k); } for (let i = 0; i < cars.length; i++) { const a = Math.floor(p / e.pow[i]) % 6, b = Math.floor(k / e.pow[i]) % 6; if (a !== b) return { i, to: b, moves: e.depth }; } }
  const api = { N, ROW, parse, grid, range, won, explore, hint };
  if (typeof module !== 'undefined') module.exports = api; else g.PatioCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
