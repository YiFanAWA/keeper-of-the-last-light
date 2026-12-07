// Tiny WebAudio sound effects, synthesized live — no audio files.
// The context is created lazily on the first user gesture, so nothing
// autoplays. In staged screenshots audio is never touched.

const AudioFX = {
  ctx: null,
  muted: false,

  ensure() {
    if (this.ctx || typeof AudioContext === 'undefined') return;
    try {
      this.ctx = new AudioContext();
    } catch (e) {
      this.ctx = null;
    }
  },

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  },

  tone(freq, dur, type, gain, when) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + (when || 0);
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0.0001, t0);
    amp.gain.exponentialRampToValueAtTime(gain || 0.12, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp);
    amp.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  },

  // Short click blip for any hotspot press.
  click() {
    this.ensure();
    this.tone(660, 0.07, 'triangle', 0.08);
  },

  // Match strike: a bright tick plus a soft noise-ish low thump.
  strike() {
    this.ensure();
    this.tone(1180, 0.06, 'square', 0.05);
    this.tone(240, 0.12, 'sine', 0.1, 0.03);
  },

  // Small success chime (chest opens, lens fits).
  chime() {
    this.ensure();
    this.tone(523, 0.18, 'sine', 0.1);
    this.tone(784, 0.24, 'sine', 0.1, 0.09);
  },

  // Low, sad tone for the night falling.
  low() {
    this.ensure();
    this.tone(196, 0.5, 'sine', 0.12);
    this.tone(147, 0.7, 'sine', 0.1, 0.15);
  },

  // Warm rising arpeggio for the lamp lighting and the win.
  fanfare() {
    this.ensure();
    const notes = [392, 494, 587, 784];
    for (let i = 0; i < notes.length; i += 1) {
      this.tone(notes[i], 0.3, 'sine', 0.1, i * 0.11);
    }
  },
};
