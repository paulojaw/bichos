// Fazenda: regras puras (sem DOM), testáveis no Node.
(function (g) {
  const W = 760, H = 920, CY = 770, SLOTS = [258, 380, 502], DAY = 720;
  const VALUE = { trigo: 1, maca: 1, ovo: 2, leite: 2, pao: 3, bolo: 5 };
  const MAKERS = { galinheiro: { x: 150, y: 270, in: { trigo: 1 }, out: 'ovo', t: 1.6 }, estabulo: { x: 610, y: 270, in: { trigo: 1 }, out: 'leite', t: 2 }, padaria: { x: 380, y: 250, in: { trigo: 2 }, out: 'pao', t: 2.2 }, confeitaria: { x: 225, y: 95, in: { ovo: 1, leite: 1 }, out: 'bolo', t: 2.6 } };
  // Níveis: pedidos maiores e misturados, obras mais caras, receitas que pedem mais, plantas mais lentas e seta mais tardia. Nunca há derrota nem relógio.
  const MODES = [
    { max: 3, two: 0, three: 0, cost: 1, grow: 1, hint: 1.2, rec: {} },
    { max: 5, two: .5, three: 0, cost: 1, grow: 1, hint: 1.2, rec: {} },
    { max: 5, two: .75, three: .2, cost: 1.35, grow: 1.2, hint: 6, rec: { galinheiro: { trigo: 2 } } },
    { max: 6, two: 1, three: .5, cost: 1.7, grow: 1.4, hint: 15, rec: { galinheiro: { trigo: 2 }, estabulo: { trigo: 2 }, padaria: { trigo: 3 }, confeitaria: { ovo: 2, leite: 1 } } } ];
  const BEDS = { trigoA: { k: 'trigo', x: 190, y: 495, c: 5, r: 4, s: 27 }, trigoB: { k: 'trigo', x: 570, y: 495, c: 5, r: 4, s: 27 }, pomar: { k: 'maca', x: 640, y: 665, c: 3, r: 2, s: 46 } };
  // Ordem das construções. Só duas ficam à mostra por vez: sempre há um próximo passo, sem poluir.
  const BUILDS = [
    { id: 'galinheiro', cost: 6, x: 150, y: 330 }, { id: 'trigoB', cost: 15, x: 570, y: 495 }, { id: 'cesto', cost: 28, x: 110, y: 670 }, { id: 'pomar', cost: 45, x: 640, y: 665 },
    { id: 'ajudante1', cost: 70, x: 380, y: 590 }, { id: 'estabulo', cost: 100, x: 610, y: 330 }, { id: 'padaria', cost: 140, x: 380, y: 310 }, { id: 'botas', cost: 190, x: 110, y: 670 },
    { id: 'ajudante2', cost: 250, x: 380, y: 590 }, { id: 'lago', cost: 320, x: 555, y: 105 }, { id: 'confeitaria', cost: 400, x: 225, y: 155 }, { id: 'fonte', cost: 500, x: 380, y: 430 }, { id: 'ajudante3', cost: 620, x: 380, y: 590 }, { id: 'balao', cost: 760, x: 110, y: 670 } ];
  const sum = o => Object.values(o).reduce((a, b) => a + b, 0), dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const has = (s, id) => s.built.includes(id);

  function create(save, mode, r = Math.random) {
    const d = save || {}, s = { r, mode, M: MODES[mode] || MODES[0], t: 0, day: 0, coins: d.coins || 0, built: (d.built || []).slice(), paid: { ...d.paid }, orders: d.orders || 0, hearts: d.hearts || 0, parties: d.parties || 0, sinceGold: 0, turbo: 0, beds: [], makers: [], cust: [], drops: [], gift: null, helpers: [], ev: [], served: 0, earned: 0, last: d.last || null, next: 0 };
    s.p = { x: 380, y: 640, stack: [], cd: 0, face: 1, me: true }; addBed(s, 'trigoA'); s.built.forEach(id => apply(s, id)); s.beds.forEach(b => b.plants.forEach(q => { q.g = 1; })); return s;
  }
  const pack = s => ({ day: s.day, coins: s.coins + s.drops.reduce((a, c) => a + c.n, 0), built: s.built, paid: s.paid, orders: s.orders, hearts: s.hearts, parties: s.parties, last: s.last });
  const cap = (s, a) => a.me ? (has(s, 'cesto') ? 12 : 8) : 5, speed = (s, a) => a.me ? (has(s, 'botas') ? 225 : 180) * (s.turbo > 0 ? 1.35 : 1) : 118;
  function addBed(s, id) { const b = BEDS[id], plants = []; for (let j = 0; j < b.r; j++) for (let i = 0; i < b.c; i++) plants.push({ x: b.x + (i - (b.c - 1) / 2) * b.s, y: b.y + (j - (b.r - 1) / 2) * b.s, g: 0, gold: false }); s.beds.push({ id, ...b, plants }); }
  function apply(s, id) { if (BEDS[id]) addBed(s, id); else if (MAKERS[id]) s.makers.push({ id, ...MAKERS[id], in: s.M.rec[id] || MAKERS[id].in, buf: {}, outN: 0, p: 0 }); else if (id.startsWith('ajudante')) s.helpers.push({ x: 380, y: 610, stack: [], cd: 0, face: 1, i: s.helpers.length + 1, wait: 0 }); }
  function pads(s) { const l = BUILDS.filter(b => !has(s, b.id)).slice(0, 2).map(b => ({ ...b, cost: Math.round(b.cost * s.M.cost) })); return l.length ? l : [{ id: 'festa', cost: 150 + Math.min(s.parties, 10) * 25, x: 380, y: 345 }]; }
  const kinds = s => [...new Set([...s.beds.map(b => b.k), ...s.makers.filter(m => m.id !== 'confeitaria' || (has(s, 'galinheiro') && has(s, 'estabulo'))).map(m => m.out)])];

  // Sempre há um freguês que aceita só o que se colhe do chão: a venda nunca para por falta de ovo.
  const plain = (s, o) => Object.keys(o).every(k => s.beds.some(b => b.k === k));
  function order(s, easy) {
    const ks = easy ? [...new Set(s.beds.map(b => b.k))] : kinds(s), o = {}, M = s.M, max = M.max, n = 1 + Math.floor(s.r() * max);
    // novidade recém-construída aparece mais; depois tudo se equilibra
    const pick = () => s.last && ks.includes(s.last) && s.r() < .4 ? s.last : ks[Math.floor(s.r() * ks.length)];
    const a = pick(); o[a] = a === 'bolo' ? Math.min(2, n) : n; for (const q of [M.two, M.three]) if (q && s.r() < q) { const b = pick(); if (!o[b]) o[b] = 1 + Math.floor(s.r() * (s.mode > 2 ? 3 : 2)); } return o;
  }
  const ordered = s => { const o = {}; for (const c of s.cust) if (c.st === 'wait') for (const k in c.need) o[k] = (o[k] || 0) + c.need[k]; return o; };
  function wanted(s) { const w = new Set(Object.keys(ordered(s)).filter(k => ordered(s)[k] > 0)); for (let i = 0; i < 2; i++) for (const m of s.makers) if (w.has(m.out)) Object.keys(m.in).forEach(k => w.add(k)); return w; }
  const count = (a, k) => a.stack.filter(x => x === k).length;
  // Cesto cheio nunca trava o jogo: algo que ninguém pediu dá lugar ao que foi pedido.
  function room(s, a, k) { if (a.stack.length < cap(s, a)) return true; const w = wanted(s); if (!w.has(k)) return false; let i = a.stack.findIndex(x => !w.has(x)); if (i < 0 && !count(a, k)) i = 0; if (i < 0) return false; s.ev.push(['swap', a, a.stack[i]]); a.stack.splice(i, 1); return true; }

  function interact(s, a, dt) {
    a.cd -= dt; const reach = a.me && s.turbo > 0 ? 52 : 23;
    for (const b of s.beds) if (Math.abs(a.x - b.x) < 130 && Math.abs(a.y - b.y) < 110 && (a.me || a.go && a.go.k === b.k)) for (const q of b.plants) if (q.g >= 1 && dist(a, q) < reach) {
      if (!room(s, a, b.k)) break; q.g = 0; a.stack.push(b.k); s.ev.push(['pick', q, b.k, a]);
      if (q.gold) { q.gold = false; if (a.me) { s.coins += 5; s.earned += 5; s.ev.push(['gold', q]); } else s.drops.push({ x: q.x, y: q.y, n: 5, t: 0 }); } }
    if (a.cd > 0) return;
    for (const m of s.makers) if (dist(a, { x: m.x, y: m.y + 40 }) < 72) {
      const i = a.stack.findIndex(k => m.in[k] && (m.buf[k] || 0) < 6); if (i >= 0) { const k = a.stack.splice(i, 1)[0]; m.buf[k] = (m.buf[k] || 0) + 1; a.cd = .1; s.ev.push(['give', a, m, k]); return; }
      if (m.outN > 0 && (a.me || a.go && a.go.k === m.out) && room(s, a, m.out)) { m.outN--; a.stack.push(m.out); a.cd = .1; s.ev.push(['pick', { x: m.x + 40, y: m.y + 30 }, m.out, a]); return; } }
    if (a.y > CY - 78 && Math.abs(a.x - 380) < 160) for (const c of s.cust) if (c.st === 'wait') { const i = a.stack.findIndex(k => c.need[k] > 0); if (i < 0) continue;
      const k = a.stack.splice(i, 1)[0]; c.need[k]--; c.pay += VALUE[k]; a.cd = .065; s.ev.push(['serve', a, c, k]); if (!sum(c.need)) done(s, c); return; }
  }
  function done(s, c) { const tip = s.r() < .15, n = c.pay * (tip ? 2 : 1) + 1; c.st = 'bye'; c.t = 0; s.orders++; s.served++;
    for (let left = n, i = 0; left > 0; i++) { const v = Math.min(left, n > 14 ? 2 : 1); left -= v; s.drops.push({ x: c.x + (s.r() - .5) * 56, y: CY - 52 - s.r() * 26, n: v, t: -i * .04 }); }
    s.ev.push(['done', c, tip]); if (++s.hearts >= 5 && !s.gift) { s.hearts = 0; s.gift = { x: 260 + s.r() * 240, y: 600 + s.r() * 50, fall: 1 }; s.ev.push(['gift', s.gift]); } }

  /* Destino de quem trabalha sozinho (ajudantes e robô de teste). Também alimenta a seta que orienta a criança. */
  function source(s, a, k, depth = 0) {
    const beds = s.beds.filter(b => b.k === k); if (beds.length) { let best = null; for (const b of beds) for (const q of b.plants) if (q.g >= 1) { const d = dist(a, q) + (a.i || 0) * 3 * s.beds.indexOf(b); if (!best || d < best.d) best = { x: q.x, y: q.y, k, d, bed: true }; } return best || { x: beds[0].x, y: beds[0].y, k, bed: true }; }
    const m = s.makers.find(m => m.out === k); if (!m || depth > 2) return null; const at = { x: m.x, y: m.y + 72, k };
    if (m.outN > 0) return at;
    for (const i in m.in) if ((m.buf[i] || 0) < m.in[i]) { const c = count(a, i); if (c >= Math.min(3, cap(s, a)) || (c && a.stack.length >= cap(s, a))) return { ...at, k: k }; return source(s, a, i, depth + 1); }
    return at;
  }
  function plan(s, a) {
    const o = ordered(s), ks = Object.keys(o).filter(k => o[k] > 0), ready = ks.reduce((n, k) => n + Math.min(count(a, k), o[k]), 0), counter = { x: 380, y: CY - 45, counter: true };
    if (ready && (ready >= Math.min(ks.reduce((n, k) => n + o[k], 0), a.me ? 6 : 3) || a.stack.length >= cap(s, a))) return counter;
    const first = s.cust.filter(c => c.st === 'wait'); for (let i = 0; i < first.length; i++) { const c = first[(i + (a.i || 0)) % first.length]; for (const k in c.need) if (c.need[k] > 0 && count(a, k) < o[k]) { const t = source(s, a, k); if (t) return t; } }
    return ready ? counter : null;
  }
  function guide(s) { const near = s.drops.length ? s.drops.reduce((a, c) => a + c.n, 0) : 0, pad = pads(s)[0], left = Math.min(pad.cost - (s.paid[pad.id] || 0), Math.max(6, Math.ceil(pad.cost / 4)));
    if (s.gift) return s.gift; if (s.coins + near >= left && near > 3) return s.drops[0]; if (s.coins >= left) return pad; if (near >= 8) return s.drops[0]; return plan(s, s.p); }
  function walk(a, t, v, dt) { const d = dist(a, t); if (d < 4) return true; const q = Math.min(d, v * dt); a.x += (t.x - a.x) / d * q; a.y += (t.y - a.y) / d * q; if (Math.abs(t.x - a.x) > 2) a.face = t.x > a.x ? 1 : -1; a.mv = 1; return false; }

  function step(s, dt, inp) {
    s.t += dt; s.day += dt; if (s.turbo > 0) s.turbo -= dt; const p = s.p, v = speed(s, p), n = Math.hypot(inp.x, inp.y), q = n > 1 ? 1 / n : 1;
    p.mv = n > .08 ? Math.min(1, n) : 0; if (p.mv) { p.x += inp.x * q * v * dt; p.y += inp.y * q * v * dt; if (Math.abs(inp.x) > .1) p.face = inp.x > 0 ? 1 : -1; }
    for (const m of s.makers) { const dx = p.x - m.x, dy = p.y - m.y, d = Math.hypot(dx, dy); if (d < 44) { p.x = m.x + dx / (d || 1) * 44; p.y = m.y + (d ? dy / d : 1) * 44; } }
    p.x = Math.max(24, Math.min(W - 24, p.x)); p.y = Math.max(50, Math.min(CY - 30, p.y)); interact(s, p, dt);
    for (const h of s.helpers) { h.mv = 0; if (!h.go || h.wait > .9) { h.go = plan(s, h); h.wait = 0; } if (h.go) { if (walk(h, h.go, speed(s, h), dt)) h.wait += h.go.bed ? dt * 6 : dt; } else { h.wait += dt; } interact(s, h, dt); }
    for (const b of s.beds) for (const q of b.plants) if (q.g < 1) { q.g += dt / ((b.k === 'maca' ? 7 : 5) * s.M.grow); if (q.g >= 1) { q.g = 1; s.sinceGold++; if (s.r() < .03 || s.sinceGold > 45) { q.gold = true; s.sinceGold = 0; } } }
    for (const m of s.makers) { if (m.outN < 6 && Object.keys(m.in).every(k => (m.buf[k] || 0) >= m.in[k])) { m.p += dt / m.t; if (m.p >= 1) { m.p = 0; for (const k in m.in) m.buf[k] -= m.in[k]; m.outN++; s.ev.push(['made', m]); } } }
    // clientes: no máximo 3, sem pressa e sem desistir
    if ((s.next -= dt) < 0) { const free = SLOTS.findIndex((x, i) => !s.cust.some(c => c.i === i && c.st !== 'bye')), lim = s.orders < 2 ? 1 : s.orders < 5 ? 2 : 3; if (free >= 0 && s.cust.filter(c => c.st !== 'bye').length < lim) { const now = s.cust.filter(c => c.st !== 'bye'), need = order(s, now.length === lim - 1 && !now.some(c => plain(s, c.full))); s.cust.push({ i: free, x: SLOTS[free], y: H + 90, st: 'in', need, full: { ...need }, pay: 0, who: Math.floor(s.r() * 1e6), t: 0 }); s.next = .4; } }
    for (const c of s.cust) { c.t += dt; if (c.st === 'in') { c.y -= 290 * dt; if (c.y <= CY + 62) { c.y = CY + 62; c.st = 'wait'; } } else if (c.st === 'bye' && c.t > .35) c.y += 190 * dt; } s.cust = s.cust.filter(c => c.y < H + 140);
    for (const c of s.drops) { c.t += dt; if (c.t > .32) { const d = dist(c, p); if (d < 84) { c.x += (p.x - c.x) * Math.min(1, dt * 11); c.y += (p.y - 14 - c.y) * Math.min(1, dt * 11); if (d < 24) { c.got = true; s.coins += c.n; s.earned += c.n; s.ev.push(['coin', c]); } } } } s.drops = s.drops.filter(c => !c.got);
    if (s.gift) { if (s.gift.fall > 0) s.gift.fall -= dt * .8; else if (dist(s.gift, p) < 36) { const G = s.gift; s.gift = null; if (s.r() < .5) { s.turbo = 10; s.ev.push(['turbo', G]); } else { for (let i = 0; i < 10; i++) s.drops.push({ x: G.x + (s.r() - .5) * 60, y: G.y + (s.r() - .5) * 40, n: 1, t: 0 }); s.ev.push(['open', G]); } } }
    const on = pads(s).find(b => dist(p, b) < 50); if (!on) p.pay = .35; // só paga quem para na obra, não quem passa
    p.pay -= dt; if (p.pay < 0 && s.coins > 0) for (const b of pads(s)) if (dist(p, b) < 50) { const left = Math.max(0, b.cost - (s.paid[b.id] || 0)), k = Math.min(s.coins, left, Math.ceil(b.cost / 32)), was = Math.floor((s.paid[b.id] || 0) / b.cost * 4); s.coins -= k; s.paid[b.id] = (s.paid[b.id] || 0) + k; p.pay = .06; s.ev.push(['pay', b]);
      // a obra sobe em quartos: dá para ver que falta pouco
      const now = Math.floor(s.paid[b.id] / b.cost * 4); if (now > was && now < 4) s.ev.push(['stage', b, now]);
      if (s.paid[b.id] >= b.cost) { delete s.paid[b.id]; if (b.id === 'festa') s.parties++; else { s.built.push(b.id); apply(s, b.id); s.last = MAKERS[b.id] ? MAKERS[b.id].out : BEDS[b.id] ? BEDS[b.id].k : s.last; } p.pay = 1; s.ev.push(['built', b]); } break; }
    if (s.day >= DAY) { s.day = 0; s.ev.push(['night']); }
  }
  const api = { MODES, W, H, CY, DAY, MAKERS, BEDS, BUILDS, create, pack, step, pads, plan, guide, cap, sum };
  if (typeof module !== 'undefined') module.exports = api; else g.FazendaCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
