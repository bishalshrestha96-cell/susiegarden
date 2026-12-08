/* ==========================================================================
   SCENE MANAGER & CHOREOGRAPHED GSAP TIMELINES
   ========================================================================== */

class SceneManager {
  constructor(particles, interactions) {
    this.particles = particles;
    this.interactions = interactions;
    this.currentSceneId = 'scene-1';
    this.isTransitioning = false;
    this.activeTimelines = [];
  }

  registerTimeline(tl) {
    this.activeTimelines.push(tl);
    return tl;
  }

  clearTimelines() {
    this.activeTimelines.forEach((tl) => tl && tl.kill());
    this.activeTimelines = [];
  }

  updateChapterBadge(label) {
    const badge = document.getElementById('chapter-label');
    if (badge) badge.textContent = label;
  }

  /* ------------------------------------------------------------------------
     Varied Scene Transitions
     ------------------------------------------------------------------------ */
  goTo(targetId, style = 'flare') {
    if (this.isTransitioning || targetId === this.currentSceneId) return;
    const currentEl = document.getElementById(this.currentSceneId);
    const targetEl = document.getElementById(targetId);
    if (!currentEl || !targetEl) return;

    this.isTransitioning = true;
    this.clearTimelines();

    const finishSwap = () => {
      currentEl.classList.remove('is-active');
      currentEl.style.display = 'none';
      targetEl.style.display = 'block';
      targetEl.classList.add('is-active');
      this.currentSceneId = targetId;
      this.onEnterScene(targetId);
    };

    if (typeof gsap === 'undefined') {
      finishSwap();
      this.isTransitioning = false;
      return;
    }

    const veil = document.getElementById('scene-transition-veil');

    if (style === 'camera-zoom') {
      const tl = gsap.timeline({
        onComplete: () => {
          this.isTransitioning = false;
        },
      });
      tl.to(currentEl, { scale: 1.12, filter: 'blur(6px)', opacity: 0, duration: 0.9, ease: 'power2.inOut' })
        .add(() => {
          gsap.set(currentEl, { clearProps: 'scale,filter' });
          finishSwap();
        })
        .fromTo(targetEl, { opacity: 0, scale: 1.05 }, { opacity: 1, scale: 1, duration: 0.95, ease: 'power2.out' });
    } else if (style === 'nightfall') {
      const tl = gsap.timeline({
        onComplete: () => {
          this.isTransitioning = false;
        },
      });
      tl.to(veil, { opacity: 0.95, duration: 0.75, ease: 'power2.inOut' })
        .add(finishSwap)
        .fromTo(targetEl, { opacity: 0 }, { opacity: 1, duration: 0.7 })
        .to(veil, { opacity: 0, duration: 0.9, ease: 'power2.out' });
    } else {
      // Soft light flare + crossfade
      const tl = gsap.timeline({
        onComplete: () => {
          this.isTransitioning = false;
        },
      });
      tl.to(veil, { opacity: 0.78, duration: 0.55, ease: 'sine.inOut' })
        .to(currentEl, { opacity: 0, duration: 0.45 }, '<')
        .add(finishSwap)
        .fromTo(targetEl, { opacity: 0, scale: 0.98 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'power2.out' })
        .to(veil, { opacity: 0, duration: 0.7, ease: 'sine.out' }, '<0.1');
    }
  }

  onEnterScene(sceneId) {
    if (sceneId === 'scene-1') {
      this.updateChapterBadge('Chapter I · Daylight & Starlight');
      this.particles.setMode(this.interactions.isNight ? 'night' : 'day');
      this.playWelcomeEntrance();
    } else if (sceneId === 'scene-2') {
      this.updateChapterBadge('Chapter II · The Secret Garden');
      this.particles.setMode('garden');
      this.playGardenEntrance();
    } else if (sceneId === 'scene-3') {
      this.updateChapterBadge('Chapter III · A Flower for You');
      this.particles.setMode('flower');
      this.playFlowerCharacterSequence();
    } else if (sceneId === 'scene-4') {
      this.updateChapterBadge('Chapter IV · One Little Question');
      this.particles.setMode('question');
      this.playQuestionSequence();
    } else if (sceneId === 'scene-5-yes') {
      this.updateChapterBadge('Chapter V · Under the Stars');
      this.particles.setMode('ending-yes');
      this.playYesEndingSequence();
    } else if (sceneId === 'scene-5-no') {
      this.updateChapterBadge('Chapter V · Sweet Dreams');
      this.particles.setMode('ending-no');
      this.playNoEndingSequence();
    }
  }

  /* ------------------------------------------------------------------------
     Scene 01 Entrance
     ------------------------------------------------------------------------ */
  playWelcomeEntrance() {
    if (typeof gsap === 'undefined') return;
    const tl = this.registerTimeline(gsap.timeline());
    tl.fromTo(
      '#scene-1 .editorial-card',
      { y: 26, opacity: 0 },
      { y: 0, opacity: 1, duration: 1.0, ease: 'power3.out' }
    );
  }

  /* ------------------------------------------------------------------------
     Scene 02 Entrance & Continue Sequence
     ------------------------------------------------------------------------ */
  playGardenEntrance() {
    if (typeof gsap === 'undefined') return;
    const tl = this.registerTimeline(gsap.timeline());
    tl.fromTo(
      '#scene-2 .garden-header',
      { y: -20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out' }
    );
  }

  playGardenContinueToFlower() {
    if (typeof gsap === 'undefined') {
      this.goTo('scene-3', 'camera-zoom');
      return;
    }
    const tl = this.registerTimeline(gsap.timeline());
    // Sequentially illuminate lanterns & bloom pathway flowers
    tl.to('.garden-lantern .lantern-glow', {
      opacity: 1,
      scale: 1.4,
      transformOrigin: 'center',
      duration: 0.4,
      stagger: 0.14,
      ease: 'power2.out',
    })
      .to(
        '.garden-flower .petal-bloom',
        {
          scale: 1.25,
          transformOrigin: 'center',
          duration: 0.45,
          stagger: 0.1,
          ease: 'back.out(1.8)',
        },
        '<0.15'
      )
      .add(() => {
        this.particles.burst(window.innerWidth * 0.5, window.innerHeight * 0.65, 'petal', 28);
        this.goTo('scene-3', 'camera-zoom');
      });
  }

  /* ------------------------------------------------------------------------
     Scene 03: Original SVG Character Choreography
     ------------------------------------------------------------------------ */
  playFlowerCharacterSequence() {
    const ctaBtn = document.getElementById('p3-next-wrap');
    if (ctaBtn) ctaBtn.classList.remove('is-ready');

    if (typeof gsap === 'undefined') {
      if (ctaBtn) {
        ctaBtn.style.opacity = '1';
        ctaBtn.classList.add('is-ready');
      }
      return;
    }

    // Reset character state
    gsap.set('#p3-boy-group', { x: -340, y: 0, scale: 1, opacity: 1 });
    gsap.set('#p3-boy-leg-l, #p3-boy-leg-r, #p3-boy-arm-l, #p3-boy-arm-r', { rotation: 0 });
    gsap.set('#p3-rose-presented', { opacity: 0, scale: 0.5, x: -18, y: 10 });
    gsap.set('#p3-rose-hidden', { opacity: 1 });
    gsap.set('#p3-boy-blush', { opacity: 0.28 });
    gsap.set('#p3-boy-eyelids', { scaleY: 0, transformOrigin: 'center top' });
    gsap.set('#p3-spotlight', { opacity: 0.25 });
    gsap.set('#p3-dialogue-1, #p3-dialogue-2', { opacity: 0, y: 12 });
    gsap.set('#p3-next-wrap', { opacity: 0, y: 16 });
    gsap.set('#p3-stage-svg', { scale: 1, transformOrigin: '50% 62%' });

    const master = this.registerTimeline(gsap.timeline());

    // 1. Spotlight illuminates pathway
    master.to('#p3-spotlight', { opacity: 0.92, duration: 1.0, ease: 'power2.out' });

    // 2. Walk cycle while entering from the left
    const walkCycle = gsap.timeline({ repeat: 5, yoyo: true });
    walkCycle
      .to('#p3-boy-leg-l', { rotation: 16, transformOrigin: 'top center', duration: 0.28, ease: 'sine.inOut' }, 0)
      .to('#p3-boy-leg-r', { rotation: -16, transformOrigin: 'top center', duration: 0.28, ease: 'sine.inOut' }, 0)
      .to('#p3-boy-arm-l', { rotation: -12, transformOrigin: 'top center', duration: 0.28, ease: 'sine.inOut' }, 0)
      .to('#p3-boy-group', { y: -5, duration: 0.14, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0);

    master
      .to('#p3-boy-group', { x: 0, duration: 2.9, ease: 'power1.out' }, '<0.2')
      .add(walkCycle, '<');

    // 3. Settle stance, blink twice, look slightly nervous
    master
      .to('#p3-boy-leg-l, #p3-boy-leg-r, #p3-boy-arm-l', { rotation: 0, duration: 0.35 })
      .to('#p3-dialogue-1', { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out' })
      .to('#p3-boy-eyelids', { scaleY: 1, duration: 0.08, yoyo: true, repeat: 1 })
      .to('#p3-boy-blush', { opacity: 0.75, duration: 0.6 }, '<')
      .to('#p3-boy-head', { rotation: -4, transformOrigin: 'bottom center', duration: 0.45, yoyo: true, repeat: 1 })
      .to('#p3-dialogue-2', { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out' }, '-=0.3')
      .to('#p3-boy-eyelids', { scaleY: 1, duration: 0.08, yoyo: true, repeat: 1, delay: 0.3 });

    // 4. Smile & gently bring the pink rose forward + bloom petals + subtle camera zoom
    master
      .to('#p3-boy-arm-r', { rotation: -38, transformOrigin: 'top center', duration: 0.8, ease: 'power2.inOut' })
      .to('#p3-rose-hidden', { opacity: 0, duration: 0.25 }, '<0.2')
      .to('#p3-rose-presented', { opacity: 1, scale: 1.05, x: 0, y: 0, duration: 0.85, ease: 'back.out(1.7)' }, '<0.25')
      .to('#p3-rose-petals', { scale: 1.24, transformOrigin: 'center', duration: 0.75, ease: 'elastic.out(1, 0.5)' }, '<0.3')
      .to('#p3-stage-svg', { scale: 1.06, duration: 1.5, ease: 'power1.inOut' }, '<')
      .add(() => {
        this.particles.burst(window.innerWidth * 0.52, window.innerHeight * 0.58, 'petal', 20);
      })
      .to('#p3-next-wrap', {
        opacity: 1,
        y: 0,
        duration: 0.7,
        ease: 'power2.out',
        onComplete: () => {
          if (ctaBtn) ctaBtn.classList.add('is-ready');
        },
      });
  }

  /* ------------------------------------------------------------------------
     Scene 04: Arch Blooms & Word-by-Word Question
     ------------------------------------------------------------------------ */
  playQuestionSequence() {
    if (typeof gsap === 'undefined') return;
    gsap.set('.question-word', { opacity: 0, y: 18 });
    gsap.set('#p4-choices', { opacity: 0, y: 20 });

    const tl = this.registerTimeline(gsap.timeline());
    tl.fromTo(
      '.p4-arch-flower',
      { scale: 0.4, opacity: 0.4, transformOrigin: 'center' },
      { scale: 1.1, opacity: 1, duration: 0.65, stagger: 0.1, ease: 'back.out(1.8)' }
    )
      .to('.question-word', {
        opacity: 1,
        y: 0,
        duration: 0.55,
        stagger: 0.16,
        ease: 'power3.out',
      })
      .to('#p4-choices', { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, '-=0.1');
  }

  /* ------------------------------------------------------------------------
     Scene 05A: YES Romantic Night Ending
     ------------------------------------------------------------------------ */
  playYesEndingSequence() {
    if (typeof gsap === 'undefined') return;
    gsap.set('#p5a-sky-night', { opacity: 0 });
    gsap.set('#p5a-moon', { y: 140, opacity: 0 });
    gsap.set('#p5a-stars', { opacity: 0 });
    gsap.set('#p5a-headline, #p5a-subtitle', { opacity: 0, y: 16 });
    gsap.set('#p5a-actions', { opacity: 0, y: 18 });
    gsap.set('#p5a-stage-svg', { scale: 1, transformOrigin: '50% 65%' });

    const tl = this.registerTimeline(gsap.timeline());
    tl.to('#p5a-sky-night', { opacity: 1, duration: 1.8, ease: 'power2.inOut' })
      .to('#p5a-moon', { y: 0, opacity: 1, duration: 1.7, ease: 'power2.out' }, '<0.2')
      .to('#p5a-stars', { opacity: 1, duration: 1.6 }, '<0.3')
      .to('#p5a-stage-svg', { scale: 1.05, duration: 4, ease: 'sine.inOut' }, '<')
      .to('#p5a-headline', { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' }, '-=2.6')
      .to('#p5a-subtitle', { opacity: 1, y: 0, duration: 0.9, ease: 'power2.out' }, '-=1.9')
      .to('#p5a-actions', { opacity: 1, y: 0, duration: 0.75, ease: 'power2.out' }, '-=1.2');

    // Gentle breathing for boy holding flower to heart
    gsap.to('#p5a-boy-group', {
      y: -4,
      duration: 2.6,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }

  /* ------------------------------------------------------------------------
     Scene 05B: NO Funny & Cosy Sleeping Ending
     ------------------------------------------------------------------------ */
  playNoEndingSequence() {
    if (typeof gsap === 'undefined') return;
    // Phase 1: Garden reaction visible; Phase 2: Bedroom cosy scene
    gsap.set('#p5b-garden-phase', { opacity: 1 });
    gsap.set('#p5b-bedroom-phase', { opacity: 0 });
    gsap.set('#p5b-boy-walk', { x: 0 });
    gsap.set('#p5b-eye-open', { opacity: 1 });
    gsap.set('#p5b-eye-surprise', { opacity: 0 });
    gsap.set('#p5b-blanket', { y: 38 });
    gsap.set('#p5b-sleep-eyes', { opacity: 0 });
    gsap.set('#p5b-open-eyes', { opacity: 1 });
    gsap.set('#p5b-headline, #p5b-subtitle', { opacity: 0, y: 14 });
    gsap.set('#p5b-actions', { opacity: 0, y: 16 });

    const tl = this.registerTimeline(gsap.timeline());
    // 1. Surprised reaction
    tl.to('#p5b-eye-open', { opacity: 0, duration: 0.12, delay: 0.4 })
      .to('#p5b-eye-surprise', { opacity: 1, duration: 0.15 }, '<')
      // 2. Cute understanding smile & lower flower
      .to('#p5b-eye-surprise', { opacity: 0, duration: 0.2, delay: 0.7 })
      .to('#p5b-eye-open', { opacity: 1, duration: 0.2 }, '<')
      .to('#p5b-arm-flower', { rotation: 28, transformOrigin: 'top center', duration: 0.65, ease: 'power2.inOut' })
      // 3. Walk off toward bedroom
      .to('#p5b-boy-walk', { x: 260, opacity: 0, duration: 1.5, ease: 'power1.in' })
      // 4. Transition to cosy nighttime bedroom
      .to('#p5b-garden-phase', { opacity: 0, duration: 0.7 }, '-=0.4')
      .to('#p5b-bedroom-phase', { opacity: 1, duration: 0.9 }, '<0.15')
      // 5. Pull blanket up & close eyes
      .to('#p5b-blanket', { y: 0, duration: 1.1, ease: 'power2.out' })
      .to('#p5b-open-eyes', { opacity: 0, duration: 0.3 }, '-=0.3')
      .to('#p5b-sleep-eyes', { opacity: 1, duration: 0.35 }, '<')
      // 6. Reveal sleepy text
      .to('#p5b-headline', { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out' })
      .to('#p5b-subtitle', { opacity: 1, y: 0, duration: 0.85, ease: 'power2.out' }, '-=0.4')
      .to('#p5b-actions', { opacity: 1, y: 0, duration: 0.7, ease: 'power2.out' }, '-=0.3');

    // Slow gentle breathing in bed
    gsap.to('#p5b-sleeping-chest', {
      scaleY: 1.045,
      transformOrigin: 'bottom center',
      duration: 2.2,
      repeat: -1,
      yoyo: true,
      ease: 'sine.inOut',
    });
  }

  /* ------------------------------------------------------------------------
     Postcard Modal & Replay
     ------------------------------------------------------------------------ */
  openLetterModal() {
    const modal = document.getElementById('letter-modal');
    if (modal) {
      modal.classList.add('is-open');
      this.particles.burst(window.innerWidth * 0.5, window.innerHeight * 0.5, 'heart', 24);
    }
  }

  closeLetterModal() {
    const modal = document.getElementById('letter-modal');
    if (modal) modal.classList.remove('is-open');
  }

  replayStory() {
    this.closeLetterModal();
    this.interactions.discoveredSet.clear();
    const label = document.getElementById('discovery-count');
    const fill = document.getElementById('discovery-bar-fill');
    if (label) label.textContent = `0 / ${this.interactions.totalDiscoverables} Discovered`;
    if (fill) fill.style.width = '0%';
    this.goTo('scene-1', 'flare');
  }
}

window.SceneManager = SceneManager;
