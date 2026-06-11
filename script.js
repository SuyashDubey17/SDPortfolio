/* ═══════════════════════════════════════════════════════════════
   script.js  —  Suyash Dubey Portfolio
   Premium interactions: typing, scroll reveal, canvas, tilt, form
═══════════════════════════════════════════════════════════════ */

'use strict';

/* ─── Utility ─────────────────────────────────────────────── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

/* ─── 1. NAV — scroll state + burger ──────────────────────── */
const nav = $('#nav');
const burger = $('#burger');
const mobileMenu = $('#mobileMenu');

window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

burger.addEventListener('click', () => {
  const open = burger.classList.toggle('open');
  mobileMenu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
});

$$('.mobile-link').forEach(link => {
  link.addEventListener('click', () => {
    burger.classList.remove('open');
    mobileMenu.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  });
});

/* ─── 2. TYPING EFFECT ────────────────────────────────────── */
(function initTyping() {
  const el = $('#typedText');
  if (!el) return;

  const phrases = [
    'fast web apps.',
    'computer vision.',
    'real-time systems.',
    'things that matter.',
    'scalable platforms.',
  ];

  let phraseIdx = 0, charIdx = 0, deleting = false;
  const PAUSE_AFTER_TYPE = 38;
  const TYPE_SPEED = 55;
  const DELETE_SPEED = 30;
  const PHRASE_PAUSE = 420;

  function tick() {
    const phrase = phrases[phraseIdx];

    if (!deleting) {
      charIdx++;
      el.textContent = phrase.slice(0, charIdx);

      if (charIdx === phrase.length) {
        deleting = true;
        setTimeout(tick, PAUSE_AFTER_TYPE * TYPE_SPEED);
        return;
      }
      setTimeout(tick, TYPE_SPEED);
    } else {
      charIdx--;
      el.textContent = phrase.slice(0, charIdx);

      if (charIdx === 0) {
        deleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        setTimeout(tick, PHRASE_PAUSE);
        return;
      }
      setTimeout(tick, DELETE_SPEED);
    }
  }

  setTimeout(tick, 800);
})();

/* ─── 3. HERO CANVAS — particle mesh ─────────────────────── */
(function initHeroCanvas() {
  const canvas = $('#heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles, animId;
  const COUNT = 70;
  const CONNECT_DIST = 140;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced) return;

  class Particle {
    constructor() { this.reset(true); }
    reset(initial) {
      this.x = Math.random() * W;
      this.y = initial ? Math.random() * H : H + 10;
      this.vx = (Math.random() - 0.5) * 0.35;
      this.vy = -(Math.random() * 0.3 + 0.1);
      this.r = Math.random() * 1.5 + 0.5;
      this.alpha = Math.random() * 0.5 + 0.2;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.y < -10 || this.x < -10 || this.x > W + 10) this.reset(false);
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(124,58,237,${this.alpha})`;
      ctx.fill();
    }
  }

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
    if (!particles) {
      particles = Array.from({ length: COUNT }, () => new Particle());
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < CONNECT_DIST) {
          const alpha = (1 - d / CONNECT_DIST) * 0.18;
          ctx.strokeStyle = `rgba(99,102,241,${alpha})`;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    particles.forEach(p => { p.update(); p.draw(); });
    animId = requestAnimationFrame(draw);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  draw();

  const observer = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { if (!animId) draw(); }
    else { cancelAnimationFrame(animId); animId = null; }
  }, { threshold: 0 });
  observer.observe(canvas);
})();

/* ─── 4. GESTURE CANVAS — animated hand skeleton demo ────── */
(function initGestureCanvas() {
  const canvas = $('#gestureCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, t = 0;

  function resize() {
    W = canvas.width  = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }

  const BASE = [
    [0.50, 0.90],[0.38, 0.76],[0.30, 0.62],[0.26, 0.50],[0.23, 0.40],
    [0.45, 0.55],[0.44, 0.38],[0.43, 0.26],[0.42, 0.16],
    [0.53, 0.54],[0.53, 0.36],[0.53, 0.24],[0.53, 0.14],
    [0.62, 0.55],[0.63, 0.38],[0.63, 0.27],[0.63, 0.17],
    [0.71, 0.60],[0.72, 0.46],[0.72, 0.36],[0.72, 0.28],
  ];

  const CONNECTIONS = [
    [0,1],[1,2],[2,3],[3,4],
    [0,5],[5,6],[6,7],[7,8],
    [5,9],[9,10],[10,11],[11,12],
    [9,13],[13,14],[14,15],[15,16],
    [13,17],[17,18],[18,19],[19,20],
    [0,17],
  ];

  const TIPS = [4, 8, 12, 16, 20];

  function wave(lm, t) {
    return lm.map(([x, y], i) => {
      const fingerPhase = Math.floor(i / 4) * 0.4;
      const dy = Math.sin(t * 1.2 + fingerPhase) * 0.03;
      const dx = Math.cos(t * 0.9 + fingerPhase) * 0.012;
      return [x + dx, y + dy];
    });
  }

  function drawFrame() {
    ctx.clearRect(0, 0, W, H);

    const pts = wave(BASE, t).map(([nx, ny]) => [nx * W, ny * H]);

    ctx.lineCap = 'round';
    CONNECTIONS.forEach(([a, b]) => {
      const grd = ctx.createLinearGradient(pts[a][0], pts[a][1], pts[b][0], pts[b][1]);
      grd.addColorStop(0, 'rgba(124,58,237,0.85)');
      grd.addColorStop(1, 'rgba(6,182,212,0.85)');
      ctx.strokeStyle = grd;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(pts[a][0], pts[a][1]);
      ctx.lineTo(pts[b][0], pts[b][1]);
      ctx.stroke();
    });

    pts.forEach(([x, y], i) => {
      const isTip = TIPS.includes(i);
      ctx.beginPath();
      ctx.arc(x, y, isTip ? 5 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = isTip ? 'rgba(6,182,212,0.95)' : 'rgba(155,89,245,0.9)';
      ctx.fill();

      if (isTip) {
        ctx.beginPath();
        ctx.arc(x, y, 9, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(6,182,212,0.25)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    ctx.font = `10px 'JetBrains Mono', monospace`;
    ctx.fillStyle = 'rgba(240,244,255,0.3)';
    ctx.fillText('30 FPS  ·  21 landmarks  ·  LIVE', 12, H - 12);

    t += 0.016;
    requestAnimationFrame(drawFrame);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();
  drawFrame();
})();

/* ─── 5. SKILL BAR ANIMATION ─────────────────────────────── */
(function initSkillBars() {
  const fills = $$('.skill-card__fill');
  if (!fills.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        el.style.width = el.dataset.width + '%';
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.3 });

  fills.forEach(f => observer.observe(f));
})();

/* ─── 6. SCROLL REVEAL ────────────────────────────────────── */
(function initScrollReveal() {
  const targets = $$(
    '.skill-card, .project-card, .featured__card, ' +
    '.about__grid, .contact__inner, .section__header'
  );

  targets.forEach((el, i) => {
    if (!el.classList.contains('reveal')) {
      el.classList.add('reveal');
      el.style.transitionDelay = `${(i % 4) * 60}ms`;
    }
  });

  const all = $$('.reveal');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  all.forEach(el => observer.observe(el));
})();

/* ─── 7. TIMELINE REVEAL ─────────────────────────────────── */
(function initTimeline() {
  const items = $$('.timeline__item');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  items.forEach((item, i) => {
    item.style.transitionDelay = `${i * 80}ms`;
    observer.observe(item);
  });
})();

/* ─── 8. CARD TILT ────────────────────────────────────────── */
(function initCardTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if ('ontouchstart' in window) return;

  const TILT = 7;

  function applyTilt(card) {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const rx = clamp((e.clientY - cy) / (rect.height / 2), -1, 1);
      const ry = clamp((e.clientX - cx) / (rect.width / 2), -1, 1);
      card.style.transform = `perspective(800px) rotateX(${-rx * TILT}deg) rotateY(${ry * TILT}deg) translateY(-6px)`;
      card.style.transition = 'transform 0.08s linear';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.4s cubic-bezier(0.4,0,0.2,1)';
    });
  }

  $$('.project-card, .skill-card, .timeline__card').forEach(applyTilt);
})();

/* ─── 9. CONTACT FORM ─────────────────────────────────────── */
(function initContactForm() {
  const btn  = $('#contactSubmit');
  const note = $('#contactNote');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const nameEl  = $('#contactName');
    const emailEl = $('#contactEmail');
    const msgEl   = $('#contactMsg');

    if (!nameEl?.value.trim() || !emailEl?.value.trim() || !msgEl?.value.trim()) {
      note.textContent = '✦ Please fill in all fields.';
      note.style.color = 'var(--violet-soft)';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Sending…';

    // Open Gmail compose with pre-filled fields
    const subject = encodeURIComponent('Portfolio Inquiry from ' + nameEl.value.trim());
    const body = encodeURIComponent(
      'Name: ' + nameEl.value.trim() + '\n' +
      'Email: ' + emailEl.value.trim() + '\n\n' +
      msgEl.value.trim()
    );
    window.open(
      `https://mail.google.com/mail/?view=cm&to=suyashdubey2217@gmail.com&su=${subject}&body=${body}`,
      '_blank'
    );

    setTimeout(() => {
      note.textContent = '✦ Opening Gmail — thanks for reaching out!';
      note.style.color = 'var(--cyan)';
      btn.textContent = 'Send Message';
      btn.disabled = false;
      nameEl.value = emailEl.value = msgEl.value = '';
    }, 600);
  });
})();

/* ─── 10. SMOOTH ACTIVE NAV LINK ─────────────────────────── */
(function initActiveNav() {
  const sections = $$('section[id]');
  const links = $$('.nav__links a');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        links.forEach(a => {
          a.classList.toggle('nav__link--active', a.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
})();

/* ─── 11. CURSOR GLOW (desktop only) ─────────────────────── */
(function initCursorGlow() {
  if ('ontouchstart' in window) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const glow = document.createElement('div');
  glow.className = 'cursor-glow';
  document.body.appendChild(glow);

  let mx = -200, my = -200, cx = -200, cy = -200;

  document.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; }, { passive: true });

  function animate() {
    cx += (mx - cx) * 0.08;
    cy += (my - cy) * 0.08;
    glow.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
    requestAnimationFrame(animate);
  }
  animate();
})();

/* ─── 12. FOOTER YEAR ─────────────────────────────────────── */
(function updateYear() {
  const el = $('.footer__copy');
  if (el) el.innerHTML = el.innerHTML.replace('2025', new Date().getFullYear());
})();
function openMail() {
  window.open(
    "https://mail.google.com/mail/?view=cm&fs=1&to=suyashdubey2217@gmail.com&su=Opportunity&body=Hi Suyash,",
    "_blank"
  );
}
