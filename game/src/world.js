// The world: fences, hay bales, ovens, falling knives and corn to grab.
import { GAME_WIDTH, GROUND_Y, STAGE_YARD_END, STAGE_BARN_END } from './config.js';
import { rangeRandom } from './random.js';

export function createWorld(random) {
  return {
    random,
    obstacles: [],
    corns: [],
    knives: [],
    spawnTimer: 0.9,
    knifeTimer: 2.2,
    cornTimer: 1.1,
    groundOffset: 0,
    clouds: [],
    pumpkins: [],
  };
}

export function stageForDistance(distance) {
  if (distance < STAGE_YARD_END) return 0;
  if (distance < STAGE_BARN_END) return 1;
  return 2;
}

function spawnObstacle(world, distance, speed) {
  const random = world.random;
  const stage = stageForDistance(distance);
  const roll = random();
  let kind = 'fence';
  if (stage === 2 && roll < 0.45) kind = 'oven';
  else if (stage === 1 && roll < 0.35) kind = 'hay';
  else if (roll < 0.22) kind = 'pumpkin';
  const sizes = {
    fence: { width: 46, height: 52 },
    hay: { width: 78, height: 56 },
    oven: { width: 84, height: 96 },
    pumpkin: { width: 44, height: 36 },
  };
  const size = sizes[kind];
  world.obstacles.push({
    kind,
    x: GAME_WIDTH + 60,
    y: GROUND_Y,
    width: size.width,
    height: size.height,
    passed: false,
    wobble: random() * Math.PI * 2,
  });
}

function spawnCornRow(world) {
  const count = 3 + Math.floor(world.random() * 3);
  const rowY = GROUND_Y - rangeRandom(world.random, 60, 150);
  for (let i = 0; i < count; i++) {
    const cornX = GAME_WIDTH + 60 + i * 46;
    world.corns.push({ x: cornX, y: rowY, taken: false, spin: world.random() * 6 });
  }
}

function spawnKnife(world) {
  const knifeX = rangeRandom(world.random, 300, GAME_WIDTH - 60);
  const fallSpeed = rangeRandom(world.random, 420, 560);
  world.knives.push({
    x: knifeX,
    y: -40,
    velocityY: fallSpeed,
    rotation: rangeRandom(world.random, -0.4, 0.4),
    stuck: false,
    stuckTimer: 0,
  });
}

export function updateWorld(world, distance, speed, delta) {
  world.groundOffset = (world.groundOffset + speed * delta) % 96;
  world.spawnTimer -= delta;
  world.knifeTimer -= delta;
  world.cornTimer -= delta;
  const stage = stageForDistance(distance);
  const gap = Math.max(0.55, 1.25 - distance / 2400 - stage * 0.08);
  if (world.spawnTimer <= 0) {
    spawnObstacle(world, distance, speed);
    world.spawnTimer = gap + world.random() * 0.7;
  }
  if (world.cornTimer <= 0) {
    spawnCornRow(world);
    world.cornTimer = 2.4 + world.random() * 2.2;
  }
  if (world.knifeTimer <= 0) {
    spawnKnife(world);
    world.knifeTimer = Math.max(1.1, 3.1 - distance / 900);
  }
  for (const obstacle of world.obstacles) {
    obstacle.x -= speed * delta;
    obstacle.wobble += delta * 3;
  }
  for (const corn of world.corns) {
    corn.x -= speed * delta;
    corn.spin += delta * 5;
  }
  for (const knife of world.knives) {
    if (knife.stuck) {
      knife.stuckTimer -= delta;
    } else {
      knife.y += knife.velocityY * delta;
      knife.x -= speed * 0.25 * delta;
      if (knife.y >= GROUND_Y - 52) {
        knife.y = GROUND_Y - 52;
        knife.stuck = true;
        knife.stuckTimer = 1.6;
      }
    }
  }
  world.obstacles = world.obstacles.filter((o) => o.x > -140);
  world.corns = world.corns.filter((c) => !c.taken && c.x > -40);
  world.knives = world.knives.filter((k) => k.stuckTimer > 0 || !k.stuck);
}

export function obstacleBounds(obstacle) {
  return {
    x: obstacle.x - obstacle.width / 2 + 6,
    y: obstacle.y - obstacle.height,
    width: obstacle.width - 12,
    height: obstacle.height,
  };
}
