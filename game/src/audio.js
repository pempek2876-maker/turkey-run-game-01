// Tiny synthesized sound effects with plain WebAudio: no audio files, no
// network. The context is created lazily on the first user gesture, so a
// silent screenshot load never touches it.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        context = new AudioContext();
      } catch {
        context = undefined;
      }
    }
    if (context && context.state === 'suspended') void context.resume();
    return context || null;
  }

  // One short oscillator blip, sliding from `from` Hz to `to` Hz.
  function blip(from, to, seconds, type, gainValue, delay = 0) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + seconds);
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    jump() {
      blip(320, 640, 0.14, 'square', 0.05);
    },
    corn() {
      blip(880, 1320, 0.1, 'sine', 0.07);
    },
    hit() {
      blip(180, 60, 0.25, 'sawtooth', 0.09);
    },
    nearMiss() {
      blip(1200, 900, 0.07, 'triangle', 0.04);
    },
    win() {
      [523, 659, 784, 1047].forEach((freq, index) => blip(freq, freq, 0.22, 'triangle', 0.07, index * 0.13));
    },
    lose() {
      [392, 330, 262, 196].forEach((freq, index) => blip(freq, freq * 0.94, 0.25, 'sawtooth', 0.06, index * 0.16));
    },
  };
}
