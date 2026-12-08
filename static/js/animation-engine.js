/* ==========================================================================
   CANVAS PARTICLE ENGINE & WEB AUDIO MUSIC BOX
   ========================================================================== */

class ParticleEngine {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.particles = [];
    this.bursts = [];
    this.shootingStars = [];
    this.mode = 'day';
    this.rafId = null;
    this.lastTime = 0;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.isMobile = window.innerWidth < 768;

    if (this.canvas && this.ctx) {
      this.resize();
      window.addEventListener('resize', () => this.resize());
      this.setMode('day');
      if (!this.reducedMotion) {
        this.start();
      }
    }
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.isMobile = this.width < 768;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setMode(newMode) {
    this.mode = newMode;
    this.particles = [];
    const density = this.isMobile ? 0.55 : 1;

    if (newMode === 'day') {
      this.spawnAmbient('petal', Math.round(24 * density));
      this.spawnAmbient('sparkle', Math.round(14 * density));
    } else if (newMode === 'night') {
      this.spawnAmbient('firefly', Math.round(28 * density));
      this.spawnAmbient('petal', Math.round(12 * density));
    } else if (newMode === 'garden') {
      this.spawnAmbient('firefly', Math.round(30 * density));
      this.spawnAmbient('petal', Math.round(18 * density));
    } else if (newMode === 'flower') {
      this.spawnAmbient('petal', Math.round(22 * density));
      this.spawnAmbient('sparkle', Math.round(18 * density));
    } else if (newMode === 'question') {
      this.spawnAmbient('petal', Math.round(22 * density));
      this.spawnAmbient('heart', Math.round(14 * density));
      this.spawnAmbient('sparkle', Math.round(16 * density));
    } else if (newMode === 'ending-yes') {
      this.spawnAmbient('firefly', Math.round(28 * density));
      this.spawnAmbient('heart', Math.round(18 * density));
      this.spawnAmbient('petal', Math.round(14 * density));
    } else if (newMode === 'ending-no') {
      this.spawnAmbient('zzz', Math.round(8 * density));
      this.spawnAmbient('sparkle', Math.round(14 * density));
    }
  }

  spawnAmbient(type, count) {
    for (let i = 0; i < count; i++) {
      this.particles.push(this.createParticle(type, true));
    }
  }

  createParticle(type, randomY = false) {
    const w = this.width || window.innerWidth;
    const h = this.height || window.innerHeight;

    if (type === 'petal') {
      const colors = ['#f9b4c9', '#f48fb1', '#fad4be', '#ffe3ec'];
      return {
        type,
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -20,
        vx: -0.35 + Math.random() * 0.9,
        vy: 0.45 + Math.random() * 0.85,
        size: 5 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.03,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: 0.55 + Math.random() * 0.4,
        color: colors[Math.floor(Math.random() * colors.length)],
      };
    }

    if (type === 'firefly') {
      return {
        type,
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.35,
        size: 2 + Math.random() * 3.2,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() > 0.35 ? '#ffe787' : '#a8f0c6',
      };
    }

    if (type === 'heart') {
      return {
        type,
        x: Math.random() * w,
        y: randomY ? Math.random() * h : h + 20,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -(0.35 + Math.random() * 0.55),
        size: 6 + Math.random() * 6,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.45,
        color: Math.random() > 0.4 ? '#f48fb1' : '#f6d799',
      };
    }

    if (type === 'zzz') {
      return {
        type,
        x: w * 0.45 + (Math.random() - 0.5) * 80,
        y: randomY ? h * 0.45 + Math.random() * 140 : h * 0.62,
        vx: 0.15 + Math.random() * 0.25,
        vy: -(0.45 + Math.random() * 0.35),
        size: 14 + Math.random() * 10,
        alpha: 0.2 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
      };
    }

    // sparkle
    return {
      type: 'sparkle',
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(0.15 + Math.random() * 0.25),
      size: 1.5 + Math.random() * 2.5,
      phase: Math.random() * Math.PI * 2,
      color: '#f6d799',
    };
  }

  burst(x, y, type = 'sparkle', count = 18) {
    if (this.reducedMotion) return;
    const actualCount = this.isMobile ? Math.round(count * 0.65) : count;
    const colors =
      type === 'heart'
        ? ['#f48fb1', '#e05d86', '#f6d799']
        : type === 'petal'
        ? ['#f9b4c9', '#f48fb1', '#fad4be', '#ffffff']
        : type === 'sleepy'
        ? ['#c2b0f2', '#f6d799', '#9ab3f5']
        : ['#f6d799', '#ffe787', '#ffffff', '#f48fb1'];

    for (let i = 0; i < actualCount; i++) {
      const angle = (Math.PI * 2 * i) / actualCount + (Math.random() - 0.5) * 0.4;
      const speed = 1.6 + Math.random() * 3.8;
      this.bursts.push({
        type,
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        size: type === 'petal' ? 5 + Math.random() * 5 : 3 + Math.random() * 4,
        life: 1,
        decay: 0.016 + Math.random() * 0.016,
        rot: Math.random() * Math.PI * 2,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }
  }

  maybeSpawnShootingStar() {
    if (this.mode !== 'night' && this.mode !== 'ending-yes') return;
    if (Math.random() < 0.008 && this.shootingStars.length < 2) {
      this.shootingStars.push({
        x: Math.random() * this.width * 0.75,
        y: Math.random() * this.height * 0.35,
        vx: 9 + Math.random() * 5,
        vy: 3.5 + Math.random() * 2.5,
        len: 70 + Math.random() * 60,
        life: 1,
      });
    }
  }

  start() {
    const loop = (time) => {
      const dt = Math.min((time - this.lastTime) / 16.67, 2.5) || 1;
      this.lastTime = time;
      this.update(dt, time * 0.001);
      this.draw();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  update(dt, tSec) {
    const w = this.width;
    const h = this.height;

    this.maybeSpawnShootingStar();

    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (p.type === 'petal') {
        p.x += (p.vx + Math.sin(tSec * 1.4 + p.swayPhase) * 0.45) * dt;
        p.y += p.vy * dt;
        p.rot += p.vRot * dt;
        if (p.y > h + 25 || p.x < -30 || p.x > w + 30) {
          this.particles[i] = this.createParticle('petal', false);
        }
      } else if (p.type === 'firefly') {
        p.x += (p.vx + Math.sin(tSec + p.phase) * 0.25) * dt;
        p.y += (p.vy + Math.cos(tSec * 0.9 + p.phase) * 0.22) * dt;
        p.currentAlpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(tSec * 2.4 + p.phase));
        if (p.x < -10) p.x = w + 10;
        if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10;
        if (p.y > h + 10) p.y = -10;
      } else if (p.type === 'heart') {
        p.x += (p.vx + Math.sin(tSec * 1.6 + p.phase) * 0.3) * dt;
        p.y += p.vy * dt;
        if (p.y < -25) {
          this.particles[i] = this.createParticle('heart', false);
        }
      } else if (p.type === 'zzz') {
        p.x += (p.vx + Math.sin(tSec * 1.5 + p.phase) * 0.35) * dt;
        p.y += p.vy * dt;
        p.currentAlpha = Math.max(0, 0.85 * (1 - (h * 0.65 - p.y) / (h * 0.45)));
        if (p.y < h * 0.14) {
          this.particles[i] = this.createParticle('zzz', false);
        }
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.currentAlpha = 0.2 + 0.75 * (0.5 + 0.5 * Math.sin(tSec * 3 + p.phase));
        if (p.y < -10) p.y = h + 10;
      }
    }

    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.vy += 0.045 * dt;
      b.vx *= 0.985;
      b.life -= b.decay * dt;
      if (b.life <= 0) this.bursts.splice(i, 1);
    }

    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const s = this.shootingStars[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= 0.024 * dt;
      if (s.life <= 0) this.shootingStars.splice(i, 1);
    }
  }

  drawHeart(ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size * 0.5;
    ctx.moveTo(0, s);
    ctx.bezierCurveTo(-s * 1.8, -s * 0.3, -s * 0.9, -s * 1.7, 0, -s * 0.6);
    ctx.bezierCurveTo(s * 0.9, -s * 1.7, s * 1.8, -s * 0.3, 0, s);
    ctx.fill();
    ctx.restore();
  }

  draw() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Shooting stars
    for (const s of this.shootingStars) {
      ctx.save();
      ctx.globalAlpha = s.life;
      const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.len, s.y - s.len * 0.38);
      grad.addColorStop(0, '#fffaf0');
      grad.addColorStop(1, 'rgba(255, 250, 240, 0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x - s.len, s.y - s.len * 0.38);
      ctx.stroke();
      ctx.restore();
    }

    // Ambient particles
    for (const p of this.particles) {
      if (p.type === 'petal') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.type === 'firefly') {
        ctx.save();
        ctx.globalAlpha = p.currentAlpha || 0.7;
        ctx.shadowBlur = 12;
        ctx.shadowColor = p.color;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.type === 'heart') {
        this.drawHeart(ctx, p.x, p.y, p.size, p.color, p.alpha);
      } else if (p.type === 'zzz') {
        ctx.save();
        ctx.globalAlpha = p.currentAlpha ?? 0.6;
        ctx.fillStyle = '#c2b0f2';
        ctx.font = `600 ${Math.round(p.size)}px 'Plus Jakarta Sans', sans-serif`;
        ctx.fillText('Z', p.x, p.y);
        ctx.restore();
      } else {
        ctx.save();
        ctx.globalAlpha = p.currentAlpha || 0.6;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Click bursts
    for (const b of this.bursts) {
      if (b.type === 'heart') {
        this.drawHeart(ctx, b.x, b.y, b.size * 1.4, b.color, b.life);
      } else {
        ctx.save();
        ctx.globalAlpha = b.life;
        ctx.fillStyle = b.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size * b.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
}

/* Gentle Web Audio API Music Box (starts muted, zero external asset errors) */
class MusicBoxAudio {
  constructor() {
    this.ctx = null;
    this.isPlaying = false;
    this.timer = null;
    this.step = 0;
    // Soft romantic F-major / C-major lullaby notes (Hz)
    this.melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46];
  }

  toggle() {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  start() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) this.ctx = new AudioCtx();
    if (this.ctx.state === 'suspended') this.ctx.resume();

    this.isPlaying = true;
    this.playNote();
    this.timer = setInterval(() => this.playNote(), 780);
  }

  stop() {
    this.isPlaying = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  playNote() {
    if (!this.ctx || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const freq = this.melody[this.step % this.melody.length];
    this.step += 1;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.35);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + 1.4);
  }
}

window.ParticleEngine = ParticleEngine;
window.MusicBoxAudio = MusicBoxAudio;
