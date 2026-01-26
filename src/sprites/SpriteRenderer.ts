/**
 * SpriteRenderer - Bitmask to ImageData conversion and rendering
 *
 * Converts binary string bitmasks to ImageData for pixel-perfect rendering.
 * Uses sprite cache to avoid runtime conversion overhead.
 * Supports horizontal flipping for direction changes.
 */

import {
  SNOOPY_IDLE,
  SNOOPY_WALK1,
  SNOOPY_WALK2,
  SNOOPY_JUMP,
  SNOOPY_DEAD,
  SPRITE_CONFIG,
} from './SnoopySprites';
import {
  SPIKE_SPRITE,
  SKULL_SPRITE,
  HAZARD_CONFIG
} from './HazardSprites';
import { PlayerState } from '../types';
import { C64_COLORS } from '../constants';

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

/**
 * Flip ImageData horizontally for left-facing sprites
 */
function flipImageData(
  source: ImageData,
  ctx: CanvasRenderingContext2D
): ImageData {
  const { width, height } = source;
  const flipped = ctx.createImageData(width, height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const sourceIndex = (y * width + x) * 4;
      const destIndex = (y * width + (width - 1 - x)) * 4;

      flipped.data[destIndex] = source.data[sourceIndex];
      flipped.data[destIndex + 1] = source.data[sourceIndex + 1];
      flipped.data[destIndex + 2] = source.data[sourceIndex + 2];
      flipped.data[destIndex + 3] = source.data[sourceIndex + 3];
    }
  }

  return flipped;
}

/**
 * Initialize sprite cache with all Snoopy sprites
 * Call this once at game startup with the game canvas context
 */
export function initSpriteCache(ctx: CanvasRenderingContext2D): void {
  const fillColor = '#FFFFFF';    // White fill (C64 style)
  const outlineColor = '#000000'; // Black outline

  // Create all base sprites
  const sprites: Record<string, string[]> = {
    IDLE: SNOOPY_IDLE,
    WALK1: SNOOPY_WALK1,
    WALK2: SNOOPY_WALK2,
    JUMP: SNOOPY_JUMP,
    DEAD: SNOOPY_DEAD,
  };

  for (const [name, bitmask] of Object.entries(sprites)) {
    // Create right-facing sprite with black outline and white fill
    const rightSprite = createSpriteFromBitmask(
      bitmask,
      fillColor,
      ctx,
      SPRITE_CONFIG.width,
      SPRITE_CONFIG.height,
      outlineColor
    );
    spriteCache.set(`${name}_RIGHT`, rightSprite);

    // Create left-facing sprite (flipped)
    const leftSprite = flipImageData(rightSprite, ctx);
    spriteCache.set(`${name}_LEFT`, leftSprite);
  }

  // Initialize temporary canvas for rendering with transparency
  // Uses new 24x21 dimensions from SPRITE_CONFIG
  tempCanvas = document.createElement('canvas');
  tempCanvas.width = SPRITE_CONFIG.width;
  tempCanvas.height = SPRITE_CONFIG.height;
  tempCtx = tempCanvas.getContext('2d');
}

/**
 * Get the appropriate sprite for the player's current state
 * @param state Current player state (IDLE, WALK, JUMP, FALL, DEAD)
 * @param facingRight True if facing right, false if facing left
 * @param walkFrame Current walk animation frame (0 or 1)
 */
export function getPlayerSprite(
  state: PlayerState,
  facingRight: boolean,
  walkFrame: number
): ImageData | null {
  const direction = facingRight ? 'RIGHT' : 'LEFT';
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

  return spriteCache.get(`${spriteName}_${direction}`) || null;
}

/**
 * Render a sprite at the given position with transparency support
 *
 * Note: putImageData doesn't composite with background, so we use
 * a temporary canvas approach to preserve transparency.
 *
 * @param ctx Target canvas context
 * @param sprite ImageData to render
 * @param x X position (will be floored for pixel-perfect)
 * @param y Y position (will be floored for pixel-perfect)
 * @param flipped Whether to flip sprite vertically (upside-down for death)
 */
export function renderSprite(
  ctx: CanvasRenderingContext2D,
  sprite: ImageData | null,
  x: number,
  y: number,
  flipped: boolean = false
): void {
  if (!sprite || !tempCanvas || !tempCtx) return;

  // Clear temp canvas
  tempCtx.clearRect(0, 0, SPRITE_CONFIG.width, SPRITE_CONFIG.height);

  // Put ImageData onto temp canvas
  tempCtx.putImageData(sprite, 0, 0);

  // Math.floor ensures pixel-perfect positioning
  const floorX = Math.floor(x);
  const floorY = Math.floor(y);

  if (flipped) {
    // Flip vertically for death animation (upside-down)
    ctx.save();
    ctx.translate(floorX + SPRITE_CONFIG.width / 2, floorY + SPRITE_CONFIG.height / 2);
    ctx.scale(1, -1);
    ctx.drawImage(tempCanvas, -SPRITE_CONFIG.width / 2, -SPRITE_CONFIG.height / 2);
    ctx.restore();
  } else {
    // Draw temp canvas onto main canvas with proper compositing
    ctx.drawImage(tempCanvas, floorX, floorY);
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

  // Note: Pillars are rendered as fillRect, no bitmap needed
}

/**
 * Get a hazard sprite by type
 * @param type Hazard type ('SPIKE' or 'SKULL')
 */
export function getHazardSprite(type: string): ImageData | null {
  return spriteCache.get(type) || null;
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
  ctx.fillStyle = '#000000';  // Black pillars
  ctx.fillRect(Math.floor(x), Math.floor(y), width, height);
}
