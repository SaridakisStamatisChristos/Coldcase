/**
 * Make a large batch of cases and check each one.
 *   npm run sweep -- 1000      (seeds per setting)
 */
import { makeCase, worldOf } from '../src/core/generate';
import { SETTINGS } from '../src/core/settings';
import { reachable, solve } from '../src/core/solver';

const count = Number(process.argv.slice(2).find((a) => /^\d+$/.test(a)) ?? 500);
const tally = new Map<string, number>();
const bump = (key: string): void => void tally.set(key, (tally.get(key) ?? 0) + 1);
const reasons = new Map<string, number>();
const failures: string[] = [];
let slowest = 0;
let clues = 0;
const began = performance.now();
for (const setting of SETTINGS) {
  for (let i = 0; i < count; i++) {
    const t = performance.now();
    try {
      const c = makeCase(setting.id, `sweep ${i}`);
      slowest = Math.max(slowest, performance.now() - t);
      clues += c.clues.length;
      const found = solve(worldOf(c), reachable(c.clues, c.liars));
      const open = found.filter((f) => f.possible);
      if (open.length !== 1 || open[0]!.person !== c.truth.killer) failures.push(`${setting.id}/${i}: ${open.length} possible`);
      for (const f of found) if (f.reason) reasons.set(f.reason, (reasons.get(f.reason) ?? 0) + 1);
      for (const twist of c.twists) bump(twist);
      bump(`${c.stars} star`);
    } catch (error) {
      failures.push(`${setting.id}/${i}: ${(error as Error).message}`);
    }
  }
}
const total = count * SETTINGS.length;
const share = (m: Map<string, number>, of: number): string =>
  [...m].sort((a, b) => a[0].localeCompare(b[0])).map(([k, n]) => `${k} ${((100 * n) / of).toFixed(0)}%`).join(', ');
console.log(`${total} cases, ${failures.length} failed`);
console.log(`about ${(clues / total).toFixed(0)} clues each; ${share(tally, total)}`);
console.log(`innocent people cleared by: ${share(reasons, [...reasons.values()].reduce((a, b) => a + b, 0))}`);
console.log(`slowest case ${slowest.toFixed(0)} ms, total ${((performance.now() - began) / 1000).toFixed(1)} s`);
for (const line of failures.slice(0, 20)) console.log(line);
if (failures.length > 0) process.exit(1);
