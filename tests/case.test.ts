import { describe, expect, it } from 'vitest';
import { makeCase, worldOf } from '../src/core/generate';
import { SLOTS, TWISTS, type Case, type Clue } from '../src/core/model';
import { SETTINGS } from '../src/core/settings';
import { contradicts, reachable, solve } from '../src/core/solver';
import { explain } from '../src/core/explain';

const PER_SETTING = 140;
const cases: Case[] = SETTINGS.flatMap((s) => Array.from({ length: PER_SETTING }, (_, i) => makeCase(s.id, `test ${i}`)));
const every = (check: (c: Case, name: string) => void): void => {
  for (const c of cases) check(c, `${c.setting.id}/${c.seed}`);
};

/**
 * A second opinion, written without the solver: try every pair of moments for
 * taking the weapon and killing, against each clue on its own.
 */
function bruteForce(c: Case, clues: readonly Clue[], suspect: number): boolean {
  const p = c.people[suspect]!;
  const close = (w: number): boolean => c.bonds.some((b) => [b.a, b.b].includes(w) && [b.a, b.b].includes(suspect) && w !== suspect);
  const sceneClue = clues.find((x) => x.fact.kind === 'scene');
  const scene = sceneClue?.fact.kind === 'scene' ? sceneClue.fact.place : c.bodyAt;
  const weaponClue = clues.find((x) => x.fact.kind === 'weapon');
  const home = weaponClue?.fact.kind === 'weapon' ? c.setting.weapons[weaponClue.fact.weapon]!.home : null;
  for (let kill = 0; kill < SLOTS; kill++)
    for (let take = 0; take < kill; take++) {
      const fits = clues.every(({ fact: f }) => {
        if ('by' in f && f.by === suspect) return true;
        switch (f.kind) {
          case 'shoe': return p.shoe === f.size;
          case 'hand': return p.leftHanded === f.left;
          case 'hair': return p.hair === f.hair;
          case 'height': return f.taller ? p.height > f.than : p.height < f.than;
          case 'window': return kill >= f.from && kill <= f.to;
          case 'alive': return kill > f.slot;
          case 'dead': return kill < f.slot;
          case 'there': return take > f.slot;
          case 'gone': return take < f.slot;
          case 'seen': {
            if (f.who !== suspect || (f.by !== null && close(f.by))) return true;
            const during = (t: number): boolean => t >= f.from && t <= f.to;
            return !(during(kill) && f.place !== scene) && !(during(take) && f.place !== home);
          }
          default: return true;
        }
      });
      if (fits) return true;
    }
  return false;
}

describe('every case has exactly one answer', () => {
  it('and it is the killer', () => {
    every((c, name) => {
      const open = solve(worldOf(c), reachable(c.clues, c.liars)).filter((f) => f.possible);
      expect(open.map((f) => f.person), name).toEqual([c.truth.killer]);
    });
  });
  it('and a separately written brute-force search agrees about everybody', () => {
    every((c, name) => {
      const clues = reachable(c.clues, c.liars);
      for (const f of solve(worldOf(c), clues)) expect(bruteForce(c, clues, f.person), `${name} ${f.person}`).toBe(f.possible);
    });
  });
  it('that the traces on the body alone never settle', () => {
    every((c, name) => {
      const traces = c.clues.filter((x) => ['shoe', 'hand', 'height', 'hair'].includes(x.fact.kind));
      expect(traces.length, name).toBeGreaterThanOrEqual(2);
      expect(solve(worldOf(c), traces).filter((f) => f.possible).length, name).toBeGreaterThanOrEqual(4);
    });
  });
  it('and every clue can be reached', () => {
    every((c, name) => expect(reachable(c.clues, c.liars), name).toHaveLength(c.clues.length));
  });
});

describe('the clues are true', () => {
  it('unless the killer or someone who loves them made them up', () => {
    every((c, name) => {
      const { where, killer, slot, scene } = c.truth;
      for (const clue of c.clues) {
        const f = clue.fact;
        const label = `${name} ${clue.title}`;
        if (f.kind === 'seen') {
          const right = Array.from({ length: f.to - f.from + 1 }, (_, i) => where[f.who]![f.from + i]).every((p) => p === f.place);
          expect(right, label).toBe(!clue.staged);
          if (clue.staged) expect(f.who, label).toBe(killer);
        } else if (f.kind === 'window') expect(slot >= f.from && slot <= f.to, label).toBe(true);
        else if (f.kind === 'alive') expect(f.slot < slot && where[c.victim]![f.slot] === f.place, label).toBe(true);
        else if (f.kind === 'dead') expect(f.slot, label).toBeGreaterThan(slot);
        else if (f.kind === 'there') expect(f.slot, label).toBeLessThan(c.truth.tookAt);
        else if (f.kind === 'gone') expect(f.slot, label).toBeGreaterThan(c.truth.tookAt);
        else if (f.kind === 'scene') expect(f.place, label).toBe(scene);
        else if (f.kind === 'claim') {
          const told = f.stays.flatMap((s) => Array.from({ length: s.to - s.from + 1 }, () => s.place));
          expect(told, label).toHaveLength(SLOTS);
          expect(told.every((p, t) => p === where[f.who]![t]), label).toBe(f.truth);
          expect(f.truth, label).toBe(!(f.who === killer || c.forgetful.includes(f.who) || c.liars.includes(f.who)) || (clue.at.kind === 'person' && clue.at.topic === 'confession'));
        } else if (f.kind === 'watch') {
          expect(f.slot, label).not.toBe(slot);
          expect(clue.staged, label).toBeTruthy();
        }
      }
    });
  });
  it('and the killer was alone with the victim, and alone with the weapon', () => {
    every((c, name) => {
      const { where, killer, victim, slot, scene, tookAt, weapon, hidAt, hidIn } = c.truth;
      const at = (place: number, t: number): number[] => c.people.filter((p) => where[p.id]![t] === place).map((p) => p.id);
      expect(at(scene, slot).sort(), name).toEqual([killer, victim].sort());
      expect(at(c.setting.weapons[weapon]!.home, tookAt), name).toEqual([killer]);
      expect(at(hidIn, hidAt), name).toEqual([killer]);
      expect(tookAt, name).toBeLessThan(slot);
    });
  });
});

describe('it is fair to the player', () => {
  it('nobody but the killer can be spotted by a poor excuse', () => {
    every((c, name) => {
      const clash = (who: number): boolean => {
        const claim = c.clues.find((x) => x.fact.kind === 'claim' && x.fact.who === who && !(x.at.kind === 'person' && x.at.topic === 'confession'))!;
        return c.clues.some((x) => x.fact.kind === 'seen' && contradicts(claim.fact, x.fact));
      };
      expect(clash(c.truth.killer), name).toBe(true);
      expect(c.forgetful.length, name).toBeGreaterThan(0);
      for (const who of c.forgetful) expect(clash(who), name).toBe(true);
      for (const who of c.liars) expect(c.clues.some((x) => {
        const claim = c.clues.find((y) => y.fact.kind === 'claim' && y.fact.who === who)!;
        return contradicts(claim.fact, x.fact);
      }), name).toBe(true);
    });
  });
  it('honest people never contradict the evidence', () => {
    every((c, name) => {
      for (const p of c.people) {
        if ([c.victim, c.truth.killer, ...c.liars, ...c.forgetful].includes(p.id)) continue;
        const claim = c.clues.find((x) => x.fact.kind === 'claim' && x.fact.who === p.id)!;
        for (const x of c.clues) if (x.fact.kind === 'seen') expect(contradicts(claim.fact, x.fact), `${name} ${p.first} ${x.title}`).toBe(false);
      }
    });
  });
  it('several people have a motive', () => {
    every((c, name) => {
      const who = c.clues.flatMap((x) => (x.fact.kind === 'motive' ? [x.fact.who] : []));
      expect(new Set(who).size, name).toBe(4);
      expect(who, name).toContain(c.truth.killer);
      expect(who, name).not.toContain(c.victim);
    });
  });
  it('any role can be the killer', () => {
    const count = new Array<number>(12).fill(0);
    every((c) => count[c.truth.killer]!++);
    // 11 degrees of freedom; 31.3 is the 99.9th percentile.
    expect(count.reduce((sum, n) => sum + (n - cases.length / 12) ** 2 / (cases.length / 12), 0)).toBeLessThan(31.3);
  });
});

describe('the tricks', () => {
  const staged = (c: Case, kind: string): Clue[] => c.clues.filter((x) => x.staged && x.fact.kind === kind);
  it('all turn up, and each one really is a trick', () => {
    const seen = new Set<string>();
    every((c, name) => {
      for (const t of c.twists) seen.add(t);
      const { killer, slot, weapon, where } = c.truth;
      if (c.twists.includes('decoy')) {
        const f = staged(c, 'decoy')[0]!.fact;
        const [fake, real] = [c.setting.weapons[f.kind === 'decoy' ? f.weapon : -1]!, c.setting.weapons[weapon]!];
        // The coroner's note tells a careful player which one it cannot be.
        expect(fake.wound, name).not.toBe(real.wound);
      }
      if (c.twists.includes('voice')) {
        const f = staged(c, 'voice')[0]!.fact;
        const w = c.clues.flatMap((x) => (x.fact.kind === 'window' ? [x.fact.to] : []))[0]!;
        // The body had already gone cold when the telephone rang.
        expect(f.kind === 'voice' && f.slot > slot && f.slot > w, name).toBe(true);
        expect(f.kind === 'voice' && f.by, name).not.toBe(killer);
      }
      if (c.twists.includes('martyr')) {
        const x = c.clues.find((y) => y.staged && y.at.kind === 'person' && y.at.topic === 'victim')!;
        const who = x.at.kind === 'person' ? x.at.person : -1;
        expect(who, name).not.toBe(killer);
        expect(c.bonds.some((b) => !b.secret && (b.a === who || b.b === who)), name).toBe(true);
      }
      for (const m of c.truth.moments) if (m.kind === 'stage') expect(where[killer]![m.slot], `${name} ${m.text}`).toBe(m.place);
    });
    expect([...seen].sort()).toEqual([...TWISTS].sort());
  });
});

describe('it reads well', () => {
  it('every line is short, finished and grammatical enough', () => {
    every((c, name) => {
      const all = reachable(c.clues, c.liars);
      const lines = [
        ...c.clues.flatMap((x) => [x.text, x.staged ?? 'Fine.']),
        ...c.truth.moments.map((m) => m.text),
        c.truth.motive,
        ...solve(worldOf(c), all).map((f) => explain(c, f, all)),
      ];
      for (const line of lines) {
        const label = `${name}: ${line}`;
        expect(line, label).not.toMatch(/undefined|null|NaN|[{}]|\s\s|\ba [aeiou]|\ban [^aeiouh“]| \.|\.\.|,,/i);
        expect(line, label).toMatch(/[.!?”]$/);
        expect(line, label).not.toMatch(/[.!?] \p{Ll}/u);
        expect(line.split(' ').length, label).toBeLessThanOrEqual(75);
      }
      for (const x of c.clues) expect(x.text.split(' ').length, x.text).toBeLessThanOrEqual(46);
      expect(c.title).not.toMatch(/undefined|\p{Ll}\p{Lu}/u);
    });
  });
  it('no two clues lie in the same spot', () => {
    every((c, name) => {
      const spots = c.clues.flatMap((x) => (x.at.kind === 'room' ? [`${x.at.place}/${x.at.anchor}`] : []));
      expect(new Set(spots).size, name).toBe(spots.length);
      expect(new Set(c.clues.map((x) => x.id)).size, name).toBe(c.clues.length);
    });
  });
  it('the moments run in order and include the murder once', () => {
    every((c, name) => {
      const slots = c.truth.moments.map((m) => m.slot);
      expect(slots, name).toEqual([...slots].sort((a, b) => a - b));
      expect(c.truth.moments.filter((m) => m.kind === 'murder'), name).toHaveLength(1);
      for (const m of c.truth.moments)
        for (const who of m.who) expect(c.truth.where[who]![m.slot], `${name} ${m.text}`).toBe(m.place);
    });
  });
});
