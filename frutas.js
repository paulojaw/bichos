// Juntar frutas: desenho, toque e telas. As regras estão em frutas-core.js.
window.Frutas = ui => {
  const C = FrutasCore, { $, on, I } = ui, TAU = Math.PI * 2, W = C.W, LINE = C.LINE;
  const FR = ['🍒', '🍓', '🍇', '🍋', '🍊', '🍎', '🍐', '🍑', '🍍', '🥥', '🍉'];
  const COL = [['#FFC2CB', '#E0364C'], ['#FFD0DC', '#FF5B86'], ['#E3D0FA', '#8E5BD0'], ['#FFF6B8', '#EBC21A'], ['#FFDDB0', '#FF922B'], ['#FFC9BE', '#E5402F'], ['#E5F6B8', '#8CC63F'], ['#FFE0CF', '#FF9C74'], ['#FFEFB5', '#D9A514'], ['#E9D8C8', '#8F6240'], ['#C9F2CD', '#2F9E4F']];
  const LIST = [{ m: 0, n: 'Iniciante', k: 'pinto' }, { m: 1, n: 'Fácil', k: 'coelho' }, { m: 2, n: 'Médio', k: 'raposa' }, { m: 3, n: 'Difícil', k: 'leao' }], TOTAL = FR.length + 1;
  const data = () => { const m = ui.me(); return m.fr || (m.fr = { rec: {}, made: -1, supers: 0, cur: {} }); };
  const has = i => i < FR.length ? i <= data().made : data().supers > 0;
  const badge = i => `<span class="badge-s" style="background:${i < FR.length ? COL[i][0] : '#FFF0B0'}"><img src="${Art.face('e:' + (FR[i] || '👑'))}" alt=""></span>`;
  const choose = cb => ui.chooseMode(() => { ui.save(); cb(); }, 'rmode', LIST);
  const PARTY = ['#FFD034', '#FF6B8B', '#46B4F0', '#7C6CF5', '#5DD07E'];

  function play() {
    if (ui.me().rmode === undefined) { ui.me().rmode = 0; ui.screen('<div></div>', 'frutas'); choose(play); return; }
    const mode = ui.me().rmode, d = data();
    ui.screen(`<div class="bar"><button class="round back" aria-label="Jogos">${I.home}</button><div class="coins pts"><b>0</b><small></small></div><div class="next" aria-label="Próxima"><canvas width="132" height="132"></canvas></div><button class="round pause" aria-label="Pausa">${I.pause}</button></div><div class="chain">${FR.map((_, i) => `<i data-i="${i}"><img src="${Art.face('e:' + FR[i])}" alt=""></i>`).join('')}</div><div id="board"><canvas id="cv"></canvas></div>`, 'frutas');
    $('#sky').style.backgroundImage = 'linear-gradient(#5B3FA8,#B25FB8 55%,#FF9F8A)';
    const cv = $('#cv'), x = cv.getContext('2d'), board = $('#board'), nx = $('.next canvas').getContext('2d');
    const saved = d.cur[mode], H = Math.round(Math.max(520, Math.min(680, W * board.clientHeight / Math.max(1, board.clientWidth) - 6))), S = C.create(mode, H, Math.random, saved);
    let k = 1, ox = 0, dpr = 1, sp = {}, raf = 0, last = 0, alive = true, paused = false, aimX = W / 2, id = null, parts = [], texts = [], ghosts = [], shake = 0, tm = 0, shown = {}, idle = 0, cat = 0, saveT = 0, ended = false, wish = null, armed = false, dn = null; const rec0 = d.rec[mode] || 0;
    const persist = () => { if (S.over) delete d.cur[mode]; else d.cur[mode] = C.pack(S); ui.save(); };
    const canvas = (w, h, q, fn) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w * q)); c.height = Math.max(1, Math.ceil(h * q)); const g = c.getContext('2d'); g.scale(q, q); fn(g); return c; };
    const glyph = (g, ch, s, X, Y) => { g.font = `${s}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const m = g.measureText(ch); g.fillText(ch, X + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, Y + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); };
    function paint(g, b, r) { // bola centrada em (r, r)
      if (b.k < 0) { const wild = b.sp === 'wild'; if (wild) { for (let i = 0; i < 6; i++) { g.fillStyle = ['#FF5B6E', '#FF9F40', '#FFD93B', '#4CD07D', '#46B4F0', '#9B6CF5'][i]; g.beginPath(); g.moveTo(r, r); g.arc(r, r, r - 1, i * TAU / 6, (i + 1) * TAU / 6 + .02); g.fill(); } g.fillStyle = 'rgba(255,255,255,.88)'; g.beginPath(); g.arc(r, r, r * .7, 0, TAU); g.fill(); } else { g.fillStyle = '#FFD9D9'; g.beginPath(); g.arc(r, r, r - 1, 0, TAU); g.fill(); g.strokeStyle = '#E0364C'; g.lineWidth = 2.5; g.stroke(); } glyph(g, wild ? '⭐' : '💣', r * 1.05, r, r); return; }
      const [a, c] = COL[b.k], q = g.createRadialGradient(r * .7, r * .6, r * .1, r, r, r); q.addColorStop(0, '#fff'); q.addColorStop(.45, a); q.addColorStop(1, a); g.fillStyle = q; g.beginPath(); g.arc(r, r, r - 1.5, 0, TAU); g.fill(); g.strokeStyle = c; g.lineWidth = Math.max(2, r * .07); g.beginPath(); g.arc(r, r, r - g.lineWidth / 2 - .3, 0, TAU); g.stroke(); glyph(g, FR[b.k], r * 1.3, r, r); }
    const sprite = b => { const key = b.k < 0 ? b.sp : b.k, r = C.rad(S, b.k); return sp[key] || (sp[key] = canvas(r * 2, r * 2, k * dpr, g => paint(g, b, r))); };
    const put = (b, X, Y, a, r, sq = 0) => { x.save(); x.translate(X, Y); x.scale(1 + sq, 1 - sq); x.rotate(a); x.drawImage(sprite(b), -r, -r, r * 2, r * 2); x.restore(); };
    function fit() { dpr = Math.min(2, devicePixelRatio || 1); const w = board.clientWidth, h = board.clientHeight; k = Math.min(w / (W + 12), h / (S.H + 8)); ox = (w - W * k) / 2; cv.width = w * dpr; cv.height = h * dpr; sp = {}; draw(); }
    const spark = (X, Y, c, n, v = 160) => { for (let i = 0; i < n && parts.length < 200; i++) { const a = Math.random() * TAU, q = v * (.3 + Math.random()); parts.push({ X, Y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - 60, c: Array.isArray(c) ? c[i % c.length] : c, t: .4 + Math.random() * .4, r: 2 + Math.random() * 3.4 }); } };
    const say = (t, X, Y, s, c = '#FFE14D') => texts.push({ t, X: Math.max(50, Math.min(W - 50, X)), Y: Math.max(50, Y), s, c, a: 1 });
    function events() { for (const [e, b, n, pts, fresh] of S.ev) {
      if (e === 'join') { spark(b.x, b.y, [COL[b.k][1], '#fff', '#FFE14D'], 8 + b.k * 3, 130 + b.k * 22); say(n > 1 ? `x${n}` : '+' + pts, b.x, b.y - b.r, n > 1 ? Math.min(56, 26 + n * 6) : 20, n > 1 ? '#FFE14D' : '#fff'); if (b.k >= 6) shake = Math.max(shake, b.k);
        if (b.k > d.made) { d.made = b.k; persist(); chain(b.k); if (b.k > 3) { ui.confetti(); reward(b.k); } } else if (fresh) chain(b.k); idle = 0; }
      else if (e === 'super') { d.supers++; persist(); shake = 16; spark(b.x, b.y, PARTY, 90, 380); say('👑 +200', b.x, b.y, 44); ui.confetti(); reward(FR.length); }
      else if (e === 'boom') { shake = 12; spark(b.x, b.y, ['#FF9F40', '#FFE14D', '#fff'], 40, 320); }
      else if (e === 'pop') spark(b.x, b.y, COL[b.k][1], 8);
      else if (e === 'special') { const q = $('.next'); q.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.5) rotate(20deg)' }, { transform: 'none' }], 500); }
      else if (e === 'eat') ghosts.push({ b, X: b.x, Y: b.y, t: 0, w: ghosts.length * .035 });
      else if (e === 'rescue') { cat = 1.9; persist(); }
      if (e !== 'drop') shown.p = null; }
      S.ev.length = 0; }
    function chain(kk) { document.querySelectorAll('.chain i').forEach((q, i) => { q.className = i <= S.best || i <= d.made ? (i <= S.best ? 'on' : 'seen') : ''; if (i === kk) q.animate([{ transform: 'scale(1)' }, { transform: 'scale(2)' }, { transform: 'none' }], 500); }); }
    function reward(i) { const q = document.createElement('div'); q.className = 'got-it'; q.innerHTML = `<img src="${Art.face('e:' + (FR[i] || '👑'))}" alt="">`; board.append(q); q.animate([{ transform: 'translate(-50%,-50%) scale(0) rotate(-40deg)' }, { transform: 'translate(-50%,-50%) scale(1.1)', offset: .25 }, { transform: 'translate(-50%,-50%) scale(1)', offset: .75 }, { transform: 'translate(-50%,-50%) scale(0)' }], { duration: 1200, easing: 'ease-out' }).finished.then(() => q.remove(), () => q.remove()); }
    const rr = (a, b, w, h, r) => { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath(); };
    function draw() {
      const q = k * dpr; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.setTransform(q, 0, 0, q, ox * dpr + (Math.random() - .5) * shake * q * .6, (Math.random() - .5) * shake * q * .6);
      x.fillStyle = 'rgba(255,255,255,.2)'; rr(-5, LINE - 18, W + 10, S.H - LINE + 23, 20); x.fill(); x.fillStyle = '#FFF7EC'; rr(0, LINE - 13, W, S.H - LINE + 13, 15); x.fill();
      const dg = S.danger; if (dg > .12) { x.fillStyle = `rgba(255,70,90,${Math.min(.3, dg * .3) * (.6 + Math.sin(tm * 12) * .4)})`; rr(0, LINE - 13, W, S.H - LINE + 13, 15); x.fill(); }
      x.strokeStyle = dg > .12 ? '#FF4D5E' : 'rgba(178,95,184,.45)'; x.lineWidth = 3; x.setLineDash([10, 9]); x.beginPath(); x.moveTo(10, LINE); x.lineTo(W - 10, LINE); x.stroke(); x.setLineDash([]);
      const cr = C.rad(S, S.cur.k), X = C.aim(S, aimX), Y = LINE - 44;
      if (S.cd <= 0 && !S.over) { let hit = S.H; for (const b of S.balls) { const dx = Math.abs(b.x - X), m = b.r + cr; if (dx < m) hit = Math.min(hit, b.y - Math.sqrt(m * m - dx * dx) + cr); } x.strokeStyle = armed ? '#FF4D8D' : 'rgba(91,63,168,.3)'; x.lineWidth = armed ? 6 : 4; x.lineCap = 'round'; x.setLineDash([1, 12]); x.beginPath(); x.moveTo(X, Y + cr + 6); x.lineTo(X, Math.max(Y + cr + 6, hit - 4)); x.stroke(); x.setLineDash([]); }
      for (const b of S.balls) put(b, b.x, b.y, b.a, b.r, b.hit > 0 ? Math.sin(b.hit * 24) * .09 : 0);
      if (!S.over) { const z = S.cd > 0 ? Math.max(0, 1 - S.cd / .5) : 1; if (z > 0) put(S.cur, X, Y, 0, cr * z * (armed ? 1.06 + Math.sin(tm * 7) * .06 : 1)); }
      if (id === null && !S.over && (armed ? idle > (S.drops < 3 ? .5 : 5) : idle > 2.5 && S.drops < 3)) { x.globalAlpha = .9; if (armed) glyph(x, '👆', 44 - Math.abs(Math.sin(tm * 5)) * 9, X + 8, LINE + 62 + Math.abs(Math.sin(tm * 5)) * 14); else glyph(x, '👆', 44, X + Math.sin(tm * 3) * 60, LINE + 70); x.globalAlpha = 1; }
      if (cat > 0) { const z = Math.min(1, (1.9 - cat) * 4, cat * 4), im = face; if (im.complete) { const s = 150 * z * (1 + Math.sin(tm * 26) * .05); x.drawImage(im, W / 2 - s / 2, S.H * .5 - s / 2, s, s); } }
      for (const g of ghosts) { const t = Math.max(0, Math.min(1, (g.t - g.w) * 2.2)); put(g.b, g.X + (W / 2 - g.X) * t, g.Y + (S.H * .5 + 24 - g.Y) * t, t * 5, g.b.r * (1 - t * .75)); }
      for (const p of parts) { x.globalAlpha = Math.min(1, p.t * 3); x.fillStyle = p.c; x.beginPath(); x.arc(p.X, p.Y, p.r, 0, TAU); x.fill(); } x.globalAlpha = 1;
      x.textAlign = 'center'; x.textBaseline = 'middle'; for (const t of texts) { x.globalAlpha = Math.min(1, t.a * 2); x.font = `900 ${t.s}px ui-rounded,system-ui,"Apple Color Emoji",sans-serif`; x.lineWidth = 7; x.lineJoin = 'round'; x.strokeStyle = 'rgba(60,30,90,.75)'; x.strokeText(t.t, t.X, t.Y); x.fillStyle = t.c; x.fillText(t.t, t.X, t.Y); } x.globalAlpha = 1;
    }
    const face = new Image(); face.src = Art.face(ui.me().av, true);
    function hud() { if (shown.s !== S.score) { shown.s = S.score; $('.pts b').textContent = S.score; if (S.score > (d.rec[mode] || 0)) { if (rec0 && !shown.rec && S.score > rec0) { shown.rec = 1; $('.pts').classList.add('rec'); } d.rec[mode] = S.score; } $('.pts small').textContent = '★ ' + (d.rec[mode] || 0); }
      const key = S.next.k + (S.next.sp || '') + S.charge; if (shown.n !== key) { shown.n = key; nx.setTransform(1, 0, 0, 1, 0, 0); nx.clearRect(0, 0, 132, 132); nx.lineWidth = 11; nx.strokeStyle = 'rgba(255,255,255,.35)'; nx.beginPath(); nx.arc(66, 66, 58, 0, TAU); nx.stroke(); nx.strokeStyle = '#FFD034'; nx.lineCap = 'round'; nx.beginPath(); nx.arc(66, 66, 58, -1.57, -1.57 + TAU * Math.min(1, S.charge / S.M.charge)); if (S.charge) nx.stroke(); nx.translate(24, 24); paint(nx, S.next, 42); } }
    function loop(now) { if (!alive) return; raf = requestAnimationFrame(loop); const dt = Math.max(0, Math.min(.034, (now - last) / 1000)); last = now; if (paused) return;
      tm += dt; idle += dt; C.step(S, dt); if (wish !== null && S.cd <= 0) { if (C.drop(S, wish)) idle = 0; wish = null; } events(); parts.forEach(p => { p.t -= dt; p.X += p.vx * dt; p.Y += p.vy * dt; p.vy += 420 * dt; }); parts = parts.filter(p => p.t > 0); texts.forEach(t => { t.a -= dt * 1.1; t.Y -= 36 * dt; }); texts = texts.filter(t => t.a > 0); ghosts.forEach(g => { g.t += dt; }); ghosts = ghosts.filter(g => (g.t - g.w) * 2.2 < 1); cat = Math.max(0, cat - dt); shake = Math.max(0, shake - dt * 34);
      hud(); draw(); if ((saveT += dt) > 6) { saveT = 0; persist(); } if (S.over && !ended) finish(); }
    const at = e => (e.clientX - board.getBoundingClientRect().left - ox) / k;
    board.addEventListener('pointerdown', e => { if (paused || S.over || id !== null) return; id = e.pointerId; const X = at(e); dn = { X, near: armed && Math.abs(X - C.aim(S, aimX)) < Math.max(40, C.rad(S, S.cur.k) + 18), moved: false }; if (!dn.near) aimX = X; idle = 0; try { board.setPointerCapture(id); } catch (_) {} });
    board.addEventListener('pointermove', e => { if (e.pointerId !== id || !dn) return; const X = at(e); if (Math.abs(X - dn.X) > 10) dn.moved = true; if (dn.moved || !dn.near) aimX = X; });
    board.addEventListener('pointerup', e => { if (e.pointerId !== id) return; id = null; if (paused || S.over || !dn) return; idle = 0; if (!dn.near || dn.moved) { aimX = at(e); armed = true; return; } armed = false; if (!C.drop(S, aimX)) wish = aimX; }); // 1º toque mira (ou arrasta); tocar de novo ali solta; tocar longe mira outra vez. Cedo demais: cai assim que puder
    ['pointercancel', 'lostpointercapture'].forEach(n => board.addEventListener(n, e => { if (e.pointerId === id) id = null; }));
    function box(html) { const w = document.createElement('div'); w.className = 'win'; w.innerHTML = html; document.body.append(w); return w; }
    const fresh = () => { delete d.cur[mode]; S.over = true; ui.save(); play(); };
    function pause() { if (paused || S.over) return; paused = true; id = null; persist(); const w = box(`<button class="who lvl" aria-label="Nível"><img src="${face.src}" width="54" alt="">${ui.paws(mode + 1, 4)}</button><div class="row apart"><button class="round again" aria-label="Recomeçar">${I.retry.replace(/#fff/gi, '#3A2A36')}</button><button class="big" aria-label="Continuar">${I.next}</button></div>`);
      $('.big', w).onclick = () => { w.remove(); paused = false; last = performance.now(); }; $('.lvl', w).onclick = () => { w.remove(); choose(play); }; $('.again', w).onclick = e => { const b = e.currentTarget; if (b.classList.contains('sure')) return fresh(); b.classList.add('sure'); b.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 13l5.500 5.500L20 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'; b.setAttribute('aria-label', 'Confirmar: recomeçar'); setTimeout(() => { if (b.isConnected) { b.classList.remove('sure'); b.innerHTML = I.retry.replace(/#fff/gi, '#3A2A36'); b.setAttribute('aria-label', 'Recomeçar'); } }, 3000); }; }
    async function finish() { ended = true; const rec = !!shown.rec; ui.save(); persist(); await ui.wait(900); if (!alive) return; alive = false; cancelAnimationFrame(raf); const n = S.best >= 10 ? 3 : S.best >= 8 ? 2 : 1;
      const w = box(`<div class="prize">${badge(S.best)}</div>${ui.starRow(n)}<div class="tally"><span>${rec ? '🏆 ' : ''}<b>${S.score}</b></span></div><div class="row"><button class="round" aria-label="Jogos">${I.home}</button><button class="big" aria-label="Jogar de novo">${I.retry}</button></div>`); if (rec) ui.confetti(); $('.round', w).onclick = ui.hub; $('.big', w).onclick = play; }
    const vis = () => { if (document.hidden) { persist(); pause(); } }; document.addEventListener('visibilitychange', vis); addEventListener('resize', fit);
    on('.pause', pause); on('.back', ui.hub);
    ui.onLeave(() => { persist(); alive = false; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); removeEventListener('resize', fit); });
    chain(); fit(); hud(); last = performance.now(); raf = requestAnimationFrame(loop);
    if (location.hostname === 'localhost') window.__r = { S, C, get armed() { return armed; }, get aimX() { return aimX; }, get cat() { return cat; } };
  }
  function open() {
    const m = ui.me().rmode, d = data(), q = d.cur[m]; if (!q || !q.balls.length) return play();
    ui.resume({ pic: badge(Math.max(0, Math.min(FR.length - 1, q.best))), sub: `${q.score ? ui.many(q.score, 'ponto', 'pontos') + ' · ' : ''}maior fruta ${FR[Math.max(0, Math.min(FR.length - 1, q.best))]}`, go: play, fresh: () => { delete d.cur[m]; } });
  }
  return { open, play, badge, has, data, TOTAL };
};
