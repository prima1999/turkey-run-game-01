// Turkey Run: a turkey escapes Thanksgiving dinner. Main loop and menus.
import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y, GOAL_DISTANCE, START_LIVES, BASE_SPEED, MAX_SPEED, CORN_SCORE, NEAR_MISS_SCORE, FARMER_MAX_GAP } from './config.js';
import { createSeededRandom } from './random.js';
import { createSoundBank } from './audio.js';
import { createInput } from './input.js';
import { createTurkey, updateTurkey, turkeyBounds, hurtTurkey } from './turkey.js';
import { createFarmer, updateFarmer, farmerHasCaught, pushFarmerBack } from './farmer.js';
import { createWorld, updateWorld, stageForDistance, obstacleBounds } from './world.js';
import { createParticles, spawnFeathers, spawnDust, spawnPopup, updateParticles } from './particles.js';
import { drawWorld, drawHud } from './render.js';
import { shotName, buildShotState } from './shots.js';

const canvas = document.getElementById('game');
const context = canvas.getContext('2d');
const sounds = createSoundBank();
const input = createInput(canvas);
const buttons = { start: null, restart: null, mute: null };

function newRun() {
  return {
    mode: 'title',
    stage: 0,
    distance: 0,
    score: 0,
    lives: START_LIVES,
    cornCount: 0,
    speed: BASE_SPEED,
    time: 0,
    best: Number(window.localStorage.getItem('turkey-run-best') || 0),
    turkey: createTurkey(),
    farmer: createFarmer(),
    world: createWorld(createSeededRandom((Math.random() * 1e9) | 0)),
    particles: createParticles(),
    endReason: '',
  };
}

let state = newRun();
const stagedShot = shotName();
if (stagedShot) state = buildShotState(stagedShot);

// Debug hook for automated play-testing: read-only snapshot of the run.
window.__turkeyRun = {
  snapshot() {
    return {
      mode: state.mode,
      distance: Math.floor(state.distance),
      score: Math.floor(state.score),
      lives: state.lives,
      corn: state.cornCount,
      stage: state.stage,
      farmerGap: Math.floor(state.farmer.gap),
    };
  },
};

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function resetRun() {
  const best = state.best;
  state = newRun();
  state.best = best;
  state.mode = 'playing';
}

function endRun(escaped) {
  state.mode = escaped ? 'escaped' : 'caught';
  state.endReason = escaped ? 'escaped' : 'caught';
  if (state.score > state.best) {
    state.best = state.score;
    window.localStorage.setItem('turkey-run-best', String(state.best));
  }
  if (escaped) sounds.escaped();
  else sounds.caught();
}

function updatePlaying(delta) {
  state.time += delta;
  state.speed = Math.min(MAX_SPEED, BASE_SPEED + state.distance * 0.09);
  state.distance += (state.speed * delta) / 9;
  state.score += state.speed * delta * 0.4;
  state.stage = stageForDistance(state.distance);
  const turkey = state.turkey;
  updateTurkey(turkey, input, delta, sounds, (x, y, n) => spawnFeathers(state.particles, x, y, n));
  updateFarmer(state.farmer, turkey, state.speed, delta, sounds);
  updateWorld(state.world, state.distance, state.speed, delta);
  if (turkey.onGround && Math.random() < 0.3) spawnDust(state.particles, turkey.x - 20, GROUND_Y);
  const bounds = turkeyBounds(turkey);
  for (const obstacle of state.world.obstacles) {
    const obstacleBox = obstacleBounds(obstacle);
    if (!obstacle.passed && obstacle.x + obstacle.width / 2 < turkey.x - 30) {
      obstacle.passed = true;
      if (Math.abs(obstacle.x - turkey.x) < 260) {
        state.score += NEAR_MISS_SCORE;
        spawnPopup(state.particles, turkey.x + 60, turkey.y - 90, `Near miss +${NEAR_MISS_SCORE}`, '#ffd23f');
      }
    }
    if (turkey.invulnerableTimer <= 0 && overlaps(bounds, obstacleBox)) {
      if (obstacle.kind === 'oven' && turkey.ducking) continue;
      state.lives -= 1;
      hurtTurkey(turkey);
      sounds.hurt();
      spawnFeathers(state.particles, turkey.x, turkey.y - 30, 12);
      pushFarmerBack(state.farmer, -60);
      if (state.lives <= 0) { endRun(false); return; }
    }
  }
  for (const corn of state.world.corns) {
    if (!corn.taken && overlaps(bounds, { x: corn.x - 14, y: corn.y - 20, width: 28, height: 40 })) {
      corn.taken = true;
      state.cornCount += 1;
      state.score += CORN_SCORE;
      sounds.corn();
      pushFarmerBack(state.farmer, 26);
      spawnPopup(state.particles, corn.x, corn.y - 24, `+${CORN_SCORE}`, '#ffd23f');
    }
  }
  for (const knife of state.world.knives) {
    if (turkey.invulnerableTimer <= 0 && overlaps(bounds, { x: knife.x - 12, y: knife.y - 30, width: 24, height: 52 })) {
      state.lives -= 1;
      hurtTurkey(turkey);
      sounds.hurt();
      spawnFeathers(state.particles, turkey.x, turkey.y - 30, 12);
      if (state.lives <= 0) { endRun(false); return; }
    }
  }
  updateParticles(state.particles, delta);
  if (farmerHasCaught(state.farmer)) { endRun(false); return; }
  if (state.distance >= GOAL_DISTANCE) { endRun(true); return; }
  if (input.wasPressed('pause')) state.mode = 'paused';
  if (input.wasPressed('mute')) sounds.toggleMuted();
}

function drawButton(label, x, y, width, height) {
  context.fillStyle = '#e8a13c';
  context.beginPath();
  context.roundRect(x, y, width, height, 12);
  context.fill();
  context.fillStyle = '#3a2410';
  context.font = 'bold 22px sans-serif';
  context.textAlign = 'center';
  context.fillText(label, x + width / 2, y + height / 2 + 8);
  context.textAlign = 'left';
  return { x, y, width, height };
}

function drawTitle() {
  drawWorld(context, state, state.time);
  context.fillStyle = 'rgba(30, 18, 8, 0.45)';
  context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  context.fillStyle = '#ffd23f';
  context.font = 'bold 64px sans-serif';
  context.textAlign = 'center';
  context.fillText('TURKEY RUN', GAME_WIDTH / 2, 130);
  context.fillStyle = '#ffffff';
  context.font = 'bold 26px sans-serif';
  context.fillText('Escape Thanksgiving dinner!', GAME_WIDTH / 2, 172);
  context.font = '18px sans-serif';
  context.fillText('Outrun the farmer. Dodge the oven and the falling carving knives.', GAME_WIDTH / 2, 206);
  context.fillText('Grab corn to slow him down. Hide in the hay when he gets close.', GAME_WIDTH / 2, 232);
  context.fillText('SPACE jump  •  DOWN hide  •  SHIFT dash  •  P pause  •  M mute', GAME_WIDTH / 2, 262);
  context.textAlign = 'left';
  buttons.start = drawButton('START THE ESCAPE', GAME_WIDTH / 2 - 150, 300, 300, 56);
  context.fillStyle = '#ffffff';
  context.font = '16px sans-serif';
  context.textAlign = 'center';
  const bestLine = `Best score: ${state.best}   •   Reach the forest at ${GOAL_DISTANCE} m to escape`;
  context.fillText(bestLine, GAME_WIDTH / 2, 392);
  context.textAlign = 'left';
}

function drawEnd(escaped) {
  drawWorld(context, state, state.time);
  context.fillStyle = escaped ? 'rgba(20, 60, 20, 0.55)' : 'rgba(60, 10, 10, 0.55)';
  context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  context.fillStyle = '#ffffff';
  context.font = 'bold 56px sans-serif';
  context.textAlign = 'center';
  context.fillText(escaped ? 'YOU ESCAPED!' : 'CAUGHT!', GAME_WIDTH / 2, 140);
  context.font = 'bold 22px sans-serif';
  context.fillText(
    escaped ? 'The turkey reached the forest. Thanksgiving is cancelled!' : 'The farmer got you. Dinner is served... almost. Try again!',
    GAME_WIDTH / 2, 182,
  );
  context.font = '20px sans-serif';
  context.fillText(`Score ${Math.floor(state.score)}   •   Distance ${Math.floor(state.distance)} m   •   Corn ${state.cornCount}`, GAME_WIDTH / 2, 224);
  context.fillText(`Best score: ${state.best}`, GAME_WIDTH / 2, 254);
  context.textAlign = 'left';
  buttons.restart = drawButton('RUN AGAIN  (R)', GAME_WIDTH / 2 - 140, 300, 280, 56);
}

function drawPaused() {
  drawWorld(context, state, state.time);
  drawHud(context, state);
  context.fillStyle = 'rgba(20, 16, 10, 0.6)';
  context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  context.fillStyle = '#ffffff';
  context.font = 'bold 48px sans-serif';
  context.textAlign = 'center';
  context.fillText('PAUSED', GAME_WIDTH / 2, 250);
  context.font = '20px sans-serif';
  context.fillText('Press P to keep running', GAME_WIDTH / 2, 292);
  context.textAlign = 'left';
}

function drawFrame() {
  context.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  if (state.mode === 'title') drawTitle();
  else if (state.mode === 'playing') { drawWorld(context, state, state.time); drawHud(context, state); }
  else if (state.mode === 'paused') drawPaused();
  else drawEnd(state.mode === 'escaped');
}

function handleClicks() {
  for (const click of input.consumeClicks()) {
    sounds.unlock();
    if (state.mode === 'title' && buttons.start && click.x >= buttons.start.x && click.x <= buttons.start.x + buttons.start.width && click.y >= buttons.start.y && click.y <= buttons.start.y + buttons.start.height) {
      state.mode = 'playing';
    } else if ((state.mode === 'caught' || state.mode === 'escaped') && buttons.restart && click.x >= buttons.restart.x && click.x <= buttons.restart.x + buttons.restart.width && click.y >= buttons.restart.y && click.y <= buttons.restart.y + buttons.restart.height) {
      resetRun();
    } else if (state.mode === 'playing') {
      if (state.turkey.onGround && !state.turkey.ducking) {
        state.turkey.velocityY = -780;
        state.turkey.onGround = false;
        sounds.jump();
      }
    }
  }
}

let lastTime = performance.now();
function frame(now) {
  const delta = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  handleClicks();
  if (stagedShot) {
    drawFrame();
    input.endFrame();
    return;
  }
  if (state.mode === 'playing') updatePlaying(delta);
  else if (state.mode === 'title' && input.wasPressed('confirm')) state.mode = 'playing';
  else if ((state.mode === 'caught' || state.mode === 'escaped') && input.wasPressed('restart')) resetRun();
  else if (state.mode === 'paused' && input.wasPressed('pause')) state.mode = 'playing';
  drawFrame();
  input.endFrame();
  requestAnimationFrame(frame);
}

if (stagedShot) {
  drawFrame();
} else {
  requestAnimationFrame(frame);
}
