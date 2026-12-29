import { CONFIG } from './config.js';

export class CeramicTheodolite {
  constructor(canvas) {
    this.canvas = canvas;
    this.x = 0;
    this.y = 0;
    this.angle = -Math.PI / 4; // Initial 45° upward-right aim
    this.rotationSpeed = 2.2; // radians per second

    this.keys = {
      rotateLeft: false,
      rotateRight: false,
    };

    this.bindEvents();
  }

  bindEvents() {
    this.handleKeyDown = (e) => {
      if (e.key === 'q' || e.key === 'Q') {
        this.keys.rotateLeft = true;
      } else if (e.key === 'e' || e.key === 'E') {
        this.keys.rotateRight = true;
      }
    };

    this.handleKeyUp = (e) => {
      if (e.key === 'q' || e.key === 'Q') {
        this.keys.rotateLeft = false;
      } else if (e.key === 'e' || e.key === 'E') {
        this.keys.rotateRight = false;
      }
    };

    this.handleMouseMove = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      const mx = ((e.clientX - rect.left) / rect.width) * this.canvas.width;
      const my = ((e.clientY - rect.top) / rect.height) * this.canvas.height;
      this.angle = Math.atan2(my - this.y, mx - this.x);
    };

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    this.canvas.addEventListener('mousemove', this.handleMouseMove);
  }

  getAngleDegrees() {
    let deg = Math.round((this.angle * 180) / Math.PI);
    if (deg < 0) deg += 360;
    return deg;
  }

  update(deltaTime, player) {
    // Follow player's upper-center mount point
    this.x = player.x + player.width / 2;
    this.y = player.y + 14;

    if (this.keys.rotateLeft) {
      this.angle -= this.rotationSpeed * deltaTime;
    }
    if (this.keys.rotateRight) {
      this.angle += this.rotationSpeed * deltaTime;
    }
  }

  render(ctx) {
    const { theme } = CONFIG;

    ctx.save();
    ctx.translate(this.x, this.y);

    // Aiming sightline
    ctx.save();
    ctx.rotate(this.angle);
    ctx.strokeStyle = 'rgba(255, 209, 102, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(140, 0);
    ctx.stroke();
    ctx.setLineDash([]);

    // Aiming reticle at end of sightline
    ctx.strokeStyle = theme.emberCore;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(140, 0, 5, 0, Math.PI * 2);
    ctx.stroke();

    // Ceramic theodolite barrel
    ctx.fillStyle = '#d4a373';
    ctx.strokeStyle = theme.charcoalBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-6, -5, 26, 10, 3);
    ctx.fill();
    ctx.stroke();

    // Lens tip
    ctx.fillStyle = theme.emberGlow;
    ctx.fillRect(17, -3, 4, 6);
    ctx.restore();

    // Theodolite pivot mount
    ctx.fillStyle = theme.terracotta;
    ctx.strokeStyle = theme.charcoalBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }
}
