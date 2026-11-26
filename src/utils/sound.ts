/**
 * Game sound effects, synthesised with the Web Audio API (no audio files).
 *
 * Browsers only allow audio after a user gesture, so `installAudioUnlock()`
 * resumes the context on the first click/tap/keypress. Mute state persists in
 * localStorage and can be observed with `subscribeMuted`.
 */

const MUTED_KEY = "bingo:muted";

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = localStorage.getItem(MUTED_KEY) === "1";
const listeners = new Set<() => void>();

const getCtx = (): AudioContext | null => {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.gain.value = 0.32;
    master.connect(ctx.destination);
  }
  return ctx;
};

export const installAudioUnlock = () => {
  const unlock = () => {
    const c = getCtx();
    if (c?.state === "suspended") void c.resume();
  };
  const opts = { capture: true } as const;
  window.addEventListener("pointerdown", unlock, opts);
  window.addEventListener("keydown", unlock, opts);
  return () => {
    window.removeEventListener("pointerdown", unlock, opts);
    window.removeEventListener("keydown", unlock, opts);
  };
};

export const isMuted = () => muted;
export const setMuted = (value: boolean) => {
  muted = value;
  localStorage.setItem(MUTED_KEY, value ? "1" : "0");
  listeners.forEach((l) => l());
};
export const subscribeMuted = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

interface ToneOptions {
  type?: OscillatorType;
  /** Peak gain, 0–1 (before the master volume). */
  gain?: number;
  /** Glide to this frequency over the tone's duration. */
  slideTo?: number;
  /** Low-pass cutoff in Hz, to soften bright waveforms. */
  lowpass?: number;
}

/** One enveloped oscillator note, `start` seconds from now. */
const tone = (freq: number, start: number, duration: number, opts: ToneOptions = {}) => {
  const c = getCtx();
  if (!c || !master || muted || c.state !== "running") return;

  const { type = "sine", gain = 0.6, slideTo, lowpass } = opts;
  const t0 = c.currentTime + start;

  const osc = c.createOscillator();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);

  const env = c.createGain();
  env.gain.setValueAtTime(0.0001, t0);
  env.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

  let node: AudioNode = osc;
  if (lowpass) {
    const filter = c.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = lowpass;
    osc.connect(filter);
    node = filter;
  }
  node.connect(env);
  env.connect(master);

  osc.start(t0);
  osc.stop(t0 + duration + 0.05);
};

// Note frequencies (Hz).
const N = {
  C4: 261.63, Eb4: 311.13, G4: 392.0, Ab4: 415.3,
  C5: 523.25, E5: 659.25, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51, G6: 1567.98,
};

export const sounds = {
  /** Number stamped on the card — a soft dauber "thock". */
  stamp: () => {
    tone(320, 0, 0.12, { type: "triangle", gain: 0.7, slideTo: 110 });
    tone(1800, 0, 0.03, { type: "square", gain: 0.06, lowpass: 3000 });
  },

  /** A line completed (a B-I-N-G-O letter lights up). */
  line: () => {
    tone(N.G5, 0, 0.14, { type: "triangle", gain: 0.45 });
    tone(N.D6, 0.09, 0.22, { type: "triangle", gain: 0.45 });
  },

  /** It's now your turn — a gentle single ping. */
  turn: () => {
    tone(N.A5, 0, 0.35, { type: "sine", gain: 0.35 });
  },

  /** Opponent joined the lobby. */
  join: () => {
    tone(N.E5, 0, 0.16, { type: "triangle", gain: 0.5 });
    tone(N.A5, 0.11, 0.3, { type: "triangle", gain: 0.5 });
  },

  /** Opponent readied up. */
  ready: () => {
    tone(N.C6, 0, 0.12, { type: "sine", gain: 0.35 });
  },

  /** Incoming invite / rematch request — a two-tone doorbell. */
  invite: () => {
    tone(N.B5, 0, 0.28, { type: "sine", gain: 0.45 });
    tone(N.G5, 0.2, 0.45, { type: "sine", gain: 0.45 });
  },

  /** Invite declined / opponent left — a soft downward pair. */
  decline: () => {
    tone(N.G4, 0, 0.16, { type: "triangle", gain: 0.35 });
    tone(N.Eb4, 0.12, 0.28, { type: "triangle", gain: 0.35 });
  },

  /** Match started — quick rising arpeggio. */
  start: () => {
    [N.C5, N.E5, N.G5].forEach((f, i) =>
      tone(f, i * 0.08, 0.14, { type: "square", gain: 0.18, lowpass: 2400 }),
    );
    tone(N.C6, 0.24, 0.4, { type: "square", gain: 0.2, lowpass: 2400 });
  },

  /** You won — short fanfare ending on a held chord. */
  win: () => {
    [N.C5, N.E5, N.G5, N.C6].forEach((f, i) =>
      tone(f, i * 0.1, 0.16, { type: "square", gain: 0.2, lowpass: 2600 }),
    );
    [N.C6, N.E6, N.G6].forEach((f) =>
      tone(f, 0.42, 0.9, { type: "triangle", gain: 0.3 }),
    );
  },

  /** You lost — slow descending minor phrase. */
  lose: () => {
    [N.G4, N.Eb4, N.C4].forEach((f, i) =>
      tone(f, i * 0.22, 0.32, { type: "triangle", gain: 0.4 }),
    );
    tone(N.Ab4 / 2, 0.66, 0.7, { type: "sine", gain: 0.3 });
  },
};
