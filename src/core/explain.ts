/** Turns the solver's findings into sentences, and picks the next useful hint. */
import { fullName, span, type Case, type Clue } from './model';
import { contradicts, examine, frame, type Finding } from './solver';
import { worldOf } from './generate';

const list = (parts: readonly string[]): string =>
  parts.length < 2 ? (parts[0] ?? '') : `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`;

export function explain(c: Case, finding: Finding, clues: readonly Clue[]): string {
  const p = c.people[finding.person]!;
  const he = p.female ? 'She' : 'He';
  if (finding.possible) return `Nothing rules ${p.first} out.`;
  const facts = finding.because!.map((clue) => clue.fact);
  const first = facts[0]!;
  switch (finding.reason!) {
    case 'shoe':
      return `The killer’s footprint is size ${first.kind === 'shoe' ? first.size : ''}. ${p.first} wears size ${p.shoe}.`;
    case 'hand':
      return `The killer is ${p.leftHanded ? 'right' : 'left'}-handed. ${p.first} is ${p.leftHanded ? 'left' : 'right'}-handed.`;
    case 'height':
      return `The killer is ${first.kind === 'height' && first.taller ? 'taller' : 'shorter'} than ${first.kind === 'height' ? first.than : ''} cm. ${p.first} is ${p.height} cm.`;
    case 'hair':
      return `The hair in the victim’s hand is ${first.kind === 'hair' ? first.hair : ''}. ${p.first}’s is ${p.hair}.`;
    default: {
      const places = facts.map((f) => {
        if (f.kind !== 'seen') return '';
        const source = f.by === null ? 'a written record' : c.people[f.by]!.first;
        return `${c.setting.places[f.place]!.at} from ${span(f.from, f.to)} (${source})`;
      });
      const f = frame(worldOf(c), clues, finding.person);
      if (finding.reason === 'alibi') {
        const when = f.death.length ? span(f.death[0]!, f.death[f.death.length - 1]!) : '';
        return `The murder happened between ${when.replace(' to ', ' and ')}, ${c.setting.places[f.scene]!.at}. ${p.first} was ${list(places)}.`;
      }
      const taken = f.taken.length ? span(f.taken[0]!, f.taken[f.taken.length - 1]!) : '';
      return `The weapon was taken ${c.setting.places[f.weaponHome ?? 0]!.at} between ${taken.replace(' to ', ' and ')}. ${he} can’t have taken it: ${p.first} was ${list(places)}.`;
    }
  }
}

export interface Hint {
  kind: 'search' | 'ask' | 'confront' | 'clear' | 'accuse';
  text: string;
  person?: number;
  place?: number;
}

/** The next step for someone who knows `known` and has crossed out `cleared`. */
export function nextHint(c: Case, known: ReadonlySet<string>, cleared: ReadonlySet<number>): Hint {
  const { places } = c.setting;
  const room = c.clues.find((x) => x.at.kind === 'room' && !known.has(x.id));
  if (room && room.at.kind === 'room')
    return { kind: 'search', place: room.at.place, text: `There is still something to find ${places[room.at.place]!.at}.` };
  const untold = c.clues.find((x) => x.at.kind === 'person' && x.at.topic !== 'confession' && !known.has(x.id));
  if (untold && untold.at.kind === 'person')
    return { kind: 'ask', person: untold.at.person, text: `${fullName(c.people[untold.at.person]!)} has more to tell you. Ask everything.` };
  const have = c.clues.filter((x) => known.has(x.id));
  for (const liar of c.liars) {
    if (c.clues.some((x) => x.at.kind === 'person' && x.at.person === liar && x.at.topic === 'confession' && known.has(x.id))) continue;
    const claim = have.find((x) => x.fact.kind === 'claim' && x.fact.who === liar);
    const proof = claim && have.find((x) => contradicts(claim.fact, x.fact));
    if (proof) return { kind: 'confront', person: liar, text: `“${proof.title}” does not fit ${c.people[liar]!.first}’s story. Put it to ${c.people[liar]!.female ? 'her' : 'him'}.` };
  }
  for (const p of c.people) {
    if (p.id === c.victim || cleared.has(p.id)) continue;
    const finding = examine(worldOf(c), have, p.id);
    if (!finding.possible) return { kind: 'clear', person: p.id, text: `You can rule out ${fullName(p)}. ${explain(c, finding, have)}` };
  }
  return { kind: 'accuse', text: 'You have everything you need, and only one person is left. Name the killer.' };
}
