/**
 * Makes a case: lives through the evening first, then decides who tells what.
 *
 * Nothing is written as a riddle. Twelve people move through ten places, one of
 * them is killed, and every honest clue is read off what really happened. The
 * solver then has to clear everyone but the killer from those clues alone, or
 * the evening is thrown away and another one is tried.
 */
import { bondPhrase, castPeople, shuffle } from './cast';
import {
  SLOTS, clock, fullName, span,
  type Bond, type Case, type Clue, type Fact, type Moment, type Person, type Stay, type Twist,
} from './model';
import { createRng, normalizeSeed, type Rng } from './rng';
import { SETTINGS, settingById, type Setting } from './settings';
import { caughtLine, claimLine, martyrLine, say } from './speech';
import { counts, examine, frame, reachable, solve, type World } from './solver';
import { MOTIVES, NEUTRAL, SECRETS, WOUNDS } from './story';

const LAST = SLOTS - 1;
/** "a pipe", "an enamel pillbox". */
const a = (thing: string, capital = false): string =>
  `${capital ? 'A' : 'a'}${/^[aeiou]/i.test(thing) ? 'n' : ''} ${thing}`;
/** What a killer, or someone who loves them, does to mislead. */
const DECEPTIONS: readonly Twist[] = [
  'moved', 'framed', 'clock', 'lover', 'coat', 'hidden', 'voice', 'forged', 'decoy', 'martyr', 'robbery',
];
/** Free statements one person may make about others. */
const TALK_LIMIT = 4;

export const worldOf = (c: Pick<Case, 'people' | 'bonds' | 'victim' | 'bodyAt' | 'setting'>): World => ({
  people: c.people,
  bonds: c.bonds,
  victim: c.victim,
  bodyAt: c.bodyAt,
  weaponHome: (w) => c.setting.weapons[w]!.home,
});

export function makeCase(settingId: string, rawSeed: string): Case {
  const setting = settingById(settingId) ?? SETTINGS[0]!;
  const seed = normalizeSeed(rawSeed) || 'cold case';
  for (let attempt = 0; attempt < 3000; attempt++) {
    const made = attemptCase(createRng(`${setting.id}/${seed}`, `evening ${attempt}`), setting, seed);
    if (made) return made;
  }
  throw new Error(`no evening found for ${setting.id}/${seed}`);
}

interface Secret {
  who: number;
  place: number;
  from: number;
  to: number;
  twist: Twist;
  spec: number;
}

function attemptCase(rng: Rng, setting: Setting, seed: string): Case | null {
  const { people, bonds } = castPeople(rng, setting);
  const ids = shuffle(rng, people.map((p) => p.id));
  const victim = ids.pop()!;
  const killer = ids.pop()!;
  const v = people[victim]!;
  const k = people[killer]!;
  const bondOf = (a: number, b: number): boolean =>
    bonds.some((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));

  // ---- What kind of evening?
  const twists = new Set<Twist>();
  const liarTwist = rng.weighted<Twist>([['secret', 3], ['affair', 3], ['fled', 3]]);
  twists.add(liarTwist);
  const partner = people.find((p) => p.id !== victim && bondOf(p.id, killer));
  const tricks = shuffle(rng, DECEPTIONS).filter((t) => t !== 'lover' || partner !== undefined);
  const wanted = 1 + rng.int(4);
  for (const t of tricks.slice(0, wanted)) twists.add(t);
  if (rng.chance(22)) twists.add('target');

  // ---- Where and when?
  const quiet = shuffle(rng, setting.places.map((_, i) => i).filter((i) => !setting.places[i]!.hub));
  const scene = quiet.pop()!;
  const weaponChoices = setting.weapons.map((_, i) => i).filter((i) => setting.weapons[i]!.home !== scene);
  const weapon = rng.pick(weaponChoices);
  const kept = setting.weapons[weapon]!.home;
  const rest = quiet.filter((i) => i !== kept);
  const bodyAt = twists.has('moved') ? rest.pop()! : scene;
  // Hidden twist: the weapon ends up among an innocent person's things.
  const hideChoices = rest.filter(
    (i) => !twists.has('hidden') || people.some((p) => p.station === i && p.id !== victim && p.id !== killer),
  );
  if (hideChoices.length === 0) return null;
  const hidIn = rng.pick(hideChoices);
  const spare = rest.filter((i) => i !== hidIn);
  const slot = 9 + rng.int(8);
  const tookAt = slot - 1 - rng.int(4);
  const movedAt = twists.has('moved') ? slot + 1 : slot;
  const hidAt = movedAt + 1 + rng.int(3);
  const coronerFrom = slot - rng.int(4);
  const coronerTo = coronerFrom + 4;

  // ---- Private errands
  const innocents = shuffle(rng, ids);
  const secrets: Secret[] = [];
  const errand = (who: number, twist: Twist, near: boolean): boolean => {
    const place = spare.pop();
    if (place === undefined) return false;
    const from = near ? Math.max(1, slot - 1 - rng.int(3)) : 2 + rng.int(14);
    secrets.push({ who, place, from, to: Math.min(LAST, from + 2 + rng.int(3)), twist, spec: rng.int(SECRETS.length) });
    return true;
  };
  if (liarTwist === 'secret') {
    if (!errand(innocents.pop()!, 'secret', true)) return null;
    if (rng.chance(45)) errand(innocents.pop()!, 'secret', false);
  } else if (liarTwist === 'affair') {
    const a = innocents.pop()!;
    const at = innocents.findIndex(
      (b) =>
        !bondOf(a, b) && Math.abs(people[a]!.age - people[b]!.age) < 25 &&
        !bonds.some((x) => x.kind === 'siblings' && bondOf(a, b)),
    );
    if (at < 0) return null;
    const b = innocents.splice(at, 1)[0]!;
    if (!errand(a, 'affair', true)) return null;
    secrets.push({ ...secrets[0]!, who: b });
    bonds.push({ a, b, kind: 'lovers', secret: true });
  } else {
    const from = Math.max(movedAt + 1, slot + 1) + rng.int(3);
    secrets.push({ who: innocents.pop()!, place: bodyAt, from, to: from, twist: 'fled', spec: 0 });
  }
  const liars = secrets.map((s) => s.who);

  // ---- Fixed appointments
  const pins: Map<number, number>[] = people.map(() => new Map());
  pins[killer]!.set(tookAt, kept).set(slot, scene).set(movedAt, bodyAt).set(hidAt, hidIn);
  for (let t = slot - rng.int(2); t <= slot; t++) pins[victim]!.set(t, scene);
  for (const s of secrets) for (let t = s.from; t <= s.to; t++) pins[s.who]!.set(t, s.place);
  const others = innocents.filter((p) => !liars.includes(p));
  const [sawIt, missedIt] = [others[0]!, others[1]!];
  const seenAt = tookAt - 1 - rng.int(2);
  if (seenAt < 0) return null;
  pins[sawIt]!.set(seenAt, kept);
  pins[missedIt]!.set(Math.min(LAST, tookAt + 1 + rng.int(4)), kept);

  const free = (who: number, place: number, t: number): boolean => {
    if (place === scene || place === bodyAt) {
      // Nobody else goes near once the coroner's window opens.
      if (t >= coronerFrom && who !== victim) return false;
      if (t >= Math.min(slot, coronerFrom) && place === bodyAt) return false;
    }
    if (place === kept && t === tookAt) return false;
    if (place === hidIn && t >= hidAt) return false;
    return !secrets.some((s) => s.place === place && t >= s.from - 1 && t <= s.to + 1);
  };

  // ---- Live through the evening
  const where: number[][] = [];
  for (const p of people) {
    const haunts = [
      [p.station, 3], [rng.int(10), 2], [rng.int(10), 1], [rng.int(10), 1],
      ...setting.places.flatMap((place, i) => (place.hub ? [[i, 4]] : [])),
    ] as [number, number][];
    const path: number[] = [];
    while (path.length < SLOTS) {
      const t = path.length;
      if (p.id === victim && t > slot) {
        path.push(bodyAt);
        continue;
      }
      const pin = pins[p.id]!.get(t);
      if (pin !== undefined) {
        path.push(pin);
        continue;
      }
      const open = haunts.filter(([place]) => place !== path[t - 1] && free(p.id, place, t));
      const place = open.length > 0
        ? rng.weighted(open)
        : setting.places.findIndex((spec, i) => spec.hub && free(p.id, i, t));
      if (place < 0) return null;
      const until = t + 3 + rng.int(5);
      for (let u = t; u < Math.min(until, SLOTS) && !pins[p.id]!.has(u) && free(p.id, place, u); u++) {
        if (p.id === victim && u > slot) break;
        path.push(place);
      }
    }
    where.push(path);
  }
  const staysOf = (path: readonly number[]): Stay[] => {
    const out: Stay[] = [];
    path.forEach((place, t) => {
      const last = out[out.length - 1];
      if (last && last.place === place) last.to = t;
      else out.push({ place, from: t, to: t });
    });
    return out;
  };
  const alone = (who: number, t: number): boolean =>
    people.every((p) => p.id === who || where[p.id]![t] !== where[who]![t]);
  if (!alone(killer, tookAt) || !alone(killer, hidAt)) return null;
  if (people.some((p) => p.id !== killer && p.id !== victim && where[p.id]![slot] === scene)) return null;

  // ---- What people say about themselves
  const hush = new Map<number, Set<number>>();
  hush.set(killer, new Set([tookAt, slot, movedAt, hidAt]));
  for (const s of secrets) {
    const set = hush.get(s.who) ?? new Set<number>();
    for (let t = s.from; t <= s.to; t++) set.add(t);
    hush.set(s.who, set);
  }
  const claimed = where.map((path, id) => {
    const hidden = hush.get(id);
    if (!hidden) return path;
    const told = [...path];
    // The gap is papered over with the place they were in before, or after.
    for (let t = 0; t < SLOTS; t++) if (hidden.has(t)) told[t] = t > 0 && !(hidden.has(t - 1) && t === 1) ? told[t - 1]! : path[path.findIndex((_, u) => u > t && !hidden.has(u))]!;
    return told;
  });
  for (const [id, hidden] of hush)
    for (const t of hidden) if (claimed[id]![t] === where[id]![t]) return null;

  // ---- Gather clues
  const clues: Clue[] = [];
  const world: World = worldOf({ people, bonds, victim, bodyAt, setting });
  const anchors = setting.places.map((place) => shuffle(rng, place.props.map((_, i) => i)));
  /** Anchors -1 and -2 are the two spots on the floor. */
  const floor = setting.places.map(() => [-2, -1]);
  const name = (id: number): string => fullName(people[id]!);
  const atPlace = (i: number): string => setting.places[i]!.at;
  const put = (place: number, spec: Omit<Clue, 'id' | 'at'>, onFloor = false): boolean => {
    const anchor = (onFloor ? floor : anchors)[place]!.pop() ?? anchors[place]!.pop();
    if (anchor === undefined) return false;
    clues.push({ id: `r${clues.length}`, at: { kind: 'room', place, anchor }, ...spec });
    return true;
  };
  const talk = new Map<number, number>();
  /** So nobody uses the same phrase twice running. */
  const lines = new Map<number, number>();
  const tell = (
    by: number,
    topic: 'seen' | 'confession',
    kind: Parameters<typeof say>[1],
    fact: Fact,
    words: { who?: string; place: number; from: number; to: number },
    staged?: string,
  ): Clue => {
    talk.set(by, (talk.get(by) ?? 0) + (topic === 'seen' ? 1 : 0));
    const { place, ...range } = words;
    const clue: Clue = {
      id: `p${clues.length}`,
      at: { kind: 'person', person: by, topic },
      title: `${people[by]!.first} on ${kind === 'voice' ? `a call from ${v.first}` : kind === 'there' || kind === 'gone' ? `the ${setting.weapons[weapon]!.name}` : fact.kind === 'alive' ? v.first : people[(fact as { who: number }).who]!.first}`,
      text: say(lines.get(by) ?? lines.set(by, rng.int(3)).get(by)!, kind, people[by]!, {
        ...range, at: atPlace(place), weapon: setting.weapons[weapon]!.name, victim: v.first,
      }),
      icon: 'speech',
      fact,
      ...(staged ? { staged } : {}),
    };
    clues.push(clue);
    lines.set(by, lines.get(by)! + 1);
    return clue;
  };

  // The body, and what the coroner can say.
  const spec = setting.weapons[weapon]!;
  put(bodyAt, {
    title: 'Where the body lay',
    icon: 'body',
    text: twists.has('moved')
      ? `${name(victim)} was found here at 23:00. There is no sign of a struggle. The heels of both shoes are scraped, as if ${v.female ? 'she' : 'he'} had been dragged.`
      : `${name(victim)} was found here at 23:00. The furniture is knocked over. This is where it happened.`,
    fact: twists.has('moved') ? { kind: 'note' } : { kind: 'scene', place: scene },
  }, true);
  put(bodyAt, {
    title: 'The coroner’s note',
    icon: 'coroner',
    text: `${WOUNDS[spec.wound]}. Death came between ${clock(coronerFrom)} and ${clock(coronerTo + 1)}. The body leaves no room for doubt about that.`,
    fact: { kind: 'window', from: coronerFrom, to: coronerTo },
  });
  if (twists.has('moved')) {
    put(scene, {
      title: 'Drag marks',
      icon: 'drag',
      text: `The floor has been scrubbed in a hurry. Two parallel scrapes lead to the door, and a button from ${v.first}’s sleeve lies between them. ${v.first} died here.`,
      fact: { kind: 'scene', place: scene },
    }, true);
  }

  // Traces of the killer. Two or three kinds, picked so they never settle it alone.
  const traces = shuffle(rng, ['shoe', 'hand', 'height', 'hair'] as const).slice(0, 2);
  for (const trace of traces) {
    if (trace === 'shoe')
      put(scene, {
        title: 'A footprint',
        icon: 'footprint',
        text: `One clear print in ${setting.ground}, stepping away from where ${v.first} fell. Size ${k.shoe}. It was made after the blow, so it is the killer’s.`,
        fact: { kind: 'shoe', size: k.shoe },
      }, true);
    else if (trace === 'hair')
      put(bodyAt, {
        title: 'A closed fist',
        icon: 'hair',
        text: `${v.first}’s fist is closed around a few strands of ${k.hair} hair, torn out in the struggle.`,
        fact: { kind: 'hair', hair: k.hair },
      });
    else if (trace === 'hand')
      put(bodyAt, {
        title: 'The angle of the attack',
        icon: 'coroner',
        text: `The coroner is sure of one more thing: the marks can only have been left by a ${k.leftHanded ? 'left' : 'right'}-handed person.`,
        fact: { kind: 'hand', left: k.leftHanded },
      });
    else {
      if (Math.abs(k.height - v.height) < 4) return null;
      const taller = k.height > v.height;
      put(bodyAt, {
        title: 'The height of the attack',
        icon: 'coroner',
        text: `The attack came from ${taller ? 'above' : 'below'}. ${v.first} was ${v.height} cm, so the killer is ${taller ? 'taller' : 'shorter'} than that.`,
        fact: { kind: 'height', taller, than: v.height },
      });
    }
  }

  // The weapon.
  put(hidIn, {
    title: `The ${spec.name}`,
    icon: spec.icon,
    text: `The ${spec.name}, pushed out of sight and wiped, but not well. It belongs ${atPlace(kept)}. This is what killed ${v.first}.`,
    fact: { kind: 'weapon', weapon },
    ...(twists.has('hidden')
      ? { staged: `${k.first} hid it among ${people.find((p) => p.station === hidIn && p.id !== victim && p.id !== killer)!.first}’s things on purpose.` }
      : {}),
  });
  put(kept, {
    title: 'An empty place',
    icon: 'empty',
    text: `A clean outline in the dust shows where the ${spec.name} is usually kept.`,
    fact: { kind: 'note' },
  });
  const inTruth = (p: number, t: number): boolean => !hush.get(p)?.has(t);
  const stayAt = (p: number, t: number): Stay => staysOf(where[p]!).find((s) => t >= s.from && t <= s.to)!;
  {
    const before = others.filter((p) => where[p]!.some((x, t) => x === kept && t < tookAt))
      .map((p) => ({ p, s: staysOf(where[p]!).filter((s) => s.place === kept && s.to < tookAt).pop()! }))
      .sort((a, b) => b.s.to - a.s.to)[0]!;
    const after = others
      .flatMap((p) => staysOf(where[p]!).filter((s) => s.place === kept && s.from > tookAt).map((s) => ({ p, s })))
      .sort((a, b) => a.s.from - b.s.from)[0];
    if (!after) return null;
    tell(before.p, 'seen', 'there', { kind: 'there', slot: before.s.to, by: before.p }, { place: kept, from: before.s.from, to: before.s.to });
    tell(after.p, 'seen', 'gone', { kind: 'gone', slot: after.s.from, by: after.p }, { place: kept, from: after.s.from, to: after.s.to });
  }

  // The last person to see the victim alive.
  let last: { p: number; t: number } | null = null;
  for (let t = slot - 1; t >= 0 && !last; t--)
    for (const p of shuffle(rng, others))
      if (!last && where[p]![t] === where[victim]![t]) last = { p, t };
  if (!last) return null;
  const parting = stayAt(victim, last.t);
  tell(last.p, 'seen', 'alive', { kind: 'alive', slot: last.t, place: parting.place, by: last.p }, {
    place: parting.place, from: Math.max(parting.from, stayAt(last.p, last.t).from), to: last.t,
  });

  // Secrets: something left behind, and the truth once it is put to them.
  for (const s of secrets) {
    const p = people[s.who]!;
    if (!put(s.place, {
      title: a(p.item, true),
      icon: 'item',
      text: `${a(p.item, true)}, dropped and not yet missed. ${name(s.who)} is never seen without one like it.`,
      fact: { kind: 'item', who: s.who, place: s.place },
    }, s.twist === 'fled')) return null;
    // Sometimes a witness gives them away as well.
    const passer = shuffle(rng, others).find((w) => !bondOf(w, s.who) && (talk.get(w) ?? 0) < 2);
    if (s.twist !== 'fled' && passer !== undefined && rng.chance(60)) {
      const t = s.from + rng.int(s.to - s.from + 1);
      tell(passer, 'seen', s.twist === 'affair' ? 'glimpse' : 'once', { kind: 'seen', who: s.who, place: s.place, from: t, to: t, by: passer }, { who: name(s.who), place: s.place, from: t, to: t });
    }
    const lover = bonds.find((b) => b.kind === 'lovers' && (b.a === s.who || b.b === s.who));
    const why =
      s.twist === 'affair' && lover
        ? `I was ${atPlace(s.place)} with ${name(lover.a === s.who ? lover.b : lover.a)}. We are in love, and nobody may know.`
        : s.twist === 'fled'
          ? `I was ${atPlace(s.place)} at ${clock(s.from)}. ${v.first} was already dead on the floor. I ran.`
          : SECRETS[s.spec]!.confess(p, atPlace(s.place));
    clues.push({
      id: `p${clues.length}`,
      at: { kind: 'person', person: s.who, topic: 'confession' },
      title: `${p.first} tells the truth`,
      text: `${caughtLine(p)} ${why}${s.twist === 'fled' ? '' : ` From ${span(s.from, s.to)}.`}`,
      icon: s.twist === 'affair' ? 'heart' : 'speech',
      fact: s.twist === 'fled' ? { kind: 'dead', slot: s.from, by: s.who } : { kind: 'claim', who: s.who, stays: staysOf(where[s.who]!), truth: true },
    });
    if (s.twist === 'fled')
      clues.push({
        id: `p${clues.length}`,
        at: { kind: 'person', person: s.who, topic: 'confession' },
        title: `${p.first}’s real evening`,
        text: `“This time it’s true.”`,
        icon: 'speech',
        fact: { kind: 'claim', who: s.who, stays: staysOf(where[s.who]!), truth: true },
      });
  }

  // ---- Clear everyone else
  let logs = 0;
  const loggedPlaces = new Set<number>();
  const gatedLeft = new Set(liars);
  const cover = (suspect: number, need: readonly number[], avoid: number): boolean => {
    const left = new Set(need.filter((t) => {
      return !clues.some((c) => c.fact.kind === 'seen' && c.fact.who === suspect && c.fact.place !== avoid && t >= c.fact.from && t <= c.fact.to && counts(world, c, suspect));
    }));
    let guard = 0;
    while (left.size > 0 && guard++ < 8) {
      type Option = { gain: number; run: () => void };
      const options: Option[] = [];
      for (const s of staysOf(where[suspect]!)) {
        const inside = [...left].filter((t) => t >= s.from && t <= s.to);
        if (inside.length === 0) continue;
        if (s.place === avoid) return false;
        for (const w of shuffle(rng, ids)) {
          if (w === suspect || bondOf(w, suspect)) continue;
          // Together in one room, for as long as they shared it.
          const together = Array.from({ length: s.to - s.from + 1 }, (_, i) => s.from + i).filter((t) => where[w]![t] === s.place && inTruth(w, t));
          const run = together.filter((t, i) => i === 0 || t === together[i - 1]! + 1);
          const gain = run.filter((t) => left.has(t)).length;
          if (gain > 0 && (talk.get(w) ?? 0) < TALK_LIMIT) {
            const [from, to] = [run[0]!, run[run.length - 1]!];
            options.push({
              gain: gain * 10 + 6 - 2 * (talk.get(w) ?? 0),
              run: () => {
                tell(w, 'seen', 'saw', { kind: 'seen', who: suspect, place: s.place, from, to, by: w }, { who: name(suspect), place: s.place, from, to });
                for (let t = from; t <= to; t++) left.delete(t);
              },
            });
          }
        }
        // Someone who was hiding something saw it on the way, and will say so once caught.
        for (const secret of secrets) {
          const w = secret.who;
          if (!gatedLeft.has(w) || w === suspect || bondOf(w, suspect)) continue;
          const from = Math.max(s.from, secret.from - 1);
          const to = Math.min(s.to, secret.to);
          const gain = inside.filter((t) => t >= from && t <= to).length;
          if (gain > 0)
            options.push({
              gain: gain * 10 + 14,
              run: () => {
                gatedLeft.delete(w);
                const kind = from === to ? 'once' : 'glimpse';
                if (kind === 'once' && !alone(suspect, from)) {
                  tell(w, 'confession', 'glimpse', { kind: 'seen', who: suspect, place: s.place, from, to, by: w }, { who: name(suspect), place: s.place, from, to });
                } else tell(w, 'confession', kind, { kind: 'seen', who: suspect, place: s.place, from, to, by: w }, { who: name(suspect), place: s.place, from, to });
                for (let t = from; t <= to; t++) left.delete(t);
              },
            });
        }
        // A written record, if the room keeps one.
        if (logs < 3 && !loggedPlaces.has(s.place) && anchors[s.place]!.length > 0 && s.to - s.from >= 1)
          options.push({
            gain: inside.length * 10 + (logs === 0 ? 7 : -4),
            run: () => {
              logs++;
              loggedPlaces.add(s.place);
              const [title, line] = setting.places[s.place]!.log;
              const text = line.replace('{who}', name(suspect)).replace('{from}', clock(s.from)).replace('{to}', clock(s.to + 1));
              put(s.place, { title, icon: 'ledger', text, fact: { kind: 'seen', who: suspect, place: s.place, from: s.from, to: s.to, by: null } });
              for (let t = s.from; t <= s.to; t++) left.delete(t);
            },
          });
        // Last resort: somebody passing by.
        const passer = shuffle(rng, others).find((w) => w !== suspect && !bondOf(w, suspect) && (talk.get(w) ?? 0) < TALK_LIMIT && !inside.some((t) => where[w]![t] === s.place));
        if (passer !== undefined) {
          const [from, to] = [inside[0]!, inside[inside.length - 1]!];
          options.push({
            gain: inside.length * 10 - 3,
            run: () => {
              tell(passer, 'seen', from === to && alone(suspect, from) ? 'once' : 'glimpse', { kind: 'seen', who: suspect, place: s.place, from, to, by: passer }, { who: name(suspect), place: s.place, from, to });
              for (const t of inside) left.delete(t);
            },
          });
        }
      }
      options.sort((a, b) => b.gain - a.gain);
      if (!options[0]) return false;
      options[0].run();
    }
    return left.size === 0;
  };

  const all = (): Clue[] => reachable([...clues, ...claims], liars);
  const claims: Clue[] = people.filter((p) => p.id !== victim).map((p) => ({
    id: `w${p.id}`,
    at: { kind: 'person', person: p.id, topic: 'where' },
    title: `${p.first}’s evening`,
    text: claimLine(p),
    icon: 'speech',
    fact: { kind: 'claim', who: p.id, stays: staysOf(claimed[p.id]!), truth: !hush.has(p.id) },
  }));

  const openAfterTraces = solve(world, all()).filter((f) => f.possible).length;
  if (openAfterTraces < 4 || openAfterTraces > 9) return null;
  for (const suspect of shuffle(rng, ids)) {
    if (examine(world, all(), suspect).possible === false) continue;
    const f = frame(world, all(), suspect);
    const death = f.death;
    const taking = f.taken.filter((t) => t < Math.max(...death));
    const canAlibi = death.every((t) => where[suspect]![t] !== scene);
    const canMeans = taking.every((t) => where[suspect]![t] !== kept);
    const byMeans = canMeans && (!canAlibi || (taking.length < death.length && rng.chance(60)) || rng.chance(20));
    if (!canAlibi && !canMeans) return null;
    if (!(byMeans ? cover(suspect, taking, kept) : cover(suspect, death, scene))) return null;
  }

  // ---- Misdirection
  if (twists.has('framed')) {
    const mark = others.find((p) => !clues.some((c) => c.fact.kind === 'item' && c.fact.who === p));
    if (mark === undefined) return null;
    if (!put(scene, {
      title: a(people[mark]!.item, true),
      icon: 'item',
      text: `${a(people[mark]!.item, true)}, lying in plain sight. ${name(mark)} is never seen without one like it.`,
      fact: { kind: 'item', who: mark, place: scene },
      staged: `${k.first} stole ${people[mark]!.first}’s ${people[mark]!.item} and left it ${atPlace(scene)} to be found.`,
    })) return null;
  }
  if (twists.has('clock')) {
    // A time when the killer was in company, and the victim cannot have died.
    const company = Array.from({ length: SLOTS }, (_, t) => t).filter(
      (t) => (t > coronerTo || t < Math.max(coronerFrom, last.t)) && Math.abs(t - slot) <= 6 && inTruth(killer, t) &&
        others.some((w) => where[w]![t] === where[killer]![t] && !bondOf(w, killer) && (talk.get(w) ?? 0) < TALK_LIMIT + 1),
    );
    if (company.length === 0) return null;
    const t = rng.pick(company);
    const w = others.find((o) => where[o]![t] === where[killer]![t] && !bondOf(o, killer) && (talk.get(o) ?? 0) < TALK_LIMIT + 1)!;
    const [mine, theirs] = [stayAt(killer, t), stayAt(w, t)];
    const [from, to] = [Math.max(mine.from, theirs.from), Math.min(mine.to, theirs.to)];
    tell(w, 'seen', 'saw', { kind: 'seen', who: killer, place: mine.place, from, to, by: w }, { who: name(killer), place: mine.place, from, to });
    if (!put(bodyAt, {
      title: 'A stopped watch',
      icon: 'watch',
      text: `${v.first}’s wristwatch, its glass broken. The hands stopped at ${clock(t)}.`,
      fact: { kind: 'watch', slot: t },
      staged: `${k.first} set the hands to ${clock(t)} and broke the glass, to be in company when ${v.first} “died”.`,
    })) return null;
  }
  if (twists.has('lover') && partner) {
    const t = slot;
    const place = claimed[killer]![t]!;
    const false_ = staysOf(claimed[killer]!).find((s) => t >= s.from && t <= s.to)!;
    const from = Math.max(false_.from, coronerFrom - 1);
    const to = Math.min(false_.to, coronerTo);
    const others_ = people.some((p) => p.id !== partner.id && p.id !== victim && p.id !== killer && where[p.id]!.some((x, u) => u >= from && u <= to && x === place));
    tell(partner.id, 'seen', others_ ? 'glimpse' : 'saw', { kind: 'seen', who: killer, place, from, to, by: partner.id }, { who: name(killer), place, from, to }, `${partner.first} lied to protect ${k.first}.`);
  }
  if (twists.has('coat')) {
    const owner = others.find((p) => p !== last.p);
    const w = others.find((p) => p !== owner && (talk.get(p) ?? 0) < TALK_LIMIT + 1);
    if (owner === undefined || w === undefined) return null;
    tell(w, 'seen', 'coat', { kind: 'coat', who: owner, slot, place: scene, by: w }, { who: people[owner]!.first, place: scene, from: slot, to: slot }, `It was ${k.first} in ${people[owner]!.first}’s coat.`);
    const hub = setting.places.findIndex((p) => p.hub);
    if (!put(hub, {
      title: 'The coat pegs',
      icon: 'coat',
      text: `${people[owner]!.first}’s coat hangs here every evening, where anyone could borrow it. Tonight it is on the wrong peg.`,
      fact: { kind: 'note' },
    })) return null;
  }

  // Tricks the killer has to be somewhere to play. [slot, place, words for the replay]
  const errands: [number, number, string][] = [];
  /** A place the killer passed through, between two times, where an innocent person lives. */
  const visit = (from: number, to: number): { t: number; place: number; owner: Person } | null => {
    const stops = shuffle(rng, Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i));
    for (const t of stops) {
      const place = where[killer]![t]!;
      if ([scene, bodyAt, kept].includes(place) || anchors[place]!.length < 2) continue;
      const owner = people.find((p) => p.station === place && others.includes(p.id) && !bondOf(p.id, killer));
      if (owner) return { t, place, owner };
    }
    return null;
  };
  if (twists.has('forged')) {
    const stop = visit(0, tookAt - 1);
    if (!stop) return null;
    const staged = `${k.first} forged ${v.first}’s hand and left the letter ${atPlace(stop.place)}, so that ${stop.owner.first} would look guilty.`;
    put(stop.place, {
      title: `A letter to ${stop.owner.first}`,
      icon: 'letter',
      text: `“${stop.owner.first}, meet me ${atPlace(scene)} at ${clock(coronerFrom)}. Come alone, and burn this. ${v.first}.” The signature is careful. A little too careful.`,
      fact: { kind: 'note' },
      staged,
    });
    errands.push([stop.t, stop.place, staged]);
  }
  if (twists.has('robbery')) {
    const stop = visit(movedAt + 1, LAST);
    if (!stop) return null;
    const staged = `${k.first} emptied ${v.first}’s wallet and hid it ${atPlace(stop.place)}, to make it look like a robbery by ${stop.owner.first}.`;
    put(stop.place, {
      title: 'An empty wallet',
      icon: 'wallet',
      text: `${v.first}’s wallet, emptied and pushed behind ${stop.owner.first}’s things. The coins are gone. The gold ring in the side pocket is not.`,
      fact: { kind: 'note' },
      staged,
    });
    errands.push([stop.t, stop.place, staged]);
  }
  if (twists.has('decoy')) {
    const fakes = setting.weapons.map((_, i) => i).filter((i) => setting.weapons[i]!.wound !== spec.wound && setting.weapons[i]!.home !== bodyAt);
    const fake = rng.pick(fakes);
    const thing = setting.weapons[fake]!;
    const staged = `${k.first} laid the ${thing.name} beside the body to hide what was really used.`;
    if (!put(bodyAt, {
      title: `The ${thing.name}`,
      icon: thing.icon,
      text: `The ${thing.name}, right beside the body, with a red smear on it. It could hardly be easier to find.`,
      fact: { kind: 'decoy', weapon: fake },
      staged,
    })) return null;
    errands.push([movedAt, bodyAt, staged]);
  }
  if (twists.has('voice')) {
    const calls = Array.from({ length: SLOTS }, (_, t) => t).filter((t) => t > Math.max(coronerTo, hidAt) && t < LAST);
    const w = shuffle(rng, others).find((p) => (talk.get(p) ?? 0) < TALK_LIMIT);
    const t = calls[rng.int(Math.max(1, calls.length))];
    if (t === undefined || w === undefined) return null;
    const staged = `${k.first} telephoned ${people[w]!.first} and imitated ${v.first}’s voice, so that ${v.first} would seem to be alive.`;
    tell(w, 'seen', 'voice', { kind: 'voice', slot: t, by: w }, { place: where[w]![t]!, from: t, to: t }, staged);
    errands.push([t, where[killer]![t]!, staged]);
  }
  let martyr: { who: number; for: number } | null = null;
  if (twists.has('martyr')) {
    const pair = shuffle(rng, bonds.filter((b) => !b.secret)).find(
      (b) => (others.includes(b.a) && b.b !== victim) || (others.includes(b.b) && b.a !== victim),
    );
    if (!pair) return null;
    martyr = others.includes(pair.a) && pair.b !== victim ? { who: pair.a, for: pair.b } : { who: pair.b, for: pair.a };
    if (twists.has('lover') && partner?.id === martyr.who) return null;
  }

  // One honest glimpse that breaks the killer's own story.
  {
    const spots = [[tookAt, kept], [hidAt, hidIn]] as const;
    const [t, place] = rng.pick(spots);
    const w = shuffle(rng, others).filter((p) => !bondOf(p, killer)).sort((a, b) => (talk.get(a) ?? 0) - (talk.get(b) ?? 0))[0];
    if (w === undefined) return null;
    tell(w, 'seen', 'once', { kind: 'seen', who: killer, place, from: t, to: t, by: w }, { who: name(killer), place, from: t, to: t });
  }

  // Some innocent people simply forget a short stop, and somebody saw them make
  // it. Asked about it, they sound exactly like the killer does.
  const forgetful: number[] = [];
  for (const p of shuffle(rng, others)) {
    if (forgetful.length >= 2) break;
    const lapse = staysOf(where[p]!).find(
      (s) =>
        s.from >= 2 && s.to - s.from <= 2 && s.to < LAST && s.place !== kept &&
        where[p]![s.from - 1] !== s.place &&
        Array.from({ length: s.to - s.from + 1 }, (_, i) => s.from + i).some((t) => alone(p, t)) &&
        !clues.some(({ fact: f }) =>
          'by' in f && f.by === p &&
          (f.kind === 'seen' ? f.from <= s.to && f.to >= s.from : 'slot' in f && f.slot >= s.from - 1 && f.slot <= s.to + 1)),
    );
    const w = shuffle(rng, others).find((o) => o !== p && !bondOf(o, p) && (talk.get(o) ?? 0) < TALK_LIMIT);
    if (lapse === undefined || w === undefined) continue;
    const t = Array.from({ length: lapse.to - lapse.from + 1 }, (_, i) => lapse.from + i).find((u) => alone(p, u))!;
    forgetful.push(p);
    const lost = new Set<number>();
    const told = [...where[p]!];
    for (let u = lapse.from; u <= lapse.to; u++) {
      lost.add(u);
      told[u] = told[lapse.from - 1]!;
    }
    hush.set(p, lost);
    const claim = claims.find((c) => c.at.kind === 'person' && c.at.person === p)!;
    claim.fact = { kind: 'claim', who: p, stays: staysOf(told), truth: false };
    tell(w, 'seen', 'once', { kind: 'seen', who: p, place: lapse.place, from: t, to: t, by: w }, { who: name(p), place: lapse.place, from: t, to: t });
  }
  if (forgetful.length === 0) return null;

  // Small talk that happens to be true, including alibis that count for nothing.
  for (const p of shuffle(rng, ids)) {
    if (p === killer && rng.chance(30)) continue;
    const mates = shuffle(rng, ids).flatMap((o) =>
      o === p ? [] : staysOf(where[o]!).flatMap((s) => {
        const both = Array.from({ length: s.to - s.from + 1 }, (_, i) => s.from + i).filter((t) => where[p]![t] === s.place && inTruth(p, t) && inTruth(o, t));
        const run = both.filter((t, i) => i === 0 || t === both[i - 1]! + 1);
        return run.length >= 2 ? [{ o, place: s.place, from: run[0]!, to: run[run.length - 1]! }] : [];
      }),
    );
    for (const m of mates) {
      if ((talk.get(p) ?? 0) >= 2) break;
      if (clues.some((c) => c.fact.kind === 'seen' && c.fact.by === p && c.fact.who === m.o)) continue;
      tell(p, 'seen', 'saw', { kind: 'seen', who: m.o, place: m.place, from: m.from, to: m.to, by: p }, { who: name(m.o), place: m.place, from: m.from, to: m.to });
    }
  }

  // ---- Motives
  const specs = shuffle(rng, MOTIVES);
  const target = twists.has('target') ? others[others.length - 1]! : victim;
  const motives: { p: number; spec: (typeof MOTIVES)[number]; against: number }[] = [
    { p: killer, spec: specs[0]!, against: target },
    ...shuffle(rng, others.filter((p) => p !== target)).slice(0, 3).map((p, i) => ({ p, spec: specs[i + 1]!, against: victim })),
  ];
  for (const m of shuffle(rng, motives)) {
    const against = people[m.against]!;
    const p = people[m.p]!;
    const spots = shuffle(rng, [against.station, p.station, ...setting.places.map((_, i) => i)]);
    const spot = [against.station, p.station, ...spots].find((i) => anchors[i]!.length > 1);
    if (spot === undefined) return null;
    put(spot, { title: m.spec.title, icon: m.spec.title.includes('photograph') ? 'photo' : 'letter', text: m.spec.paper(against, p), fact: { kind: 'motive', who: m.p } });
  }
  if (twists.has('target')) {
    if (!put(bodyAt, {
      title: 'Somebody else’s coat',
      icon: 'coat',
      text: `${v.first} was wearing ${name(target)}’s coat, borrowed against the cold. From behind, in the dark, one could be taken for the other.`,
      fact: { kind: 'note' },
    })) return null;
  }
  for (const p of people) {
    if (p.id === victim) continue;
    const m = motives.find((x) => x.p === p.id && x.against === victim);
    const near = bonds.find((b) => !b.secret && ((b.a === p.id && b.b === victim) || (b.b === p.id && b.a === victim)));
    const text = near
      ? `I am ${bondPhrase(near, p.id, people).replace(` ${fullName(v)}`, ` ${v.first}`)}. I was. I don’t know how to say it yet.`
      : m ? m.spec.said(v, p) : rng.pick(NEUTRAL)(v, p);
    const confessed = martyr?.who === p.id ? martyrLine(p, fullName(v)) : null;
    claims.push({ ...(confessed ? { staged: `${p.first} lied. ${p.first} believed ${people[martyr!.for]!.first} had done it.` } : {}), id: `v${p.id}`, at: { kind: 'person', person: p.id, topic: 'victim' }, title: confessed ? `${p.first} confesses` : `${p.first} on ${v.first}`, text: confessed ?? text, icon: 'speech', fact: { kind: 'note' } });
  }

  // ---- The verdict on the case itself
  const have = all();
  const open = solve(world, have).filter((f) => f.possible);
  if (open.length !== 1 || open[0]!.person !== killer) return null;
  if (have.length !== clues.length + claims.length) return null;
  if ([...talk.values()].some((n) => n > TALK_LIMIT + 2)) return null;

  const finder = others.find((p) => p !== target)!;
  const all_ = [...claims, ...clues];
  const moments = tellMoments();
  const deceptions = [...twists].filter((t) => DECEPTIONS.includes(t)).length;
  const motive = specs[0]!.why(people[target]!, k) + (target === victim ? '' : ` But in the dark ${v.first} was wearing ${people[target]!.first}’s coat, and ${k.first} killed the wrong person.`);
  return {
    seed, setting, people, bonds, victim, bodyAt, finder, liars, forgetful,
    title: caseTitle(rng, setting, spec.name),
    clues: all_,
    twists: [...twists],
    stars: Math.min(3, deceptions),
    truth: { where, killer, victim, scene, bodyAt, slot, weapon, tookAt, hidAt, hidIn, moments, motive },
  };

  function tellMoments(): Moment[] {
    const out: Moment[] = [];
    const add = (kind: Moment['kind'], at: number, place: number, who: number[], text: string): void => {
      out.push({ kind, slot: at, place, who, text });
    };
    for (const s of secrets) {
      if (s.twist === 'affair') {
        if (s.who !== secrets[0]!.who) continue;
        const other = secrets[1]!.who;
        add('secret', s.from, s.place, [s.who, other], `${people[s.who]!.first} and ${people[other]!.first} meet in secret ${atPlace(s.place)}.`);
      } else if (s.twist === 'fled') {
        add('fled', s.from, s.place, [s.who, victim], `${people[s.who]!.first} finds ${v.first} dead ${atPlace(s.place)}, and runs.`);
      } else add('secret', s.from, s.place, [s.who], SECRETS[s.spec]!.moment(people[s.who]!, atPlace(s.place)));
    }
    add('last', last!.t, parting.place, [last!.p, victim], `${people[last!.p]!.first} sees ${v.first} alive for the last time.`);
    add('take', tookAt, kept, [killer], `${k.first} takes the ${spec.name} ${atPlace(kept)}.`);
    const disguise = twists.has('coat') ? ', wearing a borrowed coat' : '';
    const mistake = twists.has('target') ? ` ${k.first} was waiting for ${people[target]!.first}.` : '';
    add('murder', slot, scene, [killer, victim], `${k.first} kills ${v.first} ${atPlace(scene)}${disguise}.${mistake}`);
    if (twists.has('moved')) add('move', movedAt, bodyAt, [killer, victim], `${k.first} drags the body away and leaves it ${atPlace(bodyAt)}.`);
    const tricksPlayed = clues.filter((c) => c.staged && (c.fact.kind === 'watch' || c.fact.kind === 'item'));
    for (const c of tricksPlayed) {
      const place = c.at.kind === 'room' ? c.at.place : scene;
      add('stage', place === scene ? slot : movedAt, place, [killer], c.staged!);
    }
    for (const [t, place, text] of errands) add('stage', t, place, [killer], text);
    add('hide', hidAt, hidIn, [killer], `${k.first} hides the ${spec.name} ${atPlace(hidIn)}.`);
    const order: Moment['kind'][] = ['secret', 'last', 'take', 'murder', 'move', 'stage', 'hide', 'fled'];
    return out.sort((a, b) => a.slot - b.slot || order.indexOf(a.kind) - order.indexOf(b.kind));
  }
}

function caseTitle(rng: Rng, setting: Setting, weapon: string): string {
  const thing = weapon.replace(/(^|[ ’])(\p{Ll})(?!\s)/gu, (_, gap: string, c: string) => (gap === '’' ? gap + c : gap + c.toUpperCase()));
  return rng.pick([
    `Death ${setting.where}`,
    `The ${thing}`,
    `The Last Evening ${setting.where}`,
    `The ${thing} Affair`,
    `Four Hours ${setting.where}`,
    `What the ${thing} Knew`,
  ]);
}

export type { Bond, Person };
