import { CONFIG } from './config.js';

export class Player {
  constructor(x, y, canvas) {
    this.startX = x;
    this.startY = y;
    this.x = x;
    this.y = y;
    this.width = 28;
    this.height = 38;
    this.canvas = canvas;

    this.vx = 0;
    this.vy = 0;
    this.speed = 240;
    this.jumpForce = -480;
    this.gravity = 1200;
    this.onGround = false;
    this.facing = 1; // 1 = right, -1 = left

    this.keys = {
      left: false,
      right: false,
      jump: false,
    };

    this.bindEvents();
  }

  bindEvents() {
    this.handleKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.keys.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.keys.right = true;
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        this.keys.jump = true;
      }
    };

    this.handleKeyUp = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        this.keys.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        this.keys.right = false;
      } else if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        this.keys.jump = false;
      }
    };

    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
  }

  respawn() {
    this.x = this.startX;
    this.y = this.startY;
    this.vx = 0;
    this.vy = 0;
    this.onGround = false;
  }

  update(deltaTime, platforms) {
    // Horizontal movement
    this.vx = 0;
    if (this.keys.left) {
      this.vx -= this.speed;
      this.facing = -1;
    }
    if (this.keys.right) {
      this.vx += this.speed;
      this.facing = 1;
    }

    // Jump
    if (this.keys.jump && this.onGround) {
      this.vy = this.jumpForce;
      this.onGround = false;
    }

    // Gravity
    this.vy += this.gravity * deltaTime;

    const prevBottom = this.y + this.height;
    this.x += this.vx * deltaTime;
    this.y += this.vy * deltaTime;

    // Keep within kiln chamber walls
    const wallMargin = 18;
    if (this.x < wallMargin) this.x = wallMargin;
    if (this.x + this.width > this.canvas.width - wallMargin) {
      this.x = this.canvas.width - wallMargin - this.width;
    }

    // Platform collision (landing on top)
    this.onGround = false;
    if (this.vy >= 0) {
      for (const p of platforms) {
        const withinX = this.x + this.width > p.x && this.x < p.x + p.width;
        const crossedTop = prevBottom <= p.y + 4 && this.y + this.height >= p.y;
        if (withinX && crossedTop) {
          this.y = p.y - this.height;
          this.vy = 0;
          this.onGround = true;
          if (p.dx) this.x += p.dx;
          if (p.dy) this.y += p.dy;
          break;
        }
      }
    }

    // Respawn if fallen into a gap
    if (this.y > this.canvas.height + 40) {
      this.respawn();
    }
  }

  render(ctx) {
    const { theme } = CONFIG;

    // Ceramic body
    ctx.fillStyle = '#e09f7d';
    ctx.strokeStyle = theme.charcoalBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.width, this.height, 6);
    ctx.fill();
    ctx.stroke();

    // Glowing kiln-ember visor/eye facing movement direction
    const eyeX = this.facing === 1 ? this.x + this.width - 10 : this.x + 4;
    ctx.fillStyle = theme.emberCore;
    ctx.fillRect(eyeX, this.y + 10, 6, 6);
  }
}
