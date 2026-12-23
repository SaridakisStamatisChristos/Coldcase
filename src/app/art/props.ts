/** Furniture. Each piece stands on y = 0 and is centred on x = 0. */
import type { PropName } from '../../core/settings';
import { alpha, box, dark, disc, flat, glow, light, line, mix, pen, poly, sheet, TAU, scatter, type Ctx } from './paper';

export interface Tones {
  wood: string;
  deep: string;
  soft: string;
  metal: string;
  wall: string;
  accent: string;
}
export const tonesFor = (wall: string): Tones => ({
  wood: mix('#a06a42', wall, 0.25),
  deep: dark(mix('#6b442c', wall, 0.35), 0.15),
  soft: light(mix(wall, '#c96a5a', 0.35), 0.12),
  metal: '#c9a24e',
  wall,
  accent: '#e8d3a4',
});

interface Prop {
  draw(c: Ctx, t: Tones): void;
  /** Where a clue would lie. */
  spot: readonly [number, number];
}

const books = (c: Ctx, x: number, y: number, w: number, seed: number): void => {
  const r = scatter(seed);
  const colours = ['#a8483f', '#3f6f8f', '#c99a45', '#4c7a5d', '#7c5a86', '#d9cba8'];
  for (let at = x; at < x + w - 8; ) {
    const width = 8 + r() * 9;
    const h = 30 + r() * 14;
    flat(c, colours[Math.floor(r() * 6)]!, box(c, at, y - h, width - 1.5, h, 1));
    at += width;
  }
};
const legs = (c: Ctx, colour: string, w: number, h: number): void =>
  sheet(c, colour, () => { box(c, -w / 2 + 6, -h, 11, h, 2)(); box(c, w / 2 - 17, -h, 11, h, 2)(); }, 3);
const flame = (c: Ctx, x: number, y: number, k: number): void => {
  glow(c, x, y - 14 * k, 120 * k, '#ff9a3c', 0.6);
  flat(c, '#ff8a2c', () => { c.moveTo(x - 24 * k, y); c.bezierCurveTo(x - 30 * k, y - 30 * k, x - 4 * k, y - 30 * k, x - 6 * k, y - 58 * k); c.bezierCurveTo(x + 22 * k, y - 36 * k, x + 32 * k, y - 18 * k, x + 22 * k, y); });
  flat(c, '#ffd76a', () => { c.moveTo(x - 12 * k, y); c.bezierCurveTo(x - 14 * k, y - 18 * k, x + 2 * k, y - 18 * k, x, y - 34 * k); c.bezierCurveTo(x + 14 * k, y - 20 * k, x + 16 * k, y - 8 * k, x + 11 * k, y); });
};

export const PROPS: Record<PropName, Prop> = {
  table: { spot: [0, -118], draw(c, t) {
    legs(c, t.deep, 170, 88);
    sheet(c, t.wood, box(c, -98, -102, 196, 17, 4));
    sheet(c, '#efe6d2', poly(c, -62, -102, 62, -102, 74, -62, -74, -62), 3);
  } },
  desk: { spot: [18, -124], draw(c, t) {
    sheet(c, t.wood, () => { box(c, -82, -96, 52, 96, 3)(); box(c, 34, -96, 48, 96, 3)(); });
    sheet(c, light(t.wood, 0.1), box(c, -92, -110, 184, 16, 4));
    flat(c, t.metal, () => { for (const y of [-76, -48, -20]) disc(c, -56, y, 4)(); });
    pen(c, alpha(t.deep, 0.7), 2, () => { for (const y of [-62, -34]) line(c, -80, y, -32, y)(); });
    sheet(c, '#f1ead8', () => { c.save(); c.translate(-46, -112); c.rotate(-0.06); c.rect(-22, -5, 44, 5); c.restore(); }, 2);
  } },
  round: { spot: [0, -114], draw(c, t) {
    sheet(c, t.deep, () => { box(c, -7, -90, 14, 84, 3)(); disc(c, 0, -5, 36, 7)(); }, 3);
    sheet(c, t.soft, () => { c.moveTo(-70, -96); c.lineTo(70, -96); c.quadraticCurveTo(64, -62, 74, -44); c.quadraticCurveTo(0, -30, -74, -44); c.quadraticCurveTo(-64, -62, -70, -96); });
    sheet(c, light(t.soft, 0.18), disc(c, 0, -96, 72, 12), 2);
  } },
  bed: { spot: [18, -92], draw(c, t) {
    sheet(c, t.deep, () => { box(c, -112, -142, 16, 142, 5)(); box(c, 98, -92, 14, 92, 5)(); });
    sheet(c, t.wood, box(c, -98, -46, 198, 26, 3));
    sheet(c, '#ece6da', box(c, -96, -74, 196, 32, 8), 4);
    sheet(c, t.soft, () => { c.moveTo(-26, -80); c.lineTo(102, -78); c.lineTo(102, -28); c.quadraticCurveTo(40, -16, -26, -30); c.closePath(); }, 4);
    sheet(c, '#fffaf0', box(c, -92, -96, 58, 26, 11), 3);
  } },
  shelf: { spot: [0, -134], draw(c, t) {
    sheet(c, t.deep, box(c, -72, -266, 144, 266, 4));
    flat(c, dark(t.deep, 0.45), () => { for (const y of [-254, -190, -126, -62]) box(c, -62, y, 124, 54, 1)(); });
    books(c, -60, -200, 122, 3); books(c, -60, -136, 60, 8); books(c, -60, -8, 118, 5); books(c, -10, -72, 70, 12);
    sheet(c, t.accent, disc(c, -38, -84, 13), 2);
  } },
  jars: { spot: [0, -128], draw(c, t) {
    sheet(c, t.wood, () => { for (const y of [-240, -178, -116, -54]) box(c, -74, y, 148, 9, 2)(); box(c, -78, -250, 9, 250, 2)(); box(c, 69, -250, 9, 250, 2)(); });
    const colours = ['#7fb0a6', '#c98a4a', '#a8574f', '#8aa0c4', '#d3c07a'];
    [-240, -178, -54].forEach((y, row) => { for (let i = 0; i < 5; i++) {
      const h = 26 + ((i * 7 + row * 5) % 15);
      sheet(c, alpha(colours[(i + row * 2) % 5]!, 0.92), box(c, -62 + i * 26, y - h, 19, h, 4), 2);
      flat(c, t.deep, box(c, -59 + i * 26, y - h - 5, 13, 6, 2));
    } });
  } },
  cabinet: { spot: [0, -194], draw(c, t) {
    sheet(c, t.wood, box(c, -68, -178, 136, 170, 5));
    sheet(c, light(t.wood, 0.1), box(c, -76, -188, 152, 14, 3));
    pen(c, alpha(t.deep, 0.8), 3, () => { box(c, -58, -164, 54, 144, 3)(); box(c, 4, -164, 54, 144, 3)(); });
    flat(c, t.metal, () => { disc(c, -12, -92, 5)(); disc(c, 12, -92, 5)(); });
  } },
  stove: { spot: [34, -144], draw(c, t) {
    sheet(c, '#3a3d4b', () => { box(c, -8, -330, 26, 210, 3)(); box(c, -68, -128, 136, 112, 7)(); box(c, -56, -18, 14, 18, 2)(); box(c, 42, -18, 14, 18, 2)(); });
    flat(c, '#171824', box(c, -46, -100, 62, 46, 6));
    flame(c, -16, -58, 0.6);
    pen(c, t.metal, 4, line(c, -64, -132, 64, -132));
  } },
  oven: { spot: [66, -146], draw(c, t) {
    sheet(c, mix('#a9624a', t.wall, 0.3), () => { c.moveTo(-104, 0); c.lineTo(-104, -150); c.quadraticCurveTo(0, -240, 104, -150); c.lineTo(104, 0); c.closePath(); }, 8);
    pen(c, 'rgba(0,0,0,0.2)', 2, () => { for (let y = -20; y > -150; y -= 24) line(c, -100, y, 100, y)(); });
    flat(c, '#1b1420', () => { c.moveTo(-52, -34); c.lineTo(-52, -84); c.quadraticCurveTo(0, -134, 52, -84); c.lineTo(52, -34); c.closePath(); });
    flame(c, 0, -36, 1);
    sheet(c, t.deep, box(c, -66, -36, 132, 9, 2), 3);
  } },
  hearth: { spot: [40, -190], draw(c, t) {
    sheet(c, light(t.wall, 0.16), box(c, -82, -170, 164, 170, 3), 8);
    sheet(c, t.deep, box(c, -96, -182, 192, 15, 3));
    flat(c, '#15111c', () => { c.moveTo(-50, 0); c.lineTo(-50, -88); c.quadraticCurveTo(0, -124, 50, -88); c.lineTo(50, 0); c.closePath(); });
    flame(c, 0, -6, 1.1);
    sheet(c, '#5a3a28', () => { box(c, -36, -13, 72, 11, 5)(); }, 2);
    sheet(c, t.metal, disc(c, -48, -200, 17), 3);
  } },
  bar: { spot: [34, -134], draw(c, t) {
    sheet(c, t.deep, box(c, -122, -254, 244, 9, 2));
    for (let i = 0; i < 9; i++) sheet(c, ['#4c7a5d', '#a8483f', '#c99a45', '#3f6f8f'][i % 4]!, () => { box(c, -110 + i * 25, -290, 15, 36, 4)(); box(c, -106 + i * 25, -304, 7, 16, 2)(); }, 2);
    sheet(c, t.wood, box(c, -118, -110, 236, 110, 4), 8);
    pen(c, alpha(t.deep, 0.75), 3, () => { for (let i = 0; i < 4; i++) box(c, -106 + i * 55, -92, 46, 76, 3)(); });
    sheet(c, light(t.wood, 0.16), box(c, -128, -122, 256, 15, 6));
    pen(c, t.metal, 5, line(c, -116, -9, 116, -9));
  } },
  piano: { spot: [-44, -156], draw(c, t) {
    sheet(c, dark(t.deep, 0.25), box(c, -98, -142, 196, 142, 5), 8);
    sheet(c, dark(t.deep, 0.05), box(c, -104, -82, 208, 26, 4));
    flat(c, '#f7f2e6', box(c, -94, -78, 188, 14, 1));
    flat(c, '#1b1726', () => { for (let i = 0; i < 20; i++) if (![2, 6].includes(i % 7)) c.rect(-86 + i * 9, -78, 5, 8); });
    sheet(c, '#f1ead8', poly(c, 0, -90, 34, -90, 32, -128, 2, -128), 2);
  } },
  altar: { spot: [40, -132], draw(c, t) {
    sheet(c, '#ded6c8', box(c, -104, -108, 208, 108, 3), 8);
    sheet(c, t.soft, poly(c, -112, -116, 112, -116, 112, -60, 76, -48, 40, -60, 0, -48, -40, -60, -76, -48, -112, -60), 4);
    sheet(c, t.metal, () => { box(c, -3, -190, 7, 74, 2)(); box(c, -20, -174, 41, 7, 2)(); }, 3);
    for (const x of [-74, 74]) { sheet(c, '#f7f2e6', box(c, x - 5, -154, 10, 38, 2), 2); flat(c, '#ffd76a', disc(c, x, -162, 4, 8)); glow(c, x, -162, 56); }
  } },
  pew: { spot: [0, -74], draw(c, t) {
    for (const [y, k] of [[-30, 0.88], [0, 1]] as const) {
      c.save(); c.translate(0, y); c.scale(k, k);
      sheet(c, t.wood, () => { box(c, -100, -112, 200, 44, 5)(); box(c, -104, -60, 208, 13, 3)(); box(c, -106, -120, 15, 120, 5)(); box(c, 91, -120, 15, 120, 5)(); });
      c.restore();
    }
  } },
  bench: { spot: [0, -84], draw(c, t) {
    legs(c, t.deep, 140, 66);
    sheet(c, t.wood, box(c, -84, -72, 168, 13, 4));
    sheet(c, '#8c97a8', () => { box(c, -58, -92, 9, 20, 2)(); box(c, -68, -96, 29, 8, 2)(); }, 2);
  } },
  crates: { spot: [-26, -86], draw(c, t) {
    const crate = (x: number, y: number, w: number): void => {
      sheet(c, t.wood, box(c, x, y - w, w, w, 2));
      pen(c, alpha(t.deep, 0.75), 4, () => { box(c, x + 6, y - w + 6, w - 12, w - 12, 1)(); line(c, x + 8, y - 8, x + w - 8, y - w + 8)(); });
    };
    crate(-66, 0, 74); crate(10, 0, 58); crate(2, -58, 50);
  } },
  barrels: { spot: [-22, -106], draw(c, t) {
    const barrel = (x: number, y: number): void => {
      sheet(c, t.wood, () => { c.moveTo(x - 28, y); c.quadraticCurveTo(x - 42, y - 46, x - 28, y - 92); c.lineTo(x + 28, y - 92); c.quadraticCurveTo(x + 42, y - 46, x + 28, y); c.closePath(); });
      pen(c, '#555d6e', 6, () => { line(c, x - 33, y - 22, x + 33, y - 22)(); line(c, x - 33, y - 70, x + 33, y - 70)(); });
    };
    barrel(30, -8); barrel(-24, 0);
  } },
  trunk: { spot: [0, -92], draw(c, t) {
    sheet(c, mix('#7a4038', t.wall, 0.25), () => { box(c, -72, -60, 144, 60, 4)(); c.moveTo(-72, -58); c.quadraticCurveTo(-70, -92, -40, -92); c.lineTo(40, -92); c.quadraticCurveTo(70, -92, 72, -58); });
    flat(c, t.metal, () => { for (const x of [-52, 40]) box(c, x, -92, 12, 92, 0)(); box(c, -10, -66, 20, 22, 3)(); });
  } },
  armchair: { spot: [0, -66], draw(c, t) {
    sheet(c, t.soft, () => { c.moveTo(-50, -34); c.lineTo(-52, -132); c.quadraticCurveTo(0, -164, 52, -132); c.lineTo(50, -34); c.closePath(); }, 7);
    sheet(c, light(t.soft, 0.1), () => { box(c, -48, -58, 96, 32, 9)(); }, 4);
    sheet(c, dark(t.soft, 0.12), () => { box(c, -66, -82, 25, 72, 11)(); box(c, 41, -82, 25, 72, 11)(); }, 4);
    flat(c, t.metal, () => { for (const x of [-20, 0, 20]) disc(c, x, -108, 3)(); });
  } },
  sofa: { spot: [22, -70], draw(c, t) {
    sheet(c, t.soft, () => { c.moveTo(-98, -30); c.lineTo(-98, -108); c.bezierCurveTo(-60, -148, 60, -148, 98, -108); c.lineTo(98, -30); c.closePath(); }, 7);
    sheet(c, light(t.soft, 0.1), () => { box(c, -88, -60, 86, 32, 9)(); box(c, 2, -60, 86, 32, 9)(); }, 4);
    sheet(c, dark(t.soft, 0.12), () => { box(c, -112, -84, 27, 74, 12)(); box(c, 85, -84, 27, 74, 12)(); }, 4);
    sheet(c, t.accent, () => { c.save(); c.translate(-52, -72); c.rotate(0.2); c.roundRect(-20, -20, 40, 40, 6); c.restore(); }, 3);
  } },
  clock: { spot: [0, -120], draw(c, t) {
    sheet(c, t.deep, () => { c.moveTo(-30, 0); c.lineTo(-30, -234); c.quadraticCurveTo(0, -274, 30, -234); c.lineTo(30, 0); c.closePath(); }, 7);
    flat(c, dark(t.deep, 0.5), box(c, -18, -176, 36, 130, 3));
    pen(c, t.metal, 3, line(c, 0, -176, 7, -92));
    sheet(c, t.metal, disc(c, 8, -88, 12), 3);
    sheet(c, '#f7f2e6', disc(c, 0, -210, 22), 3);
    pen(c, '#26304f', 3, () => { line(c, 0, -210, -6, -224)(); line(c, 0, -210, 12, -206)(); });
  } },
  mirror: { spot: [0, -92], draw(c, t) {
    sheet(c, t.wood, box(c, -52, -78, 104, 78, 4));
    sheet(c, light(t.wood, 0.1), box(c, -60, -86, 120, 12, 3));
    sheet(c, t.metal, disc(c, 0, -170, 52, 68), 5);
    const g = c.createLinearGradient(-40, -230, 40, -110);
    g.addColorStop(0, '#cfe0ea'); g.addColorStop(0.5, '#7f9bb0'); g.addColorStop(1, '#4b6580');
    c.fillStyle = g; c.beginPath(); disc(c, 0, -170, 43, 59)(); c.fill();
    pen(c, 'rgba(255,255,255,0.6)', 5, line(c, -20, -186, 4, -214));
  } },
  wardrobe: { spot: [28, -122], draw(c, t) {
    sheet(c, t.wood, box(c, -78, -268, 156, 268, 5), 8);
    sheet(c, light(t.wood, 0.12), () => { c.moveTo(-88, -262); c.quadraticCurveTo(0, -306, 88, -262); c.closePath(); });
    flat(c, dark(t.deep, 0.5), box(c, 2, -250, 66, 236, 2));
    for (const [x, colour] of [[14, '#a8483f'], [32, '#3f6f8f'], [50, '#c99a45']] as const) sheet(c, colour, () => { c.moveTo(x - 9, -226); c.lineTo(x + 9, -226); c.lineTo(x + 12, -92); c.lineTo(x - 12, -92); }, 2);
    pen(c, alpha(t.deep, 0.8), 3, box(c, -68, -250, 64, 236, 3));
    flat(c, t.metal, disc(c, -14, -132, 5));
  } },
  coats: { spot: [0, -92], draw(c, t) {
    sheet(c, t.deep, () => { box(c, -4, -238, 9, 236, 3)(); box(c, -30, -7, 60, 8, 3)(); }, 4);
    pen(c, t.metal, 4, () => { for (const s of [-1, 1]) { c.moveTo(0, -224); c.quadraticCurveTo(s * 26, -224, s * 30, -240); } });
    sheet(c, '#4a6fa0', () => { c.moveTo(-34, -232); c.lineTo(-16, -232); c.lineTo(-6, -120); c.lineTo(-46, -116); c.closePath(); }, 5);
    sheet(c, '#8a4b52', () => { c.moveTo(16, -232); c.lineTo(34, -232); c.lineTo(44, -132); c.lineTo(8, -128); c.closePath(); }, 5);
  } },
  rail: { spot: [0, -48], draw(c, t) {
    pen(c, t.metal, 7, () => { line(c, -86, 0, -86, -222)(); line(c, 86, 0, 86, -222)(); line(c, -92, -218, 92, -218)(); });
    ['#a8483f', '#d9b45a', '#3f6f8f', '#6d8a57', '#8a5bb0', '#d98a6a'].forEach((colour, i) => {
      const x = -66 + i * 27;
      sheet(c, colour, () => { c.moveTo(x - 7, -208); c.lineTo(x + 7, -208); c.lineTo(x + 19, -76 - (i % 3) * 16); c.quadraticCurveTo(x, -66 - (i % 3) * 16, x - 19, -76 - (i % 3) * 16); c.closePath(); }, 4);
    });
  } },
  boiler: { spot: [72, -190], draw(c, t) {
    sheet(c, '#4a4754', () => { box(c, -112, -178, 224, 150, 34)(); box(c, -88, -30, 24, 30, 2)(); box(c, 64, -30, 24, 30, 2)(); }, 9);
    sheet(c, '#5d5a69', () => { box(c, -82, -320, 34, 150, 4)(); box(c, 36, -300, 24, 130, 4)(); });
    flat(c, t.metal, () => { for (let i = 0; i < 9; i++) disc(c, -92 + i * 23, -166, 4)(); });
    sheet(c, '#23212c', disc(c, -20, -96, 40), 3);
    flame(c, -20, -76, 0.72);
    sheet(c, '#f7f2e6', disc(c, 62, -108, 21), 3);
    pen(c, '#c8372d', 4, line(c, 62, -108, 74, -120));
  } },
  gears: { spot: [58, -64], draw(c, t) {
    const gear = (x: number, y: number, r: number, n: number, colour: string): void => {
      sheet(c, colour, () => {
        for (let i = 0; i < n * 2; i++) { const a = (TAU * i) / (n * 2); const q = i % 2 ? r : r * 0.84; c.lineTo(x + q * Math.cos(a - 0.08), y + q * Math.sin(a - 0.08)); c.lineTo(x + q * Math.cos(a + 0.12), y + q * Math.sin(a + 0.12)); }
        c.closePath();
      }, 6);
      flat(c, alpha('#05081a', 0.4), () => { for (let i = 0; i < 5; i++) { const a = (TAU * i) / 5; disc(c, x + r * 0.48 * Math.cos(a), y + r * 0.48 * Math.sin(a), r * 0.17)(); } });
      flat(c, t.metal, disc(c, x, y, r * 0.15));
    };
    sheet(c, t.deep, box(c, -6, -300, 13, 300, 2), 4);
    gear(0, -186, 88, 16, t.wood);
    gear(72, -84, 52, 10, light(t.wood, 0.12));
    gear(-72, -72, 42, 9, t.metal);
  } },
  anvil: { spot: [0, -102], draw(c, t) {
    sheet(c, t.deep, box(c, -30, -42, 60, 42, 4));
    sheet(c, '#737d8f', () => { c.moveTo(-74, -92); c.lineTo(50, -92); c.lineTo(50, -72); c.quadraticCurveTo(18, -66, 22, -44); c.lineTo(-22, -44); c.quadraticCurveTo(-18, -66, -38, -74); c.closePath(); }, 7);
  } },
  slots: { spot: [0, -120], draw(c, t) {
    sheet(c, t.wood, box(c, -88, -272, 176, 272, 4), 8);
    const r = scatter(21);
    for (let row = 0; row < 6; row++) for (let i = 0; i < 6; i++) {
      flat(c, dark(t.deep, 0.5), box(c, -78 + i * 27, -260 + row * 31, 22, 25, 1));
      if (r() < 0.6) flat(c, r() < 0.5 ? '#f1ead8' : '#c8d3df', () => { c.save(); c.translate(-67 + i * 27, -238 + row * 31); c.rotate((r() - 0.5) * 0.4); c.rect(-9, -13, 17, 13); c.restore(); });
    }
    sheet(c, light(t.wood, 0.12), box(c, -94, -76, 188, 13, 3));
  } },
  board: { spot: [0, -108], draw(c, t) {
    sheet(c, t.wood, box(c, -108, -268, 216, 150, 4), 7);
    flat(c, '#26443d', box(c, -98, -258, 196, 130, 1));
    pen(c, 'rgba(255,255,255,0.7)', 3, () => { line(c, -80, -230, -10, -230)(); line(c, -80, -210, 26, -210)(); disc(c, 58, -190, 24)(); line(c, 58, -214, 58, -166)(); line(c, -80, -166, -30, -166)(); });
    sheet(c, t.deep, () => { box(c, -84, -118, 9, 118, 2)(); box(c, 75, -118, 9, 118, 2)(); box(c, -108, -122, 216, 9, 2)(); }, 3);
  } },
  globe: { spot: [0, -32], draw(c, t) {
    sheet(c, t.deep, () => { box(c, -5, -52, 10, 46, 2)(); disc(c, 0, -6, 30, 7)(); }, 3);
    sheet(c, '#5d97a8', disc(c, 0, -98, 42), 6);
    flat(c, '#8bab6a', () => { c.moveTo(-26, -122); c.bezierCurveTo(-2, -136, 6, -112, -10, -102); c.bezierCurveTo(-6, -82, -24, -80, -30, -100); c.moveTo(12, -106); c.bezierCurveTo(34, -118, 36, -88, 18, -74); c.bezierCurveTo(8, -82, 4, -96, 12, -106); });
    pen(c, t.metal, 5, () => c.arc(0, -98, 49, -1.2, 1.9));
  } },
  boat: { spot: [6, -98], draw(c, t) {
    sheet(c, t.deep, () => { box(c, -84, -26, 16, 26, 2)(); box(c, 66, -26, 16, 26, 2)(); }, 3);
    sheet(c, mix('#d9e0dc', t.wall, 0.15), () => { c.moveTo(-138, -104); c.quadraticCurveTo(0, -80, 138, -112); c.quadraticCurveTo(112, -18, 58, -18); c.lineTo(-76, -18); c.quadraticCurveTo(-122, -30, -138, -104); }, 8);
    pen(c, '#c8372d', 8, () => { c.moveTo(-130, -86); c.quadraticCurveTo(0, -62, 130, -92); });
    pen(c, t.wood, 9, line(c, -54, -98, 66, -196));
    sheet(c, t.wood, () => { c.save(); c.translate(74, -204); c.rotate(-0.68); c.roundRect(-8, -14, 46, 24, 8); c.restore(); }, 3);
  } },
  nets: { spot: [0, -48], draw(c, t) {
    pen(c, t.deep, 7, line(c, -70, -250, 70, -244));
    pen(c, alpha('#e2d6b4', 0.75), 2.4, () => {
      for (let i = 0; i < 9; i++) { c.moveTo(-64 + i * 16, -246); c.quadraticCurveTo(-48 + i * 12, -140, -20 + i * 5, -44); }
      for (let i = 0; i < 7; i++) { c.moveTo(-62 + i * 6, -216 + i * 26); c.quadraticCurveTo(0, -196 + i * 27, 62 - i * 6, -214 + i * 26); }
    });
    for (const [x, y] of [[-40, -70], [6, -40], [42, -78]] as const) sheet(c, '#d9783c', disc(c, x, y, 13), 4);
  } },
  lamp: { spot: [0, -22], draw(c, t) {
    sheet(c, t.metal, () => { box(c, -3, -190, 7, 184, 2)(); disc(c, 0, -5, 27, 7)(); }, 3);
    sheet(c, '#ffdf9c', poly(c, -22, -244, 22, -244, 42, -182, -42, -182), 5);
    glow(c, 0, -206, 210, '#ffc868', 0.6);
  } },
  plant: { spot: [0, -28], draw(c, t) {
    const leaf = mix('#4f8f5c', t.wall, 0.15);
    for (const [a, l] of [[-1.05, 120], [-0.6, 162], [-0.15, 186], [0.3, 172], [0.72, 146], [1.12, 112]] as const) {
      c.save(); c.translate(0, -58); c.rotate(a);
      sheet(c, a > 0.2 ? light(leaf, 0.1) : leaf, () => { c.moveTo(0, 0); c.quadraticCurveTo(-24, -l * 0.55, 0, -l); c.quadraticCurveTo(24, -l * 0.55, 0, 0); }, 4);
      pen(c, alpha('#ffffff', 0.2), 1.6, line(c, 0, -8, 0, -l * 0.86));
      c.restore();
    }
    sheet(c, mix('#c2683f', t.wall, 0.15), () => { poly(c, -32, -58, 32, -58, 24, 0, -24, 0)(); box(c, -37, -68, 74, 15, 4)(); }, 5);
  } },
  ladder: { spot: [0, -40], draw(c, t) {
    c.save(); c.transform(1, 0, -0.1, 1, 0, 0);
    sheet(c, t.wood, () => { box(c, -34, -330, 11, 330, 3)(); box(c, 23, -330, 11, 330, 3)(); for (let y = -302; y < 0; y += 38) box(c, -28, y, 56, 9, 2)(); }, 6);
    c.restore();
  } },
  ropes: { spot: [0, -40], draw(c) {
    pen(c, '#8f7446', 7, () => { for (const x of [-42, -14, 16, 44]) line(c, x, -420, x, -60 - Math.abs(x))(); });
    pen(c, '#cfa968', 4, () => { for (const x of [-42, -14, 16, 44]) line(c, x - 1, -420, x - 1, -60 - Math.abs(x))(); });
    for (const x of [-34, 30]) { pen(c, '#8f7446', 12, disc(c, x, -16, 25, 12)); pen(c, '#cfa968', 7, disc(c, x, -18, 25, 12)); }
  } },
  sandbags: { spot: [0, -78], draw(c, t) {
    const bag = (x: number, y: number): void => sheet(c, mix('#b79a6a', t.wall, 0.2), () => { c.moveTo(x - 36, y); c.bezierCurveTo(x - 50, y - 38, x - 14, y - 38, x, y - 32); c.bezierCurveTo(x + 14, y - 38, x + 50, y - 38, x + 36, y); c.closePath(); }, 4);
    bag(-38, 0); bag(38, 0); bag(0, -32);
    pen(c, '#cfa968', 5, line(c, 56, -420, 56, -210));
    sheet(c, mix('#a68a5c', t.wall, 0.2), () => { c.moveTo(48, -212); c.lineTo(64, -212); c.bezierCurveTo(86, -170, 82, -138, 56, -138); c.bezierCurveTo(30, -138, 26, -170, 48, -212); }, 5);
  } },
  spotlight: { spot: [0, -30], draw(c) {
    sheet(c, '#3a3d4b', () => { box(c, -4, -170, 8, 164, 2)(); box(c, -30, -8, 60, 8, 3)(); }, 3);
    c.save(); c.translate(0, -190); c.rotate(-0.4);
    sheet(c, '#4d5162', () => { box(c, -46, -28, 74, 56, 10)(); }, 6);
    sheet(c, '#ffe9b4', disc(c, -46, 0, 11, 28), 2);
    c.restore();
    c.save(); c.globalCompositeOperation = 'screen';
    const g = c.createLinearGradient(-40, -180, -330, -40);
    g.addColorStop(0, 'rgba(255,226,160,0.5)'); g.addColorStop(1, 'rgba(255,226,160,0)');
    c.fillStyle = g; c.beginPath(); poly(c, -34, -204, -28, -150, -300, 90, -400, -80)(); c.fill(); c.restore();
  } },
  curtain: { spot: [0, -26], draw(c) {
    for (let i = 0; i < 5; i++) sheet(c, i % 2 ? '#a3293a' : '#8a2032', () => { const x = -74 + i * 30; c.moveTo(x, -470); c.lineTo(x + 34, -470); c.bezierCurveTo(x + 46, -240, x + 24, -120, x + 38, 0); c.lineTo(x - 2, 0); c.bezierCurveTo(x - 12, -120, x + 8, -240, x, -470); }, 5);
    flat(c, '#d9a441', () => { for (let i = 0; i < 11; i++) disc(c, -72 + i * 15, -5, 5)(); });
  } },
  seats: { spot: [0, -84], draw(c) {
    for (const [y, k] of [[-46, 0.84], [0, 1]] as const) {
      c.save(); c.translate(0, y); c.scale(k, k);
      for (const x of [-72, 0, 72]) {
        sheet(c, '#97283a', () => { c.moveTo(x - 32, -24); c.lineTo(x - 32, -78); c.quadraticCurveTo(x, -118, x + 32, -78); c.lineTo(x + 32, -24); c.closePath(); }, 5);
        sheet(c, '#b23a49', box(c, x - 29, -40, 58, 22, 8), 3);
      }
      sheet(c, '#5a2f28', () => { for (const x of [-108, -36, 36, 108]) box(c, x - 5, -56, 10, 56, 4)(); }, 3);
      c.restore();
    }
  } },
  billiard: { spot: [16, -108], draw(c, t) {
    legs(c, t.deep, 256, 70);
    sheet(c, t.deep, box(c, -140, -96, 280, 32, 8), 7);
    sheet(c, '#2f8a62', poly(c, -118, -100, 118, -100, 134, -86, -134, -86), 2);
    for (const [x, colour] of [[-60, '#c8372d'], [-34, '#f7f2e6'], [70, '#e0a030']] as const) sheet(c, colour, disc(c, x, -98, 7), 2);
    sheet(c, '#2f6a57', poly(c, -66, -300, 66, -300, 92, -262, -92, -262), 4);
    pen(c, t.metal, 3, line(c, 0, -420, 0, -300));
    glow(c, 0, -236, 220, '#ffdc8c', 0.5);
  } },
  sink: { spot: [-32, -118], draw(c, t) {
    sheet(c, t.wood, box(c, -76, -80, 152, 80, 4));
    sheet(c, '#e6ebee', box(c, -84, -104, 168, 28, 8), 5);
    pen(c, '#aab4c2', 9, () => { c.moveTo(22, -104); c.lineTo(22, -146); c.quadraticCurveTo(22, -164, 4, -164); c.quadraticCurveTo(-8, -164, -8, -148); });
    sheet(c, '#d6dde6', () => { disc(c, 56, -118, 25, 8)(); disc(c, 56, -126, 22, 7)(); }, 2);
  } },
  painting: { spot: [0, -74], draw(c, t) {
    sheet(c, t.wood, box(c, -62, -62, 124, 62, 4));
    sheet(c, t.metal, box(c, -68, -300, 136, 176, 3), 7);
    const g = c.createLinearGradient(0, -290, 0, -134);
    g.addColorStop(0, '#3f5f86'); g.addColorStop(0.55, '#d98a5a'); g.addColorStop(0.56, '#2f5f5a'); g.addColorStop(1, '#1e3b45');
    c.fillStyle = g; c.fillRect(-57, -289, 114, 154);
    flat(c, '#ffe2a0', disc(c, 18, -210, 12));
    flat(c, '#17293a', poly(c, -57, -204, -30, -236, -6, -204));
  } },
  safe: { spot: [0, -134], draw(c, t) {
    sheet(c, '#4b5768', box(c, -60, -122, 120, 114, 7), 8);
    pen(c, '#8c97a8', 3, box(c, -49, -111, 98, 92, 4));
    sheet(c, t.metal, disc(c, 4, -66, 21), 4);
    pen(c, '#4b5768', 5, () => { for (let i = 0; i < 3; i++) { const a = (i * TAU) / 6; line(c, 4 - 17 * Math.cos(a), -66 - 17 * Math.sin(a), 4 + 17 * Math.cos(a), -66 + 17 * Math.sin(a))(); } });
    sheet(c, '#38414f', () => { box(c, -52, -10, 18, 10, 1)(); box(c, 34, -10, 18, 10, 1)(); }, 2);
  } },
  lens: { spot: [0, -60], draw(c, t) {
    sheet(c, t.deep, poly(c, -46, 0, 46, 0, 28, -92, -28, -92), 5);
    sheet(c, t.metal, () => { box(c, -56, -106, 112, 15, 4)(); box(c, -56, -292, 112, 15, 4)(); }, 4);
    sheet(c, '#a9d3dc', () => { c.moveTo(-46, -106); c.quadraticCurveTo(-78, -192, -46, -277); c.lineTo(46, -277); c.quadraticCurveTo(78, -192, 46, -106); c.closePath(); }, 5);
    pen(c, 'rgba(255,255,255,0.55)', 3, () => { for (let y = -258; y < -112; y += 21) { c.moveTo(-54, y); c.quadraticCurveTo(0, y + 12, 54, y); } });
    glow(c, 0, -192, 240, '#ffeebc', 0.8);
  } },
  trapeze: { spot: [0, -196], draw(c, t) {
    pen(c, '#d9c08a', 4, () => { line(c, -34, -460, -34, -206)(); line(c, 34, -460, 34, -206)(); });
    sheet(c, t.metal, box(c, -50, -210, 100, 10, 5), 5);
    sheet(c, '#d7dbe6', () => { box(c, -84, -26, 168, 9, 3)(); box(c, -76, -20, 7, 20, 1)(); box(c, 69, -20, 7, 20, 1)(); }, 4);
    pen(c, 'rgba(255,255,255,0.5)', 1.6, () => { for (let x = -72; x < 76; x += 16) line(c, x, -24, x + 10, -18)(); });
  } },
  stand: { spot: [0, -86], draw(c, t) {
    const tub = (y: number, w: number, tall: number, a: string, b: string): void => {
      sheet(c, a, poly(c, -w, y, w, y, w * 0.82, y - tall, -w * 0.82, y - tall), 5);
      flat(c, b, () => { for (const x of [-0.6, -0.12, 0.36]) poly(c, w * x, y, w * (x + 0.24), y, w * (x + 0.24) * 0.82, y - tall, w * x * 0.82, y - tall)(); });
      sheet(c, t.metal, box(c, -w * 0.88, y - tall - 6, w * 1.76, 9, 4), 2);
    };
    tub(0, 72, 44, '#c8372d', '#f1e6cc');
    tub(-50, 48, 28, '#3f78b8', '#f1e6cc');
  } },
  hoop: { spot: [0, -28], draw(c, t) {
    sheet(c, t.deep, () => { box(c, -5, -92, 10, 90, 2)(); box(c, -34, -8, 68, 9, 3)(); }, 4);
    pen(c, '#5a2a1c', 13, disc(c, 0, -154, 58));
    pen(c, '#ff8a2c', 8, disc(c, 0, -154, 58));
    flat(c, '#ffd76a', () => { for (let i = 0; i < 14; i++) { const a = (i * TAU) / 14; const [x, y] = [58 * Math.cos(a), -154 + 58 * Math.sin(a)]; c.moveTo(x - 7, y + 4); c.quadraticCurveTo(x - 4, y - 14, x + 2, y - 24 - (i % 3) * 6); c.quadraticCurveTo(x + 7, y - 8, x + 7, y + 4); c.closePath(); } });
    glow(c, 0, -154, 150, '#ff9a3c', 0.5);
  } },
  drum: { spot: [0, -128], draw(c, t) {
    sheet(c, '#c8372d', disc(c, 0, -62, 60), 7);
    sheet(c, '#f1e6cc', disc(c, 0, -62, 47), 3);
    pen(c, t.metal, 4, () => { for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10; line(c, 47 * Math.cos(a), -62 + 47 * Math.sin(a), 60 * Math.cos(a), -62 + 60 * Math.sin(a))(); } });
    flat(c, '#c8372d', () => { for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10 - TAU / 4; const r = i % 2 ? 10 : 24; c.lineTo(r * Math.cos(a), -62 + r * Math.sin(a)); } });
    sheet(c, t.wood, () => { c.save(); c.translate(34, -120); c.rotate(-0.7); c.roundRect(-44, -4, 76, 7, 3); c.restore(); }, 3);
  } },
  cage: { spot: [40, -50], draw(c, t) {
    sheet(c, dark(t.deep, 0.35), box(c, -108, -196, 216, 152, 3), 8);
    // The lion is asleep.
    sheet(c, '#d99a45', () => { c.ellipse(18, -72, 62, 27, 0, 0, TAU); }, 3);
    sheet(c, '#8f5526', disc(c, -42, -82, 33), 3);
    sheet(c, '#e6b05c', disc(c, -44, -78, 20), 2);
    pen(c, '#3a2418', 2.6, () => { c.moveTo(-54, -80); c.quadraticCurveTo(-50, -76, -47, -80); c.moveTo(-41, -80); c.quadraticCurveTo(-37, -76, -34, -80); });
    pen(c, t.metal, 5, () => { for (let x = -96; x <= 96; x += 24) line(c, x, -194, x, -46)(); });
    sheet(c, '#c8372d', () => { box(c, -118, -214, 236, 22, 5)(); box(c, -118, -48, 236, 20, 5)(); }, 5);
    for (const x of [-76, 76]) { sheet(c, '#e2b13c', disc(c, x, -20, 21), 4); pen(c, '#7a4a1c', 3.4, () => { for (let i = 0; i < 3; i++) { const a = (i * TAU) / 6; line(c, x - 17 * Math.cos(a), -20 - 17 * Math.sin(a), x + 17 * Math.cos(a), -20 + 17 * Math.sin(a))(); } }); }
  } },
  crystal: { spot: [58, -108], draw(c, t) {
    sheet(c, '#5a3a8c', () => { c.moveTo(-88, -94); c.lineTo(88, -94); c.quadraticCurveTo(80, -40, 94, 0); c.lineTo(-94, 0); c.quadraticCurveTo(-80, -40, -88, -94); }, 7);
    flat(c, '#e2c06a', () => { for (const [x, y] of [[-56, -54], [-12, -28], [34, -60], [62, -24], [-66, -16]] as const) disc(c, x, y, 4)(); });
    sheet(c, t.metal, box(c, -26, -106, 52, 13, 5), 3);
    glow(c, -2, -138, 130, '#a9c8ff', 0.7);
    sheet(c, '#bcd6f2', disc(c, -2, -136, 34), 4);
    flat(c, 'rgba(255,255,255,0.75)', disc(c, -14, -148, 9, 6));
    pen(c, 'rgba(120,130,200,0.7)', 3, () => { c.moveTo(-22, -128); c.bezierCurveTo(-6, -146, 4, -114, 20, -134); });
  } },
  target: { spot: [0, -84], draw(c, t) {
    sheet(c, t.wood, () => { box(c, -48, -84, 10, 84, 2)(); box(c, 38, -84, 10, 84, 2)(); }, 4);
    sheet(c, '#f1e6cc', disc(c, 0, -160, 74), 8);
    for (const [r, colour] of [[58, '#c8372d'], [42, '#f1e6cc'], [26, '#c8372d'], [10, '#f1e6cc']] as const) flat(c, colour, disc(c, 0, -160, r));
    for (const [x, y, a] of [[18, -176, 0.5], [-30, -140, -0.4]] as const) { c.save(); c.translate(x, y); c.rotate(a); sheet(c, '#c9d3de', poly(c, -4, 0, 4, 0, 3, -20, -3, -20), 3); sheet(c, '#26305a', box(c, -5, -46, 10, 27, 4), 3); c.restore(); }
  } },
  horse: { spot: [0, -192], draw(c, t) {
    sheet(c, t.metal, () => { box(c, -4, -430, 9, 424, 3)(); disc(c, 0, -6, 34, 8)(); }, 4);
    sheet(c, '#f4eee2', () => {
      c.moveTo(-62, -118); c.bezierCurveTo(-40, -150, 14, -132, 30, -156); c.bezierCurveTo(34, -190, 50, -204, 64, -200);
      c.lineTo(86, -172); c.lineTo(76, -160); c.lineTo(60, -166); c.bezierCurveTo(60, -136, 56, -112, 44, -100);
      c.lineTo(66, -62); c.lineTo(56, -56); c.lineTo(28, -88); c.lineTo(-30, -88); c.lineTo(-50, -48); c.lineTo(-62, -52); c.lineTo(-54, -92); c.closePath();
    }, 7);
    sheet(c, '#d98a3c', () => { c.moveTo(-62, -118); c.bezierCurveTo(-92, -108, -84, -76, -98, -62); c.bezierCurveTo(-70, -62, -66, -92, -56, -104); c.closePath(); c.moveTo(56, -204); c.bezierCurveTo(34, -200, 24, -170, 22, -148); c.bezierCurveTo(38, -156, 40, -180, 60, -194); c.closePath(); }, 3);
    sheet(c, '#c8372d', () => { c.moveTo(-22, -134); c.lineTo(18, -138); c.lineTo(14, -104); c.lineTo(-18, -102); c.closePath(); }, 3);
    flat(c, '#26305a', disc(c, 66, -184, 3.4));
    sheet(c, t.metal, box(c, -4, -160, 9, 60, 3), 2);
  } },
};
