/** One detective's progress on one case, kept in this browser if it allows it. */
export interface Pin {
  id: string;
  x: number;
  y: number;
}
export interface Progress {
  opened: boolean;
  known: string[];
  confronted: Record<string, 'confessed' | 'dodged'>;
  marks: Record<string, 'out' | 'suspect'>;
  pins: Pin[];
  strings: [string, string][];
  hints: number;
  wrong: number;
  seconds: number;
  solved: boolean;
  gaveUp: boolean;
}
export const fresh = (): Progress => ({
  opened: false, known: [], confronted: {}, marks: {}, pins: [], strings: [],
  hints: 0, wrong: 0, seconds: 0, solved: false, gaveUp: false,
});

const memory = new Map<string, string>();
function read(key: string): string | null {
  try {
    return localStorage.getItem(key) ?? memory.get(key) ?? null;
  } catch {
    return memory.get(key) ?? null;
  }
}
function write(key: string, value: string): void {
  memory.set(key, value);
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private windows and full disks: the case still works, it just isn't kept.
  }
}

const key = (link: string): string => `coldcase:${link}`;

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const strings = (x: unknown): string[] => (Array.isArray(x) ? x.filter((v): v is string => typeof v === 'string') : []);
const count = (x: unknown): number => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? x : 0);

/** Saved data may be old or damaged, so nothing is taken on trust. */
export function load(link: string, clueIds: ReadonlySet<string>): Progress {
  const base = fresh();
  try {
    const raw: unknown = JSON.parse(read(key(link)) ?? 'null');
    if (!isObject(raw)) return base;
    const pick = <T extends string>(x: unknown, allowed: readonly T[]): Record<string, T> =>
      Object.fromEntries(Object.entries(isObject(x) ? x : {}).filter((e): e is [string, T] => allowed.includes(e[1] as T)));
    const pins = (Array.isArray(raw.pins) ? raw.pins : []).filter(
      (p): p is Pin => isObject(p) && typeof p.id === 'string' && Number.isFinite(p.x) && Number.isFinite(p.y) && (clueIds.has(p.id) || /^person\d+$/.test(p.id)),
    );
    const pinned = new Set(pins.map((p) => p.id));
    return {
      opened: raw.opened === true,
      known: strings(raw.known).filter((id) => clueIds.has(id)),
      confronted: pick(raw.confronted, ['confessed', 'dodged']),
      marks: pick(raw.marks, ['out', 'suspect']),
      pins,
      strings: (Array.isArray(raw.strings) ? raw.strings : []).filter(
        (s): s is [string, string] => Array.isArray(s) && s.length === 2 && pinned.has(s[0]) && pinned.has(s[1]),
      ),
      hints: count(raw.hints),
      wrong: count(raw.wrong),
      seconds: count(raw.seconds),
      solved: raw.solved === true,
      gaveUp: raw.gaveUp === true,
    };
  } catch {
    return base;
  }
}
export const save = (link: string, progress: Progress): void => write(key(link), JSON.stringify(progress));

export const setting = {
  get: (name: string): string | null => read(`coldcase/${name}`),
  set: (name: string, value: string): void => write(`coldcase/${name}`, value),
};
