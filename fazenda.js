// Fazenda: desenho, toque e telas. As regras estão em fazenda-core.js.
window.Fazenda = ui => {
  const C = FazendaCore, { $, app, on, I } = ui, TAU = Math.PI * 2;
  // moeda e trigo desenhados aqui: os emojis mudam de cor de aparelho para aparelho
  const svg = q => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 80 80">${q}</svg>`);
  const ear = (X, Y, a) => `<g transform="translate(${X} ${Y}) rotate(${a})"><path d="M0 0V50" stroke="#8DA83A" stroke-width="4" stroke-linecap="round"/>${[0, 1, 2, 3].map(i => `<ellipse cx="-6" cy="${4 + i * 9}" rx="5" ry="8" transform="rotate(-24 -6 ${4 + i * 9})" fill="${i % 2 ? '#F2A91E' : '#FFC636'}"/><ellipse cx="6" cy="${4 + i * 9}" rx="5" ry="8" transform="rotate(24 6 ${4 + i * 9})" fill="${i % 2 ? '#FFC636' : '#F2A91E'}"/>`).join('')}<ellipse cy="-6" rx="5" ry="8" fill="#FFD75E"/></g>`;
  const OWN = { 'x:moeda': svg('<circle cx="40" cy="42" r="34" fill="#D98A00"/><circle cx="40" cy="39" r="34" fill="#FFC92B"/><circle cx="40" cy="39" r="25" fill="none" stroke="#E79F0A" stroke-width="4"/><path d="M40 24l4.700 9.600 10.600 1.500-7.700 7.400 1.900 10.500L40 48l-9.500 5 1.900-10.500-7.700-7.400 10.600-1.500z" fill="#fff"/>'), 'x:trigo': svg(ear(22, 22, -16) + ear(58, 22, 16) + ear(40, 14, 0) + '<path d="M27 62h26" stroke="#E5533D" stroke-width="7" stroke-linecap="round"/>') };
  const face = (f, h) => OWN[f] || Art.face(f, h);
  const ICON = { trigo: 'x:trigo', maca: 'e:🍎', ovo: 'e:🥚', leite: 'e:🥛', pao: 'e:🍞', bolo: 'e:🎂', moeda: 'x:moeda' };
  const PADI = { galinheiro: 'pinto', trigoB: 'x:trigo', cesto: 'e:🧺', pomar: 'e:🍎', ajudante1: 'coelho', estabulo: 'vaca', padaria: 'e:🍞', botas: 'e:👟', ajudante2: 'panda', lago: 'e:🦆', confeitaria: 'e:🎂', fonte: 'e:⛲', ajudante3: 'sapo', balao: 'e:🎈', festa: 'e:🎉' };
  const HELP = ['coelho', 'panda', 'sapo'], KEEP = { galinheiro: 'pinto', estabulo: 'vaca', padaria: 'urso', confeitaria: 'gato' }, ROOF = { galinheiro: '#F2A33A', estabulo: '#D9483B', padaria: '#8E5BD0', confeitaria: '#F06FA7' };
  const LIST = [{ m: 0, n: 'Iniciante', k: 'pinto' }, { m: 1, n: 'Fácil', k: 'coelho' }, { m: 2, n: 'Médio', k: 'raposa' }, { m: 3, n: 'Difícil', k: 'leao' }];
  // Legendas: aparecem nas 5 primeiras vezes que a criança chega perto de cada coisa. Figuras para quem não lê, texto para quem lê.
  const TIMES = 5, COIN = 'x:moeda', WHEAT = 'x:trigo';
  const LEG = {
    'p:galinheiro': [[COIN, 'pinto', 'e:🥚'], 'Pague: galinha'], 'p:trigoB': [[COIN, WHEAT], 'Pague: mais trigo'], 'p:cesto': [[COIN, 'e:🧺'], 'Pague: cesto maior'], 'p:pomar': [[COIN, 'e:🍎'], 'Pague: maçãs'], 'p:estabulo': [[COIN, 'vaca', 'e:🥛'], 'Pague: vaca'], 'p:padaria': [[COIN, 'urso', 'e:🍞'], 'Pague: padeiro'], 'p:botas': [[COIN, 'e:👟'], 'Pague: correr mais'], 'p:confeitaria': [[COIN, 'gato', 'e:🎂'], 'Pague: confeiteiro'],
    'p:ajudante1': [[COIN, 'coelho', 'e:🧺'], 'Pague: um ajudante'], 'p:ajudante2': [[COIN, 'panda', 'e:🧺'], 'Pague: um ajudante'], 'p:ajudante3': [[COIN, 'sapo', 'e:🧺'], 'Pague: um ajudante'], 'p:lago': [[COIN, 'e:🦆'], 'Pague: lago'], 'p:fonte': [[COIN, 'e:⛲'], 'Pague: fonte'], 'p:balao': [[COIN, 'e:🎈'], 'Pague: balão'], 'p:festa': [[COIN, 'e:🎉'], 'Pague: festa!'],
    'm:galinheiro': [[WHEAT, 'pinto', 'e:🥚'], 'Traga trigo'], 'm:estabulo': [[WHEAT, 'vaca', 'e:🥛'], 'Traga trigo'], 'm:padaria': [[WHEAT, 'urso', 'e:🍞'], 'Traga trigo'], 'm:confeitaria': [['e:🥚', 'e:🥛', 'gato', 'e:🎂'], 'Traga ovo e leite'],
    'b:trigo': [[WHEAT, 'e:🧺'], 'Passe por cima'], 'b:maca': [['e:🍎', 'e:🧺'], 'Passe por cima'], balcao: [['e:🧺', 'e:❤️', COIN], 'Entregue aqui'], moeda: [[COIN], 'Pegue'], gift: [['e:🎁'], 'Pegue'], gold: [[WHEAT, COIN], 'Vale 5'], ajuda: [['e:🧺', 'e:❤️'], 'Ajuda sozinho'] };
  const GOT = { galinheiro: 'Leve trigo para a galinha!', trigoB: 'Mais trigo para colher!', cesto: 'Agora cabe mais no cesto!', pomar: 'Colha as maçãs!', ajudante1: 'O coelho veio ajudar!', estabulo: 'Leve trigo para a vaca!', padaria: 'Leve trigo para o padeiro!', botas: 'Agora você corre mais!', ajudante2: 'O panda veio ajudar!', lago: 'Os patos chegaram!', confeitaria: 'Leve ovo e leite!', fonte: 'Que fonte bonita!', ajudante3: 'O sapo veio ajudar!', balao: 'Olha o balão!' };
  const TOTAL = C.BUILDS.length, data = () => { const m = ui.me(); return m.fz || (m.fz = {}); };
  const badge = i => `<span class="badge-s" style="background:#DFF3C8"><img src="${face(PADI[(data().built || [])[i]], true)}" alt=""></span>`;
  const choose = cb => ui.chooseMode(() => { ui.save(); cb(); }, 'fmode', LIST);

  function play() {
    if (ui.me().fmode === undefined) { ui.me().fmode = 0; $('#sky').style.backgroundImage = 'none'; ui.screen('<div></div>', 'fazenda'); choose(play); return; }
    ui.screen(`<div class="bar"><button class="round back" aria-label="Jogos">${I.home}</button><div class="goal"><img alt=""><span><i></i></span></div><div class="coins"><img src="${face(ICON.moeda)}" alt="Moedas"><b>0</b></div><button class="round pause" aria-label="Pausa">${I.pause}</button></div><div id="board"><canvas id="cv"></canvas></div>`, 'fazenda');
    $('#sky').style.backgroundImage = 'linear-gradient(#8FD067,#8FD067)';
    const cv = $('#cv'), x = cv.getContext('2d'), board = $('#board'), S = C.create(data(), ui.me().fmode), hero = ui.me().av;
    let k = 1, dpr = 1, VW = 380, VH = 700, cam = { x: 0, y: 0 }, raf = 0, last = 0, alive = true, paused = false, inp = { x: 0, y: 0 }, joy = null, used = false, fly = [], parts = [], texts = [], sp = {}, ground = null, tm = 0, saveT = 0, tip = null, tipT = 0, chain = 0, chainT = 0, grow = {}, bounce = 0, shown = {}, idle = 0;
    const guests = ui.KINDS.filter(q => q !== hero && !HELP.includes(q) && !Object.values(KEEP).includes(q));
    const persist = () => { ui.me().fz = C.pack(S); ui.save(); };

    /* ---- figuras em cache ---- */
    const canvas = (w, h, fn) => { const c = document.createElement('canvas'), q = k * dpr; c.width = Math.max(1, Math.ceil(w * q)); c.height = Math.max(1, Math.ceil(h * q)); const g = c.getContext('2d'); g.scale(q, q); fn(g); return c; };
    function pic(f, s, happy) { const key = f + s + !!happy; if (sp[key]) return sp[key].c; const e = sp[key] = { c: null }, im = new Image(); im.onload = () => { const r = Math.min(s / im.width, s / im.height), w = im.width * r, h = im.height * r; e.c = canvas(s, s, g => g.drawImage(im, (s - w) / 2, (s - h) / 2, w, h)); }; im.src = face(f, happy); return null; }
    const put = (f, X, Y, s, happy) => { const c = pic(f, s, happy); if (c) x.drawImage(c, X - s / 2, Y - s / 2, s, s); };
    const rr = (g, a, b, w, h, r) => { g.beginPath(); g.moveTo(a + r, b); g.arcTo(a + w, b, a + w, b + h, r); g.arcTo(a + w, b + h, a, b + h, r); g.arcTo(a, b + h, a, b, r); g.arcTo(a, b, a + w, b, r); g.closePath(); };
    const oval = (g, X, Y, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(X, Y, a, b, 0, 0, TAU); g.fill(); };
    const wheat = gold => { const key = 'w' + gold; return sp[key] || (sp[key] = canvas(30, 44, g => { g.lineCap = 'round'; for (const [a, h] of [[-6, 27], [0, 34], [6, 28]]) { g.strokeStyle = gold ? '#E5A500' : '#8DA83A'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(15 + a * .3, 43); g.quadraticCurveTo(15 + a * .6, 30, 15 + a, 43 - h); g.stroke(); for (let i = 0; i < 4; i++) for (const q of [-1, 1]) { g.save(); g.translate(15 + a + q * 2.4, 43 - h + i * 4.4); g.rotate(q * .5); oval(g, 0, 0, 2.3, 3.7, gold ? '#FFF3A0' : i % 2 ? '#F2B632' : '#FFCB47'); g.restore(); } } })); };
    const bush = () => sp.bush || (sp.bush = canvas(50, 56, g => { oval(g, 25, 50, 17, 5, 'rgba(40,70,20,.25)'); g.fillStyle = '#8A5A33'; g.fillRect(21, 34, 8, 16); oval(g, 25, 22, 21, 19, '#3F9B4A'); oval(g, 19, 17, 12, 10, '#5BB85C'); }));
    const tree = () => sp.tree || (sp.tree = canvas(76, 92, g => { oval(g, 38, 84, 25, 7, 'rgba(40,70,20,.25)'); g.fillStyle = '#8A5A33'; g.fillRect(32, 56, 12, 28); oval(g, 38, 36, 33, 32, '#3E9A4C'); oval(g, 29, 27, 19, 16, '#58B45F'); }));
    function makeGround() { ground = canvas(C.W, C.H, g => { g.fillStyle = '#8FD067'; g.fillRect(0, 0, C.W, C.H); for (let i = 0; i < 70; i++) oval(g, (i * 173) % C.W, (i * 97) % C.H, 15 + i % 4 * 6, 6 + i % 3 * 2, i % 2 ? 'rgba(255,255,255,.09)' : 'rgba(40,120,30,.08)');
      g.strokeStyle = '#F0DDAB'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 54; g.beginPath(); g.moveTo(380, 760); g.lineTo(380, 345); g.moveTo(150, 372); g.lineTo(610, 372); g.moveTo(110, 645); g.lineTo(380, 625); g.lineTo(650, 610); g.moveTo(225, 372); g.lineTo(225, 170); g.stroke();
      g.fillStyle = '#F0DDAB'; g.fillRect(205, 700, 350, C.H); g.strokeStyle = '#E3CB90'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(245 + (i * 71) % 270, 715 + (i * 43) % 200, 2, 0, TAU); g.stroke(); }
      for (let i = 0; i < 26; i++) { const X = (i * 211 + 40) % C.W, Y = (i * 137 + 60) % 690; if (Math.abs(X - 380) < 60 || Math.abs(Y - 372) < 40) continue; for (let j = 0; j < 5; j++) oval(g, X + 4 * Math.cos(j * 1.257), Y + 4 * Math.sin(j * 1.257), 2.6, 2.6, i % 3 ? '#fff' : '#FFD1E3'); oval(g, X, Y, 2, 2, '#FFC92B'); }
      for (const b of S.beds) { const w = b.c * b.s + 24, h = b.r * b.s + 30; g.fillStyle = 'rgba(60,40,20,.18)'; rr(g, b.x - w / 2, b.y - h / 2 + 6, w, h, 18); g.fill(); g.fillStyle = b.k === 'maca' ? '#A6D977' : '#B07B4A'; rr(g, b.x - w / 2, b.y - h / 2, w, h, 18); g.fill(); if (b.k !== 'maca') { g.strokeStyle = 'rgba(90,55,25,.3)'; g.lineWidth = 5; for (let j = 0; j < b.r; j++) { const Y = b.y + (j - (b.r - 1) / 2) * b.s + 8; g.beginPath(); g.moveTo(b.x - w / 2 + 14, Y); g.lineTo(b.x + w / 2 - 14, Y); g.stroke(); } } }
      if (S.built.includes('lago')) { oval(g, 555, 112, 108, 62, '#E9D9A0'); oval(g, 555, 110, 98, 54, '#5FC4EE'); oval(g, 530, 98, 40, 14, 'rgba(255,255,255,.3)'); } }); }
    function fit() { dpr = Math.min(2, devicePixelRatio || 1); const w = board.clientWidth, h = board.clientHeight; k = Math.max(w / C.W, h / C.H, Math.min(w, h) / 440); VW = w / k; VH = h / k; cv.width = w * dpr; cv.height = h * dpr; sp = {}; makeGround(); camera(1); }
    function camera(f) { const tx = Math.max(0, Math.min(C.W - VW, S.p.x - VW / 2)), ty = Math.max(0, Math.min(C.H + 130 - VH, S.p.y - VH * .5)); cam.x += (tx - cam.x) * f; cam.y += (ty - cam.y) * f; }

    /* ---- efeitos ---- */
    const spark = (X, Y, c, n, v = 110) => { for (let i = 0; i < n && parts.length < 160; i++) { const a = Math.random() * TAU, q = v * (.4 + Math.random()); parts.push({ X, Y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 50, c: Array.isArray(c) ? c[i % c.length] : c, t: .5 + Math.random() * .3, r: 2 + Math.random() * 3 }); } };
    const say = (t, X, Y, s = 24, c = '#FFE14D') => texts.push({ t, X, Y, s, c, a: 1 });
    const toss = (f, a, b, s = 26) => fly.push({ f, a: { ...a }, b, s, t: 0 });
    const PARTY = ['#FFD034', '#FF6B8B', '#46B4F0', '#7C6CF5', '#5DD07E'];
    const top = a => ({ x: a.x - a.face * 13, y: a.y - 30 - Math.min(a.stack.length, 12) * 8 });
    function events() { for (const [e, a, b, c] of S.ev) {
      if (e === 'pick') { if (c === S.p) { bounce = 1; chain = chainT > 0 ? chain + 1 : 1; chainT = .9; if (chain % 4 === 0) say('x' + chain, S.p.x, S.p.y - 118, 20 + Math.min(16, chain)); spark(a.x, a.y - 14, b === 'maca' ? '#FF5A5A' : '#FFCB47', 4, 70); } toss(ICON[b], a, () => top(c)); }
      else if (e === 'give') { if (a === S.p && !seen['f:' + b.id]) { seen['f:' + b.id] = 1; tipT = 0; say('😋', b.x, b.y - 70, 40); } toss(ICON[c], top(a), { x: b.x, y: b.y + 8 }); }
      else if (e === 'serve') { toss(ICON[c], top(a), { x: b.x, y: b.y - 34 }); }
      else if (e === 'done') { spark(a.x, a.y - 40, ['#FF6B8B', '#FFD034'], b ? 26 : 12); say(b ? '💖 x2' : '❤️', a.x, a.y - 66, b ? 34 : 26, '#FF4D6D'); hud(); }
      else if (e === 'gold') { spark(a.x, a.y - 16, ['#FFE98A', '#FFD034', '#fff'], 34, 170); say('+5', a.x, a.y - 40, 34); }
      else if (e === 'made') grow[a.id] = .35;
      else if (e === 'swap') { toss(ICON[b], top(a), { x: a.x + 60, y: a.y + 20 }, 20); }
      else if (e === 'coin') { const q = $('.coins'); if (q && performance.now() - (shown.coin || 0) > 90) { shown.coin = performance.now(); q.animate([{ transform: 'scale(1.16)' }, { transform: 'none' }], 140); } spark(a.x, a.y, '#FFE98A', 2, 50); }
      else if (e === 'stage') { spark(a.x, a.y - 20, PARTY, 22, 130); say('🔨'.repeat(b), a.x, a.y - 56, 24); }
      else if (e === 'built') { grow[a.id] = 1; if (MAKER(a.id)) S.makers.find(m => m.id === a.id); makeGround(); spark(a.x, a.y - 30, PARTY, 80, 260); ui.confetti(); persist(); if (a.id !== 'festa') reward(a.id); }
      else if (e === 'gift') say('🎁', a.x, a.y - 60, 40);
      else if (e === 'turbo') { say('⚡', a.x, a.y - 50, 46); spark(a.x, a.y, PARTY, 40, 200); }
      else if (e === 'open') spark(a.x, a.y, PARTY, 40, 200);
      else if (e === 'night') night(); }
      S.ev.length = 0; }
    // bicho que nunca comeu: a seta fica acesa, primeiro até o trigo e depois até ele
    function feed() { const m = S.makers.find(q => !seen['f:' + q.id] && q.in.trigo); if (!m) return null; const n = S.p.stack.filter(k => k === 'trigo').length; if (n >= m.in.trigo) return { x: m.x, y: m.y + 58, fix: 1 }; if (S.p.stack.length >= C.cap(S, S.p)) return null; let best = null, bd = 1e9; for (const b of S.beds) if (b.k === 'trigo') for (const q of b.plants) { const d = Math.hypot(q.x - S.p.x, q.y - S.p.y) + (q.g < 1 ? 900 : 0); if (d < bd) { bd = d; best = q; } } return best && { x: best.x, y: best.y, fix: 1 }; }
    const MAKER = id => C.MAKERS[id];
    function reward(id) { const d = document.createElement('div'); d.className = 'got-it'; reveal = 2.3; d.innerHTML = `<img src="${face(PADI[id], true)}" alt=""><b>${GOT[id]}</b>`; board.append(d); d.animate([{ transform: 'translate(-50%,-50%) scale(0) rotate(-40deg)' }, { transform: 'translate(-50%,-50%) scale(1.15) rotate(6deg)', offset: .25 }, { transform: 'translate(-50%,-50%) scale(1)', offset: .8 }, { transform: 'translate(-50%,-50%) scale(0)' }], { duration: 2300, easing: 'ease-out' }).finished.then(() => d.remove(), () => d.remove()); }

    /* ---- desenho ---- */
    function person(a, f, col, s = 46) { const t = tm * 11, m = a.mv || 0, hop = m ? Math.abs(Math.sin(t)) * 4 : Math.sin(tm * 2.4 + a.x) * .8; oval(x, a.x, a.y + 3, 17, 6, 'rgba(40,60,20,.25)');
      x.fillStyle = '#5B4636'; for (const q of [-1, 1]) { rr(x, a.x + q * 6 - 4, a.y - 6 + (m ? Math.sin(t + q * 1.57) * 3 : 0), 8, 9, 4); x.fill(); }
      const st = a.stack; if (st) st.forEach((it, i) => { const sw = Math.sin(tm * 6 + i * .5) * (m ? i * .35 : 0); put(ICON[it], a.x - a.face * 15 + sw, a.y - 20 - i * 8 - hop - (a.me && i === st.length - 1 ? bounce * 6 : 0), 25); });
      x.fillStyle = col; rr(x, a.x - 12, a.y - 24 - hop, 24, 22, 9); x.fill(); put(f, a.x, a.y - 38 - hop, s, a.happy); }
    function house(m) { const pop = grow[m.id] > 0 && !(grow[m.id] <= .35 && m.outN) ? 1 : 1, z = 1 + Math.sin((grow[m.id] || 0) * 9) * .06 * pop; x.save(); x.translate(m.x, m.y + 24); x.scale(z, 2 - z); x.translate(-m.x, -m.y - 24); oval(x, m.x, m.y + 26, 56, 12, 'rgba(40,60,20,.22)');
      x.fillStyle = '#FFF4DC'; rr(x, m.x - 44, m.y - 34, 88, 60, 8); x.fill(); x.fillStyle = '#7A4B2C'; rr(x, m.x - 21, m.y - 22, 42, 48, 12); x.fill(); put(KEEP[m.id], m.x, m.y - 1, 38, m.p > 0);
      x.fillStyle = ROOF[m.id]; x.beginPath(); x.moveTo(m.x - 56, m.y - 30); x.lineTo(m.x - 34, m.y - 66); x.lineTo(m.x + 34, m.y - 66); x.lineTo(m.x + 56, m.y - 30); x.closePath(); x.fill(); x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(m.x - 47, m.y - 42, 94, 5); oval(x, m.x, m.y - 50, 15, 15, '#fff'); put(ICON[m.out], m.x, m.y - 50, 21); x.restore();
      // entrada à esquerda (o que falta), saída à direita (o que está pronto)
      let i = 0; for (const q in m.in) { const n = m.buf[q] || 0, need = m.in[q] - n, X = m.x - 66, Y = m.y + 12 - i * 46;
        if (need > 0) { const z = (seen['f:' + m.id] ? 1 : 1.35) + Math.sin(tm * 5) * (S.p.stack.includes(q) ? .14 : .05); oval(x, X, Y, 22 * z, 22 * z, '#FF8A1F'); oval(x, X, Y, 18.5 * z, 18.5 * z, '#fff'); put(ICON[q], X, Y, 29); if (need > 1) { oval(x, X - 17, Y - 15, 11, 11, '#FF8A1F'); x.fillStyle = '#fff'; x.font = '900 15px ui-rounded,system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(need, X - 17, Y - 14.5); } } // balão: "estou com fome disto"
        else { put(ICON[q], X, Y, 29); for (let j = 0; j < Math.min(6, n); j++) oval(x, X - 19, Y + 10 - j * 4.4, 3, 1.9, '#F28C28'); } i++; }
      for (let j = 0; j < m.outN; j++) put(ICON[m.out], m.x + 60 + (j % 2) * 18 - 6, m.y + 22 - Math.floor(j / 2) * 18, 28);
      if (m.p > 0) { x.strokeStyle = 'rgba(255,255,255,.7)'; x.lineWidth = 5; x.beginPath(); x.arc(m.x, m.y - 50, 18, 0, TAU); x.stroke(); x.strokeStyle = '#34B36B'; x.beginPath(); x.arc(m.x, m.y - 50, 18, -1.57, -1.57 + TAU * m.p); x.stroke(); } }
    function pad(b, first) { const r = Math.min(1, (S.paid[b.id] || 0) / b.cost), z = first ? 1 + Math.sin(tm * 3) * .03 : .92, box = () => rr(x, -52, -48, 104, 96, 24); x.save(); x.translate(b.x, b.y); x.scale(z, z); x.globalAlpha = first ? 1 : .78; x.fillStyle = 'rgba(255,255,255,.72)'; box(); x.fill(); x.save(); box(); x.clip(); x.fillStyle = 'rgba(52,179,107,.55)'; x.fillRect(-52, 48 - 96 * r, 104, 96 * r); x.restore(); x.strokeStyle = first ? '#FFB800' : '#fff'; x.lineWidth = 5; x.setLineDash([12, 9]); box(); x.stroke(); x.setLineDash([]); put(PADI[b.id], 0, -13, 58);
      const n = String(Math.max(0, b.cost - (S.paid[b.id] || 0))); x.font = '900 24px ui-rounded,system-ui,sans-serif'; x.textAlign = 'left'; x.textBaseline = 'middle'; const w = x.measureText(n).width, X = -(w + 29) / 2; put(ICON.moeda, X + 13, 31, 26); x.fillStyle = '#3A2A36'; x.fillText(n, X + 29, 32); x.restore(); x.globalAlpha = 1; }
    function bubble(c) { const ks = Object.keys(c.full).filter(q => c.need[q] > 0), n = c.st === 'wait' ? ks.length : 0; if (!n) return; const W = n > 1 ? 37 : 48, w = W * n + 8, two = ks.some(q => c.full[q] > 3) ? 8 : 0, h = 42 + two, X = c.x - w / 2, Y = c.y - 108 - two; x.fillStyle = 'rgba(40,40,60,.18)'; rr(x, X, Y + 3, w, h, 14); x.fill(); x.fillStyle = '#fff'; rr(x, X, Y, w, h, 14); x.fill(); x.beginPath(); x.moveTo(c.x - 7, Y + h - 1); x.lineTo(c.x, Y + h + 8); x.lineTo(c.x + 7, Y + h - 1); x.fill();
      ks.forEach((q, i) => { const Q = X + 4 + i * W + W / 2, T = c.full[q]; put(ICON[q], Q, Y + 16, 28); for (let j = 0; j < T; j++) { const row = Math.floor(j / 3), len = Math.min(3, T - row * 3); oval(x, Q + (j % 3 - (len - 1) / 2) * 9, Y + 35 + row * 8, 3.4, 3.4, j < T - c.need[q] ? '#34B36B' : '#CFC8D4'); } }); }
    function draw() {
      const q = k * dpr; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#8FD067'; x.fillRect(0, 0, cv.width, cv.height); x.setTransform(q, 0, 0, q, -cam.x * q, -cam.y * q); x.drawImage(ground, 0, 0, C.W, C.H); x.fillStyle = '#F0DDAB'; x.fillRect(205, C.H - 1, 350, 140);
      if (S.built.includes('lago')) for (let i = 0; i < 3; i++) put('e:🦆', 555 + Math.cos(tm * .3 + i * 2.1) * 62, 108 + Math.sin(tm * .3 + i * 2.1) * 26, 27);
      C.pads(S).forEach((b, i) => pad(b, i === 0));
      const L = []; const add = (y, f) => L.push([y, f]);
      for (const [X, Y] of [[40, 130], [720, 330], [30, 400], [735, 560], [60, 780], [700, 800], [390, 110]]) add(Y, () => x.drawImage(tree(), X - 38, Y - 84, 76, 92));
      for (const b of S.beds) for (const p of b.plants) { const near = Math.hypot(S.p.x - p.x, S.p.y - p.y) < 30 ? Math.sin(tm * 20) * 1.5 : 0;
        if (b.k === 'maca') add(p.y + 4, () => { x.drawImage(bush(), p.x - 25, p.y - 46, 50, 56); if (p.g > .4) { const z = 24 * p.g; if (p.gold) oval(x, p.x, p.y - 24, 17, 17, 'rgba(255,220,60,.7)'); x.save(); x.translate(p.x + near, p.y - 24); x.scale(z / 24, z / 24); put(ICON.maca, 0, 0, 24); x.restore(); } });
        else add(p.y + 6, () => { if (p.g < .06) { oval(x, p.x, p.y + 6, 5, 2, '#8A5A33'); return; } const g = Math.min(1, p.g), w = Math.sin(tm * 1.6 + p.x * .05) * 1.2 + near; if (p.gold) oval(x, p.x, p.y - 12, 17 + Math.sin(tm * 5) * 2, 22, 'rgba(255,240,130,.6)'); x.drawImage(wheat(p.gold), p.x - 15 * g + w, p.y + 9 - 42 * g, 30 * g, 44 * g); }); }
      for (const m of S.makers) add(m.y + 26, () => house(m));
      if (S.built.includes('fonte')) add(462, () => { oval(x, 380, 462, 42, 17, '#C9CEDA'); oval(x, 380, 458, 35, 12, '#5FC4EE'); put('e:⛲', 380, 432, 62); });
      if (S.built.includes('balao')) add(640, () => put('e:🎈', 110, 610 + Math.sin(tm) * 8, 74));
      S.helpers.forEach((h, i) => add(h.y, () => person(h, HELP[i], ['#FF9F40', '#46B4F0', '#7C6CF5'][i], 36)));
      add(S.p.y, () => { if (S.turbo > 0) { x.strokeStyle = 'rgba(255,225,77,.85)'; x.lineWidth = 4; x.beginPath(); x.arc(S.p.x, S.p.y - 8, 50 + Math.sin(tm * 9) * 3, 0, TAU); x.stroke(); } person(S.p, hero, '#FF6B8B'); });
      add(C.CY + 26, () => { x.fillStyle = 'rgba(40,60,20,.2)'; rr(x, 214, C.CY - 4, 332, 38, 12); x.fill(); x.fillStyle = '#B87A45'; rr(x, 214, C.CY - 8, 332, 36, 12); x.fill(); x.fillStyle = '#E7B277'; rr(x, 214, C.CY - 12, 332, 18, 9); x.fill(); });
      for (const c of S.cust) add(c.y, () => person({ x: c.x, y: c.y, face: 1, mv: c.st === 'wait' ? 0 : 1, happy: c.st === 'bye' }, guests[c.who % guests.length], PARTY[c.who % 5], 44));
      L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]()); S.cust.forEach(bubble);
      for (const d of S.drops) if (d.t > 0) put(ICON.moeda, d.x, d.y - Math.abs(Math.sin(Math.min(1, d.t * 2.4) * 3.14)) * 26, d.n > 1 ? 42 : 35);
      if (S.gift) { const f = Math.max(0, S.gift.fall); oval(x, S.gift.x, S.gift.y + 14, 20, 6, 'rgba(40,60,20,.25)'); put('e:🎁', S.gift.x, S.gift.y - f * 330 - Math.abs(Math.sin(tm * 4)) * 7, 46); }
      for (const f of fly) { const b = typeof f.b === 'function' ? f.b() : f.b, t = f.t; put(f.f, f.a.x + (b.x - f.a.x) * t, f.a.y + (b.y - f.a.y) * t - Math.sin(t * 3.14) * 34, f.s); }
      for (const p of parts) { x.globalAlpha = Math.min(1, p.t * 3); x.fillStyle = p.c; x.fillRect(p.X - p.r, p.Y - p.r, p.r * 2, p.r * 2); } x.globalAlpha = 1;
      x.textAlign = 'center'; x.textBaseline = 'middle'; for (const t of texts) { x.globalAlpha = Math.min(1, t.a * 2); x.font = `900 ${t.s}px ui-rounded,system-ui,"Apple Color Emoji",sans-serif`; x.lineWidth = 6; x.strokeStyle = 'rgba(60,40,60,.6)'; if (/[x+\d]/.test(t.t)) x.strokeText(t.t, t.X, t.Y); x.fillStyle = t.c; x.fillText(t.t, t.X, t.Y); } x.globalAlpha = 1;
      if (tip && (tip.fix || idle > S.M.hint)) { const dx = tip.x - S.p.x, dy = tip.y - S.p.y, d = Math.hypot(dx, dy); if (d > 46) { const o = 62 + Math.sin(tm * 6) * 6; x.save(); x.translate(S.p.x + dx / d * o, S.p.y - 14 + dy / d * o); x.rotate(Math.atan2(dy, dx)); x.fillStyle = '#fff'; x.strokeStyle = '#34B36B'; x.lineWidth = 4; x.lineJoin = 'round'; x.beginPath(); x.moveTo(17, 0); x.lineTo(-5, -14); x.lineTo(-5, -6); x.lineTo(-17, -6); x.lineTo(-17, 6); x.lineTo(-5, 6); x.lineTo(-5, 14); x.closePath(); x.stroke(); x.fill(); x.restore(); } }
      legends();
      const dusk = Math.max(0, (S.day - C.DAY + 60) / 60); if (dusk) { x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = `rgba(30,25,90,${.42 * dusk})`; x.fillRect(0, 0, cv.width, cv.height); }
      stick();
    }
    /* ---- legendas ---- */
    const seen = ui.me().fl || (ui.me().fl = {}), leg = {};
    function spots() { const l = C.pads(S).map(b => ['p:' + b.id, b.x, b.y - 56, 185, b]); for (const m of S.makers) l.push(['m:' + m.id, m.x, m.y - 74, 175, m]); for (const b of S.beds) l.push(['b:' + b.k, b.x, b.y - b.r * b.s / 2 - 34, 150, b]);
      if (S.cust.some(c => c.st === 'wait' && S.p.stack.some(k => c.need[k] > 0))) l.push(['balcao', 380, C.CY - 104, 150, { x: 380, y: C.CY - 40 }]); const d = S.drops.find(q => q.t > .5); if (d) l.push(['moeda', d.x, d.y - 40, 260, d]); if (S.gift && S.gift.fall <= 0) l.push(['gift', S.gift.x, S.gift.y - 40, 400, S.gift]);
      for (const b of S.beds) { const q = b.plants.find(q => q.gold); if (q) { l.push(['gold', q.x, q.y - 42, 300, q]); break; } } if (S.helpers[0]) l.push(['ajuda', S.helpers[0].x, S.helpers[0].y - 74, 170, S.helpers[0]]); return l; }
    let reveal = 0; // enquanto a novidade aparece grande, as legendas esperam
    function legTick(dt) { reveal -= dt; const on = [], l = spots().map(q => [...q, Math.hypot(S.p.x - q[4].x, S.p.y - q[4].y)]).sort((a, b) => a[5] - b[5]), live = {};
      for (const [id, X, Y, R, q4, d] of l) { if (live[id]) continue; live[id] = 1; if ((seen[id] || 0) >= TIMES && !(leg[id] && leg[id].on)) continue; const e = leg[id] || (leg[id] = { on: false, t: 0, a: 0, ready: true }); e.X = X; e.Y = Y; const o = q4; if (/^[pmb]:/.test(id) && Math.abs(S.p.y - o.y) > 20) e.under = S.p.y < o.y ? o.y + (id[0] === 'p' ? 62 : id[0] === 'm' ? 44 : o.r * o.s / 2 + 26) : 0; // a legenda passa para baixo quando taparia a criança
        if (!e.on && d > R + 45) e.ready = true;
        if (e.on) { e.t += dt; if (e.t > 5 || reveal > 0 || (d > R + 45 && e.t > 1.6)) e.on = false; else on.push(id); } }
      // obras e bichos explicam o mais importante: passam na frente das outras
      const main = id => /^[pm]:/.test(id), up = l.some(q => main(q[0]) && q[5] < q[3] && leg[q[0]] && !leg[q[0]].on && leg[q[0]].ready && (seen[q[0]] || 0) < TIMES); if (up && on.length && !main(on[0])) { const e = leg[on[0]]; e.on = false; if (e.t < 1.6) { seen[on[0]]--; e.ready = true; } on.length = 0; }
      if (up) l.sort((a, b) => main(b[0]) - main(a[0]) || a[5] - b[5]);
      for (const [id, X, Y, R, , d] of l) { const e = leg[id]; if (!e || e.on || !e.ready || d > R || (seen[id] || 0) >= TIMES || on.length || reveal > 0) continue; if (X < cam.x + 10 || X > cam.x + VW - 10 || Y < cam.y - 20 || Y > cam.y + VH - 40) continue; e.on = true; e.ready = false; e.t = 0; seen[id] = (seen[id] || 0) + 1; on.push(id); }
      for (const id in leg) { const e = leg[id]; if (!live[id]) e.on = false; e.a = Math.max(0, Math.min(1, e.a + (e.on ? dt * 6 : -dt * 5))); } }
    function legends() { for (const id in leg) { const e = leg[id]; if (e.a <= 0) continue; const [ic, t] = LEG[id], n = ic.length, D = 20, G = 12, row = n * D + (n - 1) * G; x.save(); x.font = '800 13.5px ui-rounded,system-ui,sans-serif'; const w = Math.max(row, x.measureText(t).width) + 16, h = 44, X = Math.max(cam.x + 6, Math.min(cam.x + VW - w - 6, e.X - w / 2)), Y = e.under || Math.max(cam.y + 6, e.Y - h - 5), px = Math.max(X + 14, Math.min(X + w - 14, e.X));
        x.globalAlpha = e.a * .95; x.fillStyle = 'rgba(40,40,60,.2)'; rr(x, X, Y + 2, w, h, 12); x.fill(); x.fillStyle = '#FFFDF4'; rr(x, X, Y, w, h, 12); x.fill(); const ty = e.under ? Y + 1 : Y + h - 1; x.beginPath(); x.moveTo(px - 6, ty); x.lineTo(px, ty + (e.under ? -8 : 8)); x.lineTo(px + 6, ty); x.fill();
        let q = X + w / 2 - row / 2 + D / 2; const plus = id === 'm:confeitaria'; ic.forEach((f, i) => { put(f, q, Y + 14, D, true); if (i < n - 1) { const a = q + D / 2 + 2; x.fillStyle = '#34B36B'; if (plus && !i) { x.fillRect(a, Y + 13, 8, 2.6); x.fillRect(a + 2.7, Y + 10.3, 2.6, 8); } else { x.beginPath(); x.moveTo(a + 1, Y + 10); x.lineTo(a + 7, Y + 14); x.lineTo(a + 1, Y + 18); x.fill(); } } q += D + G; });
        x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#3A2A36'; x.fillText(t, X + w / 2, Y + 34); x.restore(); } }
    function stick() { x.setTransform(dpr, 0, 0, dpr, 0, 0); const b = base(), on = !!joy, kx = b.x + inp.x * 34, ky = b.y + inp.y * 34; oval(x, b.x, b.y, JR, JR, on ? 'rgba(40,50,70,.42)' : 'rgba(40,50,70,.28)'); x.strokeStyle = 'rgba(255,255,255,.75)'; x.lineWidth = 3; x.beginPath(); x.arc(b.x, b.y, JR, 0, TAU); x.stroke();
      x.fillStyle = 'rgba(255,255,255,.75)'; for (let i = 0; i < 4; i++) { x.save(); x.translate(b.x, b.y); x.rotate(i * Math.PI / 2); x.beginPath(); x.moveTo(53, 0); x.lineTo(44, -7); x.lineTo(44, 7); x.closePath(); x.fill(); x.restore(); }
      oval(x, kx, ky + 3, 29, 29, 'rgba(20,30,50,.3)'); oval(x, kx, ky, 29, 29, '#fff'); oval(x, kx, ky, 21, 21, on ? '#FF6B8B' : '#E3E8F0'); oval(x, kx - 6, ky - 7, 7, 5, 'rgba(255,255,255,.7)');
      if (!used && S.orders < 2) { x.font = '40px "Apple Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('👆', b.x + Math.sin(tm * 2.6) * 30, b.y + 22); } }
    function hud() { const b = C.pads(S)[0], r = Math.min(1, ((S.paid[b.id] || 0) + S.coins) / b.cost); if (shown.c !== S.coins) { shown.c = S.coins; $('.coins b').textContent = S.coins; } if (shown.g !== b.id) { shown.g = b.id; $('.goal img').src = face(PADI[b.id], true); } const w = Math.round(r * 100); if (shown.r !== w) { shown.r = w; $('.goal i').style.width = w + '%'; $('.goal').classList.toggle('full', w >= 100); } }
    function loop(now) { if (!alive) return; raf = requestAnimationFrame(loop); const dt = Math.max(0, Math.min(.034, (now - last) / 1000)); last = now; if (paused) return;
      tm += dt; C.step(S, dt, inp); events(); if (!alive) return; idle = S.p.mv ? Math.max(0, idle - dt * 3) : idle + dt; if (S.orders < 4) idle = Math.max(idle, 2); if ((tipT -= dt) < 0) { tipT = .3; tip = feed() || C.guide(S); }
      if ((chainT -= dt) < 0) chain = 0; bounce = Math.max(0, bounce - dt * 6); for (const q in grow) if ((grow[q] -= dt) <= 0) delete grow[q];
      fly.forEach(f => { f.t += dt * 4.2; }); fly = fly.filter(f => f.t < 1); parts.forEach(p => { p.t -= dt; p.X += p.vx * dt; p.Y += p.vy * dt; p.vy += 330 * dt; }); parts = parts.filter(p => p.t > 0); texts.forEach(t => { t.a -= dt * .9; t.Y -= 30 * dt; }); texts = texts.filter(t => t.a > 0);
      camera(1 - Math.exp(-dt * 4.5)); legTick(dt); hud(); draw(); if ((saveT += dt) > 8) { saveT = 0; persist(); } }

    /* ---- joystick fixo no canto direito, para o polegar ---- */
    const JR = 62, base = () => ({ x: board.clientWidth - JR - 26, y: board.clientHeight - JR - 30 });
    let id = null; const drop = e => { if (e && e.pointerId !== id) return; id = null; joy = null; inp = { x: 0, y: 0 }; };
    function steer(e) { const r = board.getBoundingClientRect(), b = base(), dx = e.clientX - r.left - b.x, dy = e.clientY - r.top - b.y, d = Math.hypot(dx, dy); if (d < 9) { inp = { x: 0, y: 0 }; return; } const v = Math.min(1, .35 + (d - 9) / 34); inp = { x: dx / d * v, y: dy / d * v }; used = true; }
    // a área que responde é maior que o desenho; depois de tocar, o dedo pode sair dela
    board.addEventListener('pointerdown', e => { if (paused || id !== null) return; const r = board.getBoundingClientRect(), b = base(); if (Math.hypot(e.clientX - r.left - b.x, e.clientY - r.top - b.y) > JR + 34) return; id = e.pointerId; joy = 1; steer(e); try { board.setPointerCapture(id); } catch (_) {} });
    board.addEventListener('pointermove', e => { if (e.pointerId === id) steer(e); });
    board.addEventListener('pointerup', drop); board.addEventListener('pointercancel', drop);
    const go = () => { paused = false; last = performance.now(); const w = document.querySelector('.win'); if (w) w.remove(); };
    const stop = html => { paused = true; drop(); persist(); const w = document.createElement('div'); w.className = 'win'; w.innerHTML = html; document.body.append(w); return w; };
    function pause() { if (paused) return; const w = stop(`<div class="row"><button class="who lvl" aria-label="Nível"><img src="${face(hero, true)}" width="54" alt="">${ui.paws(ui.me().fmode + 1, 4)}</button><button class="big" aria-label="Continuar">${I.next}</button></div>`); $('.big', w).onclick = go; $('.lvl', w).onclick = () => { w.remove(); choose(play); }; }
    // Fim do dia: uma parada natural, sem perder nada.
    function night() { const w = stop(`<div class="moon">🌙</div><div class="tally"><span><img src="${face(hero, true)}" alt="">💤</span><span>❤️ <b>${S.served}</b></span><span><img src="${face(ICON.moeda)}" alt=""> <b>${S.earned}</b></span></div><button class="big" aria-label="Novo dia">${I.sun}</button>`); w.classList.add('night'); $('.big', w).onclick = () => { S.served = S.earned = 0; go(); }; }
    const vis = () => { if (document.hidden) { persist(); pause(); } }; document.addEventListener('visibilitychange', vis); addEventListener('resize', fit);
    on('.pause', pause); on('.back', ui.hub);
    ui.onLeave(() => { persist(); alive = false; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); removeEventListener('resize', fit); });
    fit(); hud(); last = performance.now(); raf = requestAnimationFrame(loop);
    if (location.hostname === 'localhost') window.__f = { S, C, leg, seen, set inp(v) { inp = v; } };
  }
  function open() {
    const d = data(), n = (d.built || []).length; if (!n && !d.coins) return play();
    ui.resume({ pic: n ? badge(n - 1) : `<span class="badge-s" style="background:#DFF3C8"><img src="${OWN['x:trigo']}" alt=""></span>`, sub: `${n} de ${ui.many(TOTAL, 'construção', 'construções')} · ${ui.many(d.coins || 0, 'moeda', 'moedas')}`, pct: n / TOTAL, go: play });
  }
  return { open, play, badge, wheat: OWN['x:trigo'], data, TOTAL };
};
