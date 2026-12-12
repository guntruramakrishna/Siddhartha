/* ==========================================================================
   Y.V. Rao Siddhartha College of Education - Dynamic Interactive Behaviour
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Mobile Navigation Drawer & Dropdowns */
  const navToggle = document.querySelector('[data-nav-toggle]');
  const primaryNav = document.querySelector('[data-primary-nav]');
  const closeDrawer = () => {
    if (!primaryNav || !navToggle) return;
    primaryNav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  if (navToggle && primaryNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    primaryNav.querySelectorAll('a[href]:not([data-dropdown-trigger])').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
  }

  document.querySelectorAll('[data-dropdown-trigger]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      if (window.innerWidth <= 1140 || trigger.getAttribute('href') === '#') {
        e.preventDefault();
        const item = trigger.closest('.nav-item');
        const expanded = item.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', String(expanded));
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
    const slides = Array.from(carousel.querySelectorAll('.hero-bg-slide'));
    const thumbs = Array.from(carousel.querySelectorAll('[data-stage-thumb]'));
    const prevBtn = carousel.querySelector('[data-carousel-prev]');
    const nextBtn = carousel.querySelector('[data-carousel-next]');
    const titleEl = carousel.querySelector('[data-stage-title]');
    const subEl = carousel.querySelector('[data-stage-sub]');
    let index = 0;
    let timer = null;

    const showSlide = (nextIdx) => {
      if (!slides.length) return;
      index = (nextIdx + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle('is-active', i === index));
      thumbs.forEach((t, i) => {
        t.classList.toggle('is-active', i === index);
        t.setAttribute('aria-selected', String(i === index));
      });
      const active = slides[index];
      if (titleEl && active?.dataset.title) titleEl.textContent = active.dataset.title;
      if (subEl && active?.dataset.sub) subEl.textContent = active.dataset.sub;
    };

    const stopTimer = () => {
      if (timer) window.clearInterval(timer);
    };

    const startTimer = () => {
      stopTimer();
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

    carousel.addEventListener('mouseenter', stopTimer);
    carousel.addEventListener('mouseleave', startTimer);
    startTimer();
  }

  /* 4. Interactive Tabbed College Showcase (Home Page) */
  const showcaseRoot = document.querySelector('[data-showcase-root]');
  if (showcaseRoot) {
    const tabBtns = Array.from(showcaseRoot.querySelectorAll('[data-showcase-tab]'));
    const panels = Array.from(showcaseRoot.querySelectorAll('[data-showcase-panel]'));

    tabBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.showcaseTab;
        tabBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        panels.forEach((p) => {
          p.classList.toggle('is-active', p.dataset.showcasePanel === target);
        });
      });
    });
  }

  /* 5. Scroll Reveal Animations & Animated Count-Up Metrics */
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

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            if (entry.target.hasAttribute('data-countup')) animateCount(entry.target);
            entry.target.querySelectorAll('[data-countup]').forEach(animateCount);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );
    revealEls.forEach((el) => observer.observe(el));
    countEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-revealed'));
    countEls.forEach(animateCount);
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

    document.addEventListener('keydown', (e) => {
      if (!lightboxModal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') openLightbox(lbIndex - 1);
      if (e.key === 'ArrowRight') openLightbox(lbIndex + 1);
    });
  }

  /* 8. Site-Wide Quick Search Modal */
  const SEARCH_INDEX = [
    { title: 'Home - Y.V. Rao Siddhartha College of Education', url: 'index.html', desc: 'Interactive overview, guiding principles, and quick portal navigation.' },
    { title: 'About College & Heritage (Est. 1983/1984)', url: 'about-college.html', desc: 'Siddhartha Academy history, inauguration by Prof. K. Rama Mohan Rao, NCTE & Krishna University affiliation.' },
    { title: "Principal's Profile - Dr. S. Seshasree", url: 'principal.html', desc: 'Biography, 31+ years of teaching & research experience, Krishna University Board of Studies, publications.' },
    { title: 'Mandatory Disclosures (NCTE & Governance)', url: 'disclosure.html', desc: 'Institution address, Board of Governors, B.Ed. intake (100 seats), fee structure, eligibility, and facilities.' },
    { title: 'Faculty & Staff Directory (30 Members)', url: 'faculty.html', desc: 'Principal, B.Ed. faculty, M.Ed. faculty, and administrative/support staff profiles.' },
    { title: 'Campus Infrastructure & Laboratories', url: 'laboratories.html', desc: 'Computer lab, Library (8,221+ books), Educational Technology, Biological & Physical Science, Language, Social Studies, SUPW, Maths labs & Playground.' },
    { title: 'Photo Gallery', url: 'gallery.html', desc: 'Campus events, alumni meets, academic activities, and student cohorts.' },
    { title: 'University Examination Results', url: 'results.html', desc: 'Year-wise B.Ed. results table (94%-99% pass rate, 100% practicals) and Gold Medalists.' },
    { title: 'Students Data & NCTE Information', url: 'studentslist.html', desc: 'B.Ed. 2021-22, 2022-23, 2023-24 student lists (PDF) and NCTE official portal link.' },
    { title: 'Downloads & Approvals', url: 'download.html', desc: 'NCTE recognition orders, Krishna University affiliation letters, B.Ed./M.Ed. curriculum and academic calendars.' },
    { title: 'Contact Us & Campus Map', url: 'contact.html', desc: 'Kanuru, Vijayawada - 520007, phone 0866-2583313 / 8074468544, email yvraosiddhartha@gmail.com, inquiry form.' }
  ];

  const searchModal = document.querySelector('[data-search-modal]');
  const searchOpenBtns = document.querySelectorAll('[data-search-open]');
  if (searchModal && searchOpenBtns.length) {
    const searchField = searchModal.querySelector('[data-search-field]');
    const resultsBox = searchModal.querySelector('[data-search-results]');

    const renderSearch = (query) => {
      const q = (query || '').trim().toLowerCase();
      const matches = !q
        ? SEARCH_INDEX
        : SEARCH_INDEX.filter((item) => item.title.toLowerCase().includes(q) || item.desc.toLowerCase().includes(q));

      if (!matches.length) {
        resultsBox.innerHTML = '<p style="padding:1rem;text-align:center;margin:0;">No matching pages found. Try searching "B.Ed", "Faculty", "Fee", or "Library".</p>';
        return;
      }

      resultsBox.innerHTML = matches
        .map((m) => `<a class="search-result-item" href="${m.url}"><strong>${m.title}</strong><span>${m.desc}</span></a>`)
        .join('');
    };

    const openSearch = () => {
      searchModal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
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
    document.addEventListener('keydown', (e) => {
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
