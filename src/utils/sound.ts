export type SoundEffectKind = 'correct' | 'wrong' | 'complete' | 'perfect' | 'timeup';

export const SOUND_STORAGE_KEY = 'cografya-atlasi-sound-enabled-v1';

export interface ToneStep {
  frequency: number;
  endFrequency?: number;
  delaySec: number;
  durationSec: number;
  gain: number;
  type: OscillatorType;
  overtoneRatio?: number;
}

export function parseStoredSoundEnabled(raw: string | null): boolean {
  if (raw === null) return true;
  return raw !== 'false' && raw !== '0';
}

/**
 * Pure deterministic synthesizer note plan for each Web Audio API game event.
 * Keeps pitch/timing logic testable in Node without requiring a real AudioContext.
 */
export function getSoundFrequencyPlan(
  kind: SoundEffectKind,
  streak = 1
): ToneStep[] {
  if (kind === 'correct') {
    // Gentle semitone lift up to +4 semitones for rewarding streaks
    const clampedSteps = Math.max(0, Math.min(4, Math.floor(streak) - 1));
    const lift = Math.pow(2, clampedSteps / 12);
    return [
      {
        frequency: 523.25 * lift, // C5
        delaySec: 0,
        durationSec: 0.14,
        gain: 0.09,
        type: 'sine',
        overtoneRatio: 2,
      },
      {
        frequency: 659.25 * lift, // E5
        delaySec: 0.07,
        durationSec: 0.22,
        gain: 0.1,
        type: 'sine',
        overtoneRatio: 2,
      },
    ];
  }

  if (kind === 'wrong') {
    return [
      {
        frequency: 235,
        endFrequency: 185,
        delaySec: 0,
        durationSec: 0.13,
        gain: 0.085,
        type: 'triangle',
      },
      {
        frequency: 175,
        endFrequency: 138,
        delaySec: 0.09,
        durationSec: 0.18,
        gain: 0.08,
        type: 'triangle',
      },
    ];
  }

  if (kind === 'timeup') {
    return [
      {
        frequency: 392.0, // G4
        delaySec: 0,
        durationSec: 0.22,
        gain: 0.08,
        type: 'triangle',
      },
      {
        frequency: 293.66, // D4
        delaySec: 0.16,
        durationSec: 0.34,
        gain: 0.085,
        type: 'triangle',
      },
    ];
  }

  if (kind === 'perfect') {
    // Joyful celebratory C-major-9 fanfare arpeggio + bright resolution chord
    return [
      { frequency: 523.25, delaySec: 0.0, durationSec: 0.24, gain: 0.085, type: 'sine', overtoneRatio: 2 }, // C5
      { frequency: 659.25, delaySec: 0.07, durationSec: 0.24, gain: 0.085, type: 'sine', overtoneRatio: 2 }, // E5
      { frequency: 783.99, delaySec: 0.14, durationSec: 0.26, gain: 0.09, type: 'sine', overtoneRatio: 2 }, // G5
      { frequency: 987.77, delaySec: 0.21, durationSec: 0.28, gain: 0.085, type: 'sine', overtoneRatio: 2 }, // B5
      { frequency: 1046.5, delaySec: 0.29, durationSec: 0.52, gain: 0.11, type: 'sine', overtoneRatio: 2 }, // C6
      { frequency: 1318.51, delaySec: 0.35, durationSec: 0.56, gain: 0.08, type: 'triangle' }, // E6 sparkle
      { frequency: 783.99, delaySec: 0.35, durationSec: 0.55, gain: 0.06, type: 'sine' }, // G5 warm harmony
    ];
  }

  // 'complete' — warm uplifting C major triad arpeggio
  return [
    { frequency: 523.25, delaySec: 0.0, durationSec: 0.25, gain: 0.075, type: 'sine', overtoneRatio: 2 }, // C5
    { frequency: 659.25, delaySec: 0.07, durationSec: 0.28, gain: 0.08, type: 'sine', overtoneRatio: 2 }, // E5
    { frequency: 783.99, delaySec: 0.14, durationSec: 0.34, gain: 0.085, type: 'sine', overtoneRatio: 2 }, // G5
    { frequency: 1046.5, delaySec: 0.22, durationSec: 0.44, gain: 0.09, type: 'sine' }, // C6
  ];
}

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(
  kind: SoundEffectKind,
  enabled: boolean,
  streak = 1
): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const plan = getSoundFrequencyPlan(kind, streak);

  for (const step of plan) {
    const startAt = now + step.delaySec;
    const stopAt = startAt + step.durationSec;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = step.type;
    osc.frequency.setValueAtTime(step.frequency, startAt);
    if (step.endFrequency !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(40, step.endFrequency),
        stopAt
      );
    }

    // Soft attack to eliminate clicks + smooth exponential release
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.linearRampToValueAtTime(step.gain, startAt + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, stopAt);

    if (kind === 'wrong') {
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, startAt);
      osc.connect(filter);
      filter.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(ctx.destination);
    osc.start(startAt);
    osc.stop(stopAt + 0.015);

    // Subtle bell-like harmonic overtone for bright positive tones
    if (step.overtoneRatio && step.overtoneRatio > 1) {
      const overtone = ctx.createOscillator();
      const overtoneGain = ctx.createGain();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(
        step.frequency * step.overtoneRatio,
        startAt
      );
      overtoneGain.gain.setValueAtTime(0.0001, startAt);
      overtoneGain.gain.linearRampToValueAtTime(step.gain * 0.28, startAt + 0.01);
      overtoneGain.gain.exponentialRampToValueAtTime(
        0.0005,
        startAt + step.durationSec * 0.65
      );
      overtone.connect(overtoneGain);
      overtoneGain.connect(ctx.destination);
      overtone.start(startAt);
      overtone.stop(startAt + step.durationSec * 0.7 + 0.01);
    }
  }
}
