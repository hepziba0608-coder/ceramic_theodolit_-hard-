import { CONFIG } from './config.js';
import { PUZZLES } from './puzzles.js';

export class GameHUD {
  constructor(canvas) {
    this.canvas = canvas;
  }

  render(ctx, state) {
    const { width, height } = this.canvas;
    const { theme } = CONFIG;
    const {
      chamber,
      aimDegrees,
      activeTargets,
      totalTargets,
      audioMuted,
      paused,
    } = state;

    ctx.save();

    // Top HUD bar
    ctx.fillStyle = 'rgba(18, 10, 8, 0.78)';
    ctx.fillRect(0, 0, width, 46);
    ctx.strokeStyle = theme.charcoalBorder;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 46);
    ctx.lineTo(width, 46);
    ctx.stroke();

    // Left: Level details & Objective
    ctx.fillStyle = theme.emberCore;
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      `Level ${chamber.puzzleIndex + 1}/${PUZZLES.length}: ${chamber.name.replace(/^Level \d+:\s*/, '')}`,
      14,
      19
    );

    ctx.fillStyle = theme.clayText;
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(
      `Objective: Align laser to activate all ${totalTargets} targets`,
      14,
      36
    );

    // Right: Progress, Aim, Timer, Audio, Pause
    const timerText =
      chamber.timeRemaining !== null
        ? ` | Time: ${Math.ceil(chamber.timeRemaining)}s`
        : '';
    ctx.fillStyle =
      chamber.timeRemaining !== null && chamber.timeRemaining <= 10
        ? '#ff6b6b'
        : theme.clayText;
    ctx.font = '13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(
      `Targets: ${activeTargets}/${totalTargets} | Aim: ${aimDegrees}°${timerText}`,
      width - 14,
      19
    );

    ctx.fillStyle = '#c8b6a6';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(
      `Audio: ${audioMuted ? 'OFF' : 'ON'} (M) | [P] Pause`,
      width - 14,
      36
    );

    // Bottom controls hint
    ctx.fillStyle = 'rgba(18, 10, 8, 0.65)';
    ctx.fillRect(12, height - 28, width - 24, 22);
    ctx.fillStyle = '#c8b6a6';
    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      'Move: A/D or Arrows | Jump: W/Space | Aim: Q/E or Mouse | Laser: F | Pause: P/Esc',
      width / 2,
      height - 13
    );

    // Pause Overlay
    if (paused) {
      ctx.fillStyle = 'rgba(12, 6, 4, 0.78)';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = theme.emberCore;
      ctx.font = 'bold 36px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', width / 2, height / 2 - 24);

      ctx.fillStyle = theme.clayText;
      ctx.font = '16px system-ui, sans-serif';
      ctx.fillText('Press P or Esc to Resume', width / 2, height / 2 + 16);
      ctx.fillText('Press R to Restart Level', width / 2, height / 2 + 44);
    }

    ctx.restore();
  }
}
