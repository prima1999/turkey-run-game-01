// Every drawing: the farm, the turkey, the farmer, the oven and the knives.
import { GAME_WIDTH, GAME_HEIGHT, GROUND_Y, PALETTE, STAGE_SKIES, STAGE_NAMES } from './config.js';

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function drawSky(context, stage, time) {
  const sky = STAGE_SKIES[stage];
  const gradient = context.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  gradient.addColorStop(0, sky[2]);
  gradient.addColorStop(0.55, sky[1]);
  gradient.addColorStop(1, sky[0]);
  context.fillStyle = gradient;
  context.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  context.fillStyle = 'rgba(255, 236, 180, 0.9)';
  context.beginPath();
  context.arc(820, 84, 34, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 4; i++) {
    const drift = (i * 260 + time * 12) % (GAME_WIDTH + 200);
    const cloudX = drift - 100;
    const cloudY = 52 + i * 34;
    context.beginPath();
    context.ellipse(cloudX, cloudY, 52, 18, 0, 0, Math.PI * 2);
    context.ellipse(cloudX + 34, cloudY + 6, 38, 14, 0, 0, Math.PI * 2);
    context.fill();
  }
}

function drawFarmyard(context, stage, groundOffset) {
  context.fillStyle = stage === 2 ? '#5a3a28' : '#7a5a34';
  context.fillRect(0, 320, GAME_WIDTH, 26);
  context.fillStyle = '#a8763e';
  context.fillRect(0, 346, GAME_WIDTH, 8);
  context.fillStyle = '#6d4c2f';
  for (let x = 0; x < GAME_WIDTH; x += 90) {
    context.fillRect(x + 8, 322, 10, 24);
    context.fillRect(x + 8, 336, 74, 4);
  }
  context.fillStyle = PALETTE.grass;
  context.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);
  context.fillStyle = PALETTE.dirt;
  for (let x = -groundOffset; x < GAME_WIDTH; x += 96) {
    context.beginPath();
    context.ellipse(x + 48, GROUND_Y + 46, 34, 9, 0, 0, Math.PI * 2);
    context.fill();
  }
  context.fillStyle = '#8a6d3b';
  for (let x = -groundOffset; x < GAME_WIDTH; x += 140) {
    context.fillRect(x + 20, GROUND_Y + 12, 26, 4);
    context.fillRect(x + 70, GROUND_Y + 66, 30, 4);
  }
  if (stage === 2) {
    context.fillStyle = '#8a6a4a';
    context.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);
    context.fillStyle = '#c9b18a';
    for (let x = 40; x < GAME_WIDTH; x += 120) {
      context.fillRect(x, GROUND_Y + 8, 80, 6);
      context.fillRect(x, GROUND_Y + 52, 80, 6);
    }
  }
}

function drawTurkey(context, turkey) {
  const blink = turkey.invulnerableTimer > 0 && Math.floor(turkey.invulnerableTimer * 12) % 2 === 0;
  if (blink) context.globalAlpha = 0.35;
  const legSwing = Math.sin(turkey.runCycle) * (turkey.onGround ? 10 : 2);
  const bodyY = turkey.y - (turkey.ducking ? 22 : 34);
  context.strokeStyle = '#e8a13c';
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(turkey.x - 8, turkey.y - 8);
  context.lineTo(turkey.x - 8 + legSwing, turkey.y);
  context.moveTo(turkey.x + 8, turkey.y - 8);
  context.lineTo(turkey.x + 8 - legSwing, turkey.y);
  context.stroke();
  context.fillStyle = '#7a4a1f';
  for (let i = -2; i <= 2; i++) {
    const angle = -Math.PI / 2 + i * 0.42;
    context.beginPath();
    context.ellipse(
      turkey.x - 22 + Math.cos(angle) * 20,
      bodyY - 6 + Math.sin(angle) * 20,
      11, 20, angle + Math.PI / 2, 0, Math.PI * 2,
    );
    context.fill();
  }
  context.fillStyle = PALETTE.turkeyBody;
  context.beginPath();
  context.ellipse(turkey.x, bodyY, 30, 24, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = PALETTE.turkeyWing;
  context.beginPath();
  context.ellipse(turkey.x - 4, bodyY + 2, 18, 13, -0.5 + Math.sin(turkey.runCycle) * 0.12, 0, Math.PI * 2);
  context.fill();
  const headX = turkey.x + 24;
  const headY = bodyY - 22;
  context.fillStyle = PALETTE.turkeyHead;
  context.beginPath();
  context.arc(headX, headY, 13, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#c0392b';
  context.beginPath();
  context.ellipse(headX + 2, headY + 12, 5, 9, 0.2, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#f5c542';
  context.beginPath();
  context.moveTo(headX + 12, headY - 2);
  context.lineTo(headX + 24, headY + 2);
  context.lineTo(headX + 12, headY + 5);
  context.closePath();
  context.fill();
  context.fillStyle = '#ffffff';
  context.beginPath();
  context.arc(headX + 5, headY - 5, 4, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#222222';
  context.beginPath();
  context.arc(headX + 6, headY - 5, 2, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 1;
}

function drawFarmer(context, farmer) {
  const legSwing = Math.sin(farmer.runCycle) * 12;
  const bob = Math.abs(Math.sin(farmer.runCycle)) * 3;
  context.strokeStyle = '#2c2c34';
  context.lineWidth = 5;
  context.beginPath();
  context.moveTo(farmer.x - 8, farmer.y - 46);
  context.lineTo(farmer.x - 10 + legSwing, farmer.y);
  context.moveTo(farmer.x + 8, farmer.y - 46);
  context.lineTo(farmer.x + 10 - legSwing, farmer.y);
  context.stroke();
  context.fillStyle = PALETTE.farmerOveralls;
  context.fillRect(farmer.x - 16, farmer.y - 52 - bob, 32, 54);
  context.fillStyle = PALETTE.farmerShirt;
  context.fillRect(farmer.x - 17, farmer.y - 88 - bob, 34, 40);
  context.strokeStyle = PALETTE.farmerShirt;
  context.lineWidth = 6;
  const reach = farmer.mode === 'search' ? 26 : 14;
  context.beginPath();
  context.moveTo(farmer.x + 12, farmer.y - 80 - bob);
  context.lineTo(farmer.x + 30, farmer.y - 62 - bob + Math.sin(farmer.armSwing) * reach);
  context.stroke();
  context.fillStyle = '#e8b98a';
  context.beginPath();
  context.arc(farmer.x, farmer.y - 98 - bob, 13, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#8a5a2b';
  context.beginPath();
  context.arc(farmer.x, farmer.y - 102 - bob, 12, Math.PI, 0);
  context.fill();
  context.fillStyle = '#d9a441';
  context.beginPath();
  context.ellipse(farmer.x, farmer.y - 104 - bob, 22, 6, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#ffffff';
  context.beginPath();
  context.arc(farmer.x + 5, farmer.y - 100 - bob, 3, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#222222';
  context.beginPath();
  context.arc(farmer.x + 6, farmer.y - 100 - bob, 1.5, 0, Math.PI * 2);
  context.fill();
  if (farmer.mode === 'search') {
    context.fillStyle = '#ffffff';
    context.font = 'bold 20px sans-serif';
    context.fillText('?', farmer.x + 18, farmer.y - 122 - bob);
  }
}

function drawObstacle(context, obstacle) {
  const top = obstacle.y - obstacle.height;
  const left = obstacle.x - obstacle.width / 2;
  if (obstacle.kind === 'fence') {
    context.fillStyle = PALETTE.wood;
    context.fillRect(left, top + 8, obstacle.width, 10);
    context.fillRect(left, top + 30, obstacle.width, 10);
    context.fillRect(left + 4, top, 9, obstacle.height);
    context.fillRect(left + obstacle.width - 13, top, 9, obstacle.height);
  } else if (obstacle.kind === 'hay') {
    context.fillStyle = PALETTE.hay;
    roundRect(context, left, top, obstacle.width, obstacle.height, 16);
    context.fill();
    context.strokeStyle = '#b98f2e';
    context.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      context.beginPath();
      context.moveTo(left + 8, top + 14 + i * 16);
      context.lineTo(left + obstacle.width - 8, top + 14 + i * 16);
      context.stroke();
    }
    context.fillStyle = '#ffffff';
    context.font = 'bold 13px sans-serif';
    context.fillText('HIDE', left + 20, top + 20);
  } else if (obstacle.kind === 'oven') {
    context.fillStyle = PALETTE.oven;
    roundRect(context, left, top, obstacle.width, obstacle.height, 10);
    context.fill();
    context.fillStyle = '#ff8c42';
    roundRect(context, left + 10, top + 14, obstacle.width - 20, 34, 6);
    context.fill();
    context.fillStyle = '#ffd23f';
    context.font = 'bold 15px sans-serif';
    context.fillText('OVEN', left + 16, top + 36);
    context.fillStyle = '#2b2b31';
    context.fillRect(left + 12, top + 58, obstacle.width - 24, 6);
    context.fillStyle = '#ff5a3c';
    const flicker = 6 + Math.sin(obstacle.wobble * 2) * 3;
    context.beginPath();
    context.ellipse(left + obstacle.width / 2, top + 66, flicker, 8, 0, 0, Math.PI * 2);
    context.fill();
  } else {
    context.fillStyle = '#e67e22';
    context.beginPath();
    context.ellipse(obstacle.x, obstacle.y - 18, 24, 18, 0, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#b95c12';
    context.lineWidth = 2;
    context.beginPath();
    context.moveTo(obstacle.x, obstacle.y - 36);
    context.lineTo(obstacle.x, obstacle.y - 4);
    context.stroke();
    context.fillStyle = '#2f7d32';
    context.fillRect(obstacle.x - 2, obstacle.y - 42, 5, 8);
  }
}

function drawKnife(context, knife) {
  context.save();
  context.translate(knife.x, knife.y);
  context.rotate(knife.rotation);
  context.fillStyle = PALETTE.knife;
  context.beginPath();
  context.moveTo(0, -30);
  context.lineTo(10, 6);
  context.lineTo(-10, 6);
  context.closePath();
  context.fill();
  context.fillStyle = '#5a3a22';
  context.fillRect(-5, 6, 10, 16);
  context.restore();
}

function drawCorn(context, corn) {
  const bob = Math.sin(corn.spin) * 3;
  context.fillStyle = PALETTE.corn;
  context.beginPath();
  context.ellipse(corn.x, corn.y + bob, 10, 16, 0, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = '#d9a400';
  context.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    context.beginPath();
    context.moveTo(corn.x + i * 5, corn.y + bob - 12);
    context.lineTo(corn.x + i * 5, corn.y + bob + 12);
    context.stroke();
  }
  context.fillStyle = '#4caf50';
  context.beginPath();
  context.ellipse(corn.x, corn.y + bob - 18, 8, 4, -0.5, 0, Math.PI * 2);
  context.fill();
}

function drawParticles(context, particles) {
  for (const particle of particles.list) {
    context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    if (particle.kind === 'feather') {
      context.fillStyle = '#a5672e';
      context.beginPath();
      context.ellipse(particle.x, particle.y, particle.size, particle.size / 2, particle.spin, 0, Math.PI * 2);
      context.fill();
    } else {
      context.fillStyle = '#d8c49a';
      context.beginPath();
      context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      context.fill();
    }
  }
  context.globalAlpha = 1;
  context.font = 'bold 18px sans-serif';
  context.textAlign = 'center';
  for (const popup of particles.popups) {
    context.globalAlpha = Math.max(0, popup.life / popup.maxLife);
    context.fillStyle = popup.color;
    context.fillText(popup.text, popup.x, popup.y);
  }
  context.globalAlpha = 1;
  context.textAlign = 'left';
}

export function drawWorld(context, state, time) {
  drawSky(context, state.stage, time);
  drawFarmyard(context, state.stage, state.world.groundOffset);
  for (const corn of state.world.corns) drawCorn(context, corn);
  for (const obstacle of state.world.obstacles) drawObstacle(context, obstacle);
  for (const knife of state.world.knives) drawKnife(context, knife);
  drawTurkey(context, state.turkey);
  drawFarmer(context, state.farmer);
  drawParticles(context, state.particles);
}

export function drawHud(context, state) {
  context.fillStyle = 'rgba(20, 16, 10, 0.55)';
  roundRect(context, 12, 12, 340, 74, 12);
  context.fill();
  context.fillStyle = '#ffffff';
  context.font = 'bold 22px sans-serif';
  context.fillText(`Score ${state.score}`, 26, 40);
  context.font = 'bold 16px sans-serif';
  context.fillText(`Distance ${Math.floor(state.distance)} m / ${1500} m`, 26, 64);
  context.fillText(`Corn ${state.cornCount}`, 26, 82);
  context.fillStyle = '#ff5a5a';
  for (let i = 0; i < 3; i++) {
    const heartX = 392 + i * 32;
    const heartY = 36;
    context.globalAlpha = i < state.lives ? 1 : 0.25;
    context.beginPath();
    context.moveTo(heartX, heartY + 8);
    context.bezierCurveTo(heartX - 12, heartY - 4, heartX - 6, heartY - 12, heartX, heartY - 5);
    context.bezierCurveTo(heartX + 6, heartY - 12, heartX + 12, heartY - 4, heartX, heartY + 8);
    context.fill();
  }
  context.globalAlpha = 1;
  context.fillStyle = 'rgba(20, 16, 10, 0.55)';
  roundRect(context, GAME_WIDTH - 252, 12, 240, 74, 12);
  context.fill();
  context.fillStyle = '#ffd23f';
  context.font = 'bold 16px sans-serif';
  context.fillText(STAGE_NAMES[state.stage], GAME_WIDTH - 238, 38);
  context.fillStyle = '#ffffff';
  context.font = '14px sans-serif';
  context.fillText('Farmer closing in!', GAME_WIDTH - 238, 60);
  const gapFraction = state.farmer.gap / 260;
  context.fillStyle = '#333333';
  context.fillRect(GAME_WIDTH - 238, 68, 212, 10);
  context.fillStyle = gapFraction > 0.5 ? '#7ed957' : gapFraction > 0.25 ? '#ffd23f' : '#ff5a3c';
  context.fillRect(GAME_WIDTH - 238, 68, 212 * gapFraction, 10);
}
