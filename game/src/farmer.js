// The farmer: he chases, searches the hay, and corners the turkey.
import { GROUND_Y, FARMER_START_GAP, FARMER_CATCH_GAP, FARMER_MAX_GAP } from './config.js';

export function createFarmer() {
  return {
    x: 180 - FARMER_START_GAP,
    y: GROUND_Y,
    gap: FARMER_START_GAP,
    mode: 'chase',
    searchTimer: 0,
    runCycle: 0,
    shoutTimer: 4,
    armSwing: 0,
  };
}

export function updateFarmer(farmer, turkey, speed, delta, sounds) {
  farmer.runCycle += delta * 12;
  farmer.armSwing += delta * 9;
  farmer.shoutTimer -= delta;
  if (farmer.shoutTimer <= 0) {
    farmer.shoutTimer = 5 + Math.random() * 4;
    sounds.spotted();
  }
  if (farmer.mode === 'search') {
    farmer.searchTimer -= delta;
    farmer.gap += 26 * delta;
    if (farmer.searchTimer <= 0) farmer.mode = 'chase';
  } else if (turkey.hiding) {
    farmer.mode = 'search';
    farmer.searchTimer = 1.4;
  } else {
    farmer.gap -= 8 * delta;
  }
  if (turkey.dashTimer > 0) farmer.gap += 200 * delta;
  farmer.gap = Math.max(FARMER_CATCH_GAP - 4, Math.min(FARMER_MAX_GAP, farmer.gap));
  farmer.x = turkey.x - farmer.gap;
  farmer.y = GROUND_Y;
}

export function farmerBounds(farmer) {
  const box = { x: farmer.x - 24, y: farmer.y - 96, width: 48, height: 96 };
  return box;
}

export function farmerHasCaught(farmer) {
  return farmer.gap <= FARMER_CATCH_GAP;
}

export function pushFarmerBack(farmer, amount) {
  const nextGap = farmer.gap + amount;
  farmer.gap = Math.min(FARMER_MAX_GAP, nextGap);
}
