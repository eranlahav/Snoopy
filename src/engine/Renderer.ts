import { SCREEN, C64_COLORS } from '../constants';

export class Renderer {
  private gameCanvas: HTMLCanvasElement;
  private gameCtx: CanvasRenderingContext2D;
  private displayCanvas: HTMLCanvasElement;
  private displayCtx: CanvasRenderingContext2D;

  // C64-style screen border: grey on title screen, blue in game
  private borderColor: string = C64_COLORS.BACKGROUND;

  constructor(displayCanvasId: string) {
    // Get visible canvas
    this.displayCanvas = document.getElementById(displayCanvasId) as HTMLCanvasElement;
    this.displayCanvas.width = SCREEN.DISPLAY_WIDTH;
    this.displayCanvas.height = SCREEN.DISPLAY_HEIGHT;
    this.displayCtx = this.displayCanvas.getContext('2d')!;

    // CRITICAL: Disable smoothing on display context
    this.displayCtx.imageSmoothingEnabled = false;

    // Create offscreen game canvas
    this.gameCanvas = document.createElement('canvas');
    this.gameCanvas.width = SCREEN.GAME_WIDTH;
    this.gameCanvas.height = SCREEN.GAME_HEIGHT;
    this.gameCtx = this.gameCanvas.getContext('2d', { alpha: false })!;
  }

  get ctx(): CanvasRenderingContext2D {
    return this.gameCtx;
  }

  clear(): void {
    this.gameCtx.fillStyle = C64_COLORS.BACKGROUND;
    this.gameCtx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.GAME_HEIGHT);
  }

  setBorderColor(color: string): void {
    this.borderColor = color;
  }

  present(): void {
    // C64-style border fills the display, playfield inset inside it
    this.displayCtx.fillStyle = this.borderColor;
    this.displayCtx.fillRect(0, 0, SCREEN.DISPLAY_WIDTH, SCREEN.DISPLAY_HEIGHT);

    const inset = SCREEN.BORDER * SCREEN.SCALE;
    this.displayCtx.drawImage(
      this.gameCanvas,
      inset, inset,
      SCREEN.GAME_WIDTH * SCREEN.SCALE,
      SCREEN.GAME_HEIGHT * SCREEN.SCALE
    );
  }
}

/**
 * Toggle fullscreen mode using standard Fullscreen API
 */
export function toggleFullscreen(): void {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(console.error);
  } else {
    document.documentElement.requestFullscreen().catch(console.error);
  }
}
