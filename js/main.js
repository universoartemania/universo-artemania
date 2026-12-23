// Universo Artemania · lógica de la web (tienda, favoritos, visor de fotos y WhatsApp).
// Cada sección es ahora una página independiente (index.html, categorias.html, tienda.html,
// sobre-nosotros.html y contacto.html). Este archivo se carga en todas.
(function () {
  // Textos SEO: si un producto no trae "alt" o "desc" en data.js, se toman de las tarjetas escritas en la página.
  (function () {
    var seo = {};
    document.querySelectorAll('[data-open]').forEach(function (b) {
      var c = b.closest('.card'), i = b.querySelector('img'), d = c && c.querySelector('.desc');
      seo[b.getAttribute('data-open')] = { alt: i ? i.getAttribute('alt') : '', desc: d ? d.textContent : '' };
    });
    (window.UA_PRODUCTS || []).forEach(function (p) {
      var x = seo[p.id]; if (!x) return;
      if (!p.alt && x.alt) p.alt = x.alt;
      if (!p.desc && x.desc) p.desc = x.desc;
    });
  })();
  // Tu número de WhatsApp con prefijo de país, sin + ni espacios (ejemplo: 34600123456).
  // Si se deja vacío, los botones de consulta llevan al formulario de contacto.
  var WHATSAPP = '34661926299';
  // Lo más vendido (lista «masVendido» de data.js) sale primero en la tienda
  var TOP = (window.UA_HOME && window.UA_HOME.masVendido) || [];
  var PRODUCTS = (window.UA_PRODUCTS || []).map(function (p, i) { var k = TOP.indexOf(p.id); return { p: p, o: k > -1 ? k : TOP.length + i }; })
    .sort(function (a, b) { return a.o - b.o; }).map(function (x) { return x.p; });

  function $(id) { return document.getElementById(id); }
  function q(name) {
    try { return new URLSearchParams(location.search).get(name) || ''; } catch (e) { return ''; }
  }

  // Animación de entrada de la página
  var page = document.querySelector('.page');
  if (page) page.classList.add('in');

  // Favoritos (se guardan en el navegador y se comparten entre páginas)
  function loadFavs() {
    try { var a = JSON.parse(localStorage.getItem('ua-favs') || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  var favs = loadFavs();
  function saveFavs() { try { localStorage.setItem('ua-favs', JSON.stringify(favs)); } catch (e) {} }
  function isFav(p) { return favs.indexOf(p.id) > -1; }
  function favLabel() { $('favbtn').textContent = (favs.length ? '♥' : '♡') + ' Favoritos · ' + favs.length; }
  favLabel();

  // Textos de WhatsApp
  function waLink(text) { return 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text); }
  function full(p) { return p.name + (p.sub ? ' – ' + p.sub : ''); }
  function priceTxt(p) { return p.price ? ' (' + p.price + ')' : ''; }
  function askText(p) { return 'Hola, me interesa «' + full(p) + '»' + priceTxt(p) + '. ¿Está disponible?'; }
  function favText() {
    return 'Hola, me interesan estos productos:\n' + PRODUCTS.filter(isFav).map(function (p) { return '• ' + full(p) + priceTxt(p); }).join('\n') + '\n¿Me contáis disponibilidad y cómo pedirlos?';
  }
  // Sin WhatsApp, los botones de consulta llevan al formulario de contacto con el texto ya escrito.
  function prefill(tipo, texto) {
    try { sessionStorage.setItem('ua-prefill', JSON.stringify({ tipo: tipo, texto: texto })); } catch (e) {}
    location.href = 'contacto.html';
  }

  // Al marcar un favorito: en la tienda se vuelve a pintar la lista; en otras páginas, solo los corazones.
  var refresh = function () {
    document.querySelectorAll('[data-fav]').forEach(function (b) {
      var p = PRODUCTS.filter(function (x) { return x.id === b.getAttribute('data-fav'); })[0];
      var f = favs.indexOf(b.getAttribute('data-fav')) > -1;
      b.setAttribute('aria-pressed', String(f));
      b.textContent = f ? '♥' : '♡';
      if (p) b.setAttribute('aria-label', (f ? 'Quitar de favoritos' : 'Marcar como favorito') + ': ' + full(p));
    });
    favLabel();
  };

  // ---------- Tienda ----------
  if ($('products')) {
    var showFav = q('fav') === '1', mat = q('material'), tipo = q('tipo');
    var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); };
    var uniq = function (a) { return a.filter(function (v, k) { return a.indexOf(v) === k; }); };
    // De los miniparamotores y parapentes, en la tienda salen solo estos; todos están en miniparamotores.html
    var MINI = { page: 'miniparamotores.html', tipos: ['Miniparamotores', 'Parapentes'], shop: ['mini-warp', 'mini-skyzorro', 'mini-qatar'] };
    if (MINI.tipos.indexOf(tipo) > -1 && !showFav) { location.replace(MINI.page); return; }
    var inShop = function (p) { return MINI.tipos.indexOf(p.tipo) < 0 || MINI.shop.indexOf(p.id) > -1; };
    var favOk = function (p) { return showFav ? isFav(p) : inShop(p); };
    var askBtn = function (p) {
      if (WHATSAPP) return '<a class="btn btn-p" href="' + waLink(askText(p)) + '" target="_blank" rel="noopener">Pedir por WhatsApp</a>';
      return '<button class="btn btn-p" type="button" data-ask="' + p.id + '">Consultar</button>';
    };
    var card = function (p) {
      var f = isFav(p), n = p.photos.length;
      return '<article class="card"><div class="pic">' +
        '<button class="pic-btn" type="button" data-open="' + p.id + '" aria-label="Ver fotos de ' + esc(full(p)) + '"><img src="' + p.cover + '" alt="' + esc(p.alt || full(p)) + '" width="480" height="480" loading="lazy" decoding="async"></button>' +
        '<span class="tag">' + p.tag + '</span>' +
        (n > 1 ? '<span class="count-badge">' + n + ' fotos</span>' : '') +
        '<button class="heart" type="button" data-fav="' + p.id + '" aria-pressed="' + f + '" aria-label="' + (f ? 'Quitar de favoritos' : 'Marcar como favorito') + ': ' + esc(full(p)) + '">' + (f ? '♥' : '♡') + '</button></div>' +
        '<div class="body"><h3>' + p.name + '</h3>' + (p.sub ? '<p class="sub">' + p.sub + '</p>' : '') + (p.desc ? '<p class="desc">' + esc(p.desc) + '</p>' : '') + '<div class="row">' +
        (p.price ? '<span class="price">' + p.price + '</span>' : '<span class="price none">Consultar precio</span>') + askBtn(p) + '</div></div></article>';
    };
    var chipRow = function (attr, label, values, current, count) {
      var out = '<div class="frow"><span class="flabel">' + label + '</span><div class="chips">' +
        '<button class="chip" type="button" data-' + attr + '="" aria-pressed="' + (current === '') + '">Todos</button>';
      values.forEach(function (v) {
        var n = count(v);
        out += '<button class="chip" type="button" data-' + attr + '="' + esc(v) + '" aria-pressed="' + (current === v) + '"' + (n === 0 && current !== v ? ' disabled' : '') + '>' + v + ' <span>' + n + '</span></button>';
      });
      return out + '</div></div>';
    };
    // Desplegable de tipo: ocupa menos que una fila de botones
    var tipoSelect = function (values, current, count) {
      var out = '<div class="frow"><label class="flabel" for="f-tipo">Tipo</label><div class="fselect"><select id="f-tipo" data-tipo-select>' +
        '<option value="">Todos los tipos</option>';
      values.forEach(function (v) {
        var n = count(v);
        if (n || current === v) out += '<option value="' + esc(v) + '"' + (current === v ? ' selected' : '') + '>' + v + ' (' + n + ')</option>';
      });
      return out + '</select></div></div>';
    };
    // Acceso rápido a la página de miniparamotores
    var miniChip = function () {
      return MINI.tipos.map(function (q) {
        var n = PRODUCTS.filter(function (p) { return p.tipo === q; }).length;
        return n ? '<a class="chip chip-sub" href="' + MINI.page + '"><span class="sub-arrow" aria-hidden="true">↳</span>' + q + ' <span>' + n + '</span></a>' : '';
      }).join('');
    };
    var customBtn = function () {
      return WHATSAPP
        ? '<a class="btn btn-p btn-sm" href="' + waLink('Hola, me gustaría encargar una pieza de ' + mat + '.') + '" target="_blank" rel="noopener">Pedir algo a medida</a>'
        : '<button class="btn btn-p btn-sm" type="button" data-ask-custom>Pedir algo a medida</button>';
    };
    // Mantiene el filtro en la dirección (se puede compartir el enlace) sin recargar la página.
    var syncUrl = function () {
      try {
        var s = [];
        if (mat) s.push('material=' + encodeURIComponent(mat));
        if (tipo) s.push('tipo=' + encodeURIComponent(tipo));
        if (showFav) s.push('fav=1');
        history.replaceState(null, '', location.pathname + (s.length ? '?' + s.join('&') : ''));
      } catch (e) {}
    };
    // Se enseñan los productos de 12 en 12
    var STEP = 12, shown = STEP, lastKey = '', more = $('more') || document.createElement('button');
    var cut = function () {
      var cards = $('products').querySelectorAll('.card'), rest = Math.max(0, cards.length - shown);
      cards.forEach(function (c, i) { c.classList.toggle('later', i >= shown); });
      more.hidden = !rest;
      more.textContent = 'Ver más productos (' + rest + ')';
    };
    more.addEventListener('click', function () { shown += STEP; cut(); });
    var renderShop = function () {
      var mats = uniq(PRODUCTS.map(function (p) { return p.tag; }));
      // Impresión 3D va la primera para que los miniparamotores se vean enseguida
      if (mats.indexOf('Impresión 3D') > 0) { mats.splice(mats.indexOf('Impresión 3D'), 1); mats.unshift('Impresión 3D'); }
      if (mat && mats.indexOf(mat) < 0) mats.push(mat);
      var inMat = PRODUCTS.filter(function (p) { return favOk(p) && (!mat || p.tag === mat); });
      var tipos = uniq(PRODUCTS.filter(function (p) { return !mat || p.tag === mat; }).map(function (p) { return p.tipo; }));
      if (tipo && tipos.indexOf(tipo) < 0) tipo = '';
      var list = inMat.filter(function (p) { return !tipo || p.tipo === tipo; });
      $('mat-filters').innerHTML =
        chipRow('mat', 'Material', mats, mat, function (v) { return PRODUCTS.filter(function (p) { return favOk(p) && p.tag === v; }).length; }).replace(/(data-mat="Impresión 3D"[^>]*>.*?<\/button>)/, '$1' + miniChip()) +
        (tipos.length > 1 ? tipoSelect(tipos, tipo, function (v) { return inMat.filter(function (p) { return p.tipo === v; }).length; }) : '');
      var empty = '';
      if (!list.length) {
        if (showFav && !favs.length) empty = '<p class="empty">Aún no has marcado favoritos. Toca el corazón de cualquier producto para guardarlo aquí.</p>';
        else if (mat && !PRODUCTS.some(function (p) { return p.tag === mat; })) empty = '<div class="empty"><p>Todavía no hay productos de «' + esc(mat) + '» en la tienda. Si quieres algo a medida, escríbenos.</p>' + customBtn() + '</div>';
        else empty = '<div class="empty"><p>No hay productos con estos filtros.</p><button class="btn btn-o btn-sm" type="button" data-reset>Quitar filtros</button></div>';
      }
      $('products').innerHTML = list.length ? list.map(card).join('') : empty;
      var key = mat + '|' + tipo + '|' + showFav;
      if (key !== lastKey) { shown = STEP; lastKey = key; }
      cut();
      $('shop-count').textContent = list.length ? list.length + (list.length === 1 ? ' producto' : ' productos') : '';
      favLabel();
      $('f-fav').textContent = 'Favoritos (' + favs.length + ')';
      $('f-all').setAttribute('aria-pressed', String(!showFav));
      $('f-fav').setAttribute('aria-pressed', String(showFav));
      $('fav-ask').innerHTML = !favs.length ? '' : WHATSAPP
        ? '<a class="btn btn-p btn-sm" href="' + waLink(favText()) + '" target="_blank" rel="noopener">Consultar mis favoritos por WhatsApp</a>'
        : '<button class="btn btn-p btn-sm" type="button" data-ask-favs>Consultar mis favoritos</button>';
      syncUrl();
    };
    renderShop();
    refresh = renderShop;

    // En la tienda, el botón de favoritos filtra sin cambiar de página
    $('favbtn').addEventListener('click', function (e) { e.preventDefault(); showFav = true; mat = ''; tipo = ''; renderShop(); });

    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-ask],[data-ask-favs],[data-ask-custom],[data-filter],[data-mat],[data-tipo],[data-reset]');
      if (!t) return;
      if (t.hasAttribute('data-mat')) { mat = t.getAttribute('data-mat'); renderShop(); }
      else if (t.hasAttribute('data-tipo')) { tipo = t.getAttribute('data-tipo'); renderShop(); }
      else if (t.hasAttribute('data-reset')) { mat = ''; tipo = ''; showFav = false; renderShop(); }
      else if (t.hasAttribute('data-filter')) { showFav = t.getAttribute('data-filter') === 'fav'; renderShop(); }
      else if (t.hasAttribute('data-ask-custom')) prefill(mat, 'Hola, me gustaría encargar una pieza de ' + mat + '.');
      else if (t.hasAttribute('data-ask')) {
        var p = PRODUCTS.filter(function (x) { return x.id === t.getAttribute('data-ask'); })[0];
        if (p) prefill(p.name, askText(p));
      }
      else if (t.hasAttribute('data-ask-favs')) prefill('Varios productos', favText());
    });
    document.addEventListener('change', function (e) {
      if (e.target.hasAttribute && e.target.hasAttribute('data-tipo-select')) { tipo = e.target.value; if (tipo && MINI.tipos.indexOf(tipo) > -1 && !showFav) { location.href = MINI.page; return; } renderShop(); }
    });
  }

  // ---------- Visor de fotos, favoritos y carruseles (todas las páginas) ----------
  if ($('viewer')) {
    // Visor de fotos
    var vProd = null, vI = 0;
    var vShow = function () {
    var n = vProd.photos.length;
      $('vimg').src = vProd.photos[vI];
      $('vimg').alt = (vProd.alt || full(vProd)) + ' (foto ' + (vI + 1) + ' de ' + n + ')';
      $('vcap').textContent = full(vProd) + (n > 1 ? ' · ' + (vI + 1) + ' / ' + n : '');
      $('vprev').hidden = n < 2; $('vnext').hidden = n < 2;
    };
    var vOpen = function (id) {
      vProd = PRODUCTS.filter(function (x) { return x.id === id; })[0];
      if (!vProd) return;
      vI = 0; vShow(); $('viewer').hidden = false; $('vclose').focus();
    };
    window.uaOpen = vOpen;
    var vClose = function () { $('viewer').hidden = true; vProd = null; };
    var vStep = function (dl) { if (!vProd) return; var n = vProd.photos.length; vI = (vI + dl + n) % n; vShow(); };
    $('vclose').addEventListener('click', vClose);
    $('vprev').addEventListener('click', function () { vStep(-1); });
    $('vnext').addEventListener('click', function () { vStep(1); });
    $('viewer').addEventListener('click', function (e) { if (e.target === this) vClose(); });
    window.addEventListener('keydown', function (e) {
      if (!vProd) return;
      if (e.key === 'Escape') vClose();
      if (e.key === 'ArrowRight') vStep(1);
      if (e.key === 'ArrowLeft') vStep(-1);
      e.stopImmediatePropagation();
    }, true);
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-fav],[data-open],[data-rail]');
    if (!t) return;
    if (t.hasAttribute('data-fav')) {
      var id = t.getAttribute('data-fav'), k = favs.indexOf(id);
      if (k > -1) favs.splice(k, 1); else favs.push(id);
      saveFavs(); refresh();
    }
    else if (t.hasAttribute('data-open') && window.uaOpen) window.uaOpen(t.getAttribute('data-open'));
    else if (t.hasAttribute('data-rail')) {
      var r = $(t.getAttribute('data-rail'));
      if (r) r.scrollBy({ left: (+t.getAttribute('data-dir')) * r.clientWidth * 0.9, behavior: 'smooth' });
    }
  });
  refresh();

  // ---------- Contacto ----------
  if ($('form')) {
    if (WHATSAPP) $('wa-box').innerHTML = '<a class="btn btn-p" href="https://wa.me/' + WHATSAPP + '" target="_blank" rel="noopener">Escribir por WhatsApp</a>';
    try {
      var pf = JSON.parse(sessionStorage.getItem('ua-prefill') || 'null');
      if (pf) { $('c-tipo').value = pf.tipo || ''; $('c-idea').value = pf.texto || ''; sessionStorage.removeItem('ua-prefill'); }
    } catch (e) {}
    $('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var nombre = $('c-nombre').value.trim(), email = $('c-email').value.trim(),
          tipoTxt = $('c-tipo').value.trim(), idea = $('c-idea').value.trim();
      if (!tipoTxt && !idea) {
        $('form-msg').textContent = 'Cuéntanos qué te interesa o tu idea para poder enviar el mensaje.';
        $('c-idea').focus();
        return;
      }
      var t = 'Hola' + (nombre ? ', soy ' + nombre : '') + '.';
      if (tipoTxt) t += ' Me interesa: ' + tipoTxt + '.';
      if (idea) t += ' ' + idea;
      if (email) t += ' Mi email: ' + email + '.';
      $('send-wa').href = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(t);
      $('form').hidden = true;
      $('sent').hidden = false;
    });
    $('again').addEventListener('click', function () {
      $('sent').hidden = true;
      $('form').hidden = false;
      $('form-msg').textContent = 'Al enviar, se abre WhatsApp con tu mensaje ya escrito.';
    });
  }

  // ---------- Estadísticas (GoatCounter, sin cookies) ----------
  // Se activan al escribir el código de la cuenta en UA_STATS, dentro de data.js. Vacío = no se mide nada.
  if (window.UA_STATS && location.hostname === 'universoartemania.com') {
    var gc = document.createElement('script');
    gc.async = true; gc.src = 'https://gc.zgo.at/count.js';
    gc.setAttribute('data-goatcounter', 'https://' + window.UA_STATS + '.goatcounter.com/count');
    document.body.appendChild(gc);
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href*="wa.me/"]');
      if (!a || !window.goatcounter || !window.goatcounter.count) return;
      var c = a.closest('.card'), o = c && c.querySelector('[data-open]');
      var what = o ? o.getAttribute('data-open') : 'general';
      window.goatcounter.count({ path: 'whatsapp-' + what, title: 'WhatsApp: ' + what + ' (' + (document.body.getAttribute('data-page') || 'web') + ')', event: true });
    });
  }

  // ---------- Paso de página con teclado y gesto lateral ----------
  function goRel(rel) {
    var a = document.querySelector('a[rel="' + rel + '"]');
    if (a && a.getAttribute('aria-disabled') !== 'true') location.href = a.href;
  }
  window.addEventListener('keydown', function (e) {
    var tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'ArrowRight') goRel('next');
    if (e.key === 'ArrowLeft') goRel('prev');
  });
  var sx = 0, sy = 0, stage = $('stage');
  if (stage) {
    stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      if (e.target.closest && e.target.closest('.chips,.filters,.viewer,.rail')) return;
      var dx = sx - e.changedTouches[0].clientX, dy = sy - e.changedTouches[0].clientY;
      if (Math.abs(dx) > 80 && Math.abs(dx) > Math.abs(dy) * 1.8) goRel(dx > 0 ? 'next' : 'prev');
    }, { passive: true });
  }
})();
