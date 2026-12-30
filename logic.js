// Regras puras do mahjong (sem DOM), testáveis no Node.
(function (g) {
  const rect = (w, h) => Array(h).fill('X'.repeat(w));
  const M = {
    r11: rect(1,1), r12: rect(1,2), r22: rect(2,2), r23: rect(2,3), r24: rect(2,4), r32: rect(3,2),
    r33: rect(3,3), r34: rect(3,4), r44: rect(4,4), r45: rect(4,5), r55: rect(5,5), r56: rect(5,6), r66: rect(6,6), r67: rect(6,7),
    tw: ['XX.XX','XX.XX','.....','XX.XX','XX.XX'], pk: ['X.X','...','X.X'], cols: rect(1,4).map(() => 'XX.XX'),
    ring: ['XXX','X.X','XXX'],
    heart: ['.X.X.','XXXXX','XXXXX','.XXX.','..X..'],
    flower: ['.XX.','XXXX','XXXX','.XX.'],
    diamond: ['..X..','.XXX.','XXXXX','.XXX.','..X..'],
    cross: ['.XXX.','XXXXX','XXXXX','XXXXX','.XXX.'],
    butterfly: ['XX.XX','XXXXX','.XXX.','XXXXX','XX.XX'],
    house: ['..X..','.XXX.','XXXXX','XXXXX','XX.XX'],
    cat: ['X...X','XXXXX','XXXXX','XXXXX','.XXX.']
  };
  // Toda fase tem pilhas. Vão de 2 a 5 camadas e de 16 a 110 peças.
  const LEVELS = [
    'r34 r22','r34 r23','r44 r32','heart r33 r11','r44 r33 r11','r45 r34',
    'r45 r34 r22','cat r44 r22','r55 r44 r33','r56 tw','house r44 r22','r56 r45 r22',
    'r56 tw pk','cross r44 r33','r66 r45 r23','r56 r44 r33 r11','r56 cols cols','r66 tw pk',
    'r67 r45 r34','r56 r45 r34 r23','r67 r56','r66 r55 r44 r33','r67 tw tw pk','r67 r56 r45',
    'r66 r55 r33','r67 r56 tw pk','r67 r56 r34 r22','r66 r55 r44 r33 r22','r67 r56 r45 r34','r67 r56 r45 r34 r23'
  ].map(s => s.split(' '));

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffle(a, r) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // x,y em meias-peças; cada peça ocupa 2x2. Camadas centralizadas entre si.
  function positions(layers) {
    const ms = layers.map(n => M[n]);
    const W = Math.max(...ms.map(m => m[0].length)), H = Math.max(...ms.map(m => m.length));
    const out = [];
    ms.forEach((m, z) => m.forEach((row, j) => [...row].forEach((c, i) => {
      if (c === 'X') out.push({ x: W - m[0].length + 2 * i, y: H - m.length + 2 * j, z });
    })));
    return out;
  }
  const covers = (a, b) => a.z > b.z && Math.abs(a.x - b.x) < 2 && Math.abs(a.y - b.y) < 2;
  const beside = (o, t, dx) => o.z === t.z && o.x === t.x + dx && Math.abs(o.y - t.y) < 2;
  // sides = regra tradicional: além de descoberta, precisa ter a esquerda ou a direita livre.
  function isFree(t, all, sides) {
    let l = false, r = false;
    for (const o of all) { if (o.gone || o === t) continue; if (covers(o, t)) return false; if (sides) { l = l || beside(o, t, -2); r = r || beside(o, t, 2); } }
    return !(l && r);
  }
  // 1 Iniciante, 4 Fácil, 2 Médio, 3 Difícil: quantas figuras diferentes e quantas parecidas (do mesmo grupo).
  function pickFaces(level, pairs, mode, groups, r) {
    const all = groups.reduce((n, q) => n + q.length, 0);
    const n = Math.min(all, pairs, mode === 1 ? 4 + Math.floor(level * .5) : mode === 4 ? 5 + Math.floor(level * .75) : mode === 2 ? 7 + level : Math.max(8, Math.ceil(pairs * .85)));
    const v = mode === 1 ? 1 : mode === 4 ? (level < 10 ? 1 : 2) : mode === 2 ? (level < 4 ? 1 : level < 14 ? 2 : 3) : (level < 4 ? 2 : level < 14 ? 3 : 5);
    const pools = shuffle(groups.map(q => shuffle(q.slice(), r)), r), out = [];
    while (out.length < n) for (const q of pools) out.push(...q.splice(0, v));
    return out.slice(0, n);
  }

  // Distribui pares na ordem inversa de uma solução: a mesa sempre tem saída.
  function deal(tiles, bag, r, sides) {
    for (let k = 0; k < 300; k++) {
      let rest = tiles.slice(); const faces = shuffle(bag.slice(), r), got = new Map();
      while (rest.length) {
        const free = rest.filter(t => isFree(t, rest, sides));
        if (free.length < 2) break;
        shuffle(free, r); const f = faces[got.size / 2];
        got.set(free[0], f); got.set(free[1], f);
        rest = rest.filter(t => t !== free[0] && t !== free[1]);
      }
      if (!rest.length) { got.forEach((f, t) => { t.face = f; }); return true; }
    }
    return false;
  }
  function layersFor(level) {
    if (level < LEVELS.length) return LEVELS[level];
    const r = rng(level * 7919); return LEVELS[10 + Math.floor(r() * (LEVELS.length - 10))];
  }
  function newBoard(level, groups, r, mode = 2) {
    const tiles = positions(layersFor(level)), pairs = tiles.length / 2, kinds = pickFaces(level, pairs, mode, groups, r);
    const bag = Array.from({ length: pairs }, (_, i) => kinds[i % kinds.length]);
    if (!deal(tiles, bag, r, mode === 3)) throw new Error('fase sem solução: ' + level);
    tiles.forEach((t, i) => { t.id = i; t.gone = false; });
    return tiles;
  }
  function findPair(tiles, sides) {
    const seen = {};
    for (const t of tiles) if (!t.gone && isFree(t, tiles, sides)) { if (seen[t.face]) return [seen[t.face], t]; seen[t.face] = t; }
    return null;
  }
  // Sem jogadas: redistribui. Se a pilha não permitir, espalha as peças lado a lado.
  function reshuffle(tiles, r, sides) {
    const left = tiles.filter(t => !t.gone), count = {};
    left.forEach(t => { count[t.face] = (count[t.face] || 0) + 1; });
    const bag = []; Object.keys(count).forEach(f => { for (let i = 0; i < count[f] / 2; i++) bag.push(f); });
    if (deal(left, bag, r, sides)) return 'shuffled';
    const cols = Math.min(4, Math.ceil(Math.sqrt(left.length)));
    const rows = Math.ceil(left.length / cols);
    const mid = (k, n) => Math.max(0, Math.round((Math.max(...tiles.map(t => t[k])) + 2) / 2 - n));
    const x0 = mid('x', cols), y0 = mid('y', rows);
    left.forEach((t, i) => { t.x = x0 + (i % cols) * 2; t.y = y0 + Math.floor(i / cols) * 2; t.z = 0; });
    deal(left, bag, r, sides); return 'spread';
  }
  const api = { LEVELS, positions, layersFor, newBoard, isFree, covers, beside, findPair, reshuffle, rng };
  if (typeof module !== 'undefined') module.exports = api; else g.Logic = api;
})(typeof window !== 'undefined' ? window : globalThis);
