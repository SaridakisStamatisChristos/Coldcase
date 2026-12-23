/** `#1.village.quiet-heron-412` is a whole case. The 1 is the format version. */
import { SETTINGS } from './settings';
import { normalizeSeed } from './rng';

export const LINK_VERSION = '1';

export type Opened =
  | { ok: true; setting: string; seed: string }
  | { ok: false; reason: 'empty' | 'version' | 'damaged' };

export const encodeLink = (setting: string, seed: string): string =>
  `${LINK_VERSION}.${setting}.${encodeURIComponent(normalizeSeed(seed).replace(/ /g, '-')).replace(/\./g, '%2E')}`;

export function decodeLink(hash: string): Opened {
  const text = hash.replace(/^#/, '');
  if (text === '') return { ok: false, reason: 'empty' };
  const [version, setting, raw, ...rest] = text.split('.');
  if (version !== LINK_VERSION) return { ok: false, reason: 'version' };
  if (!SETTINGS.some((s) => s.id === setting) || raw === undefined || rest.length > 0)
    return { ok: false, reason: 'damaged' };
  try {
    const seed = normalizeSeed(decodeURIComponent(raw));
    return seed === '' ? { ok: false, reason: 'damaged' } : { ok: true, setting: setting!, seed };
  } catch {
    return { ok: false, reason: 'damaged' };
  }
}

/** Everybody gets the same case on the same day, by their own calendar. */
export function dailyCase(date: Date): { setting: string; seed: string } {
  const [y, m, d] = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
  const day = Math.round(Date.UTC(y, m - 1, d) / 86_400_000);
  return { setting: SETTINGS[day % SETTINGS.length]!.id, seed: `daily ${y} ${m} ${d}` };
}
