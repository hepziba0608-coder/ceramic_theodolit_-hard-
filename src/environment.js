import { CONFIG } from './config.js';
import { PUZZLES } from './puzzles.js';

export class KilnChamber {
  constructor(canvas) {
    this.canvas = canvas;
    this.time = 0;
    this.puzzleIndex = 0;
    this.loadPuzzle(0);

    this.sparks = Array.from({ length: 18 }, () => this.createSpark());
  }

  loadPuzzle(index) {
    this.puzzleIndex = index % PUZZLES.length;
    const p = PUZZLES[this.puzzleIndex];
    this.name = p.name;
    this.platforms = p.platforms;
    this.gaps = p.gaps;
    this.reflectiveSurfaces = p.reflectiveSurfaces;
    this.targets = p.targets.map((t) => ({ ...t, activated: false }));
    this.thermalCracks = p.thermalCracks;
    this.movingPlatforms = (p.movingPlatforms || []).map((mp) => ({ ...mp, dx: 0, dy: 0 }));
    this.movingObstacles = (p.movingObstacles || []).map((mo) => ({ ...mo }));
    this.timeLimit = p.timeLimit || null;
    this.timeRemaining = this.timeLimit;
  }

  isTimeUp() {
    return this.timeRemaining !== null && this.timeRemaining <= 0 && !this.isPuzzleSolved();
  }

  getAllPlatforms() {
    return [...this.platforms, ...this.movingPlatforms];
  }

  isPuzzleSolved() {
    return this.targets.length > 0 && this.targets.every((t) => t.activated);
  }

  nextPuzzle() {
    this.loadPuzzle(this.puzzleIndex + 1);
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

    if (this.timeRemaining !== null && !this.isPuzzleSolved()) {
      this.timeRemaining = Math.max(0, this.timeRemaining - deltaTime);
    }

    for (const mp of this.movingPlatforms) {
      const prevX = mp.x;
      const prevY = mp.y;
      mp.x = mp.startX + Math.sin(this.time * mp.speed) * mp.rangeX;
      mp.y = mp.startY + Math.sin(this.time * mp.speed) * mp.rangeY;
      mp.dx = mp.x - prevX;
      mp.dy = mp.y - prevY;
    }

    for (const mo of this.movingObstacles) {
      mo.x = mo.startX + Math.sin(this.time * mo.speed) * mo.rangeX;
      mo.y = mo.startY + Math.sin(this.time * mo.speed) * mo.rangeY;
    }

    for (const spark of this.sparks) {
      spark.y -= spark.speedY * deltaTime;
      spark.alpha -= 0.18 * deltaTime;
      if (spark.alpha <= 0 || spark.y < 120) {
        Object.assign(spark, this.createSpark());
      }
    }
  }

  checkLaserTargets(segments) {
    for (const target of this.targets) {
      target.activated = false;
      for (const seg of segments) {
        if (this.pointToSegmentDist(target.x, target.y, seg) <= target.radius) {
          target.activated = true;
          break;
        }
      }
    }
  }

  checkPlayerHazards(player) {
    const hazards = [...this.thermalCracks, ...this.movingObstacles];
    for (const c of hazards) {
      const overlap =
        player.x < c.x + c.width &&
        player.x + player.width > c.x &&
        player.y < c.y + c.height &&
        player.y + player.height > c.y;
      if (overlap) return true;
    }
    return false;
  }

  pointToSegmentDist(px, py, seg) {
    const dx = seg.endX - seg.startX;
    const dy = seg.endY - seg.startY;
    const lenSq = dx * dx + dy * dy;
    if (lenSq === 0) return Math.hypot(px - seg.startX, py - seg.startY);
    const t = Math.max(0, Math.min(1, ((px - seg.startX) * dx + (py - seg.startY) * dy) / lenSq));
    const projX = seg.startX + t * dx;
    const projY = seg.startY + t * dy;
    return Math.hypot(px - projX, py - projY);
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

    // Ceramic platforms (static + moving)
    for (const p of this.getAllPlatforms()) {
      const isGlazed = p.type === 'glazed';
      ctx.fillStyle = isGlazed ? '#c96a42' : '#8f472e';
      ctx.strokeStyle = isGlazed ? theme.emberCore : theme.charcoalBorder;
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.roundRect(p.x, p.y, p.width, p.height, 4);
      ctx.fill();
      ctx.stroke();

      // Top ceramic glaze highlight
      ctx.fillStyle = isGlazed ? 'rgba(255, 235, 200, 0.4)' : 'rgba(255, 200, 170, 0.2)';
      ctx.fillRect(p.x + 3, p.y + 2, p.width - 6, 4);

      // Ceramic tile seam lines
      ctx.strokeStyle = 'rgba(40, 16, 10, 0.35)';
      ctx.lineWidth = 1;
      for (let sx = p.x + 32; sx < p.x + p.width - 8; sx += 32) {
        ctx.beginPath();
        ctx.moveTo(sx, p.y + 2);
        ctx.lineTo(sx, p.y + p.height - 2);
        ctx.stroke();
      }
    }

    // Reflective ceramic mirror surfaces
    for (const s of this.reflectiveSurfaces) {
      ctx.save();
      ctx.strokeStyle = '#7bdff2';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();

      ctx.strokeStyle = '#e0fbfc';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();
      ctx.restore();
    }

    // Glowing ceramic targets
    for (const t of this.targets) {
      ctx.save();
      const pulse = 0.85 + Math.sin(this.time * 6) * 0.15;

      if (t.activated) {
        ctx.fillStyle = `rgba(80, 250, 150, ${0.3 * pulse})`;
        ctx.beginPath();
        ctx.arc(t.x, t.y, t.radius + 8 * pulse, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = t.activated ? '#50fa96' : '#3b2018';
      ctx.strokeStyle = t.activated ? '#eafff2' : theme.emberGlow;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = t.activated ? '#ffffff' : theme.emberCore;
      ctx.beginPath();
      ctx.arc(t.x, t.y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Glowing thermal cracks (obstacles)
    for (const c of this.thermalCracks) {
      ctx.save();
      const pulse = 0.75 + Math.sin(this.time * 8) * 0.25;

      ctx.fillStyle = `rgba(255, 69, 30, ${0.45 * pulse})`;
      ctx.fillRect(c.x - 3, c.y - 3, c.width + 6, c.height + 6);

      ctx.fillStyle = '#ff451e';
      ctx.fillRect(c.x, c.y, c.width, c.height);

      ctx.strokeStyle = '#ffd166';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(c.x + 2, c.y + c.height / 2);
      ctx.lineTo(c.x + c.width * 0.35, c.y + 2);
      ctx.lineTo(c.x + c.width * 0.65, c.y + c.height - 2);
      ctx.lineTo(c.x + c.width - 2, c.y + c.height / 2);
      ctx.stroke();
      ctx.restore();
    }

    // Moving chamber obstacles (glowing ember blocks)
    for (const mo of this.movingObstacles) {
      ctx.save();
      ctx.fillStyle = '#d9381e';
      ctx.strokeStyle = theme.emberCore;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(mo.x, mo.y, mo.width, mo.height, 4);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}
