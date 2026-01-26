/**
 * FenceSprites - Brown wooden fence decorations at screen edges
 *
 * Fences appear at both left and right screen edges as decorative
 * elements matching the original C64 game. They do not affect gameplay.
 * Structure: 3 vertical posts with 2 horizontal rails.
 */

import { C64_COLORS, SCREEN } from '../constants';

export const FENCE_CONFIG = {
  // Position constants (native 320x200 resolution)
  LEFT_X: 0,
  RIGHT_X: 296,            // 320 - fence width (24)
  WIDTH: 24,
  TOP_Y: 120,              // Start above ground line (GROUND_Y = 160)
  // Fence extends to bottom of screen
} as const;

/**
 * Render wooden fence at given X position
 * Fence design: 3 vertical posts with 2 horizontal rails
 * Based on visual analysis of Screenshots/snoopy_1.png
 */
export function renderFence(
  ctx: CanvasRenderingContext2D,
  x: number
): void {
  ctx.fillStyle = C64_COLORS.FENCE;  // Brown #664400

  // Configuration based on screenshot pixel analysis
  const postWidth = 4;
  const postGap = 6;
  const railHeight = 4;
  const fenceTop = FENCE_CONFIG.TOP_Y;
  const fenceHeight = SCREEN.GAME_HEIGHT - fenceTop;

  // 3 vertical posts
  for (let i = 0; i < 3; i++) {
    const postX = x + (i * (postWidth + postGap));
    ctx.fillRect(postX, fenceTop, postWidth, fenceHeight);
  }

  // 2 horizontal rails (connecting posts)
  const railWidth = 2 * postWidth + 2 * postGap;  // Spans all 3 posts
  const topRailY = fenceTop + 8;
  const bottomRailY = fenceTop + 28;

  ctx.fillRect(x, topRailY, railWidth, railHeight);
  ctx.fillRect(x, bottomRailY, railWidth, railHeight);
}

/**
 * Render both left and right fences
 * Call this during game rendering, after floor but before entities
 */
export function renderFences(ctx: CanvasRenderingContext2D): void {
  renderFence(ctx, FENCE_CONFIG.LEFT_X);
  renderFence(ctx, FENCE_CONFIG.RIGHT_X);
}
