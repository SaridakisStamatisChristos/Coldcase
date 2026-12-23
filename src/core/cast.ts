/** Twelve people: what they look like, how they speak and whom they love. */
import { HAIR, VOICES, type Bond, type Person } from './model';
import type { Rng } from './rng';
import type { Setting } from './settings';

const WOMEN = [
  'Ada', 'Beatrix', 'Clara', 'Dorothea', 'Edith', 'Flora', 'Greta', 'Hester', 'Ida', 'Josephine',
  'Katarina', 'Lena', 'Marguerite', 'Nora', 'Olive', 'Petra', 'Rosalind', 'Sybil', 'Thea', 'Vera',
  'Winifred', 'Agnes', 'Cecily', 'Eleni', 'Imogen', 'Magda', 'Pearl', 'Ruth', 'Tilda', 'Yvette',
];
const MEN = [
  'Alistair', 'Bruno', 'Conrad', 'Desmond', 'Emil', 'Felix', 'Gideon', 'Hugo', 'Ivor', 'Jasper',
  'Konrad', 'Leopold', 'Magnus', 'Nestor', 'Oscar', 'Piers', 'Rupert', 'Silas', 'Tobias', 'Viktor',
  'Anton', 'Barnaby', 'Cedric', 'Edgar', 'Fergus', 'Lucian', 'Matteo', 'Stavros', 'Theodore', 'Walter',
];
const ITEMS = [
  'silver pipe', 'pocket comb', 'monogrammed handkerchief', 'jade brooch', 'hip flask',
  'spectacle case', 'ivory fan', 'cigarette tin', 'leather glove', 'pocket diary',
  'enamel pillbox', 'tortoiseshell pen', 'brass whistle', 'lucky coin', 'tin soldier',
  'velvet ribbon', 'magnifying glass', 'snuff box', 'opal ring', 'pressed flower',
];

export function shuffle<T>(rng: Rng, items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

export function castPeople(rng: Rng, setting: Setting): { people: Person[]; bonds: Bond[] } {
  const women = shuffle(rng, WOMEN);
  const men = shuffle(rng, MEN);
  const surnames = shuffle(rng, setting.surnames);
  const items = shuffle(rng, ITEMS);
  const voices = shuffle(rng, [...VOICES, ...shuffle(rng, VOICES).slice(0, 4)]);
  const people = setting.roles.map((role, id): Person => {
    const female = rng.chance(50);
    const height = female ? 153 + rng.int(25) : 164 + rng.int(28);
    const age = 24 + rng.int(48);
    return {
      id,
      first: (female ? women : men).pop()!,
      surname: surnames[id]!,
      female,
      title: role.title,
      role: id,
      station: role.station,
      age,
      height,
      leftHanded: rng.chance(35),
      shoe: Math.max(36, Math.min(46, 36 + Math.floor((height - 152) / 4) + rng.int(3) - 1)),
      hair: age > 56 && rng.chance(75) ? 'grey' : rng.pick(HAIR.slice(0, 4)),
      voice: voices[id]!,
      item: items[id]!,
      look: {
        skin: rng.int(6),
        hairStyle: rng.int(6),
        beard: female ? 0 : rng.weighted([[0, 5], [1, 2], [2, 2], [3, 1]]),
        glasses: rng.chance(28),
        brow: rng.int(3),
        nose: rng.int(3),
        coat: id,
        trim: rng.int(4),
      },
    };
  });

  // Four pairs, nobody in two of them.
  const order = shuffle(rng, people.map((p) => p.id));
  const bonds: Bond[] = [];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [people[order[i * 2]!]!, people[order[i * 2 + 1]!]!];
    let kind: Bond['kind'];
    if (Math.abs(a.age - b.age) > 19) kind = 'parent';
    else kind = rng.chance(55) ? 'married' : 'siblings';
    b.surname = a.surname;
    bonds.push(a.age >= b.age ? { a: a.id, b: b.id, kind, secret: false } : { a: b.id, b: a.id, kind, secret: false });
  }
  return { people, bonds };
}

/** "married to Ada Pell", from one side of a bond. */
export function bondPhrase(bond: Bond, from: number, people: readonly Person[]): string {
  const other = people[bond.a === from ? bond.b : bond.a]!;
  const name = `${other.first} ${other.surname}`;
  switch (bond.kind) {
    case 'married':
      return `married to ${name}`;
    case 'siblings':
      return `${people[from]!.female ? 'sister' : 'brother'} of ${name}`;
    case 'lovers':
      return `in love with ${name}`;
    case 'parent':
      return bond.a === from
        ? `${people[from]!.female ? 'mother' : 'father'} of ${name}`
        : `${people[from]!.female ? 'daughter' : 'son'} of ${name}`;
  }
}
