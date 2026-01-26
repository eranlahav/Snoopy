/**
 * TitleScreen - Renders the game's title screen
 *
 * Displays:
 * - "RADARSOFT PROUDLY PRESENTS:" header
 * - "SnOOPy" logo with olive/yellow coloring
 * - "HIT ANY KEY TO START" prompt
 * - Copyright credit line
 * - Snoopy sprite
 */

import { SCREEN, C64_COLORS, TITLE_SCREEN } from '../constants';
import { getPlayerSprite, renderSprite } from '../sprites/SpriteRenderer';
import { PlayerState } from '../types';

/**
 * Render the complete title screen
 * @param ctx Canvas context to render to
 */
export function renderTitleScreen(ctx: CanvasRenderingContext2D): void {
  // Background (same cyan as game)
  ctx.fillStyle = C64_COLORS.BACKGROUND;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.GAME_HEIGHT);

  // Top bar (black, same as game HUD area)
  ctx.fillStyle = C64_COLORS.BLACK;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.TOP_BAR_HEIGHT);

  // Header text: "RADARSOFT PROUDLY PRESENTS:"
  ctx.font = TITLE_SCREEN.HEADER_FONT;
  ctx.textAlign = 'center';
  ctx.fillStyle = TITLE_SCREEN.HEADER_COLOR;
  ctx.fillText(
    TITLE_SCREEN.HEADER_TEXT,
    SCREEN.GAME_WIDTH / 2,
    TITLE_SCREEN.HEADER_Y
  );

  // Logo: "SnOOPy" with per-letter coloring
  renderSnoopyLogo(ctx, TITLE_SCREEN.LOGO_Y);

  // Prompt: "HIT ANY KEY TO START"
  ctx.font = TITLE_SCREEN.HEADER_FONT;
  ctx.fillStyle = TITLE_SCREEN.PROMPT_COLOR;
  ctx.fillText(
    TITLE_SCREEN.PROMPT_TEXT,
    SCREEN.GAME_WIDTH / 2,
    TITLE_SCREEN.PROMPT_Y
  );

  // Credit: "COPYRIGHT '84 PROGRAM BY C.KRAMER"
  ctx.fillStyle = TITLE_SCREEN.CREDIT_COLOR;
  ctx.fillText(
    TITLE_SCREEN.CREDIT_TEXT,
    SCREEN.GAME_WIDTH / 2,
    TITLE_SCREEN.CREDIT_Y
  );

  // Snoopy sprite (idle, facing right)
  const sprite = getPlayerSprite(PlayerState.IDLE, true, 0);
  if (sprite) {
    renderSprite(ctx, sprite, TITLE_SCREEN.SPRITE_X, TITLE_SCREEN.SPRITE_Y, false);
  }

  // Reset text alignment
  ctx.textAlign = 'left';
}

/**
 * Render the "SnOOPy" logo with alternating colors
 * S, n, P, y = olive green
 * O, O = yellow/gold
 */
function renderSnoopyLogo(ctx: CanvasRenderingContext2D, y: number): void {
  ctx.font = TITLE_SCREEN.LOGO_FONT;
  ctx.textAlign = 'left';

  // Letter definitions with colors
  const letters: Array<{ char: string; color: string }> = [
    { char: 'S', color: TITLE_SCREEN.LOGO_OLIVE },
    { char: 'n', color: TITLE_SCREEN.LOGO_OLIVE },
    { char: 'O', color: TITLE_SCREEN.LOGO_YELLOW },
    { char: 'O', color: TITLE_SCREEN.LOGO_YELLOW },
    { char: 'P', color: TITLE_SCREEN.LOGO_OLIVE },
    { char: 'y', color: TITLE_SCREEN.LOGO_OLIVE },
  ];

  // Calculate total width for centering
  let totalWidth = 0;
  for (const letter of letters) {
    totalWidth += ctx.measureText(letter.char).width;
  }

  // Starting X position (centered)
  let x = (SCREEN.GAME_WIDTH - totalWidth) / 2;

  // Render each letter with its color
  for (const letter of letters) {
    ctx.fillStyle = letter.color;
    ctx.fillText(letter.char, x, y);
    x += ctx.measureText(letter.char).width;
  }

  // Reset alignment
  ctx.textAlign = 'left';
}
