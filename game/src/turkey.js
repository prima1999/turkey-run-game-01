// The player turkey: running, jumping, dashing and hiding in the hay.
import { GRAVITY, GROUND_Y, JUMP_VELOCITY, DASH_TIME, DASH_VELOCITY, INVULNERABLE_TIME } from './config.js';

export function createTurkey() {
  return {
    x: 180,
    y: GROUND_Y,
    width: 64,
    height: 58,
    velocityY: 0,
    onGround: true,
    ducking: false,
    hiding: false,
    dashTimer: 0,
    dashCooldown: 0,
    invulnerableTimer: 0,
    runCycle: 0,
    gobbleTimer: 2.5,
  };
}

export function updateTurkey(turkey, input, delta, sounds, spawnFeathers) {
  turkey.runCycle += delta * (turkey.onGround ? 14 : 4);
  turkey.gobbleTimer -= delta;
  if (turkey.gobbleTimer <= 0) {
    turkey.gobbleTimer = 3 + Math.random() * 3;
    sounds.gobble();
  }
  if (turkey.invulnerableTimer > 0) turkey.invulnerableTimer -= delta;
  if (turkey.dashCooldown > 0) turkey.dashCooldown -= delta;
  if (turkey.dashTimer > 0) turkey.dashTimer -= delta;
  turkey.ducking = input.isHeld('duck') && turkey.onGround;
  turkey.hiding = turkey.ducking;
  const wantsJump = input.wasPressed('jump');
  if (wantsJump && turkey.onGround && !turkey.ducking) {
    turkey.velocityY = JUMP_VELOCITY;
    turkey.onGround = false;
    sounds.jump();
    spawnFeathers(turkey.x + 10, turkey.y + 40, 6);
  }
  const wantsDash = input.wasPressed('dash');
  if (wantsDash && turkey.dashCooldown <= 0) {
    turkey.dashTimer = DASH_TIME;
    turkey.dashCooldown = 0.9;
    sounds.dash();
    spawnFeathers(turkey.x, turkey.y + 30, 8);
  }
  turkey.velocityY += GRAVITY * delta;
  turkey.y += turkey.velocityY * delta;
  if (turkey.y >= GROUND_Y) {
    turkey.y = GROUND_Y;
    turkey.velocityY = 0;
    turkey.onGround = true;
  }
}

export function turkeyBounds(turkey) {
  const bodyHeight = turkey.ducking ? 34 : turkey.height;
  const bounds = { x: turkey.x - 26, y: turkey.y - bodyHeight, width: 52, height: bodyHeight };
  return bounds;
}

export function hurtTurkey(turkey) {
  turkey.invulnerableTimer = INVULNERABLE_TIME;
  turkey.velocityY = -340;
  turkey.onGround = false;
}
