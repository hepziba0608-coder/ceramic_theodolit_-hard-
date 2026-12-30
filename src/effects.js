export class VisualEffects {
  constructor() {
    this.particles = [];
  }

  spawnBurst(x, y, color = '#ffd166', count = 16) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 50 + Math.random() * 110;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 2.5,
        alpha: 1,
        color,
      });
    }
  }

  update(deltaTime) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * deltaTime;
      p.y += p.vy * deltaTime;
      p.vy += 120 * deltaTime; // subtle gravity
      p.alpha -= 1.6 * deltaTime;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  renderLighting(ctx, player, laser) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // Warm kiln-ember aura around player
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;
    const playerGlow = ctx.createRadialGradient(px, py, 8, px, py, 95);
    playerGlow.addColorStop(0, 'rgba(255, 160, 80, 0.16)');
    playerGlow.addColorStop(1, 'rgba(255, 107, 43, 0)');
    ctx.fillStyle = playerGlow;
    ctx.beginPath();
    ctx.arc(px, py, 95, 0, Math.PI * 2);
    ctx.fill();

    // Soft light pools at laser impact/reflection points
    if (laser.active) {
      for (const seg of laser.segments) {
        const hitGlow = ctx.createRadialGradient(seg.endX, seg.endY, 2, seg.endX, seg.endY, 42);
        hitGlow.addColorStop(0, 'rgba(255, 209, 102, 0.25)');
        hitGlow.addColorStop(1, 'rgba(255, 107, 43, 0)');
        ctx.fillStyle = hitGlow;
        ctx.beginPath();
        ctx.arc(seg.endX, seg.endY, 42, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  renderParticles(ctx) {
    ctx.save();
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
