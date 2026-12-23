/** A robot detective that only does what a player can, and is never told who did it. */
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Game } from '../src/app/game';
import { load } from '../src/app/store';
import { nextHint } from '../src/core/explain';
import { SETTINGS } from '../src/core/settings';

const disk = new Map<string, string>();
beforeEach(() => {
  disk.clear();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => disk.get(k) ?? null,
    setItem: (k: string, v: string) => void disk.set(k, v),
  });
});

function solveByHints(game: Game): { left: number[]; steps: number } {
  const cleared = new Set<number>();
  for (let steps = 1; steps < 200; steps++) {
    const hint = nextHint(game.case, new Set(game.progress.known), cleared);
    if (hint.kind === 'search') game.learn(game.inRoom(hint.place!));
    else if (hint.kind === 'ask') for (const topic of ['where', 'seen', 'victim'] as const) game.learn(game.from(hint.person!, topic));
    else if (hint.kind === 'confront') {
      const before = game.progress.known.length;
      for (const clue of game.against(hint.person!)) game.confront(hint.person!, clue);
      expect(game.progress.known.length).toBeGreaterThan(before);
    } else if (hint.kind === 'clear') cleared.add(hint.person!);
    else return { left: game.case.people.map((p) => p.id).filter((id) => id !== game.case.victim && !cleared.has(id)), steps };
  }
  throw new Error('the robot never finished');
}

describe('playing a case', () => {
  it('following hints always ends with the killer as the only one left', () => {
    for (const s of SETTINGS)
      for (let i = 0; i < 60; i++) {
        const game = new Game(s.id, `robot ${i}`);
        expect(solveByHints(game).left, `${s.id} ${i}`).toEqual([game.case.truth.killer]);
        expect(game.progress.known).toHaveLength(game.total);
      }
  });
  it('the killer and forgetful people answer in the same way, and tell you nothing new', () => {
    let compared = 0;
    for (let i = 0; i < 60; i++) {
      const game = new Game('village', `excuse ${i}`);
      game.learn(game.case.clues.filter((c) => c.at.kind === 'room' || c.at.topic !== 'confession'));
      const outcome = (who: number): string => {
        for (const clue of game.against(who)) game.confront(who, clue);
        return game.progress.confronted[who] ?? 'nothing';
      };
      const before = game.progress.known.length;
      const killer = outcome(game.case.truth.killer);
      for (const who of game.case.forgetful) {
        expect(outcome(who)).toBe(killer);
        compared++;
      }
      expect(killer).toBe('dodged');
      expect(game.progress.known).toHaveLength(before);
    }
    expect(compared).toBeGreaterThan(60);
  });
  it('the timeline flags the clash in a false story and nowhere else', () => {
    for (let i = 0; i < 40; i++) {
      const game = new Game('train', `clash ${i}`);
      game.learn(game.case.clues.filter((c) => c.at.kind === 'room' || c.at.topic !== 'confession'));
      const { killer } = game.case.truth;
      for (const p of game.case.people) {
        if (p.id === game.case.victim) continue;
        const clash = game.runs(p.id).some((r) => r.clash);
        if (p.id === killer || game.case.forgetful.includes(p.id)) expect(clash).toBe(true);
        else if (!game.case.liars.includes(p.id)) expect(clash).toBe(false);
      }
    }
  });
});

describe('saved progress', () => {
  it('comes back after closing the page', () => {
    const game = new Game('island', 'saved');
    game.learn(game.inRoom(game.case.bodyAt));
    game.progress.marks[3] = 'out';
    game.progress.pins.push({ id: 'person3', x: 5, y: 6 }, { id: 'person4', x: 50, y: 60 });
    game.progress.strings.push(['person3', 'person4']);
    game.save();
    expect(new Game('island', 'saved').progress).toEqual(game.progress);
    expect(new Game('island', 'other').progress.known).toEqual([]);
  });
  it('shrugs off damaged saves', () => {
    const ids = new Set(['r1']);
    for (const text of ['', '{', '[]', '7', 'null', '{"known":5,"pins":[1,{"id":"r1"}],"strings":[[1,2],["r1"]],"seconds":-4,"hints":"x","marks":{"1":"boss"},"confronted":[]}']) {
      disk.set('coldcase:x', text);
      const p = load('x', ids);
      expect(p.known).toEqual([]);
      expect(p.pins).toEqual([]);
      expect(p.strings).toEqual([]);
      expect(p.seconds).toBe(0);
      expect(p.marks).toEqual({});
    }
    disk.set('coldcase:x', '{"known":["r1","gone"]}');
    expect(load('x', ids).known).toEqual(['r1']);
  });
  it('still plays when the browser refuses storage', () => {
    vi.stubGlobal('localStorage', { getItem() { throw new Error('no'); }, setItem() { throw new Error('no'); } });
    const game = new Game('theatre', 'private');
    game.learn(game.inRoom(game.case.bodyAt));
    expect(new Game('theatre', 'private').progress.known.length).toBeGreaterThan(0);
  });
});
