/**
 * Self-contained Web Audio API mechanical typewriter synthesizer.
 * Zero external audio assets required; safe for Shadow DOM & WordPress embeds.
 */

let sharedCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  if (!sharedCtx) {
    try {
      sharedCtx = new Ctor();
    } catch {
      return null;
    }
  }
  return sharedCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ctx.sampleRate * 0.06);
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.012));
  }
  noiseBuffer = buffer;
  return buffer;
}

/**
 * Unlocks AudioContext on first user interaction if available.
 */
export function unlockTypewriterAudio(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

/**
 * Plays a crisp mechanical typebar strike sound (impact + platen thud).
 */
export function playKeyStrike(isSpace = false, pitchJitter = 0): void {
  try {
    const ctx = getAudioContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;

    // 1. Crisp metallic type-slug strike (bandpass filtered noise burst)
    const noise = ctx.createBufferSource();
    noise.buffer = getNoiseBuffer(ctx);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime((isSpace ? 900 : 2400) + pitchJitter * 380, now);
    filter.Q.setValueAtTime(isSpace ? 1.4 : 2.6, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(isSpace ? 0.09 : 0.16, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + (isSpace ? 0.045 : 0.032));

    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);

    // 2. Platen rubber thump
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime((isSpace ? 115 : 175) + pitchJitter * 22, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.038);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(isSpace ? 0.12 : 0.08, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.042);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  } catch {
    // Ignore audio errors
  }
}

/**
 * Plays a classic typewriter carriage return bell ding + lever zip.
 */
export function playCarriageBell(): void {
  try {
    const ctx = getAudioContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const partials = [1980, 3960, 5240];
    const gains = [0.09, 0.045, 0.02];

    partials.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(gains[idx], now);
      gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.55 - idx * 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.58);
    });
  } catch {
    // Ignore audio errors
  }
}
