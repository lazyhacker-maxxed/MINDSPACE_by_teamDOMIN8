import type { FocusMusicTrack, SoundLevels } from './types';

/**
 * Pure Web Audio API procedural soundscape & soothing focus music engine.
 * Synthesizes soft forest rain, muffled lo-fi chords, gentle cafe murmur,
 * plus three lush reverb-washed focus music compositions:
 *  - Forest Piano (soft felt-piano arpeggios)
 *  - Soft Pad (warm breathing ambient drone)
 *  - Woodland Chimes (airy pentatonic bell plucks)
 * Zero external audio files or network dependencies.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private lofiGain: GainNode | null = null;
  private cafeGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private musicWetGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;

  private lofiTimer: number | null = null;
  private cafeClinkTimer: number | null = null;
  private musicTimer: number | null = null;

  private initialized = false;
  private currentLevels: SoundLevels = { rain: 0, lofi: 0, cafe: 0 };
  private currentTrack: FocusMusicTrack = 'off';
  private musicPlaying = false;
  private musicVolume = 0.55;
  private muted = false;

  private chordStep = 0;
  private padOscs: Array<{ osc: OscillatorNode; gain: GainNode }> = [];
  private padLfo: OscillatorNode | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (!this.initialized && this.ctx) {
      this.buildGraph(this.ctx);
      this.initialized = true;
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, type: 'pink' | 'brown', seconds = 3): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const out = buffer.getChannelData(ch);
      if (type === 'pink') {
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        let b3 = 0;
        let b4 = 0;
        let b5 = 0;
        let b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.969 * b2 + white * 0.153852;
          b3 = 0.8665 * b3 + white * 0.3104856;
          b4 = 0.55 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.016898;
          out[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
          b6 = white * 0.115926;
        }
      } else {
        let lastOut = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          out[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = out[i];
          out[i] *= 1.8;
        }
      }
    }
    return buffer;
  }

  /** Soft stereo hall/forest reverb impulse response generated procedurally. */
  private createReverbImpulse(ctx: AudioContext, duration = 3.2, decay = 2.6): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const env = Math.pow(1 - t, decay) * Math.min(1, i / (ctx.sampleRate * 0.025));
        const white = Math.random() * 2 - 1;
        // Gentle low-pass smoothing for warm woodland air (no harsh hiss)
        lp = lp * 0.62 + white * 0.38;
        data[i] = lp * env;
      }
    }
    return impulse;
  }

  private buildGraph(ctx: AudioContext): void {
    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : 0.85;
    master.connect(ctx.destination);
    this.masterGain = master;

    // Shared warm stereo reverb bus for Focus music & completion chime
    const reverb = ctx.createConvolver();
    reverb.buffer = this.createReverbImpulse(ctx, 3.4, 2.5);
    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.46;
    reverb.connect(wetGain);
    wetGain.connect(master);
    this.reverbNode = reverb;
    this.musicWetGain = wetGain;

    // Focus music dry/master bus
    const musicGain = ctx.createGain();
    musicGain.gain.value = 0;
    const musicFilter = ctx.createBiquadFilter();
    musicFilter.type = 'lowpass';
    musicFilter.frequency.value = 2400;
    musicFilter.Q.value = 0.4;
    musicGain.connect(musicFilter);
    musicFilter.connect(master);
    musicFilter.connect(reverb);
    this.musicGain = musicGain;

    // 1. RAIN
    const rainGain = ctx.createGain();
    rainGain.gain.value = 0;
    rainGain.connect(master);
    this.rainGain = rainGain;

    const rainSrc = ctx.createBufferSource();
    rainSrc.buffer = this.createNoiseBuffer(ctx, 'pink', 4);
    rainSrc.loop = true;

    const rainHp = ctx.createBiquadFilter();
    rainHp.type = 'highpass';
    rainHp.frequency.value = 280;

    const rainLp = ctx.createBiquadFilter();
    rainLp.type = 'lowpass';
    rainLp.frequency.value = 2600;

    const rainBedGain = ctx.createGain();
    rainBedGain.gain.value = 0.42;

    rainSrc.connect(rainHp);
    rainHp.connect(rainLp);
    rainLp.connect(rainBedGain);
    rainBedGain.connect(rainGain);
    rainSrc.start();

    const rumbleSrc = ctx.createBufferSource();
    rumbleSrc.buffer = this.createNoiseBuffer(ctx, 'brown', 4);
    rumbleSrc.loop = true;
    const rumbleLp = ctx.createBiquadFilter();
    rumbleLp.type = 'lowpass';
    rumbleLp.frequency.value = 260;
    const rumbleGain = ctx.createGain();
    rumbleGain.gain.value = 0.14;
    rumbleSrc.connect(rumbleLp);
    rumbleLp.connect(rumbleGain);
    rumbleGain.connect(rainGain);
    rumbleSrc.start();

    // 2. LO-FI
    const lofiGain = ctx.createGain();
    lofiGain.gain.value = 0;
    lofiGain.connect(master);
    this.lofiGain = lofiGain;

    const lofiFilter = ctx.createBiquadFilter();
    lofiFilter.type = 'lowpass';
    lofiFilter.frequency.value = 880;
    lofiFilter.Q.value = 0.7;
    lofiFilter.connect(lofiGain);

    const vinylSrc = ctx.createBufferSource();
    vinylSrc.buffer = this.createNoiseBuffer(ctx, 'pink', 3);
    vinylSrc.loop = true;
    const vinylHp = ctx.createBiquadFilter();
    vinylHp.type = 'bandpass';
    vinylHp.frequency.value = 3200;
    vinylHp.Q.value = 0.9;
    const vinylGain = ctx.createGain();
    vinylGain.gain.value = 0.035;
    vinylSrc.connect(vinylHp);
    vinylHp.connect(vinylGain);
    vinylGain.connect(lofiGain);
    vinylSrc.start();

    const lofiChords = [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 261.63],
      [130.81, 164.81, 196.0, 246.94],
    ];
    let chordIdx = 0;

    const playLofiChord = () => {
      if (!this.ctx || !this.lofiGain || this.ctx.state !== 'running') return;
      if (this.currentLevels.lofi <= 0 || this.muted) return;

      const now = this.ctx.currentTime;
      const chord = lofiChords[chordIdx % lofiChords.length];
      chordIdx++;

      chord.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const overtone = this.ctx.createOscillator();
        const noteGain = this.ctx.createGain();

        osc.type = 'sine';
        overtone.type = 'triangle';
        const detune = (Math.random() - 0.5) * 4;
        osc.frequency.value = freq;
        osc.detune.value = detune;
        overtone.frequency.value = freq * 2;
        overtone.detune.value = detune * 1.4;

        const overGain = this.ctx.createGain();
        overGain.gain.value = 0.08;

        const onset = now + i * 0.045;
        noteGain.gain.setValueAtTime(0.0001, onset);
        noteGain.gain.exponentialRampToValueAtTime(0.055, onset + 0.14);
        noteGain.gain.exponentialRampToValueAtTime(0.022, onset + 1.8);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, onset + 3.4);

        osc.connect(noteGain);
        overtone.connect(overGain);
        overGain.connect(noteGain);
        noteGain.connect(lofiFilter);

        osc.start(onset);
        overtone.start(onset);
        osc.stop(onset + 3.5);
        overtone.stop(onset + 3.5);
      });
    };

    this.lofiTimer = window.setInterval(playLofiChord, 3400);

    // 3. CAFE
    const cafeGain = ctx.createGain();
    cafeGain.gain.value = 0;
    cafeGain.connect(master);
    this.cafeGain = cafeGain;

    const cafeSrc = ctx.createBufferSource();
    cafeSrc.buffer = this.createNoiseBuffer(ctx, 'brown', 5);
    cafeSrc.loop = true;

    const cafeBp1 = ctx.createBiquadFilter();
    cafeBp1.type = 'bandpass';
    cafeBp1.frequency.value = 520;
    cafeBp1.Q.value = 0.55;

    const cafeBp2 = ctx.createBiquadFilter();
    cafeBp2.type = 'bandpass';
    cafeBp2.frequency.value = 1150;
    cafeBp2.Q.value = 1.1;

    const murmurMix1 = ctx.createGain();
    murmurMix1.gain.value = 0.24;
    const murmurMix2 = ctx.createGain();
    murmurMix2.gain.value = 0.08;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain);
    lfoGain.connect(murmurMix1.gain);
    lfo.start();

    cafeSrc.connect(cafeBp1);
    cafeSrc.connect(cafeBp2);
    cafeBp1.connect(murmurMix1);
    cafeBp2.connect(murmurMix2);
    murmurMix1.connect(cafeGain);
    murmurMix2.connect(cafeGain);
    cafeSrc.start();

    this.cafeClinkTimer = window.setInterval(() => {
      if (!this.ctx || !this.cafeGain || this.ctx.state !== 'running') return;
      if (this.currentLevels.cafe < 8 || this.muted || Math.random() > 0.35) return;

      const now = this.ctx.currentTime;
      const clink = this.ctx.createOscillator();
      const clinkGain = this.ctx.createGain();
      clink.type = 'sine';
      clink.frequency.value = 2100 + Math.random() * 1400;
      clinkGain.gain.setValueAtTime(0.0001, now);
      clinkGain.gain.exponentialRampToValueAtTime(0.012, now + 0.008);
      clinkGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      clink.connect(clinkGain);
      clinkGain.connect(this.cafeGain);
      clink.start(now);
      clink.stop(now + 0.2);
    }, 3200);
  }

  private stopMusicScheduler(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.stopPadVoices();
  }

  private stopPadVoices(): void {
    const ctx = this.ctx;
    const now = ctx ? ctx.currentTime : 0;
    this.padOscs.forEach(({ osc, gain }) => {
      try {
        if (ctx) {
          gain.gain.setTargetAtTime(0.0001, now, 0.45);
          osc.stop(now + 1.6);
        } else {
          osc.stop();
        }
      } catch {
        // Already stopped
      }
    });
    this.padOscs = [];
    if (this.padLfo) {
      try {
        this.padLfo.stop(now + 0.2);
      } catch {
        // Already stopped
      }
      this.padLfo = null;
    }
  }

  /** Soft felt-piano arpeggio note */
  private triggerPianoNote(freq: number, startTime: number, velocity = 0.1, duration = 3.6): void {
    const ctx = this.ctx;
    const bus = this.musicGain;
    if (!ctx || !bus) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const env = ctx.createGain();
    const lp = ctx.createBiquadFilter();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    const microDetune = (Math.random() - 0.5) * 3.2;
    osc1.frequency.value = freq;
    osc1.detune.value = microDetune;
    osc2.frequency.value = freq * 2;
    osc2.detune.value = microDetune * 1.1;

    const overGain = ctx.createGain();
    overGain.gain.value = 0.11;

    // Gentle felt hammer filter sweep
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(2600, freq * 5.2), startTime);
    lp.frequency.exponentialRampToValueAtTime(Math.max(380, freq * 1.6), startTime + duration * 0.75);

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(velocity, startTime + 0.032);
    env.gain.exponentialRampToValueAtTime(velocity * 0.42, startTime + 0.65);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(lp);
    osc2.connect(overGain);
    overGain.connect(lp);
    lp.connect(env);
    env.connect(bus);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.12);
    osc2.stop(startTime + duration + 0.12);
  }

  /** Airy woodland chime / celesta bell */
  private triggerChimeNote(freq: number, startTime: number, velocity = 0.065): void {
    const ctx = this.ctx;
    const bus = this.musicGain;
    if (!ctx || !bus) return;

    const osc = ctx.createOscillator();
    const shimmer = ctx.createOscillator();
    const env = ctx.createGain();
    const shimmerGain = ctx.createGain();

    osc.type = 'sine';
    shimmer.type = 'sine';
    osc.frequency.value = freq;
    shimmer.frequency.value = freq * 2.996; // subtle glassy harmonic
    shimmerGain.gain.value = 0.14;

    env.gain.setValueAtTime(0.0001, startTime);
    env.gain.linearRampToValueAtTime(velocity, startTime + 0.018);
    env.gain.exponentialRampToValueAtTime(0.0001, startTime + 4.4);

    osc.connect(env);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(env);
    env.connect(bus);

    osc.start(startTime);
    shimmer.start(startTime);
    osc.stop(startTime + 4.5);
    shimmer.stop(startTime + 4.5);
  }

  private startMusicScheduler(track: FocusMusicTrack): void {
    this.stopMusicScheduler();
    const ctx = this.ctx;
    const bus = this.musicGain;
    if (!ctx || !bus || track === 'off') return;

    if (track === 'piano') {
      // Serene Lydian-colored felt piano phrases (Fmaj7 -> Cmaj9 -> Dm9 -> Bbmaj7)
      const phrases = [
        [174.61, 261.63, 329.63, 392.0, 440.0], // Fmaj9
        [130.81, 196.0, 293.66, 329.63, 392.0], // Cmaj9
        [146.83, 220.0, 261.63, 329.63, 349.23], // Dm9
        [116.54, 174.61, 220.0, 293.66, 329.63], // Bbmaj7#11
      ];

      const playPhrase = () => {
        if (!this.ctx || this.ctx.state !== 'running' || !this.musicPlaying || this.muted) return;
        const notes = phrases[this.chordStep % phrases.length];
        this.chordStep++;
        const now = this.ctx.currentTime + 0.05;

        // Warm sustained bass root
        this.triggerPianoNote(notes[0], now, 0.09, 4.6);

        // Gentle staggered upper arpeggio
        notes.slice(1).forEach((freq, i) => {
          const drift = (Math.random() - 0.5) * 0.08;
          const offset = 0.52 + i * 0.68 + drift;
          const vel = 0.058 + Math.random() * 0.025;
          this.triggerPianoNote(freq, now + offset, vel, 3.6);
        });

        // Occasional delicate high melody echo
        if (Math.random() > 0.35) {
          const top = notes[2 + Math.floor(Math.random() * (notes.length - 2))] * 2;
          this.triggerPianoNote(top, now + 3.25 + Math.random() * 0.25, 0.042, 3.2);
        }
      };

      playPhrase();
      this.musicTimer = window.setInterval(playPhrase, 4900);
    } else if (track === 'pad') {
      // Weightless breathing woodland synth pad (C4-rooted warm fifths & ninths)
      const freqs = [130.81, 196.0, 246.94, 293.66, 329.63];
      const now = ctx.currentTime;
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.09; // ~11s slow breathing swell
      lfo.start(now);
      this.padLfo = lfo;

      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const lfoDepth = ctx.createGain();

        osc.type = idx < 2 ? 'sine' : 'triangle';
        osc.frequency.value = freq;
        osc.detune.value = (idx - 2) * 3.5;

        const baseLevel = idx === 0 ? 0.07 : idx === 1 ? 0.055 : 0.024;
        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.exponentialRampToValueAtTime(baseLevel, now + 2.4);

        lfoDepth.gain.value = baseLevel * 0.32;
        lfo.connect(lfoDepth);
        lfoDepth.connect(gain.gain);

        osc.connect(gain);
        gain.connect(bus);
        osc.start(now);
        this.padOscs.push({ osc, gain });
      });

      // Slowly shift harmony every 12 seconds
      const harmonicShifts = [
        [130.81, 196.0, 246.94, 293.66, 329.63], // Cmaj9
        [110.0, 164.81, 196.0, 246.94, 329.63], // Am9
        [174.61, 220.0, 261.63, 329.63, 392.0], // Fmaj9
        [146.83, 220.0, 261.63, 293.66, 349.23], // Dm7
      ];
      this.musicTimer = window.setInterval(() => {
        if (!this.ctx || !this.musicPlaying) return;
        this.chordStep++;
        const nextChord = harmonicShifts[this.chordStep % harmonicShifts.length];
        const t = this.ctx.currentTime;
        this.padOscs.forEach((voice, i) => {
          voice.osc.frequency.setTargetAtTime(nextChord[i], t, 2.2);
        });
      }, 11500);
    } else if (track === 'chimes') {
      // Soft pentatonic woodland chimes spaced organically
      const scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99];
      const playCluster = () => {
        if (!this.ctx || this.ctx.state !== 'running' || !this.musicPlaying || this.muted) return;
        const now = this.ctx.currentTime + 0.05;
        const count = Math.random() > 0.55 ? 2 : 1;
        for (let i = 0; i < count; i++) {
          const note = scale[Math.floor(Math.random() * scale.length)];
          this.triggerChimeNote(note, now + i * (0.45 + Math.random() * 0.55), 0.048 + Math.random() * 0.022);
        }
        // Subtle warm low pedal tone occasionally
        if (Math.random() > 0.5) {
          this.triggerPianoNote(130.81, now, 0.042, 4.8);
        }
      };

      playCluster();
      this.musicTimer = window.setInterval(playCluster, 2100);
    }
  }

  public unlockAndSync(levels: SoundLevels, muted: boolean): void {
    this.currentLevels = levels;
    this.muted = muted;

    const anyActive = levels.rain > 0 || levels.lofi > 0 || levels.cafe > 0 || (this.musicPlaying && this.currentTrack !== 'off');
    if (!anyActive && !this.initialized) return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended' && anyActive && !muted) {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const ramp = 0.08;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, now, ramp);
    }
    if (this.rainGain) {
      this.rainGain.gain.setTargetAtTime((levels.rain / 100) * 0.65, now, ramp);
    }
    if (this.lofiGain) {
      this.lofiGain.gain.setTargetAtTime((levels.lofi / 100) * 0.72, now, ramp);
    }
    if (this.cafeGain) {
      this.cafeGain.gain.setTargetAtTime((levels.cafe / 100) * 0.75, now, ramp);
    }
    if (this.musicGain) {
      const target = this.musicPlaying && this.currentTrack !== 'off' ? this.musicVolume * 0.92 : 0;
      this.musicGain.gain.setTargetAtTime(target, now, 0.35);
    }
  }

  public syncFocusMusic(track: FocusMusicTrack, volumePct: number, playing: boolean, muted: boolean): void {
    const trackChanged = track !== this.currentTrack;
    const wasPlaying = this.musicPlaying;

    this.currentTrack = track;
    this.musicVolume = Math.max(0, Math.min(1, volumePct / 100));
    this.musicPlaying = playing;
    this.muted = muted;

    if (!playing && !this.initialized) return;
    if (track === 'off' && !this.initialized) return;

    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended' && playing && track !== 'off' && !muted) {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    if (this.masterGain) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.85, now, 0.08);
    }
    if (this.musicWetGain) {
      this.musicWetGain.gain.setTargetAtTime(track === 'chimes' ? 0.62 : track === 'pad' ? 0.56 : 0.44, now, 0.2);
    }
    if (this.musicGain) {
      const target = playing && track !== 'off' ? this.musicVolume * 0.92 : 0;
      this.musicGain.gain.setTargetAtTime(target, now, playing ? 0.35 : 0.42);
    }

    if (playing && track !== 'off') {
      if (trackChanged || !wasPlaying || this.musicTimer === null) {
        this.startMusicScheduler(track);
      }
    } else {
      this.stopMusicScheduler();
    }
  }

  public playCompletionChime(muted: boolean): void {
    if (muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = now + idx * 0.16;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.08, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
      osc.connect(gain);
      gain.connect(this.reverbNode ?? ctx.destination);
      osc.start(t);
      osc.stop(t + 1.9);
    });
  }

  public dispose(): void {
    if (this.lofiTimer !== null) {
      window.clearInterval(this.lofiTimer);
      this.lofiTimer = null;
    }
    if (this.cafeClinkTimer !== null) {
      window.clearInterval(this.cafeClinkTimer);
      this.cafeClinkTimer = null;
    }
    this.stopMusicScheduler();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.initialized = false;
  }
}

export const ambientAudio = new AmbientAudioEngine();
