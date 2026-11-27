// Keyboard and mouse input: one object the game loop polls each frame.
export function createInput(canvas) {
  const held = new Set();
  const pressed = new Set();
  const clicks = [];
  function keyName(event) {
    if (event.code === 'Space') return 'jump';
    if (event.code === 'ArrowUp' || event.code === 'KeyW') return 'jump';
    if (event.code === 'ArrowDown' || event.code === 'KeyS') return 'duck';
    if (event.code === 'ShiftLeft' || event.code === 'ShiftRight' || event.code === 'KeyX') return 'dash';
    if (event.code === 'KeyP' || event.code === 'Escape') return 'pause';
    if (event.code === 'KeyR') return 'restart';
    if (event.code === 'KeyM') return 'mute';
    if (event.code === 'Enter') return 'confirm';
    return null;
  }
  window.addEventListener('keydown', (event) => {
    const action = keyName(event);
    if (!action) return;
    if (action === 'jump' || action === 'duck') event.preventDefault();
    if (!held.has(action)) pressed.add(action);
    held.add(action);
  });
  window.addEventListener('keyup', (event) => {
    const action = keyName(event);
    if (action) held.delete(action);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const pointX = (event.clientX - rect.left) * scaleX;
    const pointY = (event.clientY - rect.top) * scaleY;
    clicks.push({ x: pointX, y: pointY });
  });
  return {
    isHeld(action) { return held.has(action); },
    wasPressed(action) { return pressed.has(action); },
    consumeClicks() { return clicks.splice(0, clicks.length); },
    endFrame() { pressed.clear(); },
  };
}
