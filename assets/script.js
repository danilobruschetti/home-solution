(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calmo = matchMedia('(prefers-reduced-motion: reduce)');

  // Tendine: Esc, clic fuori o scelta di una voce
  var tendine = $$('.tendina');
  document.addEventListener('click', function (e) { tendine.forEach(function (d) { if (d.open && (!d.contains(e.target) || e.target.closest('.pannello a'))) d.open = false; }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') tendine.forEach(function (d) { if (d.open) { d.open = false; $('summary', d).focus(); } }); });

  // Cambio lingua: stessa sezione
  $$('[data-lingua]').forEach(function (a) {
    a.addEventListener('click', function () { var qui = $$('main section[id]').filter(function (s) { return s.getBoundingClientRect().top <= innerHeight * .4; }).pop(); a.hash = qui ? qui.id : ''; });
  });

  // Barra del telefono: compare quando i pulsanti veri non si vedono
  var barra = $('.barra'), veri = $$('.azioni, .invito, .piede');
  if (barra && 'IntersectionObserver' in window) {
    var visti = new Set(), oss = new IntersectionObserver(function (v) { v.forEach(function (x) { visti[x.isIntersecting ? 'add' : 'delete'](x.target); }); barra.classList.toggle('via', visti.size > 0); });
    veri.forEach(function (x) { oss.observe(x); });
  }

  // Avviso privacy: appare alla prima visita, poi il browser ricorda che e' stato chiuso
  var avviso = $('.avviso'), letto = false;
  if (avviso) {
    try { letto = localStorage.getItem('avviso-privacy') === '1'; } catch (e) { /* memoria non disponibile */ }
    var chiudi = function () { avviso.hidden = true; document.body.classList.remove('con-avviso'); try { localStorage.setItem('avviso-privacy', '1'); } catch (e) { /* si rivedra' */ } };
    if (!letto) { avviso.hidden = false; document.body.classList.add('con-avviso'); }
    $('[data-chiudi]', avviso).addEventListener('click', function () { chiudi(); $('main').focus({ preventScroll: true }); });
    avviso.addEventListener('keydown', function (e) { if (e.key === 'Escape') { chiudi(); $('main').focus({ preventScroll: true }); } });
  }

  // Email: si copia, non apre programmi
  var copia = $('[data-copia]');
  if (copia) {
    copia.hidden = false; var et = $('span', copia), detto = et.textContent;
    copia.addEventListener('click', function () {
      var ind = $('#indirizzo'), fatto = function () { et.textContent = copia.dataset.fatto; $('[data-esito]').textContent = copia.dataset.fatto; setTimeout(function () { et.textContent = detto; $('[data-esito]').textContent = ''; }, 2200); };
      var aMano = function () { var s = getSelection(), r = document.createRange(); r.selectNodeContents(ind); s.removeAllRanges(); s.addRange(r); try { if (document.execCommand('copy')) fatto(); } catch (e) { /* resta selezionata */ } };
      if (navigator.clipboard && isSecureContext) navigator.clipboard.writeText(ind.textContent).then(fatto, aMano); else aMano();
    });
  }

  // Il fondo prende il colore della sezione che si sta leggendo
  var tinte = $$('[data-tinta]');
  if (tinte.length && 'IntersectionObserver' in window) {
    var occhio = new IntersectionObserver(function (v) { v.forEach(function (x) { if (x.isIntersecting) document.body.dataset.tinta = x.target.dataset.tinta; }); }, { rootMargin: '-45% 0px -50% 0px' });
    tinte.forEach(function (x) { occhio.observe(x); });
  }

  // Rosa dei venti: l'ago segue il puntatore, sul telefono lo scorrimento
  var vento = $('.vento'), ago = vento && $('.ago', vento);
  if (ago && !calmo.matches) {
    var ang = -135, gira = function (g) { var d = ((g - ang) % 360 + 540) % 360 - 180; ang += d; ago.style.setProperty('--gradi', ang.toFixed(1) + 'deg'); };
    if (matchMedia('(hover: hover)').matches) vento.addEventListener('pointermove', function (e) { var b = $('.rosa', vento).getBoundingClientRect(); gira(Math.atan2(e.clientX - b.left - b.width / 2, b.top + b.height / 2 - e.clientY) * 180 / Math.PI); });
    var tic = false; addEventListener('scroll', function () { if (tic) return; tic = true; requestAnimationFrame(function () { tic = false; var b = vento.getBoundingClientRect(); if (b.bottom > 0 && b.top < innerHeight) gira(-135 + 270 * (1 - (b.top + b.height / 2) / innerHeight) - 60); }); }, { passive: true });
  }

  // Galleria: p e' la posizione, anche frazionaria. Le foto seguono il dito e poi si assestano.
  var giro = $('.giro'); if (!giro) return;
  var pila = $('.pila', giro), foto = $$('li', pila), punti = $$('.punti button', giro), voce = $('[data-voce]', giro), n = foto.length;
  var p = 0, meta = 0, vel = 0, anim = 0, largo = 1, davanti = -1, vicina = false;
  $$('[hidden]', giro).forEach(function (x) { x.hidden = false; });
  var mod = function (a) { return ((a % n) + n) % n; };
  var disegna = function () {
    foto.forEach(function (li, i) {
      var d = mod(i - p + n / 2) - n / 2, a = Math.abs(d), s = d < 0 ? -1 : 1, v = Math.min(a, 1);
      var x = s * (v * .6 + Math.max(0, a - 1) * .36) * largo, k = 1 - v * .16 - Math.max(0, Math.min(a, 3) - 1) * .12;
      li.style.transform = 'translate3d(' + x.toFixed(2) + 'px,0,0) scale(' + k.toFixed(4) + ')';
      if (vicina && a < 1.7) $('img', li).loading = 'eager';
      li.style.zIndex = String(40 - Math.round(a * 10)); li.style.visibility = a > 2.6 ? 'hidden' : 'visible';
      li.style.opacity = a > 2 ? Math.max(0, 1 - (a - 2) / .6).toFixed(3) : '1';
      li.style.setProperty('--ombra', Math.min(.55, a * .3).toFixed(3));
    });
    var q = mod(Math.round(p));
    if (q !== davanti) { davanti = q; foto.forEach(function (li, i) { li.classList.toggle('davanti', i === q); }); punti.forEach(function (b, i) { b.setAttribute('aria-current', String(i === q)); }); }
  };
  var passo = function () {
    var f = meta - p; vel = vel * .74 + f * .062; p += vel;
    if (Math.abs(f) < .0008 && Math.abs(vel) < .0008) { p = meta = mod(Math.round(meta)); vel = 0; anim = 0; disegna(); return; }
    disegna(); anim = requestAnimationFrame(passo);
  };
  var vai = function (m, dillo) {
    meta = m; if (dillo) voce.textContent = $('img', foto[mod(Math.round(m))]).alt;
    if (calmo.matches) { p = meta = mod(m); vel = 0; disegna(); return; }
    if (!anim) anim = requestAnimationFrame(passo);
  };
  var verso = function (i) { var d = mod(i - meta + n / 2) - n / 2; vai(meta + Math.round(d), true); };
  var misura = function () { largo = foto[0].offsetWidth; disegna(); };
  // Trascinamento: in verticale la pagina scorre, in orizzontale si sfoglia
  var id = null, x0 = 0, p0 = 0, storia = [], mosso = false;
  pila.addEventListener('pointerdown', function (e) { if (e.button) return; id = e.pointerId; x0 = e.clientX; mosso = false; storia = [[e.timeStamp, e.clientX]]; cancelAnimationFrame(anim); anim = 0; vel = 0; p0 = p; });
  addEventListener('pointermove', function (e) {
    if (e.pointerId !== id) return; var dx = e.clientX - x0;
    if (!mosso && Math.abs(dx) > 5) { mosso = true; x0 = e.clientX; dx = 0; }
    if (!mosso) return; p = p0 - dx / (largo * .62); storia.push([e.timeStamp, e.clientX]); if (storia.length > 6) storia.shift(); disegna();
  });
  var lascia = function (e) {
    if (e.pointerId !== id) return; id = null;
    var a = storia[0], b = storia[storia.length - 1], v = mosso && b[0] > a[0] && e.timeStamp - b[0] < 90 ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
    var m = Math.round(p - v * 230 / (largo * .62)); m = Math.max(Math.round(p0) - 2, Math.min(Math.round(p0) + 2, m));
    if (mosso) vai(m, true); else vai(Math.round(p0));
  };
  addEventListener('pointerup', lascia); addEventListener('pointercancel', lascia);
  pila.addEventListener('dragstart', function (e) { e.preventDefault(); });
  pila.addEventListener('click', function (e) { var li = e.target.closest('li'); if (li && !mosso) verso(foto.indexOf(li)); });
  pila.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key === 'ArrowRight') vai(Math.round(meta) + 1, true); else if (e.key === 'ArrowLeft') vai(Math.round(meta) - 1, true); else if (e.key === 'Home') verso(0); else if (e.key === 'End') verso(n - 1); else return;
    e.preventDefault();
  });
  giro.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.passo) vai(Math.round(meta) + Number(b.dataset.passo), true); else verso(Number(b.dataset.foto)); });
  // Trackpad: scorrimento orizzontale
  var ruota = 0; pila.addEventListener('wheel', function (e) { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); ruota += e.deltaX; if (Math.abs(ruota) > 60) { vai(Math.round(meta) + (ruota > 0 ? 1 : -1), true); ruota = 0; } }, { passive: false });
  if ('ResizeObserver' in window) new ResizeObserver(misura).observe(giro); misura();
  // Si caricano solo la foto davanti e le due accanto, quando la galleria si avvicina
  if ('IntersectionObserver' in window) { var pre = new IntersectionObserver(function (v) { if (v[0].isIntersecting) { vicina = true; disegna(); pre.disconnect(); } }, { rootMargin: '300px' }); pre.observe(giro); }
})();
