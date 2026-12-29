import { CONFIG } from './config.js';
import { KilnMenu } from './menu.js';
import { KilnChamber } from './environment.js';
import { Player } from './player.js';
import { CeramicTheodolite } from './theodolite.js';
import { LaserBeam } from './laser.js';
import { DriftingFog } from './fog.js';
import { AudioManager } from './audio.js';

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.canvas.width = CONFIG.canvas.width;
    this.canvas.height = CONFIG.canvas.height;

    this.state = 'MENU'; // MENU | PLAYING | SETTINGS | EXIT
    this.isRunning = false;
    this.lastTime = 0;
    this.fps = 0;
    this.frameCount = 0;
    this.fpsTimer = 0;

    this.menu = new KilnMenu(this.canvas, (action) => this.handleMenuAction(action));
    this.chamber = new KilnChamber(this.canvas);
    this.player = new Player(80, 420, this.canvas);
    this.theodolite = new CeramicTheodolite(this.canvas);
    this.laser = new LaserBeam(this.canvas);
    this.fog = new DriftingFog(this.canvas);
    this.audio = new AudioManager();
    this.prevActiveTargets = 0;
    this.wasSolved = false;
    this.loop = this.loop.bind(this);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.state === 'SETTINGS') {
        this.state = 'MENU';
      } else if ((e.key === 'n' || e.key === 'N') && this.state === 'PLAYING' && this.chamber.isPuzzleSolved()) {
        this.chamber.nextPuzzle();
        this.player.respawn();
      }
    });
  }

  handleMenuAction(action) {
    if (action === 'play') {
      this.state = 'PLAYING';
      this.menu.destroy();
      this.audio.startMusic();
    } else if (action === 'settings') {
      this.state = 'SETTINGS';
    } else if (action === 'exit') {
      this.state = 'EXIT';
    }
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

  update(deltaTime) {
    if (this.state === 'MENU') {
      this.menu.update(deltaTime);
    } else if (this.state === 'PLAYING') {
      const allPlatforms = this.chamber.getAllPlatforms();
      this.chamber.update(deltaTime);
      this.player.update(deltaTime, allPlatforms);
      this.theodolite.update(deltaTime, this.player);
      this.laser.update(
        deltaTime,
        this.theodolite,
        allPlatforms,
        this.chamber.reflectiveSurfaces
      );
      this.chamber.checkLaserTargets(this.laser.segments);
      const activeCount = this.chamber.targets.filter((t) => t.activated).length;
      if (activeCount > this.prevActiveTargets) {
        this.audio.playTargetActivate();
      }
      this.prevActiveTargets = activeCount;

      const solved = this.chamber.isPuzzleSolved();
      if (solved && !this.wasSolved) {
        this.audio.playLevelComplete();
      }
      this.wasSolved = solved;

      if (this.chamber.checkPlayerHazards(this.player)) {
        this.audio.playHazard();
        this.player.respawn();
      }
      if (this.chamber.isTimeUp()) {
        this.audio.playHazard();
        this.chamber.loadPuzzle(this.chamber.puzzleIndex);
        this.player.respawn();
      }
      this.fog.update(deltaTime);
    }
  }

  render() {
    const { ctx, canvas } = this;

    if (this.state === 'MENU') {
      this.menu.render(ctx);
    } else if (this.state === 'SETTINGS') {
      this.menu.render(ctx);
      ctx.fillStyle = 'rgba(16, 8, 6, 0.82)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = CONFIG.theme.clayText;
      ctx.font = 'bold 28px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Settings', canvas.width / 2, canvas.height / 2 - 20);
      ctx.font = '16px system-ui, sans-serif';
      ctx.fillStyle = CONFIG.theme.emberCore;
      ctx.fillText('Click anywhere or press Esc to return', canvas.width / 2, canvas.height / 2 + 24);
    } else if (this.state === 'EXIT') {
      ctx.fillStyle = CONFIG.theme.kilnBgTop;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = CONFIG.theme.clayText;
      ctx.font = 'bold 28px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Kiln Cooled Down — Thanks for Playing!', canvas.width / 2, canvas.height / 2);
    } else {
      this.chamber.render(ctx);
      this.laser.render(ctx);
      this.player.render(ctx);
      this.theodolite.render(ctx);
      this.fog.render(ctx, this.player);

      const activeTargets = this.chamber.targets.filter((t) => t.activated).length;
      const totalTargets = this.chamber.targets.length;
      const timerText =
        this.chamber.timeRemaining !== null
          ? ` | Time: ${Math.ceil(this.chamber.timeRemaining)}s`
          : '';
      ctx.fillStyle =
        this.chamber.timeRemaining !== null && this.chamber.timeRemaining <= 10
          ? '#ff6b6b'
          : CONFIG.theme.clayText;
      ctx.font = '14px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(
        `${this.chamber.name} | Aim: ${this.theodolite.getAngleDegrees()}° | Targets: ${activeTargets}/${totalTargets}${timerText} | Audio: ${this.audio.muted ? 'OFF' : 'ON'} (M)`,
        canvas.width - 16,
        24
      );

      if (this.chamber.isPuzzleSolved()) {
        const isFinal = this.chamber.puzzleIndex === 2;
        ctx.fillStyle = '#50fa96';
        ctx.font = 'bold 20px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          isFinal ? 'All 3 Kiln Levels Complete! Press N to Replay' : 'Level Complete! Press N for Next Level',
          canvas.width / 2,
          48
        );
      }
    }

    if (CONFIG.debug.showFps) {
      ctx.fillStyle = '#88e0a0';
      ctx.font = '14px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`FPS: ${this.fps}`, 12, 24);
    }
  }
}
