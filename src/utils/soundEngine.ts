/**
 * Pure Web Audio API sound synthesizer for Panda & Penguin Birthday Storybook.
 * Zero external audio assets; all sounds are synthesized gently on demand.
 */

type SoundListener = (muted: boolean) => void

interface NoteEvent {
  freq: number
  beats: number
}

// Traditional "Happy Birthday" melody in F major (frequencies in Hz, duration in beats)
const HAPPY_BIRTHDAY_MELODY: readonly NoteEvent[] = [
  { freq: 261.63, beats: 0.75 }, // C4 - Hap-
  { freq: 261.63, beats: 0.25 }, // C4 - py
  { freq: 293.66, beats: 1.0 },  // D4 - Birth-
  { freq: 261.63, beats: 1.0 },  // C4 - day
  { freq: 349.23, beats: 1.0 },  // F4 - to
  { freq: 329.63, beats: 2.0 },  // E4 - you

  { freq: 261.63, beats: 0.75 }, // C4
  { freq: 261.63, beats: 0.25 }, // C4
  { freq: 293.66, beats: 1.0 },  // D4
  { freq: 261.63, beats: 1.0 },  // C4
  { freq: 392.0, beats: 1.0 },   // G4
  { freq: 349.23, beats: 2.0 },  // F4

  { freq: 261.63, beats: 0.75 }, // C4
  { freq: 261.63, beats: 0.25 }, // C4
  { freq: 523.25, beats: 1.0 },  // C5
  { freq: 440.0, beats: 1.0 },   // A4
  { freq: 349.23, beats: 1.0 },  // F4
  { freq: 329.63, beats: 1.0 },  // E4
  { freq: 293.66, beats: 1.5 },  // D4
  { freq: 0, beats: 0.5 },       // breath

  { freq: 466.16, beats: 0.75 }, // Bb4
  { freq: 466.16, beats: 0.25 }, // Bb4
  { freq: 440.0, beats: 1.0 },   // A4
  { freq: 349.23, beats: 1.0 },  // F4
  { freq: 392.0, beats: 1.0 },   // G4
  { freq: 349.23, beats: 2.5 },  // F4
  { freq: 0, beats: 1.5 },       // gentle pause before loop
]

const PENTATONIC_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5]

class SoundEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private muted = false
  private melodyTimer: number | null = null
  private melodyActive = false
  private noteIndex = 0
  private listeners = new Set<SoundListener>()

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null

    if (!this.ctx) {
      this.ctx = new AudioCtx()
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.value = this.muted ? 0 : 0.75
      this.masterGain.connect(this.ctx.destination)
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {
        // Ignore resume failure before user gesture
      })
    }

    return this.ctx
  }

  public unlock(): void {
    this.ensureContext()
  }

  public isMuted(): boolean {
    return this.muted
  }

  public setMuted(nextMuted: boolean): void {
    this.muted = nextMuted
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(nextMuted ? 0 : 0.75, this.ctx.currentTime, 0.03)
    }
    if (nextMuted) {
      this.pauseMelodyTimer()
    } else if (this.melodyActive) {
      this.ensureContext()
      this.scheduleNextMelodyNote()
    }
    this.listeners.forEach((cb) => cb(this.muted))
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted)
    return this.muted
  }

  public subscribe(listener: SoundListener): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  public isMelodyActive(): boolean {
    return this.melodyActive
  }

  private playTone(
    freq: number,
    duration: number,
    options?: {
      type?: OscillatorType
      gain?: number
      attack?: number
      delay?: number
      overtoneGain?: number
    },
  ): void {
    if (this.muted || freq <= 0) return
    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain) return

    const now = ctx.currentTime + (options?.delay ?? 0)
    const peakGain = options?.gain ?? 0.14
    const attack = options?.attack ?? 0.012
    const endAt = Math.max(now + attack + 0.02, now + duration)

    const osc = ctx.createOscillator()
    const env = ctx.createGain()
    osc.type = options?.type ?? 'sine'
    osc.frequency.setValueAtTime(freq, now)

    env.gain.setValueAtTime(0.0001, now)
    env.gain.exponentialRampToValueAtTime(peakGain, now + attack)
    env.gain.exponentialRampToValueAtTime(0.0001, endAt)

    osc.connect(env)
    env.connect(this.masterGain)
    osc.start(now)
    osc.stop(endAt + 0.03)

    if (options?.overtoneGain) {
      const overtoneEndAt = Math.max(now + attack + 0.015, now + duration * 0.65)
      const overtone = ctx.createOscillator()
      const overtoneEnv = ctx.createGain()
      overtone.type = 'triangle'
      overtone.frequency.setValueAtTime(freq * 2, now)
      overtoneEnv.gain.setValueAtTime(0.0001, now)
      overtoneEnv.gain.exponentialRampToValueAtTime(options.overtoneGain, now + attack)
      overtoneEnv.gain.exponentialRampToValueAtTime(0.0001, overtoneEndAt)
      overtone.connect(overtoneEnv)
      overtoneEnv.connect(this.masterGain)
      overtone.start(now)
      overtone.stop(overtoneEndAt + 0.03)
    }
  }

  public playUiTap(): void {
    this.playTone(660, 0.11, { type: 'sine', gain: 0.09, attack: 0.006 })
  }

  public playCalendarTick(progress: number, stepIndex: number): void {
    const scaleIndex = stepIndex % PENTATONIC_SCALE.length
    const baseFreq = PENTATONIC_SCALE[scaleIndex]
    const pitchLift = 1 + Math.min(1, Math.max(0, progress)) * 0.18
    const duration = progress > 0.7 ? 0.24 : 0.14
    this.playTone(baseFreq * pitchLift, duration, {
      type: 'sine',
      gain: 0.12,
      attack: 0.005,
      overtoneGain: 0.035,
    })
  }

  public playDateLockChime(): void {
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51]
    chord.forEach((freq, idx) => {
      this.playTone(freq, 0.65, {
        type: 'sine',
        gain: 0.14,
        attack: 0.01,
        delay: idx * 0.055,
        overtoneGain: 0.04,
      })
    })
  }

  public playPopChime(): void {
    const burst = [523.25, 659.25, 783.99, 1046.5]
    burst.forEach((freq, idx) => {
      this.playTone(freq, 0.4, {
        type: 'triangle',
        gain: 0.13,
        attack: 0.006,
        delay: idx * 0.04,
      })
    })
  }

  public playGiftOpen(): void {
    const sparkle = [587.33, 739.99, 880.0, 1174.66, 1479.98]
    sparkle.forEach((freq, idx) => {
      this.playTone(freq, 0.45, {
        type: 'sine',
        gain: 0.12,
        attack: 0.008,
        delay: idx * 0.06,
        overtoneGain: 0.04,
      })
    })
  }

  public playCandleBlow(): void {
    if (this.muted) return
    const ctx = this.ensureContext()
    if (!ctx || !this.masterGain) return

    // Soft airy breath whoosh using filtered noise
    const duration = 0.45
    const bufferSize = Math.floor(ctx.sampleRate * duration)
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.6
    }

    const noise = ctx.createBufferSource()
    noise.buffer = buffer

    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.setValueAtTime(900, ctx.currentTime)
    filter.frequency.exponentialRampToValueAtTime(320, ctx.currentTime + duration)
    filter.Q.value = 1.4

    const env = ctx.createGain()
    env.gain.setValueAtTime(0.001, ctx.currentTime)
    env.gain.exponentialRampToValueAtTime(0.22, ctx.currentTime + 0.08)
    env.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)

    noise.connect(filter)
    filter.connect(env)
    env.connect(this.masterGain)
    noise.start()

    // Cheerful celebration fanfare immediately after puff
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51]
    fanfare.forEach((freq, idx) => {
      this.playTone(freq, 0.55, {
        type: 'sine',
        gain: 0.14,
        delay: 0.25 + idx * 0.07,
        overtoneGain: 0.045,
      })
    })
  }

  public startBirthdayMelody(): void {
    this.melodyActive = true
    this.noteIndex = 0
    this.pauseMelodyTimer()
    if (!this.muted) {
      this.ensureContext()
      this.scheduleNextMelodyNote()
    }
  }

  public stopBirthdayMelody(): void {
    this.melodyActive = false
    this.pauseMelodyTimer()
    this.noteIndex = 0
  }

  private pauseMelodyTimer(): void {
    if (this.melodyTimer !== null) {
      window.clearTimeout(this.melodyTimer)
      this.melodyTimer = null
    }
  }

  private scheduleNextMelodyNote(): void {
    if (!this.melodyActive || this.muted || typeof window === 'undefined') return

    const note = HAPPY_BIRTHDAY_MELODY[this.noteIndex]
    const beatMs = 430

    if (note.freq > 0) {
      const durationSec = Math.max(0.24, (note.beats * beatMs) / 1000 * 1.15)
      this.playTone(note.freq, durationSec, {
        type: 'sine',
        gain: 0.11,
        attack: 0.015,
        overtoneGain: 0.028,
      })
    }

    this.noteIndex = (this.noteIndex + 1) % HAPPY_BIRTHDAY_MELODY.length
    this.melodyTimer = window.setTimeout(() => {
      this.scheduleNextMelodyNote()
    }, note.beats * beatMs)
  }
}

export const soundEngine = new SoundEngine()
