/** Clue pictures, each in a 100 by 100 square centred on the origin. */
import type { ClueIcon } from '../../core/model';
import { alpha, box, dark, disc, flat, light, line, pen, poly, sheet, TAU, type Ctx } from './paper';

const STEEL = '#c9d3de';
const WOOD = '#94603a';
const BRASS = '#d9a441';
const PAPER = '#f1ead8';
const INK = '#26304f';

export const RED = '#c8372d';

const rows = (c: Ctx, x: number, y: number, w: number, n: number, gap = 11): void =>
  pen(c, alpha(INK, 0.55), 2.4, () => {
    for (let i = 0; i < n; i++) line(c, x, y + i * gap, x + w * (i === n - 1 ? 0.6 : 1), y + i * gap)();
  });

const ICONS: Record<ClueIcon, (c: Ctx) => void> = {
  knife(c) {
    c.rotate(-0.7);
    sheet(c, STEEL, () => { c.moveTo(-6, 12); c.lineTo(-6, -46); c.quadraticCurveTo(12, -30, 10, 12); }, 4);
    sheet(c, WOOD, box(c, -9, 12, 20, 36, 6), 4);
  },
  opener(c) {
    c.rotate(-0.7);
    sheet(c, STEEL, poly(c, 0, -48, 6, 14, -6, 14), 4);
    sheet(c, BRASS, box(c, -18, 12, 36, 7, 3), 3);
    sheet(c, dark(BRASS, 0.3), box(c, -6, 19, 12, 27, 6), 3);
    flat(c, RED, disc(c, 0, 44, 6));
  },
  candlestick(c) {
    sheet(c, BRASS, () => { box(c, -28, 34, 56, 11, 5)(); box(c, -6, -14, 12, 50, 3)(); box(c, -18, -20, 36, 9, 4)(); disc(c, 0, 12, 12)(); }, 4);
    sheet(c, PAPER, box(c, -6, -42, 12, 24, 3), 2);
  },
  hammer(c) {
    c.rotate(0.6);
    sheet(c, WOOD, box(c, -5, -24, 11, 72, 5), 4);
    sheet(c, '#8993a3', box(c, -28, -46, 56, 26, 5), 5);
  },
  rope(c) {
    for (const r of [34, 23, 12]) {
      pen(c, dark('#d2ad72', 0.35), 11, disc(c, 0, 4, r, r * 0.72));
      pen(c, '#d2ad72', 7, disc(c, 0, 3, r, r * 0.72));
    }
    pen(c, '#d2ad72', 7, line(c, 30, 14, 46, 40));
  },
  bottle(c) {
    c.rotate(0.45);
    sheet(c, '#3d6b4a', () => { box(c, -15, -8, 30, 54, 7)(); box(c, -6, -44, 12, 40, 3)(); }, 5);
    flat(c, PAPER, box(c, -15, 8, 30, 20, 0));
    flat(c, BRASS, box(c, -7, -46, 14, 14, 3));
  },
  wrench(c) {
    c.rotate(0.7);
    sheet(c, '#8c97a8', () => {
      box(c, -7, -22, 14, 66, 6)();
      c.moveTo(-20, -46); c.lineTo(-20, -22); c.lineTo(20, -22); c.lineTo(20, -46); c.lineTo(8, -46); c.lineTo(8, -34); c.lineTo(-8, -34); c.lineTo(-8, -46); c.closePath();
    }, 5);
  },
  statue(c) {
    sheet(c, '#7a6a52', () => { box(c, -26, 32, 52, 14, 3)(); box(c, -14, 18, 28, 16, 2)(); }, 4);
    sheet(c, '#a08a63', () => { c.moveTo(-30, 20); c.quadraticCurveTo(-24, -2, -9, -4); c.lineTo(9, -4); c.quadraticCurveTo(24, -2, 30, 20); c.closePath(); disc(c, 0, -24, 18, 22)(); }, 5);
  },
  scarf(c) {
    sheet(c, RED, () => { c.moveTo(-40, -22); c.bezierCurveTo(-10, -50, 16, 6, 42, -24); c.lineTo(46, -4); c.bezierCurveTo(16, 24, -8, -28, -36, 0); c.closePath(); }, 5);
    sheet(c, dark(RED, 0.2), poly(c, -30, -8, -12, -4, -16, 46, -36, 42), 4);
  },
  cue(c) {
    c.rotate(0.8);
    sheet(c, '#d8b47c', poly(c, -2.5, -60, 2.5, -60, 5, 14, -5, 14), 4);
    sheet(c, '#5a2f28', poly(c, -5, 14, 5, 14, 7, 56, -7, 56), 4);
    flat(c, '#4aa3b5', box(c, -3, -62, 6, 6, 1));
  },
  wire(c) {
    pen(c, dark(STEEL, 0.4), 4.5, () => { c.moveTo(-36, 26); c.bezierCurveTo(-60, -40, 20, -60, 22, -10); c.bezierCurveTo(24, 30, -26, 22, -14, -8); c.bezierCurveTo(-4, -34, 30, 10, 38, 30); });
    sheet(c, WOOD, () => { box(c, -48, 22, 24, 11, 4)(); box(c, 26, 28, 24, 11, 4)(); }, 3);
  },
  hook(c) {
    c.rotate(0.6);
    sheet(c, WOOD, box(c, -5, -20, 10, 72, 4), 4);
    pen(c, '#8c97a8', 8, () => { c.moveTo(0, -20); c.lineTo(0, -42); c.moveTo(0, -30); c.bezierCurveTo(24, -28, 26, -8, 12, -6); });
  },
  lamp(c) {
    sheet(c, BRASS, () => { box(c, -24, 32, 48, 12, 5)(); disc(c, 0, 18, 17, 15)(); }, 4);
    sheet(c, '#ffe2a0', () => { c.moveTo(-14, 4); c.bezierCurveTo(-26, -24, -10, -30, -9, -46); c.lineTo(9, -46); c.bezierCurveTo(10, -30, 26, -24, 14, 4); c.closePath(); }, 3);
  },
  ball(c) {
    sheet(c, BRASS, box(c, -24, 26, 48, 17, 6), 4);
    sheet(c, '#bcd6f2', disc(c, 0, -4, 35), 5);
    flat(c, 'rgba(255,255,255,0.8)', disc(c, -12, -18, 9, 6));
    pen(c, 'rgba(110,120,200,0.7)', 3, () => { c.moveTo(-22, 6); c.bezierCurveTo(-6, -14, 6, 18, 24, -2); });
  },
  whip(c) {
    pen(c, '#5a3420', 7, () => { c.moveTo(-10, 18); c.bezierCurveTo(-46, -20, 0, -52, 24, -28); c.bezierCurveTo(44, -4, 10, 14, 6, -8); c.bezierCurveTo(4, -22, 28, -10, 44, 14); });
    c.save(); c.translate(-18, 28); c.rotate(0.75); sheet(c, RED, box(c, -24, -6, 42, 13, 6), 4); c.restore();
  },
  wallet(c) {
    c.rotate(-0.1);
    sheet(c, '#7a4a2e', box(c, -40, -26, 80, 54, 7), 5);
    sheet(c, '#935d3a', box(c, -40, -4, 80, 32, 7), 3);
    pen(c, alpha('#ffffff', 0.35), 2, () => { c.setLineDash([5, 5]); box(c, -34, 1, 68, 21, 4)(); });
    c.setLineDash([]);
    sheet(c, BRASS, disc(c, 28, 11, 7), 2);
  },
  body(c) {
    pen(c, '#fffaf0', 5, () => {
      c.arc(-32, -10, 12, 0.5, TAU + 0.1);
      c.moveTo(-21, -16); c.lineTo(-2, -26); c.lineTo(8, -44); c.lineTo(16, -38); c.lineTo(8, -20);
      c.lineTo(20, -8); c.lineTo(46, -20); c.lineTo(48, -10); c.lineTo(22, 6); c.lineTo(40, 26); c.lineTo(32, 32);
      c.lineTo(8, 12); c.lineTo(-10, 8); c.lineTo(-20, 28); c.lineTo(-28, 22); c.lineTo(-20, 0);
    });
  },
  coroner(c) {
    sheet(c, WOOD, box(c, -30, -42, 60, 86, 5), 4);
    sheet(c, PAPER, box(c, -24, -32, 48, 70, 2), 3);
    sheet(c, '#8c97a8', box(c, -12, -48, 24, 12, 4), 3);
    rows(c, -17, -16, 34, 4);
    pen(c, RED, 3.4, line(c, -16, 26, -4, 26));
  },
  footprint(c) {
    c.rotate(0.35);
    flat(c, '#2a2130', () => { disc(c, 0, -16, 15, 24)(); disc(c, 1, 30, 11, 13)(); });
    pen(c, alpha('#ffffff', 0.3), 2.4, () => { for (const y of [-28, -18, -8]) line(c, -9, y, 9, y)(); });
  },
  hair(c) {
    sheet(c, PAPER, box(c, -34, -26, 68, 54, 5), 4);
    pen(c, '#7a4a2e', 2.4, () => { for (let i = 0; i < 6; i++) { c.moveTo(-26 + i * 3, 16 - i * 4); c.bezierCurveTo(-8, -30 + i * 9, 10, 22 - i * 3, 27, -14 + i * 5); } });
  },
  ledger(c) {
    sheet(c, '#7a2f38', box(c, -44, -32, 88, 66, 4), 5);
    sheet(c, PAPER, () => { box(c, -39, -28, 38, 56, 2)(); box(c, 1, -28, 38, 56, 2)(); }, 2);
    rows(c, -33, -16, 26, 4);
    rows(c, 7, -16, 26, 4);
  },
  letter(c) {
    c.rotate(-0.12);
    sheet(c, PAPER, box(c, -40, -28, 80, 56, 3), 5);
    pen(c, alpha(INK, 0.4), 2.4, line(c, -40, -28, 0, 6, 40, -28));
    flat(c, RED, disc(c, 0, 6, 9));
  },
  photo(c) {
    c.rotate(0.1);
    sheet(c, PAPER, box(c, -36, -40, 72, 80, 2), 5);
    flat(c, '#5f6f88', box(c, -29, -33, 58, 52, 0));
    flat(c, '#222a42', () => { for (const x of [-15, 14]) { disc(c, x, -8, 8)(); box(c, x - 12, 2, 24, 17, 6)(); } });
    flat(c, PAPER, disc(c, 0, -12, 8));
  },
  watch(c) {
    sheet(c, '#5b3a2a', () => { box(c, -10, -50, 20, 26, 3)(); box(c, -10, 24, 20, 26, 3)(); }, 3);
    sheet(c, BRASS, disc(c, 0, 0, 30), 5);
    flat(c, '#fbf7ea', disc(c, 0, 0, 23));
    pen(c, INK, 4, line(c, 0, 0, 0, -15));
    pen(c, INK, 3, line(c, 0, 0, 13, 8));
    pen(c, alpha('#5a7388', 0.8), 2, () => { line(c, -20, -8, -4, -2, -10, 18)(); line(c, -4, -2, 12, -18)(); });
  },
  item(c) {
    sheet(c, '#e7e0f0', () => { c.moveTo(-38, -18); c.lineTo(26, -34); c.lineTo(40, 20); c.lineTo(-24, 36); c.closePath(); }, 4);
    sheet(c, BRASS, disc(c, 2, 0, 17), 4);
    sheet(c, '#3f9477', disc(c, 2, 0, 9), 2);
    flat(c, 'rgba(255,255,255,0.7)', disc(c, -1, -4, 3));
  },
  empty(c) {
    c.setLineDash([7, 7]);
    pen(c, '#f1ead8', 3.6, box(c, -34, -34, 68, 68, 8));
    c.setLineDash([]);
    pen(c, alpha('#f1ead8', 0.8), 4, () => { c.arc(0, -6, 11, Math.PI, TAU + 0.9); c.lineTo(0, 12); });
    flat(c, '#f1ead8', disc(c, 0, 21, 3));
  },
  drag(c) {
    pen(c, alpha('#f4ead6', 0.85), 6, () => { for (const y of [-10, 10]) { c.moveTo(-46, y + 8); c.bezierCurveTo(-16, y - 10, 10, y + 14, 46, y - 6); } });
    sheet(c, BRASS, disc(c, 4, 0, 7), 3);
  },
  coat(c) {
    sheet(c, '#8c97a8', box(c, -30, -44, 60, 7, 3), 3);
    sheet(c, '#4a6fa0', () => { c.moveTo(-14, -38); c.lineTo(-40, -22); c.lineTo(-34, 14); c.lineTo(-24, 12); c.lineTo(-28, 46); c.lineTo(28, 46); c.lineTo(24, 12); c.lineTo(34, 14); c.lineTo(40, -22); c.lineTo(14, -38); c.lineTo(0, -24); c.closePath(); }, 5);
    pen(c, light('#4a6fa0', 0.4), 2.4, line(c, 0, -24, 0, 44));
  },
  speech(c) {
    sheet(c, PAPER, () => { c.roundRect(-40, -34, 80, 52, 16); c.moveTo(-18, 16); c.lineTo(-24, 40); c.lineTo(4, 16); }, 5);
    rows(c, -26, -18, 52, 3, 12);
  },
  heart(c) {
    sheet(c, RED, () => { c.moveTo(0, 38); c.bezierCurveTo(-56, 0, -38, -46, 0, -18); c.bezierCurveTo(38, -46, 56, 0, 0, 38); }, 5);
  },
};

export function icon(c: Ctx, name: ClueIcon, size: number): void {
  c.save();
  c.scale(size / 100, size / 100);
  ICONS[name](c);
  c.restore();
}
