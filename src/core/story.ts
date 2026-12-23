/** Written clues, motives and secrets. */
import type { Person } from './model';
import type { Wound } from './settings';

type Pair = (v: Person, p: Person) => string;
export interface MotiveSpec {
  title: string;
  /** The paper a player finds. */
  paper: Pair;
  /** What the person says when asked about the victim. */
  said: Pair;
  /** One line for the ending. */
  why: Pair;
}

const him = (p: Person): string => (p.female ? 'her' : 'him');
const his = (p: Person): string => (p.female ? 'her' : 'his');
const he = (p: Person): string => (p.female ? 'she' : 'he');

export const MOTIVES: readonly MotiveSpec[] = [
  {
    title: 'An unpaid debt',
    paper: (v, p) => `A promissory note. ${p.first} ${p.surname} owes ${v.first} ${v.surname} four hundred, due tomorrow. Someone has underlined “tomorrow” twice.`,
    said: (v) => `We had some business, ${v.first} and I. It was nearly settled.`,
    why: (v, p) => `${p.first} owed ${v.first} more than ${he(p)} could ever pay, and the note fell due in the morning.`,
  },
  {
    title: 'A changed will',
    paper: (v, p) => `A draft will, unsigned. ${v.first} ${v.surname} meant to strike out ${p.first} ${p.surname} on Friday.`,
    said: (v) => `${v.first} was generous to me once. People change.`,
    why: (v, p) => `${v.first} was about to cut ${p.first} out of the will. Signing was set for Friday.`,
  },
  {
    title: 'A letter of blackmail',
    paper: (v, p) => `“Dear ${p.first}, the price of my silence has gone up. Yours, ${v.first}.” The paper has been crumpled and smoothed out again.`,
    said: (v) => `I hardly knew ${v.first}. We wrote now and then.`,
    why: (v, p) => `${v.first} had been blackmailing ${p.first} for a year, and had just raised the price.`,
  },
  {
    title: 'A letter of dismissal',
    paper: (v, p) => `A letter in ${v.first} ${v.surname}’s hand asks for ${p.first} ${p.surname} to be dismissed “before the week is out, without a reference”.`,
    said: (v) => `${v.first} complained about everyone. I didn’t take it to heart.`,
    why: (v, p) => `${v.first} was going to have ${p.first} thrown out of ${his(p)} work and home by the end of the week.`,
  },
  {
    title: 'A stolen idea',
    paper: (v, p) => `Two drawings of the same invention. The older one is signed ${p.first} ${p.surname}. The one with the patent stamp is signed ${v.first} ${v.surname}.`,
    said: (v) => `${v.first} was clever. Clever at finding things other people had made.`,
    why: (v, p) => `${v.first} had patented ${p.first}’s invention and kept every penny.`,
  },
  {
    title: 'An old photograph',
    paper: (v, p) => `A photograph of three friends, ten years old. ${v.first} and ${p.first} are smiling. The third face is cut out, and on the back it says “your fault, ${v.first}”.`,
    said: (v) => `${v.first} and I go back a long way. Too long, perhaps.`,
    why: (v, p) => `Ten years ago ${v.first} let a friend drown and told nobody. ${p.first} found out last week.`,
  },
  {
    title: 'A broken engagement',
    paper: (v, p) => `A returned ring in an envelope: “To ${p.first}. I never meant it. ${v.first}.” The date is last Sunday.`,
    said: (v) => `${v.first} and I were close once. It’s nobody’s business.`,
    why: (v, p) => `${v.first} had sent back ${p.first}’s ring with one careless line, and ${he(p)} could not forgive ${him(v)}.`,
  },
  {
    title: 'A sold house',
    paper: (v, p) => `A deed of sale. ${v.first} ${v.surname} has bought the house ${p.first} ${p.surname} was born in, “to be demolished in spring”.`,
    said: (v) => `${v.first} bought things. That’s what ${v.first} did.`,
    why: (v, p) => `${v.first} had bought ${p.first}’s family home, only to pull it down.`,
  },
];

export const NEUTRAL: readonly Pair[] = [
  (v) => `${v.first}? Always polite to me. I’m sorry it ended like this.`,
  (v) => `I can’t say I knew ${v.first} well. We nodded to each other.`,
  (v) => `${v.first} owed me a card game. I suppose I’ll never collect.`,
  (v) => `Everyone had an opinion about ${v.first}. Mine was better than most.`,
  (v) => `${v.first} seemed worried this week. Kept looking over ${his(v)} shoulder.`,
  (v) => `${v.first} was kind to my dog. I judge people by that.`,
];

export interface SecretSpec {
  confess: (p: Person, at: string) => string;
  moment: (p: Person, at: string) => string;
}
export const SECRETS: readonly SecretSpec[] = [
  {
    confess: (_, at) => `I was ${at}, drinking alone. I promised everyone I had stopped.`,
    moment: (p, at) => `${p.first} drinks alone ${at}, and is ashamed of it.`,
  },
  {
    confess: (_, at) => `I was ${at}, burying a tin of money. My savings. I don’t trust banks.`,
    moment: (p, at) => `${p.first} hides a tin of savings ${at}.`,
  },
  {
    confess: (_, at) => `I was ${at}, practising a speech. I’m leaving, you see. Nobody knows yet.`,
    moment: (p, at) => `${p.first} rehearses a farewell speech ${at}.`,
  },
  {
    confess: (_, at) => `I was ${at}, feeding a stray dog. Animals aren’t allowed, and I’d lose my place.`,
    moment: (p, at) => `${p.first} feeds a forbidden dog ${at}.`,
  },
  {
    confess: (_, at) => `I was ${at}, reading letters that weren’t addressed to me. I put them all back.`,
    moment: (p, at) => `${p.first} reads other people’s letters ${at}.`,
  },
  {
    confess: (_, at) => `I was ${at}, learning to read. At my age. I’d rather be suspected than laughed at.`,
    moment: (p, at) => `${p.first} practises reading, in secret, ${at}.`,
  },
];

export const WOUNDS: Record<Wound, string> = {
  blade: 'One wound from a narrow blade',
  blunt: 'One blow from something heavy',
  cord: 'Strangled with a cord or strap',
};

export const EMPTY_LINES: readonly string[] = [
  'Dust, and nothing under it.',
  'Everything here is where it should be.',
  'Somebody has tidied up. Not recently.',
  'You look twice. Still nothing.',
  'An ordinary evening left ordinary traces here.',
  'A spider has the only alibi you believe so far.',
];
