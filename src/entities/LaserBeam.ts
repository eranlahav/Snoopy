/**
 * LaserBeam - Timed on/off hazard for Levels 9 and 10
 *
 * Cycles between active (lethal, visible) and inactive (safe, invisible) states.
 * Shows warning flash 500ms before activation.
 * Spans full height from top bar to ground.
 */

import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { SCREEN, C64_COLORS } from '../constants';

const WARNING_DURATION = 500;  // 500ms warning flash before activation
const BEAM_WIDTH = 4;          // Thin beam width

export class LaserBeam extends DynamicEntity {
  private timer: number = 0;
  private interval: number;       // Total cycle time (ms)
  private activeDuration: number; // Time beam is ON (ms)

  constructor(def: EntityDef) {
    // Beam spans from top bar to ground
    const beamHeight = SCREEN.GROUND_Y - SCREEN.TOP_BAR_HEIGHT;

    super(def.x, SCREEN.TOP_BAR_HEIGHT, BEAM_WIDTH, beamHeight);

    // Defaults: 3s cycle, 1s active
    this.interval = def.interval ?? 3000;
    this.activeDuration = def.activeDuration ?? 1000;
  }

  update(dt: number): void {
    this.timer += dt;
  }

  /**
   * Check if beam is currently active (lethal)
   * Beam is active during the LAST activeDuration ms of each interval
   */
  private isActive(): boolean {
    const cyclePosition = this.timer % this.interval;
    return cyclePosition >= (this.interval - this.activeDuration);
  }

  /**
   * Check if beam is in warning state (500ms before activation)
   */
  private isWarning(): boolean {
    if (this.isActive()) return false;

    const cyclePosition = this.timer % this.interval;
    const warningStart = this.interval - this.activeDuration - WARNING_DURATION;

    return cyclePosition >= warningStart;
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (this.isActive()) {
      // Active state: solid blue beam (matches C64 original)
      ctx.fillStyle = C64_COLORS.LASER;  // #0000AA
      ctx.fillRect(
        Math.floor(this.x),
        Math.floor(this.y),
        this.width,
        this.height
      );
    } else if (this.isWarning()) {
      // Warning state: flashing blue (toggle every 100ms)
      const flash = Math.floor(this.timer / 100) % 2 === 0;
      if (flash) {
        ctx.fillStyle = C64_COLORS.LASER;  // #0000AA
        ctx.globalAlpha = 0.5;  // Semi-transparent warning
        ctx.fillRect(
          Math.floor(this.x),
          Math.floor(this.y),
          this.width,
          this.height
        );
        ctx.globalAlpha = 1.0;
      }
    }
    // Inactive: nothing rendered (invisible)
  }

  isLethal(): boolean {
    return this.isActive();
  }

  reset(): void {
    this.x = this.initialX;
    this.y = this.initialY;
    this.timer = 0;
  }
}
