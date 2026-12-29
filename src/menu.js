import { CONFIG } from './config.js';

export class KilnMenu {
  constructor(canvas, onAction) {
    this.canvas = canvas;
    this.onAction = onAction;
    this.selectedIndex = 0;
    this.hoveredIndex = -1;
    this.emberTime = 0;

    this.buttons = [
      { id: 'play', label: 'Play', x: 0, y: 0, width: 220, height: 50 },
      { id: 'settings', label: 'Settings', x: 0, y: 0, width: 220, height: 50 },
      { id: 'exit', label: 'Exit', x: 0, y: 0, width: 220, height: 50 },
    ];

    this.embers = Array.from({ length: 24 }, () => this.createEmber());
    this.layoutButtons();
    this.bindEvents();
  }

  createEmber() {
    return {
      x: this.canvas.width * (0.25 + Math.random() * 0.5),
      y: this.canvas.height * (0.55 + Math.random() * 0.4),
      radius: 1.5 + Math.random() * 2.5,
      speedY: 18 + Math.random() * 28,
      drift: (Math.random() - 0.5) * 16,
      alpha: 0.4 + Math.random() * 0.6,
    };
  }

  layoutButtons() {
    const startY = this.canvas.height * 0.48;
    const gap = 68;
    const centerX = this.canvas.width / 2;

    this.buttons.forEach((btn, i) => {
      btn.x = centerX - btn.width / 2;
      btn.y = startY + i * gap;
    });
  }

  bindEvents() {
    this.handleMouseMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
      const my = ((e.clientY - rect.top) / rect.height) * this.canvas.height;

      this.hoveredIndex = this.buttons.findIndex(
        (b) => mx >= b.x && mx <= b.x + b.width && my >= b.y && my <= b.y + b.height
      );
      if (this.hoveredIndex !== -1) {
        this.selectedIndex = this.hoveredIndex;
        this.canvas.style.cursor = 'pointer';
      } else {
        this.canvas.style.cursor = 'default';
      }
    };

    this.handleClick = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
      const my = ((e.clientY - rect.top) / rect.height) * this.canvas.height;

      const clicked = this.buttons.find(
        (b) => mx >= b.x && mx <= b.x + b.width && my >= b.y && my <= b.y + b.height
      );
      if (clicked) {
        this.onAction(clicked.id);
      }
    };

    this.handleKeyDown = (e) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        this.selectedIndex = (this.selectedIndex - 1 + this.buttons.length) % this.buttons.length;
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        this.selectedIndex = (this.selectedIndex + 1) % this.buttons.length;
      } else if (e.key === 'Enter' || e.key === ' ') {
        this.onAction(this.buttons[this.selectedIndex].id);
      }
    };

    this.canvas.addEventListener('mousemove', this.handleMouseMove);
    this.canvas.addEventListener('click', this.handleClick);
    window.addEventListener('keydown', this.handleKeyDown);
  }

  destroy() {
    this.canvas.removeEventListener('mousemove', this.handleMouseMove);
    this.canvas.removeEventListener('click', this.handleClick);
    window.removeEventListener('keydown', this.handleKeyDown);
    this.canvas.style.cursor = 'default';
  }

  update(deltaTime) {
    this.emberTime += deltaTime;
    for (const ember of this.embers) {
      ember.y -= ember.speedY * deltaTime;
      ember.x += Math.sin(this.emberTime * 2 + ember.y * 0.02) * ember.drift * deltaTime;
      ember.alpha -= 0.15 * deltaTime;
      if (ember.alpha <= 0 || ember.y < this.canvas.height * 0.25) {
        Object.assign(ember, this.createEmber());
      }
    }
  }

  render(ctx) {
    const { width, height } = this.canvas;
    const { theme } = CONFIG;

    // Kiln background gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
    bgGrad.addColorStop(0, theme.kilnBgTop);
    bgGrad.addColorStop(1, theme.kilnBgBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Kiln arch silhouette
    ctx.save();
    ctx.strokeStyle = theme.charcoalBorder;
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.arc(width / 2, height * 0.62, 230, Math.PI, 0, false);
    ctx.lineTo(width / 2 + 230, height);
    ctx.moveTo(width / 2 - 230, height * 0.62);
    ctx.lineTo(width / 2 - 230, height);
    ctx.stroke();
    ctx.restore();

    // Inner kiln hearth glow
    const glow = ctx.createRadialGradient(
      width / 2,
      height * 0.78,
      20,
      width / 2,
      height * 0.78,
      260
    );
    glow.addColorStop(0, 'rgba(255, 107, 43, 0.35)');
    glow.addColorStop(0.6, 'rgba(184, 80, 46, 0.12)');
    glow.addColorStop(1, 'rgba(22, 13, 10, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // Floating embers
    for (const ember of this.embers) {
      ctx.fillStyle = `rgba(255, 209, 102, ${Math.max(0, ember.alpha)})`;
      ctx.beginPath();
      ctx.arc(ember.x, ember.y, ember.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Title
    ctx.fillStyle = theme.clayText;
    ctx.font = 'bold 42px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('CERAMIC THEODOLIT', width / 2, height * 0.24);

    ctx.fillStyle = theme.emberCore;
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText('Kiln-Fired 2D Adventure', width / 2, height * 0.31);

    // Buttons
    this.buttons.forEach((btn, index) => {
      const isActive = index === this.selectedIndex || index === this.hoveredIndex;

      ctx.fillStyle = isActive ? theme.terracottaHover : theme.terracotta;
      ctx.strokeStyle = isActive ? theme.emberCore : theme.charcoalBorder;
      ctx.lineWidth = isActive ? 3 : 2;

      ctx.beginPath();
      ctx.roundRect(btn.x, btn.y, btn.width, btn.height, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = theme.clayText;
      ctx.font = 'bold 20px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(btn.label, btn.x + btn.width / 2, btn.y + btn.height / 2);
    });

    ctx.textBaseline = 'alphabetic';
  }
}
