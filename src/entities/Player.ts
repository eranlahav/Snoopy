import { PlayerState, InputState } from '../types';
import { PHYSICS } from '../constants';
import { SPRITE_CONFIG } from '../sprites/SnoopySprites';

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

  // Animation state
  facingRight: boolean = true;
  private walkAnimTimer: number = 0;
  private _walkFrame: number = 0;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  // Getter for walk animation frame (0 or 1)
  get walkFrame(): number {
    return this._walkFrame;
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

  /**
   * Update animation state based on movement
   * @param dt Delta time in milliseconds
   */
  updateAnimation(dt: number): void {
    // Update facing direction only when grounded (preserve air direction)
    if (this.isGrounded) {
      if (this.velocityX > 0) {
        this.facingRight = true;
      } else if (this.velocityX < 0) {
        this.facingRight = false;
      }
      // When velocityX is 0, keep current facing direction
    }

    // Cycle walk animation when walking
    if (this.state === PlayerState.WALK) {
      this.walkAnimTimer += dt;
      if (this.walkAnimTimer >= SPRITE_CONFIG.walkFrameDuration) {
        this.walkAnimTimer -= SPRITE_CONFIG.walkFrameDuration;
        this._walkFrame = this._walkFrame === 0 ? 1 : 0;
      }
    } else {
      // Reset animation when not walking
      this.walkAnimTimer = 0;
      this._walkFrame = 0;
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
    // Reset animation state
    this.facingRight = true;
    this.walkAnimTimer = 0;
    this._walkFrame = 0;
  }

  // For collision detection
  get bottom(): number {
    return this.y + this.height;
  }

  get centerX(): number {
    return this.x + this.width / 2;
  }
}
