/**
 * TitleScreen - Renders the game's title screen
 *
 * Displays:
 * - "RADARSOFT PROUDLY PRESENTS:" header (black text)
 * - "SnOOPy" logo with pixel-art block letters (rainbow cycling colors)
 * - "HIT ANY KEY TO START" prompt (black text)
 * - Copyright credit line (black text)
 * - Demo walking Snoopy sprite
 */

import { SCREEN, C64_COLORS, TITLE_SCREEN } from '../constants';
import { renderSprite } from '../sprites/SpriteRenderer';
import { getPngSprite } from '../sprites/PngSpriteLoader';
import { SPRITE_CONFIG } from '../sprites/SnoopySprites';
import { getLogoLetters, LogoLetter } from '../sprites/TitleLogoSprites';

// Rainbow palette for color cycling (8 vivid C64 colors)
const RAINBOW_PALETTE = [
  C64_COLORS.RED,          // #880000
  C64_COLORS.ORANGE,       // #DD8855
  C64_COLORS.YELLOW,       // #EEEE77
  C64_COLORS.GREEN,        // #00CC55
  C64_COLORS.CYAN,         // #AAFFEE
  C64_COLORS.LIGHT_BLUE,   // #0088FF
  C64_COLORS.PURPLE,       // #CC44CC
  C64_COLORS.LIGHT_RED,    // #FF7777
];

// Animation constants
const COLOR_CYCLE_FRAMES = 10;  // Frames between color shifts
const DEMO_WALK_SPEED = 1.5;    // Pixels per update
const DEMO_WALK_FRAME_MS = 150; // Walk animation timing
const DEMO_SNOOPY_Y = TITLE_SCREEN.SPRITE_Y; // Same Y as original sprite position

// Module-level animation state
let frameCounter = 0;
let colorOffset = 0;
let demoSnoopyX = -SPRITE_CONFIG.width;  // Start off-screen left
let demoWalkFrame = 0;
let walkFrameTimer = 0;

/**
 * Reset title screen animation state
 * Call when starting game to ensure fresh animation on return
 */
export function resetTitleScreen(): void {
  frameCounter = 0;
  colorOffset = 0;
  demoSnoopyX = -SPRITE_CONFIG.width;
  demoWalkFrame = 0;
  walkFrameTimer = 0;
}

/**
 * Update title screen animations
 * @param dt Delta time in milliseconds
 */
export function updateTitleScreen(dt: number): void {
  // Color cycling - shift every 10 frames
  frameCounter++;
  if (frameCounter >= COLOR_CYCLE_FRAMES) {
    frameCounter = 0;
    colorOffset = (colorOffset + 1) % RAINBOW_PALETTE.length;
  }

  // Demo walk movement
  demoSnoopyX += DEMO_WALK_SPEED;
  if (demoSnoopyX > SCREEN.GAME_WIDTH + 20) {
    demoSnoopyX = -SPRITE_CONFIG.width - 20;  // Wrap with margin
  }

  // Walk animation frame
  walkFrameTimer += dt;
  if (walkFrameTimer >= DEMO_WALK_FRAME_MS) {
    walkFrameTimer -= DEMO_WALK_FRAME_MS;
    demoWalkFrame = demoWalkFrame === 0 ? 1 : 0;
  }
}

/**
 * Get cycling color for a letter based on its index
 */
function getCyclingColor(letterIndex: number): string {
  const paletteIndex = (letterIndex + colorOffset) % RAINBOW_PALETTE.length;
  return RAINBOW_PALETTE[paletteIndex];
}

/**
 * Render the complete title screen
 * @param ctx Canvas context to render to
 */
export function renderTitleScreen(ctx: CanvasRenderingContext2D): void {
  // Background (light gray like original C64)
  ctx.fillStyle = C64_COLORS.BACKGROUND;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.GAME_HEIGHT);

  // Header text: "RADARSOFT PROUDLY PRESENTS:" - BLACK text
  ctx.font = TITLE_SCREEN.HEADER_FONT;
  ctx.textAlign = 'center';
  ctx.fillStyle = C64_COLORS.BLACK;
  ctx.fillText(
    TITLE_SCREEN.HEADER_TEXT,
    SCREEN.GAME_WIDTH / 2,
    TITLE_SCREEN.HEADER_Y
  );

  // Logo: "SnOOPy" with pixel-art block letters
  renderSnoopyLogo(ctx, TITLE_SCREEN.LOGO_Y);

  // Prompt: "HIT ANY KEY TO START" - BLACK text
  ctx.font = TITLE_SCREEN.HEADER_FONT;
  ctx.fillStyle = C64_COLORS.BLACK;
  ctx.fillText(
    TITLE_SCREEN.PROMPT_TEXT,
    SCREEN.GAME_WIDTH / 2,
    TITLE_SCREEN.PROMPT_Y
  );

  // Credit: "COPYRIGHT '84 PROGRAM BY C.KRAMER" - BLACK text
  ctx.fillStyle = C64_COLORS.BLACK;
  ctx.fillText(
    TITLE_SCREEN.CREDIT_TEXT,
    SCREEN.GAME_WIDTH / 2,
    TITLE_SCREEN.CREDIT_Y
  );

  // Demo walking Snoopy (replacing static idle sprite)
  const walkSpriteName = demoWalkFrame === 0 ? 'WALK1' : 'WALK2';
  const sprite = getPngSprite(walkSpriteName, true);  // Always facing right
  if (sprite) {
    renderSprite(ctx, sprite, demoSnoopyX, DEMO_SNOOPY_Y, false);
  }

  // Reset text alignment
  ctx.textAlign = 'left';
}

/**
 * Render the "SnOOPy" logo with pixel-art block letters
 * Each letter cycles through rainbow colors
 */
function renderSnoopyLogo(ctx: CanvasRenderingContext2D, y: number): void {
  // Get letters with placeholder colors (we'll override with cycling colors)
  const letters = getLogoLetters(TITLE_SCREEN.LOGO_GREEN, TITLE_SCREEN.LOGO_YELLOW);
  const scale = 1.5;  // Scale factor to match original size

  // Use actual widths from bitmask (trim trailing zeros)
  const actualWidths = letters.map(letter => {
    let maxWidth = 0;
    for (const row of letter.bitmask) {
      // Find rightmost non-zero pixel
      for (let i = row.length - 1; i >= 0; i--) {
        if (row[i] !== '0') {
          maxWidth = Math.max(maxWidth, i + 1);
          break;
        }
      }
    }
    return Math.floor(maxWidth * scale);
  });

  // Calculate total width for centering (with small negative spacing for tighter fit)
  const letterSpacing = -2;  // Negative for tighter spacing like original
  let totalWidth = actualWidths.reduce((sum, w) => sum + w, 0);
  totalWidth += letterSpacing * (letters.length - 1);

  // Starting X position (centered)
  let x = Math.floor((SCREEN.GAME_WIDTH - totalWidth) / 2);

  // Render each letter with cycling color
  for (let i = 0; i < letters.length; i++) {
    const cyclingColor = getCyclingColor(i);
    renderPixelLetterWithColor(ctx, letters[i], x, y, scale, cyclingColor);
    x += actualWidths[i] + letterSpacing;
  }
}

/**
 * Render a single pixel-art letter from bitmask with cycling color
 * @param ctx Canvas context
 * @param letter Letter configuration with bitmask
 * @param x X position
 * @param y Y position
 * @param scale Scale factor (default 1.5 to match original size)
 * @param fillColor Override fill color (cycling rainbow color)
 */
function renderPixelLetterWithColor(
  ctx: CanvasRenderingContext2D,
  letter: LogoLetter,
  x: number,
  y: number,
  scale: number,
  fillColor: string
): void {
  const { bitmask } = letter;

  for (let row = 0; row < bitmask.length; row++) {
    const rowData = bitmask[row];
    for (let col = 0; col < rowData.length; col++) {
      const pixel = rowData[col];
      if (pixel === '0') continue; // transparent

      if (pixel === '1') {
        // Black outline (always black)
        ctx.fillStyle = C64_COLORS.BLACK;
      } else if (pixel === '2') {
        // Fill color (cycling rainbow)
        ctx.fillStyle = fillColor;
      }

      // Scale the pixel
      const px = Math.floor(x + col * scale);
      const py = Math.floor(y + row * scale);
      const pw = Math.ceil(scale);
      const ph = Math.ceil(scale);
      ctx.fillRect(px, py, pw, ph);
    }
  }
}
