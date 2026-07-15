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
 * Check if a player's center point is over a pit
 * Uses center-point collision for fair gameplay with larger sprites
 * @param layout The level's layout array
 * @param playerX Player's X position (left edge)
 * @param playerWidth Player's width
 * @returns true if player CENTER is over a pit
 */
export function isOverPit(
  layout: number[],
  playerX: number,
  playerWidth: number
): boolean {
  // Use center point for fair collision with any sprite size
  const centerX = playerX + playerWidth / 2;
  const centerTileType = getFloorTypeAtX(layout, centerX);
  return centerTileType === 0;
}

/**
 * Check if player's center is on solid ground
 * Uses center-point collision for fair gameplay with larger sprites
 * @param layout The level's layout array
 * @param playerX Player's X position
 * @param playerWidth Player's width
 * @returns true if player CENTER is on solid ground
 */
export function isOnSolidGround(
  layout: number[],
  playerX: number,
  playerWidth: number
): boolean {
  const centerX = playerX + playerWidth / 2;
  const centerTileType = getFloorTypeAtX(layout, centerX);
  // Solid ground is type 1 or 2 (solid or spike-on-floor)
  return centerTileType !== 0;
}
