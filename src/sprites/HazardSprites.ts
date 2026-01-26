/**
 * Hazard Sprite Bitmasks
 *
 * Format: Array of strings, each string is a row of pixels
 * Binary encoding: '0' = transparent, '1' = filled
 * Ternary encoding: '0' = transparent, '1' = outline/body color, '2' = fill/hole color
 *
 * Colors applied at render time via createSpriteFromBitmask()
 */

// SPIKE - 16x8 triangular hazard (triangle pointing up)
// Sits on floor, 8 pixels tall
export const SPIKE_SPRITE: string[] = [
  '0000000110000000',  // Row 0 (top - single pixel tip)
  '0000001111000000',  // Row 1
  '0000011111100000',  // Row 2
  '0000111111110000',  // Row 3
  '0001111111111000',  // Row 4
  '0011111111111100',  // Row 5
  '0111111111111110',  // Row 6
  '1111111111111111'   // Row 7 (base - full width)
];

// SKULL - 16x16 death head hazard
// Ternary bitmask: 0=transparent, 1=black body, 2=white eye holes
export const SKULL_SPRITE: string[] = [
  '0000111111110000',  // Row 0: top of head
  '0001111111111000',  // Row 1
  '0011111111111100',  // Row 2
  '0111111111111110',  // Row 3
  '0111111111111110',  // Row 4
  '0111122112211110',  // Row 5: eyes (2 = white holes)
  '0111122112211110',  // Row 6: eyes
  '0111111111111110',  // Row 7
  '0111111111111110',  // Row 8
  '0011111111111100',  // Row 9
  '0011111111111100',  // Row 10
  '0001111111111000',  // Row 11
  '0001112112111000',  // Row 12: teeth hint
  '0000111111110000',  // Row 13
  '0000011111100000',  // Row 14
  '0000001111000000'   // Row 15: jaw
];

// PILLAR - solid black rectangle, no bitmask needed
// Rendered as fillRect with configurable height
// Width: 16px (standard)
// Height: variable (from level data)
export const PILLAR_WIDTH = 16;

// Sprite configuration for hazards
export const HAZARD_CONFIG = {
  spike: {
    width: 16,
    height: 8
  },
  skull: {
    width: 16,
    height: 16
  },
  pillar: {
    width: PILLAR_WIDTH,
    // height is variable per-entity
  }
} as const;
