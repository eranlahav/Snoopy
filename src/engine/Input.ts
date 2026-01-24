import { InputState } from '../types';

export class Input {
  private keys: Record<string, boolean> = {};

  constructor() {
    document.addEventListener('keydown', this.handleKeyDown.bind(this));
    document.addEventListener('keyup', this.handleKeyUp.bind(this));
  }

  private handleKeyDown(e: KeyboardEvent): void {
    this.keys[e.code] = true;

    // Prevent default for game keys (scrolling, etc.)
    if (this.isGameKey(e.code)) {
      e.preventDefault();
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keys[e.code] = false;
  }

  private isGameKey(code: string): boolean {
    return ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyA', 'KeyD', 'KeyW'].includes(code);
  }

  poll(): InputState {
    return {
      left: this.keys['ArrowLeft'] || this.keys['KeyA'] || false,
      right: this.keys['ArrowRight'] || this.keys['KeyD'] || false,
      jump: this.keys['ArrowUp'] || this.keys['Space'] || this.keys['KeyW'] || false
    };
  }

  isKeyDown(code: string): boolean {
    return this.keys[code] || false;
  }
}
