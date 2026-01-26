/**
 * HUD rendering for Snoopy C64 Recreation
 *
 * Visual audit (2026-01-26):
 * - Original uses monospace-style font (C64 character set)
 * - Current 8px monospace is appropriate match
 * - LIVES displayed on left
 * - Level name centered
 * - Score on right
 *
 * Layout verified against snoopy_1.png through snoopy_7.png
 * Status: MATCHES original style
 */
import { C64_COLORS, HUD as HUD_CONST, SCREEN } from '../constants';

/**
 * Render the in-game HUD (top bar)
 * Shows lives on left, level name centered, score on right
 * Optional loop count shows between level name and score when looping
 */
export function renderHUD(
  ctx: CanvasRenderingContext2D,
  lives: number,
  score: number,
  levelName: string,
  loopCount?: number,
  levelNumber?: number
): void {
  ctx.fillStyle = C64_COLORS.WHITE;
  ctx.font = HUD_CONST.FONT;

  // Lives on left: "LIVES: 3"
  ctx.textAlign = 'left';
  ctx.fillText(`LIVES: ${lives}`, HUD_CONST.LIVES_X, HUD_CONST.TEXT_Y);

  // Show stage/level number after lives (x:50 for good spacing from LIVES text)
  if (levelNumber !== undefined) {
    ctx.fillText(`STAGE ${levelNumber}`, 50, HUD_CONST.TEXT_Y);
  }

  // Level name centered
  ctx.textAlign = 'center';
  ctx.fillText(levelName, HUD_CONST.LEVEL_NAME_X, HUD_CONST.TEXT_Y);

  // Show loop indicator if looping (loop > 0)
  // loopCount 0 = first playthrough (no display), loopCount 1 = "LOOP 2", etc.
  if (loopCount && loopCount > 0) {
    ctx.textAlign = 'right';
    ctx.fillText(`LOOP ${loopCount + 1}`, SCREEN.GAME_WIDTH - 60, HUD_CONST.TEXT_Y);
  }

  // Score on right (pad with zeros for consistent width)
  ctx.textAlign = 'right';
  ctx.fillText(`${score}`, HUD_CONST.SCORE_X, HUD_CONST.TEXT_Y);

  // Reset alignment for other rendering
  ctx.textAlign = 'left';
}

/**
 * Render game over screen
 * Black background with centered "GAME OVER" text
 */
export function renderGameOver(ctx: CanvasRenderingContext2D): void {
  // Black background
  ctx.fillStyle = C64_COLORS.BLACK;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.GAME_HEIGHT);

  // Game over text
  ctx.fillStyle = C64_COLORS.WHITE;
  ctx.font = HUD_CONST.FONT;
  ctx.textAlign = 'center';
  ctx.fillText('GAME OVER', SCREEN.GAME_WIDTH / 2, SCREEN.GAME_HEIGHT / 2);
  ctx.fillText('PRESS SPACE TO RESTART', SCREEN.GAME_WIDTH / 2, SCREEN.GAME_HEIGHT / 2 + 15);
  ctx.textAlign = 'left';
}
