export function createSound() {
  let context = null;
  function unlock() {
    if (!context) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (Audio) context = new Audio();
    }
    if (context && context.state === 'suspended') context.resume();
  }
  function play(kind) {
    if (!context || context.state !== 'running') return;
    const now = context.currentTime;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    const frequency = kind === 'hit' ? 110 : kind === 'win' ? 523 : 220;
    oscillator.type = kind === 'hit' ? 'sawtooth' : 'sine';
    oscillator.frequency.setValueAtTime(frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(kind === 'win' ? 784 : frequency * 0.72, now + 0.16);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(kind === 'hit' ? 0.08 : 0.035, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    oscillator.connect(gain); gain.connect(context.destination);
    oscillator.start(now); oscillator.stop(now + 0.21);
  }
  return { unlock, play };
}
