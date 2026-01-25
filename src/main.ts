import './style.css';
import { Renderer } from './engine/Renderer';
import { GameLoop } from './engine/GameLoop';
import { Input } from './engine/Input';
import { SCREEN, PHYSICS, C64_COLORS } from './constants';
import { Player } from './entities/Player';
import { PlayerState } from './types';
import { initSpriteCache, getPlayerSprite, renderSprite } from './sprites/SpriteRenderer';

const renderer = new Renderer('game');
const input = new Input();

// Initialize sprite cache (must happen after renderer is created)
initSpriteCache(renderer.ctx);

// Create player at starting position
// Place on ground (GROUND_Y - sprite height for feet on ground)
const STARTING_X = 20;
const STARTING_Y = SCREEN.GROUND_Y - 16;
const player = new Player(STARTING_X, STARTING_Y);

// Death handling
function triggerDeath(): void {
  player.die();
}

function resetLevel(): void {
  player.reset(STARTING_X, STARTING_Y);
}

// Test death trigger (press 'D')
document.addEventListener('keydown', (e) => {
  if (e.code === 'KeyD' && player.state !== PlayerState.DEAD) {
    triggerDeath();
  }
});

function update(dt: number): void {
  // Handle death sequence separately
  if (player.state === PlayerState.DEAD) {
    player.updateDeathSequence(dt);
    if (player.shouldReset()) {
      resetLevel();
    }
    return;
  }

  const currentInput = input.poll();

  // Update player physics and state
  player.update(currentInput);

  // Update animation (facing direction, walk frame cycling)
  player.updateAnimation(dt);

  // Ground collision - snap to ground if at or below it
  if (player.bottom >= SCREEN.GROUND_Y) {
    player.land(SCREEN.GROUND_Y);
  }

  // Death zone - trigger death if falling below screen
  if (player.y > SCREEN.DEATH_ZONE_Y) {
    triggerDeath();
  }

  // Clamp to screen bounds (left/right)
  if (player.x < 0) {
    player.x = 0;
  }
  if (player.x > SCREEN.GAME_WIDTH - player.width) {
    player.x = SCREEN.GAME_WIDTH - player.width;
  }
}

function render(): void {
  renderer.clear();

  const ctx = renderer.ctx;

  // Draw player sprite (if visible - handles flash effect)
  if (player.isVisible()) {
    const sprite = getPlayerSprite(player.state, player.facingRight, player.walkFrame);
    renderSprite(ctx, sprite, player.x, player.y, player.isFlipped());
  }

  // Draw debug info in top bar
  ctx.fillStyle = C64_COLORS.WHITE;
  ctx.font = '8px monospace';
  ctx.fillText(`FPS: ${gameLoop.currentFps}`, 270, 10);

  // Show death state info during death sequence
  if (player.state === PlayerState.DEAD) {
    ctx.fillText(`State: DEAD (sequence...)`, 5, 10);
  } else {
    ctx.fillText(`State: ${player.state}`, 5, 10);
  }
  ctx.fillText(`X:${Math.floor(player.x)} Y:${Math.floor(player.y)}`, 100, 10);

  renderer.present();
}

const gameLoop = new GameLoop(update, render);
gameLoop.start();

console.log('Snoopy C64 Recreation - Phase 2');
console.log('Arrow keys/WASD: Move | Space/Up/W: Jump | D: Test death');
console.log('Physics: GRAVITY=' + PHYSICS.GRAVITY + ' JUMP=' + PHYSICS.JUMP_FORCE + ' WALK=' + PHYSICS.WALK_SPEED);
