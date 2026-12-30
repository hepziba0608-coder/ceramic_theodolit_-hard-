import { CONFIG } from './config.js';
import { KilnMenu } from './menu.js';
import { KilnChamber } from './environment.js';
import { Player } from './player.js';
import { CeramicTheodolite } from './theodolite.js';
import { LaserBeam } from './laser.js';
import { DriftingFog } from './fog.js';
import { AudioManager } from './audio.js';
import { GameHUD } from './hud.js';
import { CompletionScreen } from './completion.js';
import { GameOverScreen } from './gameover.js';
import { VisualEffects } from './effects.js';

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
    this.hud = new GameHUD(this.canvas);
    this.completion = new CompletionScreen(this.canvas, (action) => this.handleCompletionAction(action));
    this.gameOver = new GameOverScreen(this.canvas, (action) => this.handleGameOverAction(action));
    this.effects = new VisualEffects();
    this.paused = false;
    this.prevActiveTargets = 0;
    this.wasSolved = false;
    this.loop = this.loop.bind(this);

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.state === 'SETTINGS') {
        this.state = 'MENU';
      } else if ((e.key === 'p' || e.key === 'P' || e.key === 'Escape') && this.state === 'PLAYING') {
        this.paused = !this.paused;
      } else if ((e.key === 'r' || e.key === 'R') && this.state === 'PLAYING' && this.paused) {
        this.chamber.loadPuzzle(this.chamber.puzzleIndex);
        this.player.respawn();
        this.paused = false;
      } else if ((e.key === 'n' || e.key === 'N') && this.state === 'PLAYING' && !this.paused && this.chamber.isPuzzleSolved()) {
        this.chamber.nextPuzzle();
        this.player.respawn();
      }
    });
  }

  handleGameOverAction(action) {
    if (this.state !== 'GAME_OVER') return;
    if (action === 'retry') {
      this.chamber.loadPuzzle(this.chamber.puzzleIndex);
      this.player.respawn();
      this.prevActiveTargets = 0;
      this.wasSolved = false;
      this.state = 'PLAYING';
    } else if (action === 'menu') {
      this.chamber.loadPuzzle(0);
      this.player.respawn();
      this.prevActiveTargets = 0;
      this.wasSolved = false;
      this.menu = new KilnMenu(this.canvas, (menuAction) => this.handleMenuAction(menuAction));
      this.state = 'MENU';
    }
  }

  handleCompletionAction(action) {
    if (this.state !== 'LEVEL_COMPLETE') return;
    if (action === 'replay') {
      this.chamber.loadPuzzle(this.chamber.puzzleIndex);
    } else if (action === 'continue') {
      this.chamber.nextPuzzle();
    }
    this.player.respawn();
    this.prevActiveTargets = 0;
    this.wasSolved = false;
    this.state = 'PLAYING';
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
    } else if (this.state === 'PLAYING' && !this.paused) {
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
        const lit = this.chamber.targets.find((t) => t.activated);
        if (lit) this.effects.spawnBurst(lit.x, lit.y, '#50fa96', 18);
      }
      this.prevActiveTargets = activeCount;

      const solved = this.chamber.isPuzzleSolved();
      if (solved && !this.wasSolved) {
        this.audio.playLevelComplete();
        this.completion.reset();
        this.state = 'LEVEL_COMPLETE';
      }
      this.wasSolved = solved;

      if (this.chamber.checkPlayerHazards(this.player)) {
        this.audio.playHazard();
        this.gameOver.setReason('Consumed by Kiln Embers!');
        this.state = 'GAME_OVER';
      }
      if (this.chamber.isTimeUp()) {
        this.audio.playHazard();
        this.gameOver.setReason('Time Expired!');
        this.state = 'GAME_OVER';
      }
      this.fog.update(deltaTime);
      this.effects.update(deltaTime);
    } else if (this.state === 'LEVEL_COMPLETE') {
      this.completion.update(deltaTime);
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
      this.effects.renderLighting(ctx, this.player, this.laser);
      this.laser.render(ctx);
      this.player.render(ctx);
      this.theodolite.render(ctx);
      this.effects.renderParticles(ctx);
      this.fog.render(ctx, this.player);

      const activeTargets = this.chamber.targets.filter((t) => t.activated).length;
      const totalTargets = this.chamber.targets.length;

      this.hud.render(ctx, {
        chamber: this.chamber,
        aimDegrees: this.theodolite.getAngleDegrees(),
        activeTargets,
        totalTargets,
        audioMuted: this.audio.muted,
        paused: this.paused,
      });

      if (this.state === 'LEVEL_COMPLETE') {
        this.completion.render(ctx, this.chamber);
      } else if (this.state === 'GAME_OVER') {
        this.gameOver.render(ctx);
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
