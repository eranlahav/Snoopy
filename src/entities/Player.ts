import { PlayerState, InputState } from '../types';
import { PHYSICS } from '../constants';
import { SPRITE_CONFIG } from '../sprites/SnoopySprites';
import { playJumpSound, playWalkSound } from '../audio/SoundEffects';

// Death animation timing constants (from Game Report.md)
const DEATH_FREEZE_DURATION = 300;   // Freeze in place (ms)
const DEATH_FLASH_INTERVAL = 200;    // Flash on/off interval (ms)
const DEATH_FLASH_COUNT = 3;         // Number of flash cycles
const DEATH_FLIP_DURATION = 500;     // Show upside-down sprite (ms)
const DEATH_WAIT_DURATION = 500;     // Wait before reset (ms)

// Death animation phases
type DeathPhase = 'freeze' | 'flash' | 'flip' | 'wait' | 'done';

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

  // Speed multiplier for game loops (1.0 = normal, 1.1 = loop 2, etc.)
  private speedMultiplier: number = 1.0;

  // Sprite dimensions (34x64 from PNG sprites scaled to 25%)
  readonly width: number = 34;
  readonly height: number = 64;

  // Animation state
  facingRight: boolean = true;
  private walkAnimTimer: number = 0;
  private _walkFrame: number = 0;

  // Death animation state
  private deathTimer: number = 0;
  private deathPhase: DeathPhase = 'freeze';
  private flashCount: number = 0;
  private flashState: boolean = true;  // true = visible, false = hidden
  private _isFlipped: boolean = false;

  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  // Getter for walk animation frame (0 or 1)
  get walkFrame(): number {
    return this._walkFrame;
  }

  /**
   * Set speed multiplier for game loop progression
   * @param multiplier Speed scale (1.0 = normal, 1.1 = 10% faster)
   */
  setSpeedMultiplier(multiplier: number): void {
    this.speedMultiplier = multiplier;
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
    playJumpSound();
    // CRITICAL: Lock horizontal velocity at moment of jump
    // This prevents ALL air control - once you jump, you're committed
    this.lockedVelocityX = this.velocityX;
    this.velocityY = PHYSICS.JUMP_FORCE;
    this.isGrounded = false;
    this.state = PlayerState.JUMP;
  }

  private applyPhysics(): void {
    // Apply gravity every frame (NOT scaled - jump height stays same)
    this.velocityY += PHYSICS.GRAVITY;

    // Update position with speed multiplier applied to horizontal movement
    if (this.isGrounded) {
      // On ground: use current input velocity, scaled
      this.x += this.velocityX * this.speedMultiplier;
    } else {
      // In air: use LOCKED velocity (no air control), scaled
      this.x += this.lockedVelocityX * this.speedMultiplier;
    }

    // Vertical movement always applies (unscaled for consistent jump feel)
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
    // Original quirk: Snoopy ALWAYS faces right - walking left
    // "moonwalks" (the C64 game never flips the sprite)
    this.facingRight = true;

    // Cycle walk animation when walking
    if (this.state === PlayerState.WALK) {
      this.walkAnimTimer += dt;
      if (this.walkAnimTimer >= SPRITE_CONFIG.walkFrameDuration) {
        this.walkAnimTimer -= SPRITE_CONFIG.walkFrameDuration;
        this._walkFrame = this._walkFrame === 0 ? 1 : 0;
        playWalkSound();  // Trigger on frame change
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
    // Initialize death animation
    this.deathTimer = 0;
    this.deathPhase = 'freeze';
    this.flashCount = 0;
    this.flashState = true;
    this._isFlipped = false;
  }

  /**
   * Update death animation sequence
   * Phases: freeze -> flash -> flip -> wait -> done
   * @param dt Delta time in milliseconds
   */
  updateDeathSequence(dt: number): void {
    if (this.state !== PlayerState.DEAD) return;

    this.deathTimer += dt;

    switch (this.deathPhase) {
      case 'freeze':
        // Phase 1: Freeze in place
        if (this.deathTimer >= DEATH_FREEZE_DURATION) {
          this.deathTimer = 0;
          this.deathPhase = 'flash';
          this.flashCount = 0;
          this.flashState = true;
        }
        break;

      case 'flash':
        // Phase 2: Flash on/off
        if (this.deathTimer >= DEATH_FLASH_INTERVAL) {
          this.deathTimer = 0;
          this.flashState = !this.flashState;
          if (this.flashState) {
            // Completed one flash cycle (off -> on)
            this.flashCount++;
          }
          if (this.flashCount >= DEATH_FLASH_COUNT) {
            this.deathPhase = 'flip';
            this.deathTimer = 0;
            this._isFlipped = true;
            this.flashState = true;  // Ensure visible during flip
          }
        }
        break;

      case 'flip':
        // Phase 3: Show flipped/upside-down sprite
        if (this.deathTimer >= DEATH_FLIP_DURATION) {
          this.deathTimer = 0;
          this.deathPhase = 'wait';
        }
        break;

      case 'wait':
        // Phase 4: Wait before reset
        if (this.deathTimer >= DEATH_WAIT_DURATION) {
          this.deathPhase = 'done';
        }
        break;

      case 'done':
        // Ready for reset - handled by shouldReset()
        break;
    }
  }

  /**
   * Check if death sequence is complete and ready for reset
   */
  shouldReset(): boolean {
    return this.state === PlayerState.DEAD && this.deathPhase === 'done';
  }

  /**
   * Check if sprite should be visible (for flash effect)
   */
  isVisible(): boolean {
    if (this.state !== PlayerState.DEAD) return true;
    return this.flashState;
  }

  /**
   * Check if sprite should be shown flipped/upside-down
   */
  isFlipped(): boolean {
    return this._isFlipped;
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
    // Reset death animation state
    this.deathTimer = 0;
    this.deathPhase = 'freeze';
    this.flashCount = 0;
    this.flashState = true;
    this._isFlipped = false;
  }

  /**
   * Inset hitbox for LETHAL collisions (hazards, lasers, skulls).
   *
   * The 34x64 sprite box includes transparent padding and Snoopy's
   * wide head; his legs (the part at floor-hazard height) are much
   * narrower. Using the full box makes spike jumps nearly
   * frame-perfect. Ground/platform collision still uses the full box.
   */
  getHazardBounds(): { x: number; y: number; width: number; height: number } {
    return {
      x: this.x + 7,
      y: this.y + 4,
      width: this.width - 14,
      height: this.height - 4
    };
  }

  // For collision detection
  get bottom(): number {
    return this.y + this.height;
  }

  get centerX(): number {
    return this.x + this.width / 2;
  }

  // For platform collision (need to know if player is falling)
  getVelocityY(): number {
    return this.velocityY;
  }
}
