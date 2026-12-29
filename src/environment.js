import { CONFIG } from './config.js';

export class KilnChamber {
  constructor(canvas) {
    this.canvas = canvas;
    this.time = 0;

    // Ceramic platforms arranged across the kiln chamber with traversal gaps
    this.platforms = [
      { x: 40, y: 480, width: 170, height: 24, type: 'stoneware' },
      { x: 265, y: 430, width: 130, height: 22, type: 'glazed' },
      { x: 455, y: 380, width: 140, height: 22, type: 'stoneware' },
      { x: 645, y: 450, width: 115, height: 24, type: 'glazed' },
      { x: 160, y: 310, width: 150, height: 20, type: 'glazed' },
      { x: 390, y: 260, width: 160, height: 20, type: 'stoneware' },
    ];

    // Gaps between lower-level platforms (hazard/ash pits)
    this.gaps = [
      { x: 210, width: 55 },
      { x: 395, width: 60 },
      { x: 595, width: 50 },
    ];

    this.sparks = Array.from({ length: 18 }, () => this.createSpark());
  }

  createSpark() {
    return {
      x: 60 + Math.random() * (this.canvas.width - 120),
      y: this.canvas.height - 20 - Math.random() * 60,
      radius: 1 + Math.random() * 2,
      speedY: 20 + Math.random() * 35,
      alpha: 0.4 + Math.random() * 0.6,
    };
  }

  update(deltaTime) {
    this.time += deltaTime;
    for (const spark of this.sparks) {
      spark.y -= spark.speedY * deltaTime;
      spark.alpha -= 0.18 * deltaTime;
      if (spark.alpha <= 0 || spark.y < 120) {
        Object.assign(spark, this.createSpark());
      }
    }
  }

  render(ctx) {
    const { width, height } = this.canvas;
    const { theme } = CONFIG;

    // Chamber background
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#120a08');
    bg.addColorStop(0.7, '#24120c');
    bg.addColorStop(1, '#36160c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Kiln brick arch walls
    ctx.strokeStyle = '#3d1f15';
    ctx.lineWidth = 18;
    ctx.strokeRect(9, 9, width - 18, height - 18);

    // Glowing ember floor beneath gaps
    const floorGlow = ctx.createLinearGradient(0, height - 70, 0, height);
    floorGlow.addColorStop(0, 'rgba(255, 107, 43, 0)');
    floorGlow.addColorStop(1, 'rgba(255, 107, 43, 0.45)');
    ctx.fillStyle = floorGlow;
    ctx.fillRect(0, height - 70, width, 70);

    // Highlight gap zones
    for (const gap of this.gaps) {
      ctx.fillStyle = 'rgba(255, 180, 70, 0.22)';
      ctx.fillRect(gap.x, height - 24, gap.width, 24);
    }

    // Floating kiln sparks
    for (const spark of this.sparks) {
      ctx.fillStyle = `rgba(255, 209, 102, ${Math.max(0, spark.alpha)})`;
      ctx.beginPath();
      ctx.arc(spark.x, spark.y, spark.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ceramic platforms
    for (const p of this.platforms) {
      const isGlazed = p.type === 'glazed';
      ctx.fillStyle = isGlazed ? '#c96a42' : '#8f472e';
      ctx.strokeStyle = isGlazed ? theme.emberCore : theme.charcoalBorder;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.width, p.height, 4);
      ctx.fill();
      ctx.stroke();

      // Top ceramic glaze highlight
      ctx.fillStyle = isGlazed ? 'rgba(255, 235, 200, 0.35)' : 'rgba(255, 200, 170, 0.18)';
      ctx.fillRect(p.x + 3, p.y + 2, p.width - 6, 4);
    }
  }
}
