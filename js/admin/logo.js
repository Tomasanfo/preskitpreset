/* El logo del artista: lo deja listo para usar (sin fondo liso, sin márgenes vacíos) y mira qué colores tiene,
   para saber si se puede teñir con los de cada plantilla y si se va a ver. */
(() => {
  const { aviso, elegir } = UI, LADO = 1600;
  const dist = (d, i, c) => Math.hypot(d[i] - c[0], d[i + 1] - c[1], d[i + 2] - c[2]);
  const hex = (c) => '#' + c.map((x) => Math.round(Math.min(255, Math.max(0, x))).toString(16).padStart(2, '0')).join('');
  const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };

  /* Un SVG puede no decir su tamaño, o decir uno muy chico: se dibuja siempre grande */
  async function dibujar(file) {
    let blob = file, vector = /svg/.test(file.type) || /\.svg$/i.test(file.name || '');
    if (vector) {
      const s = new DOMParser().parseFromString(await file.text(), 'image/svg+xml').documentElement;
      const vb = (s.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number), w = vb[2] || parseFloat(s.getAttribute('width')) || 800, h = vb[3] || parseFloat(s.getAttribute('height')) || 800, k = LADO / Math.max(w, h);
      if (!(vb[2] && vb[3])) s.setAttribute('viewBox', `0 0 ${w} ${h}`);
      s.setAttribute('width', w * k); s.setAttribute('height', h * k);
      blob = new Blob([new XMLSerializer().serializeToString(s)], { type: 'image/svg+xml' });
    }
    const u = URL.createObjectURL(blob), im = new Image(); im.src = u;
    try { await im.decode(); } catch { throw new Error('No se pudo leer esa imagen. Probá con un PNG.'); } finally { URL.revokeObjectURL(u); }
    const k = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight)), c = lienzo(im.naturalWidth * k, im.naturalHeight * k);
    c.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0, c.width, c.height);
    return { c, vector };
  }

  /* Color del borde de la imagen, si es parejo: ese es el fondo que hay que sacar */
  function fondoLiso(d, W, H) {
    const p = [], paso = Math.max(1, Math.floor((W + H) / 400));
    for (let x = 0; x < W; x += paso) p.push(x * 4, ((H - 1) * W + x) * 4);
    for (let y = 0; y < H; y += paso) p.push(y * W * 4, (y * W + W - 1) * 4);
    const c = [0, 1, 2].map((k) => p.map((i) => d[i + k]).sort((a, b) => a - b)[p.length >> 1]);
    return p.filter((i) => dist(d, i, c) < 26).length >= p.length * .9 ? c : null;
  }

  function sacarFondo(d, W, H, B) {
    const n = W * H, ds = []; for (let i = 0; i < n; i += 7) { const x = dist(d, i * 4, B); if (x > 40) ds.push(x); }
    if (!ds.length) return false;
    const tope = ds.sort((a, b) => a - b)[Math.floor(ds.length * .95)], T = [0, 0, 0]; let m = 0;
    for (let i = 0; i < n; i += 3) if (dist(d, i * 4, B) > tope * .85) { for (let k = 0; k < 3; k++) T[k] += d[i * 4 + k]; m++; }
    T.forEach((x, k) => (T[k] = x / m));
    /* ¿es fondo + una sola tinta? Entonces cada píxel es una mezcla de los dos y se puede separar justo */
    const v = T.map((x, k) => x - B[k]), vv = v[0] ** 2 + v[1] ** 2 + v[2] ** 2, parte = (i) => ((d[i] - B[0]) * v[0] + (d[i + 1] - B[1]) * v[1] + (d[i + 2] - B[2]) * v[2]) / vv;
    let bien = 0, total = 0;
    for (let i = 0; i < n; i += 5) { const j = i * 4; if (dist(d, j, B) < 30) continue; const t = parte(j); total++; if (Math.hypot(...v.map((x, k) => d[j + k] - B[k] - x * t)) < 42) bien++; }
    if (bien >= total * .96) {
      for (let j = 0; j < n * 4; j += 4) { d[j + 3] = Math.round(255 * Math.min(1, Math.max(0, (parte(j) - .07) / .86))); for (let k = 0; k < 3; k++) d[j + k] = T[k]; }
      return true;
    }
    /* varios colores: se vacía desde los bordes hacia adentro, así no se borra un blanco que sea parte del dibujo */
    const visto = new Uint8Array(n), pila = []; const mirar = (p) => { if (!visto[p] && dist(d, p * 4, B) < 44) { visto[p] = 1; pila.push(p); } };
    for (let x = 0; x < W; x++) { mirar(x); mirar((H - 1) * W + x); }
    for (let y = 0; y < H; y++) { mirar(y * W); mirar(y * W + W - 1); }
    while (pila.length) { const p = pila.pop(), x = p % W; if (x) mirar(p - 1); if (x < W - 1) mirar(p + 1); if (p >= W) mirar(p - W); if (p < n - W) mirar(p + W); }
    for (let p = 0; p < n; p++) {
      if (visto[p]) { d[p * 4 + 3] = 0; continue; }
      const x = p % W; if (!((x && visto[p - 1]) || (x < W - 1 && visto[p + 1]) || (p >= W && visto[p - W]) || (p < n - W && visto[p + W]))) continue;
      const a = Math.min(1, Math.max(.05, dist(d, p * 4, B) / 170));   // el contorno queda suave y sin halo del fondo viejo
      for (let k = 0; k < 3; k++) d[p * 4 + k] = Math.min(255, Math.max(0, (d[p * 4 + k] - B[k] * (1 - a)) / a));
      d[p * 4 + 3] = Math.round(a * 255);
    }
    return true;
  }

  /* los colores que más pesan: [[#rrggbb, parte], …] */
  function colores(d) {
    const m = new Map(); let n = 0;
    for (let i = 0; i < d.length; i += 12) if (d[i + 3] > 200) { const k = (d[i] >> 4 << 8) | (d[i + 1] >> 4 << 4) | (d[i + 2] >> 4), v = m.get(k) || [0, 0, 0, 0]; v[0] += d[i]; v[1] += d[i + 1]; v[2] += d[i + 2]; v[3]++; m.set(k, v); n++; }
    const g = [];
    for (const v of [...m.values()].sort((a, b) => b[3] - a[3])) { const c = v.slice(0, 3).map((x) => x / v[3]), cerca = g.find((x) => dist(c, 0, x.c) < 54); if (cerca) cerca.n += v[3]; else g.push({ c, n: v[3] }); }
    return g.sort((a, b) => b.n - a.n).slice(0, 4).map((x) => [hex(x.c), +(x.n / (n || 1)).toFixed(2)]);
  }

  async function procesar(file, conFondo = false) {
    const { c, vector } = await dibujar(file), W = c.width, H = c.height, x = c.getContext('2d'), im = x.getImageData(0, 0, W, H), d = im.data;
    let vacios = 0, fondo = ''; for (let i = 3; i < d.length; i += 4) if (d[i] < 250) vacios++;
    if (vacios < W * H * .005) { const B = conFondo ? null : fondoLiso(d, W, H); fondo = B && sacarFondo(d, W, H, B) ? 'sacado' : 'queda'; x.putImageData(im, 0, 0); }
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let k = 0; k < W; k++) if (d[(y * W + k) * 4 + 3] > 12) { if (k < x0) x0 = k; if (k > x1) x1 = k; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < x0) throw new Error('Esa imagen está vacía: no encontré ningún dibujo.');
    const w = x1 - x0 + 1, h = y1 - y0 + 1, sacar = (lado) => { const k = Math.min(1, lado / Math.max(w, h)), s = lienzo(w * k, h * k), z = s.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(c, x0, y0, w, h, 0, 0, s.width, s.height); return s; };
    let s = sacar(LADO), data = s.toDataURL('image/png'); if (data.length > 2.2e6) { s = sacar(1000); data = s.toDataURL('image/png'); }
    const tonos = colores(s.getContext('2d').getImageData(0, 0, s.width, s.height).data);
    return { data, ext: 'png', w: s.width, h: s.height, una: !!tonos[0] && tonos[0][1] >= .96, tonos, fondo, chico: !vector && Math.max(w, h) < 480 };
  }

  /* ¿la mayor parte del logo se distingue de este fondo? */
  const seVe = (tonos, bg) => !tonos?.length || tonos.reduce((n, [c, p]) => n + (Theme.contrast(c, bg) >= 1.8 ? p : 0), 0) >= .5;
  const vivo = (c) => { const v = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); return Math.max(...v) - Math.min(...v) > 60; };

  async function poner(file, conFondo) {
    const S = App.S, antes = S.data.hero.logo;
    try {
      const a = await procesar(file, conFondo), r = a.w / a.h, parecido = antes.src && antes.w && Math.abs(antes.w / antes.h / r - 1) < .3;
      /* blanco, negro o gris: toma el color de los títulos. Con color propio: se respeta, salvo que no se vea */
      const color = a.una && !(vivo(a.tonos[0][0]) && seVe(a.tonos, S.data.theme.bg)) ? 'titulos' : 'original';
      S.data.hero.logo = { ...antes, src: Lienzo.guardar('logo', a), w: a.w, h: a.h, una: a.una, tonos: a.tonos, ancho: parecido ? antes.ancho : r > 2.4 ? 95 : r > 1.2 ? 84 : 58, color: antes.src && a.una ? antes.color : color };
      App.cambio();
      if (a.fondo === 'sacado') aviso('Listo. Le saqué el fondo liso a tu logo.', 'Dejarlo como estaba', () => poner(file, true));
      else if (a.fondo === 'queda' && !conFondo) aviso('Tu logo tiene un fondo que no pude sacar. Queda mejor con un PNG transparente.');
      else if (a.chico) aviso(`Tu logo es chico (${a.w} px): en pantallas grandes se puede ver borroso. Si tenés uno más grande, mejor.`);
      else aviso('Listo, tu logo reemplaza al nombre.', 'Deshacer', App.deshacer);
    } catch (e) { aviso(e.message); }
  }

  window.Logo = {
    async subir() { const f = await elegir('image/png,image/svg+xml,image/webp,image/jpeg'); if (f) await poner(f); },
    quitar() { App.S.data.hero.logo.src = ''; App.cambio(); aviso('Volvió tu nombre escrito.', 'Deshacer', App.deshacer); },
    /* con sus colores propios puede perderse en el fondo de una plantilla; teñido no */
    perdido() { const L = App.S.data.hero.logo; return !!L.src && L.color === 'original' && !seVe(L.tonos, App.S.data.theme.bg); },
    procesar, poner, seVe
  };
})();
