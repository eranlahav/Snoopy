/**
 * CollisionSystem - AABB and tile-based collision utilities
 *
 * Provides collision detection between entities (AABB)
 * and tile-based floor queries for pit detection.
 */

import { SCREEN } from '../constants';

// Bounding box for AABB collision
export interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

/**
 * Axis-Aligned Bounding Box collision test
 * Returns true if rectangles overlap
 */
export function checkAABB(a: Bounds, b: Bounds): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/**
 * Get the floor type at a given X coordinate
 * @param layout The level's layout array (10 elements)
 * @param x X position in pixels
 * @returns Floor type: 0=pit, 1=solid, 2=spike
 */
export function getFloorTypeAtX(layout: number[], x: number): number {
  const tileIndex = Math.floor(x / SCREEN.TILE_WIDTH);

  // Treat out-of-bounds as pit (safety check)
  if (tileIndex < 0 || tileIndex >= layout.length) {
    return 0;
  }

  return layout[tileIndex];
}

/**
 * Check if a player-width span is over a pit
 * Checks both left and right edges of the player
 * @param layout The level's layout array
 * @param playerX Player's X position (left edge)
 * @param playerWidth Player's width (typically 16)
 * @returns true if ANY part of player is over a pit
 */
export function isOverPit(
  layout: number[],
  playerX: number,
  playerWidth: number
): boolean {
  // Check left edge
  const leftTileType = getFloorTypeAtX(layout, playerX);

  // Check right edge (minus 1 to stay within bounds)
  const rightTileType = getFloorTypeAtX(layout, playerX + playerWidth - 1);

  // Player is over pit if EITHER edge is over a pit (type 0)
  return leftTileType === 0 || rightTileType === 0;
}

/**
 * Check if player is standing on solid ground
 * @param layout The level's layout array
 * @param playerX Player's X position
 * @param playerWidth Player's width
 * @returns true if player has solid ground under both edges
 */
export function isOnSolidGround(
  layout: number[],
  playerX: number,
  playerWidth: number
): boolean {
  const leftTileType = getFloorTypeAtX(layout, playerX);
  const rightTileType = getFloorTypeAtX(layout, playerX + playerWidth - 1);

  // Solid ground is type 1 or 2 (solid or spike-on-floor)
  // Both edges must be on solid ground
  return leftTileType !== 0 && rightTileType !== 0;
}
