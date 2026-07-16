import './style.css';
import { Renderer, toggleFullscreen } from './engine/Renderer';
import { GameLoop } from './engine/GameLoop';
import { Input } from './engine/Input';
import { SCREEN, C64_COLORS, TRANSITION, HUD } from './constants';
import { Player } from './entities/Player';
import { PlayerState, GameMode } from './types';
import { initSpriteCache, initHazardCache, initPngSpriteCache, getPlayerSprite, renderSprite, setHazardDarkMode } from './sprites/SpriteRenderer';
import { LevelManager } from './systems/LevelManager';
import { StaticHazard, createHazardsFromLevel } from './entities/StaticHazard';
import { checkAABB, Bounds } from './systems/CollisionSystem';
import { MovingPlatform } from './entities/MovingPlatform';
import { Elevator } from './entities/Elevator';
import { MovingGate } from './entities/MovingGate';
import { FallingSkullSpawner } from './entities/FallingSkullSpawner';
import { GameStateManager } from './systems/GameStateManager';
import { renderGameOver } from './ui/HUD';
import { AudioManager } from './audio/AudioManager';
import { MusicPlayer } from './audio/MusicPlayer';
import { playDeathSound } from './audio/SoundEffects';
import {
  renderTitleScreen,
  updateTitleScreen,
  resetTitleScreen
} from './ui/TitleScreen';
import { renderFences, loadFenceSprite } from './sprites/FenceSprites';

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

  try {
    const audio = AudioManager.getInstance();
    await audio.initialize();

    // Verify context is actually running
    const contextOk = await audio.ensureContext();

    if (contextOk) {
      // Start background music after a short delay to let context stabilize
      musicPlayer = new MusicPlayer();
      setTimeout(() => {
        musicPlayer?.start();
      }, 100);
      console.log('Audio initialized successfully');
    } else {
      console.warn('AudioContext not available - continuing without sound');
    }
  } catch (error) {
    console.warn('Audio initialization failed:', error);
  }

  // Mark as initialized regardless of success to avoid repeated attempts
  audioInitialized = true;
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
  setHazardDarkMode(!!levelManager.currentLevel.darkMode);
  console.log(`Level ${levelManager.levelNumber}: ${levelManager.currentLevel.name}`);
  console.log(`  Hint: ${levelManager.currentLevel.hint}`);
  console.log(`  Hazards: ${hazards.length}`);
}

// Transition system - BLACK -> TYPING -> WAIT -> PLAYING
function updateTransition(dt: number): boolean {
  transitionState.timer += dt;

  switch (transitionState.phase) {
    case 'BLACK':
      if (transitionState.timer >= TRANSITION.BLANK_DURATION) {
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
  // Original: no music while the level name types out; it resumes
  // from where it left off (never restarts)
  musicPlayer?.pause();
}

function renderTransition(ctx: CanvasRenderingContext2D): void {
  // Black screen
  ctx.fillStyle = C64_COLORS.BLACK;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.GAME_HEIGHT);

  // Show typing text only during TYPING and WAIT phases
  // Original types the level name at the TOP of the screen
  if (transitionState.phase === 'TYPING' || transitionState.phase === 'WAIT') {
    ctx.fillStyle = C64_COLORS.WHITE;
    ctx.font = HUD.FONT;
    ctx.textAlign = 'center';
    ctx.fillText(
      transitionState.levelName.substring(0, transitionState.displayedChars),
      SCREEN.GAME_WIDTH / 2,
      20
    );
    ctx.textAlign = 'left';
  }
}

function renderPauseOverlay(ctx: CanvasRenderingContext2D): void {
  // Semi-transparent overlay
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.GAME_HEIGHT);

  // PAUSED text
  ctx.fillStyle = C64_COLORS.WHITE;
  ctx.font = HUD.FONT;
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', SCREEN.GAME_WIDTH / 2, SCREEN.GAME_HEIGHT / 2);
  ctx.fillText('P-Resume  M-Mute  F-Fullscreen', SCREEN.GAME_WIDTH / 2, SCREEN.GAME_HEIGHT / 2 + 12);
  ctx.textAlign = 'left';
}

// Helper to render the game state (used by both PLAYING and PAUSED modes)
function renderGameState(ctx: CanvasRenderingContext2D): void {
  // Clear with appropriate background color (darkMode for level 20)
  const bgColor = levelManager.currentLevel.darkMode
    ? C64_COLORS.DARK_BACKGROUND
    : C64_COLORS.BACKGROUND;
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, SCREEN.GAME_WIDTH, SCREEN.GAME_HEIGHT);

  // Draw water in pit areas ONLY for water levels (BEFORE floor - water underneath)
  // Levels without hasWater flag show empty pit (background color shows through)
  const layout = levelManager.layout;
  if (levelManager.currentLevel.hasWater) {
    ctx.fillStyle = C64_COLORS.WATER;
    for (let i = 0; i < layout.length; i++) {
      if (layout[i] === 0) {  // Pit tile
        const tileX = i * SCREEN.TILE_WIDTH;
        ctx.fillRect(
          tileX,
          SCREEN.GROUND_Y,
          SCREEN.TILE_WIDTH,
          SCREEN.GAME_HEIGHT - SCREEN.GROUND_Y
        );
      }
    }

    // Draw black support posts at water pit edges (STG3-03)
    let firstPit = -1;
    let lastPit = -1;
    for (let i = 0; i < layout.length; i++) {
      if (layout[i] === 0) {
        if (firstPit === -1) firstPit = i;
        lastPit = i;
      }
    }

    if (firstPit !== -1) {
      ctx.fillStyle = C64_COLORS.BLACK;
      const postWidth = 4;
      const postHeight = 40;  // Extends above and below water line

      // Left support post (at start of pit)
      ctx.fillRect(
        firstPit * SCREEN.TILE_WIDTH,
        SCREEN.GROUND_Y - 20,
        postWidth,
        postHeight
      );

      // Right support post (at end of pit)
      ctx.fillRect(
        (lastPit + 1) * SCREEN.TILE_WIDTH - postWidth,
        SCREEN.GROUND_Y - 20,
        postWidth,
        postHeight
      );
    }
  }

  // Draw floor tiles (solid ground - rendered OVER water)
  ctx.fillStyle = C64_COLORS.FLOOR;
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

  // Draw fences (decorative, behind gameplay elements)
  renderFences(ctx);

  // Draw hazards
  for (const hazard of hazards) {
    hazard.render(ctx);
  }

  // Draw dynamic entities
  const dynamicEntitiesToRender = levelManager.getDynamicEntities();
  for (const entity of dynamicEntitiesToRender) {
    entity.render(ctx);
  }

  // Draw player sprite (if visible and not hidden by level flag)
  if (player.isVisible() && !levelManager.currentLevel.hidePlayer) {
    const sprite = getPlayerSprite(player.state, player.facingRight, player.walkFrame);
    renderSprite(ctx, sprite, player.x, player.y, player.isFlipped());
  }

  // No in-game HUD: the original shows a clean playfield with no
  // top bar, lives counter, or score (verified against video frames)
}

// Create player at starting position
// Place on ground (GROUND_Y - sprite height for feet on ground)
const STARTING_X = 20;
const STARTING_Y = SCREEN.GROUND_Y - 64;  // 64 = SPRITE_CONFIG.height (PNG scaled to 25%)
const player = new Player(STARTING_X, STARTING_Y);

// Load initial level
levelManager.loadLevel(0);
loadCurrentLevel();

// Death handling
function triggerDeath(): void {
  playDeathSound();
  player.die();
}

// Game over -> title screen (original behavior: after losing all
// lives the game returns to the title screen)
const GAME_OVER_DURATION = 2500;
let gameOverTimer = 0;

function returnToTitleScreen(): void {
  gameOverTimer = 0;
  gameState.returnToTitle();
  levelManager.reset();
  loadCurrentLevel();
  player.reset(STARTING_X, STARTING_Y);
  player.setSpeedMultiplier(1.0);
  musicPlayer?.setSpeedMultiplier(1.0);
}

// Key handlers
document.addEventListener('keydown', async (e) => {
  // Initialize audio on first key press
  await initAudio();

  // Title screen - any key starts the game
  if (gameState.mode === GameMode.TITLE_SCREEN) {
    resetTitleScreen();  // Reset animation state for next time
    gameState.startGame();
    startTransition(levelManager.currentLevel.name);
    return;
  }

  // Game over - any key skips straight back to the title screen
  if (gameState.mode === GameMode.GAME_OVER) {
    returnToTitleScreen();
    return;
  }

  // Debug: K for death (only when playing and not already dead)
  // NOTE: must not use KeyD — D is WASD move-right (see Input.poll)
  if (e.code === 'KeyK' && gameState.mode === GameMode.PLAYING && player.state !== PlayerState.DEAD) {
    triggerDeath();
  }

  // Debug: N for next level (only when playing)
  if (e.code === 'KeyN' && gameState.mode === GameMode.PLAYING) {
    levelManager.nextLevel();
    loadCurrentLevel();
    startTransition(levelManager.currentLevel.name);
    player.reset(STARTING_X, STARTING_Y);
  }

  // QoL: Pause (P)
  if (e.code === 'KeyP') {
    gameState.togglePause();
    return;
  }

  // QoL: Mute (M)
  if (e.code === 'KeyM') {
    AudioManager.getInstance().toggleMute();
    return;
  }

  // QoL: Fullscreen (F)
  if (e.code === 'KeyF') {
    toggleFullscreen();
    return;
  }
});

// Click handler for audio init (some users click first)
document.addEventListener('click', initAudio);

function update(dt: number): void {
  // Title screen animation updates
  if (gameState.mode === GameMode.TITLE_SCREEN) {
    updateTitleScreen(dt);
    return;
  }

  // Sync level number to game state
  gameState.setLevelNumber(levelManager.levelNumber);

  // Handle game over - show briefly, then return to title screen
  if (gameState.mode === GameMode.GAME_OVER) {
    gameOverTimer += dt;
    if (gameOverTimer >= GAME_OVER_DURATION) {
      returnToTitleScreen();
    }
    return;
  }

  // Handle level transition
  if (gameState.mode === GameMode.LEVEL_TRANSITION) {
    const complete = updateTransition(dt);
    if (complete) {
      gameState.endTransition();
      // Level already loaded when transition started
      musicPlayer?.resume();
    }
    return;
  }

  // Handle paused state - freeze everything
  if (gameState.mode === GameMode.PAUSED) {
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

  // Save player Y before physics for platform detection
  const prevPlayerY = player.y;

  // Update player physics and state
  player.update(currentInput);

  // Update animation (facing direction, walk frame cycling)
  player.updateAnimation(dt);

  // Update dynamic entities with speed multiplier
  const scaledDt = dt * gameState.speedMultiplier;
  levelManager.updateEntities(scaledDt);

  // Platform/Elevator collision - SIMPLIFIED AND ROBUST
  const dynamicEntities = levelManager.getDynamicEntities();
  let onPlatform = false;

  for (const entity of dynamicEntities) {
    if (entity instanceof MovingPlatform || entity instanceof Elevator) {
      const platformTop = entity.y;
      const platformLeft = entity.x;
      const platformRight = entity.x + entity.width;

      // Check horizontal overlap (any part of player over platform)
      const playerLeft = player.x;
      const playerRight = player.x + player.width;
      const horizontalOverlap = playerRight > platformLeft && playerLeft < platformRight;

      if (!horizontalOverlap) continue;

      // Player positions
      const playerBottom = player.y + player.height;
      const prevPlayerBottom = prevPlayerY + player.height;

      // Landing condition: player is falling (or stationary) AND
      // player feet are at or just below platform top (within 20px tolerance)
      const isFallingOrStationary = player.getVelocityY() >= 0;
      const feetNearPlatform = playerBottom >= platformTop && playerBottom <= platformTop + 20;

      // Also check: did player cross platform this frame? (was above, now at/below)
      const crossedPlatform = prevPlayerBottom <= platformTop && playerBottom >= platformTop;

      if (isFallingOrStationary && (feetNearPlatform || crossedPlatform)) {
        // Tell player they landed - land() handles positioning:
        // land(groundY) sets player.y = groundY - height (feet at groundY)
        player.land(platformTop);

        // Apply platform movement to player
        if (entity instanceof MovingPlatform) {
          player.x += entity.getVelocityX();
          player.y += entity.getVelocityY();
        }
        if (entity instanceof Elevator) {
          player.y += entity.getVelocityY();
          entity.trigger();  // Start elevator rising
        }

        onPlatform = true;
        break;  // Only land on one platform
      }
    }
  }

  // Floor collision (ONLY if not on a platform)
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

  // Hazard collision — uses the inset hazard hitbox (see
  // Player.getHazardBounds) so lethal checks match visible pixels,
  // not the sprite's transparent padding
  const playerBounds: Bounds = player.getHazardBounds();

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

  // Falling skull collision (multi-object check)
  // FallingSkullSpawner manages multiple skulls, so we iterate each active skull's bounds
  for (const entity of dynamicEntities) {
    if (entity instanceof FallingSkullSpawner) {
      for (const skullBounds of entity.getActiveSkullBounds()) {
        if (checkAABB(playerBounds, skullBounds)) {
          triggerDeath();
          return;
        }
      }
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
    // Check for game loop (completed level 20)
    if (levelManager.levelNumber === 20) {
      // Increment loop counter and speed
      gameState.incrementLoop();

      // Update player speed
      player.setSpeedMultiplier(gameState.speedMultiplier);

      // Update music tempo to match new speed
      if (musicPlayer) {
        musicPlayer.setSpeedMultiplier(gameState.speedMultiplier);
      }

      // Show WELL DONE message, then restart at level 1
      startTransition('WELL DONE!');
      levelManager.reset();  // Back to level 1
    } else {
      // Normal level transition
      levelManager.nextLevel();
      startTransition(levelManager.currentLevel.name);
    }

    // Load the new level's hazards
    loadCurrentLevel();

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
  // Title screen renders its own content
  if (gameState.mode === GameMode.TITLE_SCREEN) {
    renderTitleScreen(renderer.ctx);
    renderer.present();
    return;
  }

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

  // Pause overlay - render frozen game state with overlay on top
  if (gameState.mode === GameMode.PAUSED) {
    renderGameState(renderer.ctx);
    renderPauseOverlay(renderer.ctx);
    renderer.present();
    return;
  }

  // ===== PLAYING MODE - Normal game rendering =====
  renderGameState(renderer.ctx);
  renderer.present();
}

const gameLoop = new GameLoop(update, render);

// Initialize game with async sprite loading
async function initGame(): Promise<void> {
  console.log('Loading PNG sprites...');
  await Promise.all([
    initPngSpriteCache(),
    loadFenceSprite()
  ]);
  console.log('PNG sprites loaded!');

  // Start game loop after sprites are ready
  gameLoop.start();

  console.log('Snoopy C64 Recreation - Phase 8');
  console.log('Press any key to start!');
}

// Start initialization
initGame().catch(err => {
  console.error('Failed to initialize game:', err);
});
console.log('Arrow keys/WASD: Move | Space/Up/W: Jump');
console.log('P: Pause | M: Mute | F: Fullscreen');
