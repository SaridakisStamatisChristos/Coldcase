# Design and evidence

## How a case is made

1. **Cast.** Twelve people with jobs, bodies, voices, belongings and family ties.
2. **Plan.** A killer, a victim, a motive, a weapon kept somewhere, a place, a time, and a mix of complications.
3. **Live it.** Everyone gets a path through the evening, 19:00 to 23:00 in ten-minute steps. The killer has to fetch the weapon, use it and hide it, all unseen.
4. **Tell it.** Honest clues are read off those paths. The generator adds alibis until everybody but the killer can be cleared.
5. **Judge it.** The solver has to end with one name. If not, the evening is thrown away and another is tried.

## The rules, for player and solver alike

1. One person did it, alone.
2. The killer may lie about anything.
3. Everyone else tells the truth about other people. About themselves, some lie to hide a secret and some forget.
4. An alibi from family or a lover proves nothing.
5. Things can be planted. Bodies, footprints made after the blow and written records cannot lie.

The solver tests each suspect by supposing they did it. Then everyone else is innocent, so what the others say about them holds. If that leaves no moment to take the weapon and later be at the scene, or if the traces do not fit, that suspect is cleared. The reasons it finds are shown to the player at the end.

## Complications

Someone hides a secret, a love affair or the fact that they found the body and ran. The body may have been moved, a watch set wrong, evidence planted, the weapon hidden among another person's things, a coat borrowed, or a false alibi given for love. Sometimes the killer got the wrong person.

## Layout

- `src/core` has no browser code: settings, cast, generator, solver, dialogue, hints, links.
- `src/app` is the game. `src/app/art` draws everything in code. There are no image or sound files.
- The replay is a pure function of time, so live playback, scrubbing and the video always agree.

If the generator, the solver or any wording changes, raise `LINK_VERSION`, because old links would open different cases. `tests/link.test.ts` guards this.

## Measured on 23 December 2026

Two-core Linux container, Node 22, Chrome.

| Check | Result |
|---|---|
| Sweep: 2500 seeds in each of 4 settings | 10,000 cases, 0 with more or fewer than one possible killer |
| Slowest case to make in that sweep | 65 ms |
| Second solver, written separately as a brute-force search | agrees on every suspect in 480 cases |
| Robot detective following the hints, never told the answer | names the killer in all 240 cases |
| Unit tests | 30 passed |
| Browser tests, desktop and phone sizes | 18 passed, 2 desktop-only skipped on phone |
| Size of the game | about 55 kB of script, compressed; the video writer loads only when used |

### Found by testing and fixed

- Only the killer ever gave a poor excuse when caught out, so confronting everybody solved any case. Every case now has innocent people who forgot a stop and sound just the same.
- The replay showed the killer planting evidence in a place they had already left.
- A person standing in front of a clue blocked it from being tapped.

## Not verified

- **Whether it is fun, and how hard it is.** Only tests have played it. The difficulty number counts complications; it is not based on real players.
- Safari, Firefox and real phones. Everything above ran in Chrome only.
- Phrases repeat across cases, since each voice has a fixed set of lines.
