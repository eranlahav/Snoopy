/**
 * StaticHazard - Non-moving hazard entity (spike, skull, pillar)
 *
 * Created from level EntityDef data. Has position, bounds for
 * collision detection, and can render itself.
 */

import { EntityDef, HazardType } from '../types';
import { SCREEN } from '../constants';
import { HAZARD_CONFIG } from '../sprites/HazardSprites';
import { Bounds } from '../systems/CollisionSystem';
import { getHazardSprite, renderHazardSprite, renderPillar, renderHangingBar } from '../sprites/SpriteRenderer';

export class StaticHazard {
  readonly type: HazardType;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;

  constructor(def: EntityDef) {
    // Only static hazards allowed (not dynamic entity types)
    const staticTypes: HazardType[] = ['SPIKE', 'SKULL', 'PILLAR', 'HANGING_BAR'];
    if (!staticTypes.includes(def.type as HazardType)) {
      throw new Error(`StaticHazard cannot be created from dynamic entity type: ${def.type}`);
    }

    this.type = def.type as HazardType;
    this.x = def.x;

    // Set dimensions based on type
    switch (def.type) {
      case 'SPIKE':
        this.width = HAZARD_CONFIG.spike.width;
        this.height = HAZARD_CONFIG.spike.height;
        // Spikes sit on the floor
        this.y = def.y ?? (SCREEN.GROUND_Y - this.height);
        break;

      case 'SKULL':
        this.width = HAZARD_CONFIG.skull.width;
        this.height = HAZARD_CONFIG.skull.height;
        // Skulls sit on the floor
        this.y = def.y ?? (SCREEN.GROUND_Y - this.height);
        break;

      case 'PILLAR':
        this.width = def.width ?? HAZARD_CONFIG.pillar.width;
        this.height = def.height ?? 80;  // Default pillar height

        // Pillars extend from TOP or BOTTOM
        if (def.from === 'TOP') {
          // Hangs from top bar
          this.y = SCREEN.TOP_BAR_HEIGHT;
        } else {
          // Rises from floor
          this.y = SCREEN.GROUND_Y - this.height;
        }
        break;

      case 'HANGING_BAR':
        this.width = HAZARD_CONFIG.hangingBar.width;
        this.height = HAZARD_CONFIG.hangingBar.height;
        // Hangs from ceiling (top bar)
        this.y = SCREEN.TOP_BAR_HEIGHT;
        break;

      default:
        // Fallback (shouldn't happen with TypeScript)
        this.width = 16;
        this.height = 16;
        this.y = def.y ?? SCREEN.GROUND_Y - 16;
    }
  }

  /**
   * Get bounding box for collision detection
   *
   * SPIKE sprites are triangles: the full 32x16 box would kill the
   * player for touching empty corner pixels, making jumps nearly
   * frame-perfect. Use a centered inset box that approximates the
   * solid triangle mass instead.
   */
  getBounds(): Bounds {
    if (this.type === 'SPIKE') {
      return {
        x: this.x + 8,
        y: this.y + 4,
        width: this.width - 16,
        height: this.height - 4
      };
    }

    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height
    };
  }

  /**
   * Render the hazard
   * @param ctx Canvas rendering context
   */
  render(ctx: CanvasRenderingContext2D): void {
    switch (this.type) {
      case 'SPIKE':
      case 'SKULL':
        const sprite = getHazardSprite(this.type);
        if (sprite) {
          renderHazardSprite(ctx, sprite, this.x, this.y, this.width, this.height);
        }
        break;

      case 'PILLAR':
        renderPillar(ctx, this.x, this.y, this.width, this.height);
        break;

      case 'HANGING_BAR':
        renderHangingBar(ctx, this.x, this.y, this.width, this.height);
        break;
    }
  }
}

/**
 * Factory function to create hazards from level entity definitions
 * Filters out dynamic entity types (handled in Phase 6)
 */
export function createHazardsFromLevel(entities: EntityDef[]): StaticHazard[] {
  const staticTypes: HazardType[] = ['SPIKE', 'SKULL', 'PILLAR', 'HANGING_BAR'];
  return entities
    .filter(def => staticTypes.includes(def.type as HazardType))
    .map(def => new StaticHazard(def));
}
