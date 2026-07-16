/**
 * PNG Sprite Loader
 *
 * Loads PNG sprite images from assets/sprites/ directory.
 * Images are rendered at actual size (135x255) - no scaling.
 * Supports both right and left-facing sprites via canvas flipping.
 */

// PNG actual dimensions (no scaling)
export const PNG_ACTUAL = {
  width: 135,
  height: 255,
} as const;

// Sprite image cache
const spriteImages: Map<string, HTMLImageElement> = new Map();

// Pre-flipped canvases for left-facing sprites
const flippedCanvases: Map<string, HTMLCanvasElement> = new Map();

/**
 * Load a single sprite image
 */
async function loadSprite(name: string): Promise<void> {
  const img = new Image();
  img.src = `/assets/sprites/snoopy-${name}-3x.png`;

  return new Promise((resolve, reject) => {
    img.onload = () => {
      spriteImages.set(name.toUpperCase(), img);
      // Pre-create flipped version for left-facing
      createFlippedCanvas(name.toUpperCase(), img);
      resolve();
    };
    img.onerror = () => reject(new Error(`Failed to load sprite: ${name}`));
  });
}

/**
 * Create a pre-flipped canvas for left-facing sprites
 */
function createFlippedCanvas(name: string, img: HTMLImageElement): void {
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Flip horizontally
    ctx.translate(img.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, 0);
  }

  flippedCanvases.set(`${name}_LEFT`, canvas);
}

/**
 * Load all Snoopy PNG sprites
 * Call this at game startup before rendering
 */
export async function loadSnoopyPngSprites(): Promise<void> {
  const sprites = ['idle', 'walk1', 'walk2', 'jump', 'dead'];

  try {
    await Promise.all(sprites.map(name => loadSprite(name)));
    console.log('PNG sprites loaded successfully');
  } catch (error) {
    console.error('Failed to load PNG sprites:', error);
    throw error;
  }
}

/**
 * Get a sprite image for rendering
 * @param name Sprite name (IDLE, WALK1, WALK2, JUMP, DEAD)
 * @param facingRight True for right-facing, false for left-facing
 */
export function getPngSprite(
  name: string,
  facingRight: boolean
): HTMLImageElement | HTMLCanvasElement | null {
  if (facingRight) {
    return spriteImages.get(name) || null;
  } else {
    return flippedCanvases.get(`${name}_LEFT`) || null;
  }
}

/**
 * Check if PNG sprites are loaded
 */
export function arePngSpritesLoaded(): boolean {
  return spriteImages.size >= 5;  // All 5 sprites loaded
}
