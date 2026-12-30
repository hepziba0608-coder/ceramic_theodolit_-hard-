import { CONFIG } from './config.js';

export class GameOverScreen {
  constructor(canvas, onAction) {
    this.canvas = canvas;
    this.onAction = onAction;
    this.reason = 'Time Expired!';
    this.hoveredId = null;

    this.buttons = [
      { id: 'retry', label: 'Retry', x: 0, y: 0, width: 150, height: 46 },
      { id: 'menu', label: 'Main Menu', x: 0, y: 0, width: 150, height: 46 },
    ];

    this.layoutButtons();
    this.bindEvents();
  }

  layoutButtons() {
    const cx = this.canvas.width / 2;
    const y = this.canvas.height / 2 + 44;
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

  setReason(reason) {
    this.reason = reason;
  }

  render(ctx) {
    const { width, height } = this.canvas;
    const { theme } = CONFIG;

    ctx.save();
    ctx.fillStyle = 'rgba(12, 4, 4, 0.85)';
    ctx.fillRect(0, 0, width, height);

    const cardW = 440;
    const cardH = 240;
    const cardX = width / 2 - cardW / 2;
    const cardY = height / 2 - cardH / 2;

    ctx.fillStyle = '#240e0c';
    ctx.strokeStyle = '#ff451e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', width / 2, cardY + 58);

    ctx.fillStyle = theme.clayText;
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(this.reason, width / 2, cardY + 98);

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
