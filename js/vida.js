/* Movimiento de la portada (panel → Estilo → Movimiento). Lo usan el sitio y el panel.
   - html.entra: está puesta mientras la portada entra por primera vez, o al cambiar de plantilla. No se repite al editar.
   - --mx / --my en .hero: dónde está el mouse, de -1 a 1 y suavizado. Cada plantilla decide qué mueve con eso.
   Las animaciones están en css/variantes.css ("Movimiento de la portada") y en css/plantillas/<id>.css. */
(() => {
  const S = window.Site, R = document.documentElement;
  if (!S) return;
  const quieto = matchMedia('(prefers-reduced-motion:reduce)'), fino = matchMedia('(hover:hover) and (pointer:fine)');
  const apagada = () => quieto.matches || R.dataset.vida === 'ninguno';

  let vista = null, fin;
  const mount = S.mount;
  S.mount = function () {
    mount.call(this);
    const p = R.dataset.preset + '|' + R.dataset.hero + '|' + R.dataset.vida;
    if (p === vista) return;
    vista = p; clearTimeout(fin); R.classList.remove('entra');
    if (apagada()) return;
    R.classList.add('entra'); fin = setTimeout(() => R.classList.remove('entra'), 2600);
  };

  let x = 0, y = 0, ax = 0, ay = 0, vivo = 0;
  const paso = () => {
    ax += (x - ax) * .07; ay += (y - ay) * .07;
    const h = document.querySelector('.hero');
    if (h) { h.style.setProperty('--mx', ax.toFixed(3)); h.style.setProperty('--my', ay.toFixed(3)); }
    vivo = Math.abs(x - ax) + Math.abs(y - ay) > .003 ? requestAnimationFrame(paso) : 0;
  };
  const ir = (a, b) => { x = a; y = b; if (!vivo) vivo = requestAnimationFrame(paso); };
  addEventListener('pointermove', (e) => { if (fino.matches && e.pointerType !== 'touch' && !apagada() && scrollY < innerHeight) ir((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); }, { passive: true });
  document.addEventListener('pointerleave', () => ir(0, 0));
})();
