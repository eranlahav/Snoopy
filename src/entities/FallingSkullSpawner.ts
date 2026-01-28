/**
 * FallingSkullSpawner - Multi-skull spawner for Stage 5
 *
 * Level 5 "BEWARE SNOOPY" features continuously falling skulls.
 * Spawns skulls at random X positions from top of screen.
 * Uses object pool pattern to avoid garbage collection.
 */

import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { SCREEN } from '../constants';
import { HAZARD_CONFIG } from '../sprites/HazardSprites';
import { getHazardSprite, renderHazardSprite } from '../sprites/SpriteRenderer';
import { Bounds } from '../systems/CollisionSystem';

interface FallingSkull {
  x: number;
  y: number;
  active: boolean;
}

export class FallingSkullSpawner extends DynamicEntity {
  private skulls: FallingSkull[] = [];
  private spawnTimer: number = 0;
  private spawnInterval: number;
  private fallSpeed: number;
  private maxSkulls: number;

  constructor(def: EntityDef) {
    // Spawner itself has no physical bounds (0x0)
    super(0, 0, 0, 0);

    this.spawnInterval = def.spawnInterval ?? 1000;
    this.fallSpeed = def.fallSpeed ?? 2;
    this.maxSkulls = def.maxSkulls ?? 8;

    // Pre-allocate skull pool
    for (let i = 0; i < this.maxSkulls; i++) {
      this.skulls.push({ x: 0, y: 0, active: false });
    }
  }

  update(dt: number): void {
    // Update spawn timer (dt-based for spawn interval)
    this.spawnTimer += dt;

    if (this.spawnTimer >= this.spawnInterval) {
      this.spawnSkull();
      this.spawnTimer = 0;
    }

    // Update falling skulls (per-frame speed, not dt-based for C64 feel)
    for (const skull of this.skulls) {
      if (skull.active) {
        skull.y += this.fallSpeed;

        // Deactivate when below ground (recycle for pool)
        if (skull.y > SCREEN.GROUND_Y) {
          skull.active = false;
        }
      }
    }
  }

  private spawnSkull(): void {
    // Find inactive skull in pool
    const skull = this.skulls.find(s => !s.active);
    if (skull) {
      skull.x = this.getRandomX();
      skull.y = SCREEN.TOP_BAR_HEIGHT - HAZARD_CONFIG.skull.height;
      skull.active = true;
    }
  }

  private getRandomX(): number {
    // Random X within playable area (avoid fence edges)
    const minX = 40;  // After left fence
    const maxX = 320 - 40 - HAZARD_CONFIG.skull.width;  // Before right fence minus skull width
    return Math.floor(minX + Math.random() * (maxX - minX));
  }

  render(ctx: CanvasRenderingContext2D): void {
    const skullSprite = getHazardSprite('SKULL');
    if (!skullSprite) return;

    for (const skull of this.skulls) {
      if (skull.active) {
        renderHazardSprite(
          ctx,
          skullSprite,
          Math.floor(skull.x),
          Math.floor(skull.y),
          HAZARD_CONFIG.skull.width,
          HAZARD_CONFIG.skull.height
        );
      }
    }
  }

  isLethal(): boolean {
    // Spawner is lethal if any skulls are active
    return this.skulls.some(s => s.active);
  }

  /**
   * Get bounds of all active skulls for collision detection
   * Main loop iterates this array to check player collision with each skull
   */
  getActiveSkullBounds(): Bounds[] {
    return this.skulls
      .filter(s => s.active)
      .map(s => ({
        x: s.x,
        y: s.y,
        width: HAZARD_CONFIG.skull.width,
        height: HAZARD_CONFIG.skull.height
      }));
  }

  reset(): void {
    // Deactivate all skulls for level restart
    for (const skull of this.skulls) {
      skull.active = false;
    }
    this.spawnTimer = 0;
  }
}
