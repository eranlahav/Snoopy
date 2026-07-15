/**
 * LaserBeam - Timed on/off hazard for Levels 9 and 10
 *
 * Per video frames:
 * - Level 9: thin RED vertical beams between small black emitter
 *   nodes mounted at the ceiling and on the floor.
 * - Level 10: horizontal beams near the floor between floor nodes
 *   (the player must jump over the active beam).
 * Emitter nodes are always visible; the beam cycles on/off.
 */

import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { SCREEN, C64_COLORS } from '../constants';

const WARNING_DURATION = 500;  // 500ms warning flash before activation
const BEAM_THICKNESS = 2;      // Thin beam
const NODE_SIZE = 5;           // Emitter node square

export class LaserBeam extends DynamicEntity {
  private timer: number = 0;
  private interval: number;       // Total cycle time (ms)
  private activeDuration: number; // Time beam is ON (ms)
  private readonly orientation: 'vertical' | 'horizontal';

  constructor(def: EntityDef) {
    // Compute geometry before the (required root-level) super call
    const orientation = def.direction ?? 'vertical';
    const geometry = orientation === 'vertical'
      ? {
          // Beam spans from below the HUD bar to the ground
          x: def.x,
          y: SCREEN.TOP_BAR_HEIGHT + NODE_SIZE,
          width: BEAM_THICKNESS,
          height: SCREEN.GROUND_Y - SCREEN.TOP_BAR_HEIGHT - NODE_SIZE * 2
        }
      : {
          // Horizontal beam near the floor between def.x and def.endX
          x: def.x,
          y: def.y ?? (SCREEN.GROUND_Y - 8),
          width: (def.endX ?? def.x + 100) - def.x,
          height: BEAM_THICKNESS
        };

    super(geometry.x, geometry.y, geometry.width, geometry.height);
    this.orientation = orientation;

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

  private renderNodes(ctx: CanvasRenderingContext2D): void {
    ctx.fillStyle = C64_COLORS.BLACK;
    if (this.orientation === 'vertical') {
      const nodeX = Math.floor(this.x + this.width / 2 - NODE_SIZE / 2);
      // Ceiling node (just below HUD bar) and floor node
      ctx.fillRect(nodeX, SCREEN.TOP_BAR_HEIGHT, NODE_SIZE, NODE_SIZE);
      ctx.fillRect(nodeX, SCREEN.GROUND_Y - NODE_SIZE, NODE_SIZE, NODE_SIZE);
    } else {
      const nodeY = SCREEN.GROUND_Y - NODE_SIZE;
      ctx.fillRect(Math.floor(this.x) - NODE_SIZE, nodeY, NODE_SIZE, NODE_SIZE);
      ctx.fillRect(Math.floor(this.x + this.width), nodeY, NODE_SIZE, NODE_SIZE);
    }
  }

  private renderBeam(ctx: CanvasRenderingContext2D): void {
    ctx.fillRect(
      Math.floor(this.x),
      Math.floor(this.y),
      this.width,
      this.height
    );
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Emitter nodes are always visible
    this.renderNodes(ctx);

    if (this.isActive()) {
      ctx.fillStyle = C64_COLORS.LASER;
      this.renderBeam(ctx);
    } else if (this.isWarning()) {
      // Warning state: flashing (toggle every 100ms)
      const flash = Math.floor(this.timer / 100) % 2 === 0;
      if (flash) {
        ctx.fillStyle = C64_COLORS.LASER;
        ctx.globalAlpha = 0.5;
        this.renderBeam(ctx);
        ctx.globalAlpha = 1.0;
      }
    }
    // Inactive: only nodes rendered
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
