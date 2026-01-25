import './style.css';
import { Renderer } from './engine/Renderer';
import { GameLoop } from './engine/GameLoop';
import { Input } from './engine/Input';
import { SCREEN, C64_COLORS, PHYSICS } from './constants';
import { Player } from './entities/Player';

const renderer = new Renderer('game');
const input = new Input();

// Create player at starting position
// Place on ground (GROUND_Y - sprite height for feet on ground)
const player = new Player(20, SCREEN.GROUND_Y - 16);

function update(_dt: number): void {
  const currentInput = input.poll();

  // Update player physics and state
  player.update(currentInput);

  // Simple ground collision (will be enhanced in 02-03)
  // For now, just snap to ground if below it
  if (player.bottom >= SCREEN.GROUND_Y) {
    player.land(SCREEN.GROUND_Y);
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

  // Draw player as white rectangle (sprite rendering in 02-02)
  // Use Math.floor for pixel-perfect positioning
  ctx.fillStyle = C64_COLORS.WHITE;
  ctx.fillRect(
    Math.floor(player.x),
    Math.floor(player.y),
    player.width,
    player.height
  );

  // Draw debug info in top bar
  ctx.fillStyle = C64_COLORS.WHITE;
  ctx.font = '8px monospace';
  ctx.fillText(`FPS: ${gameLoop.currentFps}`, 270, 10);
  ctx.fillText(`State: ${player.state}`, 5, 10);
  ctx.fillText(`X:${Math.floor(player.x)} Y:${Math.floor(player.y)}`, 100, 10);

  renderer.present();
}

const gameLoop = new GameLoop(update, render);
gameLoop.start();

console.log('Snoopy C64 Recreation - Phase 2');
console.log('Arrow keys/WASD: Move | Space/Up/W: Jump');
console.log('Physics: GRAVITY=' + PHYSICS.GRAVITY + ' JUMP=' + PHYSICS.JUMP_FORCE + ' WALK=' + PHYSICS.WALK_SPEED);
