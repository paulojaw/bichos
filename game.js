(() => {
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), { KINDS, face, bg } = Art, TOTAL = Logic.LEVELS.length;
const wait = ms => new Promise(r => setTimeout(r, ms));
const I = {
  home: '<svg viewBox="0 0 24 24"><path d="M3 11.5 12 4l9 7.5M6 10v10h12V10" fill="none" stroke="#3A2A36" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-8 7 8 7" fill="none" stroke="#3A2A36" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  bulb: '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" fill="#FFD034" stroke="#C98A00" stroke-width="1.5"/><path d="M9 19.5h6M10 22h4" stroke="#3A2A36" stroke-width="2" stroke-linecap="round"/></svg>',
  book: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="3" fill="#FF6B8B"/><path d="M8 3v18" stroke="#B81F50" stroke-width="2"/><path d="M14 8l1.2 2.5 2.8.4-2 2 .5 2.7-2.5-1.3-2.5 1.3.5-2.7-2-2 2.8-.4z" fill="#fff"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="6" fill="none" stroke="#7A6A76" stroke-width="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l2.8 2.8M16.2 16.2 19 19M5 19l2.8-2.8M16.2 7.8 19 5" stroke="#7A6A76" stroke-width="3" stroke-linecap="round"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 4v16M4 12h16" stroke="#3A2A36" stroke-width="4" stroke-linecap="round"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14" stroke="#3A2A36" stroke-width="4.4" stroke-linecap="round"/></svg>',
  retry: '<svg viewBox="0 0 24 24"><path d="M19 12a7 7 0 1 1-2.2-5.100M17.500 2.500v5h-5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="5" fill="#FFE14D"/><path d="M12 1.500v3M12 19.500v3M1.500 12h3M19.500 12h3M4.600 4.600l2.100 2.100M17.300 17.300l2.100 2.100M4.600 19.400l2.100-2.100M17.300 6.700l2.100-2.100" stroke="#FFE14D" stroke-width="2.400" stroke-linecap="round"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M7 4l12 8-12 8z" fill="#fff" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="M12 2.5l2.9 6.2 6.7.8-5 4.6 1.4 6.7L12 17.4 6 20.8l1.4-6.7-5-4.6 6.7-.8z"/></svg>',
  gift: '<svg viewBox="0 0 100 100"><rect x="14" y="42" width="72" height="50" rx="8" fill="#7C6CF5"/><rect x="8" y="30" width="84" height="20" rx="7" fill="#9B8CFF"/><rect x="42" y="30" width="16" height="62" fill="#FFD034"/><path d="M50 30Q26 4 22 18T50 30Q74 4 78 18T50 30z" fill="#FFD034" stroke="#D99400" stroke-width="3"/></svg>'
};
const WORLDS = [
  { sky: ['#7AD7F5', '#D5F5FF'], hill: ['#8ADB7B', '#5FC25C'], side: '#3FA25A', sun: '#FFE45C' },
  { sky: ['#58C7EE', '#FFF0C9'], hill: ['#4DB9DD', '#FFE09A'], side: '#1E88B5', sun: '#FFF07A' },
  { sky: ['#8CE0C4', '#E2F9D8'], hill: ['#4FAE72', '#2F8A5B'], side: '#8A5A33', sun: '#FFF3A8' },
  { sky: ['#3B3A86', '#8C6BC9'], hill: ['#5A4DA5', '#443A8A'], side: '#5B45B0', sun: '#FFF6D2', night: 1 },
  { sky: ['#FFB3D4', '#FFE9D6'], hill: ['#FF9CC4', '#F478AC'], side: '#D8437F', sun: '#fff' }
];
const world = l => WORLDS[Math.floor(l / 6) % 5];
function scene(w) {
  const cloud = (x, y, s) => `<g fill="#fff" opacity="${w.night ? .16 : .8}" transform="translate(${x} ${y}) scale(${s})"><circle cx="20" cy="20" r="14"/><circle cx="38" cy="14" r="18"/><circle cx="58" cy="21" r="13"/><rect x="16" y="20" width="46" height="14" rx="7"/></g>`;
  const stars = w.night ? Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 137) % 400}" cy="${(i * 83) % 460}" r="${1 + i % 3 * .7}" fill="#fff" opacity=".8"/>`).join('') : '';
  const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="${w.sky[0]}"/><stop offset="1" stop-color="${w.sky[1]}"/></linearGradient></defs><rect width="400" height="800" fill="url(#a)"/>${stars}${w.night ? `<path d="M330 78A42 42 0 1 0 366 140A36 36 0 0 1 330 78z" fill="${w.sun}"/>` : `<circle cx="325" cy="120" r="40" fill="${w.sun}"/>`}${cloud(20, 90, 1.4)}${cloud(210, 230, 1)}${cloud(50, 390, 1.1)}<path d="M0 690Q90 600 200 670T400 640V800H0z" fill="${w.hill[0]}"/><path d="M0 750Q120 680 250 735T400 720V800H0z" fill="${w.hill[1]}"/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
}
const setSky = w => { $('#sky').style.backgroundImage = scene(w); };

/* ---------- progresso (fica só no aparelho) ---------- */
const KEY = 'bichos';
let db; try { db = JSON.parse(localStorage.getItem(KEY)); } catch (_) {}
db = db || { profiles: [], v: 1 };
let me = null;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (_) {} };

// Figurinha: a figura do tema dentro de um selo.
const badge = l => { const { f } = Themes.sticker(l); return `<span class="badge-s" style="background:${bg(f)}"><img src="${face(f, true)}" alt=""></span>`; };
const modeOf = p => p.mode || 2;
const MODES = [null, { n: 'Iniciante', k: 'pinto' }, { n: 'Médio', k: 'raposa' }, { n: 'Difícil', k: 'leao' }, { n: 'Fácil', k: 'coelho' }], ORDER = [1, 4, 2, 3]; // o Fácil chegou depois: guarda o número 4 para não mudar o nível de quem já jogava
const paws = (n, of = 3) => `<span class="paws">${[1, 2, 3, 4].slice(0, of).map(i => `<svg viewBox="0 0 24 24" class="${i <= n ? 'on' : ''}"><ellipse cx="12" cy="16" rx="6" ry="5"/><circle cx="4.5" cy="10.5" r="2.6"/><circle cx="9.3" cy="6" r="2.8"/><circle cx="14.7" cy="6" r="2.8"/><circle cx="19.5" cy="10.5" r="2.6"/></svg>`).join('')}</span>`;
const starRow = n => `<span class="stars mini">${[1, 2, 3].map(i => I.star.replace('<svg', `<svg class="${i <= n ? 'on' : ''}"`)).join('')}</span>`;
// O que muda em cada nível, para o adulto escolher. Tirado das regras de cada jogo: mudou a regra, mude aqui.
const ABOUT = {
  mode: ['Poucas figuras, bem diferentes', 'Mais figuras para procurar', 'Muitas figuras, algumas parecidas', 'Figuras bem parecidas e peças presas dos lados'],
  bmode: ['Bola lenta, barra grande, 7 vidas', 'Bola calma, 4 vidas', 'Bola rápida, 3 vidas e armadilhas', 'Bola muito rápida, chefões fortes'],
  fmode: ['Pedidos pequenos, de uma coisa só', 'Pedidos maiores, às vezes de 2 coisas', 'Pedidos de até 3 coisas, obras mais caras', 'Pedidos grandes, receitas mais longas'],
  rmode: ['Nunca perde: o bicho abre espaço', 'O bicho ajuda 2 vezes', 'O bicho ajuda 1 vez', 'Frutas maiores e nenhuma ajuda'],
  pmode: ['Resolve em até 5 movimentos', 'De 5 a 9 movimentos', 'De 9 a 14 movimentos', 'De 14 a 32 movimentos'],
  lmode: ['Lembra de 1 a 4 itens, em qualquer ordem', 'Lembra de 2 a 5 itens, em qualquer ordem', 'Lembra de 3 a 7 itens, na ordem certa', 'De 4 a 9 itens na ordem, às vezes 2 clientes'],
  tmode: ['Pinta livremente, com qualquer cor', 'Cada parte mostra a sua cor', 'Escolhe a cor certa pelo número', 'Faz uma soma para descobrir a cor'],
  cmode: ['Frutas lentas; só não corta o cacto', 'Mais frutas; só não corta o cacto', 'Cada fase tem uma fruta proibida', 'A fruta proibida muda durante a fase'],
  nmode: ['Caminhos curtos, trilhos à vontade', 'Caminhos maiores, com túneis', 'Trilhos contados: precisa planejar', 'Mais bichos e quase sem trilho sobrando']
};
// Escolha de dificuldade, por jogador.
function chooseMode(cb, key = 'mode', list = ORDER.map(m => ({ m, ...MODES[m] }))) {
  const box = document.createElement('div'); box.className = 'win';
  box.innerHTML = `<div class="modes"><h1>Escolha o nível</h1>${list.map((o, i) => `<button data-m="${o.m}" class="${(me[key] ?? 2) === o.m ? 'cur' : ''}"><img src="${face(o.k, true)}" alt=""><span class="mt"><b>${o.n}</b>${ABOUT[key] ? `<small>${ABOUT[key][i]}</small>` : ''}</span>${paws(i + 1, list.length)}</button>`).join('')}</div>`;
  document.body.append(box);
  $$('button', box).forEach(b => b.onclick = () => { const m = +b.dataset.m; if (me[key] !== m) { me[key] = m; } save(); box.remove(); cb(); });
}

// Volta ao jogo: aparece só quando há partida guardada. Continuar é o caminho fácil; recomeçar pede confirmação.
const many = (n, a, b) => `${n} ${n === 1 ? a : b}`;
function resume({ pic, sub, pct, go, fresh }) {
  $$('.win').forEach(e => e.remove());
  const w = document.createElement('div'); w.className = 'win cont';
  w.innerHTML = `<div class="ccard"><button class="round cx" aria-label="Voltar">${I.back}</button><div class="cpic">${pic}<img class="cav" src="${face(me.av, true)}" alt=""></div><h1>Seu jogo está guardado!</h1><p>${sub}</p>${pct === undefined ? '' : `<div class="cbar"><i style="width:${Math.max(4, Math.min(100, Math.round(pct * 100)))}%"></i></div>`}<button class="big cgo">${I.next}<b>Continuar</b></button>${fresh ? '<button class="czero"></button>' : ''}</div>`;
  document.body.append(w); $('.cx', w).onclick = () => w.remove(); $('.cgo', w).onclick = () => { w.remove(); go(); };
  const z = $('.czero', w); if (!z) return; const calm = () => { z.classList.remove('sure'); z.innerHTML = `${I.retry.replace(/#fff/gi, '#3A2A36')}<span>Começar do zero</span>`; }; calm();
  z.onclick = () => { if (z.classList.contains('sure')) { w.remove(); fresh(); save(); go(); return; } z.classList.add('sure'); z.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 13l5.500 5.500L20 7" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Apagar e recomeçar?</span>'; setTimeout(() => { if (z.isConnected) calm(); }, 3500); };
}
// Marca no mapa as fases que ficaram pela metade.
const halves = (fn, sel = '.lv', key = 'l') => $$(sel, app).forEach(b => { if (b.dataset[key] !== undefined && fn(+b.dataset[key])) { b.classList.add('half'); b.setAttribute('aria-label', b.getAttribute('aria-label') + ', em andamento'); } });

const THEME_ICON = { terra: 'e:🐆', frutas: 'e:🍓', insetos: 'e:🐞', xadrez: 'x:Nb', transportes: 'e:🚀', mar: 'e:🦈', numeros: 'n:42', comidas: 'e:🍕', bichos: 'raposa', bandeiras: 'f:BR' };
// Tema fixo por jogador, ou "Todos", que troca a cada fase.
function chooseTheme(cb) {
  const box = document.createElement('div'); box.className = 'win';
  box.innerHTML = `<div class="themes"><button data-k="" class="all ${me.theme ? '' : 'cur'}"><span>${['terra', 'xadrez', 'transportes', 'bandeiras'].map(k => `<img src="${face(THEME_ICON[k])}" alt="">`).join('')}</span><b>Todos</b></button>${Themes.ORDER.map(k => `<button data-k="${k}" class="${me.theme === k ? 'cur' : ''}"><img src="${face(THEME_ICON[k])}" alt=""><b>${Themes.T[k].n}</b></button>`).join('')}</div>`;
  document.body.append(box);
  $$('button', box).forEach(b => b.onclick = () => { const k = b.dataset.k || null; if ((me.theme || null) !== k) { me.theme = k; } save(); box.remove(); cb(); });
}

/* ---------- partículas: o laço só roda quando há algo na tela (bateria) ---------- */
const fx = $('#fx'), cx = fx.getContext('2d'); let parts = [], raf = 0, last = 0, dpr = 1;
function sizeFx() { dpr = Math.min(2, devicePixelRatio || 1); fx.width = innerWidth * dpr; fx.height = innerHeight * dpr; }
const COL = ['#FFD034', '#FF6B8B', '#46B4F0', '#7C6CF5', '#5DD07E', '#FF9F40', '#fff'];
function burst(x, y, n, power = 1) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = (90 + Math.random() * 290) * power;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 130 * power, r: 4 + Math.random() * 8, c: COL[i % 7], k: i % 3, a: a, w: (Math.random() - .5) * 12, t: 0, life: .6 + Math.random() * .6, g: 620 }); }
  parts.push({ ring: 1, x, y, t: 0, life: .4, R: 90 * power }); kick();
}
function confetti() { for (let i = 0; i < 110; i++) parts.push({ x: Math.random() * innerWidth, y: -20 - Math.random() * 260, vx: (Math.random() - .5) * 90, vy: 90 + Math.random() * 170, r: 6 + Math.random() * 6, c: COL[i % 7], k: i % 3, a: 0, w: (Math.random() - .5) * 10, t: 0, life: 3.4, g: 60 }); kick(); }
function kick() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } }
function step(now) {
  const dt = Math.max(0, Math.min(.04, (now - last) / 1000)); last = now; // o 1º quadro pode vir com horário anterior ao de kick()
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter(p => (p.t += dt) < p.life).slice(-320);
  for (const p of parts) { const q = 1 - p.t / p.life;
    if (p.ring) { cx.globalAlpha = q; cx.strokeStyle = '#fff'; cx.lineWidth = 12 * q; cx.beginPath(); cx.arc(p.x, p.y, Math.max(0, p.R * (1 - q * q)), 0, 6.3); cx.stroke(); continue; }
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt;
    cx.globalAlpha = Math.min(1, q * 2); cx.fillStyle = p.c; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a); cx.beginPath();
    if (p.k === 0) cx.arc(0, 0, p.r * .6, 0, 6.3);
    else if (p.k === 1) for (let i = 0; i < 10; i++) { const R = i % 2 ? p.r * .45 : p.r; cx.lineTo(R * Math.sin(i * .6283), -R * Math.cos(i * .6283)); }
    else cx.rect(-p.r / 2, -p.r / 3, p.r, p.r * .66);
    cx.fill(); cx.restore(); }
  cx.globalAlpha = 1; raf = parts.length ? requestAnimationFrame(step) : 0;
}

/* ---------- telas ---------- */
let G = null, leave = null; // partida atual; limpeza da tela aberta
function screen(html, cls = '') { parts = []; if (leave) { const f = leave; leave = null; f(); } if (G) { clearInterval(G.tick); G = null; } $$('.fly,.party,.win').forEach(e => e.remove()); app.className = cls; app.innerHTML = html; names(); }
// Nome embaixo dos botões que são só desenho.
const NAMES = { who: 'Nível', theme: 'Figuras', trail: 'Rastro', loco: 'Meu trem', book: 'Álbum', gear: 'Adultos' };
function names() { const bar = $('.bar', app); if (bar) for (const c in NAMES) { const b = $('.' + c, bar); if (b) { b.dataset.t = NAMES[c]; bar.classList.add('named'); } } }
const on = (sel, fn) => $$(sel, app).forEach(el => el.addEventListener('click', () => fn(el)));

function profiles() {
  me = null; setSky(WORLDS[0]);
  screen(`<div class="bar"><span></span><button class="round gear" aria-label="Área dos adultos">${I.gear}</button></div>
    <div class="center"><h1>Quem vai jogar?</h1><div class="profiles">${db.profiles.map((p, i) => `<button class="prof" data-i="${i}"><img src="${face(p.av, true)}" alt=""><span></span></button>`).join('')}
    ${db.profiles.length < 4 ? `<button class="prof add" aria-label="Novo jogador">${I.plus}</button>` : ''}</div><div class="badge" id="ready">Preparando…</div></div>`);
  $$('.prof[data-i]').forEach((b, i) => { $('span', b).textContent = db.profiles[i].name; });
  on('.prof[data-i]', b => { me = db.profiles[+b.dataset.i]; hub(); });
  on('.add', newProfile);
  on('.gear', gate);
  showReady();
}
// Uma conta separa a área dos adultos.
function gate() {
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
  screen(`<div class="bar"><button class="round back" aria-label="Voltar">${I.back}</button></div><div class="center"><h1>Só para adultos</h1><h1>${a} × ${b} = ?</h1><input inputmode="numeric" maxlength="3" autocomplete="off" aria-label="Resposta"><button class="big">Entrar</button></div>`);
  const i = $('input'), ok = () => { if (+i.value === a * b) parents(); else { i.value = ''; i.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'none' }], 220); i.focus(); } };
  on('.back', profiles); on('.big', ok); i.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); }); i.focus();
}
// Novo jogador, ou trocar bicho e nome de quem está jogando (edit).
function newProfile(edit) {
  edit = edit === true; const used = db.profiles.map(p => p.av); let av = edit ? me.av : KINDS.find(k => !used.includes(k));
  screen(`<div class="bar"><button class="round back" aria-label="Voltar">${I.back}</button></div><div class="center scroll" style="justify-content:flex-start"><h1 class="pick-top">Escolha seu bicho</h1><div class="pick">${KINDS.map(k => `<button data-k="${k}" aria-label="${k}" style="background:${bg(k)}"><img src="${face(k)}" alt=""></button>`).join('')}</div><input maxlength="12" placeholder="Nome" autocomplete="off" aria-label="Nome"><button class="big pick-end">Pronto</button></div>`);
  const mark = () => $$('.pick button').forEach(b => b.classList.toggle('on', b.dataset.k === av)); mark();
  on('.pick button', b => { av = b.dataset.k; mark(); }); on('.back', edit ? hub : profiles); if (edit) $('input').value = me.name || '';
  on('.big', () => { if (edit) { me.av = av; me.name = $('input').value.trim(); save(); hub(); return; } me = { name: $('input').value.trim(), av, done: 0, extra: 0, cur: null }; db.profiles.push(me); save(); chooseMode(() => { me.bmode = ORDER.indexOf(me.mode); save(); hub(); }); });
}
// Escolha do jogo.
function hub() {
  setSky(WORLDS[0]);
  screen(`<div class="bar"><button class="round back" aria-label="Trocar jogador">${I.back}</button><button class="mine" aria-label="Mudar bicho e nome"><img src="${face(me.av, true)}" width="54" alt=""><b></b><i>✏️</i></button><button class="round book" aria-label="Álbum">${I.book}</button></div>
    <div class="center games"><button class="gcard" data-g="m"><span class="gart">${['e:🐆', 'x:Nb', 'f:BR'].map(f => `<i><img src="${face(f)}" alt=""></i>`).join('')}</span><b>Pares</b></button>
    <button class="gcard dark" data-g="b"><span class="gart2">${['#FF4D5E', '#FFC92B', '#35CE6B', '#2F9BFF', '#9B5CFF', '#FF8A2B'].map(c => `<i style="background:${c}"></i>`).join('')}<u></u><s></s></span><b>Blocos</b></button>
    <button class="gcard farm" data-g="f"><span class="gart3">${[F.wheat, face('pinto', true), face('e:🥚'), face('vaca', true), face('e:🍞')].map(f => `<img src="${f}" alt="">`).join('')}</span><b>Fazenda</b></button>
    <button class="gcard fruit" data-g="r"><span class="gart4">${['🍒', '🍊', '🍉'].map(f => `<img src="${face('e:' + f)}" alt="">`).join('')}</span><b>Cai e Junta</b></button>
    <button class="gcard park" data-g="p"><span class="gart4">${['🚙', '🚕', '🚚'].map(f => `<img src="${face('e:' + f)}" alt="">`).join('')}</span><b>Carros</b></button>
    <button class="gcard snack" data-g="l"><span class="gart4">${['🍟', '🥤', '🍔'].map(f => `<img src="${face('e:' + f)}" alt="">`).join('')}</span><b>Lanchonete</b></button>
    <button class="gcard art" data-g="t"><span class="gart4">${[4, 1, 2].map(i => `<img src="${T.thumb(i)}" alt="">`).join('')}</span><b>Ateliê</b></button>
    <button class="gcard slash" data-g="x"><span class="gart4">${['🍓', '🍍', '🍏'].map(f => `<img src="${face('e:' + f)}" alt="">`).join('')}<u></u></span><b>Corta-frutas</b></button>
    <button class="gcard track" data-g="n"><span class="gart4">${['🚃', '🚃', '🚂'].map(f => `<img src="${face('e:' + f)}" alt="" style="transform:scaleX(-1)">`).join('')}</span><b>Trem</b></button></div>`);
  $('.mine b').textContent = me.name || 'Meu nome'; on('.mine', () => newProfile(true));
  on('.back', profiles); on('.book', () => album(hub)); on('.gcard', b => ({ m: map, b: B.map, f: F.open, r: R.open, p: P.map, l: L.open, t: T.map, x: X.map, n: N.map })[b.dataset.g]());
}
function map() {
  setSky(WORLDS[0]); const now = me.done;
  let h = ''; for (let w = 0; w * 6 < Math.max(TOTAL, now + 1); w++) { h += `<div class="world" style='background-image:${scene(WORLDS[w % 5])}'>`;
    for (let l = w * 6; l < w * 6 + 6; l++) h += `<button class="lv ${l < now ? '' : l === now ? 'now' : me.open ? '' : 'lock'}" data-l="${l}" aria-label="Fase ${l + 1}">${l < now ? `${badge(l)}${starRow((me.st || {})[l] || 1)}` : l + 1}</button>`; h += '</div>'; }
  screen(`<div class="bar"><button class="round back" aria-label="Jogos">${I.home}</button><button class="who" aria-label="Dificuldade"><img src="${face(me.av, true)}" width="54" alt="">${paws(ORDER.indexOf(modeOf(me)) + 1, 4)}</button><button class="round theme" aria-label="Figuras"><img src="${face(THEME_ICON[me.theme] || 'e:🎲')}" width="36" alt=""></button><button class="round book" aria-label="Álbum">${I.book}</button></div><div class="scroll">${h}</div>`);
  on('.back', hub); on('.book', () => album(map)); on('.who', () => chooseMode(map)); on('.theme', () => chooseTheme(map));
  on('.lv', b => { const l = +b.dataset.l; if (l <= now || me.open) open(l); else b.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'none' }], 200); });
  halves(l => half(l)); const n = $('.now'); if (n) n.scrollIntoView({ block: 'center' });
}
function album(back) {
  const sec = (name, total, has, pic) => { const c = Array.from({ length: total }, (_, i) => has(i)), n = c.filter(Boolean).length; return `<h2 class="ah">${name} <span>${n} de ${total}</span></h2><div class="album">${c.map((y, i) => y ? `<div class="got">${pic(i)}</div>` : '<div></div>').join('')}</div>`; };
  const bd = B.data().done, fd = (F.data().built || []).length;
  screen(`<div class="bar"><button class="round back" aria-label="Voltar">${I.back}</button><img src="${face(me.av, true)}" width="62" alt=""><span style="width:56px"></span></div><div class="scroll"><p class="atip">Jogue e ganhe figuras para completar o álbum!</p>${sec('Pares', Math.max(TOTAL, me.done), i => i < me.done, badge)}${sec('Blocos', Math.max(B.TOTAL, bd), i => i < bd, B.badge)}${sec('Fazenda', F.TOTAL, i => i < fd, F.badge)}${[['Cai e Junta', R], ['Carros', P], ['Lanchonete', L], ['Ateliê', T], ['Corta-frutas', X], ['Trem', N]].map(([n, q]) => sec(n, q.TOTAL, i => q.has(i), i => q.badge(i))).join('')}</div>`);
  on('.back', back);
  on('.got', d => { const r = d.getBoundingClientRect(); burst(r.x + r.width / 2, r.y + r.height / 2, 16, .7); d.animate([{ transform: 'none' }, { transform: 'scale(1.25) rotate(12deg)' }, { transform: 'none' }], 400); });
}
function parents() {
  screen(`<div class="bar"><button class="round back" aria-label="Voltar">${I.back}</button></div><div class="scroll"><div class="sheet"><h2>Área dos adultos</h2><div class="status" id="ready">Verificando…</div>
  <b>Antes do voo</b><ol><li>No Safari: Compartilhar, depois Adicionar à Tela de Início.</li><li>Abra pelo ícone, com internet, e espere “Funciona sem internet ✓”.</li><li>Ligue o modo avião e desligue o Wi-Fi. Feche o app, abra de novo e jogue uma fase.</li></ol>
  <p>Nomes e progresso ficam só neste aparelho. Apagar o ícone ou os dados do Safari pode apagar tudo.</p><b>Jogadores</b><div id="ps"></div></div></div>`);
  on('.back', profiles); showReady();
  db.profiles.forEach((p, i) => {
    const nome = p.name || 'Jogador ' + (i + 1), c = document.createElement('div'); c.className = 'pcard';
    c.innerHTML = `<div class="ptop"><img src="${face(p.av, true)}" alt=""><b></b></div><h3>Como as fases abrem?</h3><div class="popt" role="radiogroup" aria-label="Como as fases abrem"><button role="radio" data-o="0"><b>Uma de cada vez</b><small>A próxima abre quando a criança vence a anterior. É o normal.</small></button><button role="radio" data-o="1"><b>Todas abertas</b><small>A criança escolhe qualquer fase. Bom quando ela trava em uma ou já é craque.</small></button></div><p class="pnote">Vale para Pares, Blocos, Carros, Corta-frutas e Trem, e para os desenhos do Ateliê. Dá para mudar quando quiser, sem perder nada.</p>`;
    $('.ptop b', c).textContent = nome;
    const mark = () => $$('.popt button', c).forEach(b => { const y = !!+b.dataset.o === !!p.open; b.classList.toggle('on', y); b.setAttribute('aria-checked', y); }); mark();
    $$('.popt button', c).forEach(b => b.onclick = () => { p.open = !!+b.dataset.o; save(); mark(); });
    const del = (t, ask, fn) => { const b = document.createElement('button'); b.className = 'del'; b.textContent = t; b.onclick = () => { if (confirm(ask)) { fn(); save(); parents(); } }; c.append(b); };
    if (p.fz && ((p.fz.built || []).length || p.fz.coins)) del('Recomeçar a Fazenda', `Apagar construções, moedas e figurinhas da Fazenda de ${nome}? Os outros jogos não mudam.`, () => { delete p.fz; });
    del('Apagar jogador', `Apagar ${nome} e todo o progresso dos 9 jogos? Não dá para desfazer.`, () => { db.profiles.splice(i, 1); });
    $('#ps').append(c); });
}

/* ---------- partida ---------- */
const COMBO = [0, 9000, 10000, 14000, 9500]; // o Difícil procura por mais tempo
const HINT = [0, 12000, 25000, Infinity, 18000]; // o Difícil não recebe dica sozinho
// Fases pela metade: uma por fase, nível e figuras; ficam as 5 últimas mexidas.
const curKey = level => `${level}:${modeOf(me)}:${me.theme || ''}`;
function curs() { const c = me.curs || (me.curs = {}); if (me.cur) { const o = me.cur; if (o.tiles && o.tiles.some(t => t.gone) && o.tiles.some(t => !t.gone)) c[`${o.level}:${o.mode || 2}:${me.theme || ''}`] = { help: o.help, tiles: o.tiles }; me.cur = null; } return c; }
const half = level => curs()[curKey(level)];
function open(level) {
  const q = half(level); if (!q) return play(level); const n = q.tiles.filter(t => !t.gone).length;
  resume({ pic: badge(level), sub: `Fase ${level + 1} · ${n === 1 ? 'falta' : 'faltam'} ${many(n, 'peça', 'peças')}`, pct: 1 - n / q.tiles.length, go: () => play(level), fresh: () => { delete curs()[curKey(level)]; } });
}
function play(level) {
  const w = world(level); setSky(w);
  screen(`<div class="bar"><button class="round back" aria-label="Voltar ao mapa">${I.back}</button><div class="prog"><i></i></div><button class="round bulb" aria-label="Dica">${I.bulb}</button></div>
    <div id="combo"><b></b><div><div class="stars">${I.star.repeat(4)}</div><div class="time" style="margin-top:5px"><i></i></div></div></div><div id="board" style="--side:${w.side}"></div>`, 'game');
  const key = curKey(level), old = curs()[key], saved = old && old.tiles;
  const tiles = saved ? saved.map(t => ({ ...t })) : Logic.newBoard(level, Themes.groups(level, me.theme), Math.random, modeOf(me));
  G = { level, tiles, mode: modeOf(me), sides: modeOf(me) === 3, help: saved ? old.help || 0 : 0, key, sel: null, combo: 0, comboEnd: 0, miss: 0, idle: Date.now(), busy: 0, over: false, total: tiles.length };
  const board = $('#board');
  tiles.forEach((t, i) => { if (t.gone) return; const el = t.el = document.createElement('div'); el.className = 'tile in0'; el.dataset.id = t.id;
    el.style.animationDelay = (t.z * 130 + i * 7) + 'ms'; el.innerHTML = '<div class="side"></div><div class="top"><div class="in"><img alt=""></div></div>'; board.append(el);
    el.addEventListener('animationend', e => { if (e.animationName === 'drop') el.classList.remove('in0'); if (e.animationName === 'no') el.classList.remove('no'); }); });
  paint(); layout(); progress(); store();
  board.addEventListener('pointerdown', e => { const el = e.target.closest('.tile'); if (el) tap(tiles[+el.dataset.id]); });
  on('.back', map); on('.bulb', () => hint(true));
  const game = G; G.tick = setInterval(() => { if (G !== game || G.over || document.hidden) return;
    if (G.combo && Date.now() > G.comboEnd) { G.combo = 0; combo(); }
    // ajuda sozinha: mais cedo se a criança errou bastante
    if (Date.now() - G.idle > (G.mode === 1 && G.miss >= 2 ? 5000 : HINT[G.mode])) hint(); }, 400);
  if (!Logic.findPair(tiles, G.sides)) reshuffle();
}
const store = () => { if (!G.tiles.some(t => t.gone)) return; const c = curs(); delete c[G.key]; c[G.key] = { help: G.help, tiles: G.tiles.map(({ id, x, y, z, face, gone }) => ({ id, x, y, z, face, gone })) }; Object.keys(c).slice(0, -5).forEach(k => delete c[k]); save(); };
function paint() { for (const t of G.tiles) if (!t.gone) { const i = $('.in', t.el); i.style.background = bg(t.face); $('img', i).src = face(t.face); t.el.classList.toggle('cov', !Logic.isFree(t, G.tiles, G.sides)); } }
function layout() {
  const b = $('#board'); if (!G || !b) return;
  const bw = b.clientWidth - 14, bh = b.clientHeight - 14, all = G.tiles, land = bw > bh && !G.sides;
  // em paisagem o tabuleiro deita, para as peças ficarem maiores
  let W = Math.max(...all.map(t => t.x)) + 2, H = Math.max(...all.map(t => t.y)) + 2; const flip = land && H > W; if (flip) [W, H] = [H, W];
  const R = 1.14, u = Math.min(bw / (W / 2 + .25), bh / (H / 2 + .25) / R, 104), v = u * R, d = Math.max(4, u * .085);
  const ox = (b.clientWidth - W / 2 * u) / 2, oy = (b.clientHeight - H / 2 * v) / 2;
  for (const t of all) if (!t.gone) { const x = flip ? t.y : t.x, y = flip ? t.x : t.y;
    Object.assign(t.el.style, { width: u - 3 + 'px', height: v - 3 + 'px', left: ox + x / 2 * u - t.z * d + 'px', top: oy + y / 2 * v - t.z * d + 'px', zIndex: t.z * 1000 + y * 20 + x });
    t.el.style.setProperty('--d', d + 'px'); }
}
function progress() { $('.prog i').style.width = 100 * G.tiles.filter(t => t.gone).length / G.total + '%'; }
function combo(bump) {
  const c = $('#combo'), n = G.combo; c.classList.toggle('on', n >= 2); if (n >= 2) $('b', c).textContent = 'x' + n;
  const lit = n ? (n - 1) % 4 + 1 : 0; $$('.stars svg', c).forEach((s, i) => s.classList.toggle('on', i < lit));
  if (bump) { const b = $('b', c); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
    const bar = $('.time i', c); bar.getAnimations().forEach(a => a.cancel()); bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: COMBO[G.mode], fill: 'forwards' }); }
}
const unhint = () => $$('.tile.hint').forEach(e => e.classList.remove('hint'));
function hint(asked) { if (!G || G.over || $('.tile.hint')) return; if (asked) { G.help++; store(); } // só a lâmpada apertada desconta estrela
  const same = G.sel && G.tiles.find(t => t !== G.sel && !t.gone && t.face === G.sel.face && Logic.isFree(t, G.tiles, G.sides));
  if (G.sel && !same) { G.sel.el.classList.remove('sel'); G.sel = null; }
  const p = same ? [G.sel, same] : Logic.findPair(G.tiles, G.sides); if (p) p.forEach(t => t.el.classList.add('hint')); }
function tap(t) {
  if (!G || G.over || t.gone) return; G.idle = Date.now();
  if (!Logic.isFree(t, G.tiles, G.sides)) { // mostra quem está prendendo a peça
    t.el.classList.add('no'); G.tiles.forEach(o => { if (!o.gone && (Logic.covers(o, t) || G.sides && (Logic.beside(o, t, -2) || Logic.beside(o, t, 2)))) o.el.animate([{ transform: 'none' }, { transform: 'translateY(-8px)' }, { transform: 'none' }], 300); }); return; }
  if (G.sel === t) { t.el.classList.remove('sel'); G.sel = null; return; }
  const s = G.sel;
  if (!s) { G.sel = t; t.el.classList.add('sel'); return; }
  s.el.classList.remove('sel'); G.sel = null;
  if (s.face === t.face) { G.miss = 0; match(s, t, false); }
  else { G.miss++; s.el.classList.add('no'); G.sel = t; t.el.classList.add('sel'); if (G.mode === 1 && G.miss >= 3) { G.miss = 0; hint(); } }
}
const mid = el => { const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, w: r.width }; };
async function match(a, b, magic) {
  const game = G; unhint(); a.gone = b.gone = true; [a, b].forEach(t => { if (G.sel === t) G.sel = null; });
  if (!magic) { G.combo = Date.now() < G.comboEnd ? G.combo + 1 : 1; G.comboEnd = Date.now() + COMBO[G.mode]; combo(true); }
  const n = G.combo, A = mid(a.el), B = mid(b.el), C = { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 };
  const free0 = new Set($$('.tile.cov')); paint(); free0.forEach(e => { if (!e.classList.contains('cov')) e.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], 320); });
  progress(); store(); G.busy++;
  const left = A.x <= B.x ? a : b;
  await Promise.all([a, b].map(t => { const P = t === a ? A : B, dir = t === left ? -1 : 1; t.el.style.zIndex = 9999; t.el.classList.remove('in0', 'sel');
    const mv = (x, y, s, r) => `translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`;
    return t.el.animate([{ transform: mv(0, 0, 1.08, 0), easing: 'ease-out' }, { transform: mv(C.x - P.x + dir * P.w * .95, C.y - P.y - 14, 1.2, dir * 12), offset: .62, easing: 'ease-in' }, { transform: mv(C.x - P.x + dir * P.w * .18, C.y - P.y, 1.15, 0) }], { duration: 370, fill: 'forwards' }).finished.catch(() => {}); }));
  a.el.remove(); b.el.remove(); if (G !== game) return; G.busy--;
  burst(C.x, C.y, Math.min(64, 18 + n * 6), Math.min(1.5, .85 + n * .07));
  const f = document.createElement('img'); f.className = 'fly'; f.src = face(a.face, true); const S = Math.min(170, 92 + n * 8); Object.assign(f.style, { width: S + 'px', left: C.x - S / 2 + 'px', top: C.y - S / 2 + 'px' }); document.body.append(f);
  f.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.15) rotate(-7deg)', opacity: 1, offset: .35 }, { transform: 'scale(1) rotate(5deg)', opacity: 1, offset: .65 }, { transform: 'translateY(-70px) scale(.7)', opacity: 0 }], { duration: 760, easing: 'ease-out' }).finished.then(() => f.remove(), () => f.remove());
  if (G.tiles.every(t => t.gone)) { if (!G.over) win(); return; }
  if (!magic && n % 4 === 0) { parade(a.face); await wait(350); if (G === game && G.mode !== 3 && !G.over) magicPair(); }
  if (G === game && !G.over && !G.busy && !Logic.findPair(G.tiles, G.sides)) { await wait(350); if (G === game && !G.over && !Logic.findPair(G.tiles, G.sides)) reshuffle(); }
}
// A cada 4 combos, estrelas voam e resolvem um par de presente.
async function magicPair() {
  const game = G, p = Logic.findPair(G.tiles, G.sides); if (!p) return; const from = mid($('.stars')); G.idle = Date.now();
  await Promise.all(p.map((t, i) => { const T = mid(t.el), s = document.createElement('div'); s.className = 'fly'; s.innerHTML = I.star.replace('<path', '<path fill="#FFD034" stroke="#D98200"'); Object.assign(s.style, { width: '54px', left: from.x - 27 + 'px', top: from.y - 27 + 'px' }); document.body.append(s);
    return s.animate([{ transform: 'scale(.6)' }, { transform: `translate(${(T.x - from.x) / 2 + (i ? 70 : -70)}px,${(T.y - from.y) / 2}px) scale(1.6) rotate(200deg)` }, { transform: `translate(${T.x - from.x}px,${T.y - from.y}px) scale(1) rotate(420deg)` }], { duration: 620, easing: 'ease-in-out' }).finished.then(() => { s.remove(); burst(T.x, T.y, 8, .5); }, () => s.remove()); }));
  if (G !== game || G.over) return;
  const q = p.every(t => !t.gone && Logic.isFree(t, G.tiles, G.sides)) ? p : Logic.findPair(G.tiles, G.sides); if (q) match(q[0], q[1], true);
}
function parade(k) { for (let i = 0; i < 5; i++) { const m = document.createElement('img'); m.className = 'party'; m.src = face(i % 2 ? G.tiles[(i * 5) % G.tiles.length].face : k, true); document.body.append(m);
  const W = innerWidth + 180, fr = Array.from({ length: 13 }, (_, j) => ({ transform: `translate(${-90 + W * j / 12}px,${j % 2 ? -46 : 0}px) rotate(${j % 2 ? 9 : -9}deg)`, easing: 'ease-in-out' }));
  m.animate(fr, { duration: 1900, delay: i * 170, fill: 'backwards' }).finished.then(() => m.remove(), () => m.remove()); } }
function reshuffle() {
  if (G.sel) { G.sel.el.classList.remove('sel'); G.sel = null; } unhint(); const game = G, live = G.tiles.filter(t => !t.gone);
  Logic.reshuffle(G.tiles, Math.random, G.sides); store();
  live.forEach((t, i) => t.el.animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(90deg) scale(.8)' }, { transform: 'rotateY(0)' }], { duration: 520, delay: i * 25 }));
  setTimeout(() => { if (G === game) { paint(); layout(); } }, 260); G.idle = Date.now();
}
function win() {
  G.over = true; const l = G.level, fresh = l === me.done; if (l === me.done) me.done = l + 1; const got = G.help === 0 ? 3 : G.help <= 2 ? 2 : 1; me.st = me.st || {}; me.st[l] = Math.max(me.st[l] || 0, got); delete curs()[G.key]; save(); confetti();
  const box = document.createElement('div'); box.className = 'win';
  setTimeout(() => { if (!G || !G.over) return; document.body.append(box);
    const prize = () => { box.innerHTML = `<div class="prize">${badge(l)}</div>${starRow(got)}<div class="row"><button class="round" aria-label="Mapa">${I.home}</button><button class="big" aria-label="Próxima fase">${I.next}</button></div>`; burst(innerWidth / 2, innerHeight * .42, 70, 1.6); confetti();
      $('.round', box).onclick = map; $('.big', box).onclick = () => play(l + 1); };
    if (fresh) { box.innerHTML = `<button class="gift" aria-label="Abrir presente">${I.gift}</button>`; $('.gift', box).onclick = prize; } else prize(); }, 750);
}

/* ---------- offline: só diz "pronto" depois de conferir cada arquivo no cache ---------- */
let ready = 'wait';
const APPLE = /iPhone|iPad|iPod/.test(navigator.userAgent) || /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1, ICON = navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
// No iPhone, o ícone guarda o jogo separado do Safari: na aba, só diz que falta o ícone.
function showReady() { const el = $('#ready'); if (!el) return; const tab = APPLE && !ICON, off = navigator.onLine === false;
  const [t, d] = ready === 'wait' ? ['Baixando o jogo…', 'Espere um pouco, com internet'] : ready === 'bad' ? ['Ainda precisa de internet', 'Conecte e abra de novo para baixar o jogo'] : tab ? ['Falta um passo para usar sem internet', 'Compartilhar → Adicionar à Tela de Início, e abra pelo ícone'] : off ? ['✈️ Sem internet, e tudo funciona ✓', 'Pode jogar à vontade'] : ['✈️ Funciona sem internet ✓', 'Pode ligar o modo avião e jogar'];
  el.innerHTML = `<b>${t}</b><small>${d}</small>`; el.classList.toggle('ok', ready === 'ok' && !tab); el.classList.toggle('bad', ready === 'bad' || ready === 'ok' && tab); }
addEventListener('online', () => showReady()); addEventListener('offline', () => showReady());
async function checkReady() { const c = await caches.open(APP_CACHE); return (await Promise.all(APP_FILES.map(f => c.match(f)))).every(Boolean); }
(async () => {
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
    for (let i = 0; i < 40 && ready !== 'ok'; i++) { if (navigator.serviceWorker.controller && await checkReady()) ready = 'ok'; else await wait(500); }
    if (ready !== 'ok') ready = 'bad'; } catch (_) { ready = 'bad'; }
  showReady();
})();

const B = Blocos({ $, $$, app, on, I, screen, save, hub, album, chooseMode, resume, many, halves, starRow, paws, confetti, burst, wait, me: () => me, onLeave: f => { leave = f; } });
const F = Fazenda({ $, app, on, I, screen, save, hub, chooseMode, resume, many, paws, confetti, KINDS, me: () => me, onLeave: f => { leave = f; } });
const UI = { KINDS, $, app, on, I, screen, save, hub, album, chooseMode, resume, many, halves, starRow, paws, confetti, burst, wait, me: () => me, onLeave: f => { leave = f; } }, R = Frutas(UI), P = Patio(UI), L = Lanchonete(UI), T = Atelie(UI), X = Corta(UI), N = Trem(UI);

let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { sizeFx(); layout(); }, 80); });
document.addEventListener('gesturestart', e => e.preventDefault());
document.addEventListener('visibilitychange', () => { if (!document.hidden && G) { G.idle = Date.now(); G.combo = 0; G.comboEnd = 0; combo(); } });
sizeFx(); profiles();
if (location.hostname === 'localhost') window.__t = { get G() { return G; }, tap, play, get me() { return me; }, set me(p) { me = p; }, hub };
})();
