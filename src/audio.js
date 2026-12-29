export class AudioManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicPlaying = false;
    this.musicGain = null;
    this.musicOscs = [];

    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        this.toggleMute();
      }
    });
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(this.muted ? 0 : 0.06, this.ctx.currentTime, 0.05);
    }
  }

  startMusic() {
    this.ensureContext();
    if (!this.ctx || this.musicPlaying) return;

    this.musicGain = this.ctx.createGain();
    this.musicGain.gain.value = this.muted ? 0 : 0.06;
    this.musicGain.connect(this.ctx.destination);

    // Warm ambient kiln drone (root + fifth)
    const freqs = [110, 164.81];
    this.musicOscs = freqs.map((f) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      osc.connect(this.musicGain);
      osc.start();
      return osc;
    });

    this.musicPlaying = true;
  }

  playTone(startFreq, endFreq, duration, type = 'sine', volume = 0.12) {
    if (this.muted) return;
    this.ensureContext();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  playJump() {
    this.playTone(220, 440, 0.14, 'triangle', 0.1);
  }

  playLaserToggle() {
    this.playTone(680, 340, 0.08, 'square', 0.06);
  }

  playTargetActivate() {
    this.playTone(523.25, 783.99, 0.22, 'sine', 0.12);
  }

  playHazard() {
    this.playTone(160, 55, 0.25, 'sawtooth', 0.12);
  }

  playLevelComplete() {
    if (this.muted) return;
    this.playTone(440, 440, 0.12, 'sine', 0.12);
    setTimeout(() => this.playTone(554.37, 554.37, 0.12, 'sine', 0.12), 110);
    setTimeout(() => this.playTone(659.25, 659.25, 0.25, 'sine', 0.14), 220);
  }
}
