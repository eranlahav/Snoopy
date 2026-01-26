import { SCREEN, C64_COLORS } from '../constants';

export class Renderer {
  private gameCanvas: HTMLCanvasElement;
  private gameCtx: CanvasRenderingContext2D;
  private displayCanvas: HTMLCanvasElement;
  private displayCtx: CanvasRenderingContext2D;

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
    // Fill with C64 cyan background
    this.gameCtx.fillStyle = C64_COLORS.BACKGROUND;
    this.gameCtx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.GAME_HEIGHT);

    // Draw black top bar
    this.gameCtx.fillStyle = C64_COLORS.BLACK;
    this.gameCtx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.TOP_BAR_HEIGHT);
  }

  present(): void {
    // Scale game canvas to display canvas (pixel-perfect)
    this.displayCtx.drawImage(
      this.gameCanvas,
      0, 0,
      SCREEN.DISPLAY_WIDTH,
      SCREEN.DISPLAY_HEIGHT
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
