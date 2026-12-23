import { expect, it } from 'vitest';
import { createRng } from '../src/core/rng';

it('a hundred thousand names start a hundred thousand different evenings', () => {
  const seen = new Set<string>();
  for (let i = 0; i < 100_000; i++) {
    const rng = createRng(`name ${i}`, 'evening 0');
    seen.add(`${rng.u32()} ${rng.u32()} ${rng.u32()}`);
  }
  // A 32-bit seed would be expected to repeat itself about once here.
  expect(seen.size).toBe(100_000);
});

it('numbers stay evenly spread', () => {
  const bins = new Array<number>(16).fill(0);
  for (let i = 0; i < 64_000; i++) bins[createRng(`spread ${i}`, 'x').int(16)]!++;
  // 15 degrees of freedom; 37.7 is the 99.9th percentile.
  expect(bins.reduce((sum, n) => sum + (n - 4000) ** 2 / 4000, 0)).toBeLessThan(37.7);
});
