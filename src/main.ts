import './style.css';
import { Renderer } from './engine/Renderer';
import { GameLoop } from './engine/GameLoop';
import { Input } from './engine/Input';
import { C64_COLORS } from './constants';
import { InputState } from './types';

const renderer = new Renderer('game');
const input = new Input();

let currentInput: InputState = { left: false, right: false, jump: false };

function update(_dt: number): void {
  // Poll input each physics frame
  currentInput = input.poll();
}

function render(): void {
  renderer.clear();

  const ctx = renderer.ctx;

  // Draw FPS counter in top bar
  ctx.fillStyle = C64_COLORS.WHITE;
  ctx.font = '8px monospace';
  ctx.fillText(`FPS: ${gameLoop.currentFps}`, 270, 10);

  // Draw input state for verification (temporary debug display)
  const inputStr = [
    currentInput.left ? 'L' : '-',
    currentInput.right ? 'R' : '-',
    currentInput.jump ? 'J' : '-'
  ].join(' ');
  ctx.fillText(`INPUT: ${inputStr}`, 5, 10);

  renderer.present();
}

const gameLoop = new GameLoop(update, render);
gameLoop.start();
