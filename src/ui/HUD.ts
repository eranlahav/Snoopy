/**
 * UI overlays for Snoopy C64 Recreation
 *
 * The original shows a two-line HUD bar at the top of the playfield
 * (same blue as the screen border, so they blend together):
 *   Line 1: (C) RADARSOFT 1984  PROGRAM BY C KRAMER
 *   Line 2: LIVES: 3 LEVEL 01: LOOK OUT SNOOPY
 * Verified against video frames (Screenshots/video-frames/).
 */
import { C64_COLORS, HUD as HUD_CONST, SCREEN } from '../constants';

const LINE1 = '(C) RADARSOFT 1984  PROGRAM BY C KRAMER';

/**
 * Build the second HUD line (the part that types out on transitions)
 */
export function buildStatusLine(lives: number, levelNumber: number, levelName: string): string {
  const nn = String(levelNumber).padStart(2, '0');
  return `LIVES: ${lives} LEVEL ${nn}: ${levelName}`;
}

/**
 * Render the top HUD bar.
 * @param typedChars If provided, only that many characters of line 2 are
 *                   shown (level-transition typing effect). Omit for full.
 */
export function renderTopBar(
  ctx: CanvasRenderingContext2D,
  lives: number,
  levelNumber: number,
  levelName: string,
  typedChars?: number
): void {
  // Bar background (same blue as border so they blend)
  ctx.fillStyle = C64_COLORS.BORDER_BLUE;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.TOP_BAR_HEIGHT);

  ctx.fillStyle = C64_COLORS.HUD_TEXT;
  ctx.font = HUD_CONST.FONT;
  ctx.textAlign = 'left';

  // Line 1: copyright (always fully visible)
  ctx.fillText(LINE1, 4, 7);

  // Line 2: lives + level (types out during transitions)
  let status = buildStatusLine(lives, levelNumber, levelName);
  if (typedChars !== undefined) {
    status = status.substring(0, typedChars);
  }
  ctx.fillText(status, 4, 14);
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
  ctx.textAlign = 'left';
}
