(() => {
  'use strict';

  /* ============ CONFIG ============ */
  const PHONE = '923296111161'; // WhatsApp international format, no +, no spaces
  const DEFAULT_MSG = "Hi Hunger Time! I'd like to place an order 🍔🔥";
  const waLink = (msg) => `https://wa.me/${PHONE}?text=${encodeURIComponent(msg)}`;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ============ WIRE UP ALL WHATSAPP LINKS ============ */
  document.querySelectorAll('#navCta,#navCtaMobile,#heroCta,#visitCta,#finalCta,#footerWa,#menuCta')
    .forEach(el => el.href = waLink(DEFAULT_MSG));

  document.querySelectorAll('[data-wa-item]').forEach(el => {
    const item = el.getAttribute('data-wa-item');
    el.href = waLink(`Hi Hunger Time! I'd like to order some ${item} 🔥`);
  });

  document.getElementById('fab').href = waLink(DEFAULT_MSG);

  document.getElementById('year').textContent = new Date().getFullYear();

  /* ============ NAV: scroll state + mobile menu ============ */
  const nav = document.getElementById('nav');
  const onScroll = () => {
    nav.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const burger = document.getElementById('burger');
  const navMobile = document.getElementById('navMobile');
  burger.addEventListener('click', () => {
    const open = navMobile.classList.toggle('is-open');
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', open);
  });
  navMobile.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    navMobile.classList.remove('is-open');
    burger.classList.remove('is-open');
    burger.setAttribute('aria-expanded', false);
  }));

  /* ============ HERO reveal-on-load ============ */
  const hero = document.querySelector('.hero');
  requestAnimationFrame(() => setTimeout(() => hero.classList.add('is-ready'), 120));

  /* ============ SCROLL REVEAL ============ */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  /* ============ COUNT-UP NUMBERS ============ */
  const counters = document.querySelectorAll('[data-count]');
  const animateCount = (el) => {
    const target = parseFloat(el.getAttribute('data-count'));
    const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = target * eased;
      el.textContent = decimals ? val.toFixed(decimals) : Math.round(val);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = decimals ? target.toFixed(decimals) : target;
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window) {
    const countIo = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countIo.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(el => countIo.observe(el));
  } else {
    counters.forEach(animateCount);
  }

  /* ============ TICKET TILT ============ */
  if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.ticket').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `translateY(-8px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  /* ============ EMBER PARTICLE CANVAS ============ */
  function initEmbers(canvasId, density) {
    const canvas = document.getElementById(canvasId);
    if (!canvas || reducedMotion) return;
    const ctx = canvas.getContext('2d');
    let w, h, particles, dpr;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.offsetWidth; h = canvas.offsetHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function makeParticle() {
      return {
        x: Math.random() * w,
        y: h + Math.random() * 60,
        r: 1 + Math.random() * 2.4,
        speed: 0.25 + Math.random() * 0.7,
        drift: (Math.random() - 0.5) * 0.6,
        life: 0,
        maxLife: 260 + Math.random() * 260,
        hue: Math.random() > 0.5 ? '255,138,61' : '255,90,31',
        flicker: Math.random() * Math.PI * 2,
      };
    }

    function init() {
      resize();
      const count = Math.round((w * h) / 18000 * density);
      particles = Array.from({ length: Math.max(18, count) }, () => {
        const p = makeParticle();
        p.y = Math.random() * h;
        p.life = Math.random() * p.maxLife;
        return p;
      });
    }

    function tick() {
      ctx.clearRect(0, 0, w, h);
      particles.forEach(p => {
        p.y -= p.speed;
        p.x += Math.sin((p.life + p.flicker) * 0.02) * p.drift * 0.6;
        p.life += 1;
        const lifeRatio = p.life / p.maxLife;
        const fade = lifeRatio < 0.15 ? lifeRatio / 0.15 : lifeRatio > 0.8 ? (1 - lifeRatio) / 0.2 : 1;
        const alpha = Math.max(0, fade) * 0.85;

        ctx.beginPath();
        const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3.2);
        grad.addColorStop(0, `rgba(${p.hue},${alpha})`);
        grad.addColorStop(1, `rgba(${p.hue},0)`);
        ctx.fillStyle = grad;
        ctx.arc(p.x, p.y, p.r * 3.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = `rgba(255,225,190,${alpha})`;
        ctx.arc(p.x, p.y, p.r * 0.5, 0, Math.PI * 2);
        ctx.fill();

        if (p.life >= p.maxLife || p.y < -20) {
          Object.assign(p, makeParticle());
        }
      });
      raf = requestAnimationFrame(tick);
    }

    let raf;
    init();
    tick();

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(init, 200);
    });

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else { raf = requestAnimationFrame(tick); }
    });
  }

  initEmbers('embers', 1);
  initEmbers('embers2', 0.7);

})();
