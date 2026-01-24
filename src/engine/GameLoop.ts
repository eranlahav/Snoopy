import { TIMING } from '../constants';

type UpdateCallback = (dt: number) => void;
type RenderCallback = () => void;

export class GameLoop {
  private accumulator = 0;
  private lastTime = 0;
  private running = false;

  // FPS tracking
  private frameCount = 0;
  private lastFpsTime = 0;
  private _currentFps = 0;

  private updateFn: UpdateCallback;
  private renderFn: RenderCallback;

  constructor(updateFn: UpdateCallback, renderFn: RenderCallback) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;
  }

  get currentFps(): number {
    return this._currentFps;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.lastFpsTime = this.lastTime;
    requestAnimationFrame(this.loop.bind(this));
  }

  stop(): void {
    this.running = false;
  }

  private loop(currentTime: number): void {
    if (!this.running) return;

    const frameTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    // Update FPS counter
    this.frameCount++;
    if (currentTime - this.lastFpsTime >= 1000) {
      this._currentFps = this.frameCount;
      this.frameCount = 0;
      this.lastFpsTime = currentTime;
    }

    // Accumulator for fixed timestep
    this.accumulator += frameTime;

    // Cap to prevent spiral of death
    if (this.accumulator > TIMING.MAX_FRAME_TIME) {
      this.accumulator = TIMING.MAX_FRAME_TIME;
    }

    // Fixed timestep physics updates
    while (this.accumulator >= TIMING.PHYSICS_DT) {
      this.updateFn(TIMING.PHYSICS_DT);
      this.accumulator -= TIMING.PHYSICS_DT;
    }

    // Render at display refresh rate
    this.renderFn();

    requestAnimationFrame(this.loop.bind(this));
  }
}
