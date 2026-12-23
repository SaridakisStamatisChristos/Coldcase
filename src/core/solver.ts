/**
 * Who could have done it?
 *
 * The rules, as the player is told them:
 *  1. One person did it, alone.
 *  2. The killer may lie about anything.
 *  3. Everyone else tells the truth about other people, but may lie about
 *     where they were themselves, or leave something out.
 *  4. An alibi from family or a lover proves nothing.
 *  5. Things can be planted. Bodies and written records cannot lie.
 *
 * To test a suspect, suppose they did it. Then everyone else is innocent, so
 * what everyone else says about others is true. If that leaves the suspect no
 * moment to take the weapon and then be at the scene, or if the body's traces
 * do not fit them, the supposition is false and they are cleared.
 */
import { SLOTS, type Bond, type Clue, type Fact, type Person } from './model';

export type Reason = 'shoe' | 'hand' | 'height' | 'hair' | 'alibi' | 'weapon';

export interface Finding {
  person: number;
  possible: boolean;
  /** Present when cleared: the shortest kind of reason and the clues behind it. */
  reason?: Reason;
  because?: Clue[];
}

export interface World {
  people: readonly Person[];
  bonds: readonly Bond[];
  victim: number;
  bodyAt: number;
  weaponHome: (weapon: number) => number;
}

const close = (bonds: readonly Bond[], a: number, b: number): boolean =>
  bonds.some((bond) => (bond.a === a && bond.b === b) || (bond.a === b && bond.b === a));

/** Does this clue still count if `suspect` is the killer? */
export function counts(world: World, clue: Clue, suspect: number): boolean {
  const { fact } = clue;
  if (!('by' in fact) || fact.by === null) return true;
  if (fact.by === suspect) return false;
  return !(fact.kind === 'seen' && fact.who === suspect && close(world.bonds, fact.by, suspect));
}

const mismatch = (p: Person, fact: Fact): Reason | null => {
  switch (fact.kind) {
    case 'shoe':
      return p.shoe === fact.size ? null : 'shoe';
    case 'hand':
      return p.leftHanded === fact.left ? null : 'hand';
    case 'height':
      return p.height !== fact.than && p.height > fact.than === fact.taller ? null : 'height';
    case 'hair':
      return p.hair === fact.hair ? null : 'hair';
    default:
      return null;
  }
};

export interface Frame {
  scene: number;
  /** Slots in which the murder can have happened. */
  death: number[];
  /** Slots in which the weapon can have been taken. */
  taken: number[];
  weaponHome: number | null;
  bounds: Clue[];
}

/** Where and when, supposing `suspect` did it. */
export function frame(world: World, clues: readonly Clue[], suspect: number): Frame {
  let scene = world.bodyAt;
  let [from, to] = [0, SLOTS - 1];
  let [takeFrom, takeTo] = [0, SLOTS - 1];
  let weaponHome: number | null = null;
  const bounds: Clue[] = [];
  for (const clue of clues) {
    if (!counts(world, clue, suspect)) continue;
    const { fact } = clue;
    if (fact.kind === 'scene') scene = fact.place;
    else if (fact.kind === 'window') [from, to] = [Math.max(from, fact.from), Math.min(to, fact.to)];
    else if (fact.kind === 'alive') from = Math.max(from, fact.slot + 1);
    else if (fact.kind === 'dead') to = Math.min(to, fact.slot - 1);
    else if (fact.kind === 'weapon') weaponHome = world.weaponHome(fact.weapon);
    else if (fact.kind === 'there') takeFrom = Math.max(takeFrom, fact.slot + 1);
    else if (fact.kind === 'gone') takeTo = Math.min(takeTo, fact.slot - 1);
    else continue;
    bounds.push(clue);
  }
  const range = (a: number, b: number): number[] =>
    Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
  return { scene, death: range(from, to), taken: range(takeFrom, takeTo), weaponHome, bounds };
}

export function examine(world: World, clues: readonly Clue[], suspect: number): Finding {
  const person = world.people[suspect]!;
  for (const clue of clues) {
    const reason = mismatch(person, clue.fact);
    if (reason) return { person: suspect, possible: false, reason, because: [clue] };
  }
  const f = frame(world, clues, suspect);
  /** Clues that put the suspect somewhere other than `place` in `slot`. */
  const elsewhere = (place: number, slot: number): Clue | undefined =>
    clues.find(
      ({ fact }, i) =>
        fact.kind === 'seen' &&
        fact.who === suspect &&
        fact.place !== place &&
        slot >= fact.from &&
        slot <= fact.to &&
        counts(world, clues[i]!, suspect),
    );
  const at = f.death.filter((slot) => !elsewhere(f.scene, slot));
  if (at.length === 0) {
    const because = new Set(f.death.map((slot) => elsewhere(f.scene, slot)!));
    return { person: suspect, possible: false, reason: 'alibi', because: [...because] };
  }
  if (f.weaponHome !== null) {
    const last = Math.max(...at);
    const needed = f.taken.filter((slot) => slot < last);
    const could = needed.filter((slot) => !elsewhere(f.weaponHome!, slot));
    if (could.length === 0) {
      const because = new Set([
        ...needed.map((slot) => elsewhere(f.weaponHome!, slot)!),
        ...f.death.filter((s) => s > last).map((slot) => elsewhere(f.scene, slot)!),
      ]);
      return { person: suspect, possible: false, reason: 'weapon', because: [...because] };
    }
  }
  return { person: suspect, possible: true };
}

export const solve = (world: World, clues: readonly Clue[]): Finding[] =>
  world.people.filter((p) => p.id !== world.victim).map((p) => examine(world, clues, p.id));

/** Do two versions of an evening clash? Used by the timeline and when confronting. */
export function contradicts(claim: Fact, other: Fact): boolean {
  if (claim.kind !== 'claim') return false;
  if (other.kind === 'item') {
    return other.who === claim.who && !claim.stays.some((s) => s.place === other.place);
  }
  if (other.kind !== 'seen' || other.who !== claim.who) return false;
  return claim.stays.some(
    (s) => s.place !== other.place && s.from <= other.to && s.to >= other.from,
  );
}

/** Everything a patient detective can get hold of, confessions included. */
export function reachable(clues: readonly Clue[], liars: readonly number[]): Clue[] {
  const have = clues.filter((c) => c.at.kind === 'room' || c.at.topic !== 'confession');
  const talked = new Set<number>();
  for (let more = true; more; ) {
    more = false;
    for (const who of liars) {
      if (talked.has(who)) continue;
      const claim = have.find((c) => c.fact.kind === 'claim' && c.fact.who === who);
      if (!claim || !have.some((c) => contradicts(claim.fact, c.fact))) continue;
      talked.add(who);
      more = true;
      have.push(
        ...clues.filter(
          (c) => c.at.kind === 'person' && c.at.person === who && c.at.topic === 'confession',
        ),
      );
    }
  }
  return have;
}
