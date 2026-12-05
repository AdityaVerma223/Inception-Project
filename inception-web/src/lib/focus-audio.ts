/**
 * src/lib/focus-audio.ts
 * ============================================================================
 * Generative Studio Focus Soundscape Engine (Zero external audio files needed)
 * Uses Web Audio API nodes + AnalyserNode so LiquidGlassOrb reacts in real time.
 * ============================================================================
 */

export type FocusTrackId = 'rain' | 'lofi' | 'brown' | 'gamma' | 'library' | 'ocean';

export interface FocusAudioEngine {
  start: (track: FocusTrackId, volume: number) => void;
  stop: () => void;
  setTrack: (track: FocusTrackId) => void;
  setVolume: (volume: number) => void;
  getAudioLevel: () => number;
  playChime: () => void;
  isPlaying: () => boolean;
}

class WebAudioFocusEngine implements FocusAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqBins: Uint8Array<ArrayBuffer> | null = null;
  private cleanups: Array<() => void> = [];
  private playing = false;
  private currentTrack: FocusTrackId = 'lofi';
  private volume = 0.55;
  private stopTimer: number | null = null;

  private ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.smoothingTimeConstant = 0.82;
      this.freqBins = new Uint8Array(new ArrayBuffer(this.analyser.frequencyBinCount));

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private clearNodes() {
    for (const fn of this.cleanups) {
      try {
        fn();
      } catch {}
    }
    this.cleanups = [];
  }

  private createNoiseBuffer(ctx: AudioContext, type: 'pink' | 'brown', seconds = 4): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0, lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        if (type === 'brown') {
          lastOut = (lastOut + 0.02 * white) / 1.02;
          data[i] = lastOut * 3.4;
        } else {
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
          b6 = white * 0.115926;
        }
      }
    }
    return buffer;
  }

  private buildTrack(ctx: AudioContext, dest: AudioNode, track: FocusTrackId) {
    this.clearNodes();

    if (track === 'brown') {
      const src = ctx.createBufferSource();
      src.buffer = this.createNoiseBuffer(ctx, 'brown', 5);
      src.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 340;
      src.connect(lp).connect(dest);
      src.start();
      this.cleanups.push(() => { src.stop(); src.disconnect(); lp.disconnect(); });
      return;
    }

    if (track === 'rain') {
      const baseSrc = ctx.createBufferSource();
      baseSrc.buffer = this.createNoiseBuffer(ctx, 'pink', 5);
      baseSrc.loop = true;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1350;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 750;
      bp.Q.value = 0.55;
      const g = ctx.createGain();
      g.gain.value = 0.72;
      baseSrc.connect(lp).connect(bp).connect(g).connect(dest);
      baseSrc.start();

      // Gentle slow wind swell LFO
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.09;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain).connect(lp.frequency);
      lfo.start();

      this.cleanups.push(() => {
        baseSrc.stop(); lfo.stop();
        baseSrc.disconnect(); lfo.disconnect(); lp.disconnect(); bp.disconnect(); g.disconnect();
      });
      return;
    }

    if (track === 'gamma') {
      // Subtle 40Hz stereo binaural beat over warm pink noise cushion
      const noise = ctx.createBufferSource();
      noise.buffer = this.createNoiseBuffer(ctx, 'brown', 4);
      noise.loop = true;
      const nLp = ctx.createBiquadFilter();
      nLp.type = 'lowpass';
      nLp.frequency.value = 260;
      const nGain = ctx.createGain();
      nGain.gain.value = 0.35;
      noise.connect(nLp).connect(nGain).connect(dest);
      noise.start();

      const merger = ctx.createChannelMerger(2);
      const leftOsc = ctx.createOscillator();
      const rightOsc = ctx.createOscillator();
      leftOsc.type = 'sine';
      rightOsc.type = 'sine';
      leftOsc.frequency.value = 200;
      rightOsc.frequency.value = 240; // 40Hz Gamma differential

      const toneGain = ctx.createGain();
      toneGain.gain.value = 0.14;
      leftOsc.connect(merger, 0, 0);
      rightOsc.connect(merger, 0, 1);
      merger.connect(toneGain).connect(dest);
      leftOsc.start();
      rightOsc.start();

      this.cleanups.push(() => {
        noise.stop(); leftOsc.stop(); rightOsc.stop();
        noise.disconnect(); leftOsc.disconnect(); rightOsc.disconnect();
        merger.disconnect(); toneGain.disconnect(); nLp.disconnect(); nGain.disconnect();
      });
      return;
    }

    if (track === 'library') {
      // Quiet Night Library: soft night-air breeze + irregular detuned crickets + rare distant owl
      let active = true;
      const timers = new Set<number>();
      const activeNodes = new Set<AudioNode>();

      // 1. Soft low night-air bed (brown noise low-passed ~340 Hz with slow 16s volume swell)
      const airSrc = ctx.createBufferSource();
      airSrc.buffer = this.createNoiseBuffer(ctx, 'brown', 6);
      airSrc.loop = true;
      const airLp = ctx.createBiquadFilter();
      airLp.type = 'lowpass';
      airLp.frequency.value = 340;
      const airGain = ctx.createGain();
      airGain.gain.value = 0.24;

      const breezeLfo = ctx.createOscillator();
      breezeLfo.type = 'sine';
      breezeLfo.frequency.value = 0.0625; // ~16s cycle
      const breezeDepth = ctx.createGain();
      breezeDepth.gain.value = 0.095;
      breezeLfo.connect(breezeDepth).connect(airGain.gain);

      airSrc.connect(airLp).connect(airGain).connect(dest);
      airSrc.start();
      breezeLfo.start();

      // Gentle bus for natural creatures so nothing ever clips
      const cricketLp = ctx.createBiquadFilter();
      cricketLp.type = 'lowpass';
      cricketLp.frequency.value = 5600;
      const creatureBus = ctx.createGain();
      creatureBus.gain.value = 0.85;
      cricketLp.connect(creatureBus).connect(dest);

      // 2. Irregular slightly-detuned crickets (3 voices around 4.1–4.9 kHz)
      const voiceBaseFreqs = [4180, 4540, 4890];
      const triggerChirpGroup = (baseFreq: number, level: number) => {
        if (!active || !this.playing) return;
        const pulses = Math.random() < 0.45 ? 2 : 3;
        const pulseRateHz = 28 + Math.random() * 10; // ~28–38 Hz modulation
        const period = 1 / pulseRateHz;
        const pulseLen = period * 0.64;
        const startAt = ctx.currentTime + 0.015;
        const pitch = baseFreq + (Math.random() - 0.5) * 70;

        for (let p = 0; p < pulses; p++) {
          const t0 = startAt + p * period;
          const osc = ctx.createOscillator();
          const env = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(pitch, t0);
          env.gain.setValueAtTime(0.0001, t0);
          env.gain.linearRampToValueAtTime(level, t0 + pulseLen * 0.25);
          env.gain.exponentialRampToValueAtTime(0.0001, t0 + pulseLen);

          osc.connect(env).connect(cricketLp);
          activeNodes.add(osc);
          osc.onended = () => {
            activeNodes.delete(osc);
            try {
              osc.disconnect();
              env.disconnect();
            } catch {}
          };
          osc.start(t0);
          osc.stop(t0 + pulseLen + 0.01);
        }
      };

      voiceBaseFreqs.forEach((baseFreq, voiceIdx) => {
        const level = 0.013 + voiceIdx * 0.0025;
        const loopVoice = () => {
          if (!active) return;
          triggerChirpGroup(baseFreq, level);
          // Irregular interval + occasional natural pause so voices never feel looped
          const longRest = Math.random() < 0.22 ? 1400 + Math.random() * 1800 : 0;
          const nextDelay = 680 + Math.random() * 1950 + longRest;
          const tid = window.setTimeout(() => {
            timers.delete(tid);
            loopVoice();
          }, nextDelay);
          timers.add(tid);
        };
        const initialDelay = 350 + voiceIdx * 620 + Math.random() * 900;
        const initTid = window.setTimeout(() => {
          timers.delete(initTid);
          loopVoice();
        }, initialDelay);
        timers.add(initTid);
      });

      // 3. Rare quiet distant owl two-note hoot (every 40–90 seconds)
      const owlFilter = ctx.createBiquadFilter();
      owlFilter.type = 'lowpass';
      owlFilter.frequency.value = 580;
      owlFilter.connect(creatureBus);

      const triggerOwl = () => {
        if (!active || !this.playing) return;
        const t0 = ctx.currentTime + 0.03;

        const playNote = (start: number, dur: number, fStart: number, fEnd: number, amp: number) => {
          const osc = ctx.createOscillator();
          const env = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(fStart, start);
          osc.frequency.exponentialRampToValueAtTime(fEnd, start + dur);
          env.gain.setValueAtTime(0.0001, start);
          env.gain.linearRampToValueAtTime(amp, start + 0.09);
          env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
          osc.connect(env).connect(owlFilter);
          activeNodes.add(osc);
          osc.onended = () => {
            activeNodes.delete(osc);
            try {
              osc.disconnect();
              env.disconnect();
            } catch {}
          };
          osc.start(start);
          osc.stop(start + dur + 0.02);
        };

        playNote(t0, 0.28, 365, 355, 0.022);
        playNote(t0 + 0.44, 0.58, 322, 296, 0.026);
      };

      const scheduleOwl = (delayMs: number) => {
        if (!active) return;
        const tid = window.setTimeout(() => {
          timers.delete(tid);
          if (!active) return;
          triggerOwl();
          scheduleOwl(40000 + Math.random() * 50000);
        }, delayMs);
        timers.add(tid);
      };
      scheduleOwl(25000 + Math.random() * 25000);

      this.cleanups.push(() => {
        active = false;
        timers.forEach((tid) => window.clearTimeout(tid));
        timers.clear();
        activeNodes.forEach((node) => {
          try {
            if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
              (node as OscillatorNode).stop();
            }
            node.disconnect();
          } catch {}
        });
        activeNodes.clear();
        try {
          airSrc.stop();
          breezeLfo.stop();
        } catch {}
        airSrc.disconnect();
        breezeLfo.disconnect();
        breezeDepth.disconnect();
        airLp.disconnect();
        airGain.disconnect();
        cricketLp.disconnect();
        owlFilter.disconnect();
        creatureBus.disconnect();
      });
      return;
    }

    if (track === 'ocean') {
      // Ocean Waves: slow ~9s rolling surf with gentle brightening / foam hiss at peak
      const surfSrc = ctx.createBufferSource();
      surfSrc.buffer = this.createNoiseBuffer(ctx, 'brown', 6);
      surfSrc.loop = true;

      const surfLp = ctx.createBiquadFilter();
      surfLp.type = 'lowpass';
      surfLp.frequency.value = 390;

      const surfGain = ctx.createGain();
      surfGain.gain.value = 0.31;

      const foamSrc = ctx.createBufferSource();
      foamSrc.buffer = this.createNoiseBuffer(ctx, 'pink', 6);
      foamSrc.loop = true;

      const foamBp = ctx.createBiquadFilter();
      foamBp.type = 'bandpass';
      foamBp.frequency.value = 1850;
      foamBp.Q.value = 0.55;

      const foamLp = ctx.createBiquadFilter();
      foamLp.type = 'lowpass';
      foamLp.frequency.value = 3400;

      const foamGain = ctx.createGain();
      foamGain.gain.value = 0;

      // 9-second wave LFO (~0.111 Hz) driving volume, brightness, and peak foam
      const waveLfo = ctx.createOscillator();
      waveLfo.type = 'sine';
      waveLfo.frequency.value = 0.111;

      const surfVolDepth = ctx.createGain();
      surfVolDepth.gain.value = 0.21; // 0.10 trough -> 0.52 crest

      const surfFilterDepth = ctx.createGain();
      surfFilterDepth.gain.value = 250; // 140 Hz -> 640 Hz

      // Curve wave LFO so foam only blooms gently near wave crest (y > 0)
      const foamShaper = ctx.createWaveShaper();
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = (i / 255) * 2 - 1; // -1..1
        const crest = Math.max(0, x);
        curve[i] = Math.pow(crest, 2.0) * 0.15;
      }
      foamShaper.curve = curve;

      waveLfo.connect(surfVolDepth).connect(surfGain.gain);
      waveLfo.connect(surfFilterDepth).connect(surfLp.frequency);
      waveLfo.connect(foamShaper).connect(foamGain.gain);

      surfSrc.connect(surfLp).connect(surfGain).connect(dest);
      foamSrc.connect(foamBp).connect(foamLp).connect(foamGain).connect(dest);

      surfSrc.start();
      foamSrc.start();
      waveLfo.start();

      this.cleanups.push(() => {
        try {
          surfSrc.stop();
          foamSrc.stop();
          waveLfo.stop();
        } catch {}
        surfSrc.disconnect();
        foamSrc.disconnect();
        waveLfo.disconnect();
        surfVolDepth.disconnect();
        surfFilterDepth.disconnect();
        foamShaper.disconnect();
        surfLp.disconnect();
        surfGain.disconnect();
        foamBp.disconnect();
        foamLp.disconnect();
        foamGain.disconnect();
      });
      return;
    }

    // Default: Lo-Fi Warm Ambient Chords (Dm9 -> G13 -> Cmaj9 -> Am7 cycle)
    const vinyl = ctx.createBufferSource();
    vinyl.buffer = this.createNoiseBuffer(ctx, 'pink', 4);
    vinyl.loop = true;
    const vinylLp = ctx.createBiquadFilter();
    vinylLp.type = 'lowpass';
    vinylLp.frequency.value = 420;
    const vinylGain = ctx.createGain();
    vinylGain.gain.value = 0.16;
    vinyl.connect(vinylLp).connect(vinylGain).connect(dest);
    vinyl.start();

    const chords = [
      [146.83, 174.61, 220.0, 261.63, 329.63], // Dm9
      [196.0, 246.94, 293.66, 349.23, 440.0], // G13
      [130.81, 164.81, 196.0, 246.94, 293.66], // Cmaj9
      [110.0, 164.81, 196.0, 261.63, 329.63], // Am7
    ];

    const oscs: OscillatorNode[] = [];
    const padLp = ctx.createBiquadFilter();
    padLp.type = 'lowpass';
    padLp.frequency.value = 680;
    const padGain = ctx.createGain();
    padGain.gain.value = 0.08;
    padLp.connect(padGain).connect(dest);

    for (let i = 0; i < 5; i++) {
      const osc = ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.value = chords[0][i];
      osc.connect(padLp);
      osc.start();
      oscs.push(osc);
    }

    let step = 0;
    const chordTimer = window.setInterval(() => {
      step = (step + 1) % chords.length;
      const now = ctx.currentTime;
      const chord = chords[step];
      oscs.forEach((osc, i) => {
        osc.frequency.setTargetAtTime(chord[i], now, 0.35);
      });
    }, 4500);

    this.cleanups.push(() => {
      window.clearInterval(chordTimer);
      vinyl.stop();
      vinyl.disconnect();
      vinylLp.disconnect();
      vinylGain.disconnect();
      oscs.forEach((o) => { o.stop(); o.disconnect(); });
      padLp.disconnect();
      padGain.disconnect();
    });
  }

  start(track: FocusTrackId, volume: number) {
    if (this.stopTimer !== null) {
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }
    this.currentTrack = track;
    this.volume = volume;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    this.playing = true;
    this.buildTrack(ctx, this.masterGain, track);
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(Math.max(0.001, volume * 0.75), now + 0.5);
  }

  stop() {
    this.playing = false;
    if (this.stopTimer !== null) {
      window.clearTimeout(this.stopTimer);
      this.stopTimer = null;
    }
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0, now + 0.5);
    this.stopTimer = window.setTimeout(() => {
      this.stopTimer = null;
      if (!this.playing) this.clearNodes();
    }, 540);
  }

  setTrack(track: FocusTrackId) {
    this.currentTrack = track;
    if (this.playing && this.ctx && this.masterGain) {
      if (this.stopTimer !== null) {
        window.clearTimeout(this.stopTimer);
        this.stopTimer = null;
      }
      this.buildTrack(this.ctx, this.masterGain, track);
    }
  }

  setVolume(volume: number) {
    this.volume = volume;
    if (this.playing && this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(Math.max(0.001, volume * 0.75), this.ctx.currentTime, 0.08);
    }
  }

  getAudioLevel() {
    if (!this.playing || !this.analyser || !this.freqBins) return 0;
    this.analyser.getByteFrequencyData(this.freqBins);
    let sum = 0;
    const count = Math.min(24, this.freqBins.length);
    for (let i = 0; i < count; i++) sum += this.freqBins[i];
    const avg = sum / (count * 255);
    return Math.min(1, avg * 2.4);
  }

  playChime() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const notes = [523.25, 659.25, 783.99]; // C5 major triad gentle bell
    const now = ctx.currentTime;
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t0 = now + idx * 0.14;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(0.09, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.5);
      osc.connect(g).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 1.55);
    });
  }

  isPlaying() {
    return this.playing;
  }
}

export const focusAudio = new WebAudioFocusEngine();
