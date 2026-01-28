/**
 * FenceSprites - Brown wooden fence decorations at screen edges
 *
 * Loads fence PNG from assets/sprites/fence-3x.png (74x80)
 * Renders at 25% scale (19x20) to match sprite scaling
 * Fences appear at both left and right screen edges as decorative elements.
 */

import { SCREEN } from '../constants';

// Fence PNG dimensions and scaling
const FENCE_PNG = {
  width: 74,
  height: 80,
  scale: 0.25,         // 25% scale to match sprites
  displayWidth: 19,    // 74 * 0.25 ≈ 19
  displayHeight: 20,   // 80 * 0.25 = 20
} as const;

export const FENCE_CONFIG = {
  // Position constants (native 320x200 resolution)
  // Fences are inset from screen edges to match C64 original
  LEFT_X: 32,                // Inset 32px from left edge
  RIGHT_X: 288,              // Inset 32px from right edge (320 - 32)
  TOP_Y: 140,                // Start above ground line (GROUND_Y = 160)
} as const;

// Fence image cache
let fenceImage: HTMLImageElement | null = null;
let fenceLoaded = false;

/**
 * Load the fence PNG sprite
 * Call this at game startup
 */
export async function loadFenceSprite(): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = '/assets/sprites/fence-3x.png';

    img.onload = () => {
      fenceImage = img;
      fenceLoaded = true;
      console.log('Fence sprite loaded');
      resolve();
    };

    img.onerror = () => {
      console.warn('Failed to load fence sprite, using fallback');
      resolve(); // Don't reject - allow game to continue with fallback
    };
  });
}

/**
 * Render fence at given X position
 * Uses PNG sprite scaled to 25%, or fallback to programmatic rendering
 */
export function renderFence(
  ctx: CanvasRenderingContext2D,
  x: number
): void {
  const fenceTop = FENCE_CONFIG.TOP_Y;
  const fenceHeight = SCREEN.GAME_HEIGHT - fenceTop;

  if (fenceLoaded && fenceImage) {
    // Disable smoothing for crisp pixel art
    ctx.imageSmoothingEnabled = false;

    // Draw fence PNG scaled to 25%
    ctx.drawImage(
      fenceImage,
      x,
      fenceTop,
      FENCE_PNG.displayWidth,
      FENCE_PNG.displayHeight
    );
  } else {
    // Fallback: programmatic fence rendering
    ctx.fillStyle = '#664400';  // Brown

    const slatWidth = 3;
    const slatGap = 2;
    const numSlats = 4;
    const railHeight = 2;

    // Vertical slats
    for (let i = 0; i < numSlats; i++) {
      const slatX = x + (i * (slatWidth + slatGap));
      ctx.fillRect(slatX, fenceTop, slatWidth, fenceHeight);
    }

    // Horizontal rails
    const totalWidth = numSlats * slatWidth + (numSlats - 1) * slatGap;
    ctx.fillRect(x, fenceTop + 5, totalWidth, railHeight);
    ctx.fillRect(x, fenceTop + 15, totalWidth, railHeight);
  }
}

/**
 * Render both left and right fences
 * Call this during game rendering, after floor but before entities
 */
export function renderFences(ctx: CanvasRenderingContext2D): void {
  renderFence(ctx, FENCE_CONFIG.LEFT_X);
  renderFence(ctx, FENCE_CONFIG.RIGHT_X);
}
