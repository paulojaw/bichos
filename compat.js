// Completa o que falta em navegadores de 2020 (iOS 14, Chrome 84). Carrega antes de tudo.
(function () {
  const P = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
  if (P && !P.roundRect) P.roundRect = function (x, y, w, h, r) { r = Math.min(+(Array.isArray(r) ? r[0] : r) || 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
  // Emoji que o aparelho não conhece vira um quadrado sem cor: quem monta as fases pergunta antes de usar.
  let g; const memo = {};
  window.hasEmoji = c => { if (c in memo) return memo[c]; try { if (!g) { const cv = document.createElement('canvas'); cv.width = cv.height = 24; g = cv.getContext('2d', { willReadFrequently: true }); g.font = '18px "Apple Color Emoji","Noto Color Emoji",sans-serif'; g.textBaseline = 'top'; g.fillStyle = '#000'; }
    g.clearRect(0, 0, 24, 24); g.fillText(c, 1, 2); const d = g.getImageData(0, 0, 24, 24).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 60 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) > 24) n++; return memo[c] = n > 6; } catch (_) { return memo[c] = true; } };
})();
