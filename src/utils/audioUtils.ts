/**
 * MetroMate Audio Utility
 * Synthesises notification chimes using the Web Audio API.
 * No external audio files are required.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  try {
    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioCtx;
  } catch {
    console.warn('Web Audio API not supported');
    return null;
  }
}

/**
 * Resumes the AudioContext if suspended (required by browser autoplay policy).
 */
async function ensureResumed(ctx: AudioContext): Promise<void> {
  if (ctx.state === 'suspended') {
    await ctx.resume();
  }
}

/**
 * Plays a single sine-wave tone.
 */
function playTone(
  ctx: AudioContext,
  frequency: number,
  startTime: number,
  duration: number,
  gain: number,
  type: OscillatorType = 'sine',
): void {
  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, startTime);

  gainNode.gain.setValueAtTime(0, startTime);
  gainNode.gain.linearRampToValueAtTime(gain, startTime + 0.02);
  gainNode.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

/**
 * Double-chime — played 1 stop before destination.
 * Two ascending tones: pleasant "ding-dong" style.
 */
export async function playApproachingChime(): Promise<void> {
  const ctx = getAudioContext();
  if (!ctx) return;
  await ensureResumed(ctx);

  const now = ctx.currentTime;
  // First note  – C5
  playTone(ctx, 523.25, now,        0.45, 0.35);
  // Second note – E5
  playTone(ctx, 659.25, now + 0.28, 0.50, 0.35);
}

/**
 * Three-note chime — played at interchange stations.
 * Three tones to signal "change here".
 */
export async function playInterchangeChime(): Promise<void> {
  const ctx = getAudioContext();
  if (!ctx) return;
  await ensureResumed(ctx);

  const now = ctx.currentTime;
  // C5 → G5 → E5  (alert, memorable sequence)
  playTone(ctx, 523.25, now,        0.35, 0.30);
  playTone(ctx, 783.99, now + 0.22, 0.35, 0.30);
  playTone(ctx, 659.25, now + 0.44, 0.50, 0.30);
}

/**
 * Arrival fanfare — played when destination is reached.
 * Four notes ascending then resolving.
 */
export async function playArrivalChime(): Promise<void> {
  const ctx = getAudioContext();
  if (!ctx) return;
  await ensureResumed(ctx);

  const now = ctx.currentTime;
  // C5 → E5 → G5 → C6
  playTone(ctx, 523.25,  now,        0.30, 0.28);
  playTone(ctx, 659.25,  now + 0.18, 0.30, 0.28);
  playTone(ctx, 783.99,  now + 0.36, 0.30, 0.28);
  playTone(ctx, 1046.50, now + 0.54, 0.65, 0.32);
}

/**
 * Single soft beep — generic alert fallback.
 */
export async function playGenericBeep(): Promise<void> {
  const ctx = getAudioContext();
  if (!ctx) return;
  await ensureResumed(ctx);

  const now = ctx.currentTime;
  playTone(ctx, 880, now, 0.3, 0.2, 'triangle');
}

/**
 * Unlock AudioContext on first user interaction so auto-play restrictions are lifted.
 * Call this once on any user gesture (e.g. Start Journey button click).
 */
export function unlockAudio(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  // Resume + immediately suspend to satisfy browser policy without producing sound
  ctx.resume().then(() => {
    if (ctx.state === 'running') {
      // Play a silent buffer to fully unlock on Safari
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    }
  });
}
