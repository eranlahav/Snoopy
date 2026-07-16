/**
 * SpriteRenderer - PNG and Bitmask sprite rendering
 *
 * Supports two modes:
 * 1. PNG mode: Loads external PNG images for player sprites
 * 2. Bitmask mode: Converts binary string bitmasks to ImageData (for hazards)
 *
 * Uses sprite cache to avoid runtime conversion overhead.
 * Supports horizontal flipping for direction changes.
 */

import { SPRITE_CONFIG } from './SnoopySprites';
import {
  SPIKE_SPRITE,
  SKULL_SPRITE,
  HAZARD_CONFIG
} from './HazardSprites';
import {
  loadSnoopyPngSprites,
  getPngSprite,
} from './PngSpriteLoader';
import { PlayerState } from '../types';
import { C64_COLORS } from '../constants';

// Flag to track if PNG sprites are in use
let usePngSprites = false;

// Sprite cache for pre-converted ImageData
const spriteCache: Map<string, ImageData> = new Map();

// Temporary canvas for rendering with transparency
let tempCanvas: HTMLCanvasElement | null = null;
let tempCtx: CanvasRenderingContext2D | null = null;

/**
 * Parse hex color to RGB components
 */
function parseColor(hex: string): { r: number; g: number; b: number } {
  // Remove # if present
  const cleanHex = hex.replace('#', '');
  return {
    r: parseInt(cleanHex.slice(0, 2), 16),
    g: parseInt(cleanHex.slice(2, 4), 16),
    b: parseInt(cleanHex.slice(4, 6), 16),
  };
}

/**
 * Convert a bitmask array to ImageData
 * Supports both binary (0/1) and ternary (0/1/2) bitmasks:
 * - 0 = transparent
 * - 1 = outline color (outlineColor if provided, else primary color)
 * - 2 = fill color (primary color)
 *
 * @param bitmask Array of strings, each string is a row of '0', '1', or '2'
 * @param color Hex color string for fill/primary color (e.g., '#FFFFFF')
 * @param ctx Canvas context for creating ImageData
 * @param width Sprite width (default: 16)
 * @param height Sprite height (default: 16)
 * @param outlineColor Optional hex color for outline ('1' pixels)
 */
export function createSpriteFromBitmask(
  bitmask: string[],
  color: string,
  ctx: CanvasRenderingContext2D,
  width: number = SPRITE_CONFIG.width,
  height: number = SPRITE_CONFIG.height,
  outlineColor?: string
): ImageData {
  const imageData = ctx.createImageData(width, height);
  const fillRgb = parseColor(color);
  // Use outlineColor if provided, otherwise fall back to primary color
  const outlineRgb = outlineColor ? parseColor(outlineColor) : fillRgb;

  for (let y = 0; y < height; y++) {
    const row = bitmask[y] || '';
    for (let x = 0; x < width; x++) {
      const pixel = row[x] || '0';
      const index = (y * width + x) * 4;

      if (pixel === '2') {
        // Fill pixel - use primary color
        imageData.data[index] = fillRgb.r;       // R
        imageData.data[index + 1] = fillRgb.g;   // G
        imageData.data[index + 2] = fillRgb.b;   // B
        imageData.data[index + 3] = 255;         // A (opaque)
      } else if (pixel === '1') {
        // Outline pixel - use outlineColor if provided, else primary color
        imageData.data[index] = outlineRgb.r;    // R
        imageData.data[index + 1] = outlineRgb.g;// G
        imageData.data[index + 2] = outlineRgb.b;// B
        imageData.data[index + 3] = 255;         // A (opaque)
      } else {
        // Transparent pixel (pixel === '0' or anything else)
        imageData.data[index] = 0;       // R
        imageData.data[index + 1] = 0;   // G
        imageData.data[index + 2] = 0;   // B
        imageData.data[index + 3] = 0;   // A (transparent)
      }
    }
  }

  return imageData;
}

// Note: flipImageData removed - flipping now handled in PngSpriteLoader

/**
 * Initialize sprite cache with all Snoopy sprites (bitmask mode - legacy)
 * Call this once at game startup with the game canvas context
 */
export function initSpriteCache(_ctx: CanvasRenderingContext2D): void {
  // Note: This function kept for hazard sprites initialization
  // Player sprites now use PNG mode via initPngSpriteCache()

  // Initialize temporary canvas for rendering with transparency
  // Uses dimensions from SPRITE_CONFIG (now 65x85 for PNG sprites)
  tempCanvas = document.createElement('canvas');
  tempCanvas.width = SPRITE_CONFIG.width;
  tempCanvas.height = SPRITE_CONFIG.height;
  tempCtx = tempCanvas.getContext('2d');
}

/**
 * Initialize PNG sprite cache for player sprites
 * Call this before starting the game loop
 */
export async function initPngSpriteCache(): Promise<void> {
  await loadSnoopyPngSprites();
  usePngSprites = true;
  console.log('PNG sprite cache initialized');
}

/**
 * Get the appropriate sprite for the player's current state
 * Returns PNG image/canvas when PNG mode is active
 * @param state Current player state (IDLE, WALK, JUMP, FALL, DEAD)
 * @param facingRight True if facing right, false if facing left
 * @param walkFrame Current walk animation frame (0 or 1)
 */
export function getPlayerSprite(
  state: PlayerState,
  facingRight: boolean,
  walkFrame: number
): HTMLImageElement | HTMLCanvasElement | null {
  let spriteName: string;

  switch (state) {
    case PlayerState.IDLE:
      spriteName = 'IDLE';
      break;
    case PlayerState.WALK:
      // Alternate between WALK1 and WALK2 for animation
      spriteName = walkFrame === 0 ? 'WALK1' : 'WALK2';
      break;
    case PlayerState.JUMP:
    case PlayerState.FALL:
      // Use jump sprite for both jumping and falling
      spriteName = 'JUMP';
      break;
    case PlayerState.DEAD:
      spriteName = 'DEAD';
      break;
    default:
      spriteName = 'IDLE';
  }

  // Use PNG sprites (new mode)
  if (usePngSprites) {
    return getPngSprite(spriteName, facingRight);
  }

  // Fallback to legacy bitmask (should not happen)
  return null;
}

/**
 * Render a PNG sprite at the given position with transparency support
 *
 * Scales 135x255 PNG down to 34x64 (25% scale) for pixel-sharp rendering
 *
 * @param ctx Target canvas context
 * @param sprite HTMLImageElement or HTMLCanvasElement to render
 * @param x X position (will be floored for pixel-perfect)
 * @param y Y position (will be floored for pixel-perfect)
 * @param flipped Whether to flip sprite vertically (upside-down for death)
 */
export function renderSprite(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLImageElement | HTMLCanvasElement | null,
  x: number,
  y: number,
  flipped: boolean = false
): void {
  if (!sprite) return;

  // Math.floor ensures pixel-perfect positioning
  const floorX = Math.floor(x);
  const floorY = Math.floor(y);

  // Scale to 25% of original PNG size (135x255 -> 34x64)
  const displayWidth = SPRITE_CONFIG.width;   // 34
  const displayHeight = SPRITE_CONFIG.height; // 64

  // Disable image smoothing for crisp pixel art scaling
  ctx.imageSmoothingEnabled = false;

  if (flipped) {
    // Flip vertically for death animation (upside-down)
    ctx.save();
    ctx.translate(floorX + displayWidth / 2, floorY + displayHeight / 2);
    ctx.scale(1, -1);
    ctx.drawImage(sprite, -displayWidth / 2, -displayHeight / 2, displayWidth, displayHeight);
    ctx.restore();
  } else {
    // Draw scaled down
    ctx.drawImage(sprite, floorX, floorY, displayWidth, displayHeight);
  }
}

/**
 * Initialize hazard sprite cache
 * Call this once after initSpriteCache with the game canvas context
 */
export function initHazardCache(ctx: CanvasRenderingContext2D): void {
  // Spike: solid black triangle (uses '1' pixels only)
  const spikeSprite = createSpriteFromBitmask(
    SPIKE_SPRITE,
    C64_COLORS.HAZARD,    // Black fill for spikes
    ctx,
    HAZARD_CONFIG.spike.width,
    HAZARD_CONFIG.spike.height
  );
  spriteCache.set('SPIKE', spikeSprite);

  // Skull: black body (1) with white eye holes (2)
  // Uses ternary bitmask: 1=black outline/body, 2=white fill/eyes
  const skullSprite = createSpriteFromBitmask(
    SKULL_SPRITE,
    C64_COLORS.WHITE,     // Fill color = white (for '2' eye pixels)
    ctx,
    HAZARD_CONFIG.skull.width,
    HAZARD_CONFIG.skull.height,
    C64_COLORS.HAZARD     // Outline color = black (for '1' body pixels)
  );
  spriteCache.set('SKULL', skullSprite);

  // Bright variants for the dark "AT NIGHT" level (20):
  // the original inverts hazards to white so they contrast
  const spikeBright = createSpriteFromBitmask(
    SPIKE_SPRITE,
    C64_COLORS.WHITE,
    ctx,
    HAZARD_CONFIG.spike.width,
    HAZARD_CONFIG.spike.height
  );
  spriteCache.set('SPIKE_BRIGHT', spikeBright);

  const skullBright = createSpriteFromBitmask(
    SKULL_SPRITE,
    C64_COLORS.BLACK,     // Eyes become black holes
    ctx,
    HAZARD_CONFIG.skull.width,
    HAZARD_CONFIG.skull.height,
    C64_COLORS.WHITE      // Body becomes white
  );
  spriteCache.set('SKULL_BRIGHT', skullBright);

  // Note: Pillars are rendered as fillRect, no bitmap needed
}

// Dark-mode flag: level 20 "AT NIGHT" swaps hazards to bright variants
let hazardDarkMode = false;

export function setHazardDarkMode(active: boolean): void {
  hazardDarkMode = active;
}

export function isHazardDarkMode(): boolean {
  return hazardDarkMode;
}

/**
 * Get a hazard sprite by type
 * @param type Hazard type ('SPIKE' or 'SKULL')
 */
export function getHazardSprite(type: string): ImageData | null {
  // In dark mode ("AT NIGHT"), serve bright variants so hazards
  // contrast against the dark background like the original
  if (hazardDarkMode && (type === 'SPIKE' || type === 'SKULL')) {
    return spriteCache.get(`${type}_BRIGHT`) || spriteCache.get(type) || null;
  }
  return spriteCache.get(type) || null;
}

/**
 * Render a hazard sprite (ImageData) at the given position
 * Uses temporary canvas for proper transparency compositing
 *
 * @param ctx Target canvas context
 * @param sprite ImageData to render
 * @param x X position
 * @param y Y position
 * @param width Sprite width
 * @param height Sprite height
 */
export function renderHazardSprite(
  ctx: CanvasRenderingContext2D,
  sprite: ImageData | null,
  x: number,
  y: number,
  width: number,
  height: number
): void {
  if (!sprite || !tempCtx || !tempCanvas) return;

  // Resize temp canvas if needed for this hazard
  if (tempCanvas.width !== width || tempCanvas.height !== height) {
    tempCanvas.width = width;
    tempCanvas.height = height;
  }

  // Clear and render to temp canvas
  tempCtx.clearRect(0, 0, width, height);
  tempCtx.putImageData(sprite, 0, 0);

  // Draw to main canvas with proper compositing
  ctx.drawImage(tempCanvas, Math.floor(x), Math.floor(y));
}

/**
 * Render a pillar (solid black rectangle)
 * @param ctx Canvas context
 * @param x X position
 * @param y Y position
 * @param width Pillar width
 * @param height Pillar height
 */
export function renderPillar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number
): void {
  // White in dark mode so pillars stay visible ("AT NIGHT")
  ctx.fillStyle = hazardDarkMode ? '#FFFFFF' : '#000000';
  ctx.fillRect(Math.floor(x), Math.floor(y), width, height);
}

/**
 * Render a hanging bar (static blue rectangle from ceiling)
 * Used in Level 4 for ceiling hazards
 */
export function renderHangingBar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number
): void {
  ctx.fillStyle = C64_COLORS.LASER;  // #0000AA (C64 blue)
  ctx.fillRect(Math.floor(x), Math.floor(y), width, height);
}
