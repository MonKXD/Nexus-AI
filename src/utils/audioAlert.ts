/**
 * Audio Alert System for Nexus Readings Fire Safety Monitoring.
 * Plays the loud custom electronic emergency buzzer sound with synthetic fallback.
 */

class AudioAlertSystem {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;
  private volume: number = 1.0;
  private isAlarmActive: boolean = false;
  private masterGain: GainNode | null = null;
  private activeSourceNode: AudioBufferSourceNode | null = null;
  private defaultAudioBuffer: AudioBuffer | null = null;
  private isAudioUnlocked: boolean = false;
  private testTimeoutId: number | null = null;
  private fallbackInterval: number | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem('esp32_custom_alarm_audio_v1');
        localStorage.removeItem('esp32_custom_alarm_name_v1');
        localStorage.removeItem('esp32_custom_alarm_audio_v2');
        localStorage.removeItem('esp32_custom_alarm_name_v2');
      } catch {}
    }
  }

  private initContext(): AudioContext | null {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch((err) => console.warn('Could not resume AudioContext:', err));
    }
    return this.ctx;
  }

  /**
   * Pre-fetches and decodes the custom emergency buzzer sound (/emergency-alarm.wav).
   */
  public async preloadDefaultAudio(): Promise<void> {
    if (this.defaultAudioBuffer) return;
    try {
      const ctx = this.initContext();
      if (!ctx) return;
      const res = await fetch('/emergency-alarm.wav');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const arrayBuffer = await res.arrayBuffer();
      this.defaultAudioBuffer = await ctx.decodeAudioData(arrayBuffer);
    } catch (err) {
      console.warn('Using synthetic buzzer synthesizer fallback:', err);
    }
  }

  /**
   * Must be called on user interaction (click/tap) to unlock audio in modern browsers.
   */
  public unlockAudio(): boolean {
    const ctx = this.initContext();
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      this.isAudioUnlocked = true;
      this.preloadDefaultAudio();
      return true;
    }
    return false;
  }

  public isReady(): boolean {
    return this.isAudioUnlocked && !!(this.ctx && this.ctx.state === 'running');
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (muted && this.isAlarmActive) {
      this.stopFireAlarm();
    }
  }

  public getMuted(): boolean {
    return this.isMuted;
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(2.0, vol));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
    }
  }

  public getVolume(): number {
    return this.volume;
  }

  public getActiveAudioName(): string {
    return 'Custom Electronic Buzzer';
  }

  /**
   * Starts playing the custom buzzer audio on a continuous loop.
   */
  public async startFireAlarm() {
    if (this.isAlarmActive) return;
    const ctx = this.initContext();
    if (this.isMuted || !ctx) return;

    if (ctx.state === 'suspended') {
      await ctx.resume().catch(() => {});
    }

    this.isAlarmActive = true;

    if (!this.defaultAudioBuffer) {
      await this.preloadDefaultAudio();
    }

    if (this.defaultAudioBuffer && ctx.state === 'running' && this.masterGain) {
      this.playBufferLoop(this.defaultAudioBuffer);
    } else {
      this.startSyntheticFallbackBuzzer();
    }
  }

  private playBufferLoop(buffer: AudioBuffer) {
    if (!this.ctx || !this.masterGain) return;
    this.stopActiveSource();

    try {
      const source = this.ctx.createBufferSource();
      source.buffer = buffer;
      source.loop = true;

      const boostGain = this.ctx.createGain();
      boostGain.gain.setValueAtTime(1.5, this.ctx.currentTime);
      source.connect(boostGain);
      boostGain.connect(this.masterGain);

      source.start(0);
      this.activeSourceNode = source;
    } catch (err) {
      console.error('Failed to start AudioBuffer source:', err);
      this.startSyntheticFallbackBuzzer();
    }
  }

  private stopActiveSource() {
    if (this.activeSourceNode) {
      try {
        this.activeSourceNode.stop();
        this.activeSourceNode.disconnect();
      } catch {}
      this.activeSourceNode = null;
    }
  }

  /**
   * Stops the active fire alarm audio.
   */
  public stopFireAlarm() {
    this.isAlarmActive = false;
    this.stopActiveSource();
    this.stopSyntheticFallbackBuzzer();
    if (this.testTimeoutId !== null) {
      clearTimeout(this.testTimeoutId);
      this.testTimeoutId = null;
    }
  }

  /**
   * Plays a loud test of the custom buzzer audio.
   */
  public async playTestAlarm(durationMs: number = 5500, onDone?: () => void) {
    this.unlockAudio();
    await this.startFireAlarm();
    if (this.testTimeoutId !== null) {
      clearTimeout(this.testTimeoutId);
    }
    this.testTimeoutId = window.setTimeout(() => {
      this.stopFireAlarm();
      if (onDone) onDone();
    }, durationMs);
  }

  /**
   * Fallback multi-harmonic buzzer synthesizer in case audio decoding is blocked.
   */
  private startSyntheticFallbackBuzzer() {
    if (this.fallbackInterval !== null || !this.ctx || !this.masterGain) return;

    const playBuzz = () => {
      if (!this.isAlarmActive || this.isMuted || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(2850, now);

      gain.gain.setValueAtTime(0.8, now);
      gain.gain.setValueAtTime(0.8, now + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

      osc.connect(gain);
      gain.connect(this.masterGain);

      osc.start(now);
      osc.stop(now + 0.18);
    };

    playBuzz();
    this.fallbackInterval = window.setInterval(playBuzz, 280);
  }

  private stopSyntheticFallbackBuzzer() {
    if (this.fallbackInterval !== null) {
      clearInterval(this.fallbackInterval);
      this.fallbackInterval = null;
    }
  }

  public startFireSiren() {
    this.startFireAlarm();
  }

  public stopFireSiren() {
    this.stopFireAlarm();
  }

  public playTestSiren(onDone?: () => void) {
    this.playTestAlarm(5500, onDone);
  }
}

export const audioAlert = new AudioAlertSystem();
