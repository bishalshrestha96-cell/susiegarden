/* ==========================================================================
   MAIN BOOTSTRAP — THE GARDEN BETWEEN DAYLIGHT & STARLIGHT
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  if (typeof gsap !== 'undefined' && typeof MotionPathPlugin !== 'undefined') {
    gsap.registerPlugin(MotionPathPlugin);
  }

  const config = window.STORY_CONFIG || {};
  const particles = new window.ParticleEngine('particle-canvas');
  const musicBox = new window.MusicBoxAudio();
  const interactions = new window.StoryInteractions(particles, config);
  const scenes = new window.SceneManager(particles, interactions);

  interactions.init();
  scenes.onEnterScene('scene-1');

  // Navigation Bindings
  document.getElementById('btn-begin')?.addEventListener('click', () => {
    scenes.goTo('scene-2', 'flare');
  });

  document.getElementById('btn-garden-continue')?.addEventListener('click', () => {
    scenes.playGardenContinueToFlower();
  });

  document.getElementById('btn-garden-skip')?.addEventListener('click', () => {
    scenes.goTo('scene-3', 'flare');
  });

  document.getElementById('btn-flower-next')?.addEventListener('click', () => {
    scenes.goTo('scene-4', 'camera-zoom');
  });

  document.getElementById('btn-choice-yes')?.addEventListener('click', () => {
    particles.burst(window.innerWidth * 0.45, window.innerHeight * 0.6, 'heart', 30);
    scenes.goTo('scene-5-yes', 'nightfall');
  });

  document.getElementById('btn-choice-no')?.addEventListener('click', () => {
    particles.burst(window.innerWidth * 0.55, window.innerHeight * 0.6, 'sleepy', 24);
    scenes.goTo('scene-5-no', 'flare');
  });

  // Letter & Replay Bindings (both endings)
  document.querySelectorAll('.btn-open-letter').forEach((btn) => {
    btn.addEventListener('click', () => scenes.openLetterModal());
  });

  document.getElementById('letter-close-btn')?.addEventListener('click', () => {
    scenes.closeLetterModal();
  });

  document.getElementById('letter-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'letter-modal') scenes.closeLetterModal();
  });

  document.querySelectorAll('.btn-replay').forEach((btn) => {
    btn.addEventListener('click', () => scenes.replayStory());
  });

  // Optional Muted Music Toggle
  const audioBtn = document.getElementById('audio-toggle-btn');
  audioBtn?.addEventListener('click', () => {
    const playing = musicBox.toggle();
    audioBtn.setAttribute('aria-pressed', String(playing));
    audioBtn.innerHTML = playing ? '🎵 Music: On' : '🔇 Music: Muted';
  });
});
