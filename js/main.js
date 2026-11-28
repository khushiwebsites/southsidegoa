/* =========================================================
   SOUTHSIDE GOA — interactions
   1. Image placeholder handling
   2. Scroll reveals
   3. Hero parallax
   4. Overlay pages (About / Contact)
   5. Menu PDF buttons
   ========================================================= */
(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 1. IMAGE PLACEHOLDERS ----------
     Shows the filename label until the real image exists.
     Once you drop the file into /images the label disappears. */
  document.querySelectorAll('.ph').forEach(function (box) {
    const img = box.querySelector('img');
    if (!img) return;

    const markLoaded = function () { box.classList.add('loaded'); img.classList.remove('is-broken'); };
    const markBroken = function () { box.classList.remove('loaded'); img.classList.add('is-broken'); };

    img.addEventListener('load', markLoaded);
    img.addEventListener('error', markBroken);
    if (img.complete) { img.naturalWidth > 0 ? markLoaded() : markBroken(); }
  });

  /* ---------- 2. SCROLL REVEALS ---------- */
  const revealTargets = document.querySelectorAll('.reveal, .reveal-heading');

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.18, rootMargin: '0px 0px -8% 0px' });

    revealTargets.forEach(function (el) { io.observe(el); });
  } else {
    revealTargets.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ---------- 3. HERO PARALLAX ---------- */
  const heroImg = document.querySelector('[data-parallax]');
  const hero = document.querySelector('.hero');

  if (heroImg && hero && !prefersReducedMotion) {
    let ticking = false;

    const update = function () {
      const rect = hero.getBoundingClientRect();
      if (rect.bottom > 0) {
        const offset = Math.min(rect.height, Math.max(0, -rect.top)) * 0.18;
        heroImg.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
      }
      ticking = false;
    };

    window.addEventListener('scroll', function () {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
  }

  /* ---------- 4. OVERLAY PAGES ---------- */
  let activePage = null;
  let lastTrigger = null;

  function openPage(id, trigger) {
    const page = document.getElementById(id);
    if (!page) return;

    lastTrigger = trigger || null;
    activePage = page;

    page.scrollTop = 0;
    page.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');

    // next frame so the CSS transition runs
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        page.classList.add('is-open');
        const back = page.querySelector('[data-close]');
        if (back) back.focus({ preventScroll: true });
      });
    });
  }

  function closePage() {
    if (!activePage) return;
    const page = activePage;

    page.classList.remove('is-open');
    page.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    activePage = null;

    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  }

  document.querySelectorAll('[data-open]').forEach(function (btn) {
    btn.addEventListener('click', function () { openPage(btn.dataset.open, btn); });
  });
  document.querySelectorAll('[data-close]').forEach(function (btn) {
    btn.addEventListener('click', closePage);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closePage();
  });

  /* ---------- 5. MENU PDF BUTTONS ----------
     Every element with [data-menu] opens the PDF in a new tab.
     To change the file, edit MENU_PDF below (or the href in the HTML). */
  const MENU_PDF = 'assets/menu-1.pdf';

  document.querySelectorAll('[data-menu]').forEach(function (link) {
    link.setAttribute('href', MENU_PDF);
  });

  /* Dummy links (Terms / Privacy) — replace the href in index.html when ready */
  document.querySelectorAll('[data-placeholder]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); });
  });
})();
