/**
 * The replay: the whole evening played back as it really happened. A pure
 * function of time, so scrubbing, live playback and the film all agree.
 */
import { SLOTS, clock, type Case, type Moment } from '../core/model';
import { dark, disc, flat, glow, pen, line, sheet, box, withScale, type Ctx } from './art/paper';
import { MAP, SPOTS, WEATHER, paintMap, paintWeather, standing } from './art/maps';
import { ROOM, paintRoom } from './art/rooms';
import { figure, token } from './art/people';
import { icon } from './art/icons';

const INTRO = 2.6;
const SLOT_SECONDS = 0.95;
const SCENE: Record<Moment['kind'], number> = {
  secret: 3.4, last: 3.2, take: 3.6, murder: 5, move: 3.6, stage: 3.6, hide: 3.6, fled: 3.6,
};
const OUTRO = 4;

type Part =
  | { kind: 'intro' | 'outro'; from: number; to: number }
  | { kind: 'slot'; from: number; to: number; slot: number }
  | { kind: 'scene'; from: number; to: number; moment: Moment };

export interface Cue {
  at: number;
  kind: 'tick' | 'bell' | 'murder' | 'page';
}

const ease = (t: number): number => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (t: number): number => Math.max(0, Math.min(1, t));

export class Show {
  readonly duration: number;
  readonly cues: Cue[] = [];
  private readonly parts: Part[] = [];
  private pictures = new Map<string, HTMLCanvasElement>();

  constructor(private readonly c: Case) {
    let t = 0;
    const add = (length: number, part: (from: number, to: number) => Part): void => {
      this.parts.push(part(t, t + length));
      t += length;
    };
    add(INTRO, (from, to) => ({ kind: 'intro', from, to }));
    for (let slot = 0; slot < SLOTS; slot++) {
      this.cues.push({ at: t, kind: slot % 6 === 0 ? 'bell' : 'tick' });
      add(SLOT_SECONDS, (from, to) => ({ kind: 'slot', from, to, slot }));
      for (const moment of c.truth.moments) {
        if (moment.slot !== slot) continue;
        this.cues.push(moment.kind === 'murder' ? { at: t + 1.9, kind: 'murder' } : { at: t, kind: 'page' });
        add(SCENE[moment.kind], (from, to) => ({ kind: 'scene', from, to, moment }));
      }
    }
    this.cues.push({ at: t, kind: 'bell' });
    add(OUTRO, (from, to) => ({ kind: 'outro', from, to }));
    this.duration = t;
  }

  /** Where the marks go on the scrubber. */
  get chapters(): { at: number; text: string; kind: Moment['kind'] }[] {
    return this.parts.flatMap((p) => (p.kind === 'scene' ? [{ at: p.from, text: p.moment.text, kind: p.moment.kind }] : []));
  }

  captionAt(t: number): string {
    const part = this.partAt(t);
    return part.kind === 'scene' ? `${clock(part.moment.slot)}. ${part.moment.text}` : '';
  }

  private partAt(t: number): Part {
    return this.parts.find((p) => t < p.to) ?? this.parts[this.parts.length - 1]!;
  }

  private cached(key: string, size: number, paint: (c: Ctx) => void): HTMLCanvasElement {
    const name = `${key}/${size}`;
    let found = this.pictures.get(name);
    if (!found) {
      if (this.pictures.size > 14) this.pictures.delete(this.pictures.keys().next().value!);
      found = document.createElement('canvas');
      found.width = found.height = size;
      paint(found.getContext('2d')!);
      this.pictures.set(name, found);
    }
    return found;
  }

  draw(g: Ctx, size: number, t: number): void {
    const time = Math.max(0, Math.min(this.duration - 0.001, t));
    const part = this.partAt(time);
    g.setTransform(1, 0, 0, 1, 0, 0);
    const local = time - part.from;
    if (part.kind === 'scene') {
      // The room opens out of its place on the map, and folds back into it.
      const open = ease(clamp(local / 0.55)) * ease(clamp((part.to - time) / 0.4));
      if (open < 1) this.drawMap(g, size, part.moment.slot, 1, time);
      this.drawScene(g, size, part.moment, local, part.to - part.from, open);
      return;
    }
    const slot = part.kind === 'slot' ? part.slot : part.kind === 'intro' ? 0 : SLOTS - 1;
    this.drawMap(g, size, slot, part.kind === 'slot' ? clamp(local / (SLOT_SECONDS * 0.7)) : 1, time);
    if (part.kind === 'intro') this.banner(g, size, this.c.title, `19:00, ${this.c.setting.name}`, clamp(local / 0.4) * clamp((part.to - time) / 0.5));
    if (part.kind === 'outro') {
      const { people, truth } = this.c;
      this.banner(g, size, `${people[truth.killer]!.first} ${people[truth.killer]!.surname} did it.`, truth.motive, clamp(local / 0.5));
    }
  }

  private drawMap(g: Ctx, size: number, slot: number, moved: number, time: number): void {
    const { setting, people, truth, victim } = this.c;
    g.drawImage(this.cached('map', size, (c) => paintMap(c, setting, size)), 0, 0);
    paintWeather(g, WEATHER[setting.id], size, time);
    const place = (who: number, at: number): { x: number; y: number } => {
      const here = truth.where[who]![at]!;
      const group = people.filter((p) => truth.where[p.id]![at] === here).map((p) => p.id);
      return standing(SPOTS[setting.id][here]!, group.indexOf(who), group.length);
    };
    g.save();
    g.scale(size / MAP, size / MAP);
    withScale(size / MAP, () => {
      for (const p of people) {
        const to = place(p.id, slot);
        const from = slot > 0 ? place(p.id, slot - 1) : to;
        const e = ease(moved);
        const far = Math.hypot(to.x - from.x, to.y - from.y);
        const dead = p.id === victim && (slot > truth.slot || (slot === truth.slot && moved >= 1 && this.after(time)));
        g.save();
        g.translate(from.x + (to.x - from.x) * e, from.y + (to.y - from.y) * e - Math.sin(Math.PI * e) * Math.min(46, far * 0.16));
        token(g, p, setting.id, 25, dead);
        g.restore();
      }
      this.clockFace(g, slot + moved);
    });
    g.restore();
  }

  private after(time: number): boolean {
    const murder = this.parts.find((p) => p.kind === 'scene' && p.moment.kind === 'murder');
    return murder !== undefined && time >= murder.from + 2;
  }

  private clockFace(g: Ctx, slot: number): void {
    const [x, y] = [915, 925];
    sheet(g, '#26305a', disc(g, x, y, 66), 9);
    sheet(g, '#eef1f6', disc(g, x, y, 57), 3);
    const minutes = 19 * 60 + slot * 10;
    const hand = (turn: number, length: number, width: number, colour: string): void => {
      const a = turn * Math.PI * 2 - Math.PI / 2;
      pen(g, colour, width, line(g, x, y, x + length * Math.cos(a), y + length * Math.sin(a)));
    };
    flat(g, '#26305a', () => { for (let i = 0; i < 12; i++) disc(g, x + 47 * Math.cos((i * Math.PI) / 6), y + 47 * Math.sin((i * Math.PI) / 6), i % 3 ? 2 : 4)(); });
    hand((minutes % 720) / 720, 27, 7, '#26305a');
    hand((minutes % 60) / 60, 41, 4.5, '#c8372d');
    flat(g, '#26305a', disc(g, x, y, 6));
  }

  private drawScene(g: Ctx, size: number, m: Moment, t: number, length: number, open: number): void {
    const { setting } = this.c;
    const spot = SPOTS[setting.id][m.place]!;
    const k = size / MAP;
    const k0 = Math.max(0.12, spot.w / MAP);
    const s = k0 + (1 - k0) * open;
    const [cx, cy] = [(spot.x + spot.w / 2) * k, (spot.y + spot.h / 2) * k];
    const x = cx + (size / 2 - cx) * open - (size * s) / 2;
    const y = cy + (size / 2 - cy) * open - (size * s) / 2;
    g.save();
    g.globalAlpha = clamp(open * 3);
    g.translate(x, y);
    g.scale(s, s);
    g.drawImage(this.cached(`room${m.place}`, size, (c) => paintRoom(c, setting, m.place, size)), 0, 0);
    g.save();
    g.scale(size / ROOM, size / ROOM);
    withScale((size / ROOM) * s, () => this.act(g, m, t, length));
    g.restore();
    g.restore();
    if (open >= 1) this.caption(g, size, `${clock(m.slot)}`, m.text, clamp((t - 0.55) / 0.3) * clamp((length - t - 0.4) / 0.25));
  }

  private act(g: Ctx, m: Moment, t: number, length: number): void {
    const { setting, people, truth } = this.c;
    const u = clamp((t - 0.5) / (length - 1.1));
    const weapon = setting.weapons[truth.weapon]!;
    const hold = (c: Ctx): void => icon(c, weapon.icon, 96);
    const stand = (id: number, x: number, y: number, pose: Parameters<typeof figure>[3] = {}, k = 1.08): void => {
      g.save();
      g.translate(x, y);
      g.scale(k, k);
      figure(g, people[id]!, setting.id, pose);
      g.restore();
    };
    const sway = Math.sin(t * 3) * 3;
    const [a, b] = m.who as [number, number];
    switch (m.kind) {
      case 'secret':
        if (b === undefined) stand(a, 400 + sway, 712);
        else {
          stand(a, 300 + 24 * ease(u), 712);
          stand(b, 500 - 24 * ease(u), 712);
          if (u > 0.4) { g.save(); g.translate(400, 330 - 20 * u); g.globalAlpha *= clamp((u - 0.4) * 4); icon(g, 'heart', 70); g.restore(); }
        }
        break;
      case 'last':
        stand(a, 250, 712);
        stand(b, 470 + 260 * ease(clamp((u - 0.35) / 0.65)), 712);
        break;
      case 'take': {
        const got = u > 0.45;
        if (!got) { g.save(); g.translate(400, 470); icon(g, weapon.icon, 110); glow(g, 0, 0, 120, '#ffe2a0', 0.5); g.restore(); }
        stand(a, 250 + 90 * ease(clamp(u / 0.45)) - 120 * ease(clamp((u - 0.55) / 0.45)), 712, got ? { hold } : {});
        break;
      }
      case 'murder': {
        // Silhouettes, then the lights go out. What happens is left to the dark.
        const blow = 1.9;
        const step = ease(clamp((t - 0.5) / 1.2));
        if (t < blow) {
          stand(b, 500, 712);
          stand(a, 150 + 190 * step, 712, { hold, raised: t > 1.15 });
          g.fillStyle = `rgba(5,7,24,${0.25 + 0.6 * clamp((t - 0.6) / 1.2)})`;
          g.fillRect(-20, -20, ROOM + 40, ROOM + 40);
        } else if (t < blow + 1.1) {
          g.fillStyle = '#05071a';
          g.fillRect(-20, -20, ROOM + 40, ROOM + 40);
        } else {
          g.save(); g.translate(430, 706); g.scale(1.25, 1); icon(g, 'body', 210); g.restore();
          stand(a, 300 - 260 * ease(clamp((t - blow - 1.5) / 1.5)), 690, { hold });
          g.fillStyle = `rgba(5,7,24,${0.85 - 0.5 * clamp((t - blow - 1.1) / 0.8)})`;
          g.fillRect(-20, -20, ROOM + 40, ROOM + 40);
        }
        break;
      }
      case 'move':
        g.save(); g.translate(660 - 230 * ease(u), 712); icon(g, 'body', 190); g.restore();
        stand(a, 520 - 230 * ease(u), 704);
        g.fillStyle = 'rgba(5,7,24,0.4)';
        g.fillRect(-20, -20, ROOM + 40, ROOM + 40);
        break;
      case 'stage': {
        const planted = this.c.clues.find((x) => x.staged === m.text);
        if (truth.bodyAt === m.place) { g.save(); g.translate(500, 716); icon(g, 'body', 180); g.restore(); }
        stand(a, 260, 706);
        if (planted) { g.save(); g.translate(330 + 20 * u, 500 + 200 * ease(clamp((u - 0.2) / 0.5))); icon(g, planted.icon, 84); g.restore(); }
        g.fillStyle = 'rgba(5,7,24,0.32)';
        g.fillRect(-20, -20, ROOM + 40, ROOM + 40);
        break;
      }
      case 'hide':
        stand(a, 330 - 200 * ease(clamp((u - 0.55) / 0.45)), 712, u < 0.5 ? { hold } : {});
        if (u >= 0.5) { g.save(); g.translate(470, 560); g.globalAlpha *= 1 - 0.55 * clamp((u - 0.5) * 3); icon(g, weapon.icon, 96); g.restore(); }
        break;
      case 'fled':
        g.save(); g.translate(500, 716); icon(g, 'body', 190); g.restore();
        stand(a, u < 0.45 ? 130 + 120 * ease(u / 0.45) : 250 - 330 * ease((u - 0.45) / 0.55), 706);
        g.fillStyle = 'rgba(5,7,24,0.35)';
        g.fillRect(-20, -20, ROOM + 40, ROOM + 40);
        break;
    }
  }

  private wrap(g: Ctx, text: string, width: number): string[] {
    const out: string[] = [];
    let row = '';
    for (const word of text.split(' ')) {
      const next = row ? `${row} ${word}` : word;
      if (row && g.measureText(next).width > width) {
        out.push(row);
        row = word;
      } else row = next;
    }
    out.push(row);
    return out;
  }

  private caption(g: Ctx, size: number, time: string, text: string, shown: number): void {
    if (shown <= 0) return;
    const k = size / 1000;
    g.save();
    g.scale(k, k);
    g.globalAlpha = shown;
    withScale(k, () => {
      g.font = '500 37px "Alegreya Sans", system-ui, sans-serif';
      const rows = this.wrap(g, text, 720);
      const tall = 34 + rows.length * 44;
      const y = 74;
      sheet(g, '#e8edf4', box(g, 66, y, 868, tall, 8), 10);
      sheet(g, '#c8372d', box(g, 48, y - 24, 122, 54, 6), 6);
      g.fillStyle = '#ffffff';
      g.font = '700 32px "Alegreya Sans", system-ui, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(time, 109, y + 4);
      g.fillStyle = '#1d2748';
      g.font = '500 37px "Alegreya Sans", system-ui, sans-serif';
      g.textAlign = 'left';
      rows.forEach((row, i) => g.fillText(row, 190, y + 40 + i * 44));
    });
    g.restore();
  }

  private banner(g: Ctx, size: number, title: string, below: string, shown: number): void {
    const k = size / 1000;
    g.save();
    g.scale(k, k);
    g.globalAlpha = shown;
    g.fillStyle = 'rgba(8,11,34,0.5)';
    g.fillRect(0, 0, 1000, 1000);
    withScale(k, () => {
      const display = (px: number): string => `600 ${px}px "Grenze Gotisch Variable", Georgia, serif`;
      let px = 92;
      g.font = display(px);
      let rows = this.wrap(g, title, 800);
      if (rows.length > 2) { px = 74; g.font = display(px); rows = this.wrap(g, title, 800); }
      g.font = '500 38px "Alegreya Sans", system-ui, sans-serif';
      const small = this.wrap(g, below, 760);
      const tall = rows.length * px + small.length * 48 + 96;
      const y = 500 - tall / 2;
      sheet(g, dark('#8a2032', 0.1), box(g, 60, y - 12, 880, tall + 24, 10), 16);
      sheet(g, '#e8edf4', box(g, 74, y, 852, tall, 6), 6);
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#1d2748';
      g.font = display(px);
      rows.forEach((row, i) => g.fillText(row, 500, y + 42 + px * (i + 0.5)));
      g.font = '500 38px "Alegreya Sans", system-ui, sans-serif';
      small.forEach((row, i) => g.fillText(row, 500, y + 60 + rows.length * px + 48 * (i + 0.5)));
    });
    g.restore();
  }
}
