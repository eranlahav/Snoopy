/**
 * Sprite Export Tool
 *
 * Exports Snoopy sprites and fence as PNG files at 3x scale (72x63)
 * for easy editing in Photoshop or other image editors.
 *
 * Usage: npx ts-node tools/export-sprites.ts
 * Output: assets/sprites/*.png
 */

import { createCanvas } from 'canvas';
import * as fs from 'node:fs';
import * as path from 'node:path';

// Sprite data from SnoopySprites.ts
const SPRITES: Record<string, string[]> = {
  'snoopy-idle': [
    '000000000111100000000000',
    '000000001222210000000000',
    '000000112222221000000000',
    '000001122222222100000000',
    '000001221222222210000000',
    '000001222222222221100000',
    '000001222222222222210000',
    '000000122222222222100000',
    '000000012222222221000000',
    '000000001222221000000000',
    '000000011222211000000000',
    '000000122222222100000000',
    '000001222222222210000000',
    '000001222222222210000000',
    '000000122222222100000000',
    '000000012222221000000000',
    '000000011221121000000000',
    '000000012210122100000000',
    '000000012210122100000000',
    '000000012210122100000000',
    '000000011100111000000000',
  ],
  'snoopy-walk1': [
    '000000000111100000000000',
    '000000001222210000000000',
    '000000112222221000000000',
    '000001122222222100000000',
    '000001221222222210000000',
    '000001222222222221100000',
    '000001222222222222210000',
    '000000122222222222100000',
    '000000012222222221000000',
    '000000001222221000000000',
    '000000011222211000000000',
    '000000122222222100000000',
    '000001222222222210000000',
    '000001222222222210000000',
    '000000122222222100000000',
    '000000012222221000000000',
    '000000112211221100000000',
    '000000122100012210000000',
    '000001221000001221000000',
    '000001210000000121000000',
    '000001100000000110000000',
  ],
  'snoopy-walk2': [
    '000000000111100000000000',
    '000000001222210000000000',
    '000000112222221000000000',
    '000001122222222100000000',
    '000001221222222210000000',
    '000001222222222221100000',
    '000001222222222222210000',
    '000000122222222222100000',
    '000000012222222221000000',
    '000000001222221000000000',
    '000000011222211000000000',
    '000000122222222100000000',
    '000001222222222210000000',
    '000001222222222210000000',
    '000000122222222100000000',
    '000000012222221000000000',
    '000000012222221000000000',
    '000000011222211000000000',
    '000000001221210000000000',
    '000000001221210000000000',
    '000000001111110000000000',
  ],
  'snoopy-jump': [
    '000000000111100000000000',
    '000000001222210000000000',
    '000000112222221000000000',
    '000001122222222100000000',
    '000001221222222210000000',
    '000001222222222221100000',
    '000001222222222222210000',
    '000000122222222222100000',
    '000000012222222221000000',
    '000000001222221000000000',
    '000000011222211000000000',
    '000000122222222100000000',
    '000001222222222210000000',
    '000001222222222221000000',
    '000000122222222221100000',
    '000000012222222221100000',
    '000000001222222211000000',
    '000000000122222210000000',
    '000000000012222100000000',
    '000000000001221000000000',
    '000000000000110000000000',
  ],
  'snoopy-dead': [
    '000000011100111000000000',
    '000000012210122100000000',
    '000000012210122100000000',
    '000000012210122100000000',
    '000000011221121000000000',
    '000000012222221000000000',
    '000000122222222100000000',
    '000001222222222210000000',
    '000001222222222210000000',
    '000000122222222100000000',
    '000000011222211000000000',
    '000000001222221000000000',
    '000000012222222221000000',
    '000000122222222222100000',
    '000001222222222222210000',
    '000001222222222221100000',
    '000001221222222210000000',
    '000001122222222100000000',
    '000000112222221000000000',
    '000000001222210000000000',
    '000000000111100000000000',
  ],
};

// Color palette matching C64 colors
const COLORS = {
  '0': [0, 0, 0, 0],        // Transparent
  '1': [0, 0, 0, 255],      // Black outline
  '2': [255, 255, 255, 255] // White fill
};

const SCALE = 3;
const NATIVE_WIDTH = 24;
const NATIVE_HEIGHT = 21;
const OUTPUT_WIDTH = NATIVE_WIDTH * SCALE;  // 72
const OUTPUT_HEIGHT = NATIVE_HEIGHT * SCALE; // 63

function exportSprite(name: string, data: string[]): void {
  const canvas = createCanvas(OUTPUT_WIDTH, OUTPUT_HEIGHT);
  const ctx = canvas.getContext('2d');

  // Create ImageData for pixel manipulation
  const imageData = ctx.createImageData(OUTPUT_WIDTH, OUTPUT_HEIGHT);

  // Render sprite at 3x scale
  for (let y = 0; y < NATIVE_HEIGHT; y++) {
    const row = data[y] || '';
    for (let x = 0; x < NATIVE_WIDTH; x++) {
      const pixel = row[x] || '0';
      const color = COLORS[pixel as keyof typeof COLORS] || COLORS['0'];

      // Scale up: each native pixel becomes a 3x3 block
      for (let sy = 0; sy < SCALE; sy++) {
        for (let sx = 0; sx < SCALE; sx++) {
          const px = x * SCALE + sx;
          const py = y * SCALE + sy;
          const idx = (py * OUTPUT_WIDTH + px) * 4;

          imageData.data[idx] = color[0];     // R
          imageData.data[idx + 1] = color[1]; // G
          imageData.data[idx + 2] = color[2]; // B
          imageData.data[idx + 3] = color[3]; // A
        }
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Save as PNG
  const outputPath = path.join('assets', 'sprites', `${name}-3x.png`);
  fs.writeFileSync(outputPath, canvas.toBuffer('image/png'));
  console.log(`✓ Exported: ${outputPath}`);
}

function exportFence(): void {
  // Fence is 24 wide x 80 tall (from GROUND_Y=160 to TOP_Y=120, 40px height scaled 3x)
  const FENCE_WIDTH = 24;
  const FENCE_HEIGHT = 40;
  const width = FENCE_WIDTH * SCALE;  // 72
  const height = FENCE_HEIGHT * SCALE; // 120

  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Brown fence color #664400
  ctx.fillStyle = '#664400';

  // Vertical slats (picket fence design)
  const slatWidth = 3 * SCALE;
  const slatGap = 2 * SCALE;
  const numSlats = 5;

  for (let i = 0; i < numSlats; i++) {
    const slatX = i * (slatWidth + slatGap);
    ctx.fillRect(slatX, 0, slatWidth, height);
  }

  // Horizontal rails
  const totalWidth = numSlats * slatWidth + (numSlats - 1) * slatGap;
  const railHeight = 3 * SCALE;
  const topRailY = 10 * SCALE;
  const bottomRailY = 28 * SCALE;

  ctx.fillRect(0, topRailY, totalWidth, railHeight);
  ctx.fillRect(0, bottomRailY, totalWidth, railHeight);

  // Save as PNG
  const outputPath = path.join('assets', 'sprites', 'fence-3x.png');
  fs.writeFileSync(outputPath, canvas.toBuffer('image/png'));
  console.log(`✓ Exported: ${outputPath}`);
}

// Main execution
console.log('Exporting sprites at 3x scale (72x63)...\n');

// Ensure output directory exists
const outputDir = path.join('assets', 'sprites');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Export all Snoopy sprites
for (const [name, data] of Object.entries(SPRITES)) {
  exportSprite(name, data);
}

// Export fence
exportFence();

console.log('\n✅ All sprites exported to assets/sprites/');
console.log('Open these files in Photoshop to edit, then replace the bitmask data.');
