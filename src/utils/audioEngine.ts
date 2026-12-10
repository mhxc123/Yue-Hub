// Pure Web Audio API Engine: Game SFX + Ambient White Noise Mixer + Built-in Lo-Fi Synth
class AudioEngine {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private ambientNodes: Map<string, { gain: GainNode; stop: () => void }> = new Map();
  private synthTimer: number | null = null;
  private synthGain: GainNode | null = null;
  private sfxEnabled = true;

  public getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 128;
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public getAnalyser(): AnalyserNode | null {
    return this.analyser;
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public playSfx(type: 'click' | 'pop' | 'score' | 'win' | 'gameover' | 'move') {
    if (!this.sfxEnabled) return;
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;
      if (type === 'click') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.05);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.06);
      } else if (type === 'move') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(320, now);
        osc.frequency.exponentialRampToValueAtTime(440, now + 0.04);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (type === 'pop') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, now);
        osc.frequency.exponentialRampToValueAtTime(750, now + 0.08);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.1);
      } else if (type === 'score') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.setValueAtTime(659.25, now + 0.06);
        osc.frequency.setValueAtTime(783.99, now + 0.12);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now);
        osc.stop(now + 0.23);
      } else if (type === 'win') {
        osc.type = 'triangle';
        [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
          osc.frequency.setValueAtTime(freq, now + i * 0.08);
        });
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.start(now);
        osc.stop(now + 0.46);
      } else if (type === 'gameover') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(90, now + 0.35);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc.start(now);
        osc.stop(now + 0.38);
      }
    } catch {
      // Ignore audio errors when autoplay blocked
    }
  }

  private createNoiseBuffer(ctx: AudioContext, type: 'white' | 'pink' | 'brown'): AudioBuffer {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    if (type === 'white') {
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    } else if (type === 'pink') {
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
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
    } else {
      let lastOut = 0.0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.02 * white) / 1.02;
        lastOut = data[i];
        data[i] *= 2.5;
      }
    }
    return buffer;
  }

  public setAmbientChannel(id: 'rain' | 'ocean' | 'wind' | 'fire' | 'cafe', volume: number) {
    if (volume <= 0.005) {
      const existing = this.ambientNodes.get(id);
      if (existing) {
        existing.stop();
        this.ambientNodes.delete(id);
      }
      return;
    }

    const existing = this.ambientNodes.get(id);
    if (existing) {
      const ctx = this.getContext();
      existing.gain.gain.setTargetAtTime(volume * 0.45, ctx.currentTime, 0.1);
      return;
    }

    const ctx = this.getContext();
    const src = ctx.createBufferSource();
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();
    gain.gain.value = volume * 0.45;

    let lfo: OscillatorNode | null = null;

    if (id === 'rain') {
      src.buffer = this.createNoiseBuffer(ctx, 'pink');
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      filter.Q.value = 0.6;
    } else if (id === 'ocean') {
      src.buffer = this.createNoiseBuffer(ctx, 'brown');
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
    } else if (id === 'wind') {
      src.buffer = this.createNoiseBuffer(ctx, 'pink');
      filter.type = 'bandpass';
      filter.frequency.value = 500;
      filter.Q.value = 2.5;
      lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.22;
      lfoGain.gain.value = 240;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();
    } else if (id === 'fire') {
      src.buffer = this.createNoiseBuffer(ctx, 'brown');
      filter.type = 'lowpass';
      filter.frequency.value = 650;
    } else {
      // cafe murmur
      src.buffer = this.createNoiseBuffer(ctx, 'pink');
      filter.type = 'lowpass';
      filter.frequency.value = 800;
    }

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start();

    this.ambientNodes.set(id, {
      gain,
      stop: () => {
        try {
          src.stop();
          lfo?.stop();
          src.disconnect();
          filter.disconnect();
          gain.disconnect();
        } catch {
          // ignore
        }
      },
    });
  }

  public stopAllAmbient() {
    this.ambientNodes.forEach((n) => n.stop());
    this.ambientNodes.clear();
  }

  // Procedural relaxing synth music so the player works immediately offline
  public startSynthTrack(preset: 'lofi' | 'starlight' | 'chiptune' | 'piano', volume = 0.5) {
    this.stopSynthTrack();
    const ctx = this.getContext();
    const master = ctx.createGain();
    master.gain.value = volume * 0.25;
    if (this.analyser) {
      master.connect(this.analyser);
    } else {
      master.connect(ctx.destination);
    }
    this.synthGain = master;

    const scales: Record<typeof preset, { chords: number[][]; tempo: number; wave: OscillatorType }> = {
      lofi: {
        chords: [
          [261.63, 329.63, 392.0, 493.88], // Cmaj7
          [220.0, 261.63, 329.63, 392.0],  // Am7
          [174.61, 220.0, 261.63, 329.63], // Fmaj7
          [196.0, 246.94, 293.66, 392.0],  // G6
        ],
        tempo: 1800,
        wave: 'triangle',
      },
      starlight: {
        chords: [
          [293.66, 369.99, 440.0, 554.37], // Dmaj7
          [246.94, 293.66, 369.99, 440.0], // Bm7
          [196.0, 246.94, 293.66, 369.99], // Gmaj7
          [220.0, 277.18, 329.63, 440.0],  // A
        ],
        tempo: 1600,
        wave: 'sine',
      },
      chiptune: {
        chords: [
          [261.63, 329.63, 392.0, 523.25],
          [196.0, 246.94, 293.66, 392.0],
          [220.0, 261.63, 329.63, 440.0],
          [174.61, 220.0, 261.63, 349.23],
        ],
        tempo: 700,
        wave: 'square',
      },
      piano: {
        chords: [
          [261.63, 329.63, 392.0],
          [293.66, 349.23, 440.0],
          [246.94, 293.66, 392.0],
          [261.63, 329.63, 523.25],
        ],
        tempo: 1400,
        wave: 'sine',
      },
    };

    const config = scales[preset];
    let step = 0;

    const playStep = () => {
      if (!this.synthGain) return;
      const now = ctx.currentTime;
      const chord = config.chords[step % config.chords.length];
      chord.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = preset === 'chiptune' ? 1600 : 1200;

        osc.type = config.wave;
        const startOffset = preset === 'piano' || preset === 'starlight' ? idx * 0.14 : idx * 0.04;
        osc.frequency.setValueAtTime(freq, now + startOffset);

        const dur = config.tempo / 1000;
        noteGain.gain.setValueAtTime(0.001, now + startOffset);
        noteGain.gain.linearRampToValueAtTime(preset === 'chiptune' ? 0.12 : 0.22, now + startOffset + 0.08);
        noteGain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + dur * 0.95);

        osc.connect(filter);
        filter.connect(noteGain);
        noteGain.connect(this.synthGain!);

        osc.start(now + startOffset);
        osc.stop(now + startOffset + dur);
      });
      step++;
    };

    playStep();
    this.synthTimer = window.setInterval(playStep, config.tempo);
  }

  public setSynthVolume(volume: number) {
    if (this.synthGain && this.ctx) {
      this.synthGain.gain.setTargetAtTime(volume * 0.25, this.ctx.currentTime, 0.05);
    }
  }

  public stopSynthTrack() {
    if (this.synthTimer !== null) {
      clearInterval(this.synthTimer);
      this.synthTimer = null;
    }
    if (this.synthGain) {
      try {
        this.synthGain.disconnect();
      } catch {
        // ignore
      }
      this.synthGain = null;
    }
  }
}

export const audioEngine = new AudioEngine();
