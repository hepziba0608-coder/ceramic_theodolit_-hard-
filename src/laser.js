import { CONFIG } from './config.js';

export class LaserBeam {
  constructor(canvas) {
    this.canvas = canvas;
    this.active = true;
    this.maxBounces = 5;
    this.segments = [];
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

  raycast(ox, oy, dx, dy, platforms, reflectiveSurfaces) {
    const wall = 18;
    const minX = wall;
    const maxX = this.canvas.width - wall;
    const minY = wall;
    const maxY = this.canvas.height - wall;

    let closestT = Infinity;
    let hitNormal = null;
    let isReflective = false;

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
        isReflective = false;
      }
    }

    // Intersect with reflective ceramic surfaces (ray-segment intersection)
    for (const s of reflectiveSurfaces) {
      const sx = s.x2 - s.x1;
      const sy = s.y2 - s.y1;
      const denom = dx * sy - dy * sx;
      if (Math.abs(denom) < 1e-6) continue;

      const qpx = s.x1 - ox;
      const qpy = s.y1 - oy;
      const t = (qpx * sy - qpy * sx) / denom;
      const u = (qpx * dy - qpy * dx) / denom;

      if (t > 0.5 && u >= 0 && u <= 1 && t < closestT) {
        closestT = t;
        isReflective = true;
        const len = Math.hypot(sx, sy);
        let nx = -sy / len;
        let ny = sx / len;
        if (dx * nx + dy * ny > 0) {
          nx = -nx;
          ny = -ny;
        }
        hitNormal = { x: nx, y: ny };
      }
    }

    return {
      x: ox + dx * closestT,
      y: oy + dy * closestT,
      isReflective,
      normal: hitNormal,
    };
  }

  update(deltaTime, theodolite, platforms, reflectiveSurfaces = []) {
    this.pulseTime += deltaTime;
    this.segments = [];
    if (!this.active) return;

    let dx = Math.cos(theodolite.angle);
    let dy = Math.sin(theodolite.angle);
    let ox = theodolite.x + dx * 20;
    let oy = theodolite.y + dy * 20;

    for (let i = 0; i <= this.maxBounces; i++) {
      const hit = this.raycast(ox, oy, dx, dy, platforms, reflectiveSurfaces);
      this.segments.push({ startX: ox, startY: oy, endX: hit.x, endY: hit.y });

      if (!hit.isReflective || !hit.normal) break;

      const dot = dx * hit.normal.x + dy * hit.normal.y;
      dx = dx - 2 * dot * hit.normal.x;
      dy = dy - 2 * dot * hit.normal.y;
      ox = hit.x + dx * 0.5;
      oy = hit.y + dy * 0.5;
    }
  }

  render(ctx) {
    if (!this.active || this.segments.length === 0) return;

    const { theme } = CONFIG;
    const pulse = 0.85 + Math.sin(this.pulseTime * 10) * 0.15;

    ctx.save();
    ctx.lineCap = 'round';

    for (const seg of this.segments) {
      // Outer glow
      ctx.strokeStyle = `rgba(255, 107, 43, ${0.35 * pulse})`;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(seg.startX, seg.startY);
      ctx.lineTo(seg.endX, seg.endY);
      ctx.stroke();

      // Mid glow
      ctx.strokeStyle = `rgba(255, 209, 102, ${0.75 * pulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(seg.startX, seg.startY);
      ctx.lineTo(seg.endX, seg.endY);
      ctx.stroke();

      // Inner bright core
      ctx.strokeStyle = '#fff8e7';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(seg.startX, seg.startY);
      ctx.lineTo(seg.endX, seg.endY);
      ctx.stroke();

      // Impact / reflection flare
      ctx.fillStyle = theme.emberCore;
      ctx.beginPath();
      ctx.arc(seg.endX, seg.endY, 5 * pulse, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}
