export class DriftingFog {
  constructor(canvas) {
    this.canvas = canvas;
    this.time = 0;
    this.wisps = Array.from({ length: 14 }, () => this.createWisp(true));
  }

  createWisp(randomX = false) {
    return {
      x: randomX ? Math.random() * this.canvas.width : -120,
      y: 60 + Math.random() * (this.canvas.height - 140),
      radius: 70 + Math.random() * 90,
      speedX: 12 + Math.random() * 20,
      alpha: 0.08 + Math.random() * 0.12,
    };
  }

  update(deltaTime) {
    this.time += deltaTime;
    for (const w of this.wisps) {
      w.x += w.speedX * deltaTime;
      if (w.x - w.radius > this.canvas.width) {
        Object.assign(w, this.createWisp(false));
      }
    }
  }

  render(ctx, player) {
    const { width, height } = this.canvas;
    const px = player.x + player.width / 2;
    const py = player.y + player.height / 2;

    // Distance-based fog gradient: clear near player, gradually hiding distant targets
    const distFog = ctx.createRadialGradient(px, py, 140, px, py, 520);
    distFog.addColorStop(0, 'rgba(22, 13, 10, 0)');
    distFog.addColorStop(0.55, 'rgba(28, 16, 12, 0.35)');
    distFog.addColorStop(1, 'rgba(22, 13, 10, 0.78)');

    ctx.save();
    ctx.fillStyle = distFog;
    ctx.fillRect(0, 0, width, height);

    // Animated drifting fog wisps
    for (const w of this.wisps) {
      const grad = ctx.createRadialGradient(w.x, w.y, 10, w.x, w.y, w.radius);
      grad.addColorStop(0, `rgba(180, 140, 120, ${w.alpha})`);
      grad.addColorStop(1, 'rgba(180, 140, 120, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
