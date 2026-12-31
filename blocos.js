// Quebra-blocos: desenho, toque e telas. As regras estão em blocos-core.js.
window.Blocos = ui => {
  const C = BlocosCore, { $, $$, app, on, I } = ui, TOTAL = C.LEVELS.length;
  const COLORS = { r: '#FF4D5E', o: '#FF8A2B', y: '#FFC92B', g: '#35CE6B', b: '#2F9BFF', p: '#9B5CFF', w: '#DCE5F5', 2: '#5D86C9', 3: '#C98A2B', '#': '#697084', '*': '#C22B3A', '?': '#FF6FC0' };
  const BOSS = ['🦂', '🐙', '🤖', '👾', '🐉'], PRIZE = '🏆 🎮 🏀 🚀 🎸 ⚔️ 🛡️ 💎 🧭 🏹 🎯 ⚽ 🔭 🧲 🔥 🌋 👑 🪐 🎲 ☄️ 🗝️ 🥇 🛸 🔱 🏰'.split(' ');
  const POWER = { multi: '🎱', big: '↔️', laser: '⚡', fire: '🔥', magnet: '🧲', slow: '🐢', shield: '🛡️', life: '❤️', small: '🤏', fast: '🌪️' };
  const PAL = [['#0B1238', '#23408E', '#3FD0FF'], ['#1B0B3B', '#5A2A9C', '#FF6FD8'], ['#04252B', '#0E6B6B', '#5CFFC4'], ['#2B0A16', '#8A2340', '#FFB03F'], ['#0A0A14', '#3A3A66', '#C9B8FF']];
  const pal = l => PAL[Math.floor(l / 6) % 5], bossOf = l => BOSS[Math.floor(l / 6) % 5];
  const prize = l => C.isBoss(l) ? bossOf(l) : PRIZE[(l - Math.floor(l / 6)) % PRIZE.length];
  const badge = l => `<span class="badge-s" style="background:radial-gradient(circle at 50% 35%,${pal(l)[1]},${pal(l)[0]})"><img src="${Art.face('e:' + prize(l))}" alt=""></span>`;
  const data = () => { const m = ui.me(); return m.bk || (m.bk = { done: 0, st: {}, fail: {} }); };
  const mode = () => ui.me().bmode ?? 2;
  const LIST = [{ m: 0, n: 'Iniciante', k: 'pinto' }, { m: 1, n: 'Fácil', k: 'coelho' }, { m: 2, n: 'Médio', k: 'raposa' }, { m: 3, n: 'Difícil', k: 'leao' }];
  const choose = cb => ui.chooseMode(() => { data().asked = 1; ui.save(); cb(); }, 'bmode', LIST);
  const sky = l => { const [a, b] = pal(l); const dots = Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 137) % 400}" cy="${(i * 211) % 800}" r="${(.6 + i % 4 * .45).toFixed(2)}" fill="#fff" opacity="${(.25 + i % 5 * .12).toFixed(2)}"/>`).join('');
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="a" cy=".25" r=".95"><stop stop-color="${b}"/><stop offset="1" stop-color="${a}"/></radialGradient></defs><rect width="400" height="800" fill="url(#a)"/>${dots}</svg>`)}")`; };

  function map() {
    const d = data(), now = d.done, open = ui.me().open; $('#sky').style.backgroundImage = sky(24);
    let h = ''; for (let w = 0; w * 6 < Math.max(TOTAL, now + 1); w++) { h += `<div class="world dark" style='background-image:${sky(w * 6)}'>`;
      for (let l = w * 6; l < w * 6 + 6; l++) h += `<button class="lv ${l < now ? '' : l === now ? 'now' : open ? '' : 'lock'} ${C.isBoss(l) ? 'bossy' : ''}" data-l="${l}" aria-label="Fase ${l + 1}">${l < now ? badge(l) + ui.starRow(d.st[l] || 1) : C.isBoss(l) ? `<img class="bi" src="${Art.face('e:' + bossOf(l))}" alt="Chefão">` : l + 1}</button>`; h += '</div>'; }
    ui.screen(`<div class="bar"><button class="round back" aria-label="Jogos">${I.home}</button><button class="who" aria-label="Dificuldade"><img src="${Art.face(ui.me().av, true)}" width="54" alt="">${ui.paws(mode() + 1, 4)}</button><button class="round book" aria-label="Álbum">${I.book}</button></div><div class="scroll">${h}</div>`);
    on('.back', ui.hub); on('.book', () => ui.album(map)); on('.who', () => choose(map));
    on('.lv', b => { const l = +b.dataset.l; if (l <= now || open) enter(l); else b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 200); });
    ui.halves(half); const n = $('.now'); if (n) n.scrollIntoView({ block: 'center' });
    if (!d.asked) choose(map); // cada jogador escolhe o nível na primeira vez
  }

  // Fases pela metade, por fase e nível; ficam as 5 últimas.
  const key = l => l + ':' + mode(), half = l => (data().cur || {})[key(l)];
  function enter(l) {
    const q = half(l); if (!q) return play(l); const n = q.b.filter(v => v > 0).length, all = q.b.filter(v => v >= 0).length, boss = q.B !== undefined;
    ui.resume({ pic: boss ? `<span class="badge-s" style="background:#241E55"><img src="${Art.face('e:' + bossOf(l))}" alt=""></span>` : badge(l), sub: `Fase ${l + 1} · ${boss ? '' : `${n === 1 ? 'falta' : 'faltam'} ${ui.many(n, 'bloco', 'blocos')} · `}${ui.many(q.n, 'vida', 'vidas')}`, pct: boss ? 1 - q.B / q.M : 1 - n / Math.max(1, all), go: () => play(l), fresh: () => { delete data().cur[key(l)]; } });
  }
  function play(level) {
    $('#sky').style.backgroundImage = sky(level);
    ui.screen(`<div class="bar"><button class="round back" aria-label="Voltar ao mapa">${I.back}</button><div class="lives"></div><button class="round pause" aria-label="Pausa">${I.pause}</button></div><div id="board"><canvas id="cv"></canvas></div>`, 'blocos');
    const cv = $('#cv'), x = cv.getContext('2d'), board = $('#board'), acc = pal(level)[2], d = data();
    let S, k = 1, ox = 0, dpr = 1, raf = 0, last = 0, paused = false, alive = true, shake = 0, parts = [], texts = [], sprites = {}, trail = [], ended = false, flash = 0, id = null, px = 0, abs = false;
    // em pé, sobra uma faixa embaixo só para o dedo: ele guia a barra sem ficar em cima dela
    const Z = board.clientHeight > board.clientWidth ? 66 : 0, T = Math.round(Math.max(520, Math.min(700 + Z, C.W * board.clientHeight / Math.max(1, board.clientWidth)))), H = T - Z;
    S = C.create(level, mode(), H, Math.random, mode() < 3 && (d.fail[level] || 0) >= 2); const K = key(level); C.restore(S, (d.cur || {})[K]); let saveT = 0;
    const persist = () => { const c = d.cur || (d.cur = {}); if (S.over) { if (!c[K]) return; delete c[K]; } else { if (!C.touched(S)) return; delete c[K]; c[K] = { ...C.pack(S), ...(S.boss ? { M: S.boss.max } : {}) }; Object.keys(c).slice(0, -5).forEach(q => delete c[q]); } ui.save(); };
    function fit() { dpr = Math.min(2, devicePixelRatio || 1); const w = board.clientWidth, h = board.clientHeight; k = Math.min(w / C.W, h / T); ox = (w - C.W * k) / 2; cv.width = w * dpr; cv.height = h * dpr; sprites = {}; if (alive) draw(); }
    const sprite = (key, w, h, fn) => { if (sprites[key]) return sprites[key]; const c = document.createElement('canvas'), q = k * dpr; c.width = Math.ceil(w * q); c.height = Math.ceil(h * q); const g = c.getContext('2d'); g.scale(q, q); fn(g); return sprites[key] = c; };
    const emoji = (ch, s) => sprite(ch + s, s * 1.3, s * 1.3, g => { g.font = `${s}px "Apple Color Emoji","Segoe UI Emoji",sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, s * .65, s * .7); });
    const put = (c, X, Y) => { const w = c.width / k / dpr, h = c.height / k / dpr; x.drawImage(c, X - w / 2, Y - h / 2, w, h); };
    const rr = (g, a, b, w, h, r) => { g.beginPath(); g.moveTo(a + r, b); g.arcTo(a + w, b, a + w, b + h, r); g.arcTo(a + w, b + h, a, b + h, r); g.arcTo(a, b + h, a, b, r); g.arcTo(a, b, a + w, b, r); g.closePath(); };
    const brick = b => sprite('k' + b.c + (b.c === '#' ? '' : b.hp), C.BW, C.BH, g => {
      g.fillStyle = COLORS[b.c]; rr(g, 1, 1, C.BW - 2, C.BH - 2, 4); g.fill(); g.save(); g.clip();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, 0, C.BW, 5); g.fillStyle = 'rgba(0,0,0,.24)'; g.fillRect(0, C.BH - 5, C.BW, 5);
      if (b.c === '#') { g.fillStyle = 'rgba(255,255,255,.5)'; for (const X of [6, C.BW - 6]) { g.beginPath(); g.arc(X, C.BH / 2, 1.8, 0, 7); g.fill(); } }
      if (b.c === '2' || b.c === '3') { g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1.4; for (let i = 0; i < b.hp; i++) { rr(g, 4 + i * 2.6, 4 + i * 1.7, C.BW - 8 - i * 5.2, C.BH - 8 - i * 3.4, 2.5); g.stroke(); }
        const cr = b.max - b.hp; if (cr > 0) { g.strokeStyle = 'rgba(10,10,30,.75)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(9, 1); g.lineTo(14, 8); g.lineTo(10, 12); g.lineTo(16, 18); if (cr > 1) { g.moveTo(29, 1); g.lineTo(24, 7); g.lineTo(28, 12); g.lineTo(23, 18); } g.stroke(); } }
      g.restore();
      if (b.c === '*') { g.font = '12px "Apple Color Emoji",sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('💣', C.BW / 2, C.BH / 2 + 1); }
      if (b.c === '?') { g.fillStyle = '#fff'; g.font = '900 14px ui-rounded,system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', C.BW / 2, C.BH / 2 + 1); } });
    const spark = (X, Y, c, n, v = 150) => { for (let i = 0; i < n && parts.length < 220; i++) { const a = Math.random() * 6.283, q = v * (.3 + Math.random()); parts.push({ X, Y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, c, t: .35 + Math.random() * .4, r: 1.5 + Math.random() * 3 }); } };
    const say = (t, X, Y, s = 20, c = '#fff') => texts.push({ t, X: Math.max(40, Math.min(C.W - 40, X)), Y, s, c, a: .9 });
    const lives = () => { $('.lives').innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 21C4 15 2 11 2 7.6A5.2 5.2 0 0 1 12 5.500a5.200 5.200 0 0 1 10 2.100C22 11 20 15 12 21z" fill="#FF4D6D" stroke="#fff" stroke-width="1.600"/></svg>'.repeat(Math.max(0, S.lives)); };
    function events() { for (const [e, b, n] of S.ev) {
      const X = b && b.x + (b.w && b.c ? b.w / 2 : 0), Y = b && b.y + (b.h && b.c ? b.h / 2 : 0);
      if (e === 'break') { spark(X, Y, COLORS[b.c], 9); if (n >= 5 && n % 5 === 0) say('x' + n, X, Y, Math.min(44, 20 + n * .7), '#FFE14D'); }
      else if (e === 'crack' || e === 'tink') spark(X, Y, '#fff', 3, 90);
      else if (e === 'boom') { shake = Math.max(shake, 9); spark(X, Y, '#FFB03F', 26, 260); }
      else if (e === 'boss') { spark(b.x, b.y + 20, '#fff', 6, 180); shake = Math.max(shake, 3); }
      else if (e === 'bossdead') { shake = 18; for (let i = 0; i < 4; i++) spark(b.x + i * 16 - 24, b.y, ['#FFE14D', '#FF4D5E', '#fff', acc][i], 40, 330); }
      else if (e === 'zap') { flash = .3; S.zapAt = { X, Y }; spark(X, Y, '#BFE9FF', 22, 220); }
      else if (e === 'power') { say(POWER[b], S.pad.x, S.pad.y - 34, 30); spark(S.pad.x, S.pad.y, acc, 14); lives(); }
      else if (e === 'shield') spark(b.x, H - 12, '#7CF3FF', 20, 200);
      else if (e === 'hurt') { shake = 7; spark(S.pad.x, S.pad.y, '#FF4D5E', 18); }
      else if (e === 'spawn') spark(X, Y, '#fff', 8, 70);
      else if (e === 'lost') { shake = 10; lives(); } }
      S.ev.length = 0; }
    function draw() {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); const q = k * dpr, sx = (Math.random() - .5) * shake, sy = (Math.random() - .5) * shake;
      x.setTransform(q, 0, 0, q, (ox + sx * k) * dpr, sy * q); x.fillStyle = 'rgba(0,0,0,.26)'; rr(x, 0, 0, C.W, H, 14); x.fill(); x.strokeStyle = acc; x.globalAlpha = .35; x.lineWidth = 2; x.stroke(); x.globalAlpha = 1;
      for (const b of S.bricks) if (b.on) x.drawImage(brick(b), b.x, b.y, C.BW, C.BH);
      const B = S.boss; if (B && B.hp > 0) { x.save(); x.translate(B.x, B.y); x.rotate(Math.sin((B.t || 0) * 3) * .08); const z = B.hit > 0 ? 1.12 : 1; x.scale(z, z); if (B.rage) { x.fillStyle = 'rgba(255,60,60,.3)'; x.beginPath(); x.arc(0, 0, B.r + 7, 0, 7); x.fill(); } put(emoji(BOSS[B.k], 78), 0, 0); x.restore();
        x.fillStyle = 'rgba(255,255,255,.22)'; rr(x, 60, 10, 240, 11, 5.5); x.fill(); x.fillStyle = B.rage ? '#FF4D5E' : '#FFC92B'; rr(x, 60, 10, Math.max(11, 240 * B.hp / B.max), 11, 5.5); x.fill(); }
      if (S.shield) { x.strokeStyle = '#7CF3FF'; x.lineWidth = 4; x.beginPath(); x.moveTo(6, H - 12); x.lineTo(C.W - 6, H - 12); x.stroke(); }
      for (const p of S.drops) { x.fillStyle = p.bad ? '#D3263B' : '#1FA45B'; x.strokeStyle = '#fff'; x.lineWidth = 2; rr(x, p.x - 19, p.y - 13, 38, 26, 13); x.fill(); x.stroke(); put(emoji(POWER[p.k], 17), p.x, p.y); }
      x.fillStyle = '#9BF6FF'; for (const l of S.lasers) x.fillRect(l.x - 1.5, l.y - 9, 3, 14);
      for (const s of S.shots) { x.fillStyle = '#FF4D5E'; x.beginPath(); x.arc(s.x, s.y, 7, 0, 7); x.fill(); x.fillStyle = '#FFE14D'; x.beginPath(); x.arc(s.x, s.y, 3.4, 0, 7); x.fill(); }
      const fire = S.fx.fire > 0, hot = S.t > 75;
      for (const t of trail) { x.globalAlpha = t.a * .45; x.fillStyle = fire ? '#FF7A1A' : hot ? '#FFC92B' : acc; x.beginPath(); x.arc(t.X, t.Y, 5.5 * t.a, 0, 7); x.fill(); } x.globalAlpha = 1;
      for (const b of S.balls) { x.fillStyle = fire ? '#FFB03F' : hot ? '#FFE98A' : '#fff'; x.beginPath(); x.arc(b.x, b.y, b.r + (fire ? 1.5 : 0), 0, 7); x.fill(); }
      const p = S.pad, w = C.padW(S); x.fillStyle = S.fx.small > 0 ? '#FF4D5E' : acc; rr(x, p.x - w / 2, p.y, w, p.h, 6.5); x.fill(); x.fillStyle = 'rgba(255,255,255,.55)'; rr(x, p.x - w / 2 + 5, p.y + 2.5, w - 10, 3.5, 1.7); x.fill();
      if (S.fx.magnet > 0) { x.strokeStyle = '#FF6FC0'; x.lineWidth = 2.5; rr(x, p.x - w / 2 - 3, p.y - 3, w + 6, p.h + 6, 9); x.stroke(); }
      if (S.fx.laser > 0) { x.fillStyle = '#9BF6FF'; for (const s of [-1, 1]) x.fillRect(p.x + s * (w / 2 - 6) - 3, p.y - 7, 6, 9); }
      if (Z) { const on = id !== null && abs, Y = H + Z / 2, X = Math.max(26, Math.min(C.W - 26, p.x)), g = on ? 1 : .8; x.fillStyle = 'rgba(255,255,255,.1)'; rr(x, 4, H + 8, C.W - 8, Z - 14, (Z - 14) / 2); x.fill(); x.globalAlpha = .35; x.strokeStyle = acc; x.lineWidth = 3; x.setLineDash([3, 5]); x.beginPath(); x.moveTo(p.x, p.y + p.h + 3); x.lineTo(X, Y - 25); x.stroke(); x.setLineDash([]); x.globalAlpha = g; x.fillStyle = acc; x.beginPath(); x.arc(X, Y + 1, 24, 0, 7); x.fill(); x.fillStyle = '#fff'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(X + s * 16, Y + 1); x.lineTo(X + s * 6, Y - 7); x.lineTo(X + s * 6, Y + 9); x.closePath(); x.fill(); } x.globalAlpha = 1; }
      if (S.waiting && !S.over && id === null) put(emoji('👆', 34), p.x + Math.sin(performance.now() / 420) * 46, Z ? H + Z / 2 + 14 : p.y - 62);
      for (const s of parts) { x.globalAlpha = Math.min(1, s.t * 3); x.fillStyle = s.c; x.fillRect(s.X - s.r, s.Y - s.r, s.r * 2, s.r * 2); } x.globalAlpha = 1;
      if (flash > 0 && S.zapAt) { x.strokeStyle = '#E6F9FF'; x.lineWidth = 5 * flash / .3; x.beginPath(); let X = S.zapAt.X + 20; x.moveTo(X, 0); for (let i = 1; i < 7; i++) x.lineTo(S.zapAt.X + (Math.random() - .5) * 34, S.zapAt.Y * i / 7); x.lineTo(S.zapAt.X, S.zapAt.Y); x.stroke(); }
      x.textAlign = 'center'; for (const t of texts) { x.globalAlpha = Math.min(1, t.a * 2); x.font = `900 ${t.s}px ui-rounded,system-ui,"Apple Color Emoji",sans-serif`; x.lineWidth = 5; x.strokeStyle = 'rgba(0,0,0,.55)'; x.strokeText(t.t, t.X, t.Y); x.fillStyle = t.c; x.fillText(t.t, t.X, t.Y); } x.globalAlpha = 1;
    }
    function loop(now) { if (!alive) return; raf = requestAnimationFrame(loop); const dt = Math.max(0, Math.min(.034, (now - last) / 1000)); last = now; if (paused) return; if ((saveT += dt) > 5) { saveT = 0; persist(); }
      for (let i = 0; i < 2; i++) C.step(S, dt / 2); events();
      for (const b of S.balls) if (b.stuck === null) trail.push({ X: b.x, Y: b.y, a: 1 }); trail.forEach(t => { t.a -= dt * 5; }); trail = trail.filter(t => t.a > 0).slice(-70);
      parts.forEach(p => { p.t -= dt; p.X += p.vx * dt; p.Y += p.vy * dt; p.vy += 420 * dt; }); parts = parts.filter(p => p.t > 0); texts.forEach(t => { t.a -= dt; t.Y -= 32 * dt; }); texts = texts.filter(t => t.a > 0);
      shake = Math.max(0, shake - dt * 32); flash = Math.max(0, flash - dt); draw(); if (S.over && !ended) finish(); }
    // Na faixa de baixo a barra segue o dedo, 1 para 1. No resto da tela, arrastar empurra a barra.
    const go = e => { S.pad.x = (e.clientX - board.getBoundingClientRect().left - ox) / k; };
    board.addEventListener('pointerdown', e => { if (paused) { resume(); return; } if (id !== null) return; id = e.pointerId; px = e.clientX; abs = Z > 0 && (e.clientY - board.getBoundingClientRect().top) / k > H - 8; if (abs) go(e); try { board.setPointerCapture(id); } catch (_) {} });
    board.addEventListener('pointermove', e => { if (paused) return; if (e.pointerType === 'mouse') { go(e); return; } if (e.pointerId !== id) return; if (abs) { go(e); return; } S.pad.x += (e.clientX - px) / k * 1.35; px = e.clientX; });
    const up = e => { if (e.pointerId !== id) return; id = null; if (!paused && !S.over && S.balls.some(b => b.stuck !== null)) C.launch(S); };
    board.addEventListener('pointerup', up); ['pointercancel', 'lostpointercapture'].forEach(n => board.addEventListener(n, e => { if (e.pointerId === id) id = null; }));
    const veil = () => { let v = $('.veil'); if (!v) { v = document.createElement('div'); v.className = 'veil'; v.innerHTML = I.next; board.append(v); } };
    const pause = () => { if (S.over || paused) return; paused = true; id = null; persist(); veil(); }, resume = () => { paused = false; last = performance.now(); const v = $('.veil'); if (v) v.remove(); };
    const vis = () => { if (document.hidden) { persist(); pause(); } }; document.addEventListener('visibilitychange', vis); addEventListener('resize', fit);
    on('.pause', () => paused ? resume() : pause()); on('.back', map);
    ui.onLeave(() => { persist(); alive = false; cancelAnimationFrame(raf); document.removeEventListener('visibilitychange', vis); removeEventListener('resize', fit); });
    async function finish() { ended = true; const won = S.over === 'win', fresh = level === d.done; let got = 0;
      if (won) { got = S.lost === 0 ? 3 : S.lost === 1 ? 2 : 1; d.st[level] = Math.max(d.st[level] || 0, got); delete d.fail[level]; if (fresh) d.done = level + 1; ui.confetti(); } else d.fail[level] = (d.fail[level] || 0) + 1; persist();
      ui.save(); await ui.wait(won ? 1100 : 700); if (!alive) return; alive = false; cancelAnimationFrame(raf);
      const box = document.createElement('div'); box.className = 'win'; document.body.append(box);
      box.innerHTML = (won ? `<div class="prize">${badge(level)}</div>${ui.starRow(got)}` : `<img class="sad" src="${Art.face(S.boss ? 'e:' + BOSS[S.boss.k] : 'e:💔')}" alt="">`) + `<div class="row"><button class="round" aria-label="Mapa">${I.home}</button><button class="big" aria-label="${won ? 'Próxima fase' : 'Tentar de novo'}">${won ? I.next : I.retry}</button></div>`;
      if (won) ui.burst(innerWidth / 2, innerHeight * .42, 60, 1.5); $('.round', box).onclick = map; $('.big', box).onclick = () => play(won ? level + 1 : level); }
    lives(); fit(); last = performance.now(); raf = requestAnimationFrame(loop);
    if (location.hostname === 'localhost') window.__b = { get S() { return S; }, C, play };
  }
  return { map, play, badge, data, TOTAL };
};
