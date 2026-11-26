/**
 * Griya Sari Asih — Native Responsive & Interactive Controller
 * Mengatur animasi masuk awal, menu seluler, scroll halus, FAQ, dan salin nomor CTA.
 */

(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loaderEl = document.getElementById('page-loader');
  const startStamp = performance.now();
  let hasEntered = false;

  if (!prefersReducedMotion && loaderEl) {
    document.body.classList.add('is-entering');
  }

  const finishEntrance = () => {
    if (hasEntered) return;
    hasEntered = true;

    const elapsed = performance.now() - startStamp;
    const minDisplay = prefersReducedMotion ? 0 : 360;
    const waitMs = Math.max(0, minDisplay - elapsed);

    setTimeout(() => {
      document.body.classList.remove('is-entering');
      document.body.classList.add('is-entered');

      if (loaderEl) {
        loaderEl.classList.add('is-loaded');
        loaderEl.setAttribute('aria-hidden', 'true');
        setTimeout(() => {
          loaderEl.hidden = true;
        }, 460);
      }
    }, waitMs);
  };

  if (document.readyState === 'complete') {
    finishEntrance();
  } else {
    window.addEventListener('load', finishEntrance, { once: true });
    // Safety fallback agar tidak pernah tertahan jika koneksi sangat lambat
    setTimeout(finishEntrance, 1800);
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  // 1. Mobile Navigation Drawer Toggle
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-cta');

  const setDrawerState = (isOpen) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    mobileDrawer.hidden = !isOpen;
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerState(!expanded);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setDrawerState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setDrawerState(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 768) {
        setDrawerState(false);
      }
    });
  }

  // 2. Smooth Downward Scroll Handler (Eased scroll without sudden pop-in)
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const headerEl = document.getElementById('top-header');
  const desktopNavLinks = document.querySelectorAll('#top-header .desktop-nav .nav-link');
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  let activeScrollFrame = null;

  // Setup reveal observer early so clicked targets can also be pre-revealed & unobserved
  const revealItems = document.querySelectorAll('.reveal-item');
  let revealObserver = null;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  } else {
    revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  }

  const preRevealTarget = (targetEl) => {
    const scope = targetEl.closest('section') || targetEl;
    const targetsToReveal = scope.classList.contains('reveal-item')
      ? [scope, ...scope.querySelectorAll('.reveal-item')]
      : [...scope.querySelectorAll('.reveal-item')];

    targetsToReveal.forEach((item) => {
      item.classList.add('is-visible');
      if (revealObserver) {
        revealObserver.unobserve(item);
      }
    });
  };

  const smoothScrollToElement = (targetEl) => {
    if (activeScrollFrame !== null) {
      cancelAnimationFrame(activeScrollFrame);
      activeScrollFrame = null;
    }

    const headerHeight = headerEl ? Math.round(headerEl.getBoundingClientRect().height) : 0;
    const availableHeight = window.innerHeight - headerHeight;
    const rect = targetEl.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const centeredOffset =
      rect.height < availableHeight ? (availableHeight - rect.height) / 2 : 0;
    const maxScroll = Math.max(
      0,
      document.documentElement.scrollHeight - window.innerHeight
    );
    const targetTop = Math.min(
      maxScroll,
      Math.max(0, Math.round(docTop - headerHeight - centeredOffset))
    );

    if (prefersReducedMotion) {
      window.scrollTo(0, targetTop);
      return;
    }

    const startY = window.scrollY;
    const distance = targetTop - startY;
    if (Math.abs(distance) < 2) return;

    const duration = Math.min(720, Math.max(420, Math.abs(distance) * 0.45));
    const startTime = performance.now();
    const htmlEl = document.documentElement;
    const prevBehavior = htmlEl.style.scrollBehavior;
    htmlEl.style.scrollBehavior = 'auto';

    const easeInOutCubic = (t) =>
      t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = easeInOutCubic(progress);
      window.scrollTo(0, startY + distance * eased);

      if (progress < 1) {
        activeScrollFrame = requestAnimationFrame(step);
      } else {
        activeScrollFrame = null;
        htmlEl.style.scrollBehavior = prevBehavior;
      }
    };

    activeScrollFrame = requestAnimationFrame(step);
  };

  anchorLinks.forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();

      if (anchor.closest('.desktop-nav')) {
        desktopNavLinks.forEach((link) => link.classList.remove('is-active'));
        anchor.classList.add('is-active');
      }

      const scrollTarget =
        targetId === '#kontak' ? targetEl.closest('section') || targetEl : targetEl;

      preRevealTarget(scrollTarget);
      smoothScrollToElement(scrollTarget);
    });
  });

  // 4. Copy Phone Number CTA Feedback (0857-2233-4455)
  const copyBtn = document.getElementById('copy-phone-btn');
  const copyFeedback = document.getElementById('copy-feedback');
  let feedbackTimer = null;

  if (copyBtn && copyFeedback) {
    copyBtn.addEventListener('click', async () => {
      const phone = copyBtn.getAttribute('data-phone') || '085722334455';
      const defaultLabel = 'Salin Nomor';

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(phone);
        } else {
          const helperInput = document.createElement('input');
          helperInput.value = phone;
          document.body.appendChild(helperInput);
          helperInput.select();
          document.execCommand('copy');
          document.body.removeChild(helperInput);
        }

        copyBtn.textContent = 'Tersalin!';
        copyFeedback.textContent = 'Nomor WhatsApp 0857-2233-4455 berhasil disalin.';
      } catch {
        copyFeedback.textContent = 'Silakan catat nomor: 0857-2233-4455 (Teh Rina).';
      }

      if (feedbackTimer) {
        clearTimeout(feedbackTimer);
      }

      feedbackTimer = setTimeout(() => {
        copyBtn.textContent = defaultLabel;
        copyFeedback.textContent = '';
      }, 2600);
    });
  }

  // 5. FAQ Accordion Toggle
  const faqTriggers = document.querySelectorAll('.faq-trigger');

  faqTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const targetPanelId = trigger.getAttribute('aria-controls');
      const targetPanel = targetPanelId ? document.getElementById(targetPanelId) : null;
      const parentItem = trigger.closest('.faq-item');
      if (!targetPanel || !parentItem) return;

      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!isExpanded));
      targetPanel.hidden = isExpanded;
      parentItem.classList.toggle('is-open', !isExpanded);
    });
  });
});
