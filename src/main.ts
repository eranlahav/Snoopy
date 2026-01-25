import './style.css';
import { Renderer } from './engine/Renderer';
import { GameLoop } from './engine/GameLoop';
import { Input } from './engine/Input';
import { SCREEN, C64_COLORS, TRANSITION, GAME_STATE, HUD } from './constants';
import { Player } from './entities/Player';
import { PlayerState, GameMode } from './types';
import { initSpriteCache, initHazardCache, getPlayerSprite, renderSprite } from './sprites/SpriteRenderer';
import { LevelManager } from './systems/LevelManager';
import { StaticHazard, createHazardsFromLevel } from './entities/StaticHazard';
import { checkAABB, Bounds } from './systems/CollisionSystem';
import { MovingPlatform } from './entities/MovingPlatform';
import { Elevator } from './entities/Elevator';
import { MovingGate } from './entities/MovingGate';
import { GameStateManager } from './systems/GameStateManager';
import { renderHUD, renderGameOver } from './ui/HUD';
import { AudioManager } from './audio/AudioManager';
import { MusicPlayer } from './audio/MusicPlayer';
import { playDeathSound } from './audio/SoundEffects';

const renderer = new Renderer('game');
const input = new Input();

// Initialize sprite caches (must happen after renderer is created)
initSpriteCache(renderer.ctx);
initHazardCache(renderer.ctx);

// Level management
const levelManager = new LevelManager();
let hazards: StaticHazard[] = [];

// Game state manager
const gameState = new GameStateManager();

// Audio initialization flag
let audioInitialized = false;
let musicPlayer: MusicPlayer | null = null;

async function initAudio(): Promise<void> {
  if (audioInitialized) return;
  await AudioManager.getInstance().initialize();

  // Start background music immediately
  musicPlayer = new MusicPlayer();
  musicPlayer.start();

  audioInitialized = true;
  console.log('Audio system initialized - music playing');
}

// Transition state
interface TransitionState {
  phase: 'BLACK' | 'TYPING' | 'WAIT';
  timer: number;
  levelName: string;
  displayedChars: number;
}

let transitionState: TransitionState = {
  phase: 'BLACK',
  timer: 0,
  levelName: '',
  displayedChars: 0
};

// Load current level's hazards
function loadCurrentLevel(): void {
  hazards = createHazardsFromLevel(levelManager.entities);
  console.log(`Level ${levelManager.levelNumber}: ${levelManager.currentLevel.name}`);
  console.log(`  Hint: ${levelManager.currentLevel.hint}`);
  console.log(`  Hazards: ${hazards.length}`);
}

// Transition system - BLACK -> TYPING -> WAIT -> PLAYING
function updateTransition(dt: number): boolean {
  transitionState.timer += dt;

  switch (transitionState.phase) {
    case 'BLACK':
      if (transitionState.timer >= TRANSITION.BLACK_DURATION) {
        transitionState.phase = 'TYPING';
        transitionState.timer = 0;
        transitionState.displayedChars = 0;
      }
      break;

    case 'TYPING':
      const charsToShow = Math.floor(transitionState.timer / TRANSITION.CHAR_INTERVAL);
      transitionState.displayedChars = Math.min(charsToShow, transitionState.levelName.length);

      if (transitionState.displayedChars >= transitionState.levelName.length) {
        transitionState.phase = 'WAIT';
        transitionState.timer = 0;
      }
      break;

    case 'WAIT':
      if (transitionState.timer >= TRANSITION.POST_TYPING_WAIT) {
        return true; // Transition complete
      }
      break;
  }

  return false;
}

function startTransition(levelName: string): void {
  transitionState = {
    phase: 'BLACK',
    timer: 0,
    levelName: levelName,
    displayedChars: 0
  };
  gameState.startTransition();
}

function renderTransition(ctx: CanvasRenderingContext2D): void {
  // Black screen
  ctx.fillStyle = C64_COLORS.BLACK;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.GAME_HEIGHT);

  // Show typing text only during TYPING and WAIT phases
  if (transitionState.phase === 'TYPING' || transitionState.phase === 'WAIT') {
    ctx.fillStyle = C64_COLORS.WHITE;
    ctx.font = HUD.FONT;
    ctx.textAlign = 'center';
    ctx.fillText(
      transitionState.levelName.substring(0, transitionState.displayedChars),
      SCREEN.GAME_WIDTH / 2,
      SCREEN.GAME_HEIGHT / 2
    );
    ctx.textAlign = 'left';
  }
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
  playDeathSound();
  player.die();
}

// Key handlers
document.addEventListener('keydown', async (e) => {
  // Initialize audio on first key press
  await initAudio();

  // Game over - space to restart
  if (gameState.mode === GameMode.GAME_OVER && e.code === 'Space') {
    gameState.reset();
    levelManager.reset();
    loadCurrentLevel();
    player.reset(STARTING_X, STARTING_Y);
    return;
  }

  // Debug: D for death (only when playing and not already dead)
  if (e.code === 'KeyD' && gameState.mode === GameMode.PLAYING && player.state !== PlayerState.DEAD) {
    triggerDeath();
  }

  // Debug: N for next level (only when playing)
  if (e.code === 'KeyN' && gameState.mode === GameMode.PLAYING) {
    gameState.addScore(GAME_STATE.LEVEL_COMPLETE_SCORE);
    levelManager.nextLevel();
    loadCurrentLevel();
    startTransition(levelManager.currentLevel.name);
    player.reset(STARTING_X, STARTING_Y);
  }
});

// Click handler for audio init (some users click first)
document.addEventListener('click', initAudio);

function update(dt: number): void {
  // Sync level number to game state
  gameState.setLevelNumber(levelManager.levelNumber);

  // Handle game over - wait for space to restart
  if (gameState.mode === GameMode.GAME_OVER) {
    // Handled in key listener
    return;
  }

  // Handle level transition
  if (gameState.mode === GameMode.LEVEL_TRANSITION) {
    const complete = updateTransition(dt);
    if (complete) {
      gameState.endTransition();
      // Level already loaded when transition started
    }
    return;
  }

  // ===== PLAYING MODE =====

  // Handle death sequence
  if (player.state === PlayerState.DEAD) {
    player.updateDeathSequence(dt);
    if (player.shouldReset()) {
      // Death animation complete - now handle consequences
      gameState.handleDeath();

      // Re-check mode after handleDeath (may have changed to GAME_OVER)
      // Use type assertion since handleDeath() mutates the mode
      if ((gameState.mode as GameMode) === GameMode.GAME_OVER) {
        // Don't reset - show game over screen
        return;
      }

      // Lives remaining - instant hard cut reset
      levelManager.reloadCurrentLevel();  // Reset entity states
      player.reset(STARTING_X, STARTING_Y);
    }
    return;
  }

  const currentInput = input.poll();

  // Update player physics and state
  player.update(currentInput);

  // Update animation (facing direction, walk frame cycling)
  player.updateAnimation(dt);

  // Update dynamic entities
  levelManager.updateEntities(dt);

  // Platform/Elevator collision - check if player is standing on one
  const dynamicEntities = levelManager.getDynamicEntities();
  let onPlatform = false;

  for (const entity of dynamicEntities) {
    if (entity instanceof MovingPlatform || entity instanceof Elevator) {
      // Check if player feet are at platform top
      const platformTop = entity.y;
      const playerBottom = player.y + player.height;
      const playerCenterX = player.x + player.width / 2;

      // Player must be:
      // 1. Moving downward or stationary (velocityY >= 0)
      // 2. Feet within a few pixels of platform top
      // 3. Horizontally overlapping the platform
      if (
        player.getVelocityY() >= 0 &&
        playerBottom >= platformTop &&
        playerBottom <= platformTop + 8 &&  // Landing tolerance
        playerCenterX >= entity.x &&
        playerCenterX <= entity.x + entity.width
      ) {
        // Snap player to platform
        player.y = platformTop - player.height;
        player.land(platformTop + player.height);  // This resets velocityY

        // Inherit horizontal velocity from platform
        if (entity instanceof MovingPlatform) {
          player.x += entity.getVelocityX();
        }

        // Inherit vertical velocity (for falling platforms/elevators)
        if (entity instanceof Elevator) {
          player.y += entity.getVelocityY();
          // Trigger elevator when player stands on it
          entity.trigger();
        } else if (entity instanceof MovingPlatform) {
          player.y += entity.getVelocityY();
        }

        onPlatform = true;
        break;  // Only stand on one platform at a time
      }
    }
  }

  // Floor collision (only if not on a platform)
  if (!onPlatform && player.bottom >= SCREEN.GROUND_Y) {
    const floorCheck = levelManager.checkFloorCollision(
      player.x,
      player.width,
      player.bottom
    );

    if (floorCheck.canLand) {
      player.land(SCREEN.GROUND_Y);
    }
  }

  // Death zone - trigger death if falling below screen
  if (player.y > SCREEN.DEATH_ZONE_Y) {
    triggerDeath();
    return;
  }

  // Hazard collision
  const playerBounds: Bounds = {
    x: player.x,
    y: player.y,
    width: player.width,
    height: player.height
  };

  for (const hazard of hazards) {
    if (checkAABB(playerBounds, hazard.getBounds())) {
      triggerDeath();
      return;
    }
  }

  // Dynamic entity hazard collision (lethal entities)
  for (const entity of dynamicEntities) {
    if (entity.isLethal() && checkAABB(playerBounds, entity.getBounds())) {
      triggerDeath();
      return;
    }
  }

  // MovingGate collision (blocks but doesn't kill)
  for (const entity of dynamicEntities) {
    if (entity instanceof MovingGate) {
      const gateBounds = entity.getBounds();
      if (checkAABB(playerBounds, gateBounds)) {
        // Push player out of gate (to the left side)
        if (player.x + player.width / 2 < entity.x + entity.width / 2) {
          // Player is on the left side - push left
          player.x = entity.x - player.width;
        } else {
          // Player is on the right side - push right
          player.x = entity.x + entity.width;
        }
      }
    }
  }

  // Level completion - reached right edge
  if (levelManager.isLevelComplete(player.x, player.width)) {
    // Add score for completing level
    gameState.addScore(GAME_STATE.LEVEL_COMPLETE_SCORE);

    // Advance level
    levelManager.nextLevel();
    loadCurrentLevel();

    // Start transition with new level name
    startTransition(levelManager.currentLevel.name);

    // Reset player position
    player.reset(STARTING_X, STARTING_Y);
    return;
  }

  // Clamp to screen bounds
  if (player.x < 0) {
    player.x = 0;
  }
}

function render(): void {
  // Transition renders its own screen
  if (gameState.mode === GameMode.LEVEL_TRANSITION) {
    renderTransition(renderer.ctx);
    renderer.present();
    return;
  }

  // Game over screen
  if (gameState.mode === GameMode.GAME_OVER) {
    renderGameOver(renderer.ctx);
    renderer.present();
    return;
  }

  // ===== PLAYING MODE - Normal game rendering =====
  renderer.clear();

  const ctx = renderer.ctx;

  // Draw floor
  ctx.fillStyle = C64_COLORS.FLOOR;
  const layout = levelManager.layout;
  for (let i = 0; i < layout.length; i++) {
    if (layout[i] !== 0) {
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

  // Draw dynamic entities
  const dynamicEntitiesToRender = levelManager.getDynamicEntities();
  for (const entity of dynamicEntitiesToRender) {
    entity.render(ctx);
  }

  // Draw player sprite (if visible)
  if (player.isVisible()) {
    const sprite = getPlayerSprite(player.state, player.facingRight, player.walkFrame);
    renderSprite(ctx, sprite, player.x, player.y, player.isFlipped());
  }

  // Draw HUD (lives, level name, score)
  renderHUD(
    ctx,
    gameState.lives,
    gameState.score,
    levelManager.currentLevel.name
  );

  renderer.present();
}

const gameLoop = new GameLoop(update, render);
gameLoop.start();

console.log('Snoopy C64 Recreation - Phase 6');
console.log('Arrow keys/WASD: Move | Space/Up/W: Jump');
console.log('D: Test death | N: Skip level');
console.log('Press any key or click to enable audio!');
