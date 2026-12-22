// Movimiento de las páginas interiores (rubros, /demo, términos, 404). El de la portada
// está en viva.js. Sin JavaScript o con "reducir movimiento", el <html> queda en "quieto"
// y todo se ve completo desde el principio.
(() => {
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const raiz = document.documentElement, quieto = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* Índice de las páginas de texto: marca la sección que se está leyendo */
  const indice = $$('.indice a');
  if (indice.length) {
    const partes = $$('.clause');
    const marca = () => {
      const fin = innerHeight + scrollY >= raiz.scrollHeight - 4;
      const k = fin ? partes.length - 1 : Math.max(0, partes.findLastIndex((p) => p.getBoundingClientRect().top < 180));
      indice.forEach((a, n) => (n === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
    };
    addEventListener('scroll', marca, { passive: true });
    marca();
  }

  if (quieto) { raiz.classList.replace('js', 'quieto'); return; }
  raiz.classList.replace('quieto', 'js');

  const alEntrar = (els, f, margen = '0px 0px -12% 0px') => {
    const o = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { o.unobserve(e.target); f(e.target); } }), { rootMargin: margen, threshold: 0.05 });
    els.forEach((e) => o.observe(e));
  };

  /* Títulos palabra por palabra y bloques que suben */
  $$('.sec h2').forEach((h) => {
    if (h.closest('.texto')) return;
    const palabras = h.textContent.trim().split(/\s+/);
    h.replaceChildren(...palabras.flatMap((p, k) => {
      const o = document.createElement('span'), i = document.createElement('span');
      o.className = 'pl'; o.style.setProperty('--p', k); i.textContent = p; o.append(i);
      return k ? [' ', o] : [o];
    }));
  });
  $$('.caja,.plan,.faq details,.renglones li,.otros a,.lead,.prueba,.fin .acc,.fin3 img,.duda .btn').forEach((e) => {
    e.classList.add('ap');
    if (e.matches('details,li,.otros a,.plan')) e.style.setProperty('--d', Math.min(0.4, [...e.parentNode.children].indexOf(e) * 0.06) + 's');
  });
  alEntrar($$('.ap,.sec h2'), (e) => e.classList.add('si'));

  /* El teléfono de la apertura sigue al puntero y se queda atrás al bajar */
  const fono = $('.fono>span');
  if (fono) {
    if (matchMedia('(hover:hover)').matches) addEventListener('pointermove', (e) => {
      fono.style.setProperty('--gy', ((e.clientX / innerWidth - 0.5) * 11).toFixed(2) + 'deg');
      fono.style.setProperty('--gx', ((0.5 - e.clientY / innerHeight) * 7).toFixed(2) + 'deg');
    }, { passive: true });
  }

  /* El problema se enciende palabra por palabra; la línea de los pasos avanza con el scroll */
  const dicho = $('.dicho p'), linea = $('.linea'), pasos = $$('.tres>div');
  let palabras = [];
  if (dicho) {
    palabras = dicho.textContent.trim().split(/\s+/).map((p) => { const i = document.createElement('i'); i.textContent = p; return i; });
    dicho.replaceChildren(...palabras.flatMap((i) => [i, ' ']));
  }
  const avance = (e, desde, hasta) => { const r = e.getBoundingClientRect(), a = innerHeight * desde, b = innerHeight * hasta; return Math.max(0, Math.min(1, (a - r.top) / (a - b + r.height))); };
  const dibuja = () => {
    pendiente = false;
    if (fono && scrollY < innerHeight * 1.2) fono.style.setProperty('--y', (scrollY * -0.09).toFixed(1) + 'px');
    if (dicho) { const n = avance(dicho, 0.86, 0.5) * palabras.length; palabras.forEach((i, k) => i.classList.toggle('v', k < n)); }
    if (linea) {
      const l = avance(linea.parentNode, 0.85, 0.5); linea.style.setProperty('--l', l.toFixed(3));
      pasos.forEach((p, k) => p.classList.toggle('on', l > k * 0.33 + 0.02));
    }
  };
  let pendiente = false;
  const pide = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(dibuja); } };
  addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide); dibuja();

  /* La conversación se escribe sola una vez, al llegar a ella */
  const conv = $('.cnv');
  if (conv) alEntrar([conv], async () => {
    const espera = (ms) => new Promise((r) => setTimeout(r, ms));
    for (const p of [...conv.children]) {
      if (p.matches('.b')) {
        const t = document.createElement('p'); t.className = 'b t'; t.setAttribute('aria-hidden', 'true'); t.append(...[1, 2, 3].map(() => document.createElement('i')));
        t.style.top = p.offsetTop + 'px'; conv.append(t); await espera(30); t.classList.add('v'); await espera(1150); t.remove();
      }
      p.classList.add('v'); await espera(p.matches('.a') ? 650 : 1500);
    }
  }, '0px 0px -30% 0px');

  /* Escenas cortas de las tarjetas: se repiten mientras están a la vista */
  let pausa = false;
  const boton = $('.pausa');
  if (boton) boton.addEventListener('click', () => {
    pausa = !pausa; raiz.classList.toggle('detenido', pausa);
    boton.setAttribute('aria-pressed', pausa); boton.setAttribute('aria-label', pausa ? 'Reanudar animaciones' : 'Pausar animaciones');
  });
  const ojo = new IntersectionObserver((es) => es.forEach((e) => e.target.alVer(e.isIntersecting)), { threshold: 0.25 });
  $$('[data-loop]').forEach((c) => {
    const piezas = [...c.querySelectorAll('[data-t]')]; let ts = [];
    const corre = () => {
      ts.forEach(clearTimeout); ts = [];
      piezas.forEach((p) => {
        p.classList.remove('v'); ts.push(setTimeout(() => p.classList.add('v'), +p.dataset.t));
        if (p.dataset.h) ts.push(setTimeout(() => p.classList.remove('v'), +p.dataset.h));
      });
      ts.push(setTimeout(function sigue() { if (pausa) ts.push(setTimeout(sigue, 500)); else corre(); }, +c.dataset.loop));
    };
    c.alVer = (v) => { if (v) corre(); else ts.forEach(clearTimeout); };
    ojo.observe(c);
  });
})();
