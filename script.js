/* ==========================================================================
   O Guia Definitivo da IA 2027 — interações da landing page
   Sem dependências externas. Funciona também sem JS (conteúdo e FAQ nativos).
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var header = doc.getElementById('cabecalho');
  var nav = doc.getElementById('site-nav');
  var toggle = doc.querySelector('.nav-toggle');
  var mobileBar = doc.getElementById('mobile-bar');
  var hero = doc.querySelector('.hero');
  var footer = doc.querySelector('.site-footer');
  
  var progress = doc.getElementById('scroll-progress');
  var progressTicking = false;

  /* ---------- Preserva atribuição Hotmart (hsrc) recebida de HotLinks/afiliados ---------- */
  try {
    var incomingParams = new URLSearchParams(window.location.search);
    var hsrc = incomingParams.get('hsrc');
    if (hsrc) {
      Array.prototype.forEach.call(doc.querySelectorAll('a[href*="pay.hotmart.com"]'), function (link) {
        var u = new URL(link.href, window.location.href);
        if (!u.searchParams.has('hsrc')) u.searchParams.set('hsrc', hsrc);
        link.setAttribute('href', u.toString());
      });
    }
  } catch (err) { /* navegação não depende disso */ }

  /* ---------- Cabeçalho: sombra/borda + progresso de leitura ---------- */
  function updateProgress() {
    if (!progress) return;
    var docEl = doc.documentElement;
    var max = docEl.scrollHeight - window.innerHeight;
    var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    progress.style.setProperty('--scroll', ratio.toFixed(4));
    progressTicking = false;
  }
  function onScroll() {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }
    if (progress && !progressTicking) {
      progressTicking = true;
      window.requestAnimationFrame(updateProgress);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateProgress);
  onScroll();
  updateProgress();

  /* ---------- Menu mobile ---------- */
  function setNav(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
    if (open) {
      var first = nav.querySelector('a, button');
      if (first) first.focus();
    }
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      setNav(!nav.classList.contains('is-open'));
    });
    nav.addEventListener('click', function (event) {
      var link = event.target.closest('a');
      if (link) setNav(false);
    });
    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        setNav(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 1220 && nav.classList.contains('is-open')) setNav(false);
    });
    if (header) {
      header.addEventListener('focusout', function (event) {
        if (!nav.classList.contains('is-open')) return;
        var next = event.relatedTarget;
        if (next && (nav.contains(next) || toggle.contains(next))) return;
        if (next) setNav(false);
      });
    }
  }

  /* ---------- Revelação suave das seções ---------- */
  var reveals = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reveals.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('in'); });
    } else {
      var revealObserver = new IntersectionObserver(function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });

      reveals.forEach(function (el) { revealObserver.observe(el); });

      // Rede de segurança: se algo impedir o observer, o conteúdo aparece mesmo assim.
      window.setTimeout(function () {
        reveals.forEach(function (el) {
          var rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight) el.classList.add('in');
        });
      }, 1200);
    }
  }

  /* ---------- CTA fixo no mobile: aparece após o hero, some no rodapé ---------- */
  if (mobileBar && hero && 'IntersectionObserver' in window) {
    var heroVisible = true;
    var footerVisible = false;

    function updateMobileBar() {
      var show = !heroVisible && !footerVisible && window.innerWidth <= 760;
      mobileBar.classList.toggle('is-visible', show);
      mobileBar.setAttribute('aria-hidden', show ? 'false' : 'true');
      var focusables = mobileBar.querySelectorAll('a, button');
      focusables.forEach(function (el) {
        if (show) el.removeAttribute('tabindex');
        else el.setAttribute('tabindex', '-1');
      });
    }

    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
      updateMobileBar();
    }, { threshold: 0.08 }).observe(hero);

    if (footer) {
      new IntersectionObserver(function (entries) {
        footerVisible = entries[0].isIntersecting;
        updateMobileBar();
      }, { threshold: 0.02 }).observe(footer);
    }

    window.addEventListener('resize', updateMobileBar);
    updateMobileBar();
  }


  /* ---------- Medição local de CTAs (sem cookies nem scripts externos) ---------- */
  function track(eventName, params) {
    try {
      window.dataLayer = window.dataLayer || [];
      var payload = { event: eventName, landing: 'guia_definitivo_ia_2027', page_path: window.location.pathname };
      if (params) {
        Object.keys(params).forEach(function (key) { payload[key] = params[key]; });
      }
      window.dataLayer.push(payload);
      if (typeof window.gtag === 'function') window.gtag('event', eventName, params || {});
      window.dispatchEvent(new CustomEvent('landing:' + eventName, { detail: params }));
    } catch (err) { /* a navegação nunca depende da medição */ }
  }
  Array.prototype.forEach.call(doc.querySelectorAll('a[data-cta]'), function (link) {
    link.addEventListener('click', function () {
      var section = link.closest('section[id]');
      track('cta_click', {
        cta: link.getAttribute('data-cta'),
        position: link.getAttribute('data-position') || (section ? section.id : 'geral'),
        format: link.getAttribute('data-format') || '',
        destination: link.href
      });
    });
  });

  // Eventos de visualização de seção (uma vez por seção)
  if ('IntersectionObserver' in window) {
    var seenSections = {};
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var id = entry.target.id;
        if (entry.isIntersecting && id && !seenSections[id]) {
          seenSections[id] = true;
          track('section_view', { section: id });
          sectionObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '-35% 0px -35% 0px' });
    Array.prototype.forEach.call(doc.querySelectorAll('main section[id]'), function (sec) {
      sectionObserver.observe(sec);
    });
  }

  /* ---------- Lightbox acessível das páginas ilustrativas ---------- */
  var lightbox = doc.getElementById('lightbox');
  var lightboxImg = doc.getElementById('lightbox-img');
  var lightboxCaption = doc.getElementById('lightbox-caption');
  if (lightbox && lightboxImg && typeof lightbox.showModal === 'function') {
    Array.prototype.forEach.call(doc.querySelectorAll('.proof-zoom'), function (trigger) {
      trigger.addEventListener('click', function (event) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        var full = trigger.getAttribute('data-full') || trigger.getAttribute('href');
        var img = trigger.querySelector('img');
        lightboxImg.src = full;
        lightboxImg.alt = img ? img.alt : '';
        if (lightboxCaption) lightboxCaption.textContent = trigger.getAttribute('data-caption') || '';
        doc.documentElement.classList.add('lightbox-open');
        lightbox.showModal();
        track('proof_zoom', { image: full });
      });
    });
    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox || event.target.classList.contains('lightbox-inner')) lightbox.close();
    });
    lightbox.addEventListener('close', function () {
      doc.documentElement.classList.remove('lightbox-open');
      lightboxImg.removeAttribute('src');
    });
  }

})();
