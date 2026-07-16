/**
 * Headless level playability validator
 *
 * Reproduces the PLAYING-mode frame loop from src/main.ts (same update
 * order, same collision rules, fixed 60Hz timestep) and runs a BFS over
 * per-frame player inputs to prove every level can be completed without
 * dying. Entities are the real classes from src/entities, stepped
 * frame-by-frame; their trajectories are precomputed since all of them
 * except the Elevator are independent of the player.
 *
 * Run: npx tsx tools/validate-levels.ts
 */

import { LEVELS } from '../src/data/levels';
import { SCREEN, PHYSICS, TIMING } from '../src/constants';
import { checkAABB, Bounds, isOverPit } from '../src/systems/CollisionSystem';
import { createHazardsFromLevel } from '../src/entities/StaticHazard';
import { LevelManager } from '../src/systems/LevelManager';
import { MovingPlatform } from '../src/entities/MovingPlatform';
import { Elevator } from '../src/entities/Elevator';
import { MovingGate } from '../src/entities/MovingGate';
import { FallingSkullSpawner } from '../src/entities/FallingSkullSpawner';

const DT = TIMING.PHYSICS_DT;          // 16.667ms fixed step
const MAX_FRAMES = 3600;               // 60 seconds cap per level
const PLAYER_W = 34;
const PLAYER_H = 64;
const STARTING_X = 20;
const STARTING_Y = SCREEN.GROUND_Y - PLAYER_H;

// Deterministic RNG (mulberry32) so FallingSkullSpawner trials repeat
function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Per-frame precomputed entity trajectories ----------

interface LandableSnap { x: number; y: number; width: number; velX: number; velY: number; }

interface FrameSnap {
  lethal: Bounds[];       // all lethal bounds this frame (incl. active skulls)
  platforms: LandableSnap[]; // MovingPlatform positions+velocities, entity order
  gates: Bounds[];        // MovingGate bounds (blocking, non-lethal)
}

interface Precomputed {
  frames: FrameSnap[];    // index f = state AFTER f+1 update calls
  hazardBounds: Bounds[]; // static hazards (spike inset applied by class)
  elevatorDefs: { x: number; yStart: number; yEnd: number; speed: number }[];
}

function precomputeLevel(levelIndex: number, seed: number): Precomputed {
  Math.random = seededRandom(seed);

  const lm = new LevelManager();
  lm.loadLevel(levelIndex);
  const hazardBounds = createHazardsFromLevel(lm.entities).map(h => h.getBounds());

  const entities = lm.getDynamicEntities();
  const elevators = entities.filter((e): e is Elevator => e instanceof Elevator);
  const elevatorDefs = elevators.map(e => ({
    x: e.x,
    yStart: (e as any).yStart as number,
    yEnd: (e as any).yEnd as number,
    speed: (e as any).speed as number
  }));

  const frames: FrameSnap[] = [];
  const prevPlatX: number[] = [];
  const prevPlatY: number[] = [];

  for (let f = 0; f < MAX_FRAMES; f++) {
    const lethal: Bounds[] = [];
    const platforms: LandableSnap[] = [];
    const gates: Bounds[] = [];

    for (const e of entities) {
      if (e instanceof Elevator) continue; // player-triggered; simulated per node
      e.update(DT);
    }

    let pi = 0;
    for (const e of entities) {
      if (e instanceof Elevator) continue;
      if (e instanceof MovingPlatform) {
        const velX = prevPlatX[pi] === undefined ? 0 : e.x - prevPlatX[pi];
        const velY = prevPlatY[pi] === undefined ? 0 : e.y - prevPlatY[pi];
        prevPlatX[pi] = e.x; prevPlatY[pi] = e.y;
        platforms.push({ x: e.x, y: e.y, width: e.width, velX, velY });
        pi++;
      } else if (e instanceof MovingGate) {
        gates.push(e.getBounds());
      } else if (e instanceof FallingSkullSpawner) {
        lethal.push(...e.getActiveSkullBounds());
      } else if (e.isLethal()) {
        lethal.push(e.getBounds());
      }
    }
    frames.push({ lethal, platforms, gates });
  }

  return { frames, hazardBounds, elevatorDefs };
}

// ---------- Player + elevator state (BFS node) ----------

// Elevator states: 0=IDLE 1=RISING 2=HOLD 3=FALLING (mirrors Elevator.ts)
interface ElevState { y: number; state: 0 | 1 | 2 | 3; holdTimer: number; velY: number; }

interface Node {
  frame: number;
  x: number; y: number;
  vy: number;
  grounded: boolean;
  lockedVx: number;
  elevs: ElevState[];
}

interface Action { left: boolean; right: boolean; jump: boolean; name: string; }

const GROUNDED_ACTIONS: Action[] = [
  { left: false, right: true, jump: false, name: 'R' },
  { left: false, right: true, jump: true, name: 'JR' },
  { left: false, right: false, jump: false, name: '.' },
  { left: false, right: false, jump: true, name: 'J' },
  { left: true, right: false, jump: false, name: 'L' },
  { left: true, right: false, jump: true, name: 'JL' },
];
const AIR_ACTION: Action = { left: false, right: false, jump: false, name: '~' };

const ELEVATOR_W = 32;
const HOLD_DURATION = 3000;

function stepElevator(e: ElevState, def: Precomputed['elevatorDefs'][0]): void {
  const prevY = e.y;
  const step = def.speed; // dt/PHYSICS_DT = 1 at fixed timestep
  switch (e.state) {
    case 0: e.velY = 0; break;
    case 1:
      e.y -= step;
      if (e.y <= def.yEnd) { e.y = def.yEnd; e.state = 2; e.holdTimer = 0; }
      break;
    case 2:
      e.holdTimer += DT;
      if (e.holdTimer >= HOLD_DURATION) e.state = 3;
      break;
    case 3:
      e.y += step;
      if (e.y >= def.yStart) { e.y = def.yStart; e.state = 0; }
      break;
  }
  e.velY = e.y - prevY;
}

/** Advance one frame following the exact order of main.ts update(). */
function stepFrame(
  node: Node,
  action: Action,
  pre: Precomputed,
  layout: number[]
): Node | 'dead' | 'win' {
  const snap = pre.frames[node.frame];
  if (!snap) return 'dead'; // out of simulation budget

  let { x, y, vy, grounded, lockedVx } = node;
  const prevY = y;

  // --- Player.update() ---
  let vx = 0;
  if (grounded) {
    vx = action.left ? -PHYSICS.WALK_SPEED : action.right ? PHYSICS.WALK_SPEED : 0;
    if (action.jump) {
      lockedVx = vx;
      vy = PHYSICS.JUMP_FORCE;
      grounded = false;
    }
  }
  vy += PHYSICS.GRAVITY;
  x += grounded ? vx : lockedVx;
  y += vy;

  // --- updateEntities(dt): elevator replica (others precomputed) ---
  const elevs = node.elevs.map(e => ({ ...e }));
  elevs.forEach((e, i) => stepElevator(e, pre.elevatorDefs[i]));

  // --- Platform / Elevator landing (main.ts logic) ---
  let onPlatform = false;
  const landables: LandableSnap[] = [
    ...snap.platforms,
    ...elevs.map((e, i) => ({
      x: pre.elevatorDefs[i].x, y: e.y, width: ELEVATOR_W, velX: 0, velY: e.velY
    }))
  ];
  const elevStart = snap.platforms.length;

  for (let i = 0; i < landables.length; i++) {
    const p = landables[i];
    const horizontalOverlap = x + PLAYER_W > p.x && x < p.x + p.width;
    if (!horizontalOverlap) continue;

    const bottom = y + PLAYER_H;
    const prevBottom = prevY + PLAYER_H;
    const fallingOrStationary = vy >= 0;
    const feetNear = bottom >= p.y && bottom <= p.y + 20;
    const crossed = prevBottom <= p.y && bottom >= p.y;

    if (fallingOrStationary && (feetNear || crossed)) {
      y = p.y - PLAYER_H; vy = 0; grounded = true; lockedVx = 0; // land()
      x += p.velX;
      y += p.velY;
      if (i >= elevStart) {
        const e = elevs[i - elevStart];
        if (e.state === 0) e.state = 1; // trigger()
      }
      onPlatform = true;
      break;
    }
  }

  // --- Floor collision ---
  if (!onPlatform && y + PLAYER_H >= SCREEN.GROUND_Y) {
    if (!isOverPit(layout, x, PLAYER_W)) {
      y = SCREEN.GROUND_Y - PLAYER_H; vy = 0; grounded = true; lockedVx = 0;
    }
  }

  // --- Death zone ---
  if (y > SCREEN.DEATH_ZONE_Y) return 'dead';

  // --- Hazard collisions (player inset hazard hitbox, as in Player.getHazardBounds) ---
  const hb: Bounds = { x: x + 7, y: y + 4, width: PLAYER_W - 14, height: PLAYER_H - 4 };
  for (const b of pre.hazardBounds) if (checkAABB(hb, b)) return 'dead';
  for (const b of snap.lethal) if (checkAABB(hb, b)) return 'dead';

  // --- MovingGate push (blocks, doesn't kill) ---
  for (const g of snap.gates) {
    if (checkAABB(hb, g)) {
      if (x + PLAYER_W / 2 < g.x + g.width / 2) x = g.x - PLAYER_W;
      else x = g.x + g.width;
    }
  }

  // --- Level completion ---
  if (x + PLAYER_W >= SCREEN.GAME_WIDTH) return 'win';

  if (x < 0) x = 0;

  return { frame: node.frame + 1, x, y, vy, grounded, lockedVx, elevs };
}

// ---------- Frame-synchronous beam search ----------
//
// BFS layer-by-layer over frames with a capped, progress-biased
// frontier. Finding a "win" is a constructive proof the level is
// completable; a FAIL could in principle be a false negative from the
// beam cap, but the cap is generous relative to the state space.

const BEAM_WIDTH = 20000;

interface Result { ok: boolean; frames?: number; explored: number; }

function solveLevel(levelIndex: number, seed: number): Result {
  const pre = precomputeLevel(levelIndex, seed);
  const layout = LEVELS[levelIndex].layout;

  const start: Node = {
    frame: 0, x: STARTING_X, y: STARTING_Y, vy: 0,
    grounded: true, lockedVx: 0,
    elevs: pre.elevatorDefs.map(d => ({ y: d.yStart, state: 0 as const, holdTimer: 0, velY: 0 }))
  };

  const key = (n: Node) =>
    `${Math.round(n.x * 2)}|${Math.round(n.y)}|${Math.round(n.vy * 4)}|` +
    `${n.grounded ? 1 : 0}|${Math.round(n.lockedVx * 2)}|` +
    n.elevs.map(e => `${e.state},${Math.round(e.y)},${Math.round(e.holdTimer / DT)}`).join(';');

  let frontier: Node[] = [start];
  let explored = 0;

  while (frontier.length > 0) {
    const seen = new Set<string>();
    let next: Node[] = [];

    for (const node of frontier) {
      const actions = node.grounded ? GROUNDED_ACTIONS : [AIR_ACTION];
      for (const action of actions) {
        explored++;
        const r = stepFrame(node, action, pre, layout);
        if (r === 'dead') continue;
        if (r === 'win') return { ok: true, frames: node.frame + 1, explored };
        const k = key(r);
        if (!seen.has(k)) { seen.add(k); next.push(r); }
      }
    }

    // Progress-biased beam cap keeps memory bounded on levels with
    // player-coupled entity state (elevators)
    if (next.length > BEAM_WIDTH) {
      next.sort((a, b) => b.x - a.x);
      next = next.slice(0, BEAM_WIDTH);
    }
    frontier = next;
  }
  return { ok: false, explored };
}

// ---------- Run all levels ----------

const originalRandom = Math.random;
let allOk = true;

console.log('Level | Result | Time-to-clear | States explored');
console.log('------|--------|---------------|----------------');

for (let i = 0; i < LEVELS.length; i++) {
  const level = LEVELS[i];
  const hasRandom = level.entities.some(e => e.type === 'FALLING_SKULL');
  const seeds = hasRandom ? [1, 2, 3] : [1];

  const results = seeds.map(s => solveLevel(i, s));
  Math.random = originalRandom;

  const ok = results.every(r => r.ok);
  allOk = allOk && ok;
  const t = results[0].frames !== undefined
    ? `${(results[0].frames / 60).toFixed(1)}s (${results[0].frames}f)`
    : '-';
  const explored = results.reduce((a, r) => a + r.explored, 0);
  const seedNote = hasRandom ? ` [${results.filter(r => r.ok).length}/${seeds.length} seeds]` : '';
  console.log(
    `${String(level.id).padStart(5)} | ${ok ? 'PASS  ' : 'FAIL  '} | ${t.padEnd(13)} | ${explored}${seedNote}  ${level.name}`
  );
}

console.log(allOk ? '\nAll levels completable.' : '\nSOME LEVELS ARE NOT COMPLETABLE!');
process.exit(allOk ? 0 : 1);
