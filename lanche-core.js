// Lanchonete: regras. O cliente mostra o pedido, o balão some, a criança monta de cabeça. Não há derrota nem relógio.
(function (g) {
  const DISHES = [
    { id: 'bandeja', at: 0, items: ['🍔', '🍟', '🥤', '🍕', '🌭', '🍩', '🍿', '🍪', '🍎', '🧁'] },
    { id: 'espeto', at: 6, items: ['🍓', '🍇', '🍍', '🥝', '🍌', '🍊', '🍉', '🍑', '🍒', '🍎'] },
    { id: 'sanduiche', at: 18, items: ['🍖', '🧀', '🥬', '🍅', '🥚', '🥓', '🥒', '🍄', '🥕', '🥑'] },
    { id: 'sorvete', at: 38, items: ['🍓', '🍫', '🍋', '🌿', '🍇', '🥥', '🍊', '🍒', '🥝', '🥜'] },
    { id: 'pizza', at: 64, items: ['🍅', '🧀', '🍄', '🌽', '🍍', '🌶️', '🥓', '🥦', '🍤', '🥑'] },
    { id: 'acai', at: 95, items: ['🍌', '🍓', '🥝', '🍇', '🥥', '🍯', '🥜', '🍫', '🍒', '🍑'] }];
  // order: a ordem conta. pay: moedas por item, para o progresso andar parecido em todos os níveis.
  const MODES = [
    { min: 1, max: 4, shelf: 4, each: 850, hold: 1100, order: false, pay: 3 },
    { min: 2, max: 5, shelf: 6, each: 700, hold: 900, order: false, pay: 2 },
    { min: 3, max: 7, shelf: 8, each: 600, hold: 700, order: true, pay: 1.6 },
    { min: 4, max: 9, shelf: 10, each: 480, hold: 500, order: true, pay: 1.2, mix: true }];
  const DECOR = ['🌵', 'toldo', '🖼️', 'luzes', '🐠', '🧸', '🎈', '💐', '🎠', '🏆'];
  const COST = [15, 60, 150, 290, 480, 720, 1040, 1460, 2000, 2700], PARTY = 400, DAY = 720;
  const pick = (a, r) => a[Math.floor(r() * a.length)];
  const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const open = s => DISHES.filter(d => s.served >= d.at);
  const decor = s => COST.filter(c => s.coins >= c).length;
  function goal(s) { const n = decor(s); if (n < COST.length) { const a = n ? COST[n - 1] : 0; return { i: n, f: (s.coins - a) / (COST[n] - a) }; } const q = s.coins - COST[COST.length - 1]; return { i: -1, f: q % PARTY / PARTY, party: Math.floor(q / PARTY) }; }
  function create(mode, d = {}) { const M = MODES[mode]; return { mode, M, len: Math.max(M.min, Math.min(M.max, (d.len || {})[mode] || M.min)), good: 0, bad: 0, combo: 0, coins: d.coins || 0, served: d.served || 0, since: 0, sinceTwo: 0, dish: null, shelf: [], same: 0, cur: null, queue: [], last: null }; }
  const pack = (s, d) => { d.len = d.len || {}; d.len[s.mode] = s.len; d.coins = s.coins; d.served = s.served; return d; };
  function choose(s, r) { // prato novo aparece logo; o mesmo prato no máximo 3 vezes seguidas
    const all = open(s), fresh = all[all.length - 1], n = Math.min(10, Math.max(s.M.shelf, s.len + 3)); let d = s.dish;
    if (!d) d = fresh; else if (s.fresh) { d = s.fresh; s.fresh = null; } else if (all.length > 1 && (s.same >= 3 || r() < .4)) d = pick(all.filter(q => q !== s.dish), r);
    if (d !== s.dish || s.shelf.length !== n) { s.shelf = shuffle(d.items, r).slice(0, n).sort((a, b) => d.items.indexOf(a) - d.items.indexOf(b)); s.same = d === s.dish ? s.same : 0; } s.dish = d; s.same++; if (s.M.mix) s.shelf = shuffle(s.shelf, r); }
  function make(s, r, L, who) { let o; for (let i = 0; i < 6; i++) { o = make1(s, r, L, who); if (o.need.join() !== s.lastNeed) break; } s.lastNeed = o.need.join(); return o; } // nunca o mesmo pedido duas vezes seguidas
  function make1(s, r, L, who) { const need = shuffle(s.shelf, r).slice(0, L); if (s.M.order && L > 3 && r() < .5) { const i = Math.floor(r() * (L - 2)); need[i + 2] = need[i]; } return { who, dish: s.dish, shelf: s.shelf, need, got: [], miss: 0, peek: 0, gold: false }; }
  // Devolve o próximo pedido. No Médio e no Difícil, às vezes vêm dois clientes: os dois pedem antes de o primeiro ser servido.
  function next(s, guests, r) {
    if (s.queue.length) { s.cur = s.queue.shift(); return s.cur; }
    choose(s, r); const a = pick(guests.filter(q => q !== s.last), r), two = s.M.order && s.served >= 8 && ++s.sinceTwo > 5; s.last = a; s.cur = make(s, r, two ? Math.max(2, s.len - 2) : s.len, a);
    if (two) { s.sinceTwo = 0; const b = pick(guests.filter(q => q !== a), r); const o = make(s, r, Math.max(2, s.len - 2), b); s.last = b; s.cur.two = o.two = true; s.queue.push(o); }
    else if (++s.since > 9 || s.since > 4 && r() < .2) { s.since = 0; s.cur.gold = true; }
    return s.cur; }
  const left = o => { const q = o.need.slice(); for (const k of o.got) q.splice(q.indexOf(k), 1); return q; };
  const hint = s => s.M.order ? s.cur.need[s.cur.got.length] : left(s.cur)[0];
  function peek(s) { s.cur.peek++; }
  function lit(s) { s.cur.lit = 1; } // o jogo apontou a resposta: paga o normal e não conta como perfeito
  function tap(s, k) { const o = s.cur; if (o.got.length >= o.need.length) return null;
    if (!(s.M.order ? hint(s) === k : left(o).includes(k))) { o.miss++; s.combo = 0; return { ok: false, show: o.miss % 2 === 0, glow: o.miss >= 4 || s.mode === 0 && o.miss >= 2 }; }
    o.got.push(k); return o.got.length < o.need.length ? { ok: true } : { ok: true, done: finish(s) }; }
  function finish(s) { const o = s.cur, L = o.need.length, perfect = !o.miss && !o.peek && !o.lit, d0 = decor(s), g0 = goal(s).party || 0, n0 = open(s).length;
    if (perfect) { if (L === s.len) s.safe = L; s.combo++; if (++s.good >= 3) { s.good = s.bad = 0; s.len = Math.min(s.M.max, s.len + 1); } } else if (o.miss) { s.good = 0; if (++s.bad >= (s.safe === s.len ? 2 : 1)) { s.bad = 0; s.len = Math.max(s.M.min, s.len - 1); } }
    let c = L * (perfect ? 2 : 1) + Math.min(5, Math.max(0, s.combo - 1)); c = Math.round(c * s.M.pay * (o.gold ? 3 : 1)); s.coins += c; s.served++;
    const dish = open(s).length > n0 ? open(s)[n0] : null; if (dish) s.fresh = dish;
    return { coins: c, perfect, gold: o.gold, combo: s.combo, decor: decor(s) > d0 ? DECOR.slice(d0, decor(s)) : [], dish, party: (goal(s).party || 0) > g0 }; }
  g.LancheCore = { DISHES, MODES, DECOR, COST, DAY, create, pack, next, tap, peek, lit, hint, left, goal, decor, open };
  if (typeof module !== 'undefined') module.exports = g.LancheCore;
})(typeof window !== 'undefined' ? window : globalThis);
