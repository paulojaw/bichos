// Temas. Cada grupo reúne figuras parecidas: nos modos difíceis elas aparecem juntas na mesma fase.
(function (g) {
  const NEW = '🪰🪲🪳🪱🫐🫒🫑🛻🦭', okE = x => typeof hasEmoji !== 'function' || !NEW.includes(x) || hasEmoji(x); // figuras de 2020: só onde o aparelho as tem
  const emo = s => s.split('|').map(q => q.trim().split(/\s+/).filter(okE).map(x => 'e:' + x)).filter(q => q.length);
  const flags = s => s.split('|').map(q => q.trim().split(/\s+/).map(x => 'f:' + x));
  const T = {
    terra: { n: 'Terra', g: emo('🦁 🐯 🐆 🐅|🐺 🦊 🐕 🐩|🐘 🦏 🦛|🦒 🦓|🐎 🦌 🐂 🐃 🐄|🐪 🐫 🦙|🐒 🦍 🦧|🐑 🐐 🐏|🐖 🐗|🐇 🐿️ 🦔|🦥 🦨 🦡 🦝|🐍 🦎|🐻 🐼 🐨|🦘|🐀 🐁|🐈 🐓|🦃 🦚|🦉 🦅|🦆 🦢') },
    frutas: { n: 'Frutas', g: emo('🍎 🍏 🍅|🍊 🍋 🥭 🍑|🍐 🥝 🥑|🍇 🫐|🍓 🍒|🍌 🌽|🍍|🍉 🍈|🥥 🥔|🥕 🌶️|🥒 🥦 🥬|🍆|🫒 🫑|🧄 🧅|🍄 🌰|🥜') },
    insetos: { n: 'Insetos', g: emo('🐝 🪰 🦟|🐞 🪲 🪳|🐜 🦗|🕷️ 🦂|🦋|🐛 🪱|🐌|🕸️') },
    xadrez: { n: 'Xadrez', g: [...'KQRBNP'].map(p => [...'wbrg'].map(c => 'x:' + p + c)) },
    transportes: { n: 'Transportes', g: emo('🚗 🚕 🚙 🏎️|🚓 🚔 🚑 🚒|🚌 🚎 🚐|🚚 🚛 🚜|🚂 🚆 🚇 🚄 🚅|🚲 🛵 🏍️ 🛴|✈️ 🛩️ 🚁|🚀 🛸|⛵ 🚤 🛥️|🚢 ⛴️ 🛶|🚡 🚠 🚟|🛺 🛻|🚋 🚞 🚝|🛹') },
    mar: { n: 'Mar', g: emo('🐟 🐠 🐡|🐳 🐋 🐬 🦈|🐙 🦑|🦀 🦞 🦐|🐢 🐊|🐚 🦪|🐧|🦭 🦦') },
    numeros: { n: 'Números', g: ['6 9 8', '12 21', '13 31', '14 41', '15 51', '16 61 19 91', '17 71', '18 81', '1 7 11', '2 5', '3 33', '23 32', '24 42', '25 52', '26 62', '34 43', '35 53', '36 63', '45 54', '56 65', '68 86 89 98', '69 96', '10 100'].map(s => s.split(' ').map(x => 'n:' + x)) },
    comidas: { n: 'Comidas', g: emo('🍕 🥪 🌮 🌯 🥙|🍔 🌭 🍟 🥓|🍩 🍪 🥧|🧁 🍰 🎂|🍦 🍧 🍨|🍫 🍬 🍭 🍮|🥐 🥖 🥨 🥯 🍞|🍣 🍱 🍙 🍘 🍤|🍝 🍜 🍲 🥘 🍛|🥞 🧇|🧀 🍳|🍿 🥗|🍗 🥩 🍖|🥟 🍡') },
    bichos: { n: 'Bichos', g: 'gato cachorro coelho urso panda raposa sapo porco leao coala macaco pinto pinguim unicornio elefante vaca coruja polvo'.split(' ').map(k => [k, 1, 2, 3, 4, 5].map((h, i) => i ? k + '+' + h : k)) },
    bandeiras: { n: 'Bandeiras', g: flags('IT IE MX HU|FR NL RU|DE BE|SE NO DK FI IS|GB AU|CO EC VE|AR UY GR|JP BD|US LR MY|CN VN TR|BR PT JM ZA|ES AT PE|CA CH|IN NE|KR CL CU|PL ID|UA|IL|EG|MA') }
  };
  const ORDER = ['terra', 'frutas', 'insetos', 'xadrez', 'transportes', 'mar', 'numeros', 'comidas', 'bichos', 'bandeiras'];
  const NUMC = ['#C62839', '#1C62B9', '#2A7D3A', '#7A3FB0', '#B85A00', '#00737F', '#3A3F4B'];
  const numColor = {}; T.numeros.g.forEach((q, i) => q.forEach(f => { numColor[f] = NUMC[i % NUMC.length]; }));

  /* ---- xadrez: silhuetas clássicas em 4 cores ---- */
  const PC = { w: ['#FBF3DF', '#6B5434'], b: ['#33313B', '#0E0D12'], r: ['#B8433A', '#5E1712'], g: ['#3F7F63', '#123D2B'] };
  function chess(p, c) {
    const [f, s] = PC[c], S = `fill="${f}" stroke="${s}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
    const P = d => `<path d="${d}" ${S}/>`, C = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" ${S}/>`, L = d => `<path d="${d}" fill="none" stroke="${s}" stroke-width="3" stroke-linecap="round"/>`;
    const col = y => `<rect x="33" y="${y - 3.5}" width="34" height="7" rx="3.5" ${S}/>`;
    const base = P('M28 80 H72 L76 92 H24z');
    const body = (y, a) => P(`M${50 - a} ${y} Q${50 - a + 2} ${y + 14} 32 80 H68 Q${50 + a - 2} ${y + 14} ${50 + a} ${y}z`);
    const d = {
      P: () => body(46, 8) + C(50, 32, 13) + col(47),
      R: () => P('M35 42 L31 80 H69 L65 42z') + P('M27 16 H38 V24 H45 V16 H55 V24 H62 V16 H73 V36 L65 43 H35 L27 36z') + L('M37 50 H63'),
      B: () => body(54, 8) + P('M50 17 Q72 38 60 52 H40 Q28 38 50 17z') + L('M56 27 L48 40') + C(50, 13, 5) + col(54),
      Q: () => body(56, 11) + P('M24 24 L37 40 L39 17 L50 37 L61 17 L63 40 L76 24 L66 54 H34z') + C(24, 22, 4) + C(39, 14, 4) + C(61, 14, 4) + C(76, 22, 4) + col(56),
      K: () => body(56, 11) + P('M34 54 Q18 28 38 28 Q48 28 50 38 Q52 28 62 28 Q82 28 66 54z') + P('M46.5 5 h7 v6.5 h6.5 v7 h-6.5 V29 h-7 V18.5 h-6.5 v-7 h6.5z') + col(56),
      N: () => P('M32 80 Q30 60 48 47 Q40 51 34 56 Q25 60 20 51 Q18 45 28 37 Q32 23 45 18 L46 8 L56 17 Q80 26 72 80z') + L('M59 24 Q72 40 66 72') + `<circle cx="42" cy="31" r="3" fill="${c === 'w' ? s : '#fff'}"/>` + `<circle cx="24" cy="49" r="1.8" fill="${c === 'w' ? s : '#fff'}"/>`
    }[p]();
    return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="8 0 84 96">${d}${base}</svg>`);
  }
  /* ---- figuras do sistema e números, desenhadas uma vez em canvas ---- */
  function raster(draw) { const c = document.createElement('canvas'); c.width = c.height = 168; draw(c.getContext('2d')); return c.toDataURL('image/png'); }
  function centered(x, text, font, size, max) {
    x.font = font(size); let m = x.measureText(text), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    if (w > max) { size = size * max / w; x.font = font(size); m = x.measureText(text); }
    x.fillText(text, 84 + (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, 84 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); return m;
  }
  const make = {
    e: v => raster(x => centered(x, v, s => `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`, 138, 158)),
    f: v => make.e([...v].map(c => String.fromCodePoint(127397 + c.charCodeAt(0))).join('')),
    n: v => raster(x => { x.fillStyle = numColor['n:' + v]; centered(x, v, s => `900 ${s}px ui-rounded,"SF Pro Rounded","Arial Rounded MT Bold",system-ui,sans-serif`, v.length === 1 ? 158 : 134, 150); if (v === '6' || v === '9') x.fillRect(48, 152, 72, 10); }),
    x: v => chess(v[0], v[1])
  };
  const cache = {}, special = f => f[1] === ':';
  const themeFor = (level, choice) => T[choice] ? choice : ORDER[level % ORDER.length];
  const api = { T, ORDER, themeFor, groups: (level, choice) => T[themeFor(level, choice)].g };
  if (typeof module !== 'undefined') { module.exports = api; return; }
  const oldFace = Art.face, oldBg = Art.bg;
  Art.face = (f, happy) => special(f) ? cache[f] || (cache[f] = make[f[0]](f.slice(2))) : oldFace(f, happy);
  Art.bg = f => special(f) ? (f[0] === 'x' ? '#E9DDC2' : f[0] === 'f' ? '#EEF1F5' : '#FFFDF7') : oldBg(f);
  // Figurinha do prêmio: uma figura do tema da fase, sem repetir enquanto houver novas.
  const flat = {}; ORDER.forEach(k => { flat[k] = T[k].g.flatMap(q => k === 'bichos' ? q.slice(1) : q); });
  api.sticker = l => { const k = ORDER[l % 10], a = flat[k]; return { k, f: a[(Math.floor(l / 10) * 7 + 3) % a.length] }; };
  g.Themes = api;
})(typeof window !== 'undefined' ? window : globalThis);
