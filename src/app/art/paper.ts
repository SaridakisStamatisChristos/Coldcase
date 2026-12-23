/** Cut paper: flat shapes, each throwing a soft shadow on the sheet below. */
export type Ctx = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;

const NIGHT = '#070b1f';
/** Shadow sizes are in screen pixels, so drawing code has to know the scale. */
let scale = 1;
export function withScale<T>(k: number, draw: () => T): T {
  const before = scale;
  scale = k;
  try {
    return draw();
  } finally {
    scale = before;
  }
}

export function rgb(hex: string): [number, number, number] {
  if (hex.startsWith('rgb')) return hex.match(/[\d.]+/g)!.slice(0, 3).map(Number) as [number, number, number];
  const n = parseInt(hex.slice(1), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
}
export function mix(a: string, b: string, t: number): string {
  const [x, y] = [rgb(a), rgb(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i]! - v) * t)).join(',')})`;
}
export const light = (hex: string, t: number): string => mix(hex, '#ffffff', t);
export const dark = (hex: string, t: number): string => mix(hex, NIGHT, t);
export const alpha = (hex: string, a: number): string => `rgba(${rgb(hex).join(',')},${a})`;

/** One sheet of paper. `lift` is how far it floats above what is behind it. */
export function sheet(c: Ctx, colour: string, path: () => void, lift = 6): void {
  c.save();
  c.shadowColor = 'rgba(4,7,24,0.5)';
  c.shadowBlur = lift * 1.5 * scale;
  c.shadowOffsetX = lift * 0.35 * scale;
  c.shadowOffsetY = lift * 0.8 * scale;
  c.fillStyle = colour;
  c.beginPath();
  path();
  c.fill();
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,0.13)';
  c.lineWidth = 1.2;
  c.stroke();
}
export function flat(c: Ctx, colour: string, path: () => void): void {
  c.fillStyle = colour;
  c.beginPath();
  path();
  c.fill();
}
export function pen(c: Ctx, colour: string, width: number, path: () => void): void {
  c.strokeStyle = colour;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  path();
  c.stroke();
}
export const box = (c: Ctx, x: number, y: number, w: number, h: number, r: number | number[] = 2) => (): void =>
  c.roundRect(x, y, w, h, r);
export const disc = (c: Ctx, x: number, y: number, r: number, ry = r) => (): void => {
  c.moveTo(x + r, y);
  c.ellipse(x, y, r, ry, 0, 0, TAU);
};
export const poly = (c: Ctx, ...points: number[]) => (): void => {
  c.moveTo(points[0]!, points[1]!);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i]!, points[i + 1]!);
  c.closePath();
};
export const line = (c: Ctx, ...points: number[]) => (): void => {
  c.moveTo(points[0]!, points[1]!);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i]!, points[i + 1]!);
};
export function glow(c: Ctx, x: number, y: number, r: number, colour = '#ffcf7a', strength = 0.55): void {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, alpha(colour, strength));
  g.addColorStop(1, alpha(colour, 0));
  c.save();
  c.globalCompositeOperation = 'screen';
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
}
/** Repeatable scatter for decoration. Never used by the case itself. */
export function scatter(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}
