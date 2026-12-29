import { CONFIG } from './config.js';

export class LaserBeam {
  constructor(canvas) {
    this.canvas = canvas;
    this.active = true;
    this.startX = 0;
    this.startY = 0;
    this.endX = 0;
    this.endY = 0;
    this.pulseTime = 0;

    this.bindEvents();
  }

  bindEvents() {
    this.handleKeyDown = (e) => {
      if (e.key === 'f' || e.key === 'F') {
        this.active = !this.active;
      }
    };

    window.addEventListener('keydown', this.handleKeyDown);
  }

  raycast(ox, oy, dx, dy, platforms) {
    const wall = 18;
    const minX = wall;
    const maxX = this.canvas.width - wall;
    const minY = wall;
    const maxY = this.canvas.height - wall;

    let closestT = Infinity;

    // Intersect with chamber walls
    if (dx > 0) closestT = Math.min(closestT, (maxX - ox) / dx);
    else if (dx < 0) closestT = Math.min(closestT, (minX - ox) / dx);

    if (dy > 0) closestT = Math.min(closestT, (maxY - oy) / dy);
    else if (dy < 0) closestT = Math.min(closestT, (minY - oy) / dy);

    // Intersect with ceramic platforms (slab method)
    for (const p of platforms) {
      const t1 = dx !== 0 ? (p.x - ox) / dx : -Infinity;
      const t2 = dx !== 0 ? (p.x + p.width - ox) / dx : Infinity;
      const t3 = dy !== 0 ? (p.y - oy) / dy : -Infinity;
      const t4 = dy !== 0 ? (p.y + p.height - oy) / dy : Infinity;

      const tmin = Math.max(Math.min(t1, t2), Math.min(t3, t4));
      const tmax = Math.min(Math.max(t1, t2), Math.max(t3, t4));

      if (tmax >= 0 && tmin <= tmax && tmin > 0 && tmin < closestT) {
        closestT = tmin;
      }
    }

    return {
      x: ox + dx * closestT,
      y: oy + dy * closestT,
    };
  }

  update(deltaTime, theodolite, platforms) {
    this.pulseTime += deltaTime;
    if (!this.active) return;

    const dx = Math.cos(theodolite.angle);
    const dy = Math.sin(theodolite.angle);

    // Start at theodolite lens tip
    this.startX = theodolite.x + dx * 20;
    this.startY = theodolite.y + dy * 20;

    const hit = this.raycast(this.startX, this.startY, dx, dy, platforms);
    this.endX = hit.x;
    this.endY = hit.y;
  }

  render(ctx) {
    if (!this.active) return;

    const { theme } = CONFIG;
    const pulse = 0.85 + Math.sin(this.pulseTime * 10) * 0.15;

    ctx.save();
    ctx.lineCap = 'round';

    // Outer glow
    ctx.strokeStyle = `rgba(255, 107, 43, ${0.35 * pulse})`;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(this.startX, this.startY);
    ctx.lineTo(this.endX, this.endY);
    ctx.stroke();

    // Mid glow
    ctx.strokeStyle = `rgba(255, 209, 102, ${0.75 * pulse})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(this.startX, this.startY);
    ctx.lineTo(this.endX, this.endY);
    ctx.stroke();

    // Inner bright core
    ctx.strokeStyle = '#fff8e7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(this.startX, this.startY);
    ctx.lineTo(this.endX, this.endY);
    ctx.stroke();

    // Impact flare at hit point
    ctx.fillStyle = theme.emberCore;
    ctx.beginPath();
    ctx.arc(this.endX, this.endY, 5 * pulse, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
