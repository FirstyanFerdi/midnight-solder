import { CASE_AUDIO_BY_ID } from '../data/cases/audioLibrary';
import { CaseAudioHintId, GameSettings, RadioStationId, WeatherType } from '../types/game';

/**
 * SoundEngine prosedural penuh berbasis Web Audio API (tanpa aset eksternal).
 * Audio dimulai setelah interaksi pertama pengguna (autoplay policy).
 */
class SoundEngineClass {
  private ctx: AudioContext | null = null;
  private isUnlocked = false;
  private rainNode: AudioBufferSourceNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;
  private rainGain: GainNode | null = null;
  private humOsc: OscillatorNode | null = null;
  private humGain: GainNode | null = null;
  private sfxMasterGain: GainNode | null = null;
  private oscStaticSrc: AudioBufferSourceNode | null = null;
  private oscStaticGain: GainNode | null = null;
  private oscStaticFilter: BiquadFilterNode | null = null;

  private weather: WeatherType = 'DRIZZLE';
  private isWeekendBusy = false;
  private isEndingSilent = false;
  private monoAudio = false;
  private captionListeners: Set<(caption: string) => void> = new Set();
  private sfxDuckCallback: (() => void) | null = null;
  private pendingTimeouts: Set<number> = new Set();
  private settings: Pick<GameSettings, 'volumeMusic' | 'volumeAmbience' | 'volumeSfx'> = {
    volumeMusic: 0.35,
    volumeAmbience: 0.55,
    volumeSfx: 0.7,
  };

  private getWeatherParams(weather: WeatherType): {
    cutoffHz: number;
    gainScale: number;
  } {
    if (weather === 'THUNDERSTORM') return { cutoffHz: 2300, gainScale: 0.48 };
    if (weather === 'HEAVY_RAIN') return { cutoffHz: 1550, gainScale: 0.36 };
    return { cutoffHz: 950, gainScale: 0.22 };
  }

  public unlock(): void {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.setupBuses();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.isUnlocked) {
      this.isUnlocked = true;
      this.startAmbience();
    }
  }

  private setupBuses(): void {
    if (!this.ctx) return;
    const wp = this.getWeatherParams(this.weather);

    this.rainGain = this.ctx.createGain();
    this.rainGain.gain.value = this.settings.volumeAmbience * wp.gainScale;
    this.rainGain.connect(this.ctx.destination);

    this.humGain = this.ctx.createGain();
    this.humGain.gain.value = this.settings.volumeMusic * 0.035;
    this.humGain.connect(this.ctx.destination);

    this.sfxMasterGain = this.ctx.createGain();
    this.sfxMasterGain.gain.value = this.settings.volumeSfx;
    this.sfxMasterGain.connect(this.ctx.destination);
    this.applyMonoChannelCount();
  }

  private applyMonoChannelCount(): void {
    if (!this.ctx) return;
    try {
      const dest = this.ctx.destination;
      const target = this.monoAudio ? 1 : Math.min(2, dest.maxChannelCount || 2);
      if (target >= 1 && target <= (dest.maxChannelCount || 2)) {
        dest.channelCount = target;
      }
    } catch {
      // Abaikan jika browser membatasi modifikasi channelCount
    }
  }

  public setMonoAudio(mono: boolean): void {
    this.monoAudio = mono;
    this.applyMonoChannelCount();
  }

  public getAudioContext(): AudioContext | null {
    return this.ctx;
  }

  public setSfxDuckListener(cb: (() => void) | null): void {
    this.sfxDuckCallback = cb;
  }

  public subscribeCaption(listener: (caption: string) => void): () => void {
    this.captionListeners.add(listener);
    return () => {
      this.captionListeners.delete(listener);
    };
  }

  private emitCaption(caption: string): void {
    for (const fn of this.captionListeners) {
      fn(caption);
    }
  }

  public setWeatherIntensity(weather: WeatherType): void {
    this.weather = weather;
    if (!this.ctx) return;
    const wp = this.getWeatherParams(weather);
    const now = this.ctx.currentTime;
    if (this.rainFilter) {
      this.rainFilter.frequency.setTargetAtTime(wp.cutoffHz, now, 0.35);
    }
    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(
        this.settings.volumeAmbience * wp.gainScale,
        now,
        0.35
      );
    }
  }

  public updateVolumes(
    volumes: Pick<GameSettings, 'volumeMusic' | 'volumeAmbience' | 'volumeSfx'>
  ): void {
    this.settings = { ...volumes };
    if (!this.ctx) return;
    const wp = this.getWeatherParams(this.weather);
    const now = this.ctx.currentTime;
    const rainTarget = this.isEndingSilent ? 0 : volumes.volumeAmbience * wp.gainScale;
    const musicBoost = this.isWeekendBusy ? 0.055 : 0.035;
    const humTarget = this.isEndingSilent ? 0 : volumes.volumeMusic * musicBoost;

    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime(rainTarget, now, 0.08);
    }
    if (this.humGain) {
      this.humGain.gain.setTargetAtTime(humTarget, now, 0.08);
    }
    if (this.sfxMasterGain) {
      this.sfxMasterGain.gain.setTargetAtTime(volumes.volumeSfx, now, 0.05);
    }
  }

  public setWeekendBusyMode(active: boolean): void {
    this.isWeekendBusy = active;
    this.updateVolumes(this.settings);
  }

  public setEndingSilence(silent: boolean): void {
    this.isEndingSilent = silent;
    this.updateVolumes(this.settings);
  }

  public playThunder(delayMs?: number): void {
    if (typeof window === 'undefined') return;
    const actualDelay = delayMs ?? 450 + Math.floor(Math.random() * 950);
    const timerId = window.setTimeout(() => {
      this.pendingTimeouts.delete(timerId);
      if (!this.ctx || !this.rainGain || this.settings.volumeAmbience <= 0.001) return;
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      const now = this.ctx.currentTime;
      const dur = 1.5;
      const sampleRate = this.ctx.sampleRate;
      const buffer = this.ctx.createBuffer(1, Math.floor(sampleRate * dur), sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        const t = i / data.length;
        const env = Math.min(1, t * 8) * Math.exp(-t * 3.2);
        data[i] = (Math.random() * 2 - 1) * env;
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buffer;

      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(210, now);
      lp.frequency.exponentialRampToValueAtTime(55, now + dur);

      const gain = this.ctx.createGain();
      gain.gain.value = 0.65;

      src.connect(lp);
      lp.connect(gain);
      gain.connect(this.rainGain);
      src.onended = () => {
        src.disconnect();
        lp.disconnect();
        gain.disconnect();
      };
      this.emitCaption('[petir]');
      this.sfxDuckCallback?.();
      src.start(now);
    }, actualDelay);
    this.pendingTimeouts.add(timerId);
  }

  private startAmbience(): void {
    if (!this.ctx || !this.rainGain || !this.humGain || this.rainNode) return;

    // Filtered pink noise buffer 2 detik untuk hujan dinamis
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
      b6 = white * 0.115926;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = this.getWeatherParams(this.weather).cutoffHz;

    noise.connect(filter);
    filter.connect(this.rainGain);
    noise.start();
    this.rainNode = noise;
    this.rainFilter = filter;

    // Dengung neon 60 Hz sangat pelan pada bus musik/atmosfer
    const hum = this.ctx.createOscillator();
    hum.type = 'sine';
    hum.frequency.value = 60;
    hum.connect(this.humGain);
    hum.start();
    this.humOsc = hum;
  }

  private canPlaySfx(): boolean {
    if (!this.ctx || !this.sfxMasterGain) return false;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.settings.volumeSfx > 0.001;
  }

  public playDoorBell(): void {
    this.emitCaption('[lonceng pintu]');
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    // FM bell 2 nada: E5 (659.25 Hz) -> C5 (523.25 Hz)
    const notes = [659.25, 523.25];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxMasterGain) return;
      const start = now + idx * 0.16;
      const osc = this.ctx.createOscillator();
      const mod = this.ctx.createOscillator();
      const modGain = this.ctx.createGain();
      const env = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      mod.type = 'sine';
      mod.frequency.setValueAtTime(freq * 2.5, start);
      modGain.gain.setValueAtTime(120, start);
      modGain.gain.exponentialRampToValueAtTime(1, start + 0.35);

      env.gain.setValueAtTime(0.001, start);
      env.gain.linearRampToValueAtTime(0.24, start + 0.015);
      env.gain.exponentialRampToValueAtTime(0.001, start + 0.55);

      mod.connect(modGain);
      modGain.connect(osc.frequency);
      osc.connect(env);
      env.connect(this.sfxMasterGain);

      osc.onended = () => {
        osc.disconnect();
        mod.disconnect();
        modGain.disconnect();
        env.disconnect();
      };

      osc.start(start);
      mod.start(start);
      osc.stop(start + 0.6);
      mod.stop(start + 0.6);
    });
  }

  public playScrewClick(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.045);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1800;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.35;

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.sfxMasterGain);
    src.onended = () => {
      src.disconnect();
      hp.disconnect();
      gain.disconnect();
    };
    src.start(now);
  }

  public playBrushSwish(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.09);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((Math.PI * i) / bufferSize);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1400;
    bp.Q.value = 1.2;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.16;

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.sfxMasterGain);
    src.onended = () => {
      src.disconnect();
      bp.disconnect();
      gain.disconnect();
    };
    src.start(now);
  }

  public playMultimeterBeep(isHealthy: boolean): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = isHealthy ? 'sine' : 'sawtooth';
    osc.frequency.setValueAtTime(isHealthy ? 2400 : 320, now);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(isHealthy ? 0.14 : 0.11, now + 0.01);
    env.gain.exponentialRampToValueAtTime(0.001, now + (isHealthy ? 0.14 : 0.22));

    osc.connect(env);
    env.connect(this.sfxMasterGain);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playSolderSizzle(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.18);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3200;
    bp.Q.value = 1.6;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.22;

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.sfxMasterGain);
    src.onended = () => {
      src.disconnect();
      bp.disconnect();
      gain.disconnect();
    };
    src.start(now);
  }

  public playSparkError(): void {
    this.emitCaption('[percikan korslet]');
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const bufferSize = Math.floor(this.ctx.sampleRate * 0.14);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2600;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.42;

    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.sfxMasterGain);
    src.onended = () => {
      src.disconnect();
      hp.disconnect();
      gain.disconnect();
    };
    src.start(now);
    this.playErrorBuzz();
  }

  public playSuccessTing(): void {
    this.emitCaption('[modul selesai]');
    this.sfxDuckCallback?.();
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, now);
    osc.frequency.setValueAtTime(1174.66, now + 0.08);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.2, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.32);

    osc.connect(env);
    env.connect(this.sfxMasterGain);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.35);
  }

  public playErrorBuzz(): void {
    this.emitCaption('[peringatan/overheat]');
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.linearRampToValueAtTime(110, now + 0.18);

    env.gain.setValueAtTime(0.18, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    osc.connect(env);
    env.connect(this.sfxMasterGain);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.22);
  }

  public playSwitchClick(): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(220, now + 0.04);

    env.gain.setValueAtTime(0.12, now);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(env);
    env.connect(this.sfxMasterGain);
    osc.onended = () => {
      osc.disconnect();
      env.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public startOscilloscopeStatic(): void {
    this.unlock();
    if (!this.ctx || !this.sfxMasterGain || this.oscStaticSrc) return;

    const sampleRate = this.ctx.sampleRate;
    const buffer = this.ctx.createBuffer(1, sampleRate, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleRate; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1800;
    bp.Q.value = 0.8;

    const gain = this.ctx.createGain();
    gain.gain.value = 0.08;

    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.sfxMasterGain);
    src.start();

    this.oscStaticSrc = src;
    this.oscStaticFilter = bp;
    this.oscStaticGain = gain;
  }

  public updateOscilloscopeStatic(alignmentPercent: number): void {
    if (!this.ctx || !this.oscStaticGain) return;
    const closeness = Math.max(0, Math.min(1, alignmentPercent / 100));
    const targetGain = Math.max(0.002, (1 - closeness) * 0.14);
    this.oscStaticGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.05);
  }

  public stopOscilloscopeStatic(): void {
    if (this.oscStaticSrc) {
      this.emitCaption('[statis mereda]');
      try {
        this.oscStaticSrc.stop();
        this.oscStaticSrc.disconnect();
      } catch {
        // ignore
      }
      this.oscStaticSrc = null;
    }
    if (this.oscStaticFilter) {
      this.oscStaticFilter.disconnect();
      this.oscStaticFilter = null;
    }
    if (this.oscStaticGain) {
      this.oscStaticGain.disconnect();
      this.oscStaticGain = null;
    }
  }

  public playCatPurr(): void {
    this.emitCaption('[dengkuran Baut]');
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    const env = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(62, now);
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(24, now);
    lfoGain.gain.setValueAtTime(14, now);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.08, now + 0.08);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    osc.connect(env);
    env.connect(this.sfxMasterGain);

    osc.onended = () => {
      osc.disconnect();
      lfo.disconnect();
      lfoGain.disconnect();
      env.disconnect();
    };
    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.56);
    lfo.stop(now + 0.56);
  }

  public playMemoryUnlock(): void {
    if (!this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    // Klik rana kamera polaroid + dua nada hangat
    const clickOsc = this.ctx.createOscillator();
    const clickGain = this.ctx.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(1100, now);
    clickOsc.frequency.exponentialRampToValueAtTime(320, now + 0.045);
    clickGain.gain.setValueAtTime(0.16, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    clickOsc.connect(clickGain);
    clickGain.connect(this.sfxMasterGain);
    clickOsc.start(now);
    clickOsc.stop(now + 0.055);

    const freqs = [523.25, 659.25, 783.99];
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.sfxMasterGain) return;
      const t = now + 0.06 + idx * 0.085;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
      osc.connect(g);
      g.connect(this.sfxMasterGain);
      osc.start(t);
      osc.stop(t + 0.3);
    });
    this.emitCaption('[jepret kenangan]');
    this.sfxDuckCallback?.();
  }

  public playLedgerTick(progressRatio: number): void {
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    const freq = 420 + Math.max(0, Math.min(1, progressRatio)) * 320;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.05, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(g);
    g.connect(this.sfxMasterGain);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.045);
  }

  public playProbeBeep(adjacentBrokenCount: number, isShock = false): void {
    if (isShock) {
      this.emitCaption('[kejut listrik ringan]');
      this.playSparkError();
      return;
    }
    this.emitCaption(`[bip probe: ${adjacentBrokenCount}]`);
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const tones = [340, 460, 610, 780];
    const freq = tones[Math.max(0, Math.min(tones.length - 1, adjacentBrokenCount))];
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(g);
    g.connect(this.sfxMasterGain);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.12);
  }

  public playSnapPart(pitchIndex = 0): void {
    this.emitCaption('[klik mekanik]');
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    const base = 360 + Math.min(8, Math.max(0, pitchIndex)) * 45;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.35, now + 0.045);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(g);
    g.connect(this.sfxMasterGain);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.06);
  }

  public playRubberCreak(tensionRatio = 0.5): void {
    this.emitCaption('[derit karet sabuk]');
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sawtooth';
    const base = 110 + Math.max(0, Math.min(1, tensionRatio)) * 180;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.linearRampToValueAtTime(base * 1.18, now + 0.08);
    g.gain.setValueAtTime(0.035, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(g);
    g.connect(this.sfxMasterGain);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
    osc.start(now);
    osc.stop(now + 0.095);
  }

  public playBroadcastJingle(variant = 0): void {
    this.emitCaption('[jingle siaran radio malam]');
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const notes =
      variant % 2 === 0 ? [523.25, 659.25, 783.99, 659.25] : [440, 554.37, 659.25, 880];
    const now = this.ctx.currentTime;
    notes.forEach((f, idx) => {
      if (!this.ctx || !this.sfxMasterGain) return;
      const t = now + idx * 0.09;
      const osc = this.ctx.createOscillator();
      const bp = this.ctx.createBiquadFilter();
      const g = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1400, t);
      bp.Q.setValueAtTime(1.5, t);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(bp);
      bp.connect(g);
      g.connect(this.sfxMasterGain);
      osc.onended = () => {
        osc.disconnect();
        bp.disconnect();
        g.disconnect();
      };
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  public playRadioCue(stationId: RadioStationId): void {
    this.emitCaption(
      stationId === 'FREKUENSI_K' ? '[statis radio 87.9 MHz]' : '[bunyi putaran radio]'
    );
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const freqs =
      stationId === 'FREKUENSI_K'
        ? [329.63, 293.66]
        : stationId === 'STASIUN_HENDRA'
          ? [440, 554.37]
          : [523.25, 659.25];
    freqs.forEach((f, idx) => {
      if (!this.ctx || !this.sfxMasterGain) return;
      const start = now + idx * 0.08;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = stationId === 'FREKUENSI_K' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, start);
      g.gain.setValueAtTime(0.001, start);
      g.gain.linearRampToValueAtTime(0.09, start + 0.012);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
      osc.connect(g);
      g.connect(this.sfxMasterGain);
      osc.onended = () => {
        osc.disconnect();
        g.disconnect();
      };
      osc.start(start);
      osc.stop(start + 0.2);
    });
  }

  /**
   * Jingle logo Midnight Solder (~2 detik): lonceng FM E5 -> C5 + desis solder halus.
   */
  public playLogoJingle(): void {
    this.emitCaption('[jingle Midnight Solder]');
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;

    const playBell = (carrierHz: number, startTime: number, dur: number, peak: number) => {
      if (!this.ctx || !this.sfxMasterGain) return;
      const carrier = this.ctx.createOscillator();
      const mod = this.ctx.createOscillator();
      const modGain = this.ctx.createGain();
      const env = this.ctx.createGain();

      carrier.type = 'sine';
      carrier.frequency.setValueAtTime(carrierHz, startTime);

      mod.type = 'sine';
      mod.frequency.setValueAtTime(carrierHz * 2.0, startTime);
      modGain.gain.setValueAtTime(carrierHz * 0.65, startTime);
      modGain.gain.exponentialRampToValueAtTime(1, startTime + dur * 0.75);

      env.gain.setValueAtTime(0.001, startTime);
      env.gain.linearRampToValueAtTime(peak, startTime + 0.025);
      env.gain.exponentialRampToValueAtTime(0.001, startTime + dur);

      mod.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(env);
      env.connect(this.sfxMasterGain);

      carrier.onended = () => {
        mod.disconnect();
        modGain.disconnect();
        carrier.disconnect();
        env.disconnect();
      };
      mod.start(startTime);
      carrier.start(startTime);
      mod.stop(startTime + dur + 0.04);
      carrier.stop(startTime + dur + 0.04);
    };

    // Lonceng FM E5 (659.25 Hz) -> C5 (523.25 Hz)
    playBell(659.25, now + 0.02, 0.85, 0.16);
    playBell(523.25, now + 0.44, 1.35, 0.18);

    // Desis solder tipis hangat di bagian akhir (t ~ 0.9s..1.95s)
    const hissLen = Math.floor(this.ctx.sampleRate * 1.05);
    const hissBuf = this.ctx.createBuffer(1, hissLen, this.ctx.sampleRate);
    const data = hissBuf.getChannelData(0);
    for (let i = 0; i < hissLen; i += 1) {
      const t = i / hissLen;
      const shape = Math.sin(Math.PI * t);
      data[i] = (Math.random() * 2 - 1) * shape * 0.18;
    }
    const hissSrc = this.ctx.createBufferSource();
    hissSrc.buffer = hissBuf;

    const hissFilter = this.ctx.createBiquadFilter();
    hissFilter.type = 'bandpass';
    hissFilter.frequency.setValueAtTime(3400, now + 0.85);
    hissFilter.Q.value = 1.9;

    const hissGain = this.ctx.createGain();
    hissGain.gain.setValueAtTime(0.001, now + 0.85);
    hissGain.gain.linearRampToValueAtTime(0.14, now + 1.1);
    hissGain.gain.exponentialRampToValueAtTime(0.001, now + 1.95);

    hissSrc.connect(hissFilter);
    hissFilter.connect(hissGain);
    hissGain.connect(this.sfxMasterGain);
    hissSrc.onended = () => {
      hissSrc.disconnect();
      hissFilter.disconnect();
      hissGain.disconnect();
    };
    hissSrc.start(now + 0.85);
  }

  /**
   * Memutar petunjuk akustik prosedural untuk alat Telinga & Hidung pada Kasus Misteri.
   */
  public playCaseAcousticClue(clueId: CaseAudioHintId): void {
    const spec = CASE_AUDIO_BY_ID[clueId];
    if (!spec) return;
    this.emitCaption(spec.caption);
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    this.sfxDuckCallback?.();

    const now = this.ctx.currentTime;
    if (spec.pattern === 'HUM' || spec.pattern === 'WHINE') {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = spec.pattern === 'HUM' ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(spec.baseFreqHz, now);
      if (spec.pattern === 'WHINE') {
        osc.frequency.exponentialRampToValueAtTime(Math.max(400, spec.secondaryFreqHz), now + 0.55);
      }
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = spec.pattern === 'HUM' ? 280 : 4400;

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(spec.pattern === 'HUM' ? 0.14 : 0.11, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(this.sfxMasterGain);
      osc.onended = () => {
        osc.disconnect();
        lp.disconnect();
        gain.disconnect();
      };
      osc.start(now);
      osc.stop(now + 0.68);
      return;
    }

    if (spec.pattern === 'SNAP' || spec.pattern === 'CRACKLE') {
      const count = spec.pattern === 'SNAP' ? 2 : 4;
      for (let idx = 0; idx < count; idx += 1) {
        const startAt = now + idx * (spec.pattern === 'SNAP' ? 0.18 : 0.1);
        const bufLen = Math.floor(this.ctx.sampleRate * 0.045);
        const buf = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < bufLen; i += 1) {
          ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufLen * 0.25));
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const bp = this.ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = spec.pattern === 'SNAP' ? 2400 : 1200;
        const gain = this.ctx.createGain();
        gain.gain.value = 0.22;
        src.connect(bp);
        bp.connect(gain);
        gain.connect(this.sfxMasterGain);
        src.onended = () => {
          src.disconnect();
          bp.disconnect();
          gain.disconnect();
        };
        src.start(startAt);
      }
      return;
    }

    // SILENT (bip singkat) atau CLICK (ketukan ganda)
    const pulses = spec.pattern === 'CLICK' ? [0, 0.11] : [0];
    for (const offset of pulses) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(spec.baseFreqHz, now + offset);
      gain.gain.setValueAtTime(0.001, now + offset);
      gain.gain.linearRampToValueAtTime(spec.pattern === 'CLICK' ? 0.16 : 0.08, now + offset + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.08);
      osc.connect(gain);
      gain.connect(this.sfxMasterGain);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(now + offset);
      osc.stop(now + offset + 0.09);
    }
  }

  public playNightGuestChime(): void {
    this.emitCaption('[Isyarat 02:00: lonceng pintu & desis radio berbunyi pelan]');
    if (!this.canPlaySfx() || !this.ctx || !this.sfxMasterGain) return;
    const now = this.ctx.currentTime;
    const notes = [659.25, 493.88]; // E5 -> B4 tenang
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxMasterGain) return;
      const start = now + idx * 0.16;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.09, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.36);
      osc.connect(gain);
      gain.connect(this.sfxMasterGain);
      osc.onended = () => {
        osc.disconnect();
        gain.disconnect();
      };
      osc.start(start);
      osc.stop(start + 0.38);
    });
  }

  public dispose(): void {
    this.sfxDuckCallback = null;
    for (const id of this.pendingTimeouts) {
      window.clearTimeout(id);
    }
    this.pendingTimeouts.clear();
    this.stopOscilloscopeStatic();
    if (this.rainNode) {
      try {
        this.rainNode.stop();
        this.rainNode.disconnect();
      } catch {
        // ignore
      }
      this.rainNode = null;
    }
    if (this.rainFilter) {
      this.rainFilter.disconnect();
      this.rainFilter = null;
    }
    if (this.rainGain) {
      this.rainGain.disconnect();
      this.rainGain = null;
    }
    if (this.humOsc) {
      try {
        this.humOsc.stop();
        this.humOsc.disconnect();
      } catch {
        // ignore
      }
      this.humOsc = null;
    }
    if (this.humGain) {
      this.humGain.disconnect();
      this.humGain = null;
    }
    if (this.sfxMasterGain) {
      this.sfxMasterGain.disconnect();
      this.sfxMasterGain = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.isUnlocked = false;
    }
  }
}

export const SoundEngine = new SoundEngineClass();
