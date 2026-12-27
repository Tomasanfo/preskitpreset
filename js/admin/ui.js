/* Piezas del panel: crear elementos, ventanas con formulario, avisos y archivos. */
(() => {
  /* h('button.clase', { onclick, … }, hijos…) */
  const h = (sel, props = {}, ...kids) => {
    const [tag, ...cls] = sel.split('.'), e = document.createElement(tag || 'div');
    if (cls.length) e.className = cls.join(' ');
    for (const [k, v] of Object.entries(props || {})) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'style' && typeof v === 'object') Object.entries(v).forEach(([p, x]) => e.style.setProperty(p, x));
      else if (k === 'data') Object.assign(e.dataset, v);
      else if (k in e && k !== 'list' && k !== 'form') e[k] = v; else e.setAttribute(k, v === true ? '' : v);
    }
    e.append(...kids.flat(9).filter((x) => x !== null && x !== undefined && x !== false));
    return e;
  };

  const ICON = {
    plantillas: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M9 9v11"/>', estilo: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/>',
    secciones: '<rect x="4" y="4" width="16" height="5" rx="1"/><rect x="4" y="12" width="16" height="8" rx="1"/>', ajustes: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
    ojo: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', ojono: '<path d="M3 3l18 18M10 5.2A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3.4 4.1M6.3 6.7A17 17 0 0 0 2 12s4 7 10 7a9.7 9.7 0 0 0 4.5-1.1"/>',
    arriba: '<path d="M12 19V5M6 11l6-6 6 6"/>', abajo: '<path d="M12 5v14M6 13l6 6 6-6"/>', editar: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>', borrar: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
    letra: '<path d="M4.5 19L11 5h2l6.5 14M7 14h10"/>', mas: '<path d="M12 5v14M5 12h14"/>', volver: '<path d="M15 5l-7 7 7 7"/>', deshacer: '<path d="M8 5L4 9l4 4M4 9h10a6 6 0 0 1 0 12h-3"/>', rehacer: '<path d="M16 5l4 4-4 4M20 9H10a6 6 0 0 0 0 12h3"/>',
    compu: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>', celu: '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>', cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
    credito: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7l1.5-3h5L16 7"/><circle cx="12" cy="13.5" r="3.5"/>', falta: '<path d="M11 6h9M11 12h9M11 18h9M4 6l1.4 1.4L8 4.8M4 12l1.4 1.4L8 10.8M4 18h3"/>', listo: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    foto: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M4 18l6-5 4 3 3-2 4 3"/>', arrastrar: '<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="2.6"/>', diseno: '<path d="M4 20l5-1L20 8l-4-4L5 15z"/>', dado: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 8.5h.01M15.5 15.5h.01M12 12h.01M15.5 8.5h.01M8.5 15.5h.01" stroke-width="2.6"/>', abrir: '<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>'
  };
  const icon = (n) => { const s = document.createElement('span'); s.className = 'ico'; s.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n] || ''}</svg>`; return s; };

  /* ---------- Avisos ---------- */
  let tt; const box = h('div.aviso', { role: 'status', hidden: true });
  const aviso = (texto, accion, fn) => {
    if (!texto) return (box.hidden = true);
    box.replaceChildren(texto, ...(accion ? [h('button', { type: 'button', onclick: () => { box.hidden = true; fn(); } }, accion)] : []));
    box.hidden = false; clearTimeout(tt); tt = setTimeout(() => (box.hidden = true), accion ? 9000 : 3500);
  };

  /* ---------- Ventanas ---------- */
  const abrir = (dlg) => { document.body.append(dlg); dlg.showModal(); return new Promise((ok) => dlg.addEventListener('close', () => { dlg.remove(); ok(dlg.resultado ?? null); }, { once: true })); };
  const confirmar = (titulo, texto, si = 'Sí', peligro = false) => {
    const d = h('dialog.dlg', {}, h('h2', {}, titulo), texto && h('p', {}, texto), h('div.dlg__f', {},
      h('button.btn', { type: 'button', onclick: () => d.close() }, 'Cancelar'),
      h('button.btn.btn--si' + (peligro ? '.btn--mal' : ''), { type: 'button', autofocus: true, onclick: () => { d.resultado = true; d.close(); } }, si)));
    return abrir(d);
  };

  /* ---------- Archivos ---------- */
  const leer = (f) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(f); });
  const tieneAlfa = (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i] < 200) n++; return n > d.length / 16 * .01; };
  /* versión chica para mostrar en el sitio sin bajar el archivo entero */
  const miniatura = (im, w, h, lado = 640) => { const k = Math.min(1, lado / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height); const data = c.toDataURL('image/webp', .86); return { data, ext: /^data:image\/webp/.test(data) ? 'webp' : 'png' }; };   // Safari no arma webp: devuelve un png
  /* Achica y comprime en el navegador. Con alfa = true guarda siempre PNG (logos); si no, solo cuando la foto está recortada (tiene transparencia). */
  const achicar = (file, max = 2400, alfa = false) => new Promise((ok, no) => {
    const im = new Image(), u = URL.createObjectURL(file);
    im.onload = () => {
      const w0 = im.naturalWidth || 800, h0 = im.naturalHeight || 800, k = Math.min(1, max / Math.max(w0, alfa ? h0 : 0)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(w0 * k)); c.height = Math.max(1, Math.round(h0 * k));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
      const recortada = !alfa && /png|webp|svg|avif/.test(file.type) && tieneAlfa(c), w = c.width, h1 = c.height;
      if (!alfa && !recortada) return ok({ data: c.toDataURL('image/jpeg', .85), ext: 'jpg', w, h: h1, c });
      let s = c, data = s.toDataURL('image/png');
      while (recortada && data.length > 8e6) { const z = document.createElement('canvas'); z.width = Math.round(s.width * .8); z.height = Math.round(s.height * .8); z.getContext('2d').drawImage(s, 0, 0, z.width, z.height); s = z; data = s.toDataURL('image/png'); }
      ok({ data, ext: 'png', w: s.width, h: s.height, c: s, alfa: recortada });
    };
    im.onerror = () => no(new Error('No se pudo leer esa imagen. Probá con JPG o PNG.')); im.src = u;
  });
  const elegir = (accept) => new Promise((ok) => { const i = h('input', { type: 'file', accept }); i.onchange = () => ok(i.files[0] || null); i.oncancel = () => ok(null); i.click(); });
  const MB = 1048576;
  /* un cuadro del video para usar de portada */
  const cuadro = (file) => new Promise((ok) => {
    const v = document.createElement('video'), u = URL.createObjectURL(file), fin = (x) => { URL.revokeObjectURL(u); ok(x); };
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = u; setTimeout(() => fin(null), 8000); v.onerror = () => fin(null);
    v.onloadeddata = () => (v.currentTime = Math.min(1, (v.duration || 0) / 3)); v.onseeked = () => { const w = v.videoWidth, h = v.videoHeight; fin(w ? { ...miniatura(v, w, h), w, h } : null); };
  });
  const subirVideo = async (f) => { if (f.size > 15 * MB) throw new Error(`Ese video pesa ${(f.size / MB).toFixed(1)} MB y el máximo es 15 MB. Probá con uno más corto o de menos calidad.`); return { data: await leer(f), ext: f.type === 'video/webm' ? 'webm' : 'mp4' }; };
  /* pide un archivo y lo devuelve listo para guardar: { data, ext } */
  const archivo = async (tipo) => {
    const f = await elegir({ foto: 'image/*', logo: 'image/png,image/svg+xml,image/webp,image/jpeg', video: 'video/mp4,video/webm', pdf: 'application/pdf' }[tipo]);
    if (!f) return null;
    if (tipo === 'foto') return achicar(f);
    if (tipo === 'logo') return achicar(f, 1000, true);
    const tope = tipo === 'video' ? 15 : 10;
    if (f.size > tope * MB) throw new Error(`El archivo pesa ${(f.size / MB).toFixed(1)} MB y el máximo es ${tope} MB.`);
    return { data: await leer(f), ext: tipo === 'video' ? (f.type === 'video/webm' ? 'webm' : 'mp4') : 'pdf' };
  };

  /* ---------- Formulario en ventana ----------
     campos: [clave, etiqueta, tipo, opciones, ayuda]. Devuelve el objeto con lo cargado, o null si se cancela.
     guardarArchivo(tipo, archivo) → ruta; ver(ruta) → dirección para mostrarla */
  const pedir = (titulo, campos, valor = {}, { ok = 'Guardar', revisar, guardarArchivo, ver, destinos = [], ayuda } = {}) => {
    const v = structuredClone(valor), err = h('p.dlg__err', { role: 'alert' });
    const filas = campos.map(([k, etiqueta, tipo = 'text', ops, nota], i) => {
      const id = 'c-' + k; let ctl;
      const pon = (e) => (v[k] = e.target.value);
      if (tipo === 'nodo') return ops(v, err);   // una pieza propia dentro de la ventana
      if (tipo === 'select') ctl = h('select', { id, onchange: pon }, ops.map(([x, t]) => h('option', { value: x, selected: (v[k] ?? '') === x }, t)));
      else if (tipo === 'area') ctl = h('textarea', { id, rows: 5, value: v[k] ?? '', oninput: pon });
      else if (tipo === 'foto' || tipo === 'logo') {
        const im = h('div.mini-foto' + (tipo === 'logo' ? '.mini-foto--logo' : '')), pinta = () => im.replaceChildren(v[k]?.src ? h('img', { src: ver(v[k].src), alt: '' }) : icon('foto'));
        const quitar = h('button.btn', { type: 'button', onclick: () => { v[k] = { ...v[k], src: '' }; pinta(); quitar.hidden = true; } }, 'Quitar');
        quitar.hidden = !v[k]?.src;
        ctl = h('div.fila', {}, im, h('button.btn', { type: 'button', id, onclick: async () => { try { const a = await archivo(tipo); if (a) { v[k] = { alt: '', pos: 50, ...v[k], src: guardarArchivo(tipo, a) }; pinta(); quitar.hidden = false; } } catch (e) { err.textContent = e.message; } } }, 'Elegir imagen'), quitar); pinta();
      } else {
        const lista = tipo === 'link' && destinos.length ? h('datalist', { id: id + '-l' }, destinos.map(([x, t]) => h('option', { value: x }, t))) : null;
        ctl = h('input', { id, type: tipo === 'date' ? 'date' : 'text', inputMode: tipo === 'url' ? 'url' : '', value: v[k] ?? '', placeholder: tipo === 'url' ? 'https://…' : '', autocomplete: 'off', autofocus: !i, oninput: pon });
        if (lista) { ctl.setAttribute('list', id + '-l'); ctl = h('div', {}, ctl, lista); }
      }
      return h('div.campo', {}, h('label', { htmlFor: id }, etiqueta), ctl, nota && h('small', {}, nota));
    });
    const d = h('dialog.dlg', {}, h('form', { method: 'dialog', onsubmit: (e) => {
      e.preventDefault();
      for (const [k, , t] of campos) if (typeof v[k] === 'string') v[k] = t === 'url' || t === 'link' ? Bloques.url(v[k]) : v[k].trim();
      const mal = revisar && revisar(v);
      if (mal) { err.textContent = mal; return; }
      d.resultado = v; d.close();
    } }, h('h2', {}, titulo), ayuda && h('p', {}, ayuda), filas, err, h('div.dlg__f', {}, h('button.btn', { type: 'button', onclick: () => d.close() }, 'Cancelar'), h('button.btn.btn--si', { type: 'submit' }, ok))));
    return abrir(d);
  };

  document.addEventListener('DOMContentLoaded', () => document.body.append(box));
  window.UI = { h, icon, aviso, confirmar, pedir, archivo, achicar, miniatura, cuadro, subirVideo, abrir, elegir };
})();
