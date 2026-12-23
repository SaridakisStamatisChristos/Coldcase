/** Weather, a clock, a bell and one bad moment. All made here, nothing is recorded. */
import type { Weather } from './art/maps';
import type { Show } from './show';

type AnyContext = AudioContext | OfflineAudioContext;

function noise(ctx: AnyContext, seconds: number): AudioBuffer {
  const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let s = 0x1234567;
  for (let i = 0; i < data.length; i++) {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    data[i] = (s | 0) / 2147483648;
  }
  // Cross-fade the ends, so the loop has no seam.
  const fade = Math.floor(ctx.sampleRate * 0.4);
  for (let i = 0; i < fade; i++) {
    const t = i / fade;
    data[i] = data[i]! * Math.sqrt(t) + data[data.length - fade + i]! * Math.sqrt(1 - t);
  }
  return buffer;
}

const AIR: Record<Weather, readonly [type: BiquadFilterType, hz: number, q: number, gain: number]> = {
  rain: ['highpass', 1900, 0.4, 0.05],
  snow: ['bandpass', 340, 0.7, 0.16],
  mist: ['lowpass', 420, 0.6, 0.17],
  dust: ['bandpass', 210, 0.9, 0.08],
  sparks: ['bandpass', 520, 0.5, 0.07],
};

export function startAir(ctx: AnyContext, to: AudioNode, weather: Weather, at: number): AudioBufferSourceNode {
  const [type, hz, q, level] = AIR[weather];
  const source = ctx.createBufferSource();
  source.buffer = noise(ctx, 7);
  source.loop = true;
  source.loopEnd = 6.6;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.value = hz;
  filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(level, at + 1.5);
  // Gusts.
  const wind = ctx.createOscillator();
  wind.frequency.value = 0.11;
  const depth = ctx.createGain();
  depth.gain.value = weather === 'rain' ? 0.012 : level * 0.45;
  wind.connect(depth).connect(gain.gain);
  source.connect(filter).connect(gain).connect(to);
  source.start(at);
  wind.start(at);
  return source;
}

function tone(ctx: AnyContext, to: AudioNode, at: number, hz: number, level: number, decay: number, type: OscillatorType = 'sine'): void {
  const osc = ctx.createOscillator();
  osc.type = type;
  osc.frequency.value = hz;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, at);
  gain.gain.linearRampToValueAtTime(level, at + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + decay);
  osc.connect(gain).connect(to);
  osc.start(at);
  osc.stop(at + decay + 0.02);
}

export function strike(ctx: AnyContext, to: AudioNode, kind: 'tick' | 'bell' | 'murder' | 'page' | 'find', at: number): void {
  if (kind === 'tick') {
    tone(ctx, to, at, 2300, 0.035, 0.035, 'square');
    tone(ctx, to, at + 0.012, 1500, 0.03, 0.05);
  } else if (kind === 'bell') {
    // Partials of a church bell: hum, prime, minor third, fifth, octave.
    for (const [ratio, level, decay] of [[0.5, 0.1, 3.4], [1, 0.13, 2.4], [1.2, 0.09, 1.9], [1.5, 0.05, 1.4], [2, 0.08, 1], [2.67, 0.03, 0.6]] as const)
      tone(ctx, to, at, 330 * ratio, level, decay);
  } else if (kind === 'murder') {
    for (const [hz, level] of [[49, 0.4], [51.9, 0.32], [73.4, 0.2], [98, 0.1], [103.8, 0.1]] as const) tone(ctx, to, at, hz, level, 3, 'triangle');
    const hit = ctx.createBufferSource();
    hit.buffer = noise(ctx, 0.5);
    const low = ctx.createBiquadFilter();
    low.type = 'lowpass';
    low.frequency.value = 300;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.7, at);
    gain.gain.exponentialRampToValueAtTime(0.001, at + 0.4);
    hit.connect(low).connect(gain).connect(to);
    hit.start(at);
  } else if (kind === 'find') {
    tone(ctx, to, at, 587, 0.09, 0.5, 'triangle');
    tone(ctx, to, at + 0.09, 880, 0.07, 0.7, 'triangle');
  } else {
    const flick = ctx.createBufferSource();
    flick.buffer = noise(ctx, 0.5);
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.setValueAtTime(1200, at);
    band.frequency.linearRampToValueAtTime(3400, at + 0.16);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(0.13, at + 0.06);
    gain.gain.linearRampToValueAtTime(0, at + 0.2);
    flick.connect(band).connect(gain).connect(to);
    flick.start(at, 0, 0.24);
  }
}

/** The replay's sound, rendered exactly, for the film. */
export async function renderShow(show: Show, weather: Weather, rate: number): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(2, Math.ceil(show.duration * rate), rate);
  const out = ctx.createGain();
  out.gain.setValueAtTime(0.9, show.duration - 1.2);
  out.gain.linearRampToValueAtTime(0, show.duration);
  out.connect(ctx.destination);
  startAir(ctx, out, weather, 0);
  for (const cue of show.cues) strike(ctx, out, cue.kind, cue.at);
  return ctx.startRendering();
}

export class Sound {
  private ctx: AudioContext | null = null;
  private out: GainNode | null = null;
  private air: AudioBufferSourceNode | null = null;
  private weather: Weather | null = null;
  constructor(public on: boolean) {}

  /** Call from a tap: browsers only allow sound after one. */
  start(weather: Weather): void {
    if (!this.on) return;
    try {
      if (!this.ctx) {
        this.ctx = new AudioContext();
        this.out = this.ctx.createGain();
        this.out.connect(this.ctx.destination);
      }
      void this.ctx.resume();
      if (this.weather !== weather) {
        this.air?.stop();
        this.air = startAir(this.ctx, this.out!, weather, this.ctx.currentTime);
        this.weather = weather;
      }
    } catch {
      this.on = false;
    }
  }
  play(kind: Parameters<typeof strike>[2]): void {
    if (this.on && this.ctx?.state === 'running') strike(this.ctx, this.out!, kind, this.ctx.currentTime + 0.01);
  }
  set(on: boolean, weather: Weather): void {
    this.on = on;
    if (on) this.start(weather);
    else void this.ctx?.suspend();
  }
  sleep(hidden: boolean): void {
    if (hidden) void this.ctx?.suspend();
    else if (this.on) void this.ctx?.resume();
  }
}
