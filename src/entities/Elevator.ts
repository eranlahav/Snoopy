/**
 * Elevator - Touch-triggered vertical platform
 *
 * Level 7 "BE CAREFUL SNOOPY" features this entity.
 * State machine: IDLE -> RISING -> HOLD -> FALLING -> IDLE
 * Player triggers elevator by standing on it.
 */

import { DynamicEntity } from './DynamicEntity';
import { EntityDef } from '../types';
import { SCREEN, C64_COLORS } from '../constants';

type ElevatorState = 'IDLE' | 'RISING' | 'HOLD' | 'FALLING';

const ELEVATOR_WIDTH = 32;
const ELEVATOR_HEIGHT = 8;
const ELEVATOR_SPEED = 1.5;  // Pixels per frame
const HOLD_DURATION = 3000;  // 3 seconds at top

export class Elevator extends DynamicEntity {
  private state: ElevatorState = 'IDLE';
  private yStart: number;  // Bottom position (IDLE/FALLING target)
  private yEnd: number;    // Top position (RISING target)
  private speed: number;
  private holdTimer: number = 0;
  private _velocityY: number = 0;
  private initialState: ElevatorState = 'IDLE';

  constructor(def: EntityDef) {
    // Use startY as the initial position (elevator starts at bottom)
    const yStart = def.startY ?? def.y ?? (SCREEN.GROUND_Y - ELEVATOR_HEIGHT);
    super(def.x, yStart, ELEVATOR_WIDTH, ELEVATOR_HEIGHT);

    this.yStart = yStart;
    this.yEnd = def.endY ?? (yStart - 80);  // Default 80px rise
    this.speed = def.speed ?? ELEVATOR_SPEED;
  }

  /**
   * Trigger elevator to start rising (called when player stands on it)
   */
  trigger(): void {
    if (this.state === 'IDLE') {
      this.state = 'RISING';
    }
  }

  update(dt: number): void {
    const previousY = this.y;

    switch (this.state) {
      case 'IDLE':
        // Waiting for player trigger - no movement
        this._velocityY = 0;
        break;

      case 'RISING':
        // Move up toward yEnd
        this.y -= this.speed;
        if (this.y <= this.yEnd) {
          this.y = this.yEnd;
          this.state = 'HOLD';
          this.holdTimer = 0;
        }
        break;

      case 'HOLD':
        // Hold at top for HOLD_DURATION
        this.holdTimer += dt;
        if (this.holdTimer >= HOLD_DURATION) {
          this.state = 'FALLING';
        }
        break;

      case 'FALLING':
        // Move down toward yStart
        this.y += this.speed;
        if (this.y >= this.yStart) {
          this.y = this.yStart;
          this.state = 'IDLE';
        }
        break;
    }

    // Calculate velocity for player inheritance
    this._velocityY = this.y - previousY;
  }

  render(ctx: CanvasRenderingContext2D): void {
    const x = Math.floor(this.x);
    const y = Math.floor(this.y);

    // Draw elevator platform (simple rectangle)
    ctx.fillStyle = C64_COLORS.FLOOR;
    ctx.fillRect(x, y, this.width, this.height);

    // Draw border for visibility
    ctx.strokeStyle = C64_COLORS.BLACK;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 0.5, y + 0.5, this.width - 1, this.height - 1);

    // Status indicator dot (center of elevator)
    const indicatorX = x + this.width / 2 - 2;
    const indicatorY = y + this.height / 2 - 2;
    const indicatorSize = 4;

    // Green = ready (IDLE), Yellow = holding/moving
    if (this.state === 'IDLE') {
      ctx.fillStyle = '#00AA00';  // Green - ready
    } else {
      ctx.fillStyle = '#AAAA00';  // Yellow - active/holding
    }
    ctx.fillRect(indicatorX, indicatorY, indicatorSize, indicatorSize);
  }

  isLethal(): boolean {
    return false;  // Elevator doesn't kill player
  }

  reset(): void {
    this.x = this.initialX;
    this.y = this.initialY;
    this.state = this.initialState;
    this.holdTimer = 0;
    this._velocityY = 0;
  }

  /**
   * Get current vertical velocity (for player inheritance when standing on elevator)
   */
  getVelocityY(): number {
    return this._velocityY;
  }

  /**
   * Get current state for external queries
   */
  getState(): ElevatorState {
    return this.state;
  }
}
