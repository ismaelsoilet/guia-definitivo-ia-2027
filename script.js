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
  var toast = doc.getElementById('toast');
  var toastTimer = null;

  /* ---------- Cabeçalho: sombra/borda ao rolar ---------- */
  function onScroll() {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Menu mobile ---------- */
  function setNav(open) {
    if (!nav || !toggle) return;
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    toggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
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
      if (window.innerWidth > 960 && nav.classList.contains('is-open')) setNav(false);
    });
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

  /* ---------- Placeholders entre colchetes (pré-publicação) ----------
     Enquanto os links de checkout/legais ainda estiverem com [LINK ...],
     [LINK TERMOS] etc., o clique não navega para uma URL inválida: mostra um
     aviso claro de que o destino precisa ser substituído antes de publicar.
     Depois de substituídos, este bloco simplesmente não encontra mais links. */
  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 4200);
  }

  var placeholderLinks = Array.prototype.slice.call(doc.querySelectorAll('a[href^="["]'));
  placeholderLinks.forEach(function (link) {
    link.setAttribute('data-placeholder', link.getAttribute('href'));
    link.addEventListener('click', function (event) {
      event.preventDefault();
      showToast('Pré-publicação: o destino ' + link.getAttribute('href') + ' precisa ser substituído pelo link real antes de publicar.');
    });
  });

  if (window.console && placeholderLinks.length) {
    console.warn('[Pré-publicação] ' + placeholderLinks.length + ' link(s) ainda usam placeholders entre colchetes. Substitua antes de publicar.');
  }
})();
