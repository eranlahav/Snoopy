import './style.css';
import { Renderer } from './engine/Renderer';
import { GameLoop } from './engine/GameLoop';
import { Input } from './engine/Input';
import { SCREEN, C64_COLORS } from './constants';
import { Player } from './entities/Player';
import { PlayerState } from './types';
import { initSpriteCache, initHazardCache, getPlayerSprite, renderSprite } from './sprites/SpriteRenderer';
import { LevelManager } from './systems/LevelManager';
import { StaticHazard, createHazardsFromLevel } from './entities/StaticHazard';
import { checkAABB, Bounds } from './systems/CollisionSystem';

const renderer = new Renderer('game');
const input = new Input();

// Initialize sprite caches (must happen after renderer is created)
initSpriteCache(renderer.ctx);
initHazardCache(renderer.ctx);

// Level management
const levelManager = new LevelManager();
let hazards: StaticHazard[] = [];

// Load current level's hazards
function loadCurrentLevel(): void {
  hazards = createHazardsFromLevel(levelManager.entities);
  console.log(`Level ${levelManager.levelNumber}: ${levelManager.currentLevel.name}`);
  console.log(`  Hint: ${levelManager.currentLevel.hint}`);
  console.log(`  Hazards: ${hazards.length}`);
}

// Create player at starting position
// Place on ground (GROUND_Y - sprite height for feet on ground)
const STARTING_X = 20;
const STARTING_Y = SCREEN.GROUND_Y - 16;
const player = new Player(STARTING_X, STARTING_Y);

// Load initial level
levelManager.loadLevel(0);
loadCurrentLevel();

// Death handling
function triggerDeath(): void {
  player.die();
}

function resetLevel(): void {
  player.reset(STARTING_X, STARTING_Y);
}

// Advance to next level
function advanceLevel(): void {
  levelManager.nextLevel();
  loadCurrentLevel();
  player.reset(STARTING_X, STARTING_Y);
}

// Test death trigger (press 'D') and level skip (press 'N')
document.addEventListener('keydown', (e) => {
  if (e.code === 'KeyD' && player.state !== PlayerState.DEAD) {
    triggerDeath();
  }
  // Level skip for testing
  if (e.code === 'KeyN') {
    advanceLevel();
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

  // Floor collision - use level manager for tile-based collision
  if (player.bottom >= SCREEN.GROUND_Y) {
    const floorCheck = levelManager.checkFloorCollision(
      player.x,
      player.width,
      player.bottom
    );

    if (floorCheck.canLand) {
      // Solid ground - land
      player.land(SCREEN.GROUND_Y);
    }
    // If over pit, player continues falling (gravity handles it)
  }

  // Death zone - trigger death if falling below screen
  if (player.y > SCREEN.DEATH_ZONE_Y) {
    triggerDeath();
    return;
  }

  // Hazard collision - check player against all hazards
  const playerBounds: Bounds = {
    x: player.x,
    y: player.y,
    width: player.width,
    height: player.height
  };

  // Check hazard collisions
  for (const hazard of hazards) {
    if (checkAABB(playerBounds, hazard.getBounds())) {
      triggerDeath();
      return;
    }
  }

  // Level completion - reached right edge
  if (levelManager.isLevelComplete(player.x, player.width)) {
    advanceLevel();
    return;
  }

  // Clamp to screen bounds (left only - right edge triggers completion)
  if (player.x < 0) {
    player.x = 0;
  }
}

function render(): void {
  renderer.clear();

  const ctx = renderer.ctx;

  // Draw floor (green rectangle for solid tiles, gaps for pits)
  ctx.fillStyle = C64_COLORS.FLOOR;
  const layout = levelManager.layout;
  for (let i = 0; i < layout.length; i++) {
    if (layout[i] !== 0) {  // Not a pit
      const tileX = i * SCREEN.TILE_WIDTH;
      ctx.fillRect(
        tileX,
        SCREEN.GROUND_Y,
        SCREEN.TILE_WIDTH,
        SCREEN.GAME_HEIGHT - SCREEN.GROUND_Y
      );
    }
  }

  // Draw hazards
  for (const hazard of hazards) {
    hazard.render(ctx);
  }

  // Draw player sprite (if visible - handles flash effect)
  if (player.isVisible()) {
    const sprite = getPlayerSprite(player.state, player.facingRight, player.walkFrame);
    renderSprite(ctx, sprite, player.x, player.y, player.isFlipped());
  }

  // Draw top bar info
  ctx.fillStyle = C64_COLORS.WHITE;
  ctx.font = '8px monospace';

  // Level name and number
  ctx.fillText(`L${levelManager.levelNumber}: ${levelManager.currentLevel.name}`, 5, 10);

  // FPS counter
  ctx.fillText(`FPS: ${gameLoop.currentFps}`, 270, 10);

  renderer.present();
}

const gameLoop = new GameLoop(update, render);
gameLoop.start();

console.log('Snoopy C64 Recreation - Phase 3');
console.log('Arrow keys/WASD: Move | Space/Up/W: Jump');
console.log('D: Test death | N: Skip level');
console.log('Reach the right edge to complete each level!');
