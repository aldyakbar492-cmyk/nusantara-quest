// Warm acoustic grand piano Web Audio synthesizer & ambient Nusantara piano music loop.
// 100% client-side with zero external audio files or API calls.

let audioCtx: AudioContext | null = null;
let sfxBus: GainNode | null = null;
let musicBus: GainNode | null = null;
let reverbSend: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

let soundEnabledFlag = true;
let musicEnabledFlag = true;
let musicVolumeLevel = 0.55;
let duckMusicFlag = false;

// Lookahead scheduler state for serene looping ambient piano music
let schedulerTimer: number | null = null;
let nextStepTime = 0;
let currentStep = 0;
let musicActuallyPlaying = false;
let playbackListeners: Set<(isPlaying: boolean) => void> = new Set();

function notifyPlayback(): void {
  for (const fn of playbackListeners) {
    fn(musicActuallyPlaying);
  }
}

export function subscribePianoPlayback(listener: (isPlaying: boolean) => void): () => void {
  playbackListeners.add(listener);
  listener(musicActuallyPlaying);
  return () => {
    playbackListeners.delete(listener);
  };
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function ensureAudioGraph(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();

    // Gentle master compressor keeps layered piano chords velvety without clipping
    const compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, audioCtx.currentTime);
    compressor.knee.setValueAtTime(18, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(3.2, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.008, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.22, audioCtx.currentTime);
    compressor.connect(audioCtx.destination);

    // Master buses
    sfxBus = audioCtx.createGain();
    sfxBus.gain.setValueAtTime(1.0, audioCtx.currentTime);
    sfxBus.connect(compressor);

    musicBus = audioCtx.createGain();
    musicBus.gain.setValueAtTime(computeMusicGain(), audioCtx.currentTime);
    musicBus.connect(compressor);

    // Warm dual-tap damped room ambience (acoustic wooden hall resonance)
    reverbSend = audioCtx.createGain();
    reverbSend.gain.setValueAtTime(0.26, audioCtx.currentTime);

    const delayL = audioCtx.createDelay(0.6);
    const delayR = audioCtx.createDelay(0.6);
    delayL.delayTime.setValueAtTime(0.19, audioCtx.currentTime);
    delayR.delayTime.setValueAtTime(0.31, audioCtx.currentTime);

    const dampL = audioCtx.createBiquadFilter();
    const dampR = audioCtx.createBiquadFilter();
    dampL.type = 'lowpass';
    dampR.type = 'lowpass';
    dampL.frequency.setValueAtTime(1850, audioCtx.currentTime);
    dampR.frequency.setValueAtTime(1500, audioCtx.currentTime);

    const fbL = audioCtx.createGain();
    const fbR = audioCtx.createGain();
    fbL.gain.setValueAtTime(0.24, audioCtx.currentTime);
    fbR.gain.setValueAtTime(0.22, audioCtx.currentTime);

    const wetOut = audioCtx.createGain();
    wetOut.gain.setValueAtTime(0.45, audioCtx.currentTime);

    reverbSend.connect(delayL);
    reverbSend.connect(delayR);
    delayL.connect(dampL);
    delayR.connect(dampR);
    dampL.connect(fbL);
    dampR.connect(fbR);
    fbL.connect(delayR);
    fbR.connect(delayL);
    dampL.connect(wetOut);
    dampR.connect(wetOut);
    wetOut.connect(compressor);

    // Tiny filtered noise buffer for subtle felt hammer strike transient
    const sampleCount = Math.floor(audioCtx.sampleRate * 0.035);
    noiseBuffer = audioCtx.createBuffer(1, sampleCount, audioCtx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const env = Math.pow(1 - i / sampleCount, 2.8);
      data[i] = (Math.random() * 2 - 1) * env;
    }
  }

  return audioCtx;
}

function computeMusicGain(): number {
  if (!musicEnabledFlag) return 0.0001;
  const base = Math.max(0, Math.min(1, musicVolumeLevel)) * 0.68;
  return duckMusicFlag ? base * 0.65 : base;
}

function updateMusicBusGain(rampSeconds = 0.25): void {
  if (!audioCtx || !musicBus) return;
  const now = audioCtx.currentTime;
  musicBus.gain.cancelScheduledValues(now);
  musicBus.gain.setValueAtTime(Math.max(0.0001, musicBus.gain.value), now);
  musicBus.gain.linearRampToValueAtTime(computeMusicGain(), now + rampSeconds);
}

/**
 * Synthesizes a single rich acoustic grand piano note at a precise Web Audio timestamp.
 */
function schedulePianoNote(
  midi: number,
  startTime: number,
  duration: number,
  velocity: number,
  destination: AudioNode,
  sendToReverb = true,
): void {
  if (!audioCtx) return;

  const freq = midiToFreq(midi);
  const vel = Math.max(0.04, Math.min(1, velocity));
  // Lower notes sustain slightly longer than bright upper notes, just like a real grand piano
  const registerDecayScale = Math.max(0.55, Math.min(1.45, 1.25 - (midi - 48) * 0.015));
  const releaseTime = duration * registerDecayScale;

  // Dynamic low-pass tone filter emulating felt hammer brightness mellowing into warm wood
  const toneFilter = audioCtx.createBiquadFilter();
  toneFilter.type = 'lowpass';
  const peakCutoff = Math.min(5200, freq * (2.6 + vel * 4.2));
  const sustainCutoff = Math.min(1800, Math.max(380, freq * 1.75));
  toneFilter.frequency.setValueAtTime(peakCutoff, startTime);
  toneFilter.frequency.exponentialRampToValueAtTime(sustainCutoff, startTime + Math.min(0.45, releaseTime * 0.55));
  toneFilter.Q.setValueAtTime(0.65, startTime);

  // Master note amplitude envelope
  const noteGain = audioCtx.createGain();
  const peakAmp = vel * 0.22 * (midi < 52 ? 1.05 : midi > 76 ? 0.78 : 0.92);
  noteGain.gain.setValueAtTime(0.0001, startTime);
  noteGain.gain.linearRampToValueAtTime(peakAmp, startTime + 0.008);
  noteGain.gain.exponentialRampToValueAtTime(peakAmp * 0.42, startTime + 0.16);
  noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + releaseTime);

  // 1) Slightly detuned unison string pair for authentic acoustic piano chorus warmth
  const oscMain = audioCtx.createOscillator();
  oscMain.type = 'triangle';
  oscMain.frequency.setValueAtTime(freq, startTime);
  oscMain.detune.setValueAtTime(0.75, startTime);

  const oscBody = audioCtx.createOscillator();
  oscBody.type = 'sine';
  oscBody.frequency.setValueAtTime(freq, startTime);
  oscBody.detune.setValueAtTime(-0.75, startTime);

  const mainGain = audioCtx.createGain();
  mainGain.gain.setValueAtTime(0.62, startTime);
  const bodyGain = audioCtx.createGain();
  bodyGain.gain.setValueAtTime(0.55, startTime);

  // 2) 2nd harmonic overtone (decays faster than fundamental)
  const oscH2 = audioCtx.createOscillator();
  oscH2.type = 'sine';
  oscH2.frequency.setValueAtTime(freq * 2.0008, startTime); // subtle piano inharmonicity
  const h2Gain = audioCtx.createGain();
  h2Gain.gain.setValueAtTime(0.0001, startTime);
  h2Gain.gain.linearRampToValueAtTime(0.24 * vel, startTime + 0.006);
  h2Gain.gain.exponentialRampToValueAtTime(0.0001, startTime + releaseTime * 0.52);

  // 3) 3rd harmonic overtone (adds woody sparkle on attack)
  const oscH3 = audioCtx.createOscillator();
  oscH3.type = 'sine';
  oscH3.frequency.setValueAtTime(freq * 3.0025, startTime);
  const h3Gain = audioCtx.createGain();
  h3Gain.gain.setValueAtTime(0.0001, startTime);
  h3Gain.gain.linearRampToValueAtTime(0.095 * vel, startTime + 0.005);
  h3Gain.gain.exponentialRampToValueAtTime(0.0001, startTime + releaseTime * 0.28);

  oscMain.connect(mainGain);
  oscBody.connect(bodyGain);
  oscH2.connect(h2Gain);
  oscH3.connect(h3Gain);

  mainGain.connect(toneFilter);
  bodyGain.connect(toneFilter);
  h2Gain.connect(toneFilter);
  h3Gain.connect(toneFilter);

  // 4) Soft felt hammer transient
  if (noiseBuffer && vel > 0.14) {
    const hammer = audioCtx.createBufferSource();
    hammer.buffer = noiseBuffer;
    const hFilter = audioCtx.createBiquadFilter();
    hFilter.type = 'bandpass';
    hFilter.frequency.setValueAtTime(Math.min(2600, freq * 3.2), startTime);
    hFilter.Q.setValueAtTime(1.1, startTime);
    const hGain = audioCtx.createGain();
    hGain.gain.setValueAtTime(0.028 * vel, startTime);
    hammer.connect(hFilter);
    hFilter.connect(hGain);
    hGain.connect(destination);
    hammer.start(startTime);
    hammer.stop(startTime + 0.036);
  }

  toneFilter.connect(noteGain);
  noteGain.connect(destination);

  if (sendToReverb && reverbSend) {
    noteGain.connect(reverbSend);
  }

  const stopAt = startTime + releaseTime + 0.06;
  oscMain.start(startTime);
  oscBody.start(startTime);
  oscH2.start(startTime);
  oscH3.start(startTime);
  oscMain.stop(stopAt);
  oscBody.stop(stopAt);
  oscH2.stop(stopAt);
  oscH3.stop(stopAt);
}

// ============================================================================
// AMBIENT PIANO COMPOSITION — "Senja Nusantara" (16-Bar Gentle F Major / Pentatonic Loop)
// 128 eighth-note steps (16 bars × 8 eighth notes) at ~74 BPM (step ≈ 0.405s)
// ============================================================================

interface PianoEvent {
  midi: number;
  dur: number; // seconds
  vel: number; // 0..1
}

const STEP_DURATION_SEC = 0.405;
const TOTAL_STEPS = 128;

// Build an expressive 16-bar accompaniment + lyrical melody map once
const SCORE: Map<number, PianoEvent[]> = (() => {
  const map = new Map<number, PianoEvent[]>();
  const add = (step: number, midi: number, dur: number, vel: number) => {
    const list = map.get(step) ?? [];
    list.push({ midi, dur, vel });
    map.set(step, list);
  };

  // Left-hand warm rolling arpeggios (one chord per bar, 8 eighth-note steps each)
  // F2=41, G2=43, A2=45, Bb2=46, C3=48, D3=50, E3=52, F3=53, G3=55, A3=57, Bb3=58, C4=60, D4=62
  const leftBars: number[][] = [
    [41, 48, 53, 55, 57, 55, 53, 48], // Bar 1: Fmaj9
    [41, 48, 53, 57, 60, 57, 53, 48], // Bar 2: Fmaj7
    [50, 57, 60, 57, 53, 57, 52, 57], // Bar 3: Dm9 (warm mid)
    [45, 50, 53, 57, 60, 57, 53, 50], // Bar 4: Dm7/A
    [46, 53, 57, 58, 62, 58, 57, 53], // Bar 5: Bbmaj7
    [46, 53, 58, 60, 62, 60, 58, 53], // Bar 6: Bbadd9
    [48, 55, 57, 60, 62, 60, 57, 55], // Bar 7: C6/9
    [48, 55, 60, 55, 52, 55, 58, 55], // Bar 8: C9sus/C7
    [41, 48, 53, 57, 60, 57, 55, 48], // Bar 9: Fmaj9
    [41, 48, 55, 57, 60, 57, 53, 48], // Bar 10: Fadd9
    [45, 52, 55, 57, 60, 57, 55, 52], // Bar 11: Am7
    [45, 52, 57, 60, 64, 60, 57, 52], // Bar 12: Am7 open
    [43, 50, 53, 57, 58, 57, 53, 50], // Bar 13: Gm9
    [43, 50, 55, 58, 62, 58, 55, 50], // Bar 14: Gm7
    [48, 55, 58, 60, 62, 60, 58, 55], // Bar 15: C9sus4
    [48, 52, 55, 60, 55, 52, 48, 55], // Bar 16: C major calm resolve
  ];

  leftBars.forEach((notes, barIdx) => {
    notes.forEach((midi, i) => {
      const step = barIdx * 8 + i;
      const isDownbeat = i === 0;
      const vel = isDownbeat ? 0.34 : i === 4 ? 0.26 : 0.2;
      const dur = isDownbeat ? 3.2 : 1.9;
      // Sparse graceful breathing on select passing eighths
      if (i === 7 && barIdx % 2 === 1) return;
      add(step, midi, dur, vel);
    });
  });

  // Right-hand lyrical pentatonic-inflected Nusantara melody (F4=65, G4=67, A4=69, Bb4=70, C5=72, D5=74, E5=76, F5=77, G5=79)
  const melody: Array<[number, number, number, number]> = [
    // Phrase 1 (Bars 1-4)
    [2, 72, 1.7, 0.38],
    [4, 69, 1.5, 0.35],
    [6, 67, 1.4, 0.32],
    [8, 65, 2.8, 0.38],
    [13, 67, 1.2, 0.3],
    [14, 69, 1.4, 0.34],
    [16, 72, 2.2, 0.4],
    [20, 74, 1.8, 0.42],
    [23, 72, 1.3, 0.34],
    [24, 69, 2.9, 0.36],
    // Phrase 2 (Bars 5-8)
    [32, 77, 2.1, 0.42],
    [36, 74, 1.6, 0.38],
    [38, 72, 1.5, 0.34],
    [40, 69, 2.5, 0.36],
    [45, 72, 1.3, 0.33],
    [48, 67, 2.0, 0.36],
    [52, 69, 1.5, 0.35],
    [54, 72, 1.7, 0.38],
    [56, 67, 3.0, 0.34],
    // Phrase 3 (Bars 9-12) — soaring slightly higher
    [64, 69, 1.6, 0.37],
    [66, 72, 1.5, 0.39],
    [68, 77, 2.3, 0.44],
    [72, 76, 1.6, 0.4],
    [75, 74, 1.6, 0.38],
    [78, 72, 1.4, 0.35],
    [80, 72, 2.2, 0.38],
    [84, 67, 1.5, 0.32],
    [86, 69, 1.5, 0.35],
    [88, 72, 2.8, 0.38],
    [94, 74, 1.3, 0.34],
    // Phrase 4 (Bars 13-16) — warm sunset cadence
    [96, 74, 2.1, 0.4],
    [100, 72, 1.5, 0.36],
    [102, 70, 1.5, 0.34],
    [104, 69, 2.6, 0.37],
    [109, 67, 1.3, 0.31],
    [112, 67, 2.2, 0.36],
    [116, 65, 1.8, 0.33],
    [120, 64, 2.4, 0.32],
    [124, 67, 2.2, 0.3],
  ];

  for (const [step, midi, dur, vel] of melody) {
    add(step, midi, dur, vel);
  }

  return map;
})();

function runScheduler(): void {
  if (!audioCtx || !musicBus || !musicEnabledFlag) return;
  if (audioCtx.state !== 'running') return;

  const lookaheadSec = 0.35;
  while (nextStepTime < audioCtx.currentTime + lookaheadSec) {
    const events = SCORE.get(currentStep);
    if (events) {
      for (const ev of events) {
        // Subtle humanizing micro-timing & velocity like a live pianist
        const humanOffset = (Math.random() - 0.5) * 0.014;
        const humanVel = ev.vel * (0.94 + Math.random() * 0.12);
        schedulePianoNote(
          ev.midi,
          Math.max(audioCtx.currentTime, nextStepTime + humanOffset),
          ev.dur,
          humanVel,
          musicBus,
          true,
        );
      }
    }
    nextStepTime += STEP_DURATION_SEC;
    currentStep = (currentStep + 1) % TOTAL_STEPS;
  }
}

export function startPianoMusic(): void {
  if (!musicEnabledFlag) return;
  const ctx = ensureAudioGraph();
  if (!ctx) return;

  const beginLoop = () => {
    if (!musicEnabledFlag || !audioCtx || audioCtx.state !== 'running') return;
    updateMusicBusGain(0.5);
    if (schedulerTimer === null) {
      nextStepTime = audioCtx.currentTime + 0.08;
      runScheduler();
      schedulerTimer = window.setInterval(runScheduler, 120);
    }
    if (!musicActuallyPlaying) {
      musicActuallyPlaying = true;
      notifyPlayback();
    }
  };

  if (ctx.state === 'suspended') {
    ctx.resume().then(beginLoop).catch(() => {});
  } else {
    beginLoop();
  }
}

export function pausePianoMusic(): void {
  if (schedulerTimer !== null) {
    window.clearInterval(schedulerTimer);
    schedulerTimer = null;
  }
  if (musicActuallyPlaying) {
    musicActuallyPlaying = false;
    notifyPlayback();
  }
  updateMusicBusGain(0.2);
}

export function setPianoMusicEnabled(enabled: boolean): void {
  musicEnabledFlag = enabled;
  if (enabled) {
    startPianoMusic();
  } else {
    pausePianoMusic();
  }
}

export function setMusicVolume(volume: number): void {
  musicVolumeLevel = Math.max(0, Math.min(1, volume));
  updateMusicBusGain(0.12);
}

export function setMusicDucked(ducked: boolean): void {
  duckMusicFlag = ducked;
  updateMusicBusGain(0.4);
}

export function setSoundEnabled(enabled: boolean): void {
  soundEnabledFlag = enabled;
}

/**
 * Unlocks AudioContext on first user interaction and starts ambient piano if enabled.
 */
export function unlockAudioOnGesture(): void {
  const ctx = ensureAudioGraph();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(() => {
        if (musicEnabledFlag && !musicActuallyPlaying) {
          startPianoMusic();
        }
      })
      .catch(() => {});
  } else if (musicEnabledFlag && !musicActuallyPlaying) {
    startPianoMusic();
  }
}

function getSfxTarget(): { ctx: AudioContext; bus: GainNode } | null {
  if (!soundEnabledFlag) return null;
  const ctx = ensureAudioGraph();
  if (!ctx || !sfxBus) return null;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return { ctx, bus: sfxBus };
}

/**
 * Plays an interactive single grand piano key (used by the mini piano strip).
 * Plays immediately regardless of mute preference since the user explicitly pressed a key.
 */
export function playPreviewPianoNote(midi: number): void {
  const ctx = ensureAudioGraph();
  if (!ctx || !sfxBus) return;
  const trigger = () => {
    if (!audioCtx || !sfxBus) return;
    schedulePianoNote(midi, audioCtx.currentTime + 0.005, 1.9, 0.72, sfxBus, true);
  };
  if (ctx.state === 'suspended') {
    ctx.resume().then(trigger).catch(() => {});
  } else {
    trigger();
  }
}

// ============================================================================
// EXPRESSIVE PIANO SOUND EFFECTS (UI, Quiz Answers, Timer, Celebrations)
// ============================================================================

const STREAK_CHORDS: number[][] = [
  [65, 69, 72],       // F major
  [67, 72, 74],       // Csus2/G
  [69, 72, 77],       // F/A
  [70, 74, 77],       // Bb major
  [72, 76, 79],       // C major
  [74, 77, 81, 84],   // Dm7 sparkly
  [77, 81, 84, 86],   // F6/9 radiant
];

export function playCorrectSound(streak: number): void {
  const target = getSfxTarget();
  if (!target) return;
  const { ctx, bus } = target;
  const now = ctx.currentTime + 0.01;
  const chord = STREAK_CHORDS[Math.min(Math.max(streak - 1, 0), STREAK_CHORDS.length - 1)];

  // Soft warm rolling grand piano chord
  chord.forEach((midi, i) => {
    schedulePianoNote(midi, now + i * 0.065, 1.45, 0.56 + i * 0.04, bus, true);
  });
}

export function playWrongSound(): void {
  const target = getSfxTarget();
  if (!target) return;
  const { ctx, bus } = target;
  const now = ctx.currentTime + 0.01;
  // Gentle descending mellow minor piano cadence (never harsh)
  schedulePianoNote(57, now, 0.65, 0.42, bus, true);
  schedulePianoNote(52, now + 0.09, 0.95, 0.45, bus, true);
  schedulePianoNote(45, now + 0.09, 1.05, 0.36, bus, true);
}

export function playTickSound(urgent = false): void {
  const target = getSfxTarget();
  if (!target) return;
  const { ctx, bus } = target;
  const now = ctx.currentTime + 0.005;
  // Crisp soft staccato upper-register piano pulse
  schedulePianoNote(urgent ? 84 : 79, now, 0.16, urgent ? 0.32 : 0.2, bus, false);
}

const TAP_NOTES = [72, 74, 77, 79];
let tapCycle = 0;

export function playTapSound(): void {
  const target = getSfxTarget();
  if (!target) return;
  const { ctx, bus } = target;
  const midi = TAP_NOTES[tapCycle % TAP_NOTES.length];
  tapCycle++;
  schedulePianoNote(midi, ctx.currentTime + 0.004, 0.42, 0.24, bus, true);
}

export function playCelebrationSound(): void {
  const target = getSfxTarget();
  if (!target) return;
  const { ctx, bus } = target;
  const now = ctx.currentTime + 0.01;
  // Joyous grand piano rolling Fmaj9 fanfare
  schedulePianoNote(41, now, 2.8, 0.52, bus, true);
  schedulePianoNote(53, now + 0.03, 2.5, 0.46, bus, true);
  const arp = [60, 65, 69, 72, 74, 77, 81, 84];
  arp.forEach((midi, i) => {
    schedulePianoNote(midi, now + 0.05 + i * 0.068, 2.1, 0.5 + i * 0.025, bus, true);
  });
}

export function playSummarySound(passed: boolean): void {
  const target = getSfxTarget();
  if (!target) return;
  const { ctx, bus } = target;
  const now = ctx.currentTime + 0.02;

  if (passed) {
    // Warm resolving Fmaj9 cadence
    schedulePianoNote(48, now, 1.1, 0.4, bus, true);
    schedulePianoNote(67, now, 0.9, 0.42, bus, true);
    schedulePianoNote(72, now + 0.06, 0.9, 0.46, bus, true);

    schedulePianoNote(41, now + 0.28, 2.8, 0.5, bus, true);
    schedulePianoNote(57, now + 0.32, 2.4, 0.44, bus, true);
    schedulePianoNote(65, now + 0.37, 2.4, 0.48, bus, true);
    schedulePianoNote(72, now + 0.42, 2.5, 0.52, bus, true);
    schedulePianoNote(77, now + 0.48, 2.7, 0.56, bus, true);
  } else {
    // Gentle contemplative Dm9 chord
    schedulePianoNote(50, now, 1.9, 0.38, bus, true);
    schedulePianoNote(65, now + 0.08, 1.8, 0.36, bus, true);
    schedulePianoNote(69, now + 0.16, 1.9, 0.38, bus, true);
    schedulePianoNote(64, now + 0.26, 2.1, 0.34, bus, true);
  }
}

export function playDiceRollSound(): void {
  const target = getSfxTarget();
  if (!target) return;
  const { ctx, bus } = target;
  const now = ctx.currentTime + 0.005;
  const notes = [65, 69, 72, 74, 77, 72];
  notes.forEach((midi, i) => {
    schedulePianoNote(midi, now + i * 0.048, 0.22, 0.22 + i * 0.025, bus, false);
  });
}

export function playStepSound(stepIdx: number): void {
  const target = getSfxTarget();
  if (!target) return;
  const { ctx, bus } = target;
  const scale = [72, 74, 77, 79, 81, 84];
  const midi = scale[stepIdx % scale.length];
  schedulePianoNote(midi, ctx.currentTime + 0.002, 0.14, 0.16, bus, false);
}

export function playCoinSound(): void {
  const target = getSfxTarget();
  if (!target) return;
  const { ctx, bus } = target;
  const now = ctx.currentTime + 0.005;
  schedulePianoNote(77, now, 0.45, 0.36, bus, true);
  schedulePianoNote(84, now + 0.07, 0.72, 0.42, bus, true);
}
