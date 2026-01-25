/**
 * Snoopy Sprite Bitmask Data
 *
 * Each sprite is a 16x16 binary grid.
 * '1' = white pixel (visible), '0' = transparent pixel
 *
 * These bitmasks are converted to ImageData at runtime for authentic
 * pixel-perfect rendering without external image files.
 */

// Idle pose - standing still, neutral stance
export const SNOOPY_IDLE: string[] = [
  '0000011111000000',  // Row 0:  Head top
  '0001111111100000',  // Row 1:  Head upper
  '0011111111110000',  // Row 2:  Head with ear
  '0011111111110000',  // Row 3:  Face
  '0001111111100000',  // Row 4:  Snout
  '0000111111000000',  // Row 5:  Neck
  '0000011110000000',  // Row 6:  Neck lower
  '0000111111000000',  // Row 7:  Body top
  '0001111111100000',  // Row 8:  Body upper
  '0011111111110000',  // Row 9:  Body middle
  '0011111111110000',  // Row 10: Body lower
  '0001111111100000',  // Row 11: Body base
  '0000111111000000',  // Row 12: Hips
  '0000110011000000',  // Row 13: Upper legs
  '0000110011000000',  // Row 14: Lower legs
  '0000110011000000',  // Row 15: Feet
];

// Walk frame 1 - legs split (scissor pose, right leg forward)
export const SNOOPY_WALK1: string[] = [
  '0000011111000000',  // Row 0:  Head top
  '0001111111100000',  // Row 1:  Head upper
  '0011111111110000',  // Row 2:  Head with ear
  '0011111111110000',  // Row 3:  Face
  '0001111111100000',  // Row 4:  Snout
  '0000111111000000',  // Row 5:  Neck
  '0000011110000000',  // Row 6:  Neck lower
  '0000111111000000',  // Row 7:  Body top
  '0001111111100000',  // Row 8:  Body upper
  '0011111111110000',  // Row 9:  Body middle
  '0011111111110000',  // Row 10: Body lower
  '0001111111100000',  // Row 11: Body base
  '0000111111000000',  // Row 12: Hips
  '0001100001100000',  // Row 13: Legs split wide
  '0011000000110000',  // Row 14: Legs extended
  '0011000000110000',  // Row 15: Feet spread
];

// Walk frame 2 - legs together (mid-stride)
export const SNOOPY_WALK2: string[] = [
  '0000011111000000',  // Row 0:  Head top
  '0001111111100000',  // Row 1:  Head upper
  '0011111111110000',  // Row 2:  Head with ear
  '0011111111110000',  // Row 3:  Face
  '0001111111100000',  // Row 4:  Snout
  '0000111111000000',  // Row 5:  Neck
  '0000011110000000',  // Row 6:  Neck lower
  '0000111111000000',  // Row 7:  Body top
  '0001111111100000',  // Row 8:  Body upper
  '0011111111110000',  // Row 9:  Body middle
  '0011111111110000',  // Row 10: Body lower
  '0001111111100000',  // Row 11: Body base
  '0000111111000000',  // Row 12: Hips
  '0000111111000000',  // Row 13: Legs together
  '0000011110000000',  // Row 14: Legs close
  '0000011110000000',  // Row 15: Feet together
];

// Jump pose - legs extended back (airborne)
export const SNOOPY_JUMP: string[] = [
  '0000011111000000',  // Row 0:  Head top
  '0001111111100000',  // Row 1:  Head upper
  '0011111111110000',  // Row 2:  Head with ear
  '0011111111110000',  // Row 3:  Face
  '0001111111100000',  // Row 4:  Snout
  '0000111111000000',  // Row 5:  Neck
  '0000011110000000',  // Row 6:  Neck lower
  '0000111111000000',  // Row 7:  Body top
  '0001111111100000',  // Row 8:  Body upper
  '0011111111110000',  // Row 9:  Body middle
  '0011111111110000',  // Row 10: Body lower
  '0001111111110000',  // Row 11: Body extends back
  '0000111111110000',  // Row 12: Hips extended
  '0000011111100000',  // Row 13: Legs trailing
  '0000001111100000',  // Row 14: Legs back
  '0000000111000000',  // Row 15: Feet trailing
];

// Dead pose - flipped upside down (death animation)
export const SNOOPY_DEAD: string[] = [
  '0000110011000000',  // Row 0:  Feet (now at top)
  '0000110011000000',  // Row 1:  Lower legs
  '0000110011000000',  // Row 2:  Upper legs
  '0000111111000000',  // Row 3:  Hips
  '0001111111100000',  // Row 4:  Body base
  '0011111111110000',  // Row 5:  Body lower
  '0011111111110000',  // Row 6:  Body middle
  '0001111111100000',  // Row 7:  Body upper
  '0000111111000000',  // Row 8:  Body top
  '0000011110000000',  // Row 9:  Neck lower
  '0000111111000000',  // Row 10: Neck
  '0001111111100000',  // Row 11: Snout
  '0011111111110000',  // Row 12: Face
  '0011111111110000',  // Row 13: Head with ear
  '0001111111100000',  // Row 14: Head upper
  '0000011111000000',  // Row 15: Head top (now at bottom)
];

// Sprite configuration
export const SPRITE_CONFIG = {
  width: 16,
  height: 16,
  walkFrameDuration: 100,  // ms per walk animation frame
} as const;

// All sprite bitmasks for easy iteration
export const SNOOPY_SPRITES = {
  IDLE: SNOOPY_IDLE,
  WALK1: SNOOPY_WALK1,
  WALK2: SNOOPY_WALK2,
  JUMP: SNOOPY_JUMP,
  DEAD: SNOOPY_DEAD,
} as const;
