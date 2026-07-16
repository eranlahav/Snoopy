/**
 * FallingObject - Spawning hazard from sky
 *
 * Level 12 "GOOD DOG SNOOPY" features these.
 * Spawns at top, falls down, respawns at interval.
 */

import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { SCREEN, TIMING } from '../constants';
import { isHazardDarkMode } from '../sprites/SpriteRenderer';

export class FallingObject extends DynamicEntity {
  private spawnInterval: number; // Time between spawns (ms)
  private fallSpeed: number;
  private timer: number = 0;
  private falling: boolean = false;

  constructor(def: EntityDef) {
    const width = def.width ?? 12;
    const height = def.height ?? 12;
    const x = def.x;
    const y = SCREEN.TOP_BAR_HEIGHT - height;  // Start above screen

    super(x, y, width, height);

    this.spawnInterval = def.spawnInterval ?? 2000;  // Default 2s
    this.fallSpeed = def.fallSpeed ?? 4;
    this.falling = false;
  }

  update(dt: number): void {
    if (this.falling) {
      // Fall down (dt-scaled so loop speed multiplier applies)
      this.y += this.fallSpeed * (dt / TIMING.PHYSICS_DT);

      // Reset when below ground
      if (this.y > SCREEN.GROUND_Y + this.height) {
        this.falling = false;
        this.y = SCREEN.TOP_BAR_HEIGHT - this.height;  // Reset above screen
        this.timer = 0;
      }
    } else {
      // Wait for spawn interval
      this.timer += dt;
      if (this.timer >= this.spawnInterval) {
        this.falling = true;
        this.y = SCREEN.TOP_BAR_HEIGHT;  // Start at top
      }
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.falling) return;  // Don't render when waiting to spawn

    // Render as a rock/debris; bright in dark mode ("AT NIGHT")
    // so hazards contrast against the dark background
    const dark = isHazardDarkMode();
    ctx.fillStyle = dark ? '#FFFFFF' : '#6B4423';
    ctx.fillRect(
      Math.floor(this.x),
      Math.floor(this.y),
      this.width,
      this.height
    );

    // Simple detail
    ctx.fillStyle = dark ? '#BBBBBB' : '#4A2F17';
    ctx.fillRect(
      Math.floor(this.x) + 2,
      Math.floor(this.y) + 2,
      4,
      4
    );
  }

  isLethal(): boolean {
    // Only lethal while falling and visible
    return this.falling;
  }

  reset(): void {
    this.x = this.initialX;
    this.y = SCREEN.TOP_BAR_HEIGHT - this.height;
    this.falling = false;
    this.timer = 0;
  }

  /**
   * Override getBounds to return collision bounds only when falling
   * (Prevents collision when object is hidden/waiting)
   */
  getBounds(): { x: number; y: number; width: number; height: number } {
    if (!this.falling) {
      // Return zero-size bounds when not falling (no collision)
      return { x: 0, y: 0, width: 0, height: 0 };
    }
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height
    };
  }
}
