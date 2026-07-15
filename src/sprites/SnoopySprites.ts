/**
 * Snoopy Sprite Bitmask Data
 *
 * Each sprite is a 24x21 ternary grid.
 * '0' = transparent pixel
 * '1' = black outline pixel
 * '2' = white fill pixel
 *
 * These bitmasks are converted to ImageData at runtime for authentic
 * pixel-perfect rendering without external image files.
 *
 * Based on original C64 Snoopy sprite analysis from reference screenshots.
 */

// Idle pose - standing still, neutral stance
// Key features: ear bump, visible eye dot, elongated snout, pear-shaped body, thin legs slightly apart
export const SNOOPY_IDLE: string[] = [
  '000000000111100000000000',  // Row 0:  Ear bump top
  '000000001222210000000000',  // Row 1:  Ear with fill
  '000000112222221000000000',  // Row 2:  Top of head
  '000001122222222100000000',  // Row 3:  Head upper
  '000001221222222210000000',  // Row 4:  Head with eye (1=eye dot in white face)
  '000001222222222221100000',  // Row 5:  Face and snout start
  '000001222222222222210000',  // Row 6:  Full snout extended
  '000000122222222222100000',  // Row 7:  Lower face
  '000000012222222221000000',  // Row 8:  Chin/neck
  '000000001222221000000000',  // Row 9:  Neck narrow
  '000000011222211000000000',  // Row 10: Upper body
  '000000122222222100000000',  // Row 11: Body widening
  '000001222222222210000000',  // Row 12: Body middle
  '000001222222222210000000',  // Row 13: Body lower
  '000000122222222100000000',  // Row 14: Hips
  '000000012222221000000000',  // Row 15: Upper legs join
  '000000011221121000000000',  // Row 16: Legs separating
  '000000012210122100000000',  // Row 17: Mid legs
  '000000012210122100000000',  // Row 18: Lower legs
  '000000012210122100000000',  // Row 19: Ankles
  '000000011100111000000000',  // Row 20: Feet
];

// Walk frame 1 - subtle leg shift (one leg slightly forward)
// Same body as idle, legs show subtle movement (2-3 pixel shift)
export const SNOOPY_WALK1: string[] = [
  '000000000111100000000000',  // Row 0:  Ear bump top
  '000000001222210000000000',  // Row 1:  Ear with fill
  '000000112222221000000000',  // Row 2:  Top of head
  '000001122222222100000000',  // Row 3:  Head upper
  '000001221222222210000000',  // Row 4:  Head with eye
  '000001222222222221100000',  // Row 5:  Face and snout start
  '000001222222222222210000',  // Row 6:  Full snout extended
  '000000122222222222100000',  // Row 7:  Lower face
  '000000012222222221000000',  // Row 8:  Chin/neck
  '000000001222221000000000',  // Row 9:  Neck narrow
  '000000011222211000000000',  // Row 10: Upper body
  '000000122222222100000000',  // Row 11: Body widening
  '000001222222222210000000',  // Row 12: Body middle
  '000001222222222210000000',  // Row 13: Body lower
  '000000122222222100000000',  // Row 14: Hips
  '000000012222221000000000',  // Row 15: Upper legs join
  '000000112211221100000000',  // Row 16: Legs starting split
  '000000122100012210000000',  // Row 17: Legs apart (subtle)
  '000001221000001221000000',  // Row 18: Legs more apart
  '000001210000000121000000',  // Row 19: Ankles spread
  '000001100000000110000000',  // Row 20: Feet spread
];

// Walk frame 2 - legs closer together (mid-stride transition)
// Same body, legs nearly together
export const SNOOPY_WALK2: string[] = [
  '000000000111100000000000',  // Row 0:  Ear bump top
  '000000001222210000000000',  // Row 1:  Ear with fill
  '000000112222221000000000',  // Row 2:  Top of head
  '000001122222222100000000',  // Row 3:  Head upper
  '000001221222222210000000',  // Row 4:  Head with eye
  '000001222222222221100000',  // Row 5:  Face and snout start
  '000001222222222222210000',  // Row 6:  Full snout extended
  '000000122222222222100000',  // Row 7:  Lower face
  '000000012222222221000000',  // Row 8:  Chin/neck
  '000000001222221000000000',  // Row 9:  Neck narrow
  '000000011222211000000000',  // Row 10: Upper body
  '000000122222222100000000',  // Row 11: Body widening
  '000001222222222210000000',  // Row 12: Body middle
  '000001222222222210000000',  // Row 13: Body lower
  '000000122222222100000000',  // Row 14: Hips
  '000000012222221000000000',  // Row 15: Upper legs join
  '000000012222221000000000',  // Row 16: Legs together
  '000000011222211000000000',  // Row 17: Legs close
  '000000001221210000000000',  // Row 18: Lower legs
  '000000001221210000000000',  // Row 19: Ankles
  '000000001111110000000000',  // Row 20: Feet together
];

// Jump pose - body extended, legs trailing behind
// Slight lean forward, legs extending back
export const SNOOPY_JUMP: string[] = [
  '000000000111100000000000',  // Row 0:  Ear bump top
  '000000001222210000000000',  // Row 1:  Ear with fill
  '000000112222221000000000',  // Row 2:  Top of head
  '000001122222222100000000',  // Row 3:  Head upper
  '000001221222222210000000',  // Row 4:  Head with eye
  '000001222222222221100000',  // Row 5:  Face and snout start
  '000001222222222222210000',  // Row 6:  Full snout extended
  '000000122222222222100000',  // Row 7:  Lower face
  '000000012222222221000000',  // Row 8:  Chin/neck
  '000000001222221000000000',  // Row 9:  Neck narrow
  '000000011222211000000000',  // Row 10: Upper body
  '000000122222222100000000',  // Row 11: Body widening
  '000001222222222210000000',  // Row 12: Body middle
  '000001222222222221000000',  // Row 13: Body extends back
  '000000122222222221100000',  // Row 14: Hips extended
  '000000012222222221100000',  // Row 15: Upper legs trailing
  '000000001222222211000000',  // Row 16: Legs trailing
  '000000000122222210000000',  // Row 17: Legs back
  '000000000012222100000000',  // Row 18: Lower legs trailing
  '000000000001221000000000',  // Row 19: Ankles trailing
  '000000000000110000000000',  // Row 20: Feet trailing
];

// Dead pose - vertically inverted idle (feet at top, head at bottom)
export const SNOOPY_DEAD: string[] = [
  '000000011100111000000000',  // Row 0:  Feet (now at top)
  '000000012210122100000000',  // Row 1:  Ankles
  '000000012210122100000000',  // Row 2:  Lower legs
  '000000012210122100000000',  // Row 3:  Mid legs
  '000000011221121000000000',  // Row 4:  Legs separating
  '000000012222221000000000',  // Row 5:  Upper legs join
  '000000122222222100000000',  // Row 6:  Hips
  '000001222222222210000000',  // Row 7:  Body lower
  '000001222222222210000000',  // Row 8:  Body middle
  '000000122222222100000000',  // Row 9:  Body widening
  '000000011222211000000000',  // Row 10: Upper body
  '000000001222221000000000',  // Row 11: Neck narrow
  '000000012222222221000000',  // Row 12: Chin/neck
  '000000122222222222100000',  // Row 13: Lower face
  '000001222222222222210000',  // Row 14: Full snout extended
  '000001222222222221100000',  // Row 15: Face and snout start
  '000001221222222210000000',  // Row 16: Head with eye
  '000001122222222100000000',  // Row 17: Head upper
  '000000112222221000000000',  // Row 18: Top of head
  '000000001222210000000000',  // Row 19: Ear with fill
  '000000000111100000000000',  // Row 20: Ear bump top (now at bottom)
];

// Sprite configuration (PNG sprites scaled to 25%)
// PNG source files are 135x255, rendered at 25% = 34x64
export const SPRITE_CONFIG = {
  width: 34,    // Display width (135 / 4)
  height: 64,   // Display height (255 / 4)
  pngWidth: 135,   // Original PNG width
  pngHeight: 255,  // Original PNG height
  scale: 0.25,     // Scale factor (25%)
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
