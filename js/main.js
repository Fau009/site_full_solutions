// FullSolutions — interações leves (menu mobile, reveal, ano)
(function () {
  // marca que há JS (ativa o reveal; sem JS o conteúdo fica sempre visível)
  document.documentElement.classList.add('js');
  // menu mobile
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') links.classList.remove('open');
    });
  }
  // ano no rodapé
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
  // reveal on scroll
  var els = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && els.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add('in'); });
  }

  // PWA — service worker
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }

  // PWA — botão "Baixe o app" (prompt de instalação)
  var deferredPrompt = null;
  var installBtns = document.querySelectorAll('[data-install-app]');
  var isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  function showInstall() { installBtns.forEach(function (b) { b.hidden = false; }); }
  function hideInstall() { installBtns.forEach(function (b) { b.hidden = true; }); }
  if (installBtns.length && !isStandalone) {
    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredPrompt = e;
      showInstall();
    });
    installBtns.forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        if (!deferredPrompt) return;
        deferredPrompt.prompt();
        deferredPrompt.userChoice.finally(function () { deferredPrompt = null; hideInstall(); });
      });
    });
    window.addEventListener('appinstalled', function () { deferredPrompt = null; hideInstall(); });
  }
})();

/* carrossel do portfólio */
(function () {
  document.querySelectorAll('.carousel').forEach(function (c) {
    var track = c.querySelector('.work'), prev = c.querySelector('.prev'), next = c.querySelector('.next');
    if (!track) return;
    function step() { var card = track.querySelector('.work-card'); return card ? card.getBoundingClientRect().width + 24 : 300; }
    function update() {
      var max = track.scrollWidth - track.clientWidth - 4;
      prev.hidden = track.scrollLeft <= 4;
      next.hidden = track.scrollLeft >= max;
    }
    prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
    next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    track.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  });
  // --- Consentimento de cookies (LGPD) + Google Tag Manager + eventos de lead ---
  var GTM_ID = 'GTM-PQDNXNJM';
  var KEY = 'fs_consent';
  window.dataLayer = window.dataLayer || [];
  function lerConsent() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function gravarConsent(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }
  var gtmCarregado = false;
  function carregarGTM() {
    if (gtmCarregado) return; gtmCarregado = true;
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
    var s = document.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(s);
  }
  function evento(nome, extra) {
    if (lerConsent() !== 'granted') return;
    var o = { event: nome }; for (var k in (extra || {})) o[k] = extra[k];
    window.dataLayer.push(o);
  }
  window.fsTrack = evento;
  var banner = null;
  function fecharBanner() { if (banner) { banner.remove(); banner = null; } }
  function mostrarBanner() {
    if (banner) return;
    banner = document.createElement('div');
    banner.className = 'cookie-banner'; banner.setAttribute('role', 'dialog'); banner.setAttribute('aria-label', 'Aviso de cookies');
    banner.innerHTML = '<p>Usamos cookies de estatística (Google Analytics) para entender como o site é usado. Só ativamos se você aceitar. <a href="privacidade.html">Saiba mais</a></p>' +
      '<div class="cookie-actions"><button type="button" class="btn btn-ghost" data-c="denied">Recusar</button><button type="button" class="btn btn-primary" data-c="granted">Aceitar</button></div>';
    banner.addEventListener('click', function (e) {
      var v = e.target.getAttribute && e.target.getAttribute('data-c');
      if (!v) return;
      gravarConsent(v); fecharBanner();
      if (v === 'granted') carregarGTM();
    });
    document.body.appendChild(banner);
  }
  document.querySelectorAll('[data-cookie-settings]').forEach(function (b) {
    b.addEventListener('click', function () { mostrarBanner(); });
  });
  var c0 = lerConsent();
  if (c0 === 'granted') carregarGTM(); else if (!c0) mostrarBanner();

  // cliques que indicam interesse
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a) return;
    var h = a.getAttribute('href') || '';
    if (h.indexOf('wa.me') > -1) evento('whatsapp_click');
    else if (h.indexOf('mailto:') === 0) evento('email_click');
    else if (/(^|\/)contato\.html/.test(h)) evento('cta_contato_click', { origem: location.pathname });
    else if (h.indexOf('instagram.com') > -1) evento('instagram_click');
  });
})();

/* Voltar ao topo + CTA magnético (padrão Full Solutions) */
(function () {
  var reduz = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Voltar ao topo (injetado em todas as páginas; não briga com elemento flutuante)
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'to-top';
  btn.setAttribute('aria-label', 'Voltar ao topo');
  btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduz ? 'auto' : 'smooth' }); });
  document.body.appendChild(btn);
  var onScroll = function () { btn.classList.toggle('show', window.scrollY > 700); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // CTA magnético — só desktop com mouse e sem "reduzir movimento"
  if (!reduz && window.matchMedia('(pointer:fine)').matches) {
    document.querySelectorAll('[data-magnetic]').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.2;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.3;
        el.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      });
      el.addEventListener('pointerleave', function () { el.style.transform = ''; });
    });
  }
})();
