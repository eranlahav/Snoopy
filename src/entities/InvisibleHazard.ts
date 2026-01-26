import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { SCREEN } from '../constants';

/**
 * InvisibleHazard - A hazard with collision but no visible sprite
 * Used in level 13 "IT'S INVISIBLE" where hazards cannot be seen
 */
export class InvisibleHazard extends DynamicEntity {
  constructor(def: EntityDef) {
    // Position at ground level, standard 16x16 hitbox
    const y = def.y ?? (SCREEN.GROUND_Y - 16);
    super(def.x, y, 16, 16);
  }

  update(_dt: number): void {
    // Static - no movement
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Draw a faint semi-transparent outline so players can see the hazard
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';  // Faint white outline
    ctx.lineWidth = 1;
    ctx.strokeRect(this.x, this.y, this.width, this.height);
  }

  isLethal(): boolean {
    return true;  // Kills player on contact
  }

  reset(): void {
    // Nothing to reset for static invisible hazard
  }
}
