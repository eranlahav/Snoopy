import './style.css';
import { Renderer } from './engine/Renderer';
import { GameLoop } from './engine/GameLoop';
import { Input } from './engine/Input';
import { SCREEN, C64_COLORS } from './constants';
import { InputState } from './types';

const renderer = new Renderer('game');
const input = new Input();

let currentInput: InputState = { left: false, right: false, jump: false };

// Test sprite state
let testX = 160;  // Center horizontally
let testY = 100;  // Center vertically
const SPRITE_SIZE = 8;
const MOVE_SPEED = 2;  // pixels per physics frame

function update(_dt: number): void {
  // Poll input each physics frame
  currentInput = input.poll();

  // Move test sprite
  if (currentInput.left) {
    testX -= MOVE_SPEED;
  }
  if (currentInput.right) {
    testX += MOVE_SPEED;
  }
  if (currentInput.jump) {
    testY -= MOVE_SPEED;  // Up for now
  }

  // Allow down movement for testing (temporary)
  if (input.isKeyDown('ArrowDown') || input.isKeyDown('KeyS')) {
    testY += MOVE_SPEED;
  }

  // Clamp to screen bounds
  testX = Math.max(0, Math.min(testX, SCREEN.GAME_WIDTH - SPRITE_SIZE));
  testY = Math.max(SCREEN.TOP_BAR_HEIGHT, Math.min(testY, SCREEN.GAME_HEIGHT - SPRITE_SIZE));
}

function render(): void {
  renderer.clear();

  const ctx = renderer.ctx;

  // Draw test sprite (white square for high contrast)
  // Use Math.floor to ensure integer coordinates (prevents anti-aliasing)
  ctx.fillStyle = C64_COLORS.WHITE;
  ctx.fillRect(
    Math.floor(testX),
    Math.floor(testY),
    SPRITE_SIZE,
    SPRITE_SIZE
  );

  // Draw FPS counter in top bar
  ctx.fillStyle = C64_COLORS.WHITE;
  ctx.font = '8px monospace';
  ctx.fillText(`FPS: ${gameLoop.currentFps}`, 270, 10);

  // Draw position for debugging
  ctx.fillText(`X:${Math.floor(testX)} Y:${Math.floor(testY)}`, 150, 10);

  renderer.present();
}

const gameLoop = new GameLoop(update, render);
gameLoop.start();

console.log('Snoopy C64 Recreation - Phase 1 Test');
console.log('Use arrow keys or WASD to move the test sprite');
