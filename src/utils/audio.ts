import { ArrowSoundType } from '../types';

// Web Audio API sound synthesizer - zero external asset dependencies
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtxClass) {
      audioCtx = new AudioCtxClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export interface ArrowSoundOption {
  id: ArrowSoundType;
  name: string;
  hindiName: string;
  icon: string;
  description: string;
}

export const ARROW_SOUND_OPTIONS: ArrowSoundOption[] = [
  { id: 'slither', name: 'Snake Slither', hindiName: 'सांप की सरसराहट', icon: '🐍', description: 'प्राकृतिक रेंगने की सरसराहट' },
  { id: 'whoosh', name: 'Wind Whoosh', hindiName: 'हवाई वूश', icon: '💨', description: 'तेज हवा का झोंका' },
  { id: 'laser', name: 'Laser Beam', hindiName: 'लेजर बीम', icon: '⚡', description: 'आधुनिक साइंस-फाई लेजर' },
  { id: 'woodpop', name: 'Wood Knock', hindiName: 'लकड़ी की खटखट', icon: '🪵', description: 'कुरकुरा लकड़ी का पॉप' },
  { id: 'bubble', name: 'Water Bubble', hindiName: 'पानी का बुलबुला', icon: '🫧', description: 'हल्का बुलबुला फूटने की आवाज' },
  { id: 'metal', name: 'Metal Chime', hindiName: 'धातु की खनक', icon: '🔔', description: 'घंटी जैसी खनकती आवाज' },
  { id: 'spring', name: 'Spring Boing', hindiName: 'कार्टून स्प्रिंग', icon: '🌀', description: 'मजेदार स्प्रिंग उछाल' },
  { id: 'zap', name: 'Electric Zap', hindiName: 'बिजली का झटका', icon: '🔌', description: 'हाई-वोल्टेज स्पार्क' },
  { id: 'slash', name: 'Blade Slash', hindiName: 'तलवार की धार', icon: '⚔️', description: 'तेज तलवार का वार' },
  { id: 'retro', name: '8-Bit Arcade', hindiName: '8-बिट गेम', icon: '🕹️', description: 'रेट्रो वीडियो गेम बीप' },
];

export const SoundEngine = {
  // Master dispatcher for the 10 customizable arrow escape sounds
  playArrowSound(soundType: ArrowSoundType = 'slither', enabled = true) {
    if (!enabled) return;
    switch (soundType) {
      case 'slither':
        this.playSnakeSlither(enabled);
        break;
      case 'whoosh':
        this.playWhoosh(enabled);
        break;
      case 'laser':
        this.playLaser(enabled);
        break;
      case 'woodpop':
        this.playWoodPop(enabled);
        break;
      case 'bubble':
        this.playBubble(enabled);
        break;
      case 'metal':
        this.playMetal(enabled);
        break;
      case 'spring':
        this.playSpring(enabled);
        break;
      case 'zap':
        this.playZap(enabled);
        break;
      case 'slash':
        this.playSlash(enabled);
        break;
      case 'retro':
        this.playRetro(enabled);
        break;
      default:
        this.playSnakeSlither(enabled);
    }
  },

  // 1. Realistic snake slithering sibilance + rhythmic hiss whoosh
  playSnakeSlither(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;

      // Filtered white noise for the rustling/slithering scale sound
      const bufferSize = Math.floor(ctx.sampleRate * 0.38);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = ctx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(3400, now);
      bandpass.frequency.exponentialRampToValueAtTime(4600, now + 0.12);
      bandpass.frequency.exponentialRampToValueAtTime(2000, now + 0.35);
      bandpass.Q.setValueAtTime(3.0, now);

      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.2, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

      whiteNoise.connect(bandpass);
      bandpass.connect(noiseGain);
      noiseGain.connect(ctx.destination);

      whiteNoise.start(now);
      whiteNoise.stop(now + 0.37);

      // Smooth gliding tone for the slithering body motion
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(540, now + 0.14);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.35);

      oscGain.gain.setValueAtTime(0.14, now);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

      osc.connect(oscGain);
      oscGain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.37);
    } catch {
      // Audio fallback
    }
  },

  // 2. Aerodynamic wind whoosh
  playWhoosh(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      // Bandpass noise sweep
      const bufferSize = Math.floor(ctx.sampleRate * 0.3);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(450, now);
      filter.frequency.exponentialRampToValueAtTime(1800, now + 0.12);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.28);
      filter.Q.setValueAtTime(2.2, now);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.26, now + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.29);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      noise.start(now);
      noise.stop(now + 0.3);
    } catch {
      // Fallback
    }
  },

  // 3. Sci-Fi Laser Blaster
  playLaser(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1150, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.15);

      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.17);
    } catch {
      // Fallback
    }
  },

  // 4. Wood Knock (Crisp hollow marimba / woodblock)
  playWoodPop(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(840, now);
      osc.frequency.exponentialRampToValueAtTime(310, now + 0.07);

      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.09);
    } catch {
      // Fallback
    }
  },

  // 5. Water Bubble Plop
  playBubble(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(960, now + 0.11);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.14);
    } catch {
      // Fallback
    }
  },

  // 6. Metallic Chime / Clink
  playMetal(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      [2150, 3280].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.16 / (idx + 1), now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.27);
      });
    } catch {
      // Fallback
    }
  },

  // 7. Cartoon Spring Boing
  playSpring(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      // Modulated frequency simulating a spring twang
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(230, now);
      osc.frequency.linearRampToValueAtTime(420, now + 0.08);
      osc.frequency.linearRampToValueAtTime(260, now + 0.16);
      osc.frequency.linearRampToValueAtTime(320, now + 0.24);

      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.29);
    } catch {
      // Fallback
    }
  },

  // 8. Electric Zap / Plasma Spark
  playZap(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(1450, now);
      osc.frequency.exponentialRampToValueAtTime(95, now + 0.12);

      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.14);
    } catch {
      // Fallback
    }
  },

  // 9. Blade Slash
  playSlash(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const bufferSize = Math.floor(ctx.sampleRate * 0.18);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = noiseBuffer;

      const highpass = ctx.createBiquadFilter();
      highpass.type = 'highpass';
      highpass.frequency.setValueAtTime(2600, now);
      highpass.frequency.exponentialRampToValueAtTime(1200, now + 0.15);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      noise.connect(highpass);
      highpass.connect(gain);
      gain.connect(ctx.destination);

      noise.start(now);
      noise.stop(now + 0.17);
    } catch {
      // Fallback
    }
  },

  // 10. 8-Bit Arcade Jump / Bleep
  playRetro(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;
      const now = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(880, now + 0.06);

      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.16);
    } catch {
      // Fallback
    }
  },

  // Snake bumps into obstacle: cartoon squeak / boing / ouch
  playSnakeBump(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;

      // Cartoon spring boing / squeak
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(480, now);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.08);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.18);

      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.23);

      // Sub thud
      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = 'sine';
      subOsc.frequency.setValueAtTime(120, now);
      subOsc.frequency.exponentialRampToValueAtTime(40, now + 0.12);

      subGain.gain.setValueAtTime(0.4, now);
      subGain.gain.exponentialRampToValueAtTime(0.01, now + 0.14);

      subOsc.connect(subGain);
      subGain.connect(ctx.destination);

      subOsc.start(now);
      subOsc.stop(now + 0.15);
    } catch {
      // Fallback
    }
  },

  playBump(enabled = true) {
    this.playSnakeBump(enabled);
  },

  playHeartBreak(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.25);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.3);
    } catch {
      // Fallback
    }
  },

  playCut(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      // Snip snap double click
      [0, 0.06].forEach((delay) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1200, now + delay);
        osc.frequency.exponentialRampToValueAtTime(2400, now + delay + 0.04);

        gain.gain.setValueAtTime(0.2, now + delay);
        gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.045);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + delay);
        osc.stop(now + delay + 0.05);
      });
    } catch {
      // Fallback
    }
  },

  playHint(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);

        gain.gain.setValueAtTime(0.18, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.15);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.16);
      });
    } catch {
      // Fallback
    }
  },

  playWin(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      // Celebratory fanfare: C4, G4, C5, E5, G5
      const fanfare = [
        { f: 261.63, t: 0, d: 0.12 },
        { f: 392.00, t: 0.12, d: 0.12 },
        { f: 523.25, t: 0.24, d: 0.15 },
        { f: 659.25, t: 0.39, d: 0.18 },
        { f: 783.99, t: 0.57, d: 0.45 },
      ];

      fanfare.forEach((n) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(n.f, now + n.t);

        gain.gain.setValueAtTime(0.25, now + n.t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.d);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.02);
      });
    } catch {
      // Fallback
    }
  },

  playBirdChirp(enabled = true) {
    if (!enabled) return;
    try {
      const ctx = getAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      // Peacock / bird pleasant trill
      [0, 0.12, 0.24].forEach((t, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        const startF = 1800 + idx * 300;
        osc.frequency.setValueAtTime(startF, now + t);
        osc.frequency.linearRampToValueAtTime(startF + 600, now + t + 0.05);
        osc.frequency.exponentialRampToValueAtTime(startF - 200, now + t + 0.1);

        gain.gain.setValueAtTime(0.15, now + t);
        gain.gain.exponentialRampToValueAtTime(0.001, now + t + 0.1);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + t);
        osc.stop(now + t + 0.11);
      });
    } catch {
      // Fallback
    }
  },

  vibrate(duration = 50, enabled = true) {
    if (!enabled) return;
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(duration);
      } catch {
        // Ignore vibration errors
      }
    }
  }
};
