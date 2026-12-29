// Bichos em SVG, desenhados para serem distinguidos pela cor E pela forma.
(function (g) {
  const e = (x, y, rx, ry, f, s = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${s}/>`;
  const p = (d, f, s = '') => `<path d="${d}" fill="${f}" ${s}/>`;
  const st = (c, w = 2.5) => `stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const line = (d, c, w = 2.6) => p(d, 'none', st(c, w));
  const D = '#3A2A36';
  const mir = s => s + `<g transform="translate(100 0) scale(-1 1)">${s}</g>`;
  const head = (f, c, rx = 34, ry = 30, cy = 56) => e(50, cy, rx, ry, f, st(c)) + e(50, cy - ry * .6, rx * .55, ry * .2, '#fff', 'opacity=".28"');
  const eyes = (y, dx, happy, r = 5.4) => happy
    ? mir(line(`M${50 - dx - 6} ${y + 2} q6 -9 12 0`, D, 3.4))
    : mir(e(50 - dx, y, r, r * 1.15, D)) + [50 - dx, 50 + dx].map(x => e(x - 1.6, y - 2.2, 2.1, 2.1, '#fff') + e(x + 1.8, y + 2, 1.1, 1.1, '#fff')).join('');
  const cheeks = (y, dx, c = '#FF8FA3') => mir(e(50 - dx, y, 5.2, 3.6, c, 'opacity=".65"'));
  const smile = (y, happy, c = D) => happy ? p(`M42 ${y} q8 3 16 0 q-1 11 -8 11 q-7 0 -8 -11z`, '#C2405A', st(c, 2)) : line(`M43 ${y} q3.5 5 7 0 q3.5 5 7 0`, c, 2.6);
  const nose = (y, c, w = 4) => p(`M${50 - w} ${y} q${w} -3 ${w * 2} 0 q-1 5 -${w} 6 q-${w - 1} -1 -${w} -6z`, c);

  const A = {
    gato: { bg: '#FFE0B8', d: h => mir(p('M20 46 L20 15 Q22 12 26 15 L44 30z', '#F79A3C', st('#C96A17')) + p('M25 36 L25 22 L36 31z', '#FFC9B0')) + head('#F79A3C', '#C96A17') + p('M46 27 L50 40 L54 27z', '#C96A17') + mir(p('M36 29 L41 39 L43 28z', '#C96A17')) + e(50, 69, 15, 11, '#FFF1E0') + eyes(54, 15, h) + cheeks(66, 25) + nose(62, '#E8566F') + smile(68, h) + mir(line('M18 60 L7 57 M18 66 L7 68', '#C96A17', 2)) },
    cachorro: { bg: '#E9D7C4', d: h => head('#F4DDBE', '#A97745') + p('M54 27 Q86 28 82 60 Q70 70 58 58 Q50 44 54 27z', '#C08A55') + mir(p('M26 30 Q6 30 8 56 Q10 76 21 72 Q29 64 28 42z', '#8A5A33', st('#5F3B1E'))) + e(50, 69, 16, 12, '#FFF9F0') + eyes(53, 15, h) + nose(60, D, 6) + (h ? smile(69, h) : smile(69, h) + p('M46 72 h8 v6 a4 4 0 0 1 -8 0z', '#FF7F98')) },
    coelho: { bg: '#FFD9E8', d: h => mir(p('M30 42 Q18 6 30 4 Q44 4 44 36z', '#FFF', st('#D79DB6')) + p('M33 36 Q26 12 31 11 Q38 12 39 33z', '#FFB3CC')) + head('#FFFFFF', '#D79DB6', 33, 28, 60) + eyes(58, 15, h) + cheeks(69, 24) + nose(65, '#FF7FA5') + smile(71, h) + (h ? '' : p('M46.5 75 h7 v7 h-7z', '#fff', st('#D79DB6', 1.6))) },
    urso: { bg: '#E7CDB2', d: h => mir(e(24, 30, 12, 12, '#8B5A36', st('#5C3819')) + e(24, 31, 6, 6, '#D9A67A')) + head('#9C673F', '#5C3819', 35, 31) + e(50, 68, 16, 13, '#EBC9A1') + eyes(52, 15, h) + cheeks(65, 26, '#E8785F') + nose(61, D, 6) + smile(70, h) },
    panda: { bg: '#CDEFD3', d: h => mir(e(24, 29, 12, 12, '#2F2C3A')) + head('#FFFFFF', '#2F2C3A', 35, 31) + mir(`<g transform="rotate(25 35 54)">${e(35, 54, 9, 12, '#2F2C3A')}</g>`) + (h ? mir(line('M29 56 q6 -9 12 0', '#fff', 3.4)) : mir(e(36, 54, 5, 5.6, '#fff') + e(37, 54.5, 3.4, 4, D))) + cheeks(68, 25) + nose(63, D, 5) + smile(70, h) },
    raposa: { bg: '#FFD0BE', d: h => mir(p('M17 44 L14 12 Q17 9 21 12 L44 30z', '#E8502A', st('#A8320F')) + p('M20 24 L18 14 L28 21z', '#4A2530')) + p('M50 88 Q18 74 15 46 Q26 26 50 27 Q74 26 85 46 Q82 74 50 88z', '#F0602F', st('#A8320F')) + mir(p('M50 88 Q22 76 16 54 Q34 50 50 70z', '#FFF6EC')) + eyes(53, 16, h) + e(50, 80, 6, 4.6, D) + (h ? line('M41 71 q9 7 18 0', D, 2.4) : '') },
    sapo: { bg: '#E4F7A8', d: h => mir(e(29, 32, 14, 14, '#5DBB46', st('#2F7E22'))) + e(50, 60, 38, 27, '#6CCB52', st('#2F7E22')) + (h ? mir(line('M21 34 q8 -10 16 0', D, 3.4)) : mir(e(29, 31, 9.5, 9.5, '#fff')) + mir(e(30, 32, 5.5, 6, D)) + e(28, 29.5, 2, 2, '#fff') + e(68, 29.5, 2, 2, '#fff')) + cheeks(62, 27) + (h ? p('M30 62 Q50 68 70 62 Q66 82 50 82 Q34 82 30 62z', '#B93A55', st('#2F7E22', 2)) : line('M28 62 Q50 80 72 62', '#2F7E22', 3)) + mir(e(46, 54, 1.4, 1.4, '#2F7E22')) },
    porco: { bg: '#FFE9C9', d: h => mir(p('M18 40 Q14 16 24 18 L42 30z', '#FF8FAB', st('#D3567A'))) + head('#FFA9BF', '#D3567A', 35, 30) + eyes(51, 17, h) + e(50, 64, 13, 9.5, '#FF7F9F', st('#D3567A', 2)) + mir(e(45, 64, 2.6, 4, '#A8325A')) + cheeks(66, 27, '#FF5F85') + (h ? p('M43 76 q7 2 14 0 q-1 7 -7 7 q-6 0 -7 -7z', '#B93A55') : line('M44 77 q6 5 12 0', '#A8325A')) },
    leao: { bg: '#FFF0A0', d: h => Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return e((50 + 31 * Math.cos(a)).toFixed(1), (53 + 31 * Math.sin(a)).toFixed(1), 12, 12, i % 2 ? '#C8641B' : '#DD7A22'); }).join('') + mir(e(28, 34, 8, 8, '#FFC64A', st('#C8641B', 2))) + head('#FFD15C', '#C8641B', 28, 26, 55) + e(50, 66, 12, 9, '#FFF3D0') + eyes(51, 12, h) + nose(59, '#7A3A1C', 5) + smile(66, h) + cheeks(63, 20) },
    coala: { bg: '#D6E4F5', d: h => mir(e(19, 39, 17, 17, '#8FA0B8', st('#5B6C86')) + e(19, 40, 10, 10, '#F3C6D3')) + head('#A6B6CC', '#5B6C86', 32, 30) + eyes(51, 16, h) + e(50, 61, 7.5, 11, '#3B4458') + e(48, 55, 2.4, 3, '#fff', 'opacity=".5"') + cheeks(66, 21) + (h ? p('M43 76 q7 2 14 0 q-1 7 -7 7 q-6 0 -7 -7z', '#B93A55') : line('M44 76 q6 5 12 0', '#3B4458')) },
    macaco: { bg: '#D8C4F2', d: h => mir(e(14, 54, 11, 12, '#7A4B2C', st('#4F2D16')) + e(15, 54, 6, 7, '#F2C79B')) + head('#7A4B2C', '#4F2D16', 33, 31, 53) + mir(e(38, 49, 13, 14, '#F2C79B')) + e(50, 68, 21, 14, '#F2C79B') + p('M46 22 q-2 -11 5 -13 q-1 6 5 6 q2 5 -3 8z', '#7A4B2C') + eyes(50, 12, h) + mir(e(47, 63, 1.5, 1.5, '#4F2D16')) + smile(70, h) + cheeks(65, 17) },
    pinto: { bg: '#BFE8FF', d: h => p('M50 26 Q40 18 45 10 Q48 14 50 18 Q52 9 58 10 Q60 18 50 26z', '#F5A81C') + head('#FFDE3D', '#DE9E0B', 33, 32) + mir(p('M18 58 Q4 60 8 72 Q18 74 23 66z', '#F8C91F', st('#DE9E0B', 2))) + eyes(52, 15, h) + cheeks(63, 24, '#FF8A4C') + (h ? p('M40 60 Q50 54 60 60 L50 77z', '#F26B1D') + p('M44 63 h12 l-6 8z', '#B93A55') : p('M41 62 Q50 55 59 62 Q50 72 41 62z', '#F2811D', st('#C85A0A', 2))) },
    pinguim: { bg: '#FFD6D0', d: h => head('#2E4A7D', '#172A50', 35, 33, 54) + mir(e(38, 53, 14, 16, '#fff')) + e(50, 68, 22, 15, '#fff') + eyes(52, 12, h) + cheeks(66, 19) + p('M42 61 Q50 55 58 61 Q50 72 42 61z', '#FFA31A', st('#D97706', 2)) + (h ? line('M42 75 q8 7 16 0', D) : '') },
    unicornio: { bg: '#C9F4F0', d: h => p('M66 30 Q96 34 90 62 Q92 78 80 84 Q84 60 66 48z', '#FF8AC4') + p('M66 32 Q86 40 82 62 Q82 72 76 76 Q78 54 62 46z', '#9B8CFF') + mir(p('M26 38 L20 18 Q30 18 38 30z', '#fff', st('#B9A0D8'))) + head('#FFFFFF', '#B9A0D8', 31, 30, 57) + p('M44 30 L50 3 L56 30 Q50 34 44 30z', '#FFD34D', st('#E2A300', 2)) + line('M46 22 L54 18 M47 14 L52 11', '#E2A300', 2) + p('M34 34 Q46 24 60 30 Q54 40 44 40 Q38 40 34 34z', '#FF8AC4') + eyes(56, 14, h) + cheeks(67, 21) + mir(e(46, 69, 1.6, 2, '#B9A0D8')) + (h ? p('M43 75 q7 2 14 0 q-1 7 -7 7 q-6 0 -7 -7z', '#B93A55') : line('M44 76 q6 4 12 0', D)) },
    elefante: { bg: '#FFF3C4', d: h => mir(p('M30 34 Q4 18 4 50 Q6 78 30 68z', '#7FA3D9', st('#48699E')) + p('M27 40 Q11 30 11 50 Q13 68 27 61z', '#FFC2D4')) + head('#93B5E8', '#48699E', 27, 28, 51) + eyes(48, 13, h) + p('M41 58 Q42 84 52 90 Q64 94 66 82 Q58 86 58 58 Q50 52 41 58z', '#93B5E8', st('#48699E')) + line('M43 66 h10 M45 74 h9', '#6B8FC6', 2) + cheeks(61, 18) },
    vaca: { bg: '#CFEFB4', d: h => mir(p('M30 28 Q20 24 22 10 Q32 14 38 26z', '#F2E1B8', st('#B8965A', 2)) + p('M22 40 Q4 34 6 46 Q12 56 24 50z', '#fff', st('#4A4048', 2))) + head('#FFFFFF', '#4A4048', 30, 31, 55) + p('M54 25 Q80 28 79 54 Q66 66 58 52 Q52 38 54 25z', '#4A4048') + eyes(50, 14, h) + (h ? '' : e(64, 50, 7, 7.6, 'none', st('#fff', 1.6))) + e(50, 73, 21, 13, '#FFB7C6', st('#4A4048', 2)) + mir(e(42, 70, 2.6, 3.4, '#A8506A')) + line('M43 78 q7 5 14 0', '#A8506A') },
    coruja: { bg: '#E3D3FF', d: h => p('M18 48 L16 18 L38 28 Q50 24 62 28 L84 18 L82 48 Q86 88 50 88 Q14 88 18 48z', '#8256C8', st('#4E2C8A')) + e(50, 76, 18, 10, '#C9AEF2') + mir(e(35, 50, 16, 16, '#FFF4D6', st('#4E2C8A', 2))) + (h ? mir(line('M28 53 q7 -10 14 0', D, 3.6)) : mir(e(36, 50, 9, 9.6, D)) + e(33, 46, 3.2, 3.2, '#fff') + e(61, 46, 3.2, 3.2, '#fff')) + p('M44 58 L56 58 L50 71z', '#FFB020', st('#D98200', 2)) + line('M42 77 l4 3 4 -3 4 3 4 -3', '#8256C8', 2) },
    polvo: { bg: '#B9F0E0', d: h => mir(line('M34 66 Q30 84 16 82', '#D93A7C', 11) + line('M44 70 Q42 90 32 92', '#D93A7C', 10) + line('M34 66 Q30 84 16 82', '#F45D9A', 7) + line('M44 70 Q42 90 32 92', '#F45D9A', 6)) + e(50, 44, 33, 33, '#F45D9A', st('#D93A7C')) + e(38, 24, 9, 5, '#fff', 'opacity=".4" transform="rotate(-28 38 24)"') + eyes(46, 14, h, 6.4) + cheeks(57, 23, '#FFD0E0') + smile(58, h) + e(68, 26, 3.4, 3.4, '#FF9CC4') + e(74, 34, 2.4, 2.4, '#FF9CC4') }
  };
  const HATS = [
    p('M30 30 L26 6 L39 17 L50 2 L61 17 L74 6 L70 30 Q50 36 30 30z', '#FFD034', st('#D99400')) + e(50, 22, 4, 4, '#F0426B') + mir(e(35, 23, 2.6, 2.6, '#3FA7F5')),
    p('M33 31 L50 -4 L67 31 Q50 37 33 31z', '#46B4F0', st('#1C7AB5')) + line('M41 18 L59 24 M46 7 L56 11', '#FFE14D', 4) + e(50, -3, 6, 6, '#FF6B8B'),
    mir(p('M50 22 Q28 4 26 20 Q26 36 50 24z', '#FF4F81', st('#B81F50'))) + e(50, 23, 6, 6, '#FF86A8', st('#B81F50', 2)),
    p('M31 26 V4 h38 V26z', '#3D3657', st('#1F1A33')) + p('M31 18 h38 v8 h-38z', '#F0426B') + e(50, 27, 29, 5, '#3D3657', st('#1F1A33')),
    [26, 38, 50, 62, 74].map((x, i) => { const y = [31, 24, 21, 24, 31][i], c = ['#FF6B8B', '#FFD034', '#7C6CF5', '#FF9F40', '#46B4F0'][i]; return [0, 72, 144, 216, 288].map(a => e((x + 5 * Math.cos(a * Math.PI / 180)).toFixed(1), (y + 5 * Math.sin(a * Math.PI / 180)).toFixed(1), 4, 4, c)).join('') + e(x, y, 3, 3, '#fff'); }).join('')
  ];
  const svg = (inner, vb = '0 0 100 100') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${inner}</svg>`;
  const uri = s => 'data:image/svg+xml,' + encodeURIComponent(s);
  const cache = {};
  const memo = (k, f) => cache[k] || (cache[k] = f());
  const KINDS = Object.keys(A);
  g.Art = {
    KINDS,
    base: f => f.split('+')[0],
    face: (f, happy) => memo(f + !!happy, () => { const [k, h] = f.split('+');
      return uri(h ? svg(A[k].d(happy) + HATS[h - 1], '2 -12 96 106') : svg(A[k].d(happy))); }),
    bg: f => A[f.split('+')[0]].bg,
    sticker: n => memo('s' + n, () => { const k = KINDS[(n * 7) % 18];
      return uri(svg(`<g stroke="#fff" stroke-width="9" stroke-linejoin="round">${''}</g>` + e(50, 48, 58, 60, '#fff') + e(50, 48, 53, 55, A[k].bg) + `<g transform="translate(7 14) scale(.86)">${A[k].d(true)}${HATS[n % 5]}</g>`, '-10 -14 120 124')); }),
    icon: uriSize => svg(`<defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#7AD7F5"/><stop offset="1" stop-color="#8BE08B"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><rect x="17" y="16" width="66" height="74" rx="13" fill="#3FA25A"/><rect x="17" y="12" width="66" height="70" rx="13" fill="#FFFBF0"/><g transform="translate(22 19) scale(.56)">${A.gato.d(true)}</g>`)
  };
})(window);
