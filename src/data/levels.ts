import { Level } from '../types';

/**
 * Level data for Snoopy C64 Recreation
 *
 * Layout array: 10 columns, each 32px wide (320/10=32)
 * - 0 = pit (player falls through)
 * - 1 = solid floor
 * - 2 = spike hazard on floor (treated as solid for standing)
 *
 * Entity x positions are in native 320px coordinates
 */
export const LEVELS: Level[] = [
  {
    id: 1,
    name: 'LOOK OUT SNOOPY',
    hint: 'Jump over the gap',
    layout: [1, 1, 1, 1, 0, 0, 1, 1, 1, 1],  // Pit in columns 4-5
    entities: []
  },
  {
    id: 2,
    name: 'JUMPING SNOOPY',
    hint: 'Time your jumps',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Solid floor
    entities: [
      { type: 'SPIKE', x: 80 },   // Column ~2.5
      { type: 'SPIKE', x: 144 },  // Column ~4.5
      { type: 'SPIKE', x: 208 }   // Column ~6.5
    ]
  },
  {
    id: 3,
    name: 'TAKE CARE SNOOPY',
    hint: 'Watch the bars',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Solid floor
    entities: [
      { type: 'PILLAR', x: 100, height: 80, from: 'TOP' },
      { type: 'PILLAR', x: 200, height: 60, from: 'BOTTOM' }
    ]
  },
  {
    id: 4,
    name: 'GOOD LUCK SNOOPY',
    hint: 'Moving triangle',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Solid floor
    // NOTE: Level 4 has MOVING_SPIKE - handled in Phase 6
    // For Phase 3, place static spike at typical start position
    entities: [
      { type: 'SPIKE', x: 100 }
    ]
  },
  {
    id: 5,
    name: 'BEWARE SNOOPY',
    hint: 'Watch the skulls',
    layout: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1],  // Solid floor
    entities: [
      { type: 'SKULL', x: 80 },
      { type: 'SKULL', x: 140 },
      { type: 'SKULL', x: 200 },
      { type: 'SKULL', x: 260 }
    ]
  }
];
