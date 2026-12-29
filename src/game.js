import { CONFIG } from './config.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.canvas.width = CONFIG.canvas.width;
    this.canvas.height = CONFIG.canvas.height;

    this.isRunning = false;
    this.lastTime = 0;
    this.fps = 0;
    this.frameCount = 0;
    this.fpsTimer = 0;

    this.loop = this.loop.bind(this);
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.lastTime = performance.now();
    requestAnimationFrame(this.loop);
  }

  stop() {
    this.isRunning = false;
  }

  loop(currentTime) {
    if (!this.isRunning) return;

    const rawDelta = (currentTime - this.lastTime) / 1000;
    const deltaTime = Math.min(rawDelta, CONFIG.loop.maxDeltaTime);
    this.lastTime = currentTime;

    this.updateFps(rawDelta);
    this.update(deltaTime);
    this.render();

    requestAnimationFrame(this.loop);
  }

  updateFps(rawDelta) {
    this.frameCount++;
    this.fpsTimer += rawDelta;
    if (this.fpsTimer >= 1) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.fpsTimer = 0;
    }
  }

  update(_deltaTime) {
    // Phase 01: Base game loop ready for entities and systems
  }

  render() {
    const { ctx, canvas } = this;
    ctx.fillStyle = CONFIG.canvas.backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = '#e0e0f0';
    ctx.font = '20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${CONFIG.title} - Phase 01 Ready`, canvas.width / 2, canvas.height / 2);

    if (CONFIG.debug.showFps) {
      ctx.fillStyle = '#88e0a0';
      ctx.font = '14px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`FPS: ${this.fps}`, 12, 24);
    }
  }
}
