import { C64_COLORS, HUD as HUD_CONST, SCREEN } from '../constants';

/**
 * Render the in-game HUD (top bar)
 * Shows lives on left, level name centered, score on right
 */
export function renderHUD(
  ctx: CanvasRenderingContext2D,
  lives: number,
  score: number,
  levelName: string
): void {
  ctx.fillStyle = C64_COLORS.WHITE;
  ctx.font = HUD_CONST.FONT;

  // Lives on left: "LIVES: 3"
  ctx.textAlign = 'left';
  ctx.fillText(`LIVES: ${lives}`, HUD_CONST.LIVES_X, HUD_CONST.TEXT_Y);

  // Level name centered
  ctx.textAlign = 'center';
  ctx.fillText(levelName, HUD_CONST.LEVEL_NAME_X, HUD_CONST.TEXT_Y);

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
