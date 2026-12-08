/* ==========================================================================
   INTERACTIVE ELEMENTS: BUTTONS, DAY/NIGHT, SECRET GARDEN, PARALLAX
   ========================================================================== */

class StoryInteractions {
  constructor(particles, config) {
    this.particles = particles;
    this.config = config;
    this.isNight = false;
    this.discoveredSet = new Set();
    this.totalDiscoverables = 6;
    this.toastTimer = null;
  }

  init() {
    this.bindMagicButtons();
    this.bindDayNightToggle();
    this.bindGardenInteractions();
    this.bindParallax();
  }

  /* ------------------------------------------------------------------------
     1. Button Ripple & Particle Burst
     ------------------------------------------------------------------------ */
  bindMagicButtons() {
    document.querySelectorAll('.magic-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const rect = btn.getBoundingClientRect();
        const ripple = document.createElement('span');
        ripple.className = 'btn-ripple';
        const size = Math.max(rect.width, rect.height);
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${(e.clientX || rect.left + rect.width / 2) - rect.left - size / 2}px`;
        ripple.style.top = `${(e.clientY || rect.top + rect.height / 2) - rect.top - size / 2}px`;
        btn.appendChild(ripple);
        setTimeout(() => ripple.remove(), 700);

        const cx = e.clientX || rect.left + rect.width / 2;
        const cy = e.clientY || rect.top + rect.height / 2;
        const burstType = btn.dataset.burst || 'petal';
        this.particles.burst(cx, cy, burstType, 22);
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Page 01: Cinematic Day / Night Toggle
     ------------------------------------------------------------------------ */
  bindDayNightToggle() {
    const toggleBtn = document.getElementById('day-night-toggle');
    const welcomeScene = document.getElementById('scene-1');
    if (!toggleBtn || !welcomeScene) return;

    toggleBtn.addEventListener('click', () => {
      this.isNight = !this.isNight;
      const label = toggleBtn.querySelector('.toggle-label');
      const icon = toggleBtn.querySelector('.toggle-icon');

      if (this.isNight) {
        welcomeScene.classList.remove('is-day');
        welcomeScene.classList.add('is-night');
        if (label) label.textContent = 'Night Mode';
        if (icon) icon.textContent = '🌙';
        this.particles.setMode('night');
        this.animateSkyToNight();
      } else {
        welcomeScene.classList.remove('is-night');
        welcomeScene.classList.add('is-day');
        if (label) label.textContent = 'Day Mode';
        if (icon) icon.textContent = '☀️';
        this.particles.setMode('day');
        this.animateSkyToDay();
      }
    });
  }

  animateSkyToNight() {
    if (typeof gsap === 'undefined') return;
    gsap.to('#p1-sky-night', { opacity: 1, duration: 1.5, ease: 'power2.inOut' });
    gsap.to('#p1-sun-group', { y: 230, opacity: 0, duration: 1.5, ease: 'power2.in' });
    gsap.to('#p1-moon-group', { y: 0, opacity: 1, duration: 1.6, ease: 'power2.out', delay: 0.2 });
    gsap.to('#p1-stars', { opacity: 1, duration: 1.8, delay: 0.3 });
    gsap.to('#p1-clouds', { opacity: 0.22, duration: 1.4 });
    gsap.to('#p1-castle-windows', { opacity: 1, duration: 1.2, delay: 0.4 });
    gsap.to('#p1-night-tint', { opacity: 0.42, duration: 1.5 });
  }

  animateSkyToDay() {
    if (typeof gsap === 'undefined') return;
    gsap.to('#p1-sky-night', { opacity: 0, duration: 1.5, ease: 'power2.inOut' });
    gsap.to('#p1-moon-group', { y: 180, opacity: 0, duration: 1.3, ease: 'power2.in' });
    gsap.to('#p1-sun-group', { y: 0, opacity: 1, duration: 1.6, ease: 'power2.out', delay: 0.2 });
    gsap.to('#p1-stars', { opacity: 0, duration: 1.0 });
    gsap.to('#p1-clouds', { opacity: 0.9, duration: 1.4 });
    gsap.to('#p1-castle-windows', { opacity: 0.15, duration: 1.1 });
    gsap.to('#p1-night-tint', { opacity: 0, duration: 1.5 });
  }

  /* ------------------------------------------------------------------------
     3. Page 02: Secret Garden Interactive Objects & Butterflies
     ------------------------------------------------------------------------ */
  bindGardenInteractions() {
    const gardenScene = document.getElementById('scene-2');
    if (!gardenScene) return;

    // Click anywhere in garden -> scatter petals
    gardenScene.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      this.particles.burst(e.clientX, e.clientY, 'petal', 10);
    });

    // Clickable blooming flowers
    document.querySelectorAll('.garden-flower').forEach((flower, idx) => {
      flower.addEventListener('click', (e) => {
        e.stopPropagation();
        const petals = flower.querySelectorAll('.petal-bloom');
        if (typeof gsap !== 'undefined') {
          gsap.fromTo(
            petals,
            { scale: 0.65, transformOrigin: 'center' },
            { scale: 1.22, duration: 0.65, stagger: 0.04, ease: 'back.out(2)' }
          );
          gsap.to(flower, {
            filter: 'drop-shadow(0 0 14px rgba(244, 143, 177, 0.95))',
            duration: 0.4,
          });
        }
        this.particles.burst(e.clientX, e.clientY, 'sparkle', 16);
        this.markDiscovered(`flower-${idx}`);
      });
    });

    // Clickable lanterns
    document.querySelectorAll('.garden-lantern').forEach((lantern, idx) => {
      lantern.addEventListener('click', (e) => {
        e.stopPropagation();
        const glow = lantern.querySelector('.lantern-glow');
        if (typeof gsap !== 'undefined' && glow) {
          gsap.to(glow, { opacity: 1, scale: 1.35, transformOrigin: 'center', duration: 0.5, ease: 'power2.out' });
        }
        this.particles.burst(e.clientX, e.clientY, 'sparkle', 20);
        this.markDiscovered(`lantern-${idx}`);
      });
    });

    // Hidden romantic message objects
    document.querySelectorAll('.hidden-keepsake').forEach((item, idx) => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        const messages = this.config?.garden?.hidden_messages || [
          'Every little corner of this garden holds a thought of you.',
        ];
        const msg = messages[idx % messages.length];
        this.showToast(msg);
        this.particles.burst(e.clientX, e.clientY, 'heart', 14);
        this.markDiscovered(`keepsake-${idx}`);
      });
    });

    // Curved butterfly flight paths
    this.initButterflyPaths();
  }

  initButterflyPaths() {
    if (typeof gsap === 'undefined' || typeof MotionPathPlugin === 'undefined') return;
    const butterflies = [
      {
        el: '#p2-butterfly-1',
        path: [
          { x: 0, y: 0 },
          { x: 110, y: -55 },
          { x: 220, y: 15 },
          { x: 130, y: 65 },
          { x: 0, y: 0 },
        ],
        duration: 11,
      },
      {
        el: '#p2-butterfly-2',
        path: [
          { x: 0, y: 0 },
          { x: -95, y: -45 },
          { x: -190, y: 20 },
          { x: -85, y: 70 },
          { x: 0, y: 0 },
        ],
        duration: 13,
      },
    ];

    butterflies.forEach((b) => {
      const node = document.querySelector(b.el);
      if (!node) return;
      const tween = gsap.to(node, {
        motionPath: { path: b.path, curviness: 1.6, autoRotate: false },
        duration: b.duration,
        repeat: -1,
        ease: 'sine.inOut',
      });

      node.addEventListener('mouseenter', () => {
        tween.timeScale(2.4);
      });
      node.addEventListener('mouseleave', () => {
        tween.timeScale(1);
      });
    });
  }

  markDiscovered(id) {
    this.discoveredSet.add(id);
    const count = Math.min(this.discoveredSet.size, this.totalDiscoverables);
    const label = document.getElementById('discovery-count');
    const fill = document.getElementById('discovery-bar-fill');
    if (label) label.textContent = `${count} / ${this.totalDiscoverables} Discovered`;
    if (fill) fill.style.width = `${(count / this.totalDiscoverables) * 100}%`;
  }

  showToast(message) {
    const toast = document.getElementById('romantic-toast');
    if (!toast) return;
    toast.textContent = `✨ "${message}"`;
    toast.classList.add('is-visible');
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 3600);
  }

  /* ------------------------------------------------------------------------
     4. Subtle Mouse / Touch Parallax
     ------------------------------------------------------------------------ */
  bindParallax() {
    const updateParallax = (clientX, clientY) => {
      if (typeof gsap === 'undefined') return;
      const nx = clientX / window.innerWidth - 0.5;
      const ny = clientY / window.innerHeight - 0.5;
      document.querySelectorAll('.scene.is-active .parallax-layer').forEach((layer) => {
        const depth = parseFloat(layer.dataset.depth || '12');
        gsap.to(layer, {
          x: nx * depth,
          y: ny * (depth * 0.65),
          duration: 0.9,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      });
    };

    window.addEventListener('mousemove', (e) => updateParallax(e.clientX, e.clientY));
    window.addEventListener(
      'touchmove',
      (e) => {
        if (e.touches[0]) updateParallax(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );
  }
}

window.StoryInteractions = StoryInteractions;
