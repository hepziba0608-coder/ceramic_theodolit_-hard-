import { CONFIG } from './config.js';
import { PUZZLES } from './puzzles.js';

export class CompletionScreen {
  constructor(canvas, onAction) {
    this.canvas = canvas;
    this.onAction = onAction;
    this.time = 0;
    this.hoveredId = null;

    this.buttons = [
      { id: 'replay', label: 'Replay', x: 0, y: 0, width: 150, height: 46 },
      { id: 'continue', label: 'Continue', x: 0, y: 0, width: 150, height: 46 },
    ];

    this.particles = Array.from({ length: 32 }, () => this.createParticle(true));
    this.layoutButtons();
    this.bindEvents();
  }

  createParticle(randomY = false) {
    return {
      x: this.canvas.width * (0.15 + Math.random() * 0.7),
      y: randomY ? Math.random() * this.canvas.height : this.canvas.height + 10,
      radius: 2 + Math.random() * 3.5,
      speedY: 45 + Math.random() * 75,
      drift: (Math.random() - 0.5) * 40,
      alpha: 0.5 + Math.random() * 0.5,
      color: Math.random() > 0.4 ? '#ffd166' : '#50fa96',
    };
  }

  layoutButtons() {
    const cx = this.canvas.width / 2;
    const y = this.canvas.height / 2 + 52;
    this.buttons[0].x = cx - 165;
    this.buttons[0].y = y;
    this.buttons[1].x = cx + 15;
    this.buttons[1].y = y;
  }

  bindEvents() {
    this.handleMouseMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
      const my = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
      const hit = this.buttons.find(
        (b) => mx >= b.x && mx <= b.x + b.width && my >= b.y && my <= b.y + b.height
      );
      this.hoveredId = hit ? hit.id : null;
      this.canvas.style.cursor = hit ? 'pointer' : 'default';
    };

    this.handleClick = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
      const my = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
      const hit = this.buttons.find(
        (b) => mx >= b.x && mx <= b.x + b.width && my >= b.y && my <= b.y + b.height
      );
      if (hit) {
        this.onAction(hit.id);
      }
    };

    this.canvas.addEventListener('mousemove', this.handleMouseMove);
    this.canvas.addEventListener('click', this.handleClick);
  }

  reset() {
    this.time = 0;
  }

  update(deltaTime) {
    this.time += deltaTime;
    for (const p of this.particles) {
      p.y -= p.speedY * deltaTime;
      p.x += Math.sin(this.time * 3 + p.y * 0.02) * p.drift * deltaTime;
      p.alpha -= 0.2 * deltaTime;
      if (p.alpha <= 0 || p.y < 40) {
        Object.assign(p, this.createParticle(false));
      }
    }
  }

  render(ctx, chamber) {
    const { width, height } = this.canvas;
    const { theme } = CONFIG;
    const isFinal = chamber.puzzleIndex === PUZZLES.length - 1;
    const pulse = 0.85 + Math.sin(this.time * 5) * 0.15;

    ctx.save();

    // Backdrop
    ctx.fillStyle = 'rgba(12, 6, 4, 0.82)';
    ctx.fillRect(0, 0, width, height);

    // Celebration particles
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Glowing card
    const cardW = 460;
    const cardH = 260;
    const cardX = width / 2 - cardW / 2;
    const cardY = height / 2 - cardH / 2;

    ctx.fillStyle = '#24120c';
    ctx.strokeStyle = `rgba(255, 209, 102, ${pulse})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 12);
    ctx.fill();
    ctx.stroke();

    // Title
    ctx.fillStyle = '#50fa96';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      isFinal ? 'ALL LEVELS COMPLETE!' : 'LEVEL COMPLETE!',
      width / 2,
      cardY + 56
    );

    // Subtitle
    ctx.fillStyle = theme.clayText;
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(chamber.name, width / 2, cardY + 94);

    ctx.fillStyle = theme.emberCore;
    ctx.font = '14px system-ui, sans-serif';
    const timeInfo =
      chamber.timeRemaining !== null
        ? ` | Time Left: ${Math.ceil(chamber.timeRemaining)}s`
        : '';
    ctx.fillText(
      `Targets Activated: ${chamber.targets.length}/${chamber.targets.length}${timeInfo}`,
      width / 2,
      cardY + 124
    );

    // Buttons
    for (const btn of this.buttons) {
      const isHovered = this.hoveredId === btn.id;
      ctx.fillStyle = isHovered ? theme.terracottaHover : theme.terracotta;
      ctx.strokeStyle = isHovered ? theme.emberCore : theme.charcoalBorder;
      ctx.lineWidth = isHovered ? 3 : 2;
      ctx.beginPath();
      ctx.roundRect(btn.x, btn.y, btn.width, btn.height, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = theme.clayText;
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(btn.label, btn.x + btn.width / 2, btn.y + btn.height / 2);
    }

    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }
}
