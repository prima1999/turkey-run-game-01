// Seeded random numbers so staged screenshots reproduce exactly.
export function createSeededRandom(seed) {
  let state = seed >>> 0;
  if (state === 0) state = 0x9e3779b9;
  return function nextRandom() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  };
}

export function pickFrom(random, list) {
  const index = Math.floor(random() * list.length);
  return list[index];
}

export function rangeRandom(random, low, high) {
  const span = high - low;
  return low + random() * span;
}
