/** A room as a paper theatre: back wall, floor, furniture, light, and a cut frame in front. */
import type { Setting } from '../../core/settings';
import { alpha, box, dark, disc, flat, glow, light, line, mix, pen, poly, scatter, sheet, withScale, type Ctx } from './paper';
import { PROPS, tonesFor } from './props';

export const ROOM = 800;
const FLOOR_Y = 548;
const STAND_Y = 598;
/** Floor spots for things that lie where they fell. */
const FLOOR_SPOTS: Record<number, readonly [number, number]> = { [-1]: [316, 688], [-2]: [520, 706] };

/** Keep the outermost pieces clear of the cut frame. */
const inward = (x: number): number => 400 + (x - 400) * 0.86;

/** Position of a clue anchor, in room units. */
export function anchorSpot(setting: Setting, place: number, anchor: number): { x: number; y: number; floor: boolean } {
  if (anchor < 0) {
    const [x, y] = FLOOR_SPOTS[anchor]!;
    return { x, y, floor: true };
  }
  const [prop, x] = setting.places[place]!.props[anchor]!;
  const [dx, dy] = PROPS[prop].spot;
  return { x: Math.max(66, Math.min(734, inward(x) + dx)), y: STAND_Y + dy, floor: false };
}

function windowAt(c: Ctx, kind: 'arch' | 'square' | 'round' | 'none', x: number, y: number, wall: string, setting: Setting['id']): void {
  if (kind === 'none') return;
  const outline = (grow: number) => (): void => {
    if (kind === 'round') disc(c, x, y, 58 + grow)();
    else if (kind === 'square') box(c, x - 56 - grow, y - 66 - grow, 112 + grow * 2, 132 + grow * 2, 4)();
    else {
      c.moveTo(x - 52 - grow, y + 76 + grow);
      c.lineTo(x - 52 - grow, y - 26);
      c.quadraticCurveTo(x - 50 - grow, y - 88 - grow, x, y - 100 - grow);
      c.quadraticCurveTo(x + 50 + grow, y - 88 - grow, x + 52 + grow, y - 26);
      c.lineTo(x + 52 + grow, y + 76 + grow);
      c.closePath();
    }
  };
  sheet(c, light(wall, 0.24), outline(11), 5);
  c.save();
  c.beginPath();
  outline(0)();
  c.clip();
  const sky = c.createLinearGradient(0, y - 100, 0, y + 80);
  sky.addColorStop(0, '#142353');
  sky.addColorStop(1, '#4a6a9c');
  c.fillStyle = sky;
  c.fillRect(x - 80, y - 120, 160, 220);
  flat(c, '#f6edcf', disc(c, x + 22, y - 34, 15));
  if (setting === 'train') { flat(c, '#dbe6f2', poly(c, x - 80, y + 90, x - 80, y + 34, x - 30, y - 6, x + 6, y + 36, x + 40, y + 6, x + 80, y + 44, x + 80, y + 90)); }
  else if (setting === 'island') { flat(c, '#22497a', box(c, x - 80, y + 24, 160, 80, 0)); pen(c, 'rgba(255,255,255,0.35)', 2, () => { line(c, x - 40, y + 40, x - 8, y + 40)(); line(c, x + 4, y + 54, x + 36, y + 54)(); }); }
  else flat(c, '#17264d', () => { c.moveTo(x - 80, y + 90); c.lineTo(x - 80, y + 40); c.quadraticCurveTo(x - 20, y + 4, x + 20, y + 42); c.quadraticCurveTo(x + 50, y + 22, x + 80, y + 36); c.lineTo(x + 80, y + 90); });
  const r = scatter(Math.round(x));
  flat(c, 'rgba(255,255,255,0.75)', () => { for (let i = 0; i < 14; i++) disc(c, x - 60 + r() * 120, y - 90 + r() * 170, setting === 'train' ? 2.6 : 1.1)(); });
  c.restore();
  pen(c, light(wall, 0.24), 6, () => { line(c, x, y - (kind === 'arch' ? 98 : 64), x, y + (kind === 'arch' ? 76 : 64))(); line(c, x - 54, y, x + 54, y)(); });
}

export function paintRoom(c: Ctx, setting: Setting, place: number, size: number): void {
  const spec = setting.places[place]!;
  const tones = tonesFor(spec.wall);
  const r = scatter(place + 7);
  c.save();
  c.scale(size / ROOM, size / ROOM);
  withScale(size / ROOM, () => {
    // Wall.
    const wall = c.createLinearGradient(0, 0, 0, FLOOR_Y);
    wall.addColorStop(0, dark(spec.wall, 0.2));
    wall.addColorStop(1, light(spec.wall, 0.07));
    c.fillStyle = wall;
    c.fillRect(0, 0, ROOM, FLOOR_Y);
    c.save();
    if (setting.id === 'circus' && spec.window === 'none') {
      // Tent canvas, gathered at the top.
      flat(c, alpha('#fff0d0', 0.13), () => { for (let i = -5; i < 5; i++) poly(c, 400 + i * 60, 0, 430 + i * 60, 0, 440 + i * 118 + 16, FLOOR_Y, 400 + i * 118, FLOOR_Y)(); });
    } else if (setting.id === 'train' || place % 3 === 0) {
      pen(c, alpha('#ffffff', 0.07), 14, () => { for (let x = 20; x < ROOM; x += 46) line(c, x, 0, x, 430)(); });
    } else if (place % 3 === 1) {
      flat(c, alpha('#ffffff', 0.08), () => { for (let y = 30; y < 420; y += 54) for (let x = (y / 54) % 2 < 1 ? 20 : 48; x < ROOM; x += 56) { c.moveTo(x, y - 9); c.lineTo(x + 6, y); c.lineTo(x, y + 9); c.lineTo(x - 6, y); c.closePath(); } });
    } else {
      pen(c, alpha('#060a20', 0.16), 3, () => { for (let y = 34; y < FLOOR_Y; y += 40) { line(c, 0, y, ROOM, y)(); for (let x = (y / 40) % 2 < 1 ? 40 : 90; x < ROOM; x += 100) line(c, x, y, x, y + 40)(); } });
    }
    c.restore();
    const xs = spec.window === 'arch' ? [215, 585] : spec.window === 'square' ? [250, 550] : [400];
    for (const x of xs) windowAt(c, spec.window, x, 205, spec.wall, setting.id);
    if (setting.id === 'circus' && spec.window === 'none') {
      for (const [y, sag] of [[74, 60], [132, 74]] as const) {
        const hang = (t: number): [number, number] => [30 + 740 * t, y + sag * 4 * t * (1 - t)];
        pen(c, '#e8dcc0', 3, () => { for (let i = 0; i <= 24; i++) c.lineTo(...hang(i / 24)); });
        for (let i = 0; i < 13; i++) {
          const [x, top] = hang((i + 0.5) / 13);
          sheet(c, ['#c8443c', '#e2b13c', '#4aa3b5', '#f1e4c6'][(i + y) % 4]!, poly(c, x - 17, top, x + 17, top, x, top + 34), 3);
        }
      }
    } else if (spec.window === 'none') {
      sheet(c, light(spec.wall, 0.13), box(c, 130, 92, 540, 13, 3), 5);
      for (let i = 0; i < 6; i++) {
        const x = 170 + i * 92;
        pen(c, tones.metal, 4, line(c, x, 104, x, 126 + r() * 20));
        if (setting.id === 'theatre') {
          sheet(c, '#ffe2a0', disc(c, x, 142, 13, 16), 3);
          glow(c, x, 142, 66, '#ffc868', 0.45);
        } else sheet(c, [tones.wood, '#8c97a8', tones.soft][i % 3]!, i % 2 ? disc(c, x, 154, 21) : box(c, x - 13, 130, 26, 46, 6), 4);
      }
    }
    // Skirting and floor.
    sheet(c, dark(spec.wall, 0.4), box(c, -5, FLOOR_Y - 26, ROOM + 10, 28, 0), 4);
    const floor = c.createLinearGradient(0, FLOOR_Y, 0, ROOM);
    floor.addColorStop(0, dark(spec.floor, 0.12));
    floor.addColorStop(1, light(spec.floor, 0.14));
    c.fillStyle = floor;
    c.fillRect(0, FLOOR_Y, ROOM, ROOM - FLOOR_Y);
    pen(c, alpha('#05081a', 0.3), 2.4, () => {
      for (let i = -9; i <= 9; i++) line(c, 400 + i * 48, FLOOR_Y, 400 + i * 108, ROOM)();
    });
    sheet(c, mix(spec.wall, '#d8c9a4', 0.22), disc(c, 400, 700, 292, 66), 2);
    pen(c, alpha('#fff3d0', 0.32), 4, disc(c, 400, 700, 266, 55));
    // Furniture, back to front in the order it is listed.
    for (const [name, x] of spec.props) {
      flat(c, 'rgba(4,7,24,0.3)', disc(c, inward(x), STAND_Y + 3, 88, 11));
      c.save();
      c.translate(inward(x), STAND_Y);
      PROPS[name].draw(c, tones);
      c.restore();
    }
    // Lamplight in the middle, night at the edges.
    c.save();
    c.globalCompositeOperation = 'multiply';
    const shade = c.createRadialGradient(400, 430, 130, 400, 430, 590);
    shade.addColorStop(0, '#fff6e4');
    shade.addColorStop(0.55, '#c9b9c4');
    shade.addColorStop(1, '#3d4378');
    c.fillStyle = shade;
    c.fillRect(0, 0, ROOM, ROOM);
    c.restore();
    glow(c, 400, 340, 420, '#ffc978', 0.17);
    paintFrame(c, spec.wall);
  });
  c.restore();
}

/** Three cut borders, each nearer and darker, like the front of a toy theatre. */
export function paintFrame(c: Ctx, wall: string): void {
  const cut = (inset: number, wave: number, phase: number) => (): void => {
    c.rect(-20, -20, ROOM + 40, ROOM + 40);
    const steps = 22;
    const at = (side: number, i: number): [number, number] => {
      const t = (i / steps) * (ROOM - inset * 2) + inset;
      const d = inset + wave * Math.abs(Math.sin((i / steps) * Math.PI * 5 + phase));
      return side === 0 ? [t, d * 0.9] : side === 1 ? [ROOM - d, t] : side === 2 ? [ROOM - t, ROOM - d * 0.7] : [d, ROOM - t];
    };
    for (let side = 0; side < 4; side++) for (let i = 0; i <= steps; i++) {
      const [x, y] = at(side, i);
      if (side === 0 && i === 0) c.moveTo(x, y);
      else c.lineTo(x, y);
    }
    c.closePath();
  };
  [[30, 13, 0.6, 0.45], [17, 13, 1.8, 0.68], [6, 11, 3, 0.85]].forEach(([inset, wave, phase, t]) => {
    c.save();
    c.shadowColor = 'rgba(4,7,24,0.7)';
    c.shadowBlur = 16;
    c.shadowOffsetY = 4;
    c.fillStyle = dark(wall, t!);
    c.beginPath();
    cut(inset!, wave!, phase!)();
    c.fill('evenodd');
    c.restore();
  });
}
