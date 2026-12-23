import '@fontsource-variable/grenze-gotisch/wght.css';
import '@fontsource/alegreya-sans/latin-400.css';
import '@fontsource/alegreya-sans/latin-500.css';
import '@fontsource/alegreya-sans/latin-700.css';
import '@fontsource/reenie-beanie/latin-400.css';
import './style.css';

import { bondPhrase } from '../core/cast';
import { explain, nextHint } from '../core/explain';
import { worldOf } from '../core/generate';
import { dailyCase, decodeLink, encodeLink } from '../core/link';
import { SLOTS, clock, fullName, span, type Clue, type Person } from '../core/model';
import { randomSeed } from '../core/names';
import { SETTINGS } from '../core/settings';
import { solve } from '../core/solver';
import { EMPTY_LINES } from '../core/story';
import { icon } from './art/icons';
import { MAP, SPOTS, WEATHER, paintMap, paintWeather } from './art/maps';
import { coatOf, figure, portrait } from './art/people';
import { light, withScale } from './art/paper';
import { ROOM, anchorSpot, paintRoom } from './art/rooms';
import { Board, pinCard } from './board';
import { h, picture } from './dom';
import { Game, type Run, type Topic } from './game';
import { Show } from './show';
import { Sound } from './sound';
import { setting as preference } from './store';

type View = 'cover' | 'town' | 'room' | 'people' | 'clues' | 'timeline' | 'board' | 'verdict';

const $ = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const stage = $('view');
const bar = $('bar');
const tabs = $('tabs');
const sheetBox = $<HTMLDialogElement>('sheet');
const notice = $('notice');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const sound = new Sound(preference.get('sound') !== 'off');

let game: Game;
let view: View = 'cover';
let room = 0;
let stopView: (() => void) | null = null;
let show: Show | null = null;

const randomInt = (n: number): number => {
  const box = new Uint32Array(1);
  crypto.getRandomValues(box);
  return box[0]! % n;
};

// ------------------------------------------------------------------- moving about

let noticeTimer = 0;
function say(text: string): void {
  notice.textContent = text;
  clearTimeout(noticeTimer);
  noticeTimer = window.setTimeout(() => (notice.textContent = ''), 5200);
}

function openCase(setting: string, seed: string): void {
  stopView?.();
  stopView = null;
  closeSheets();
  game = new Game(setting, seed);
  show = null;
  const hash = `#${game.link}`;
  if (location.hash !== hash) {
    try {
      history.replaceState(null, '', hash);
    } catch {
      // Some frames do not allow it.
    }
  }
  document.title = `${game.case.title} | Coldcase`;
  go(game.progress.solved || game.progress.gaveUp ? 'verdict' : game.progress.opened ? 'town' : 'cover');
}

function fromLink(code = location.hash): void {
  const link = decodeLink(code);
  if (link.ok) return openCase(link.setting, link.seed);
  const today = dailyCase(new Date());
  openCase(today.setting, today.seed);
  if (link.reason === 'version') say('That link was made by a different version of Coldcase. Here is today’s case instead.');
  else if (link.reason === 'damaged') say('That link was incomplete. Here is today’s case instead.');
}

function go(next: View, place?: number): void {
  stopView?.();
  stopView = null;
  view = next;
  if (place !== undefined) room = place;
  const views: Record<View, () => HTMLElement> = {
    cover, town, room: roomView, people, clues: clueList, timeline, board, verdict,
  };
  stage.replaceChildren(views[next]());
  stage.className = `on-${next}`;
  paintBar();
  scrollTo(0, 0);
}

/** Redraw what is on screen without losing the scroll position. */
function refresh(): void {
  const y = scrollY;
  const scroller = stage.querySelector<HTMLElement>('.scroll');
  const [x, down] = [scroller?.scrollLeft ?? 0, scroller?.scrollTop ?? 0];
  go(view);
  scrollTo(0, y);
  const again = stage.querySelector<HTMLElement>('.scroll');
  if (again) {
    again.scrollLeft = x;
    again.scrollTop = down;
  }
}

const TABS: readonly [View, string][] = [
  ['town', 'Places'], ['people', 'People'], ['clues', 'Clues'], ['timeline', 'Timeline'], ['board', 'Board'],
];
function paintBar(): void {
  const playing = view !== 'cover' && view !== 'verdict';
  bar.hidden = tabs.hidden = !playing;
  document.body.classList.toggle('playing', playing);
  if (!playing) return;
  $('case-name').textContent = game.case.title;
  tabs.replaceChildren(...TABS.map(([id, label]) =>
    h('button', { type: 'button', 'aria-current': (view === id || (id === 'town' && view === 'room')) && 'page', onclick: () => go(id) }, label,
      id === 'clues' ? h('small', {}, String(game.progress.known.length)) : null)));
}

// ------------------------------------------------------------------- sheets

let stack: { label: string; build: () => HTMLElement }[] = [];
function openSheet(label: string, build: () => HTMLElement): void {
  stack.push({ label, build });
  paintSheet();
}
function paintSheet(): void {
  const top = stack[stack.length - 1];
  if (!top) {
    if (sheetBox.open) sheetBox.close();
    return;
  }
  const back = stack.length > 1;
  sheetBox.setAttribute('aria-label', top.label);
  sheetBox.replaceChildren(
    h('div', { class: 'sheet-top' },
      h('button', { type: 'button', class: 'quiet', onclick: closeSheet }, back ? 'Back' : 'Close')),
    top.build(),
  );
  sheetBox.scrollTop = 0;
  if (!sheetBox.open) sheetBox.showModal();
}
function closeSheet(): void {
  stack.pop();
  paintSheet();
  if (stack.length === 0 && view !== 'cover' && view !== 'verdict') refresh();
}
function closeSheets(): void {
  stack = [];
  if (sheetBox.open) sheetBox.close();
}
sheetBox.addEventListener('cancel', (e) => {
  e.preventDefault();
  closeSheet();
});
sheetBox.addEventListener('click', (e) => {
  if (e.target !== sheetBox) return;
  stack.length = 1;
  closeSheet();
});

// ------------------------------------------------------------------- small parts

const iconPic = (clue: Clue, size: number): HTMLCanvasElement =>
  picture(size, (c, px) => {
    c.translate(px / 2, px / 2);
    withScale(px / 100, () => icon(c, clue.icon, px * 0.86));
  }, { class: `clue-pic ${clue.icon}` });
const face = (p: Person, size: number): HTMLCanvasElement =>
  picture(size, (c, px) => withScale(px / 200, () => portrait(c, p, game.case.setting.id, px, p.id === game.case.victim)), { class: 'face' });
const placeName = (i: number): string => game.case.setting.places[i]!.name;
const sourceOf = (clue: Clue): string =>
  clue.at.kind === 'room' ? placeName(clue.at.place) : `Told by ${fullName(game.case.people[clue.at.person]!)}`;

function clueBody(clue: Clue): (HTMLElement | null)[] {
  const { fact } = clue;
  return [
    h('p', { class: clue.icon === 'letter' || clue.icon === 'photo' ? 'hand' : clue.at.kind === 'person' ? 'speech' : 'found' }, clue.text),
    fact.kind === 'claim'
      ? h('ol', { class: 'stays' }, fact.stays.map((s) => h('li', {}, h('b', {}, span(s.from, s.to)), ` ${placeName(s.place)}`)))
      : null,
  ];
}

function pinButton(id: string): HTMLElement {
  const there = game.progress.pins.some((p) => p.id === id);
  return h('button', { type: 'button', disabled: there, onclick: (e: Event) => {
    pinCard(game.progress, id);
    game.save();
    const button = e.currentTarget as HTMLButtonElement;
    button.disabled = true;
    button.textContent = 'On the board';
  } }, there ? 'On the board' : 'Pin to board');
}

function clueSheet(clue: Clue, isNew = false): void {
  openSheet(clue.title, () => {
    const { fact } = clue;
    const about = 'who' in fact && fact.kind !== 'claim' ? game.case.people[fact.who] : undefined;
    const speaker = clue.at.kind === 'person' ? game.case.people[clue.at.person]! : undefined;
    return h('article', { class: 'clue-card' },
      speaker ? face(speaker, 112) : h('div', { class: 'plate' }, iconPic(clue, 128)),
      h('h2', {}, clue.title),
      h('p', { class: 'source' }, isNew ? `Found in: ${sourceOf(clue)}` : sourceOf(clue)),
      ...clueBody(clue),
      h('div', { class: 'row tight' },
        pinButton(clue.id),
        about && about.id !== game.case.victim ? h('button', { type: 'button', onclick: () => personSheet(about.id) }, `Go to ${about.first}`) : null),
    );
  });
}

// ------------------------------------------------------------------- cover

function cover(): HTMLElement {
  const c = game.case;
  const v = c.people[c.victim]!;
  const map = picture(420, (g, px) => paintMap(g, c.setting, px), { class: 'coverart' });
  const again = game.progress.opened;
  const today = dailyCase(new Date());
  const isToday = game.link === encodeLink(today.setting, today.seed);
  return h('div', { class: 'cover' },
    h('header', {}, h('p', { class: 'brand' }, 'Coldcase'),
      soundButton()),
    h('section', { class: 'poster' },
      map,
      h('div', { class: 'file' },
        h('h1', {}, c.title),
        h('p', { class: 'meta' }, `${isToday ? 'Today’s case. ' : ''}${c.setting.name}. Difficulty ${c.stars} of 3.`),
        h('div', { class: 'victim' }, face(v, 104),
          h('p', {}, `${fullName(v)}, ${v.title}, ${v.age}, was found dead ${c.setting.places[c.bodyAt]!.at} at 23:00. Eleven other people were ${c.setting.where} that evening. One of them did it.`)),
        h('p', { class: 'blurb' }, c.setting.blurb),
        h('button', { type: 'button', class: 'main', onclick: () => {
          game.progress.opened = true;
          game.save();
          sound.start(WEATHER[c.setting.id]);
          sound.play('bell');
          go('town');
        } }, again ? 'Go on with the case' : 'Open the case'),
        h('button', { type: 'button', onclick: rulesSheet }, 'How to solve it'))),
    h('section', { class: 'others' },
      h('h2', {}, 'Other cases'),
      isToday ? null : h('button', { type: 'button', onclick: () => openCase(today.setting, today.seed) }, 'Today’s case'),
      h('p', {}, 'Start a new one in:'),
      h('div', { class: 'settings' }, SETTINGS.map((s) =>
        h('button', { type: 'button', class: 'setting', onclick: () => openCase(s.id, randomSeed(randomInt)) },
          picture(150, (g, px) => paintMap(g, s, px)), h('span', {}, s.name)))),
      h('form', { class: 'code', onsubmit: (e: Event) => {
        e.preventDefault();
        const text = $<HTMLInputElement>('code').value.trim();
        const code = /(?:^|#)(\d+\.\S+)$/.exec(text)?.[1] ?? 'none';
        if (!decodeLink(code).ok) return say('That is not a Coldcase link or code. Check that all of it was copied.');
        fromLink(code);
      } },
        h('label', { for: 'code' }, 'Or open a friend’s link or code'),
        h('div', { class: 'field' }, h('input', { id: 'code', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', enterkeyhint: 'go' }), h('button', { type: 'submit' }, 'Open')))),
  );
}

function soundButton(): HTMLElement {
  return h('button', { type: 'button', class: 'quiet', 'aria-pressed': String(sound.on), onclick: (e: Event) => {
    sound.set(!sound.on, WEATHER[game.case.setting.id]);
    preference.set('sound', sound.on ? 'on' : 'off');
    const button = e.currentTarget as HTMLElement;
    button.textContent = sound.on ? 'Sound on' : 'Sound off';
    button.setAttribute('aria-pressed', String(sound.on));
  } }, sound.on ? 'Sound on' : 'Sound off');
}

function rulesSheet(): void {
  openSheet('How to solve it', () => h('article', { class: 'rules' },
    h('h2', {}, 'How to solve it'),
    h('p', {}, 'Every case is fair. The evening really happened, minute by minute, and the evidence always leaves exactly one possible killer.'),
    h('h3', {}, 'What you can rely on'),
    h('ul', {},
      h('li', {}, 'One person did it, alone.'),
      h('li', {}, 'The killer may lie about anything.'),
      h('li', {}, 'Everyone else tells the truth about other people. About where they were themselves, some lie to hide a private secret, some just forget, and one may even confess to protect a loved one.'),
      h('li', {}, 'An alibi from family or a lover proves nothing. Nor does a coat without a face, or a voice on the telephone.'),
      h('li', {}, 'Things can be planted. The body, footprints made after the blow, and written records cannot lie.')),
    h('h3', {}, 'How to go about it'),
    h('ol', {},
      h('li', {}, 'Search every place and ask everyone everything.'),
      h('li', {}, 'If someone’s story doesn’t fit the evidence, put that evidence to them. People with a secret give in and tell you what they saw. A poor excuse proves nothing: forgetful people make them too.'),
      h('li', {}, 'Work out when the murder can have happened, and when the weapon was taken. The timeline marks both.'),
      h('li', {}, 'Rule people out: wrong shoe size, wrong hand, or seen somewhere else. A motive proves nothing.'),
      h('li', {}, 'Name the killer, the place and the weapon.')),
  ));
}

function menuSheet(): void {
  openSheet('Case file', () => {
    const c = game.case;
    const v = c.people[c.victim]!;
    return h('article', { class: 'rules' },
      h('h2', {}, c.title),
      h('p', {}, `${fullName(v)}, ${v.title}, was found dead ${c.setting.places[c.bodyAt]!.at} at 23:00.`),
      h('p', {}, `You have ${game.progress.known.length} of ${game.total} clues. Time so far: ${minutes(game.progress.seconds)}.`),
      h('div', { class: 'stackbuttons' },
        h('button', { type: 'button', onclick: hintSheet }, 'Give me a hint'),
        h('button', { type: 'button', onclick: rulesSheet }, 'How to solve it'),
        shareButton('Copy link to this case'),
        soundButton(),
        h('button', { type: 'button', onclick: () => { closeSheets(); go('cover'); } }, 'Other cases'),
        h('button', { type: 'button', onclick: () => openSheet('Give up?', () => h('article', { class: 'rules' },
          h('h2', {}, 'Give up this case?'),
          h('p', {}, 'You will see who did it and how. You can’t solve it yourself after that.'),
          h('button', { type: 'button', class: 'main', onclick: () => { game.progress.gaveUp = true; game.save(); closeSheets(); go('verdict'); } }, 'Show me what happened'))) }, 'Give up')));
  });
}

function hintSheet(): void {
  const cleared = new Set(Object.entries(game.progress.marks).filter(([, m]) => m === 'out').map(([id]) => Number(id)));
  const hint = nextHint(game.case, new Set(game.progress.known), cleared);
  game.progress.hints++;
  game.save();
  openSheet('Hint', () => h('article', { class: 'rules' },
    h('h2', {}, 'A nudge'),
    h('p', { class: 'big' }, hint.text),
    hint.place !== undefined ? h('button', { type: 'button', class: 'main', onclick: () => { closeSheets(); go('room', hint.place); } }, `Go to ${placeName(hint.place)}`) : null,
    hint.person !== undefined ? h('button', { type: 'button', class: 'main', onclick: () => { stack = []; personSheet(hint.person!); } }, `Go to ${game.case.people[hint.person]!.first}`) : null,
    h('p', { class: 'source' }, `Hints used: ${game.progress.hints}`)));
}

const minutes = (seconds: number): string => {
  const m = Math.floor(seconds / 60);
  return m < 1 ? 'under a minute' : m === 1 ? '1 minute' : `${m} minutes`;
};

// ------------------------------------------------------------------- places

/** Finished scenery, so opening a clue does not mean painting the room again. */
const scenery = new Map<string, HTMLCanvasElement>();
function backdrop(g: CanvasRenderingContext2D, key: string, px: number, paint: (g: CanvasRenderingContext2D) => void): void {
  const name = `${game.case.setting.id}/${key}/${px}`;
  let found = scenery.get(name);
  if (!found) {
    if (scenery.size >= 5) scenery.delete(scenery.keys().next().value!);
    found = document.createElement('canvas');
    found.width = found.height = px;
    paint(found.getContext('2d')!);
    scenery.set(name, found);
  }
  g.drawImage(found, 0, 0);
}

/** A square canvas with weather moving over a finished picture. */
function living(size: number, still: (g: CanvasRenderingContext2D, px: number) => void, label: string, moving = true): HTMLCanvasElement {
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  const px = Math.round(size * ratio);
  const base = document.createElement('canvas');
  base.width = base.height = px;
  still(base.getContext('2d')!, px);
  const canvas = h('canvas', { width: px, height: px, role: 'img', 'aria-label': label });
  const g = canvas.getContext('2d')!;
  g.drawImage(base, 0, 0);
  if (moving && !calm.matches) {
    let frame = 0;
    const tick = (now: number): void => {
      frame = requestAnimationFrame(tick);
      g.drawImage(base, 0, 0);
      paintWeather(g, WEATHER[game.case.setting.id], px, now / 1000);
    };
    frame = requestAnimationFrame(tick);
    stopView = () => cancelAnimationFrame(frame);
  }
  return canvas;
}
const stageSize = (taken: number): number => Math.min(stage.clientWidth, Math.max(320, innerHeight - taken), 860);

function town(): HTMLElement {
  const { setting } = game.case;
  const size = stageSize(180);
  const pct = (v: number): string => `${(v / MAP) * 100}%`;
  return h('section', { class: 'page places' },
    h('div', { class: 'theatre', style: `width:${size}px;height:${size}px` },
      living(size, (g, px) => backdrop(g, 'map', px, (b) => paintMap(b, setting, px)), `${setting.name} at night`),
      setting.places.map((place, i) => {
        const s = SPOTS[setting.id][i]!;
        const left = game.inRoom(i).filter((c) => !game.knows(c)).length;
        const body = i === game.case.bodyAt;
        return h('button', {
          type: 'button', class: `spot${left === 0 ? ' done' : ''}`,
          style: `left:${pct(s.x)};top:${pct(s.y)};width:${pct(s.w)};height:${pct(s.h)}`,
          onclick: () => { sound.play('page'); go('room', i); },
        }, h('span', {}, place.name, body ? h('i', {}, 'the body') : null));
      })),
    h('p', { class: 'hint center' }, 'Tap a place to search it. Faded names have nothing left to find.'));
}

function roomView(): HTMLElement {
  const c = game.case;
  const { setting } = c;
  const size = stageSize(245);
  const place = setting.places[room]!;
  const here = c.people.filter((p) => p.station === room && p.id !== c.victim);
  const clues = game.inRoom(room);
  const left = clues.filter((x) => !game.knows(x)).length;
  const pct = (v: number): string => `${(v / ROOM) * 100}%`;
  const line = h('p', { class: 'hint center', 'aria-live': 'polite' }, left > 0 ? 'Tap anything that looks worth a closer look.' : 'There is nothing more to find here.');
  const anchors = [...place.props.map((_, i) => i), ...clues.flatMap((x) => (x.at.kind === 'room' && x.at.anchor < 0 ? [x.at.anchor] : []))];
  const still = (g: CanvasRenderingContext2D, px: number): void => {
    backdrop(g, `room${room}`, px, (b) => paintRoom(b, setting, room, px));
    g.save();
    g.scale(px / ROOM, px / ROOM);
    withScale(px / ROOM, () => {
      here.forEach((p, i) => {
        g.save();
        g.translate(i === 0 ? 122 : 678, 766);
        g.scale(0.92, 0.92);
        figure(g, p, setting.id);
        g.restore();
      });
      for (const clue of clues) {
        if (clue.at.kind !== 'room' || (!game.knows(clue) && clue.icon !== 'body')) continue;
        const s = anchorSpot(setting, room, clue.at.anchor);
        g.save();
        g.translate(s.x, s.y);
        if (s.floor && clue.icon === 'body') g.scale(1.3, 0.85);
        icon(g, clue.icon, clue.icon === 'body' ? 210 : 74);
        g.restore();
      }
    });
    g.restore();
  };
  return h('section', { class: 'page places' },
    h('div', { class: 'row' },
      h('button', { type: 'button', onclick: () => go('town') }, 'Back to the map'),
      h('h2', {}, place.name)),
    h('div', { class: 'theatre', style: `width:${size}px;height:${size}px` },
      living(size, still, `${place.name}, set like a paper theatre`, false),
      here.map((p, i) => h('button', {
        type: 'button', class: 'stander', 'aria-label': `Talk to ${fullName(p)}`, style: `left:${i === 0 ? 4 : 73.5}%`,
        onclick: () => personSheet(p.id),
      }, h('span', {}, p.first))),
      anchors.map((anchor) => {
        const s = anchorSpot(setting, room, anchor);
        const clue = clues.find((x) => x.at.kind === 'room' && x.at.anchor === anchor);
        const known = clue && game.knows(clue);
        const what = anchor < 0 ? 'floor' : place.props[anchor]![0];
        const label = known ? clue.title : `Look at the ${({ round: 'round table', jars: 'shelf of jars', slots: 'pigeonholes', rail: 'costume rail', board: 'blackboard', bar: 'counter', coats: 'coat stand', stand: 'animal stand', hoop: 'burning hoop', crystal: 'crystal ball', horse: 'wooden horse' } as Record<string, string>)[what] ?? what}`;
        return h('button', {
          type: 'button', 'aria-label': label, class: `hot${clue && !known ? ' glint' : ''}`,
          style: `left:${pct(s.x)};top:${pct(s.y)}`,
          onclick: () => {
            if (!clue) {
              line.textContent = EMPTY_LINES[(room * 3 + anchor) % EMPTY_LINES.length]!;
              return;
            }
            const isNew = game.learn([clue]).length > 0;
            if (isNew) sound.play('find');
            clueSheet(clue, isNew);
          },
        });
      })),
    line);
}

// ------------------------------------------------------------------- people

const TOPICS: readonly [Topic, (v: Person) => string][] = [
  ['where', () => 'Where were you?'],
  ['seen', () => 'What did you see?'],
  ['victim', (v) => `Tell me about ${v.first}.`],
];

function people(): HTMLElement {
  const c = game.case;
  return h('section', { class: 'page' },
    h('h2', {}, 'People'),
    h('div', { class: 'faces' }, c.people.map((p) => {
      const dead = p.id === c.victim;
      const mark = game.progress.marks[p.id];
      const untold = !dead && TOPICS.some(([t]) => game.from(p.id, t).some((x) => !game.knows(x)));
      return h('button', { type: 'button', class: `person ${mark ?? ''}${dead ? ' dead' : ''}`, onclick: () => personSheet(p.id) },
        face(p, 104),
        h('b', {}, fullName(p)),
        h('span', {}, p.title),
        h('em', {}, dead ? 'The victim' : mark === 'out' ? 'Ruled out' : mark === 'suspect' ? 'Suspect' : untold ? 'Not asked everything' : ''));
    })));
}

function personSheet(id: number): void {
  const c = game.case;
  const p = c.people[id]!;
  const v = c.people[c.victim]!;
  const said: HTMLElement[] = [];
  openSheet(fullName(p), () => {
    const dead = id === c.victim;
    const bonds = game.bonds.filter((b) => b.a === id || b.b === id).map((b) => bondPhrase(b, id, c.people));
    const told = (['where', 'seen', 'victim', 'confession'] as Topic[]).flatMap((t) => game.from(id, t)).filter((x) => game.knows(x));
    const evidence = dead ? [] : game.against(id);
    const mark = game.progress.marks[id];
    const setMark = (next: 'out' | 'suspect'): void => {
      if (mark === next) delete game.progress.marks[id];
      else game.progress.marks[id] = next;
      game.save();
      paintSheet();
    };
    return h('article', { class: 'person-card' },
      h('div', { class: 'who' }, face(p, 132),
        h('div', {},
          h('h2', {}, fullName(p)),
          h('p', {}, `${p.title}, ${p.age}`),
          bonds.map((b) => h('p', { class: 'bond' }, `${b[0]!.toUpperCase()}${b.slice(1)}`)))),
      h('dl', { class: 'traits' },
        h('div', {}, h('dt', {}, 'Height'), h('dd', {}, `${p.height} cm`)),
        h('div', {}, h('dt', {}, 'Shoes'), h('dd', {}, `size ${p.shoe}`)),
        h('div', {}, h('dt', {}, 'Hand'), h('dd', {}, p.leftHanded ? 'left' : 'right')),
        h('div', {}, h('dt', {}, 'Hair'), h('dd', {}, p.hair))),
      dead ? null : h('p', { class: 'carries' }, `Always carries: ${p.item}. Found ${c.setting.places[p.station]!.at}.`),
      dead ? null : h('div', { class: 'ask' }, TOPICS.map(([topic, q]) => {
        const all = game.from(id, topic);
        const done = all.every((x) => game.knows(x));
        return h('button', { type: 'button', disabled: done, onclick: () => {
          if (game.learn(all).length) sound.play('page');
          paintSheet();
          sheetBox.querySelector(`[data-topic="${topic}"]`)?.scrollIntoView({ block: 'center', behavior: calm.matches ? 'auto' : 'smooth' });
        } }, q(v));
      })),
      dead ? h('p', {}, `Last seen alive that evening. Search ${c.setting.places[c.bodyAt]!.name} for what the body can tell you.`) : null,
      told.length ? h('div', { class: 'told' }, told.map((x) => h('div', { class: x.at.kind === 'person' && x.at.topic === 'confession' ? 'line truth' : 'line', 'data-topic': x.at.kind === 'person' ? x.at.topic : '' }, ...clueBody(x)))) : null,
      said,
      evidence.length
        ? h('div', { class: 'evidence' },
          h('h3', {}, `Put evidence to ${p.first}`),
          evidence.map((x) => h('button', { type: 'button', class: 'slip', onclick: () => {
            const reply = game.confront(id, x);
            const broke = reply.found.length > 0;
            sound.play(broke ? 'find' : 'page');
            said.splice(0, said.length, h('div', { class: `line answer${broke ? ' truth' : ''}` },
              h('p', { class: 'source' }, `You show ${p.first}: ${x.title}`), h('p', { class: 'speech' }, reply.text)));
            paintSheet();
            sheetBox.querySelector('.answer')?.scrollIntoView({ block: 'center' });
          } }, iconPic(x, 44), h('span', {}, h('b', {}, x.title), x.fact.kind === 'seen' ? ` ${placeName(x.fact.place)}, ${span(x.fact.from, x.fact.to)}` : ` ${sourceOf(x)}`))))
        : dead ? null : h('p', { class: 'source' }, `You have no evidence about ${p.first} to put to ${p.female ? 'her' : 'him'} yet.`),
      dead ? null : h('div', { class: 'row tight marks' },
        h('button', { type: 'button', 'aria-pressed': String(mark === 'suspect'), onclick: () => setMark('suspect') }, 'Suspect'),
        h('button', { type: 'button', 'aria-pressed': String(mark === 'out'), onclick: () => setMark('out') }, 'Ruled out'),
        pinButton(`person${id}`)));
  });
}

// ------------------------------------------------------------------- clues

function clueList(): HTMLElement {
  const found = game.known.filter((c) => c.at.kind === 'room');
  const told = game.known.filter((c) => c.at.kind === 'person' && c.at.topic !== 'victim');
  const slip = (c: Clue): HTMLElement =>
    h('button', { type: 'button', class: 'slip', onclick: () => clueSheet(c) },
      c.at.kind === 'person' ? face(game.case.people[c.at.person]!, 52) : h('span', { class: 'plate small' }, iconPic(c, 52)),
      h('span', {}, h('b', {}, c.title), c.at.kind === 'room' ? ` ${sourceOf(c)}` : ` ${c.fact.kind === 'claim' ? 'Their own account' : c.text}`));
  return h('section', { class: 'page' },
    h('div', { class: 'row' }, h('h2', {}, 'Clues'), h('p', { class: 'source' }, `${game.progress.known.length} of ${game.total}`)),
    game.known.length === 0 ? h('p', {}, 'Nothing yet. Start where the body was found.') : null,
    found.length ? h('h3', {}, 'What you found') : null,
    h('div', { class: 'slips' }, found.map(slip)),
    told.length ? h('h3', {}, 'What people told you') : null,
    h('div', { class: 'slips' }, told.map(slip)));
}

// ------------------------------------------------------------------- timeline

const SLOT_W = 38;
function timeline(): HTMLElement {
  const c = game.case;
  const f = game.frame();
  const band = (slots: number[], cls: string): HTMLElement | null =>
    slots.length ? h('div', { class: `band ${cls}`, style: `left:${slots[0]! * SLOT_W}px;width:${slots.length * SLOT_W}px` }) : null;
  const death = game.hasWindow ? band(f.death, 'death') : null;
  const taking = game.hasTaking ? band(f.taken, 'taking') : null;
  const bit = (r: Run, p: Person): HTMLElement => {
    const wall = c.setting.places[r.place]!.wall;
    return h('button', {
      type: 'button', class: `run ${r.kind}${r.clash ? ' clash' : ''}`,
      style: `left:${r.from * SLOT_W}px;width:${(r.to - r.from + 1) * SLOT_W - 3}px;--place:${light(wall, 0.12)}`,
      'aria-label': `${p.first}: ${placeName(r.place)}, ${span(r.from, r.to)}, ${r.kind === 'claim' ? 'by their own account' : r.kind === 'loved' ? 'according to someone close' : 'seen'}${r.clash ? ', does not fit the evidence' : ''}`,
      onclick: () => openSheet(`${p.first}, ${span(r.from, r.to)}`, () => h('article', { class: 'rules' },
        h('h2', {}, `${p.first}, ${span(r.from, r.to)}`),
        h('p', {}, placeName(r.place)),
        r.clash ? h('p', { class: 'warn' }, 'This does not fit what others saw.') : null,
        r.kind === 'loved' ? h('p', { class: 'warn' }, `The witness is close to ${p.first}, so this proves nothing.`) : null,
        h('div', { class: 'told' }, r.clues.map((x) => h('div', { class: 'line' }, h('p', { class: 'source' }, `${x.title}. ${sourceOf(x)}`), ...clueBody(x).slice(0, 1)))),
        h('button', { type: 'button', onclick: () => personSheet(p.id) }, `Go to ${p.first}`))),
    }, h('span', {}, placeName(r.place)));
  };
  const rows = c.people.filter((p) => p.id !== c.victim);
  const width = SLOTS * SLOT_W;
  return h('section', { class: 'page timeline' },
    h('h2', {}, 'Timeline'),
    h('ul', { class: 'key' },
      h('li', {}, h('i', { class: 'k-claim' }), 'Their own account'),
      h('li', {}, h('i', { class: 'k-seen' }), 'Seen or on record'),
      h('li', {}, h('i', { class: 'k-loved' }), 'Vouched for by family or a lover'),
      h('li', {}, h('i', { class: 'k-clash' }), 'Does not fit'),
      death ? h('li', {}, h('i', { class: 'k-death' }), `Murder possible, ${span(f.death[0]!, f.death[f.death.length - 1]!)}`) : null,
      taking ? h('li', {}, h('i', { class: 'k-taking' }), `Weapon taken, ${span(f.taken[0]!, f.taken[f.taken.length - 1]!)}`) : null),
    h('div', { class: 'grid' },
      h('div', { class: 'names' }, h('span', { class: 'corner' }), rows.map((p) =>
        h('button', { type: 'button', class: game.progress.marks[p.id] === 'out' ? 'out' : '', style: `--coat:${coatOf(p)}`, onclick: () => personSheet(p.id) }, p.first))),
      h('div', { class: 'scroll', tabindex: '0', 'aria-label': 'Evening, 19:00 to 23:00' },
        h('div', { class: 'hours', style: `width:${width}px` },
          Array.from({ length: SLOTS / 3 }, (_, i) => h('span', { style: `left:${i * 3 * SLOT_W}px` }, clock(i * 3))),
          death, taking,
          rows.map((p) => h('div', { class: `lane${game.progress.marks[p.id] === 'out' ? ' out' : ''}` }, game.runs(p.id).map((r) => bit(r, p))))))),
    game.known.some((x) => x.fact.kind === 'claim') ? null : h('p', { class: 'hint' }, 'This fills itself in as people tell you where they were.'));
}

// ------------------------------------------------------------------- board

function board(): HTMLElement {
  const c = game.case;
  return new Board(
    game.progress,
    (id) => {
      const person = /^person(\d+)$/.exec(id);
      if (person) {
        const p = c.people[Number(person[1])];
        return p ? { label: p.first, picture: () => face(p, 112), struck: game.progress.marks[p.id] === 'out' } : null;
      }
      const clue = game.clue(id);
      return clue ? { label: clue.title, picture: () => clue.at.kind === 'person' ? face(c.people[clue.at.person]!, 112) : iconPic(clue, 112), struck: false } : null;
    },
    (id) => {
      const person = /^person(\d+)$/.exec(id);
      if (person) personSheet(Number(person[1]));
      else if (game.clue(id)) clueSheet(game.clue(id)!);
    },
    () => game.save(),
    () => {
      for (const p of c.people) pinCard(game.progress, `person${p.id}`);
      game.save();
    },
  ).element;
}

// ------------------------------------------------------------------- accusing

function accuseSheet(): void {
  const c = game.case;
  let who: number | null = null;
  let where: number | null = null;
  let what: number | null = null;
  openSheet('Name the killer', () => {
    const answer = h('p', { class: 'warn', role: 'status' });
    const go_ = h('button', { type: 'button', class: 'main', disabled: true, onclick: () => {
      const verdictText = judge(who!, where!, what!);
      if (verdictText === null) {
        game.progress.solved = true;
        game.save();
        closeSheets();
        sound.play('murder');
        go('verdict');
        return;
      }
      game.progress.wrong++;
      game.save();
      answer.textContent = verdictText;
      answer.scrollIntoView({ block: 'center' });
    } }, 'Make the accusation');
    const ready = (): void => { go_.disabled = who === null || where === null || what === null; answer.textContent = ''; };
    const radio = (name: string, value: number, pick: () => void, ...content: (Node | string)[]): HTMLElement => {
      const input = h('input', { type: 'radio', name, value: String(value) });
      input.addEventListener('change', () => { pick(); ready(); });
      return h('label', { class: 'choice' }, input, ...content);
    };
    return h('article', { class: 'accuse' },
      h('h2', {}, 'Name the killer'),
      h('fieldset', {}, h('legend', {}, 'Who did it?'),
        h('div', { class: 'faces small' }, c.people.filter((p) => p.id !== c.victim).map((p) =>
          h('div', { class: game.progress.marks[p.id] === 'out' ? 'out' : '' }, radio('who', p.id, () => (who = p.id), face(p, 76), h('span', {}, p.first)))))),
      h('fieldset', {}, h('legend', {}, 'Where was it done?'),
        h('div', { class: 'chips' }, c.setting.places.map((p, i) => radio('where', i, () => (where = i), p.name)))),
      h('fieldset', {}, h('legend', {}, 'With what?'),
        h('div', { class: 'chips' }, c.setting.weapons.map((w, i) => radio('what', i, () => (what = i), w.name)))),
      answer, go_);
  });
}

/** Null when the accusation holds, or why it falls apart. */
function judge(who: number, where: number, what: number): string | null {
  const { truth, people } = game.case;
  const p = people[who]!;
  if (who !== truth.killer) {
    const finding = solve(worldOf(game.case), game.known).find((f) => f.person === who)!;
    return finding.possible
      ? `${p.first} walks free. There is evidence that clears ${p.female ? 'her' : 'him'}, and you haven’t found it yet.`
      : `${p.first} walks free. ${explain(game.case, finding, game.known)}`;
  }
  const wrong = [where !== truth.scene && 'the place', what !== truth.weapon && 'the weapon'].filter(Boolean).join(' and ');
  return wrong === '' ? null : `The case doesn’t hold in court. You have ${wrong} wrong.`;
}

// ------------------------------------------------------------------- the ending

let filming: AbortController | null = null;

function verdict(): HTMLElement {
  const c = game.case;
  const { truth } = c;
  const k = c.people[truth.killer]!;
  const v = c.people[c.victim]!;
  show ??= new Show(c);
  const film = show;
  const all = game.everything;
  const findings = solve(worldOf(c), all).filter((f) => !f.possible);
  const tricks = c.clues.filter((x) => x.staged);
  const size = Math.min(stage.clientWidth, innerHeight - 170, 760);
  const px = Math.round(size * Math.min(2, devicePixelRatio || 1));
  const canvas = h('canvas', { width: px, height: px, style: `width:${size}px;height:${size}px`, role: 'img', 'aria-label': 'The evening as it really happened' });
  const g = canvas.getContext('2d')!;
  let t = 0;
  let playing = false;
  let last = 0;
  let frame = 0;
  let cue = 0;
  const caption = h('p', { class: 'unseen', 'aria-live': 'polite' });
  const scrub = h('input', { type: 'range', min: '0', max: String(film.duration), step: '0.05', value: '0', 'aria-label': 'Time in the replay' });
  const playButton = h('button', { type: 'button', class: 'main', onclick: () => play(!playing) }, 'Play the evening');
  const paint = (): void => {
    film.draw(g, px, t);
    scrub.value = String(t);
    const text = film.captionAt(t);
    if (caption.textContent !== text) caption.textContent = text;
  };
  const tick = (now: number): void => {
    if (!playing) return;
    frame = requestAnimationFrame(tick);
    t = Math.min(film.duration, t + Math.min(0.1, Math.max(0, (now - last) / 1000)));
    last = now;
    while (cue < film.cues.length && film.cues[cue]!.at <= t) sound.play(film.cues[cue++]!.kind);
    paint();
    if (t >= film.duration) play(false);
  };
  function play(on: boolean): void {
    playing = on;
    playButton.textContent = on ? 'Pause' : t >= film.duration ? 'Play it again' : 'Play the evening';
    cancelAnimationFrame(frame);
    if (!on) return;
    if (t >= film.duration) t = 0;
    cue = film.cues.findIndex((x) => x.at >= t);
    if (cue < 0) cue = film.cues.length;
    sound.start(WEATHER[c.setting.id]);
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
  scrub.addEventListener('input', () => {
    if (playing) play(false);
    t = Number(scrub.value);
    playButton.textContent = 'Play the evening';
    paint();
  });
  paint();
  void document.fonts.ready.then(paint);
  stopView = () => {
    playing = false;
    cancelAnimationFrame(frame);
    filming?.abort();
    filming = null;
  };
  const won = game.progress.solved;
  const videoButton = h('button', { type: 'button', onclick: () => void saveVideo(videoButton) }, 'Save video');
  return h('div', { class: 'verdict' },
    h('header', {},
      h('h1', {}, won ? 'Case closed' : 'What really happened'),
      h('p', { class: 'big' }, `${fullName(k)} killed ${fullName(v)}. ${truth.motive}`)),
    h('div', { class: 'player' }, canvas, scrub,
      h('div', { class: 'row tight' }, playButton, videoButton, shareButton(won ? 'Copy result and link' : 'Copy link to this case', won))),
    caption,
    won ? h('p', { class: 'score' }, `${minutes(game.progress.seconds)}, ${counted(game.progress.hints, 'hint')}, ${counted(game.progress.wrong, 'wrong accusation')}`) : null,
    h('section', {}, h('h2', {}, 'The evening'),
      h('ol', { class: 'moments' }, film.chapters.map((m, i) => h('li', {}, h('button', { type: 'button', class: 'slip', onclick: () => { play(false); t = m.at + 0.01; play(true); canvas.scrollIntoView({ block: 'center' }); } },
        h('b', {}, clock(truth.moments[i]!.slot)), h('span', {}, m.text)))))),
    h('section', {}, h('h2', {}, 'Why nobody else'),
      h('ul', { class: 'why' }, findings.map((f) => h('li', {}, face(c.people[f.person]!, 52), h('p', {}, h('b', {}, c.people[f.person]!.first), ` ${explain(c, f, all)}`))))),
    tricks.length ? h('section', {}, h('h2', {}, 'What was meant to fool you'),
      h('ul', { class: 'why' }, tricks.map((x) => h('li', {}, x.at.kind === 'person' ? face(c.people[x.at.person]!, 52) : iconPic(x, 52), h('p', {}, h('b', {}, x.title), ` ${x.staged}`))))) : null,
    h('button', { type: 'button', class: 'main', onclick: () => go('cover') }, 'Another case'));
}
const counted = (n: number, thing: string): string => `${n === 0 ? 'no' : n} ${thing}${n === 1 ? '' : 's'}`;

// ------------------------------------------------------------------- keeping and sharing

/** A page that frames Coldcase can take over saving, since frames may not download. */
interface Host {
  save(blob: Blob, name: string): Promise<boolean>;
}
const host = (window as { coldcaseHost?: Host }).coldcaseHost;
const framed = window.self !== window.top;

function shareButton(label: string, result = false): HTMLElement {
  return h('button', { type: 'button', onclick: async () => {
    const url = framed ? game.link : `${location.href.split('#')[0]}#${game.link}`;
    const text = result
      ? `Coldcase: “${game.case.title}”, solved in ${minutes(game.progress.seconds)} with ${counted(game.progress.hints, 'hint')} and ${counted(game.progress.wrong, 'wrong accusation')}. Your turn: ${url}`
      : url;
    try {
      await navigator.clipboard.writeText(text);
      say(framed ? 'Code copied. Paste it into “Open a friend’s link or code”.' : 'Copied. Whoever opens it gets this exact case.');
    } catch {
      openSheet('Copy this', () => h('article', { class: 'rules' }, h('h2', {}, 'Copy this'), h('p', { class: 'copyme' }, text)));
    }
  } }, framed && !result ? 'Copy code for this case' : label);
}

async function saveVideo(button: HTMLButtonElement): Promise<void> {
  if (filming) {
    filming.abort();
    return;
  }
  const job = (filming = new AbortController());
  const name = `coldcase-${game.case.seed.replace(/[^\p{L}\p{N}]+/gu, '-')}`;
  button.textContent = 'Stop (0%)';
  try {
    const { renderFilm } = await import('./film');
    await document.fonts.ready;
    const file = await renderFilm(new Show(game.case), WEATHER[game.case.setting.id], (done) => (button.textContent = `Stop (${Math.round(done * 100)}%)`), job.signal);
    if (!file) say('This browser cannot make videos. A recent Chrome, Edge or Safari can.');
    else await hand(file.blob, `${name}.${file.extension}`);
  } catch {
    say(job.signal.aborted ? 'Video stopped. Nothing was saved.' : 'The video could not be made.');
  } finally {
    if (filming === job) filming = null;
    button.textContent = 'Save video';
  }
}

async function hand(blob: Blob, name: string): Promise<void> {
  if (host) {
    if (await host.save(blob, name)) say(`Saved ${name}.`);
    return;
  }
  const file = new File([blob], name, { type: blob.type });
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file] });
      return;
    } catch (error) {
      if ((error as Error).name === 'AbortError') return;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: name });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  say(`Saved ${name}.`);
}

// ------------------------------------------------------------------- startup

$('menu').addEventListener('click', menuSheet);
$('accuse').addEventListener('click', accuseSheet);
setInterval(() => {
  if (document.hidden || view === 'cover' || view === 'verdict') return;
  game.progress.seconds++;
  if (game.progress.seconds % 10 === 0) game.save();
}, 1000);
document.addEventListener('visibilitychange', () => {
  sound.sleep(document.hidden);
  if (document.hidden) game.save();
});
window.addEventListener('hashchange', () => fromLink());
let width = innerWidth;
window.addEventListener('resize', () => {
  // Phones fire this when the address bar slides away. Only width matters.
  if (innerWidth === width) return;
  width = innerWidth;
  if (view === 'town' || view === 'room' || view === 'verdict') refresh();
});
fromLink();
void document.fonts.load('600 40px "Grenze Gotisch Variable"');
