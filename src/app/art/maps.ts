/** The four overviews. Every place has a rectangle to tap and a row where people stand. */
import type { Setting } from '../../core/settings';
import { alpha, box, dark, disc, flat, glow, light, line, mix, pen, poly, scatter, sheet, withScale, type Ctx } from './paper';

export const MAP = 1000;
export interface Spot {
  x: number;
  y: number;
  w: number;
  h: number;
}
const at = (x: number, y: number, w: number, h: number): Spot => ({ x, y, w, h });

/** Indexed like the setting's places. */
export const SPOTS: Record<Setting['id'], readonly Spot[]> = {
  village: [
    at(270, 420, 210, 190), at(70, 130, 180, 230), at(746, 440, 190, 170), at(56, 452, 180, 158), at(330, 190, 200, 160),
    at(330, 700, 190, 165), at(80, 670, 190, 200), at(610, 130, 290, 220), at(520, 450, 186, 160), at(610, 725, 260, 150),
  ],
  train: [
    at(700, 452, 240, 150), at(446, 452, 230, 150), at(190, 452, 232, 150), at(60, 742, 262, 150), at(346, 742, 262, 150),
    at(306, 162, 186, 150), at(518, 162, 182, 150), at(632, 742, 300, 150), at(102, 162, 178, 150), at(728, 142, 176, 170),
  ],
  island: [
    at(400, 470, 176, 142), at(590, 470, 176, 142), at(400, 314, 176, 142), at(210, 470, 176, 142), at(590, 626, 176, 130),
    at(400, 626, 176, 130), at(48, 170, 150, 330), at(70, 760, 230, 140), at(800, 480, 166, 150), at(590, 314, 176, 142),
  ],
  theatre: [
    at(300, 330, 300, 230), at(620, 330, 310, 230), at(70, 330, 212, 150), at(70, 660, 212, 150), at(70, 495, 212, 150),
    at(300, 150, 300, 165), at(300, 576, 300, 105), at(620, 745, 146, 145), at(620, 576, 310, 150), at(300, 696, 300, 160),
  ],
};
/** Where the `i`th of `n` people stands inside a place, and how big they are. */
export function standing(spot: Spot, i: number, n: number): { x: number; y: number } {
  const perRow = Math.max(3, Math.floor(spot.w / 52));
  const rows = Math.ceil(n / perRow);
  const row = Math.floor(i / perRow);
  const inRow = row === rows - 1 ? n - row * perRow : perRow;
  const gap = Math.min(54, (spot.w - 40) / Math.max(1, inRow));
  return {
    x: spot.x + spot.w / 2 + ((i % perRow) - (inRow - 1) / 2) * gap,
    y: spot.y + spot.h - 34 - (rows - 1 - row) * 46,
  };
}

function sky(c: Ctx, top: string, bottom: string, stars: number): void {
  const g = c.createLinearGradient(0, 0, 0, MAP);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  c.fillStyle = g;
  c.fillRect(0, 0, MAP, MAP);
  const r = scatter(stars + 3);
  flat(c, 'rgba(255,250,230,0.8)', () => { for (let i = 0; i < stars; i++) disc(c, r() * MAP, r() * 420, 0.8 + r() * 1.6)(); });
}
const moon = (c: Ctx, x: number, y: number, r: number): void => {
  glow(c, x, y, r * 5, '#cfdcf5', 0.4);
  sheet(c, '#f4ebcd', disc(c, x, y, r), 4);
  flat(c, 'rgba(160,150,120,0.35)', () => { disc(c, x - r * 0.3, y - r * 0.2, r * 0.2)(); disc(c, x + r * 0.25, y + r * 0.35, r * 0.14)(); });
};
const hill = (c: Ctx, colour: string, y: number, wave: readonly number[], lift = 12): void =>
  sheet(c, colour, () => {
    c.moveTo(-20, MAP + 20);
    c.lineTo(-20, y);
    const step = (MAP + 40) / wave.length;
    wave.forEach((d, i) => c.quadraticCurveTo(-20 + step * (i + 0.5), y + d, -20 + step * (i + 1), y + (wave[(i + 1) % wave.length]! - d) * 0.2));
    c.lineTo(MAP + 20, MAP + 20);
    c.closePath();
  }, lift);
function lit(c: Ctx, x: number, y: number, w: number, h: number, r: number | number[] = 2): void {
  flat(c, '#ffd789', box(c, x, y, w, h, r));
  glow(c, x + w / 2, y + h / 2, Math.max(w, h) * 1.7, '#ffbf5e', 0.5);
  pen(c, 'rgba(50,30,30,0.7)', 2.6, () => { line(c, x + w / 2, y, x + w / 2, y + h)(); line(c, x, y + h * 0.48, x + w, y + h * 0.48)(); });
}
const tree = (c: Ctx, x: number, y: number, k: number, colour: string): void => {
  sheet(c, dark(colour, 0.4), box(c, x - 4 * k, y - 30 * k, 8 * k, 32 * k, 1), 3);
  for (const [dy, w] of [[-18, 34], [-46, 28], [-72, 20]] as const)
    sheet(c, colour, poly(c, x - w * k, y + dy * k, x, y + (dy - 44) * k, x + w * k, y + dy * k), 4);
};
const lampPost = (c: Ctx, x: number, y: number): void => {
  sheet(c, '#1d2440', () => { box(c, x - 3, y - 74, 6, 74, 1)(); poly(c, x - 11, y - 74, x + 11, y - 74, x + 8, y - 96, x - 8, y - 96)(); }, 3);
  flat(c, '#ffe2a0', box(c, x - 6, y - 92, 12, 16, 1));
  glow(c, x, y - 84, 92, '#ffc868', 0.7);
};

/** A room seen through a missing wall. */
function cell(c: Ctx, spot: Spot, wall: string, floor: string, seed: number): void {
  const { x, y, w, h } = spot;
  sheet(c, dark(wall, 0.45), box(c, x - 5, y - 5, w + 10, h + 10, 4), 5);
  const g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, light(wall, 0.04));
  g.addColorStop(1, light(wall, 0.24));
  c.fillStyle = g;
  c.fillRect(x, y, w, h);
  c.fillStyle = dark(floor, 0.05);
  c.fillRect(x, y + h - 15, w, 15);
  const r = scatter(seed + 40);
  // A hint of furniture, so rooms differ at a glance.
  for (let i = 0; i < 3; i++) {
    const px = x + 18 + (i * (w - 56)) / 2;
    const tall = 28 + r() * 40;
    sheet(c, mix(wall, r() < 0.5 ? '#6b442c' : '#1f2747', 0.55), r() < 0.5 ? box(c, px, y + h - 15 - tall, 26, tall, 3) : () => { box(c, px - 6, y + h - 47, 40, 8, 2)(); box(c, px + 9, y + h - 40, 8, 25, 1)(); }, 3);
  }
  glow(c, x + w / 2, y + 26, w * 0.72, '#ffcb74', 0.6);
  sheet(c, '#ffe6ac', poly(c, x + w / 2 - 6, y + 12, x + w / 2 + 6, y + 12, x + w / 2 + 14, y + 26, x + w / 2 - 14, y + 26), 2);
}

function house(c: Ctx, spot: Spot, wall: string, roof: string, kind: 'gable' | 'long' | 'low'): void {
  const { x, y, w, h } = spot;
  const eave = y + h * (kind === 'low' ? 0.42 : 0.44);
  sheet(c, wall, box(c, x + 10, eave - 4, w - 20, y + h - eave + 4, 2), 10);
  if (kind === 'gable') sheet(c, roof, poly(c, x - 4, eave, x + w / 2, y, x + w + 4, eave), 8);
  else sheet(c, roof, poly(c, x - 4, eave, x + 24, y + h * 0.12, x + w - 24, y + h * 0.12, x + w + 4, eave), 8);
  pen(c, 'rgba(0,0,0,0.16)', 2.4, () => { for (let i = 1; i < 4; i++) line(c, x + 14 + i * 5, eave - i * h * 0.09, x + w - 14 - i * 5, eave - i * h * 0.09)(); });
}

function village(c: Ctx, s: Setting): void {
  sky(c, '#121b45', '#5a6f9e', 90);
  moon(c, 520, 88, 34);
  hill(c, '#33457a', 250, [-70, 20, -80, 30, -50]);
  hill(c, '#2a4a62', 350, [-36, 26, -30, 34, -20]);
  for (const [x, y] of [[286, 372], [576, 366], [930, 362], [30, 366]] as const) tree(c, x, y, 0.95, '#2f6157');
  const [inn, church, bakery, doctor, school, smithy, mill, manor, post, boat] = SPOTS.village as [Spot, Spot, Spot, Spot, Spot, Spot, Spot, Spot, Spot, Spot];
  const w = (i: number): string => light(s.places[i]!.wall, 0.12);
  // Church with a tower.
  house(c, at(church.x + 34, church.y + 86, 146, 144), w(1), '#39406a', 'gable');
  sheet(c, light(w(1), 0.08), box(c, church.x, church.y + 72, 60, 158, 2), 8);
  sheet(c, '#2f3560', poly(c, church.x - 8, church.y + 76, church.x + 30, church.y - 24, church.x + 68, church.y + 76), 8);
  pen(c, '#e2c06a', 5, () => { line(c, church.x + 30, church.y - 26, church.x + 30, church.y - 52)(); line(c, church.x + 21, church.y - 42, church.x + 39, church.y - 42)(); });
  lit(c, church.x + 20, church.y + 96, 20, 36, [10, 10, 0, 0]);
  lit(c, church.x + 96, church.y + 156, 22, 36, [11, 11, 0, 0]);
  // School with a bell.
  house(c, school, w(4), '#7a4038', 'long');
  sheet(c, '#8a4a3e', () => { box(c, school.x + 82, school.y - 14, 38, 38, 2)(); poly(c, school.x + 74, school.y - 12, school.x + 101, school.y - 38, school.x + 128, school.y - 12)(); }, 5);
  flat(c, '#e2c06a', disc(c, school.x + 101, school.y + 6, 8));
  for (const dx of [28, 86, 144]) lit(c, school.x + dx, school.y + 84, 28, 30);
  // Manor.
  house(c, manor, w(7), '#2b3468', 'long');
  for (const dx of [14, 226]) { sheet(c, light(w(7), 0.06), box(c, manor.x + dx, manor.y + 60, 50, 160, 2), 7); sheet(c, '#2b3468', poly(c, manor.x + dx - 7, manor.y + 62, manor.x + dx + 25, manor.y + 4, manor.x + dx + 57, manor.y + 62), 6); }
  for (const dx of [28, 88, 134, 180, 240]) lit(c, manor.x + dx, manor.y + 112, 22, 32, [10, 10, 0, 0]);
  hill(c, '#2c5559', 604, [-22, 16, -18, 20, -16], 14);
  // The street.
  sheet(c, '#5c6478', () => { c.moveTo(-20, 640); c.bezierCurveTo(260, 596, 640, 664, 1020, 612); c.lineTo(1020, 662); c.bezierCurveTo(640, 712, 260, 650, -20, 690); c.closePath(); }, 5);
  house(c, inn, w(0), '#5a2f3a', 'gable');
  for (const dx of [32, 92, 150]) lit(c, inn.x + dx, inn.y + 104, 28, 34);
  sheet(c, '#d9a441', disc(c, inn.x + 105, inn.y + 56, 15), 4);
  house(c, bakery, w(2), '#8a4a2e', 'long');
  sheet(c, '#a8603c', box(c, bakery.x + 132, bakery.y - 8, 26, 58, 2), 5);
  sheet(c, '#f1ead8', () => { for (let i = 0; i < 6; i++) box(c, bakery.x + 16 + i * 27, bakery.y + 82, 14, 16, [0, 0, 7, 7])(); }, 3);
  for (const dx of [34, 112]) lit(c, bakery.x + dx, bakery.y + 102, 40, 28);
  house(c, doctor, w(3), '#2f5f63', 'gable');
  lit(c, doctor.x + 34, doctor.y + 88, 30, 32); lit(c, doctor.x + 112, doctor.y + 88, 30, 32);
  sheet(c, '#f1ead8', disc(c, doctor.x + 90, doctor.y + 46, 15), 3);
  flat(c, '#c8372d', () => { box(c, doctor.x + 87, doctor.y + 36, 6, 20, 0)(); box(c, doctor.x + 80, doctor.y + 43, 20, 6, 0)(); });
  house(c, post, w(8), '#6a2f3c', 'long');
  for (const dx of [28, 78, 128]) lit(c, post.x + dx, post.y + 88, 28, 30);
  hill(c, '#24474a', 868, [-20, 14, -14, 8, 26], 16);
  sheet(c, '#3a6b8a', () => { c.moveTo(560, 1020); c.bezierCurveTo(600, 900, 820, 866, 1020, 868); c.lineTo(1020, 1020); c.closePath(); }, 4);
  pen(c, 'rgba(255,255,255,0.28)', 3, () => { for (const [x, y] of [[700, 930], [820, 912], [900, 960], [760, 976]] as const) line(c, x, y, x + 56, y)(); });
  // Smithy, mill and boathouse.
  house(c, smithy, w(5), '#3c3346', 'long');
  sheet(c, '#5b4a57', box(c, smithy.x + 24, smithy.y - 26, 30, 84, 2), 6);
  flat(c, '#ff9a3c', box(c, smithy.x + 98, smithy.y + 84, 62, 62, [28, 28, 0, 0]));
  glow(c, smithy.x + 128, smithy.y + 116, 130, '#ff8a2c', 0.7);
  sheet(c, light(w(6), 0.08), poly(c, mill.x + 38, mill.y + 200, mill.x + 58, mill.y + 50, mill.x + 130, mill.y + 50, mill.x + 152, mill.y + 200), 10);
  sheet(c, '#5a3f33', () => { c.moveTo(mill.x + 48, mill.y + 54); c.quadraticCurveTo(mill.x + 94, mill.y - 14, mill.x + 140, mill.y + 54); c.closePath(); }, 6);
  lit(c, mill.x + 80, mill.y + 112, 28, 34);
  c.save(); c.translate(mill.x + 94, mill.y + 44); c.rotate(0.35);
  for (let i = 0; i < 4; i++) { c.rotate(Math.PI / 2); sheet(c, '#e6dcc4', () => { box(c, 5, -13, 92, 24, 2)(); }, 5); pen(c, '#7d6a4b', 2.4, () => { for (let d = 20; d < 95; d += 16) line(c, d, -13, d, 11)(); line(c, 0, 0, 97, 0)(); }); }
  flat(c, '#5a3f33', disc(c, 0, 0, 9)); c.restore();
  house(c, boat, w(9), '#2c4a55', 'low');
  flat(c, '#152a35', box(c, boat.x + 84, boat.y + 84, 92, 66, [40, 40, 0, 0]));
  lit(c, boat.x + 30, boat.y + 88, 30, 28); lit(c, boat.x + 200, boat.y + 88, 30, 28);
  sheet(c, '#7a5636', () => { box(c, boat.x + 70, boat.y + 146, 128, 12, 2)(); for (const d of [80, 128, 180]) box(c, boat.x + d, boat.y + 152, 8, 44, 1)(); }, 4);
  for (const [x, y] of [[250, 634], [500, 640], [726, 634], [950, 630]] as const) lampPost(c, x, y);
  for (const [x, y, k] of [[40, 900, 1.2], [296, 884, 0.9], [560, 872, 0.9]] as const) tree(c, x, y, k, '#2a5a4c');
}

function train(c: Ctx, s: Setting): void {
  sky(c, '#141c40', '#8496b8', 70);
  moon(c, 118, 96, 30);
  sheet(c, '#6b7ea8', poly(c, -20, 420, 120, 170, 230, 300, 380, 96, 520, 270, 690, 60, 860, 280, 1020, 130, 1020, 1020, -20, 1020), 10);
  flat(c, '#e8eff8', () => { poly(c, 380, 96, 336, 158, 366, 146, 386, 172, 410, 148, 436, 166)(); poly(c, 690, 60, 640, 126, 672, 112, 694, 144, 724, 112, 746, 128)(); poly(c, 120, 170, 86, 230, 118, 216, 140, 242, 166, 224)(); });
  hill(c, '#c9d6e8', 330, [-26, 20, -30, 24, -12]);
  const track = (y: number, x0: number, x1: number): void => {
    pen(c, '#4c3b38', 9, () => { for (let x = x0; x <= x1; x += 34) line(c, x, y + 4, x + 9, y + 18)(); });
    pen(c, '#39415c', 6, () => { line(c, x0, y, x1, y)(); line(c, x0 + 6, y + 14, x1 + 6, y + 14)(); });
  };
  const bend = (x: number, y0: number, y1: number, out: number): void => {
    for (const d of [0, 14]) pen(c, '#39415c', 6, () => { c.moveTo(x, y0 + d); c.bezierCurveTo(x + out, y0 + d, x + out, y1 + d, x, y1 + d); });
  };
  track(330, 90, 1000);
  bend(90, 330, 620, -112);
  hill(c, '#b3c4dc', 622, [-18, 16, -20, 14, -16]);
  track(620, 90, 960);
  bend(960, 620, 910, 96);
  hill(c, '#9db2cf', 914, [-14, 12, -16, 10, -12]);
  track(910, -20, 960);
  bend(960, 620, 910, 96);
  const spots = SPOTS.train;
  s.places.forEach((place, i) => {
    const q = spots[i]!;
    const engine = i === 9;
    if (engine) {
      sheet(c, '#2f3a5c', () => { box(c, q.x, q.y + 30, 108, q.h - 34, 6)(); }, 9);
      cell(c, at(q.x + 6, q.y + 36, 96, q.h - 52), place.wall, place.floor, i);
      sheet(c, '#26315a', box(c, q.x + 104, q.y + 66, 86, 84, [0, 40, 12, 0]), 8);
      sheet(c, '#1d2648', () => { poly(c, q.x + 146, q.y + 70, q.x + 172, q.y + 70, q.x + 180, q.y + 18, q.x + 138, q.y + 18)(); }, 6);
      glow(c, q.x + 214, q.y + 102, 84, '#ffe2a0', 0.5);
      flat(c, '#fff3cf', disc(c, q.x + 188, q.y + 102, 9));
      flat(c, 'rgba(235,240,250,0.55)', () => { disc(c, q.x + 146, q.y - 12, 24)(); disc(c, q.x + 112, q.y - 42, 30)(); disc(c, q.x + 58, q.y - 64, 36)(); });
    } else {
      sheet(c, mix(place.wall, '#2a1f35', 0.25), box(c, q.x - 6, q.y - 4, q.w + 12, q.h - 2, 9), 9);
      sheet(c, dark(place.wall, 0.42), () => { c.moveTo(q.x - 12, q.y + 6); c.quadraticCurveTo(q.x + q.w / 2, q.y - 26, q.x + q.w + 12, q.y + 6); c.closePath(); }, 5);
      cell(c, at(q.x + 6, q.y + 12, q.w - 12, q.h - 30), place.wall, place.floor, i);
      flat(c, '#f3f7fc', () => { c.moveTo(q.x - 10, q.y + 4); c.quadraticCurveTo(q.x + q.w / 2, q.y - 34, q.x + q.w + 10, q.y + 4); c.quadraticCurveTo(q.x + q.w / 2, q.y - 18, q.x - 10, q.y + 4); });
    }
    const n = engine ? 4 : 4;
    for (let k = 0; k < n; k++) {
      const wx = q.x + 26 + (k * (q.w - 52)) / (n - 1);
      sheet(c, '#2a2f45', disc(c, wx, q.y + q.h + 8, 15), 3);
      flat(c, '#8c97a8', disc(c, wx, q.y + q.h + 8, 6));
    }
  });
  for (const [x, y, k] of [[44, 420, 1], [150, 416, 0.7], [960, 440, 0.8], [30, 716, 0.9], [972, 712, 0.9], [60, 985, 1], [940, 990, 1.1]] as const) {
    tree(c, x, y, k, '#3f6470');
    flat(c, '#eef4fb', () => { for (const [dy, w] of [[-46, 15], [-74, 12], [-98, 9]] as const) poly(c, x - w * k, y + dy * k, x, y + (dy - 17) * k, x + w * k, y + dy * k)(); });
  }
}

function island(c: Ctx, s: Setting): void {
  sky(c, '#1b1b48', '#7a7fae', 90);
  moon(c, 850, 120, 40);
  flat(c, 'rgba(200,205,235,0.2)', () => { disc(c, 640, 190, 120, 16)(); disc(c, 330, 120, 140, 14)(); disc(c, 780, 250, 90, 12)(); });
  sheet(c, '#2c4a86', box(c, -20, 640, 1040, 400, 0), 6);
  sheet(c, '#574f78', () => {
    c.moveTo(10, 860); c.lineTo(20, 640); c.lineTo(44, 520); c.lineTo(214, 500); c.lineTo(250, 612); c.lineTo(390, 640);
    c.lineTo(780, 640); c.lineTo(980, 628); c.lineTo(996, 740); c.lineTo(930, 830); c.lineTo(700, 878); c.lineTo(330, 900); c.closePath();
  }, 14);
  sheet(c, '#6a628c', poly(c, 300, 636, 990, 620, 960, 700, 780, 676, 776, 780, 390, 780, 384, 690, 300, 700), 6);
  pen(c, alpha('#ffffff', 0.1), 4, () => { line(c, 60, 560, 110, 700, 90, 820)(); line(c, 220, 640, 260, 760)(); line(c, 850, 700, 830, 800)(); });
  const spots = SPOTS.island;
  // The hotel.
  sheet(c, '#8a6aa0', box(c, 196, 456, 584, 172, 4), 12);
  sheet(c, '#8a6aa0', box(c, 386, 300, 394, 170, 4), 8);
  sheet(c, '#3a2f66', poly(c, 366, 304, 420, 226, 746, 226, 800, 304), 9);
  sheet(c, '#3a2f66', poly(c, 184, 462, 214, 412, 386, 412, 386, 462), 7);
  sheet(c, '#8a6aa0', () => { box(c, 552, 168, 62, 70, 2)(); }, 5);
  sheet(c, '#3a2f66', poly(c, 540, 172, 583, 112, 626, 172), 6);
  lit(c, 570, 188, 26, 32, [12, 12, 0, 0]);
  pen(c, '#e2c06a', 4, line(c, 583, 112, 583, 74));
  sheet(c, '#c8372d', poly(c, 584, 76, 626, 86, 584, 98), 3);
  for (const x of [450, 510, 660, 716]) lit(c, x, 250, 22, 30);
  for (const i of [0, 1, 2, 3, 9, 4, 5]) cell(c, spots[i]!, s.places[i]!.wall, s.places[i]!.floor, i);
  // Lighthouse.
  const lh = spots[6]!;
  c.save(); c.globalCompositeOperation = 'screen';
  const beam = c.createLinearGradient(lh.x + 90, 0, 760, 0);
  beam.addColorStop(0, 'rgba(255,240,190,0.55)'); beam.addColorStop(1, 'rgba(255,240,190,0)');
  c.fillStyle = beam; c.beginPath(); poly(c, lh.x + 90, lh.y + 22, 780, lh.y - 130, 780, lh.y + 60, lh.x + 90, lh.y + 42)(); c.fill(); c.restore();
  sheet(c, '#ece4d6', poly(c, lh.x + 22, lh.y + 340, lh.x + 42, lh.y + 62, lh.x + 108, lh.y + 62, lh.x + 128, lh.y + 340), 10);
  flat(c, '#c8443c', () => { poly(c, lh.x + 38.5, lh.y + 112, lh.x + 111.5, lh.y + 112, lh.x + 115.6, lh.y + 168, lh.x + 34.4, lh.y + 168)(); });
  sheet(c, '#26305a', () => { box(c, lh.x + 30, lh.y + 52, 90, 13, 2)(); poly(c, lh.x + 40, lh.y + 4, lh.x + 75, lh.y - 38, lh.x + 110, lh.y + 4)(); }, 5);
  flat(c, '#fff0bd', box(c, lh.x + 48, lh.y + 6, 54, 46, 2)); glow(c, lh.x + 75, lh.y + 30, 150, '#ffeaa8', 0.95);
  flat(c, light(s.places[6]!.wall, 0.2), box(c, lh.x + 6, lh.y + 232, 138, 96, 6));
  cell(c, at(lh.x + 8, lh.y + 234, 134, 92), s.places[6]!.wall, s.places[6]!.floor, 6);
  // Greenhouse.
  const g = spots[8]!;
  sheet(c, '#5f9a70', () => { c.moveTo(g.x - 4, g.y + g.h); c.lineTo(g.x - 4, g.y + 48); c.quadraticCurveTo(g.x + g.w / 2, g.y - 44, g.x + g.w + 4, g.y + 48); c.lineTo(g.x + g.w + 4, g.y + g.h); c.closePath(); }, 9);
  flat(c, 'rgba(210,245,205,0.5)', () => { c.moveTo(g.x + 5, g.y + g.h - 6); c.lineTo(g.x + 5, g.y + 52); c.quadraticCurveTo(g.x + g.w / 2, g.y - 28, g.x + g.w - 5, g.y + 52); c.lineTo(g.x + g.w - 5, g.y + g.h - 6); });
  glow(c, g.x + g.w / 2, g.y + 70, 130, '#d9f5a8', 0.6);
  flat(c, '#2f6b48', () => { for (const [dx, k] of [[34, 1], [80, 1.3], [128, 0.9]] as const) for (const a of [-0.7, -0.2, 0.3, 0.8]) c.ellipse(g.x + dx + Math.sin(a) * 26 * k, g.y + g.h - 12 - Math.cos(a) * 34 * k, 8 * k, 26 * k, a, 0, Math.PI * 2); });
  pen(c, 'rgba(240,255,240,0.8)', 3, () => { for (const d of [0.25, 0.5, 0.75]) line(c, g.x + g.w * d, g.y + (d === 0.5 ? 4 : 18), g.x + g.w * d, g.y + g.h)(); line(c, g.x, g.y + 72, g.x + g.w, g.y + 72)(); });
  // Boat shed.
  const b = spots[7]!;
  house(c, b, light(s.places[7]!.wall, 0.12), '#33306a', 'long');
  flat(c, '#14243a', box(c, b.x + 76, b.y + 72, 84, 68, [36, 36, 0, 0]));
  lit(c, b.x + 28, b.y + 82, 28, 26); lit(c, b.x + 178, b.y + 82, 28, 26);
  for (const [y, colour, phase] of [[884, '#2a477f', 0], [930, '#223c70', 40], [972, '#1a305e', 10]] as const)
    sheet(c, colour, () => { c.moveTo(-60, 1040); c.lineTo(-60 + phase, y); for (let x = -60 + phase; x < 1060; x += 80) c.quadraticCurveTo(x + 40, y - 26, x + 80, y); c.lineTo(1060, 1040); c.closePath(); }, 7);
  sheet(c, '#e9e2d2', () => { c.moveTo(386, 902); c.lineTo(486, 902); c.lineTo(468, 930); c.lineTo(404, 930); c.closePath(); }, 4);
}

function theatre(c: Ctx, s: Setting): void {
  sky(c, '#1d1438', '#6a4670', 80);
  moon(c, 130, 110, 30);
  const r = scatter(5);
  for (let i = 0; i < 11; i++) {
    const h = 160 + r() * 240;
    const x = i * 95 - 20;
    sheet(c, '#33264f', box(c, x, 900 - h - 260, 90, h + 280, 0), 6);
    for (let k = 0; k < 4; k++) if (r() < 0.45) flat(c, 'rgba(255,215,137,0.55)', box(c, x + 16 + (k % 2) * 34, 900 - h - 236 + Math.floor(k / 2) * 46, 15, 22, 1));
  }
  // The house, cut open.
  sheet(c, '#4a2436', () => { box(c, 48, 310, 904, 592, 4)(); box(c, 280, 128, 342, 200, 4)(); }, 16);
  sheet(c, '#7a2f3b', poly(c, 262, 134, 296, 84, 606, 84, 640, 134), 9);
  sheet(c, '#7a2f3b', poly(c, 612, 316, 612, 268, 900, 268, 966, 316), 8);
  sheet(c, '#7a2f3b', poly(c, 34, 316, 90, 276, 284, 276, 284, 316), 8);
  const spots = SPOTS.theatre;
  s.places.forEach((place, i) => cell(c, spots[i]!, place.wall, place.floor, i));
  // Curtains over the stage, gold on the balcony.
  const st = spots[0]!;
  for (const side of [0, 1]) for (let i = 0; i < 3; i++) {
    const x = side ? st.x + st.w - 20 - i * 20 : st.x + i * 20;
    sheet(c, i % 2 ? '#a3293a' : '#8a2032', () => { c.moveTo(x, st.y); c.lineTo(x + 20, st.y); c.quadraticCurveTo(x + (side ? 26 : 8), st.y + 110, x + (side ? 22 : 4), st.y + st.h - 15); c.lineTo(x + (side ? 6 : -4), st.y + st.h - 15); c.closePath(); }, 3);
  }
  sheet(c, '#a3293a', () => { c.moveTo(st.x, st.y); c.lineTo(st.x + st.w, st.y); c.lineTo(st.x + st.w, st.y + 26); for (let i = 5; i >= 0; i--) c.quadraticCurveTo(st.x + (i + 0.5) * 50, st.y + 56, st.x + i * 50, st.y + 26); c.closePath(); }, 4);
  const au = spots[1]!;
  for (let row = 0; row < 3; row++) sheet(c, '#8a2a3c', () => { for (let i = 0; i < 7; i++) box(c, au.x + 24 + i * 38 + row * 6, au.y + 104 + row * 32, 27, 24, [9, 9, 3, 3])(); }, 3);
  sheet(c, '#d9a441', () => { c.moveTo(au.x + 120, au.y + 62); c.lineTo(au.x + au.w, au.y + 62); c.lineTo(au.x + au.w, au.y + 84); c.lineTo(au.x + 128, au.y + 84); c.closePath(); }, 4);
  c.save(); c.globalCompositeOperation = 'screen';
  const beam = c.createLinearGradient(au.x + 200, au.y + 40, st.x + 150, st.y + 180);
  beam.addColorStop(0, 'rgba(255,236,180,0.5)'); beam.addColorStop(1, 'rgba(255,236,180,0.12)');
  c.fillStyle = beam; c.beginPath(); poly(c, au.x + 210, au.y + 40, st.x + 70, st.y + 206, st.x + 250, st.y + 214)(); c.fill(); c.restore();
  // Front door and sign.
  sheet(c, '#5a2a3c', box(c, 782, 745, 148, 145, 3), 6);
  sheet(c, '#e2c06a', box(c, 776, 736, 160, 34, 5), 5);
  c.fillStyle = '#4a1f2e';
  c.font = '700 25px "Grenze Gotisch Variable", Georgia, serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('Meridian', 856, 754);
  flat(c, '#ffe6ac', () => { for (let i = 0; i < 9; i++) { disc(c, 784 + i * 18, 736, 4)(); disc(c, 784 + i * 18, 770, 4)(); } });
  glow(c, 856, 760, 150, '#ffcf7a', 0.5);
  lit(c, 806, 796, 40, 94); lit(c, 864, 796, 40, 94);
  sheet(c, '#3a3352', box(c, -20, 900, 1040, 140, 0), 8);
  pen(c, 'rgba(255,255,255,0.12)', 3, () => { for (let x = -40; x < 1040; x += 74) line(c, x, 1000, x + 40, 904)(); });
  for (const [x, y] of [[26, 960], [500, 966], [972, 960]] as const) lampPost(c, x, y);
}

const MAPS: Record<Setting['id'], (c: Ctx, s: Setting) => void> = { village, train, island, theatre };

export function paintMap(c: Ctx, setting: Setting, size: number): void {
  c.save();
  c.scale(size / MAP, size / MAP);
  c.beginPath();
  c.rect(0, 0, MAP, MAP);
  c.clip();
  withScale(size / MAP, () => MAPS[setting.id](c, setting));
  c.restore();
}

export type Weather = 'rain' | 'snow' | 'mist' | 'dust';
export const WEATHER: Record<Setting['id'], Weather> = { village: 'rain', train: 'snow', island: 'mist', theatre: 'dust' };

/** Moving weather, drawn fresh over a finished picture. `t` is in seconds. */
export function paintWeather(c: Ctx, kind: Weather, size: number, t: number): void {
  const r = scatter(91);
  c.save();
  c.scale(size / MAP, size / MAP);
  c.beginPath();
  c.rect(0, 0, MAP, MAP);
  c.clip();
  if (kind === 'rain') {
    pen(c, 'rgba(200,220,255,0.28)', 1.8, () => { for (let i = 0; i < 130; i++) { const v = 760 + r() * 420; const x = r() * 1200; const y = ((r() * 1100 + t * v) % 1100) - 50; line(c, x - y * 0.12, y, x - y * 0.12 - 4, y + 30)(); } });
  } else if (kind === 'snow') {
    flat(c, 'rgba(255,255,255,0.85)', () => { for (let i = 0; i < 120; i++) { const v = 42 + r() * 60; const p = r() * 6; const y = ((r() * 1040 + t * v) % 1040) - 20; disc(c, (r() * 1040 + Math.sin(t * 0.8 + p) * 18 - 20 + 1040) % 1040, y, 1.6 + r() * 2.6)(); } });
  } else if (kind === 'mist') {
    for (let i = 0; i < 6; i++) { const x = ((r() * 1500 + t * (8 + r() * 12)) % 1600) - 300; const y = 520 + r() * 440; const g = c.createRadialGradient(x, y, 0, x, y, 220); g.addColorStop(0, 'rgba(205,215,245,0.17)'); g.addColorStop(1, 'rgba(205,215,245,0)'); c.fillStyle = g; c.fillRect(x - 220, y - 220, 440, 440); }
  } else {
    flat(c, 'rgba(255,232,180,0.6)', () => { for (let i = 0; i < 60; i++) { const p = r() * 7; disc(c, 300 + r() * 620 + Math.sin(t * 0.3 + p) * 20, 330 + ((r() * 230 + t * (4 + r() * 6)) % 230), 1 + r() * 1.4)(); } });
  }
  c.restore();
}
