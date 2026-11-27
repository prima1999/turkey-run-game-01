// Tiny synthesized sound effects: no audio files, everything is WebAudio.
export function createSoundBank() {
  let audioContext = null;
  let muted = false;
  function ensureContext() {
    if (audioContext === null) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) audioContext = new AudioContextClass();
    }
    if (audioContext && audioContext.state === 'suspended') audioContext.resume();
    return audioContext;
  }
  function tone(frequency, duration, type, volume, slideTo) {
    if (muted) return;
    const context = ensureContext();
    if (!context) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, context.currentTime);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, context.currentTime + duration);
    gain.gain.setValueAtTime(volume, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  }
  return {
    unlock() { ensureContext(); },
    toggleMuted() { muted = !muted; return muted; },
    isMuted() { return muted; },
    jump() { tone(340, 0.16, 'square', 0.08, 680); },
    dash() { tone(540, 0.12, 'sawtooth', 0.06, 190); },
    corn() { tone(920, 0.09, 'sine', 0.1, 1380); },
    hurt() { tone(200, 0.25, 'sawtooth', 0.12, 80); },
    gobble() {
      tone(300, 0.09, 'square', 0.09, 240);
      setTimeout(() => tone(280, 0.09, 'square', 0.09, 220), 110);
      setTimeout(() => tone(340, 0.12, 'square', 0.09, 200), 220);
    },
    spotted() { tone(180, 0.3, 'sawtooth', 0.1, 420); },
    escaped() {
      [523, 659, 784, 1047].forEach((note, index) => {
        setTimeout(() => tone(note, 0.22, 'triangle', 0.1), index * 130);
      });
    },
    caught() {
      [392, 330, 262, 196].forEach((note, index) => {
        setTimeout(() => tone(note, 0.25, 'triangle', 0.1), index * 150);
      });
    },
  };
}
