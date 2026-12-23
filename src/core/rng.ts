/** Seeded randomness. Integer-only, so every browser draws the same numbers. */

export const MAX_SEED_LENGTH = 48;

/**
 * One canonical spelling per case: case, hyphens, underscores and repeated
 * spaces do not matter, so "Copper-Heron" and "copper heron" are the same case.
 */
export function normalizeSeed(raw: string): string {
  const cleaned = raw
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\s\-_\p{Cc}\p{Cf}]+/gu, ' ')
    .trim();
  return Array.from(cleaned).slice(0, MAX_SEED_LENGTH).join('').trim();
}

export interface Rng {
  /** Integer in [0, 2^32). */
  u32(): number;
  /** Unbiased integer in [0, n). */
  int(n: number): number;
  /** True with probability percent/100. */
  chance(percent: number): boolean;
  pick<T>(items: readonly T[]): T;
  /** Pick by integer weight. */
  weighted<T>(items: readonly (readonly [T, number])[]): T;
}

/** Four independent-looking words from a string (cyrb128), so names rarely collide. */
function hashString(text: string): [number, number, number, number] {
  let [a, b, c, d] = [1779033703, 3144134277, 1013904242, 2773480762];
  for (let i = 0; i < text.length; i++) {
    const k = text.charCodeAt(i);
    a = b ^ Math.imul(a ^ k, 597399067);
    b = c ^ Math.imul(b ^ k, 2869860233);
    c = d ^ Math.imul(c ^ k, 951274213);
    d = a ^ Math.imul(d ^ k, 2716044179);
  }
  a = Math.imul(c ^ (a >>> 18), 597399067);
  b = Math.imul(d ^ (b >>> 22), 2869860233);
  c = Math.imul(a ^ (c >>> 17), 951274213);
  d = Math.imul(b ^ (d >>> 19), 2716044179);
  a ^= b ^ c ^ d;
  return [a, b ^ a, c ^ a, d ^ a];
}

/** sfc32, keyed by a string. Separate streams keep subsystems independent. */
export function createRng(seed: string, stream: string): Rng {
  let [a, b, c, d] = hashString(`${stream}\u0000${seed}`);
  const u32 = (): number => {
    const t = (((a + b) | 0) + d) | 0;
    d = (d + 1) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    c = (c + t) | 0;
    return t >>> 0;
  };
  for (let i = 0; i < 16; i++) u32();

  const int = (n: number): number => {
    if (!Number.isInteger(n) || n < 1 || n > 0x100000000) throw new RangeError(`int(${n})`);
    const limit = 0x100000000 - (0x100000000 % n);
    let x = u32();
    while (x >= limit) x = u32();
    return x % n;
  };
  return {
    u32,
    int,
    chance: (percent) => int(100) < percent,
    pick: (items) => items[int(items.length)]!,
    weighted: (items) => {
      let total = 0;
      for (const [, w] of items) total += w;
      let roll = int(total);
      for (const [item, w] of items) {
        if (roll < w) return item;
        roll -= w;
      }
      throw new Error('weighted: unreachable');
    },
  };
}
