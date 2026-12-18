/* ==========================================================================
   Y.V. Rao Siddhartha College of Education - Dynamic Interactive Behaviour
   ========================================================================== */

(function () {
  'use strict';

  /* 0. Top Scroll Progress Bar & Header Scroll State */
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.prepend(progressBar);

  const siteHeader = document.querySelector('.site-header');
  let scrollTicking = false;
  const updateScrollUI = () => {
    scrollTicking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;
    progressBar.style.transform = `scaleX(${ratio})`;
    if (siteHeader) siteHeader.classList.toggle('is-scrolled', scrollTop > 24);
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );
  updateScrollUI();

  /* 1. Mobile Navigation Drawer & Dropdowns */
  const navToggle = document.querySelector('[data-nav-toggle]');
  const primaryNav = document.querySelector('[data-primary-nav]');
  const closeDrawer = () => {
    if (!primaryNav || !navToggle) return;
    primaryNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    document.querySelector('.mobile-dock')?.classList.remove('is-hidden');
  };

  if (navToggle && primaryNav) {
    if (!primaryNav.querySelector('.mobile-nav-quick')) {
      const quickBar = document.createElement('div');
      quickBar.className = 'mobile-nav-quick';
      quickBar.innerHTML =
        '<a href="tel:08662583313">Call Office</a>' +
        '<a href="mailto:yvraosiddhartha@gmail.com">Email College</a>';
      primaryNav.appendChild(quickBar);
    }

    navToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
      document.querySelector('.mobile-dock')?.classList.toggle('is-hidden', isOpen);
    });

    primaryNav.querySelectorAll('a[href]:not([data-dropdown-trigger])').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && primaryNav.classList.contains('is-open')) closeDrawer();
    });

    window.addEventListener(
      'resize',
      () => {
        if (window.innerWidth > 1140 && primaryNav.classList.contains('is-open')) closeDrawer();
      },
      { passive: true }
    );
  }

  document.querySelectorAll('[data-dropdown-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      if (window.innerWidth <= 1140 || trigger.getAttribute('href') === '#') {
        e.preventDefault();
        const item = trigger.closest('.nav-item');
        const willOpen = !item.classList.contains('is-open');
        document.querySelectorAll('.nav-item.is-open').forEach((other) => {
          if (other !== item) {
            other.classList.remove('is-open');
            other.querySelector('[data-dropdown-trigger]')?.setAttribute('aria-expanded', 'false');
          }
        });
        item.classList.toggle('is-open', willOpen);
        trigger.setAttribute('aria-expanded', String(willOpen));
      }
    });
  });

  /* 2. Active Navigation Link Highlight */
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.primary-nav a[href]').forEach((link) => {
    const href = link.getAttribute('href');
    if (href === currentFile || (currentFile === 'index-2.html' && href === 'index.html')) {
      link.classList.add('is-active');
      const parentTrigger = link.closest('.nav-item')?.querySelector('[data-dropdown-trigger]');
      if (parentTrigger) parentTrigger.classList.add('is-active');
    }
  });

  /* 3. Dynamic Hero Stage & Thumbnail Switcher */
  const carousel = document.querySelector('[data-carousel]');
  if (carousel) {
    const stageEl = carousel.querySelector('.hero-stage');
    const slides = Array.from(carousel.querySelectorAll('.hero-bg-slide'));
    const thumbs = Array.from(carousel.querySelectorAll('[data-stage-thumb]'));
    const prevBtn = carousel.querySelector('[data-carousel-prev]');
    const nextBtn = carousel.querySelector('[data-carousel-next]');
    const overlayEl = carousel.querySelector('.stage-overlay');
    const titleEl = carousel.querySelector('[data-stage-title]');
    const subEl = carousel.querySelector('[data-stage-sub]');
    let index = 0;
    let timer = null;

    let progressFill = null;
    if (stageEl) {
      const progTrack = document.createElement('div');
      progTrack.className = 'hero-stage-progress';
      progTrack.setAttribute('aria-hidden', 'true');
      progressFill = document.createElement('div');
      progressFill.className = 'hero-stage-progress-fill';
      progTrack.appendChild(progressFill);
      stageEl.appendChild(progTrack);
    }

    const restartProgress = () => {
      if (!progressFill) return;
      progressFill.style.animation = 'none';
      void progressFill.offsetWidth;
      progressFill.style.animation = '';
    };

    const showSlide = (nextIdx, animateText = true) => {
      if (!slides.length) return;
      index = (nextIdx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === index));
      thumbs.forEach((t, i) => {
        t.classList.toggle('is-active', i === index);
        t.setAttribute('aria-selected', String(i === index));
      });
      const active = slides[index];
      const updateCaption = () => {
        if (titleEl && active?.dataset.title) titleEl.textContent = active.dataset.title;
        if (subEl && active?.dataset.sub) subEl.textContent = active.dataset.sub;
      };
      if (animateText && overlayEl) {
        overlayEl.classList.add('is-updating');
        window.setTimeout(() => {
          updateCaption();
          overlayEl.classList.remove('is-updating');
        }, 160);
      } else {
        updateCaption();
      }
      restartProgress();
    };

    const stopTimer = () => {
      if (timer) window.clearInterval(timer);
      carousel.classList.add('is-paused');
    };

    const startTimer = () => {
      if (timer) window.clearInterval(timer);
      carousel.classList.remove('is-paused');
      timer = window.setInterval(() => showSlide(index + 1), 5000);
    };

    prevBtn?.addEventListener('click', () => {
      showSlide(index - 1);
      startTimer();
    });

    nextBtn?.addEventListener('click', () => {
      showSlide(index + 1);
      startTimer();
    });

    thumbs.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        showSlide(i);
        startTimer();
      });
    });

    if (stageEl) {
      let touchStartX = 0;
      stageEl.addEventListener(
        'touchstart',
        (e) => {
          touchStartX = e.changedTouches[0]?.clientX || 0;
        },
        { passive: true }
      );
      stageEl.addEventListener(
        'touchend',
        (e) => {
          const dx = (e.changedTouches[0]?.clientX || 0) - touchStartX;
          if (Math.abs(dx) > 42) {
            showSlide(dx < 0 ? index + 1 : index - 1);
            startTimer();
          }
        },
        { passive: true }
      );
    }

    carousel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        showSlide(index - 1);
        startTimer();
      } else if (e.key === 'ArrowRight') {
        showSlide(index + 1);
        startTimer();
      }
    });

    carousel.addEventListener('mouseenter', stopTimer);
    carousel.addEventListener('mouseleave', startTimer);
    startTimer();
  }

  /* 4. Interactive Tabbed College Showcase (Dynamic Home Page) */
  const showcaseRoot = document.querySelector('[data-showcase-root]');
  if (showcaseRoot) {
    const tabBtns = Array.from(showcaseRoot.querySelectorAll('[data-showcase-tab]'));
    const panels = Array.from(showcaseRoot.querySelectorAll('[data-showcase-panel]'));

    const activateTab = (btn) => {
      const target = btn.dataset.showcaseTab;
      tabBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      panels.forEach((p) => {
        p.classList.toggle('is-active', p.dataset.showcasePanel === target);
      });
    };

    tabBtns.forEach((btn, idx) => {
      btn.addEventListener('click', () => activateTab(btn));
      btn.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        e.preventDefault();
        const next = tabBtns[(idx + (e.key === 'ArrowRight' ? 1 : -1) + tabBtns.length) % tabBtns.length];
        next.focus();
        activateTab(next);
      });
    });

    /* Mobile Touch Swipe on Showcase Panels */
    let showcaseTouchX = 0;
    let showcaseTouchY = 0;
    showcaseRoot.addEventListener(
      'touchstart',
      (e) => {
        showcaseTouchX = e.changedTouches[0]?.clientX || 0;
        showcaseTouchY = e.changedTouches[0]?.clientY || 0;
      },
      { passive: true }
    );
    showcaseRoot.addEventListener(
      'touchend',
      (e) => {
        const targetEl = e.target;
        if (targetEl.closest('.showcase-tabs-bar')) return;
        const dx = (e.changedTouches[0]?.clientX || 0) - showcaseTouchX;
        const dy = (e.changedTouches[0]?.clientY || 0) - showcaseTouchY;
        if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.4) {
          const activeIdx = tabBtns.findIndex((b) => b.classList.contains('is-active'));
          if (activeIdx >= 0) {
            const nextIdx = (activeIdx + (dx < 0 ? 1 : -1) + tabBtns.length) % tabBtns.length;
            activateTab(tabBtns[nextIdx]);
          }
        }
      },
      { passive: true }
    );
  }

  /* 5. Scroll Reveal Animations, Auto-Stagger & Animated Count-Up Metrics */
  const autoRevealTargets = document.querySelectorAll(
    '.card:not([data-reveal]), .lab-card:not([data-reveal]), .prestige-card:not([data-reveal]), .disclosure-block:not([data-reveal]), .highlight-card:not([data-reveal]), .profile-card:not([data-reveal]), .faculty-card:not([data-reveal])'
  );
  const viewH = window.innerHeight || document.documentElement.clientHeight || 800;
  autoRevealTargets.forEach((el, idx) => {
    const rect = el.getBoundingClientRect();
    if (rect.top > viewH * 0.92) {
      el.setAttribute('data-reveal', '');
      const siblingIdx = el.parentElement ? Array.from(el.parentElement.children).indexOf(el) : idx;
      el.style.transitionDelay = `${Math.min((siblingIdx % 4) * 55, 165)}ms`;
    }
  });

  const revealEls = Array.from(document.querySelectorAll('[data-reveal]'));
  const countEls = Array.from(document.querySelectorAll('[data-countup]'));

  const animateCount = (el) => {
    if (el.dataset.counted) return;
    el.dataset.counted = 'true';
    const target = parseInt(el.dataset.countup, 10);
    const suffix = el.dataset.suffix || '';
    const prefix = el.dataset.prefix || '';
    if (Number.isNaN(target)) return;

    const duration = 1100;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${prefix}${current.toLocaleString()}${suffix}`;
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* 5b. Cursor-Tracking Spotlight on Cards */
  if (window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.bento-card, .principle-glass, .prestige-card').forEach((card) => {
      card.addEventListener(
        'pointermove',
        (e) => {
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
          card.style.setProperty('--my', `${e.clientY - rect.top}px`);
        },
        { passive: true }
      );
    });
  }

  /* 5c. Dynamic Pass-Rate Progress Bars & Responsive Key-Value Tables */
  document.querySelectorAll('.data-table').forEach((table) => {
    if (table.querySelector('thead')) return;
    const rows = Array.from(table.querySelectorAll('tbody tr'));
    if (rows.length && rows.every((r) => r.children.length === 2 && r.children[0].tagName === 'TH')) {
      table.classList.add('data-table-kv');
    }
  });

  const passMeters = [];
  document.querySelectorAll('.data-table td .badge-success').forEach((badge) => {
    const raw = (badge.textContent || '').trim();
    const num = parseFloat(raw.replace('%', ''));
    if (Number.isNaN(num) || !raw.endsWith('%')) return;
    const wrap = document.createElement('div');
    wrap.className = 'pass-meter-wrap';
    wrap.style.setProperty('--pass-pct', `${Math.min(Math.max(num, 0), 100)}%`);
    const track = document.createElement('div');
    track.className = 'pass-meter-track';
    track.setAttribute('aria-hidden', 'true');
    const fill = document.createElement('div');
    fill.className = 'pass-meter-fill';
    track.appendChild(fill);
    badge.parentNode.insertBefore(wrap, badge);
    wrap.appendChild(badge);
    wrap.appendChild(track);
    passMeters.push(wrap);
  });

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            if (entry.target.classList.contains('pass-meter-wrap')) {
              entry.target.classList.add('is-filled');
            }
            if (entry.target.hasAttribute('data-countup')) animateCount(entry.target);
            entry.target.querySelectorAll('[data-countup]').forEach(animateCount);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    revealEls.forEach((el) => observer.observe(el));
    countEls.forEach((el) => observer.observe(el));
    passMeters.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
    countEls.forEach(animateCount);
    passMeters.forEach((el) => el.classList.add('is-filled'));
  }

  /* 5d. Disclosure Sidebar ScrollSpy */
  const tocLinks = Array.from(document.querySelectorAll('.disclosure-toc a[href^="#"]'));
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const sectionMap = new Map();
    tocLinks.forEach((link) => {
      const id = link.getAttribute('href').slice(1);
      const sec = document.getElementById(id);
      if (sec) sectionMap.set(sec, link);
      link.addEventListener('click', (e) => {
        if (!sec) return;
        e.preventDefault();
        sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
        tocLinks.forEach((l) => l.classList.toggle('is-active', l === link));
      });
    });

    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeLink = sectionMap.get(entry.target);
          if (activeLink) {
            tocLinks.forEach((l) => l.classList.toggle('is-active', l === activeLink));
            const tocList = activeLink.closest('ul');
            if (tocList && tocList.scrollWidth > tocList.clientWidth) {
              activeLink.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
            }
          }
        });
      },
      { rootMargin: '-25% 0px -60% 0px', threshold: 0 }
    );
    sectionMap.forEach((_, sec) => spyObserver.observe(sec));
  }

  /* 6. Faculty Category Filter & Live Search */
  const facultyRoot = document.querySelector('[data-faculty-root]');
  if (facultyRoot) {
    const cards = Array.from(facultyRoot.querySelectorAll('.faculty-card'));
    const tabBtns = Array.from(facultyRoot.querySelectorAll('[data-faculty-filter]'));
    const searchInput = facultyRoot.querySelector('[data-faculty-search]');
    const countEl = facultyRoot.querySelector('[data-faculty-count]');
    let activeGroup = 'all';

    const updateFaculty = () => {
      const q = (searchInput?.value || '').trim().toLowerCase();
      let visible = 0;
      cards.forEach((card) => {
        const group = card.dataset.group || '';
        const text = card.textContent.toLowerCase();
        const show = (activeGroup === 'all' || group === activeGroup) && (!q || text.includes(q));
        card.style.display = show ? '' : 'none';
        if (show) visible++;
      });
      if (countEl) countEl.textContent = `${visible} member${visible === 1 ? '' : 's'} shown`;
    };

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeGroup = btn.dataset.facultyFilter || 'all';
        tabBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        updateFaculty();
      });
    });

    searchInput?.addEventListener('input', updateFaculty);
    updateFaculty();
  }

  /* 7. Gallery & Documents Lightbox */
  const lightboxModal = document.querySelector('[data-lightbox-modal]');
  const galleryTriggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));

  galleryTriggers.forEach((trigger) => {
    const thumbImg = trigger.querySelector('img');
    if (!thumbImg) return;
    const markLoaded = () => trigger.classList.add('is-loaded');
    if (thumbImg.complete && thumbImg.naturalWidth > 0) {
      markLoaded();
    } else {
      thumbImg.addEventListener('load', markLoaded, { once: true });
      thumbImg.addEventListener('error', markLoaded, { once: true });
    }
  });

  if (lightboxModal && galleryTriggers.length) {
    const lbStage = lightboxModal.querySelector('.lightbox-stage');
    const lbImg = lightboxModal.querySelector('[data-lightbox-img]');
    const lbCaption = lightboxModal.querySelector('[data-lightbox-caption]');
    const lbCounter = lightboxModal.querySelector('[data-lightbox-counter]');
    let lbIndex = 0;
    let loadToken = 0;

    const supportsWebp = (() => {
      try {
        const canvas = document.createElement('canvas');
        return canvas.toDataURL('image/webp').indexOf('data:image/webp') === 0;
      } catch (_) {
        return false;
      }
    })();

    const resolveFullSrc = (item) => {
      if (!item) return '';
      return (supportsWebp && item.dataset.lightboxWebp) || item.dataset.lightboxSrc || '';
    };

    const preloadCache = new Set();
    const preloadSrc = (src) => {
      if (!src || preloadCache.has(src)) return;
      preloadCache.add(src);
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    };

    const preloadAt = (idx) => {
      const target = galleryTriggers[(idx + galleryTriggers.length) % galleryTriggers.length];
      preloadSrc(resolveFullSrc(target));
    };

    const openLightbox = (idx) => {
      lbIndex = (idx + galleryTriggers.length) % galleryTriggers.length;
      const item = galleryTriggers[lbIndex];
      const fullSrc = resolveFullSrc(item);
      const thumbImg = item.querySelector('img');
      const previewSrc = thumbImg?.currentSrc || thumbImg?.src || '';
      const token = ++loadToken;

      lbImg.decoding = 'async';
      lbImg.alt = item.dataset.lightboxTitle || 'Campus photograph';
      lbCaption.textContent = item.dataset.lightboxTitle || 'Campus Photo';
      lbCounter.textContent = `${lbIndex + 1} / ${galleryTriggers.length}`;

      lightboxModal.classList.add('is-open');
      document.body.style.overflow = 'hidden';

      if (preloadCache.has(fullSrc)) {
        lbStage?.classList.remove('is-loading');
        lbImg.src = fullSrc;
      } else {
        if (previewSrc) lbImg.src = previewSrc;
        lbStage?.classList.add('is-loading');

        const loader = new Image();
        loader.decoding = 'async';
        loader.onload = () => {
          preloadCache.add(fullSrc);
          if (token !== loadToken) return;
          lbImg.src = fullSrc;
          lbStage?.classList.remove('is-loading');
        };
        loader.onerror = () => {
          if (token !== loadToken) return;
          const fallback = item.dataset.lightboxSrc || fullSrc;
          if (lbImg.src !== fallback) lbImg.src = fallback;
          lbStage?.classList.remove('is-loading');
        };
        loader.src = fullSrc;
      }

      preloadAt(lbIndex + 1);
      preloadAt(lbIndex - 1);
    };

    const closeLightbox = () => {
      loadToken++;
      lbStage?.classList.remove('is-loading');
      lightboxModal.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    galleryTriggers.forEach((el, idx) => {
      const warm = () => preloadSrc(resolveFullSrc(el));
      el.addEventListener('pointerenter', warm, { once: true, passive: true });
      el.addEventListener('focusin', warm, { once: true });
      el.addEventListener('click', (e) => {
        e.preventDefault();
        openLightbox(idx);
      });
    });

    lightboxModal.querySelector('[data-lightbox-close]')?.addEventListener('click', closeLightbox);
    lightboxModal.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => openLightbox(lbIndex - 1));
    lightboxModal.querySelector('[data-lightbox-next]')?.addEventListener('click', () => openLightbox(lbIndex + 1));

    lightboxModal.addEventListener('click', (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });

    if (lbStage) {
      let lbTouchX = 0;
      lbStage.addEventListener(
        'touchstart',
        (e) => {
          lbTouchX = e.changedTouches[0]?.clientX || 0;
        },
        { passive: true }
      );
      lbStage.addEventListener(
        'touchend',
        (e) => {
          const dx = (e.changedTouches[0]?.clientX || 0) - lbTouchX;
          if (Math.abs(dx) > 45) openLightbox(dx < 0 ? lbIndex + 1 : lbIndex - 1);
        },
        { passive: true }
      );
    }

    document.addEventListener('keydown', (e) => {
      if (!lightboxModal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') openLightbox(lbIndex - 1);
      if (e.key === 'ArrowRight') openLightbox(lbIndex + 1);
    });
  }

  /* 7b. Floating Mobile Quick-Dock (<= 680px) */
  const normalizedPage = currentFile === 'index-2.html' ? 'index.html' : currentFile;
  const mobileDock = document.createElement('nav');
  mobileDock.className = 'mobile-dock';
  mobileDock.setAttribute('aria-label', 'Mobile quick navigation');
  mobileDock.innerHTML =
    `<a class="mobile-dock-item${normalizedPage === 'index.html' ? ' is-active' : ''}" href="index.html">` +
      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>` +
      `<span>Home</span>` +
    `</a>` +
    `<a class="mobile-dock-item${normalizedPage === 'about-college.html' || normalizedPage === 'principal.html' ? ' is-active' : ''}" href="about-college.html">` +
      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 21h18"/><path d="M5 21V7l8-4v18"/><path d="M19 21V11l-6-4"/></svg>` +
      `<span>About</span>` +
    `</a>` +
    `<a class="mobile-dock-item${normalizedPage === 'disclosure.html' ? ' is-active' : ''}" href="disclosure.html">` +
      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>` +
      `<span>Disclosure</span>` +
    `</a>` +
    `<a class="mobile-dock-item${normalizedPage === 'faculty.html' ? ' is-active' : ''}" href="faculty.html">` +
      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>` +
      `<span>Faculty</span>` +
    `</a>` +
    `<button class="mobile-dock-item" type="button" data-search-open aria-label="Search website">` +
      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>` +
      `<span>Search</span>` +
    `</button>`;
  document.body.appendChild(mobileDock);

  let lastDockScrollY = window.scrollY || 0;
  let dockTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (dockTicking) return;
      dockTicking = true;
      window.requestAnimationFrame(() => {
        dockTicking = false;
        const y = window.scrollY || 0;
        const dy = y - lastDockScrollY;
        const menuOpen = primaryNav?.classList.contains('is-open');
        const nearBottom = window.innerHeight + y >= document.documentElement.scrollHeight - 40;
        if (menuOpen) {
          mobileDock.classList.add('is-hidden');
        } else if (y < 90 || nearBottom || dy < -8) {
          mobileDock.classList.remove('is-hidden');
        } else if (y > 140 && dy > 10) {
          mobileDock.classList.add('is-hidden');
        }
        lastDockScrollY = y;
      });
    },
    { passive: true }
  );

  /* 8. Site-Wide Quick Search Modal */
  const SEARCH_INDEX = [
    { title: 'Home - Y.V. Rao Siddhartha College of Education', url: 'index.html', desc: 'Interactive overview, guiding principles, and quick portal navigation.' },
    { title: 'About College & Heritage (Est. 1983/1984)', url: 'about-college.html', desc: 'Siddhartha Academy history, inauguration by Prof. K. Rama Mohan Rao, Krishna University affiliation.' },
    { title: "Principal's Profile - Dr. S. Seshasree", url: 'principal.html', desc: 'Biography, 31+ years of teaching & research experience, Krishna University Board of Studies, publications.' },
    { title: 'Mandatory Disclosures (NCTE & Governance)', url: 'disclosure.html', desc: 'Institution address, Board of Governors, B.Ed. intake (100 seats), fee structure, eligibility, and facilities.' },
    { title: 'Faculty & Staff Directory (13 Members)', url: 'faculty.html', desc: 'Principal, B.Ed. faculty, and administrative/support staff profiles.' },
    { title: 'Campus Infrastructure & Laboratories', url: 'laboratories.html', desc: 'Computer lab, Library (8,221+ books), Educational Technology, Biological & Physical Science, Language, Social Studies, SUPW, Maths labs & Playground.' },
    { title: 'Photo Gallery', url: 'gallery.html', desc: 'Campus events, alumni meets, academic activities, and student cohorts.' },
    { title: 'University Examination Results', url: 'results.html', desc: 'Year-wise B.Ed. results table (94%-99% pass rate, 100% practicals) and Gold Medalists.' },
    { title: 'Students Data & NCTE Information', url: 'studentslist.html', desc: 'B.Ed. 2021-22, 2022-23, 2023-24 student lists (PDF) and NCTE official portal link.' },
    { title: 'Downloads & Approvals', url: 'download.html', desc: 'NCTE recognition orders, Krishna University affiliation letters, B.Ed./M.Ed. curriculum and academic calendars.' },
    { title: 'Contact Us & Campus Map', url: 'contact.html', desc: 'Door.No. 40-15/2-19, Fakirgudem, Nandamuri Road, M.G. Road, Vijayawada - 520010, phone 0866-2583313 / 8074468544, email yvraosiddhartha@gmail.com, inquiry form.' }
  ];

  const searchModal = document.querySelector('[data-search-modal]');
  const searchOpenBtns = document.querySelectorAll('[data-search-open]');
  if (searchModal && searchOpenBtns.length) {
    const searchField = searchModal.querySelector('[data-search-field]');
    const resultsBox = searchModal.querySelector('[data-search-results]');
    let selectedResultIdx = -1;

    searchOpenBtns.forEach((btn) => {
      if (btn.closest('.header-actions') && !btn.querySelector('.search-kbd')) {
        const kbd = document.createElement('kbd');
        kbd.className = 'search-kbd';
        kbd.textContent = 'Ctrl K';
        btn.appendChild(kbd);
      }
    });

    const escapeRegExp = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const highlightText = (text, q) => {
      if (!q) return text;
      const re = new RegExp(`(${escapeRegExp(q)})`, 'gi');
      return text.replace(re, '<mark class="search-hl">$1</mark>');
    };

    const updateSelectedResult = () => {
      const items = Array.from(resultsBox.querySelectorAll('.search-result-item'));
      items.forEach((el, i) => {
        const isSel = i === selectedResultIdx;
        el.classList.toggle('is-selected', isSel);
        if (isSel) el.scrollIntoView({ block: 'nearest' });
      });
    };

    const renderSearch = (query) => {
      const q = (query || '').trim();
      const ql = q.toLowerCase();
      const matches = !ql
        ? SEARCH_INDEX
        : SEARCH_INDEX.filter((item) => item.title.toLowerCase().includes(ql) || item.desc.toLowerCase().includes(ql));

      selectedResultIdx = matches.length ? 0 : -1;

      if (!matches.length) {
        resultsBox.innerHTML = '<p style="padding:1rem;text-align:center;margin:0;">No matching pages found. Try searching "B.Ed", "Faculty", "Fee", or "Library".</p>';
        return;
      }

      resultsBox.innerHTML = matches
        .map(
          (m, i) =>
            `<a class="search-result-item${i === 0 ? ' is-selected' : ''}" href="${m.url}"><strong>${highlightText(m.title, q)}</strong><span>${highlightText(m.desc, q)}</span></a>`
        )
        .join('');
    };

    const openSearch = () => {
      searchModal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      if (searchField) searchField.value = '';
      renderSearch('');
      window.setTimeout(() => searchField?.focus(), 60);
    };

    const closeSearch = () => {
      searchModal.classList.remove('is-open');
      document.body.style.overflow = '';
    };

    searchOpenBtns.forEach((btn) => btn.addEventListener('click', openSearch));
    searchModal.querySelector('[data-search-close]')?.addEventListener('click', closeSearch);
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) closeSearch();
    });
    searchField?.addEventListener('input', (e) => renderSearch(e.target.value));
    searchField?.addEventListener('keydown', (e) => {
      const items = Array.from(resultsBox.querySelectorAll('.search-result-item'));
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        selectedResultIdx = (selectedResultIdx + 1) % items.length;
        updateSelectedResult();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        selectedResultIdx = (selectedResultIdx - 1 + items.length) % items.length;
        updateSelectedResult();
      } else if (e.key === 'Enter' && selectedResultIdx >= 0 && items[selectedResultIdx]) {
        e.preventDefault();
        items[selectedResultIdx].click();
      }
    });
    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (searchModal.classList.contains('is-open')) closeSearch();
        else openSearch();
        return;
      }
      if (
        e.key === '/' &&
        !searchModal.classList.contains('is-open') &&
        !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')
      ) {
        e.preventDefault();
        openSearch();
        return;
      }
      if (e.key === 'Escape' && searchModal.classList.contains('is-open')) closeSearch();
    });
  }

  /* 9. Contact Form Client-Side Feedback */
  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    const feedback = contactForm.querySelector('[data-form-feedback]');
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (feedback) {
        feedback.classList.add('is-visible');
        feedback.textContent = 'Thank you for your message. For immediate assistance, please call 0866-2583313 or email yvraosiddhartha@gmail.com.';
      }
      contactForm.reset();
    });
  }

  /* 10. Back to Top */
  const backTopBtn = document.querySelector('[data-back-to-top]');
  if (backTopBtn) {
    window.addEventListener(
      'scroll',
      () => {
        backTopBtn.classList.toggle('is-visible', window.scrollY > 360);
      },
      { passive: true }
    );
    backTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
})();
