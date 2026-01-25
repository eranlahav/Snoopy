import { PlayerState, InputState } from '../types';
import { PHYSICS } from '../constants';

export class Player {
  // Position
  x: number;
  y: number;

  // Velocity
  private velocityX: number = 0;
  private velocityY: number = 0;

  // State
  state: PlayerState = PlayerState.IDLE;
  private isGrounded: boolean = true;

  // CRITICAL: Locked velocity for jump arc (no air control)
  private lockedVelocityX: number = 0;

  // Sprite dimensions (16x16 from bitmask data)
  readonly width: number = 16;
  readonly height: number = 16;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  update(input: InputState): void {
    // DEAD state ignores all input (handled by death sequence)
    if (this.state === PlayerState.DEAD) {
      return;
    }

    // Process state transitions and physics
    this.handleGroundedInput(input);
    this.applyPhysics();
    this.updateState();
  }

  private handleGroundedInput(input: InputState): void {
    // Only process horizontal input when grounded
    if (!this.isGrounded) return;

    // Instant velocity (no acceleration - this is the "stiff" feel)
    if (input.left) {
      this.velocityX = -PHYSICS.WALK_SPEED;
    } else if (input.right) {
      this.velocityX = PHYSICS.WALK_SPEED;
    } else {
      this.velocityX = 0;
    }

    // Jump initiation
    if (input.jump && this.isGrounded) {
      this.jump();
    }
  }

  private jump(): void {
    // CRITICAL: Lock horizontal velocity at moment of jump
    // This prevents ALL air control - once you jump, you're committed
    this.lockedVelocityX = this.velocityX;
    this.velocityY = PHYSICS.JUMP_FORCE;
    this.isGrounded = false;
    this.state = PlayerState.JUMP;
  }

  private applyPhysics(): void {
    // Apply gravity every frame
    this.velocityY += PHYSICS.GRAVITY;

    // Update position
    if (this.isGrounded) {
      // On ground: use current input velocity
      this.x += this.velocityX;
    } else {
      // In air: use LOCKED velocity (no air control)
      this.x += this.lockedVelocityX;
    }

    // Vertical movement always applies
    this.y += this.velocityY;
  }

  private updateState(): void {
    if (this.state === PlayerState.DEAD) return;

    if (this.isGrounded) {
      // Ground states
      if (this.velocityX !== 0) {
        this.state = PlayerState.WALK;
      } else {
        this.state = PlayerState.IDLE;
      }
    } else {
      // Air states
      if (this.velocityY > 0) {
        this.state = PlayerState.FALL;
      }
      // JUMP state is set in jump() and stays until falling
    }
  }

  // Called by collision system when landing
  land(groundY: number): void {
    this.y = groundY - this.height;  // Snap feet to ground
    this.velocityY = 0;
    this.isGrounded = true;
    this.lockedVelocityX = 0;  // Clear locked velocity

    // State will be updated in next updateState() call
  }

  // Called when player dies
  die(): void {
    this.state = PlayerState.DEAD;
    this.velocityX = 0;
    this.velocityY = 0;
    this.lockedVelocityX = 0;
  }

  // Reset player to starting position
  reset(x: number, y: number): void {
    this.x = x;
    this.y = y;
    this.velocityX = 0;
    this.velocityY = 0;
    this.lockedVelocityX = 0;
    this.isGrounded = true;
    this.state = PlayerState.IDLE;
  }

  // For collision detection
  get bottom(): number {
    return this.y + this.height;
  }

  get centerX(): number {
    return this.x + this.width / 2;
  }
}
