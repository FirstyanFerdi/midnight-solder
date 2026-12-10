import { RADIO_BALANCE } from '../data/balance';
import {
  AmbienceTierId,
  CustomMixtape,
  MixtapeInstrument,
  MixtapeParams,
  MusicTrackId,
  WeatherType,
} from '../types/game';
import { GeneratedMixtapeTrack, generateTrack } from './MixtapeEngine';
import {
  generateBar,
  generateProgression,
  midiToFrequency,
  MusicProgression,
} from './MusicGenerator';
import { SoundEngine } from './SoundEngine';

export { generateBar, generateProgression, midiToFrequency };

export interface MusicSyncState {
  isActive: boolean;
  trackId: MusicTrackId;
  seed: number;
  flowLevel: number;
  weather: WeatherType;
  clockMinutes: number;
  isStoryScene: boolean;
  isEndingSilent: boolean;
  volumeMusic: number;
  hasLofiUpgrade: boolean;
  radioActive?: boolean;
  ambienceTier?: AmbienceTierId;
  customMixtape?: CustomMixtape | null;
  previewParams?: MixtapeParams | null;
}

class MusicEngineClass {
  private ctx: AudioContext | null = null;
  private musicBus: GainNode | null = null;
  private duckBus: GainNode | null = null;
  private vinylSrc: AudioBufferSourceNode | null = null;
  private vinylGain: GainNode | null = null;
  private wobbleOsc: OscillatorNode | null = null;
  private wobbleGain: GainNode | null = null;
  private schedulerId: number | null = null;
  private duckTimeoutId: number | null = null;

  private isPlaying = false;
  private barIndex = 0;
  private stepInBar = 0;
  private nextStepTime = 0;
  private progression: MusicProgression | null = null;
  private customTrack: GeneratedMixtapeTrack | null = null;
  private customTrackKey = '';

  private syncParams: MusicSyncState = {
    isActive: false,
    trackId: 'hujan_pertama',
    seed: 2026,
    flowLevel: 0,
    weather: 'DRIZZLE',
    clockMinutes: 0,
    isStoryScene: false,
    isEndingSilent: false,
    volumeMusic: 0.35,
    hasLofiUpgrade: false,
    radioActive: false,
  };

  private ensureBuses(): boolean {
    const ctx = SoundEngine.getAudioContext();
    if (!ctx) return false;
    if (this.ctx !== ctx) {
      this.teardownAudioNodes();
      this.ctx = ctx;

      this.duckBus = ctx.createGain();
      this.duckBus.gain.value = 1;
      this.duckBus.connect(ctx.destination);

      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = 0;
      this.musicBus.connect(this.duckBus);

      // Vinyl crackle halus
      const crackleBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const data = crackleBuf.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() < 0.004 ? (Math.random() * 2 - 1) * 0.28 : (Math.random() * 2 - 1) * 0.008;
      }
      const crackleFilter = ctx.createBiquadFilter();
      crackleFilter.type = 'bandpass';
      crackleFilter.frequency.value = 2400;
      crackleFilter.Q.value = 0.8;

      this.vinylGain = ctx.createGain();
      this.vinylGain.gain.value = 0.08;

      this.vinylSrc = ctx.createBufferSource();
      this.vinylSrc.buffer = crackleBuf;
      this.vinylSrc.loop = true;
      this.vinylSrc.connect(crackleFilter);
      crackleFilter.connect(this.vinylGain);
      this.vinylGain.connect(this.musicBus);
      this.vinylSrc.start();

      // Tape wobble LFO kecil (detune global halus)
      this.wobbleOsc = ctx.createOscillator();
      this.wobbleOsc.type = 'sine';
      this.wobbleOsc.frequency.value = 0.35;
      this.wobbleGain = ctx.createGain();
      this.wobbleGain.gain.value = 4.5; // +/- 4.5 cents
      this.wobbleOsc.connect(this.wobbleGain);
      this.wobbleOsc.start();
    }
    return true;
  }

  public syncState(next: Partial<MusicSyncState>): void {
    const prev = this.syncParams;
    this.syncParams = { ...prev, ...next };

    const activeParams =
      this.syncParams.previewParams ?? this.syncParams.customMixtape?.params ?? null;
    if (activeParams) {
      const nextKey = JSON.stringify(activeParams);
      if (this.customTrackKey !== nextKey || !this.customTrack) {
        this.customTrack = generateTrack(activeParams, this.syncParams.seed);
        this.customTrackKey = nextKey;
        this.barIndex = 0;
        this.stepInBar = 0;
      }
    } else {
      this.customTrack = null;
      this.customTrackKey = '';
    }

    const needRebuildProgression =
      !this.progression ||
      prev.trackId !== this.syncParams.trackId ||
      prev.weather !== this.syncParams.weather ||
      prev.seed !== this.syncParams.seed;

    if (needRebuildProgression) {
      this.progression = generateProgression(
        this.syncParams.seed,
        this.syncParams.trackId,
        this.syncParams.weather
      );
    }

    const shouldRun =
      (this.syncParams.isActive || Boolean(this.syncParams.previewParams)) &&
      !this.syncParams.isEndingSilent &&
      this.syncParams.volumeMusic > 0.005;

    if (!shouldRun) {
      this.stop();
      return;
    }

    if (!this.ensureBuses() || !this.ctx || !this.musicBus) return;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const storyDuck = this.syncParams.isStoryScene ? 0.35 : 1;
    const radioDuck = this.syncParams.radioActive ? RADIO_BALANCE.musicDuckRatio : 1;
    const upgradePresence = this.syncParams.hasLofiUpgrade ? 1.08 : 0.92;
    const targetGain =
      this.syncParams.volumeMusic * 0.42 * storyDuck * radioDuck * upgradePresence;
    this.musicBus.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.25);

    if (this.vinylGain) {
      const crackleVal = activeParams ? activeParams.vinylCrackle * 0.04 : 0.08;
      this.vinylGain.gain.setTargetAtTime(crackleVal, this.ctx.currentTime, 0.15);
    }
    if (this.wobbleGain) {
      const wobbleCents = activeParams ? activeParams.tapeWobble * 3.5 : 4.5;
      this.wobbleGain.gain.setTargetAtTime(wobbleCents, this.ctx.currentTime, 0.15);
    }

    if (!this.isPlaying) {
      this.isPlaying = true;
      this.barIndex = 0;
      this.stepInBar = 0;
      this.nextStepTime = this.ctx.currentTime + 0.08;
      this.schedulerId = window.setInterval(() => this.tickScheduler(), 90);
    }
  }

  public setPreviewParams(params: MixtapeParams | null): void {
    this.syncState({ previewParams: params });
  }

  public duckBriefly(): void {
    if (!this.ctx || !this.duckBus || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    this.duckBus.gain.setTargetAtTime(0.55, now, 0.03);
    if (this.duckTimeoutId !== null) {
      window.clearTimeout(this.duckTimeoutId);
    }
    this.duckTimeoutId = window.setTimeout(() => {
      this.duckTimeoutId = null;
      if (this.ctx && this.duckBus) {
        this.duckBus.gain.setTargetAtTime(1, this.ctx.currentTime, 0.14);
      }
    }, 280);
  }

  public setModuleAudioDuck(active: boolean): void {
    if (!this.ctx || !this.duckBus) return;
    const target = active ? 0.22 : 1;
    this.duckBus.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
  }

  private tickScheduler(): void {
    if (!this.ctx || !this.musicBus || !this.isPlaying) return;
    if (!this.customTrack && !this.progression) return;
    const lookaheadSec = 0.22;
    const tempoBpm = this.customTrack
      ? this.customTrack.params.tempo
      : this.progression!.tempoBpm;
    const swingRatio = this.customTrack
      ? 0.5 + (this.customTrack.params.swing / 100) * 0.18
      : this.progression!.swingRatio;

    while (this.nextStepTime < this.ctx.currentTime + lookaheadSec) {
      this.scheduleStep(this.barIndex, this.stepInBar, this.nextStepTime);

      const eighthSec = 60 / tempoBpm / 2;
      const isEvenStep = this.stepInBar % 2 === 0;
      const stepDur = isEvenStep
        ? eighthSec * (swingRatio * 2)
        : eighthSec * ((1 - swingRatio) * 2);

      this.nextStepTime += stepDur;
      this.stepInBar += 1;
      if (this.stepInBar >= 8) {
        this.stepInBar = 0;
        this.barIndex += 1;
      }
    }
  }

  private scheduleStep(barIdx: number, step: number, time: number): void {
    if (!this.ctx || !this.musicBus) return;
    if (this.customTrack) {
      const ct = this.customTrack;
      const bar = ct.bars[barIdx % ct.bars.length];
      const stepSec = 60 / ct.params.tempo / 2;
      const inst: MixtapeInstrument = ct.params.instrument;
      const reverbTail = 1 + ct.params.reverbLevel * 0.14;
      const flowBoost = 0.88 + Math.min(5, this.syncParams.flowLevel) * 0.04;

      for (const ev of bar.chordNotes) {
        if (ev.step === step) {
          this.playInstrumentVoice(
            inst,
            ev.midi,
            time,
            ev.durationSteps * stepSec * 0.92 * reverbTail,
            ev.velocity * 0.3 * flowBoost
          );
        }
      }
      for (const ev of bar.bassNotes) {
        if (ev.step === step) {
          this.playBassNote(ev.midi, time, ev.durationSteps * stepSec * 0.9, ev.velocity * 0.36);
        }
      }
      for (const ev of bar.melodyNotes) {
        if (ev.step === step) {
          this.playInstrumentVoice(
            inst,
            ev.midi,
            time,
            ev.durationSteps * stepSec * 0.95 * reverbTail,
            ev.velocity * 0.42 * flowBoost
          );
          if (ct.params.hasMiraGuitarLayer && (step === 0 || step === 4)) {
            this.playInstrumentVoice(
              'PLUCK',
              ev.midi + 12,
              time + 0.03,
              stepSec * 1.4,
              0.18
            );
          }
        }
      }
      for (const hit of bar.drumHits) {
        if (hit.step === step) {
          this.playDrumHit(hit.kind, time, hit.velocity * 0.38);
        }
      }
      return;
    }

    if (!this.progression) return;
    const chord = this.progression.bars[barIdx % this.progression.bars.length];
    const bar = generateBar({
      seed: this.syncParams.seed,
      barIndex: barIdx,
      chordMidi: chord,
      scalePitchClasses: this.progression.scalePitchClasses,
      rootMidi: this.progression.rootMidi,
      flowLevel: this.syncParams.flowLevel,
      weather: this.syncParams.weather,
      clockMinutes: this.syncParams.clockMinutes,
    });

    const stepSec = 60 / this.progression.tempoBpm / 2;

    for (const ev of bar.chordNotes) {
      if (ev.step === step) {
        this.playRhodesNote(ev.midi, time, ev.durationSteps * stepSec * 0.94, ev.velocity * 0.32);
      }
    }
    for (const ev of bar.bassNotes) {
      if (ev.step === step) {
        this.playBassNote(ev.midi, time, ev.durationSteps * stepSec * 0.9, ev.velocity * 0.35);
      }
    }
    for (const ev of bar.melodyNotes) {
      if (ev.step === step) {
        this.playRhodesNote(ev.midi, time, ev.durationSteps * stepSec * 0.95, ev.velocity * 0.42);
      }
    }
    for (const hit of bar.drumHits) {
      if (hit.step === step) {
        this.playDrumHit(hit.kind, time, hit.velocity * 0.4);
      }
    }

    // Lapisan harmoni hangat khusus Suasana tingkat Nyaman / Legendaris
    if (
      step === 0 &&
      barIdx % 2 === 0 &&
      (this.syncParams.ambienceTier === 'NYAMAN' ||
        this.syncParams.ambienceTier === 'LEGENDARIS')
    ) {
      this.playInstrumentVoice(
        'PAD',
        this.progression.rootMidi + 19,
        time,
        stepSec * 3.8,
        0.1
      );
    }
  }

  private playInstrumentVoice(
    inst: MixtapeInstrument,
    midi: number,
    time: number,
    dur: number,
    amp: number
  ): void {
    if (inst === 'RHODES') {
      this.playRhodesNote(midi, time, dur, amp);
      return;
    }
    if (!this.ctx || !this.musicBus) return;
    const freq = midiToFrequency(midi);
    const osc = this.ctx.createOscillator();
    osc.type = inst === 'PLUCK' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(freq, time);
    if (this.wobbleGain) {
      this.wobbleGain.connect(osc.detune);
    }

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(inst === 'PLUCK' ? 1950 : 950, time);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(amp, time + (inst === 'PLUCK' ? 0.012 : 0.14));
    g.gain.exponentialRampToValueAtTime(0.0008, time + Math.max(0.12, dur));

    osc.connect(lp);
    lp.connect(g);
    g.connect(this.musicBus);
    osc.onended = () => {
      if (this.wobbleGain) {
        try {
          this.wobbleGain.disconnect(osc.detune);
        } catch {
          // ignore
        }
      }
      osc.disconnect();
      lp.disconnect();
      g.disconnect();
    };
    osc.start(time);
    osc.stop(time + Math.max(0.14, dur) + 0.04);
  }

  private playRhodesNote(midi: number, time: number, dur: number, amp: number): void {
    if (!this.ctx || !this.musicBus) return;
    const freq = midiToFrequency(midi);
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);
    if (this.wobbleGain) {
      this.wobbleGain.connect(osc.detune);
    }

    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1350, time);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(amp, time + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0008, time + dur);

    osc.connect(lp);
    lp.connect(g);
    g.connect(this.musicBus);
    osc.onended = () => {
      if (this.wobbleGain) {
        try {
          this.wobbleGain.disconnect(osc.detune);
        } catch {
          // ignore
        }
      }
      osc.disconnect();
      lp.disconnect();
      g.disconnect();
    };
    osc.start(time);
    osc.stop(time + dur + 0.04);
  }

  private playBassNote(midi: number, time: number, dur: number, amp: number): void {
    if (!this.ctx || !this.musicBus) return;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(midiToFrequency(midi), time);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(amp, time + 0.025);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);

    osc.connect(g);
    g.connect(this.musicBus);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
    osc.start(time);
    osc.stop(time + dur + 0.03);
  }

  private playDrumHit(kind: 'KICK' | 'SNARE' | 'HAT', time: number, amp: number): void {
    if (!this.ctx || !this.musicBus) return;
    if (kind === 'KICK') {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(118, time);
      osc.frequency.exponentialRampToValueAtTime(42, time + 0.14);
      g.gain.setValueAtTime(amp, time);
      g.gain.exponentialRampToValueAtTime(0.001, time + 0.16);
      osc.connect(g);
      g.connect(this.musicBus);
      osc.onended = () => {
        osc.disconnect();
        g.disconnect();
      };
      osc.start(time);
      osc.stop(time + 0.17);
      return;
    }

    const dur = kind === 'SNARE' ? 0.11 : 0.045;
    const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = kind === 'SNARE' ? 'bandpass' : 'highpass';
    filter.frequency.value = kind === 'SNARE' ? 1400 : 6200;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(amp * (kind === 'SNARE' ? 0.55 : 0.28), time);
    g.gain.exponentialRampToValueAtTime(0.001, time + dur);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.musicBus);
    src.onended = () => {
      src.disconnect();
      filter.disconnect();
      g.disconnect();
    };
    src.start(time);
    src.stop(time + dur + 0.01);
  }

  public stop(): void {
    if (this.schedulerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.schedulerId);
      this.schedulerId = null;
    }
    if (this.musicBus && this.ctx) {
      this.musicBus.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
    }
    this.isPlaying = false;
  }

  private teardownAudioNodes(): void {
    if (this.vinylSrc) {
      try {
        this.vinylSrc.stop();
        this.vinylSrc.disconnect();
      } catch {
        // ignore
      }
      this.vinylSrc = null;
    }
    if (this.vinylGain) {
      this.vinylGain.disconnect();
      this.vinylGain = null;
    }
    if (this.wobbleOsc) {
      try {
        this.wobbleOsc.stop();
        this.wobbleOsc.disconnect();
      } catch {
        // ignore
      }
      this.wobbleOsc = null;
    }
    if (this.wobbleGain) {
      this.wobbleGain.disconnect();
      this.wobbleGain = null;
    }
    if (this.musicBus) {
      this.musicBus.disconnect();
      this.musicBus = null;
    }
    if (this.duckBus) {
      this.duckBus.disconnect();
      this.duckBus = null;
    }
    this.ctx = null;
  }

  public dispose(): void {
    this.stop();
    if (this.duckTimeoutId !== null && typeof window !== 'undefined') {
      window.clearTimeout(this.duckTimeoutId);
      this.duckTimeoutId = null;
    }
    this.teardownAudioNodes();
  }
}

export const MusicEngine = new MusicEngineClass();
