/* Kate Ink Tattoo — comportamento do site
   Abertura em vídeo + pixels se abrindo, revelação no scroll, parallax de sprites,
   galeria masonry com filtros, lightbox. Sem bibliotecas externas. */
(function () {
  'use strict';

  var doc = document, root = doc.documentElement, body = doc.body;
  var reduced = root.classList.contains('reduced');
  var noIO = root.classList.contains('no-io');
  window.__kateReady = true; // o script carregou: a trava de segurança do <head> não é mais necessária

  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  var WA_BASE = 'https://wa.me/5592992098551?text=';

  /* ------------------------------------------------------------------ sprites */
  function initSprites() {
    if (!window.KateSprites) return;
    $$('[data-s]').forEach(function (el) {
      var svg = window.KateSprites.build(el.getAttribute('data-s'), parseInt(el.getAttribute('data-px'), 10) || 4, el.getAttribute('data-tint'));
      if (svg) el.innerHTML = svg;
      if (el.classList.contains('spr')) el.style.setProperty('--fd', (-rand(0, 4)).toFixed(2) + 's');
    });
  }

  function initPixelField(id, n) {
    var box = $(id); if (!box || reduced) return;
    var colors = ['#36e8ff', '#9b5cff', '#ff3da6', '#f2f0ee', '#7dffb2'], frag = doc.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var p = doc.createElement('i');
      p.style.left = rand(0, 100).toFixed(1) + '%';
      p.style.setProperty('--s', Math.round(rand(4, 9)) + 'px');
      p.style.setProperty('--t', rand(8, 15).toFixed(1) + 's');
      p.style.setProperty('--dl', (-rand(0, 14)).toFixed(1) + 's');
      p.style.setProperty('--dx', Math.round(rand(-40, 40)) + 'px');
      if (id === '#pxField') p.style.setProperty('--c', colors[i % colors.length]);
      frag.appendChild(p);
    }
    box.appendChild(frag);
  }

  /* ------------------------------------------------------------------ divisores (gota de tinta / degraus de pixel) */
  function initDividers() {
    var seed = 7;
    function r() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    $$('.divider').forEach(function (d) {
      var kind = d.getAttribute('data-div'), prev = d.getAttribute('data-prev') || '#0a0a0c', path = '', vb;
      d.style.setProperty('--prev', prev);
      if (kind === 'drip') {
        var drips = [], x = 20;
        while (x < 1420) { var w = 16 + r() * 18; drips.push({ x: x + w / 2, w: w, l: 24 + r() * 74 }); x += w + 26 + r() * 90; }
        path = 'M0 0H1440V14';
        for (var i = drips.length - 1; i >= 0; i--) {
          var k = drips[i];
          path += 'H' + (k.x + k.w / 2).toFixed(1) + 'V' + (k.l - k.w / 2).toFixed(1) + 'a' + (k.w / 2).toFixed(1) + ' ' + (k.w / 2).toFixed(1) + ' 0 0 1 -' + k.w.toFixed(1) + ' 0V14';
        }
        path += 'H0Z'; vb = '0 0 1440 100';
      } else {
        var cols = 30, cw = 48, h = 3, hs = [];
        for (var c = 0; c < cols; c++) { h = clamp(h + Math.round((r() - 0.45) * 3), 0, 5); hs.push(h); }
        path = 'M0 0H1440V' + (hs[cols - 1] * 16);
        for (var j = cols - 1; j >= 0; j--) path += 'H' + (j * cw) + 'V' + ((j > 0 ? hs[j - 1] : hs[0]) * 16);
        path += 'Z'; vb = '0 0 1440 96';
      }
      d.innerHTML = '<svg viewBox="' + vb + '" preserveAspectRatio="none" aria-hidden="true" focusable="false"' + (kind === 'stairs' ? ' shape-rendering="crispEdges"' : '') + '><path fill="currentColor" d="' + path + '"/></svg>';
    });
  }

  /* ------------------------------------------------------------------ títulos palavra por palavra */
  function initSplit() {
    $$('[data-split]').forEach(function (el) {
      var words = el.textContent.trim().split(/\s+/), out = '';
      words.forEach(function (w, i) { out += '<span class="w"><span style="--wi:' + i + '">' + w + '</span></span> '; });
      el.innerHTML = out;
    });
  }

  /* ------------------------------------------------------------------ revelação no scroll */
  function initReveal() {
    $$('[data-stagger]').forEach(function (g) {
      $$('[data-reveal]', g).forEach(function (c, i) { if (c.parentNode === g) c.style.setProperty('--d', (i * 110) + 'ms'); });
    });
    $$('.work-btn').forEach(function (b, i) { b.style.setProperty('--d', ((i % 6) * 70) + 'ms'); });
    if (noIO || reduced) { $$('[data-reveal], [data-split], .divider').forEach(function (e) { e.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('[data-reveal], [data-split], .divider').forEach(function (e) { io.observe(e); });
  }

  /* ------------------------------------------------------------------ scroll: progresso, header, parallax, faixas, passos */
  var scroll = { items: [], bands: [], rots: [], steps: null, ticking: false, lastY: 0, vh: innerHeight, docH: 1, menuOpen: false, active: new Set(), bandsOn: false, stepsOn: false };

  function measure() {
    scroll.vh = innerHeight; scroll.docH = Math.max(1, root.scrollHeight - innerHeight);
    var y = window.pageYOffset;
    scroll.items.forEach(function (it) {
      var host = it.el.closest('section') || it.el.parentNode, r = host.getBoundingClientRect();
      it.mid = r.top + y + r.height / 2;
    });
    scroll.bands.forEach(function (b) {
      var group = b.inner.firstElementChild ? b.group : 0;
      b.w = group;
    });
  }

  function initScroll() {
    $$('[data-speed]').forEach(function (el) {
      var coarse = innerWidth < 720;
      scroll.items.push({ el: el, speed: parseFloat(el.getAttribute('data-speed')) * (coarse ? 0.6 : 1), rot: parseFloat(el.getAttribute('data-rot')) || 0, ghost: el.classList.contains('ghost'), mid: 0 });
    });
    $$('[data-rot]').forEach(function (el) { if (!el.hasAttribute('data-speed')) scroll.rots.push({ el: el, rot: parseFloat(el.getAttribute('data-rot')) }); });

    // faixas (marquee ligado ao scroll)
    $$('.band-row').forEach(function (row) {
      var inner = $('.band-in', row); if (!inner) return;
      var group = inner.scrollWidth, html = inner.innerHTML, n = 1;
      while (inner.scrollWidth < innerWidth * 2 + group && n < 8) { inner.insertAdjacentHTML('beforeend', html); n++; }
      scroll.bands.push({ row: row, inner: inner, dir: parseInt(row.getAttribute('data-dir'), 10) || -1, group: group, w: group });
    });
    scroll.steps = $('#steps');

    measure();
    var progress = $('#progressBar'), header = $('#header');
    var sectionsIO = null;

    if (!noIO) {
      // anima só o que está perto da tela
      var vis = new IntersectionObserver(function (es) {
        es.forEach(function (e) { e.target.classList.toggle('is-paused', !e.isIntersecting); });
      }, { rootMargin: '120px 0px' });
      $$('.hero, .sec, .cta').forEach(function (s) { vis.observe(s); });

      var itemIO = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) scroll.active.add(e.target); else scroll.active.delete(e.target); });
        onScroll();
      }, { rootMargin: '25% 0px 25% 0px' });
      scroll.items.forEach(function (it) { itemIO.observe(it.el); });
      scroll.rots.forEach(function (it) { itemIO.observe(it.el); });

      var bandIO = new IntersectionObserver(function (es) { scroll.bandsOn = es.some(function (e) { return e.isIntersecting; }); onScroll(); }, { rootMargin: '40px' });
      $$('.band').forEach(function (b) { bandIO.observe(b); });
      if (scroll.steps) new IntersectionObserver(function (es) { scroll.stepsOn = es[0].isIntersecting; onScroll(); }, { rootMargin: '10% 0px' }).observe(scroll.steps);

      // menu ativo conforme a seção
      sectionsIO = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (!e.isIntersecting) return;
          $$('.nav a').forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-spy') === e.target.id); });
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      $$('[data-spy-sec]').forEach(function (s) { sectionsIO.observe(s); });

      // WhatsApp flutuante some quando já há CTA na tela
      var waF = $('#waFloat'), hidden = new Set();
      if (waF) {
        var waIO = new IntersectionObserver(function (es) {
          es.forEach(function (e) { if (e.isIntersecting) hidden.add(e.target); else hidden.delete(e.target); });
          waF.classList.toggle('is-hidden', hidden.size > 0);
        }, { threshold: 0.25 });
        ['#contato', '#orcamento'].forEach(function (s) { var el = $(s); if (el) waIO.observe(el); });
      }
    }

    function update() {
      scroll.ticking = false;
      var y = window.pageYOffset, dy = y - scroll.lastY, vh = scroll.vh;
      scroll.lastY = y;
      if (progress) progress.style.transform = 'scaleX(' + clamp(y / scroll.docH, 0, 1).toFixed(4) + ')';

      if (header) {
        header.classList.toggle('is-solid', y > 24);
        if (!scroll.menuOpen) {
          if (y > 420 && dy > 6 && !header.contains(doc.activeElement)) header.classList.add('is-hidden');
          else if (dy < -6 || y < 420) header.classList.remove('is-hidden');
        }
      }
      if (reduced) return;

      scroll.active.forEach(function (el) {
        var it = el.__kp; if (!it) return;
        var delta = it.mid - (y + vh / 2), off = delta * it.speed;
        el.style.transform = it.ghost
          ? 'translate3d(' + (off * 1.4).toFixed(1) + 'px,0,0)'
          : 'translate3d(0,' + off.toFixed(1) + 'px,0)' + (it.rot ? ' rotate(' + (delta * it.rot).toFixed(1) + 'deg)' : '');
      });
      scroll.rots.forEach(function (it) { if (scroll.active.has(it.el)) it.el.style.transform = 'rotate(' + (y * it.rot).toFixed(1) + 'deg)'; });

      if (scroll.bandsOn) {
        scroll.bands.forEach(function (b) {
          var off = (y * 0.45) % b.w;
          b.inner.style.transform = 'translate3d(' + (b.dir < 0 ? -off : off - b.w).toFixed(1) + 'px,0,0)';
        });
      }
      if (scroll.stepsOn && scroll.steps) {
        var r = scroll.steps.getBoundingClientRect();
        scroll.steps.style.setProperty('--p', clamp((vh * 0.72 - r.top) / r.height, 0, 1).toFixed(3));
      }
    }
    function onScroll() { if (!scroll.ticking) { scroll.ticking = true; requestAnimationFrame(update); } }
    scroll.onScroll = onScroll;

    // vincula dados do parallax aos elementos (acesso rápido no loop)
    scroll.items.forEach(function (it) { it.el.__kp = it; if (noIO) scroll.active.add(it.el); });
    scroll.rots.forEach(function (it) { if (noIO) scroll.active.add(it.el); });
    if (scroll.bands.length && noIO) scroll.bandsOn = true;

    addEventListener('scroll', onScroll, { passive: true });
    var rt;
    addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { measure(); onScroll(); }, 160); });
    addEventListener('load', function () { measure(); onScroll(); });
    onScroll();
  }

  /* ------------------------------------------------------------------ menu mobile */
  function initMenu() {
    var btn = $('#navToggle'), menu = $('#menu'); if (!btn || !menu) return;
    var inertTargets = [$('#conteudo'), $('.site-footer')];
    $$('li', menu).forEach(function (li, i) { li.style.setProperty('--i', i); });
    function setInert(v) { inertTargets.forEach(function (t) { if (t) t.inert = v; }); }
    function open() {
      scroll.menuOpen = true; menu.hidden = false; void menu.offsetWidth; menu.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-label', 'Fechar menu');
      root.style.overflow = 'hidden'; setInert(true);
      var h = $('#header'); if (h) h.classList.remove('is-hidden');
      var first = $('a', menu); if (first) first.focus({ preventScroll: true });
    }
    function close(refocus) {
      menu.classList.remove('is-open'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Abrir menu');
      root.style.overflow = ''; setInert(false); scroll.menuOpen = false;
      setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 320);
      if (refocus) btn.focus({ preventScroll: true });
    }
    btn.addEventListener('click', function () { btn.getAttribute('aria-expanded') === 'true' ? close(false) : open(); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { close(false); }); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') close(true); });
    addEventListener('resize', function () { if (innerWidth > 980 && btn.getAttribute('aria-expanded') === 'true') close(false); });
  }

  /* ------------------------------------------------------------------ partículas de pixel nos botões */
  function initBurst() {
    if (reduced) return;
    var colors = ['#36e8ff', '#ff3da6', '#9b5cff', '#f2f0ee', '#7dffb2'];
    doc.addEventListener('pointerdown', function (e) {
      var t = e.target.closest && e.target.closest('[data-burst]'); if (!t) return;
      for (var i = 0; i < 10; i++) {
        var p = doc.createElement('i'), a = (Math.PI * 2 * i) / 10 + rand(-.3, .3), d = rand(36, 84);
        p.className = 'burst-px'; p.style.left = e.clientX + 'px'; p.style.top = e.clientY + 'px'; p.style.background = colors[i % colors.length];
        p.style.setProperty('--x', Math.cos(a) * d + 'px'); p.style.setProperty('--y', Math.sin(a) * d + 'px');
        body.appendChild(p); (function (n) { setTimeout(function () { n.remove(); }, 760); })(p);
      }
    }, { passive: true });
  }

  /* ------------------------------------------------------------------ galeria: masonry + filtros */
  var gallery = { setFilter: function () {} };
  function initGallery() {
    var grid = $('#works'); if (!grid) return;
    var items = $$('.work', grid), chips = $$('.chip[data-filter]'), desc = $('#filterDesc'), current = 'all', laid = false;
    var DESC = {
      all: 'Todos os estilos: Geek, Blackwork, Pixel, delicadas e trabalhos coloridos.',
      geek: 'Geek / Anime / Games: personagens, universos, mangás, games e referências da cultura pop.',
      blackwork: 'Blackwork: composições de alto contraste, áreas sólidas, sombras e impacto visual.',
      pixel: 'Pixel Tattoo: estética pixelada, sprites e referências aos jogos retrô.',
      delicadas: 'Tatuagens delicadas: traços finos, desenhos minimalistas e detalhes sutis.',
      color: 'Trabalhos coloridos e outros estilos.'
    };
    items.forEach(function (it) { it.__r = parseInt(it.getAttribute('data-h'), 10) / parseInt(it.getAttribute('data-w'), 10); it.style.setProperty('--ar', (1 / it.__r).toFixed(4)); });

    function cats(it) { return (it.getAttribute('data-cats') || '').split(' '); }
    chips.forEach(function (c) {
      var f = c.getAttribute('data-filter'), n = f === 'all' ? items.length : items.filter(function (it) { return cats(it).indexOf(f) > -1; }).length;
      var s = $('[data-count="' + f + '"]', c); if (s) s.textContent = n;
    });

    function layout() {
      var w = grid.clientWidth; if (!w) return;
      var n = w >= 1000 ? 4 : w >= 640 ? 3 : 2, gap = w >= 640 ? 16 : 10, cw = (w - gap * (n - 1)) / n, hs = [], i;
      for (i = 0; i < n; i++) hs.push(0);
      items.forEach(function (it) {
        var h = Math.round(cw * it.__r);
        it.style.width = cw.toFixed(1) + 'px'; it.style.height = h + 'px';
        if (it.classList.contains('is-off')) return;
        var c = hs.indexOf(Math.min.apply(null, hs));
        it.style.transform = 'translate3d(' + (c * (cw + gap)).toFixed(1) + 'px,' + hs[c] + 'px,0)';
        hs[c] += h + gap;
      });
      grid.style.height = Math.max(0, Math.max.apply(null, hs) - gap) + 'px';
    }

    function setFilter(f) {
      current = f;
      chips.forEach(function (c) { var on = c.getAttribute('data-filter') === f; c.classList.toggle('is-on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      items.forEach(function (it) {
        var on = f === 'all' || cats(it).indexOf(f) > -1;
        it.classList.toggle('is-off', !on); it.inert = !on; it.setAttribute('aria-hidden', on ? 'false' : 'true');
        if (on) { var b = $('.work-btn', it); if (b) { b.classList.add('is-in'); } }
      });
      if (desc) desc.textContent = DESC[f] || DESC.all;
      if (laid) layout();
    }
    gallery.setFilter = setFilter;
    chips.forEach(function (c) { c.addEventListener('click', function () { setFilter(c.getAttribute('data-filter')); }); });
    $$('[data-filter-link]').forEach(function (a) { a.addEventListener('click', function () { setFilter(a.getAttribute('data-filter-link')); }); });

    grid.classList.add('is-masonry', 'no-anim');
    layout(); laid = true;
    requestAnimationFrame(function () { requestAnimationFrame(function () { grid.classList.remove('no-anim'); }); });
    var t;
    addEventListener('resize', function () { clearTimeout(t); grid.classList.add('no-anim'); t = setTimeout(function () { layout(); requestAnimationFrame(function () { grid.classList.remove('no-anim'); }); }, 120); });
    if ('ResizeObserver' in window) { var last = grid.clientWidth; new ResizeObserver(function () { if (grid.clientWidth !== last) { last = grid.clientWidth; layout(); } }).observe(grid); }

    initLightbox(grid, items);
  }

  /* ------------------------------------------------------------------ lightbox */
  function initLightbox(grid, items) {
    var lb = $('#lb'), img = $('#lbImg'), cap = $('#lbCap'), count = $('#lbCount'), wa = $('#lbWa'), prev = $('#lbPrev'), next = $('#lbNext');
    if (!lb) return;
    var list = [], idx = 0, lastFocus = null, busy = false, targets = [$('#conteudo'), $('.site-footer'), $('#header'), $('#waFloat')];

    function visible() { return items.filter(function (i) { return !i.classList.contains('is-off'); }).map(function (i) { return $('.work-btn', i); }); }
    function setInert(v) { targets.forEach(function (t) { if (t) t.inert = v; }); }
    function fill(b) {
      img.srcset = b.getAttribute('data-srcset'); img.sizes = '(min-width: 1100px) 1100px, 96vw';
      img.src = b.getAttribute('data-full'); img.alt = b.getAttribute('data-alt');
      var c = b.getAttribute('data-caption');
      cap.textContent = c; count.textContent = (idx + 1) + ' / ' + list.length;
      wa.href = WA_BASE + encodeURIComponent('Olá, Kate! Vi o trabalho "' + c + '" no seu site e gostaria de solicitar um orçamento para uma tatuagem.');
      [-1, 1].forEach(function (d) { var n = list[(idx + d + list.length) % list.length]; if (n) { var p = new Image(); p.src = n.getAttribute('data-full'); } });
    }
    function go(d) {
      if (busy || list.length < 2) return;
      busy = true; idx = (idx + d + list.length) % list.length;
      if (reduced) { fill(list[idx]); busy = false; return; }
      img.classList.add(d > 0 ? 'out-l' : 'out-r');
      setTimeout(function () {
        fill(list[idx]); img.classList.remove('out-l', 'out-r');
        img.classList.add(d > 0 ? 'out-r' : 'out-l'); void img.offsetWidth; img.classList.remove('out-l', 'out-r');
        busy = false;
      }, 210);
    }
    function open(btn) {
      list = visible(); idx = Math.max(0, list.indexOf(btn)); lastFocus = btn;
      fill(btn); lb.hidden = false; void lb.offsetWidth; lb.classList.add('is-open');
      root.style.overflow = 'hidden'; setInert(true);
      prev.style.display = next.style.display = list.length < 2 ? 'none' : '';
      $('.lb-close', lb).focus({ preventScroll: true });
    }
    function close() {
      lb.classList.remove('is-open'); root.style.overflow = ''; setInert(false);
      setTimeout(function () { if (!lb.classList.contains('is-open')) { lb.hidden = true; img.removeAttribute('src'); img.removeAttribute('srcset'); } }, 320);
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    }

    grid.addEventListener('click', function (e) { var b = e.target.closest('.work-btn'); if (b) open(b); });
    $$('[data-lb-close]', lb).forEach(function (e) { e.addEventListener('click', close); });
    prev.addEventListener('click', function () { go(-1); });
    next.addEventListener('click', function () { go(1); });
    doc.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'Tab') {
        var f = $$('button, a[href]', lb).filter(function (n) { return n.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // gesto de deslizar no toque
    var sx = 0, sy = 0, st = $('.lb-stage', lb);
    st.addEventListener('pointerdown', function (e) { sx = e.clientX; sy = e.clientY; }, { passive: true });
    st.addEventListener('pointerup', function (e) { var dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) > 50 && Math.abs(dy) < 70) go(dx < 0 ? 1 : -1); }, { passive: true });
  }

  /* ------------------------------------------------------------------ abertura: vídeo + pixels se abrindo sobre o hero */
  function revealHero() { body.classList.add('hero-live'); }

  function initIntro() {
    var intro = $('#intro'), vid = $('#introVideo'), cv = $('#introCanvas'), skip = $('#introSkip'), snd = $('#introSound');
    if (!intro || !vid || !cv) { revealHero(); root.classList.remove('intro-lock'); return; }
    if (reduced || (location.hash && location.hash.length > 1)) { intro.remove(); root.classList.remove('intro-lock'); revealHero(); return; }

    try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}
    window.scrollTo(0, 0);

    var dissolving = false, BG = '#0f1013', timers = [];
    function setMode() { intro.classList.toggle('is-contain', innerWidth / innerHeight >= 0.7); }
    setMode(); addEventListener('resize', setMode);

    function drawFrame(ctx, W, H) {
      ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
      if (!(vid.readyState >= 2 && vid.videoWidth)) return;
      var vw = vid.videoWidth, vh = vid.videoHeight, contain = intro.classList.contains('is-contain'), dw, dh, dx, dy;
      if (contain) { dh = H; dw = H * vw / vh; dx = (W - dw) / 2; dy = 0; }
      else { var s = Math.max(W / vw, H / vh); dw = vw * s; dh = vh * s; dx = (W - dw) / 2; dy = (H - dh) / 2; }
      try { ctx.drawImage(vid, dx, dy, dw, dh); } catch (e) { return; }
      if (contain) {
        var f = dw * 0.16, g = ctx.createLinearGradient(dx, 0, dx + f, 0);
        g.addColorStop(0, BG); g.addColorStop(1, 'rgba(15,16,19,0)'); ctx.fillStyle = g; ctx.fillRect(dx, 0, f, H);
        g = ctx.createLinearGradient(dx + dw - f, 0, dx + dw, 0);
        g.addColorStop(0, 'rgba(15,16,19,0)'); g.addColorStop(1, BG); ctx.fillStyle = g; ctx.fillRect(dx + dw - f, 0, f, H);
      }
    }

    function startDissolve(fast) {
      if (dissolving) return; dissolving = true;
      timers.forEach(clearTimeout);
      removeEventListener('resize', setMode);
      var W = innerWidth, H = innerHeight, ctx = cv.getContext('2d');
      cv.width = W; cv.height = H;
      drawFrame(ctx, W, H);
      cv.style.display = 'block'; vid.style.visibility = 'hidden';
      try { vid.pause(); } catch (e) {}
      intro.classList.add('is-dissolving');
      root.classList.remove('intro-lock');
      revealHero(); // o hero começa a entrar enquanto os pixels se abrem

      var cell = Math.max(26, Math.round(Math.min(W, H) / (W < 720 ? 10 : 13)));
      var cols = Math.ceil(W / cell), rows = Math.ceil(H / cell), total = fast ? 650 : 1500, FL = fast ? 55 : 95;
      var colors = ['#36e8ff', '#7dffb2', '#f2f0ee', '#ff3da6', '#9b5cff'], blocks = [], cx = (cols - 1) / 2, cy = (rows - 1) / 2, maxd = Math.sqrt(cx * cx + cy * cy) || 1;
      for (var y = 0; y < rows; y++) for (var x = 0; x < cols; x++) {
        var d = Math.sqrt((x - cx) * (x - cx) + (y - cy) * (y - cy)) / maxd;
        blocks.push({ x: x * cell, y: y * cell, t: (0.5 * Math.random() + 0.5 * d) * total, c: colors[(Math.random() * colors.length) | 0] });
      }
      blocks.sort(function (a, b) { return a.t - b.t; });
      var n = blocks.length, a = 0, b = 0, t0 = performance.now();
      (function step(now) {
        var e = now - t0, k;
        while (a < n && blocks[a].t <= e) { k = blocks[a++]; ctx.fillStyle = k.c; ctx.fillRect(k.x, k.y, cell, cell); }
        while (b < a && blocks[b].t + FL <= e) { k = blocks[b++]; ctx.clearRect(k.x, k.y, cell, cell); }
        if (b < n) requestAnimationFrame(step);
        else { intro.remove(); body.classList.add('site-ready'); }
      })(t0);
    }

    skip.addEventListener('click', function () { startDissolve(true); });
    snd.addEventListener('click', function () {
      vid.muted = !vid.muted;
      snd.setAttribute('aria-pressed', vid.muted ? 'false' : 'true');
      $('.intro-lbl', snd).textContent = vid.muted ? 'Som' : 'Som on';
      if (!vid.muted && vid.paused && !dissolving) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
    });
    vid.addEventListener('ended', function () { startDissolve(false); });
    vid.addEventListener('error', function () { startDissolve(true); });
    vid.addEventListener('playing', function () {
      var left = (isFinite(vid.duration) ? vid.duration - vid.currentTime : 6) * 1000;
      timers.push(setTimeout(function () { startDissolve(false); }, left + 1200)); // garantia caso "ended" não dispare
    }, { once: true });

    // se o vídeo não conseguir tocar (autoplay bloqueado, rede lenta), o site abre direto
    var pr; try { pr = vid.play(); } catch (e) {}
    if (pr && pr.catch) pr.catch(function () { startDissolve(true); });
    timers.push(setTimeout(function () { if (!dissolving && (vid.readyState < 3 || vid.currentTime < 0.15)) startDissolve(true); }, 4500));
    try { skip.focus({ preventScroll: true }); } catch (e) {}
  }

  /* ------------------------------------------------------------------ início */
  function init() {
    var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
    initSprites();
    initPixelField('#pxField', innerWidth < 720 ? 8 : 18);
    initPixelField('#pxField2', innerWidth < 720 ? 6 : 14);
    initDividers();
    initSplit();
    initReveal();
    initScroll();
    initMenu();
    initBurst();
    initGallery();
    initIntro();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
