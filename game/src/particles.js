// Feathers, dust and floating score popups.
export function createParticles() {
  return { list: [], popups: [] };
}

export function spawnFeathers(particles, x, y, count) {
  for (let i = 0; i < count; i++) {
    particles.list.push({
      kind: 'feather',
      x: x + (Math.random() - 0.5) * 30,
      y: y + (Math.random() - 0.5) * 16,
      velocityX: (Math.random() - 0.5) * 160,
      velocityY: -40 - Math.random() * 120,
      life: 0.9 + Math.random() * 0.5,
      maxLife: 1.4,
      size: 5 + Math.random() * 6,
      spin: Math.random() * 6,
    });
  }
}

export function spawnDust(particles, x, y) {
  particles.list.push({
    kind: 'dust',
    x,
    y,
    velocityX: -30 - Math.random() * 40,
    velocityY: -10 - Math.random() * 20,
    life: 0.5,
    maxLife: 0.5,
    size: 4 + Math.random() * 5,
    spin: 0,
  });
}

export function spawnPopup(particles, x, y, text, color) {
  const popupColor = color || '#ffffff';
  particles.popups.push({ x, y, text, color: popupColor, life: 1.1, maxLife: 1.1 });
}

export function updateParticles(particles, delta) {
  for (const particle of particles.list) {
    particle.x += particle.velocityX * delta;
    particle.y += particle.velocityY * delta;
    particle.velocityY += 260 * delta;
    particle.spin += delta * 6;
    particle.life -= delta;
  }
  for (const popup of particles.popups) {
    popup.y -= 42 * delta;
    popup.life -= delta;
  }
  const alive = particles.list.filter((p) => p.life > 0);
  particles.list = alive;
  const visible = particles.popups.filter((p) => p.life > 0);
  particles.popups = visible;
}
