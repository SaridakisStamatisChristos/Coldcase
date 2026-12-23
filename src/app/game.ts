/** What the detective knows, and what follows from it. No drawing here. */
import { makeCase, worldOf } from '../core/generate';
import { encodeLink } from '../core/link';
import type { Case, Clue, Fact } from '../core/model';
import { caughtLine, denyLine, dodgeLine, lostLine } from '../core/speech';
import { contradicts, frame, reachable, type Frame } from '../core/solver';
import { load, save, type Progress } from './store';

export type Topic = 'where' | 'seen' | 'victim' | 'confession';

export interface Reply {
  text: string;
  found: Clue[];
}

export interface Run {
  place: number;
  from: number;
  to: number;
  kind: 'claim' | 'seen' | 'loved';
  clash: boolean;
  clues: Clue[];
}

export class Game {
  readonly case: Case;
  readonly link: string;
  readonly progress: Progress;
  readonly total: number;
  private readonly byId: Map<string, Clue>;

  constructor(setting: string, seed: string) {
    this.case = makeCase(setting, seed);
    this.link = encodeLink(setting, this.case.seed);
    this.byId = new Map(this.case.clues.map((c) => [c.id, c]));
    this.progress = load(this.link, new Set(this.byId.keys()));
    this.total = this.case.clues.length;
  }

  save(): void {
    save(this.link, this.progress);
  }
  clue(id: string): Clue | undefined {
    return this.byId.get(id);
  }
  knows(clue: Clue): boolean {
    return this.progress.known.includes(clue.id);
  }
  get known(): Clue[] {
    return this.progress.known.map((id) => this.byId.get(id)!);
  }
  learn(clues: readonly Clue[]): Clue[] {
    const fresh = clues.filter((c) => !this.knows(c));
    this.progress.known.push(...fresh.map((c) => c.id));
    this.save();
    return fresh;
  }

  inRoom(place: number): Clue[] {
    return this.case.clues.filter((c) => c.at.kind === 'room' && c.at.place === place);
  }
  from(person: number, topic: Topic): Clue[] {
    return this.case.clues.filter((c) => c.at.kind === 'person' && c.at.person === person && c.at.topic === topic);
  }
  /** Known evidence that names this person, which can be put to them. */
  against(person: number): Clue[] {
    return this.known.filter((c) => {
      const { fact } = c;
      if (c.at.kind === 'person' && c.at.person === person) return false;
      return 'who' in fact && fact.who === person && fact.kind !== 'claim';
    });
  }

  confront(person: number, clue: Clue): Reply {
    const c = this.case;
    const p = c.people[person]!;
    const claim = this.from(person, 'where')[0]!;
    const caught = contradicts(claim.fact, clue.fact);
    if (caught && c.liars.includes(person)) {
      this.progress.confronted[person] = 'confessed';
      const found = this.learn(this.from(person, 'confession'));
      return { text: caughtLine(p), found };
    }
    if (caught && clue.fact.kind !== 'item' && (person === c.truth.killer || c.forgetful.includes(person))) {
      this.progress.confronted[person] = 'dodged';
      this.save();
      return { text: dodgeLine(p, this.against(person).indexOf(clue)), found: [] };
    }
    if (clue.fact.kind === 'item') return { text: lostLine(p), found: [] };
    return { text: denyLine(p, this.against(person).indexOf(clue)), found: [] };
  }

  /** Known times and places for one person, as the timeline shows them. */
  runs(person: number): Run[] {
    const out: Run[] = [];
    const known = this.known;
    const claims = known.filter((c) => c.fact.kind === 'claim' && c.fact.who === person);
    const claim = claims.find((c) => c.fact.kind === 'claim' && c.fact.truth && c.at.kind === 'person' && c.at.topic === 'confession') ?? claims[0];
    const seen = known.filter((c): c is Clue & { fact: Extract<Fact, { kind: 'seen' }> } => c.fact.kind === 'seen' && c.fact.who === person);
    if (claim?.fact.kind === 'claim')
      for (const s of claim.fact.stays)
        out.push({
          ...s,
          kind: 'claim',
          clash: seen.some((x) => x.fact.place !== s.place && x.fact.from <= s.to && x.fact.to >= s.from),
          clues: [claim],
        });
    for (const x of seen) {
      const { place, from, to } = x.fact;
      const kind = this.trusts(x, person) ? 'seen' : 'loved';
      const same = out.find((r) => r.kind === kind && r.place === place && r.from <= to + 1 && r.to >= from - 1);
      if (same) {
        same.from = Math.min(same.from, from);
        same.to = Math.max(same.to, to);
        same.clues.push(x);
      } else out.push({ place, from, to, kind, clash: false, clues: [x] });
    }
    return out;
  }
  private trusts(clue: Clue, about: number): boolean {
    const { fact } = clue;
    if (fact.kind !== 'seen' || fact.by === null) return true;
    // Only bonds the player can know about count against a witness here.
    return !this.bonds.some((b) => (b.a === fact.by && b.b === about) || (b.b === fact.by && b.a === about));
  }
  get bonds(): Case['bonds'] {
    return this.case.bonds.filter((b) => !b.secret || this.progress.confronted[b.a] === 'confessed' || this.progress.confronted[b.b] === 'confessed');
  }

  /** The murder and weapon windows, as far as the evidence goes. */
  frame(): Frame {
    return frame(worldOf(this.case), this.known, -1);
  }
  get hasWindow(): boolean {
    return this.known.some((c) => c.fact.kind === 'window');
  }
  get hasTaking(): boolean {
    return this.known.some((c) => c.fact.kind === 'there') || this.known.some((c) => c.fact.kind === 'gone');
  }
  /** All that can be known, for the ending. */
  get everything(): Clue[] {
    return reachable(this.case.clues, this.case.liars);
  }
}
