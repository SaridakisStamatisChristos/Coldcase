/** Paper people. One head, used for portraits, map tokens and full figures. */
import { SETTINGS, type RoleSpec } from '../../core/settings';
import type { Hair, Person } from '../../core/model';
import { alpha, box, dark, disc, flat, light, line, pen, poly, sheet, TAU, type Ctx } from './paper';

const SKIN = ['#f3cfae', '#e6b48c', '#d49a6c', '#b57a4d', '#8d5a37', '#f0c2a4'];
export const HAIR_COLOURS: Record<Hair, string> = {
  black: '#23212e', brown: '#6b4128', red: '#b8492a', fair: '#e0b45e', grey: '#b9bcc4',
};
/** One colour per person, told apart at a glance on the map and the timeline. */
export const COATS = [
  '#c8483c', '#3f78b8', '#e09a2c', '#3f9477', '#8a5bb0', '#7c8a3a',
  '#d0709a', '#2f5f8a', '#b4632f', '#4aa3b5', '#6a5f7d', '#a33a5e',
];
export const coatOf = (p: Person): string => COATS[p.look.coat % COATS.length]!;

function hat(c: Ctx, kind: NonNullable<RoleSpec['hat']>, colour: string): void {
  const band = dark(colour, 0.45);
  switch (kind) {
    case 'cap':
      sheet(c, colour, () => {
        c.moveTo(-43, -26);
        c.bezierCurveTo(-46, -70, 40, -74, 44, -28);
        c.lineTo(62, -20);
        c.lineTo(40, -18);
        c.lineTo(-43, -22);
      }, 4);
      break;
    case 'peaked':
      sheet(c, colour, () => {
        c.moveTo(-50, -50);
        c.bezierCurveTo(-30, -76, 30, -76, 50, -50);
        c.lineTo(42, -28);
        c.lineTo(-42, -28);
      }, 4);
      sheet(c, band, box(c, -46, -34, 92, 12, 6), 3);
      flat(c, '#f2c14e', disc(c, 0, -46, 6));
      break;
    case 'top':
      sheet(c, band, poly(c, -32, -34, -36, -98, 36, -98, 32, -34), 4);
      sheet(c, band, box(c, -58, -38, 116, 9, 5), 3);
      flat(c, colour, box(c, -33, -50, 66, 11, 0));
      break;
    case 'bonnet':
      sheet(c, '#f4f0e6', () => {
        c.moveTo(-46, 6);
        c.bezierCurveTo(-66, -80, 66, -80, 46, 6);
        c.bezierCurveTo(40, -34, -40, -34, -46, 6);
      }, 4);
      break;
    case 'chef':
      sheet(c, '#f6f3ea', () => {
        c.moveTo(-34, -30);
        c.lineTo(-36, -62);
        c.bezierCurveTo(-74, -78, -44, -112, -18, -98);
        c.bezierCurveTo(-4, -118, 28, -114, 28, -96);
        c.bezierCurveTo(64, -102, 66, -66, 36, -62);
        c.lineTo(34, -30);
      }, 4);
      break;
    case 'beret':
      sheet(c, colour, () => {
        c.moveTo(-40, -34);
        c.bezierCurveTo(-78, -58, -10, -84, 30, -66);
        c.bezierCurveTo(60, -54, 52, -34, 40, -30);
      }, 4);
      pen(c, colour, 5, line(c, 2, -70, 6, -80));
      break;
    case 'wide':
      sheet(c, band, box(c, -72, -38, 144, 10, 5), 4);
      sheet(c, colour, () => {
        c.moveTo(-36, -36);
        c.bezierCurveTo(-36, -78, 36, -78, 36, -36);
      }, 3);
      break;
    case 'scarf':
      sheet(c, colour, () => {
        c.moveTo(-46, -8);
        c.bezierCurveTo(-54, -78, 54, -78, 46, -8);
        c.bezierCurveTo(30, -38, -30, -38, -46, -8);
      }, 4);
      sheet(c, light(colour, 0.2), poly(c, 40, -14, 66, -22, 62, 4, 44, 2), 3);
      break;
  }
}

/** Head and neck, centred on the face, about 100 units tall. */
export function head(c: Ctx, p: Person, settingId: string): void {
  const { look } = p;
  const skin = SKIN[look.skin]!;
  const hair = HAIR_COLOURS[p.hair];
  const worn = SETTINGS.find((s) => s.id === settingId)?.roles[p.role]?.hat;
  const ink = '#1d1a2b';
  c.save();
  // Hair behind the head.
  if (p.female || look.hairStyle === 5) {
    const styles: (() => void)[] = [
      () => {
        c.moveTo(-46, -20); c.bezierCurveTo(-64, 40, -50, 66, -30, 62); c.lineTo(30, 62);
        c.bezierCurveTo(50, 66, 64, 40, 46, -20);
      },
      disc(c, 0, -48, 26, 22),
      () => { c.moveTo(-48, -20); c.bezierCurveTo(-62, 30, -52, 40, -36, 40); c.lineTo(36, 40); c.bezierCurveTo(52, 40, 62, 30, 48, -20); },
      () => { c.ellipse(-46, 14, 15, 30, 0.2, 0, TAU); c.moveTo(61, 14); c.ellipse(46, 14, 15, 30, -0.2, 0, TAU); },
      () => { c.moveTo(-48, -10); c.bezierCurveTo(-76, 20, -40, 90, -54, 96); c.lineTo(-20, 60); c.lineTo(20, 60); c.lineTo(54, 96); c.bezierCurveTo(40, 90, 76, 20, 48, -10); },
      disc(c, 0, 2, 54, 52),
    ];
    sheet(c, dark(hair, 0.15), styles[look.hairStyle]!, 4);
  }
  sheet(c, dark(skin, 0.12), box(c, -14, 26, 28, 44, 6), 3);
  sheet(c, skin, () => { c.ellipse(-41, 2, 8, 12, 0, 0, TAU); c.moveTo(49, 2); c.ellipse(41, 2, 8, 12, 0, 0, TAU); }, 3);
  const jaw = p.female ? 30 : 36;
  sheet(c, skin, () => {
    c.moveTo(-40, -14);
    c.bezierCurveTo(-42, -58, 42, -58, 40, -14);
    c.bezierCurveTo(42, 20, jaw - 6, 48, 0, 50);
    c.bezierCurveTo(-(jaw - 6), 48, -42, 20, -40, -14);
  }, 5);
  flat(c, alpha('#e0523f', 0.2), () => { disc(c, -24, 16, 9, 6)(); disc(c, 24, 16, 9, 6)(); });
  // Eyes and brows.
  flat(c, '#fffdf6', () => { disc(c, -16, -2, 8, 6.5)(); disc(c, 16, -2, 8, 6.5)(); });
  flat(c, ink, () => { disc(c, -14, -1.5, 3.8)(); disc(c, 18, -1.5, 3.8)(); });
  const tilt = [0, 4, -4][look.brow]!;
  pen(c, p.hair === 'fair' ? dark(hair, 0.35) : dark(hair, 0.2), 4.4, () => {
    line(c, -26, -15 + tilt, -8, -16 - tilt / 2)();
    line(c, 8, -16 - tilt / 2, 26, -15 + tilt)();
  });
  if (p.female) pen(c, ink, 2, () => { line(c, -25, -5, -29, -9)(); line(c, 25, -5, 29, -9)(); });
  pen(c, dark(skin, 0.38), 3, () => {
    if (look.nose === 0) line(c, 1, 2, 6, 15, -1, 17)();
    else if (look.nose === 1) { c.moveTo(-5, 14); c.quadraticCurveTo(1, 21, 7, 14); }
    else line(c, 2, -4, 10, 17, 0, 18)();
  });
  if (p.age > 50) pen(c, alpha(dark(skin, 0.5), 0.5), 1.6, () => { line(c, -28, 9, -34, 13)(); line(c, 28, 9, 34, 13)(); line(c, -14, -28, 14, -28)(); });
  if (look.beard < 2)
    pen(c, p.female ? '#a8323c' : dark(skin, 0.5), p.female ? 4.5 : 3.2, () => { c.moveTo(-10, 29); c.quadraticCurveTo(0, 29 + [5, -3, 2][look.brow]!, 11, 28); });
  if (look.beard === 1) sheet(c, hair, () => { c.moveTo(-19, 25); c.quadraticCurveTo(0, 13, 19, 25); c.quadraticCurveTo(0, 23, -19, 25); }, 1);
  if (look.beard >= 2) {
    const long = look.beard === 3 ? 82 : 60;
    sheet(c, hair, () => {
      c.moveTo(-41, -4); c.bezierCurveTo(-42, 34, -26, long, 0, long); c.bezierCurveTo(26, long, 42, 34, 41, -4);
      c.bezierCurveTo(32, 20, 22, 20, 0, 20); c.bezierCurveTo(-22, 20, -32, 20, -41, -4);
    }, 3);
    flat(c, dark(skin, 0.45), disc(c, 0, 31, 10, 3));
  }
  // Hair in front.
  if (p.female) {
    sheet(c, hair, () => {
      c.moveTo(-45, 0);
      c.bezierCurveTo(-56, -68, 56, -68, 45, 0);
      if (look.hairStyle % 2) { c.bezierCurveTo(38, -30, 10, -40, -10, -38); c.bezierCurveTo(-30, -34, -40, -20, -45, 0); }
      else { c.bezierCurveTo(40, -26, 20, -38, 0, -40); c.bezierCurveTo(-20, -38, -40, -26, -45, 0); }
    }, 3);
  } else if (look.hairStyle < 4) {
    sheet(c, hair, () => {
      c.moveTo(-43, 2);
      c.bezierCurveTo(-54, -64, 54, -70, 43, 2);
      if (look.hairStyle === 0) { c.lineTo(36, -24); c.lineTo(-34, -30); }
      else if (look.hairStyle === 1) { c.lineTo(36, -18); c.bezierCurveTo(10, -26, -10, -44, -36, -20); }
      else if (look.hairStyle === 2) { c.lineTo(34, -30); c.lineTo(18, -22); c.lineTo(6, -34); c.lineTo(-10, -22); c.lineTo(-22, -34); c.lineTo(-36, -18); }
      else { c.lineTo(37, -30); c.quadraticCurveTo(0, -54, -37, -30); }
    }, 3);
  } else {
    // Balding: only the sides.
    sheet(c, hair, () => { c.ellipse(-41, -12, 9, 19, 0.15, 0, TAU); c.moveTo(50, -12); c.ellipse(41, -12, 9, 19, -0.15, 0, TAU); }, 2);
  }
  if (look.glasses) {
    pen(c, ink, 2.6, () => { disc(c, -16, -1, 13)(); disc(c, 16, -1, 13)(); line(c, -3, -2, 3, -2)(); line(c, 29, -4, 40, -6)(); line(c, -29, -4, -40, -6)(); });
    flat(c, 'rgba(255,255,255,0.18)', () => { disc(c, -16, -1, 12)(); disc(c, 16, -1, 12)(); });
  }
  if (worn) hat(c, worn, light(coatOf(p), worn === 'chef' ? 0 : 0.06));
  c.restore();
}

function collar(c: Ctx, p: Person): void {
  const coat = coatOf(p);
  const trim = ['#f4efe2', '#22263f', '#d8b25a', '#b9c7d6'][p.look.trim]!;
  sheet(c, trim, poly(c, -20, 56, 0, 92, 20, 56, 10, 50, -10, 50), 2);
  sheet(c, light(coat, 0.12), () => { poly(c, -26, 52, -44, 72, -8, 104, 0, 90)(); poly(c, 26, 52, 44, 72, 8, 104, 0, 90)(); }, 3);
}

/** Bust in a square of 200, on a tinted card. */
export function portrait(c: Ctx, p: Person, settingId: string, size: number, dead = false): void {
  c.save();
  c.scale(size / 200, size / 200);
  c.beginPath();
  c.rect(0, 0, 200, 200);
  c.clip();
  const back = c.createLinearGradient(0, 0, 0, 200);
  back.addColorStop(0, dark(coatOf(p), 0.35));
  back.addColorStop(1, dark(coatOf(p), 0.7));
  c.fillStyle = back;
  c.fillRect(0, 0, 200, 200);
  flat(c, alpha('#ffd890', 0.16), disc(c, 100, 92, 78));
  c.translate(100, 96);
  sheet(c, coatOf(p), () => {
    c.moveTo(-86, 130);
    c.bezierCurveTo(-86, 74, -46, 60, -18, 54);
    c.lineTo(18, 54);
    c.bezierCurveTo(46, 60, 86, 74, 86, 130);
  }, 6);
  collar(c, p);
  head(c, p, settingId);
  c.restore();
  if (dead) {
    c.save();
    c.globalCompositeOperation = 'saturation';
    c.fillStyle = '#808080';
    c.fillRect(0, 0, size, size);
    c.restore();
    c.fillStyle = 'rgba(14,20,48,0.3)';
    c.fillRect(0, 0, size, size);
  }
}

/** A round token for the map, `r` in radius, centred on the origin. */
export function token(c: Ctx, p: Person, settingId: string, r: number, dead = false): void {
  sheet(c, dead ? '#8b8f9f' : coatOf(p), disc(c, 0, 0, r), 4);
  c.save();
  c.beginPath();
  c.arc(0, 0, r * 0.86, 0, TAU);
  c.fillStyle = dead ? '#c4c7d1' : '#f0e8d6';
  c.fill();
  c.clip();
  c.scale(r / 62, r / 62);
  c.translate(0, 14);
  if (dead) c.globalAlpha = 0.45;
  head(c, p, settingId);
  c.restore();
}

export interface Pose {
  /** Something in the hand, drawn at the origin, about 100 units across. */
  hold?: (c: Ctx) => void;
  lying?: boolean;
  raised?: boolean;
  shade?: number;
}

/** A standing figure about 300 units tall for someone of 172 cm. Feet at the origin. */
export function figure(c: Ctx, p: Person, settingId: string, pose: Pose = {}): void {
  const coat = coatOf(p);
  const k = p.height / 172;
  c.save();
  if (pose.lying) {
    c.translate(-140 * k, -34);
    c.rotate(-Math.PI / 2 + 0.06);
  }
  flat(c, 'rgba(4,7,24,0.35)', () => { if (!pose.lying) disc(c, 0, 2, 62 * k, 11)(); });
  c.scale(k, k);
  const leg = dark(coat, 0.6);
  sheet(c, leg, () => { box(c, -27, -92, 21, 90, 5)(); box(c, 6, -92, 21, 90, 5)(); }, 3);
  sheet(c, '#1c1a26', () => { box(c, -34, -12, 30, 13, 6)(); box(c, 5, -12, 30, 13, 6)(); }, 3);
  // Coat or dress.
  sheet(c, coat, () => {
    c.moveTo(-24, -216);
    c.bezierCurveTo(-52, -210, -52, -180, -48, -150);
    c.lineTo(p.female ? -62 : -46, p.female ? -40 : -74);
    c.quadraticCurveTo(0, p.female ? -28 : -66, p.female ? 62 : 46, p.female ? -40 : -74);
    c.lineTo(48, -150);
    c.bezierCurveTo(52, -180, 52, -210, 24, -216);
  }, 6);
  pen(c, alpha('#ffffff', 0.25), 2, line(c, 0, -188, 0, p.female ? -40 : -76));
  // Arms: the working hand is the one they favour.
  const side = p.leftHanded ? -1 : 1;
  const arm = (dir: number, up: boolean): [number, number] => {
    const [hx, hy] = up ? [dir * 84, -222] : [dir * 60, -104];
    pen(c, dark(coat, 0.18), 21, line(c, dir * 40, -190, dir * (up ? 72 : 58), up ? -176 : -146, hx, hy));
    flat(c, SKIN[p.look.skin]!, disc(c, hx, hy, 10));
    return [hx, hy];
  };
  arm(-side, false);
  const [x, y] = arm(side, pose.raised === true);
  if (pose.hold) {
    c.save();
    c.translate(x, y);
    c.scale(side * 0.8, 0.8);
    pose.hold(c);
    c.restore();
  }
  c.save();
  c.translate(0, -262);
  c.scale(0.92, 0.92);
  collar(c, p);
  head(c, p, settingId);
  c.restore();
  c.restore();
}
