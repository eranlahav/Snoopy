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
import { getHazardSprite, renderSprite, renderPillar } from '../sprites/SpriteRenderer';

export class StaticHazard {
  readonly type: HazardType;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;

  constructor(def: EntityDef) {
    // Only static hazards allowed (not MOVING_SPIKE)
    if (def.type === 'MOVING_SPIKE') {
      throw new Error('StaticHazard cannot be created from MOVING_SPIKE');
    }

    this.type = def.type;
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

      default:
        // Fallback (shouldn't happen with TypeScript)
        this.width = 16;
        this.height = 16;
        this.y = def.y ?? SCREEN.GROUND_Y - 16;
    }
  }

  /**
   * Get bounding box for collision detection
   */
  getBounds(): Bounds {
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
          renderSprite(ctx, sprite, this.x, this.y, false);
        }
        break;

      case 'PILLAR':
        renderPillar(ctx, this.x, this.y, this.width, this.height);
        break;
    }
  }
}

/**
 * Factory function to create hazards from level entity definitions
 * Filters out MOVING_SPIKE (handled in Phase 6)
 */
export function createHazardsFromLevel(entities: EntityDef[]): StaticHazard[] {
  return entities
    .filter(def => def.type !== 'MOVING_SPIKE')
    .map(def => new StaticHazard(def));
}
