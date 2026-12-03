/**
 * Sintetizador de efectos de sonido retro (16-bit Web Audio API)
 * para clics, monedas (Geneh), comer, equipar ropa, error suave y subir de nivel.
 */

class SfxService {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  getContext() {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(val) {
    this.enabled = Boolean(val);
  }

  tone(freq, duration = 0.08, type = 'square', gainVal = 0.08, delay = 0) {
    const ctx = this.getContext();
    if (!ctx) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(gainVal, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + duration + 0.01);
  }

  click() {
    this.tone(520, 0.045, 'square', 0.05, 0);
  }

  coin() {
    this.tone(987.77, 0.07, 'square', 0.08, 0); // B5
    this.tone(1318.51, 0.18, 'square', 0.08, 0.07); // E6
  }

  equip() {
    this.tone(440, 0.06, 'triangle', 0.1, 0);
    this.tone(659.25, 0.09, 'square', 0.07, 0.05);
  }

  eat() {
    this.tone(280, 0.06, 'triangle', 0.11, 0);
    this.tone(360, 0.06, 'triangle', 0.11, 0.09);
    this.tone(520, 0.11, 'square', 0.07, 0.18);
  }

  correct() {
    this.tone(523.25, 0.08, 'square', 0.07, 0);
    this.tone(659.25, 0.08, 'square', 0.07, 0.07);
    this.tone(783.99, 0.16, 'square', 0.08, 0.14);
  }

  wrong() {
    this.tone(240, 0.11, 'sawtooth', 0.06, 0);
    this.tone(195, 0.16, 'sawtooth', 0.06, 0.1);
  }

  levelUp() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.tone(n, idx === notes.length - 1 ? 0.28 : 0.09, 'square', 0.08, idx * 0.09);
    });
  }
}

export const sfx = new SfxService();
