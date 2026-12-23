/** The vocabulary of a case. Everything here is plain data. */
import type { Setting, WeaponIcon } from './settings';

/** The evening runs from 19:00 to 23:00 in steps of ten minutes. */
export const SLOTS = 24;
const OPENING = 19 * 60;

export const clock = (slot: number): string => {
  const minutes = OPENING + slot * 10;
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, '0')}`;
};
/** A range of whole slots, both ends included, as clock times. */
export const span = (from: number, to: number): string => `${clock(from)} to ${clock(to + 1)}`;

export const HAIR = ['black', 'brown', 'red', 'fair', 'grey'] as const;
export type Hair = (typeof HAIR)[number];

export const VOICES = ['gruff', 'chatty', 'formal', 'nervous', 'wry', 'dreamy', 'proud', 'folksy'] as const;
export type Voice = (typeof VOICES)[number];

export interface Look {
  skin: number;
  hairStyle: number;
  beard: number;
  glasses: boolean;
  brow: number;
  nose: number;
  coat: number;
  trim: number;
}

export interface Person {
  id: number;
  first: string;
  surname: string;
  female: boolean;
  title: string;
  role: number;
  station: number;
  age: number;
  /** Centimetres. */
  height: number;
  leftHanded: boolean;
  shoe: number;
  hair: Hair;
  voice: Voice;
  /** Something they are never without: "silver pipe". */
  item: string;
  look: Look;
}

export const fullName = (p: Person): string => `${p.first} ${p.surname}`;

export interface Bond {
  a: number;
  b: number;
  kind: 'married' | 'siblings' | 'parent' | 'lovers';
  /** Nobody admits to it until they have to. */
  secret: boolean;
}

export interface Stay {
  place: number;
  from: number;
  to: number;
}

/**
 * What a clue says, for the solver. `by` is the person who says it, or null for
 * a written record or a physical trace, which cannot lie.
 */
export type Fact =
  | { kind: 'seen'; who: number; place: number; from: number; to: number; by: number | null }
  | { kind: 'alive'; slot: number; place: number; by: number | null }
  | { kind: 'dead'; slot: number; by: number }
  | { kind: 'window'; from: number; to: number }
  | { kind: 'scene'; place: number }
  | { kind: 'weapon'; weapon: number }
  | { kind: 'there'; slot: number; by: number }
  | { kind: 'gone'; slot: number; by: number }
  | { kind: 'shoe'; size: number }
  | { kind: 'hand'; left: boolean }
  | { kind: 'height'; taller: boolean; than: number }
  | { kind: 'hair'; hair: Hair }
  // The rest never prove anything alone.
  | { kind: 'claim'; who: number; stays: Stay[]; truth: boolean }
  | { kind: 'item'; who: number; place: number }
  | { kind: 'watch'; slot: number }
  | { kind: 'voice'; slot: number; by: number }
  | { kind: 'decoy'; weapon: number }
  | { kind: 'coat'; who: number; slot: number; place: number; by: number }
  | { kind: 'motive'; who: number }
  | { kind: 'bond'; bond: number }
  | { kind: 'note' };

export type ClueIcon =
  | WeaponIcon | 'body' | 'coroner' | 'footprint' | 'hair' | 'ledger' | 'letter' | 'watch' | 'item'
  | 'empty' | 'drag' | 'coat' | 'speech' | 'heart' | 'photo' | 'wallet';

export interface Clue {
  id: string;
  /** Where it is: at an anchor in a room, or in someone's head. */
  at:
    | { kind: 'room'; place: number; anchor: number }
    | { kind: 'person'; person: number; topic: 'where' | 'seen' | 'victim' | 'confession' };
  title: string;
  text: string;
  icon: ClueIcon;
  fact: Fact;
  /** Meant to mislead, by the killer or by someone who loves them. Shown only after the case is closed. */
  staged?: string;
}

export const TWISTS = [
  'secret', 'affair', 'fled', 'moved', 'framed', 'clock', 'lover', 'coat', 'target', 'hidden',
  'voice', 'forged', 'decoy', 'martyr', 'robbery',
] as const;
export type Twist = (typeof TWISTS)[number];

export interface Moment {
  slot: number;
  place: number;
  who: number[];
  kind: 'take' | 'murder' | 'move' | 'hide' | 'stage' | 'secret' | 'fled' | 'last';
  text: string;
}

export interface Truth {
  /** where[person][slot] */
  where: number[][];
  killer: number;
  victim: number;
  scene: number;
  bodyAt: number;
  slot: number;
  weapon: number;
  tookAt: number;
  hidAt: number;
  hidIn: number;
  moments: Moment[];
  motive: string;
}

export interface Case {
  seed: string;
  setting: Setting;
  title: string;
  people: Person[];
  bonds: Bond[];
  victim: number;
  /** Where the body lies when the case opens. */
  bodyAt: number;
  finder: number;
  clues: Clue[];
  /** People whose own story is false for a reason that is not the murder. */
  liars: number[];
  /** Innocent people who left a short stop out of their story, and meant no harm. */
  forgetful: number[];
  twists: Twist[];
  /** 1 to 3. */
  stars: number;
  truth: Truth;
}
