/**
 * DEMO-SHELL ONLY. Session “buffer size” control (Ableton-ish 128/256/512/1024).
 *
 * Ableton on this machine: CoreAudio · 500R8 · 48 kHz · buffer 128 (~9 ms overall).
 * Chrome Web Audio cannot set the CoreAudio device buffer the way Live does — we only
 * get `latencyHint` at AudioContext construction plus ScriptProcessor callback quanta.
 * ScriptProcessor rejects 128 (min 256 in the spec); preferred 128 → SP 256 + a tight
 * latencyHint target. Overlay/transport show preferred size, effective SP size, and ms.
 */

export const DEMO_SHELL_SP_BUFFERS = [128, 256, 512, 1024] as const;
export type DemoShellSpBuffer = (typeof DEMO_SHELL_SP_BUFFERS)[number];

/** Default after the ~10-track silence dig (256 starved; 1024 was the safe floor). */
export const DEMO_SHELL_SP_BUFFER: DemoShellSpBuffer = 1024;

const STORAGE_KEY = 'ozo-demo-shell-session-sp-buffer';

export function normalizeSpBuffer(n: number): DemoShellSpBuffer {
  const allowed = DEMO_SHELL_SP_BUFFERS as readonly number[];
  if (allowed.includes(n)) return n as DemoShellSpBuffer;
  let best: DemoShellSpBuffer = DEMO_SHELL_SP_BUFFER;
  let bestDist = Infinity;
  for (const v of DEMO_SHELL_SP_BUFFERS) {
    const d = Math.abs(v - n);
    if (d < bestDist) {
      best = v;
      bestDist = d;
    }
  }
  return best;
}

/**
 * Legal ScriptProcessor bufferSize. Spec: 256…16384 powers of two — not 128.
 * Preferred 128 maps to 256 (closest Chrome will take).
 */
export function spBufferForNode(preferred: number): 256 | 512 | 1024 | 2048 | 4096 {
  const p = normalizeSpBuffer(preferred);
  if (p <= 256) return 256;
  if (p <= 512) return 512;
  if (p <= 1024) return 1024;
  return 2048;
}

/** Target latency (seconds) for `new AudioContext({ latencyHint })`. */
export function audioContextLatencyHint(preferred: number, sampleRate = 48000): number {
  const p = normalizeSpBuffer(preferred);
  const sr = sampleRate > 0 ? sampleRate : 48000;
  return p / sr;
}

export function loadSpBuffer(): DemoShellSpBuffer {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw == null) return DEMO_SHELL_SP_BUFFER;
    return normalizeSpBuffer(Number(raw));
  } catch {
    return DEMO_SHELL_SP_BUFFER;
  }
}

export function saveSpBuffer(size: DemoShellSpBuffer): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(size));
  } catch {
    /* */
  }
}

/** Quantum length in ms for a buffer at a sample rate. */
export function spBufferMs(size: number, sampleRate: number): number {
  if (!(sampleRate > 0)) return 0;
  return Math.round((size / sampleRate) * 1000 * 10) / 10;
}
