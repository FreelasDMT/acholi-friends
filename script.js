/* ==========================================================================
   ACHOLI FRIENDS — Interactive Motion & UI Controller
   Libraries: Lenis + AOS + GSAP (ScrollTrigger) + Swiper.js
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. LENIS — Smooth Inertial Scrolling
     ------------------------------------------------------------------------ */
  let lenis = null;

  if (typeof Lenis !== 'undefined' && !prefersReducedMotion) {
    lenis = new Lenis({
      lerp: 0.085,
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.5,
    });

    if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
      });
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  /* ------------------------------------------------------------------------
     2. HEADER STATE & MOBILE DRAWER NAVIGATION
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  const updateHeaderState = () => {
    if (!header) return;
    if (window.scrollY > 24) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };

  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();

  const closeMobileMenu = () => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', 'false');
    mobileDrawer.classList.remove('is-open');
    if (lenis) lenis.start();
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeMobileMenu();
      } else {
        menuToggle.setAttribute('aria-expanded', 'true');
        mobileDrawer.classList.add('is-open');
        if (lenis) lenis.stop();
      }
    });
  }

  // Smooth anchor navigation with Lenis
  document.querySelectorAll('[data-scroll-to]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetSelector = anchor.getAttribute('data-scroll-to');
      const targetEl = targetSelector ? document.querySelector(targetSelector) : null;
      if (!targetEl) return;

      e.preventDefault();
      closeMobileMenu();

      if (lenis) {
        lenis.scrollTo(targetEl, {
          offset: -76,
          duration: 1.25,
          easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      } else {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ------------------------------------------------------------------------
     3. AOS — Animate On Scroll
     ------------------------------------------------------------------------ */
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 850,
      easing: 'ease-out-cubic',
      once: true,
      offset: 55,
      disable: prefersReducedMotion,
    });
  }

  /* ------------------------------------------------------------------------
     4. GSAP & SCROLLTRIGGER — Editorial Choreography
     ------------------------------------------------------------------------ */
  if (typeof gsap !== 'undefined') {
    if (typeof ScrollTrigger !== 'undefined') {
      gsap.registerPlugin(ScrollTrigger);
    }

    if (!prefersReducedMotion) {
      // Hero Entrance Timeline
      const heroTl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      heroTl
        .from('.hero-meta', {
          y: 14,
          autoAlpha: 0,
          duration: 0.7,
        })
        .from(
          '.hero-line',
          {
            yPercent: 112,
            duration: 1.05,
            stagger: 0.11,
            ease: 'power4.out',
          },
          '-=0.45'
        )
        .from(
          '.hero-fade',
          {
            y: 20,
            autoAlpha: 0,
            duration: 0.85,
            stagger: 0.1,
          },
          '-=0.65'
        )
        .from(
          '#hero-media .editorial-frame',
          {
            clipPath: 'inset(10% 0% 10% 0%)',
            autoAlpha: 0,
            duration: 1.2,
            ease: 'power3.inOut',
          },
          '-=1.05'
        );

      if (typeof ScrollTrigger !== 'undefined') {
        // Top reading progress indicator
        gsap.to('#scroll-progress', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.15,
          },
        });

        // Subtle vertical parallax on editorial photos
        document.querySelectorAll('[data-parallax]').forEach((img) => {
          const speed = parseFloat(img.getAttribute('data-parallax') || '0.07');
          gsap.fromTo(
            img,
            { yPercent: -speed * 45 },
            {
              yPercent: speed * 45,
              ease: 'none',
              scrollTrigger: {
                trigger: img.closest('.editorial-frame') || img,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        });

        // Continuous editorial marquee with subtle scroll velocity response
        const marqueeTrack = document.getElementById('marquee-track');
        if (marqueeTrack) {
          const marqueeTween = gsap.to(marqueeTrack, {
            xPercent: -50,
            repeat: -1,
            duration: 34,
            ease: 'none',
          });

          ScrollTrigger.create({
            onUpdate: (self) => {
              const velocityBoost = Math.min(Math.abs(self.getVelocity()) / 900, 2.5);
              gsap.to(marqueeTween, {
                timeScale: 1 + velocityBoost,
                duration: 0.25,
                overwrite: true,
                onComplete: () => {
                  gsap.to(marqueeTween, { timeScale: 1, duration: 0.8 });
                },
              });
            },
          });
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     5. SWIPER.JS — Touch & Drag Collection Carousel
     ------------------------------------------------------------------------ */
  const fractionEl = document.getElementById('swiper-fraction');

  const updateFraction = (swiperInstance) => {
    if (!fractionEl || !swiperInstance) return;
    const total = swiperInstance.slides.length;
    const current = Math.min(swiperInstance.activeIndex + 1, total);
    const pad = (n) => String(n).padStart(2, '0');
    fractionEl.innerHTML = `${pad(current)} <span class="text-terracotta">/</span> ${pad(total)}`;
  };

  if (typeof Swiper !== 'undefined') {
    new Swiper('#collection-swiper', {
      slidesPerView: 1.08,
      spaceBetween: 20,
      speed: 750,
      grabCursor: true,
      watchOverflow: true,
      preventClicks: false,
      preventClicksPropagation: false,
      noSwipingSelector: 'button, a',
      keyboard: {
        enabled: true,
        onlyInViewport: true,
      },
      navigation: {
        nextEl: '#swiper-next',
        prevEl: '#swiper-prev',
      },
      pagination: {
        el: '.acholi-progress',
        type: 'progressbar',
      },
      breakpoints: {
        680: {
          slidesPerView: 1.65,
          spaceBetween: 24,
        },
        1024: {
          slidesPerView: 2.25,
          spaceBetween: 28,
        },
        1280: {
          slidesPerView: 2.6,
          spaceBetween: 32,
        },
      },
      on: {
        init(swiperInstance) {
          updateFraction(swiperInstance);
        },
        slideChange(swiperInstance) {
          updateFraction(swiperInstance);
        },
      },
    });
  }

  /* ------------------------------------------------------------------------
     6. TOAST, CLIPBOARD RESERVATION & LIGHTBOX MODAL
     ------------------------------------------------------------------------ */
  const toast = document.getElementById('toast');
  const toastText = document.getElementById('toast-text');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('is-visible');
    }, 3800);
  };

  const copyToClipboard = async (text) => {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // Fallback below
      }
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      return true;
    } catch (_) {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  };

  const handleReserveClick = async (bagName) => {
    if (!bagName) return;
    const msg = `Olá! Quero reservar a peça "${bagName}" da Acholi Friends. Pode calcular o frete para o meu CEP?`;
    await copyToClipboard(msg);
    showToast(`"${bagName}" copiada. Cole a mensagem no Direct @dev.dm_05.`);
    setTimeout(() => {
      window.open('https://www.instagram.com/dev.dm_05', '_blank', 'noopener');
    }, 750);
  };

  document.querySelectorAll('.btn-quero').forEach((btn) => {
    btn.addEventListener('click', () => {
      const bagName = btn.getAttribute('data-bolsa');
      handleReserveClick(bagName);
    });
  });

  const copyHandleBtn = document.getElementById('copy-handle-btn');
  if (copyHandleBtn) {
    copyHandleBtn.addEventListener('click', async () => {
      await copyToClipboard('@dev.dm_05');
      showToast('Usuário @dev.dm_05 copiado para a área de transferência.');
    });
  }

  // Lightbox Modal for Closer Inspection
  const lightbox = document.getElementById('lightbox');
  const lightboxStage = document.getElementById('lightbox-stage');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxPrice = document.getElementById('lightbox-price');
  const lightboxDesc = document.getElementById('lightbox-desc');
  const lightboxReserve = document.getElementById('lightbox-reserve');
  const lightboxClose = document.getElementById('lightbox-close');
  let isLightboxZoomed = false;

  const resetLightboxZoom = () => {
    isLightboxZoomed = false;
    if (lightboxImg) {
      lightboxImg.style.transform = 'scale(1)';
      lightboxImg.style.transformOrigin = 'center center';
    }
    if (lightboxStage) {
      lightboxStage.classList.remove('cursor-zoom-out');
      lightboxStage.classList.add('cursor-zoom-in');
    }
  };

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    resetLightboxZoom();
    if (lenis) lenis.start();
  };

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-zoom');
    if (!btn || !lightbox) return;

    e.preventDefault();
    e.stopPropagation();

    const src = btn.getAttribute('data-zoom-src') || '';
    const title = btn.getAttribute('data-zoom-title') || '';
    const price = btn.getAttribute('data-zoom-price') || '';
    const desc = btn.getAttribute('data-zoom-desc') || '';

    resetLightboxZoom();

    if (lightboxImg) {
      lightboxImg.src = src;
      lightboxImg.alt = title;
    }
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxPrice) lightboxPrice.textContent = price;
    if (lightboxDesc) lightboxDesc.textContent = desc;
    if (lightboxReserve) lightboxReserve.setAttribute('data-bolsa', title);

    lightbox.classList.add('is-open');
    if (lenis) lenis.stop();
  });

  if (lightboxStage && lightboxImg) {
    const updateZoomOrigin = (e) => {
      const rect = lightboxStage.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      lightboxImg.style.transformOrigin = `${x}% ${y}%`;
    };

    lightboxStage.addEventListener('click', (e) => {
      isLightboxZoomed = !isLightboxZoomed;
      if (isLightboxZoomed) {
        updateZoomOrigin(e);
        lightboxImg.style.transform = 'scale(1.9)';
        lightboxStage.classList.remove('cursor-zoom-in');
        lightboxStage.classList.add('cursor-zoom-out');
      } else {
        resetLightboxZoom();
      }
    });

    lightboxStage.addEventListener('mousemove', (e) => {
      if (!isLightboxZoomed) return;
      updateZoomOrigin(e);
    });
  }

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeMobileMenu();
    }
  });

  // Refresh scroll triggers once fonts and images settle
  window.addEventListener('load', () => {
    if (typeof AOS !== 'undefined') AOS.refresh();
    if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
  });
});
