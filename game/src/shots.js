// Deterministic staged states for reproducible screenshots.
import { createSeededRandom } from './random.js';
import { createWorld, updateWorld } from './world.js';
import { createTurkey } from './turkey.js';
import { createFarmer, pushFarmerBack } from './farmer.js';
import { createParticles, spawnFeathers } from './particles.js';

export function shotName() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

export function buildShotState(name) {
  const random = createSeededRandom(20261127);
  const world = createWorld(random);
  const turkey = createTurkey();
  const farmer = createFarmer();
  const particles = createParticles();
  const state = {
    mode: 'playing',
    stage: 0,
    distance: 0,
    score: 0,
    lives: 3,
    cornCount: 0,
    speed: 300,
    turkey,
    farmer,
    world,
    particles,
    time: 0,
    best: 7320,
    endReason: '',
  };
  if (name === 'start') {
    state.mode = 'title';
    state.distance = 0;
    state.best = 7320;
    farmer.gap = 120;
    farmer.x = turkey.x - 120;
    return state;
  }
  if (name === 'end') {
    state.mode = 'caught';
    state.distance = 812;
    state.score = 9840;
    state.best = 9840;
    state.lives = 0;
    state.cornCount = 14;
    state.stage = 1;
    farmer.gap = 26;
    farmer.x = turkey.x - 26;
    spawnFeathers(particles, turkey.x, turkey.y - 30, 14);
    return state;
  }
  if (name === 'win') {
    state.mode = 'escaped';
    state.distance = 1500;
    state.score = 21450;
    state.best = 21450;
    state.lives = 2;
    state.cornCount = 31;
    state.stage = 2;
    farmer.gap = 250;
    farmer.x = turkey.x - 250;
    return state;
  }
  state.distance = 642;
  state.score = 7320;
  state.cornCount = 11;
  state.stage = 1;
  state.lives = 2;
  state.best = 9840;
  farmer.gap = 110;
  farmer.x = turkey.x - 110;
  turkey.y = 452 - 120;
  turkey.velocityY = -220;
  turkey.onGround = false;
  turkey.runCycle = 2.4;
  for (let step = 0; step < 55; step++) {
    updateWorld(world, state.distance + step * 2, 300, 1 / 60);
  }
  world.obstacles.push(
    { kind: 'oven', x: 640, y: 452, width: 84, height: 96, passed: false, wobble: 0.8 },
    { kind: 'fence', x: 820, y: 452, width: 46, height: 52, passed: false, wobble: 1.9 },
    { kind: 'hay', x: 480, y: 452, width: 78, height: 56, passed: false, wobble: 0.3 },
  );
  world.knives.push(
    { x: 560, y: 150, velocityY: 480, rotation: 0.2, stuck: false, stuckTimer: 0 },
    { x: 740, y: 452 - 52, velocityY: 480, rotation: -0.15, stuck: true, stuckTimer: 1.4 },
  );
  world.corns.push(
    { x: 420, y: 330, taken: false, spin: 1.2 },
    { x: 466, y: 330, taken: false, spin: 2.1 },
    { x: 512, y: 330, taken: false, spin: 0.4 },
  );
  spawnFeathers(particles, turkey.x + 20, turkey.y - 20, 8);
  return state;
}
