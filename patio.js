// Estacionamento: desenho, toque e telas. As regras estão em patio-core.js e as fases em patio-levels.js.
window.Patio = ui => {
  const C = PatioCore, LV = PatioLevels, { $, on, I } = ui, TOTAL = 40;
  const PRIZE = '🚗 🚕 🚙 🚌 🚓 🚑 🚒 🚐 🚋 🚚 🚛 🚜 🏎️ 🏍️ 🛵 🚲 🛴 🛺 🚎 🚂 🚆 🚇 🚊 🚝 🚄 🚃 🚠 🚡 🚁 ✈️ 🛩️ 🚀 🛸 ⛵ 🚤 🛶 ⛴️ 🛥️ 🛳️ 🚢'.split(' ');
  const LIST = [{ m: 0, n: 'Iniciante', k: 'pinto' }, { m: 1, n: 'Fácil', k: 'coelho' }, { m: 2, n: 'Médio', k: 'raposa' }, { m: 3, n: 'Difícil', k: 'leao' }];
  const COL = ['#2F9BFF', '#FFC02B', '#35B96B', '#9B5CFF', '#FF8A2B', '#18B7B0', '#F06FA7', '#7A8CA8', '#A5673F', '#5E6BE8', '#8CC63F', '#D9A514', '#C95BD0'];
  const data = () => { const m = ui.me(); return m.pt || (m.pt = { done: [0, 0, 0, 0], st: [{}, {}, {}, {}], cur: {} }); };
  const mode = () => ui.me().pmode ?? 0, has = i => i < Math.max(...data().done), badge = i => `<span class="badge-s" style="background:#E4ECF7"><img src="${Art.face('e:' + PRIZE[i])}" alt=""></span>`;
  const choose = cb => ui.chooseMode(() => { ui.save(); cb(); }, 'pmode', LIST);
  const FLOOR = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice"><rect width="400" height="800" fill="#9FD8A4"/>' + Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 137) % 400}" cy="${(i * 211) % 800}" r="${12 + i % 4 * 7}" fill="${i % 2 ? '#8CCB92' : '#B1E3B4'}"/>`).join('') + '</svg>')}")`;

  function map() {
    if (ui.me().pmode === undefined) { ui.me().pmode = 0; ui.screen('<div></div>'); $('#sky').style.backgroundImage = FLOOR; choose(map); return; }
    const m = mode(), d = data(), now = d.done[m], open = ui.me().open; $('#sky').style.backgroundImage = FLOOR; let h = '';
    for (let w = 0; w * 8 < TOTAL; w++) { h += '<div class="world lot">'; for (let l = w * 8; l < w * 8 + 8; l++) h += `<button class="lv ${l < now ? '' : l === now ? 'now' : open ? '' : 'lock'}" data-l="${l}" aria-label="Fase ${l + 1}">${l < now ? badge(l) + ui.starRow(d.st[m][l] || 1) : l + 1}</button>`; h += '</div>'; }
    ui.screen(`<div class="bar"><button class="round back" aria-label="Jogos">${I.home}</button><button class="who" aria-label="Dificuldade"><img src="${Art.face(ui.me().av, true)}" width="54" alt="">${ui.paws(m + 1, 4)}</button><button class="round book" aria-label="Álbum">${I.book}</button></div><div class="scroll">${h}</div>`);
    on('.back', ui.hub); on('.book', () => ui.album(map)); on('.who', () => choose(map));
    on('.lv', b => { const l = +b.dataset.l; if (l <= now || open) enter(l); else b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 200); });
    ui.halves(half); const n = $('.now'); if (n) n.scrollIntoView({ block: 'center' });
  }

  const half = l => { const q = data().cur[mode()]; return q && (q.p ? q.l === l && q : q['f' + l]); };
  function enter(l) {
    const q = half(l); if (!q) return play(l);
    ui.resume({ pic: badge(l), sub: `Fase ${l + 1} · ${ui.many(q.n, 'movimento feito', 'movimentos feitos')}`, go: () => play(l), fresh: () => { const c = data().cur, m = mode(); if (c[m].p) c[m] = {}; else delete c[m]['f' + l]; } });
  }
  // Visto de cima, sempre desenhado deitado, com a frente para a direita; na vertical, gira.
  function art(v, i) {
    const w = v.n * 100, me = i === 0, c = me ? '#EE3B4B' : COL[(i - 1) % COL.length], wheel = [[18, 5], [w - 40, 5], [18, 87], [w - 40, 87]].map(([a, b]) => `<rect x="${a}" y="${b}" width="24" height="9" rx="4" fill="#2A2F3A"/>`).join(''), light = `<rect x="${w - 11}" y="19" width="6" height="14" rx="3" fill="#FFF3B0"/><rect x="${w - 11}" y="67" width="6" height="14" rx="3" fill="#FFF3B0"/><rect x="6" y="20" width="5" height="12" rx="2" fill="#FF8080"/><rect x="6" y="68" width="5" height="12" rx="2" fill="#FF8080"/>`;
    const glass = (x, y, ww, h) => `<rect x="${x}" y="${y}" width="${ww}" height="${h}" rx="7" fill="#24344F"/><path d="M${x + 4} ${y + h - 8}V${y + 8}" stroke="#7FA6D8" stroke-width="4" stroke-linecap="round"/>`; let top;
    if (v.n === 2) top = `<rect x="5" y="10" width="${w - 10}" height="80" rx="25" fill="${c}"/><path d="M26 17H${w - 34}" stroke="#fff" stroke-opacity=".45" stroke-width="6" stroke-linecap="round"/>${light}<rect x="42" y="20" width="106" height="60" rx="17" fill="#24344F"/><rect x="62" y="17" width="60" height="66" rx="13" fill="${c}"/><rect x="62" y="17" width="60" height="66" rx="13" fill="#fff" fill-opacity=".2"/>`;
    else if (i % 2) top = `<rect x="5" y="9" width="${w - 10}" height="82" rx="17" fill="${c}"/>${light}<rect x="20" y="17" width="236" height="66" rx="10" fill="#fff" fill-opacity=".28"/>${[0, 1, 2, 3].map(q => `<rect x="${34 + q * 54}" y="30" width="38" height="40" rx="8" fill="#fff" fill-opacity=".5"/>`).join('')}${glass(262, 20, 19, 60)}`;
    else top = `<rect x="5" y="11" width="196" height="78" rx="9" fill="${c}"/>${[0, 1, 2, 3, 4].map(q => `<path d="M${30 + q * 36} 19V81" stroke="#000" stroke-opacity=".16" stroke-width="5"/>`).join('')}<path d="M16 19H190" stroke="#fff" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/><rect x="206" y="14" width="89" height="72" rx="17" fill="#F4F6FA"/>${light}${glass(246, 21, 21, 58)}`;
    return `<svg viewBox="0 0 ${w} 100" preserveAspectRatio="none"><rect x="9" y="15" width="${w - 12}" height="82" rx="22" fill="#1B2233" fill-opacity=".28"/>${wheel}${top}</svg>`;
  }

  function play(level) {
    const m = mode(), d = data(), raw = LV[m][level], best = parseInt(raw), cars = C.parse(raw.slice(String(best).length)), start = cars.map(v => v.h ? v.x : v.y); let moves = 0, hints = 0, hist = [], lastCar = null, nudged = false, busy = false, alive = true, cell = 60, tip = null, idle = 0;
    const tut = m === 0 && level < 3, key = 'f' + level, box = () => { let q = d.cur[m]; if (!q || q.p) q = d.cur[m] = q && q.p ? { ['f' + q.l]: q } : {}; return q; }; // uma posição guardada por fase, as 5 últimas
    const cur = box()[key]; if (cur && cur.p.length === cars.length && cur.r === raw) { cars.forEach((v, i) => { v[v.h ? 'x' : 'y'] = cur.p[i]; }); moves = cur.n; hints = cur.h || 0; hist = cur.u || []; lastCar = hist.length ? hist[hist.length - 1][0] : null; }
    $('#sky').style.backgroundImage = FLOOR;
    ui.screen(`<div class="bar"><button class="round back" aria-label="Voltar ao mapa">${I.back}</button><div class="coins mv"><b>${level + 1}</b><span class="stars mini"></span></div><button class="round undo" aria-label="Desfazer"><svg viewBox="0 0 24 24"><path d="M8 5L3.500 9.500 8 14M4 9.500h9.500a5.500 5.500 0 0 1 0 11H9" fill="none" stroke="#3A2A36" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="round again" aria-label="Recomeçar">${I.retry.replace(/#fff/gi, '#3A2A36')}</button><button class="round bulb" aria-label="Dica">${I.bulb}</button></div><div id="board"><div class="lotb"><div class="road"><i></i><i></i><i></i><img src="${Art.face('e:🏁')}" alt=""></div>${cars.map((v, i) => `<div class="car${i ? '' : ' me'}" data-i="${i}"><div class="turn">${art(v, i)}</div>${i ? '' : `<img src="${Art.face(ui.me().av, true)}" alt="">`}</div>`).join('')}</div></div>`, 'patio');
    const board = $('#board'), lot = $('.lotb'), els = [...document.querySelectorAll('.car')];
    const place = (i, p, anim) => { const v = cars[i], e = els[i], q = p ?? (v.h ? v.x : v.y); e.style.transition = anim ? 'transform .2s ease-out' : 'none'; e.style.transform = `translate(${(v.h ? q : v.x) * cell}px,${(v.h ? v.y : q) * cell}px)`; };
    const stars = () => hints > 3 ? (moves <= best * 2 + 4 ? 2 : 1) : moves <= best + Math.max(3, Math.round(best * .35)) ? 3 : moves <= best * 2 + 4 ? 2 : 1;
    const hud = () => { $('.mv .stars').outerHTML = ui.starRow(stars()); };
    function fit() { const w = board.clientWidth, h = board.clientHeight; cell = Math.floor(Math.min((w - 46) / 6, (h - 24) / 6, 92)); lot.style.cssText = `width:${cell * 6}px;height:${cell * 6}px;--c:${cell}px`; cars.forEach((v, i) => { const e = els[i], L = v.n * cell, t = $('.turn', e); e.style.width = (v.h ? L : cell) + 'px'; e.style.height = (v.h ? cell : L) + 'px'; t.style.width = L + 'px'; t.style.height = cell + 'px'; t.style.transform = v.h ? 'none' : `translateX(${cell}px) rotate(90deg)`; place(i); }); }
    const persist = () => { const q = box(); delete q[key]; if (hist.length) q[key] = { r: raw, p: cars.map(v => v.h ? v.x : v.y), n: moves, h: hints, u: hist.slice(-40) }; Object.keys(q).slice(0, -5).forEach(k => delete q[k]); ui.save(); };
    const untip = () => { tip = null; document.querySelectorAll('.ghost,.hand').forEach(e => e.remove()); els.forEach(e => e.classList.remove('glow')); };
    function commit(i, p) { const v = cars[i], a = v.h ? 'x' : 'y', old = v[a]; untip(); idle = 0; nudged = false; if (p !== old) { const c = i === lastCar ? 0 : 1; hist.push([i, old, c]); lastCar = i; v[a] = p; moves += c; hud(); persist(); if (tut && !(i === 0 && p === 4)) setTimeout(() => { if (alive && !busy && !tip && !drag) show(true); }, 450); } // empurrar o mesmo carro aos poucos vale um lance só
      place(i, p, true); if (i === 0 && p === 4) win(); }
    let drag = null;
    els.forEach((e, i) => { const v = cars[i];
      e.addEventListener('pointerdown', q => { if (busy || drag) return; idle = 0; document.querySelectorAll('.hand').forEach(h => h.remove()); const [a, b] = C.range(cars, i); drag = { i, a, b, p: v.h ? v.x : v.y, s: v.h ? q.clientX : q.clientY, q: v.h ? v.x : v.y, id: q.pointerId, e }; e.classList.add('held'); try { e.setPointerCapture(q.pointerId); } catch (_) {} });
      e.addEventListener('pointermove', q => { if (!drag || drag.e !== e || q.pointerId !== drag.id) return; const raw = drag.p + ((v.h ? q.clientX : q.clientY) - drag.s) / cell; drag.q = Math.max(drag.a - .06, Math.min(drag.b + .06, raw)); place(i, drag.q); if (i === 0 && drag.q >= 3.9) up(q); }); // encostou na saída: sai sozinho
      const up = q => { if (!drag || drag.e !== e || q.pointerId !== drag.id) return; const g = drag; drag = null; e.classList.remove('held'); let p = Math.max(g.a, Math.min(g.b, Math.round(g.q))); if (p === g.p && Math.abs(g.q - g.p) > .28) p = Math.max(g.a, Math.min(g.b, g.p + Math.sign(g.q - g.p)));
        if (g.a === g.b) e.firstChild.animate([{ marginLeft: '-4px' }, { marginLeft: '4px' }, { marginLeft: '0' }], 160); commit(i, p); };
      e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up); });
    function show(free) { if (busy) return; if (tip) return; const h = C.hint(cars); if (!h) return; if (!free) hints++; idle = 0; const i = h.moves ? h.i : 0, to = h.moves ? h.to : 4, v = cars[i]; tip = { i, to }; els[i].classList.add('glow'); const g = document.createElement('div'); g.className = 'ghost'; g.style.cssText = `width:${els[i].style.width};height:${els[i].style.height};transform:translate(${(v.h ? to : v.x) * cell}px,${(v.h ? v.y : to) * cell}px)`; lot.prepend(g); if (tut || free) { const f = document.createElement('div'), px = v.x * cell + (v.h ? v.n : 1) * cell / 2, py = v.y * cell + (v.h ? 1 : v.n) * cell / 2; f.className = 'hand'; f.textContent = '👆'; f.style.left = px + 'px'; f.style.top = py + 'px'; f.style.setProperty('--x', (v.h ? (to - v.x) * cell : 0) + 'px'); f.style.setProperty('--y', (v.h ? 0 : (to - v.y) * cell) + 'px'); lot.append(f); } hud(); }
    function undo() { if (busy || !hist.length) return; untip(); const [i, p, c = 1] = hist.pop(), v = cars[i]; v[v.h ? 'x' : 'y'] = p; moves = Math.max(0, moves - c); lastCar = hist.length ? hist[hist.length - 1][0] : null; idle = 0; place(i, p, true); hud(); persist(); }
    function again() { if (busy) return; untip(); cars.forEach((v, i) => { v[v.h ? 'x' : 'y'] = start[i]; place(i, start[i], true); }); hist = []; lastCar = null; moves = hints = idle = 0; hud(); persist(); if (tut) setTimeout(() => { if (alive && !busy && !tip) show(true); }, 500); }
    async function win() { busy = true; const got = stars(); delete box()[key]; d.st[m][level] = Math.max(d.st[m][level] || 0, got); if (level === d.done[m]) d.done[m]++; ui.save(); const e = els[0]; await ui.wait(210); e.style.transition = 'transform .75s cubic-bezier(.5,0,.8,.5)'; e.style.transform = `translate(${cell * 6 + innerWidth}px,${2 * cell}px)`; ui.confetti(); els.slice(1).forEach((q, i) => q.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(1.35)' }, { filter: 'brightness(1)' }], { duration: 260, delay: i * 45 }));
      await ui.wait(850); if (!alive) return; const last = level + 1 >= TOTAL, w = document.createElement('div'); w.className = 'win'; w.innerHTML = `<div class="prize">${badge(level)}</div>${ui.starRow(got)}<div class="row"><button class="round" aria-label="Mapa">${I.home}</button><button class="big" aria-label="${last ? 'Mapa' : 'Próxima fase'}">${I.next}</button></div>`; document.body.append(w); ui.burst(innerWidth / 2, innerHeight * .42, 50, 1.3); $('.round', w).onclick = map; $('.big', w).onclick = () => last ? map() : play(level + 1); }
    addEventListener('resize', fit); ui.onLeave(() => { alive = false; clearInterval(tm); removeEventListener('resize', fit); });
    // primeira fase de todas: a mão mostra o que arrastar
    // ajuda de graça para quem travou: o carro certo balança e, depois, aparece aonde ele vai
    const [T1, T2] = [[20, 35], [20, 35], [45, 80], [90, Infinity]][m], nudge = () => { const h = C.hint(cars); if (!h) return; nudged = true; els[h.moves ? h.i : 0].firstChild.animate([{ rotate: '0deg' }, { rotate: '-4deg' }, { rotate: '4deg' }, { rotate: '0deg' }], { duration: 350, iterations: 3 }); };
    const tm = setInterval(() => { if (busy || drag || document.hidden) return; idle++; const q = moves > best * 2 + 6 ? .5 : 1; if (tut ? idle >= 1 : idle >= T2 * q || level === 0 && !moves && idle >= 3) show(true); else if (idle >= T1 * q && !nudged && !tip) nudge(); }, 1000);
    on('.back', map); on('.undo', undo); on('.again', again); on('.bulb', () => show()); fit(); hud();
    if (location.hostname === 'localhost') window.__p = { cars, C, commit, get moves() { return moves; } };
  }
  return { map, play, badge, has, data, TOTAL };
};
