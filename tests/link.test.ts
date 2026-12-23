import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { makeCase } from '../src/core/generate';
import { dailyCase, decodeLink, encodeLink } from '../src/core/link';
import { SETTINGS } from '../src/core/settings';

describe('links', () => {
  it('survive the trip, whatever the name', () => {
    for (const seed of ['quiet heron 412', 'σταμάτης', 'a.b#c/&', '50% off?', '東京 🙂'])
      expect(decodeLink(`#${encodeLink('train', seed)}`)).toEqual({ ok: true, setting: 'train', seed });
    expect(encodeLink('village', ' Quiet  Heron-412 ')).toBe('2.village.quiet-heron-412');
  });
  it('explain themselves when broken', () => {
    expect(decodeLink('')).toEqual({ ok: false, reason: 'empty' });
    expect(decodeLink('#1.village.x')).toEqual({ ok: false, reason: 'version' });
    for (const bad of ['#2', '#2.village', '#2.village.', '#2.moon.x', '#2.village.a.b', '#2.village.%E0%A4%A'])
      expect(decodeLink(bad), bad).toEqual({ ok: false, reason: 'damaged' });
  });
  it('give one case a day, and every setting its turn', () => {
    const days = Array.from({ length: 8 }, (_, i) => dailyCase(new Date(2026, 11, 28 + i, 12)));
    expect(new Set(days.map((d) => d.seed)).size).toBe(8);
    expect(new Set(days.slice(0, SETTINGS.length).map((d) => d.setting)).size).toBe(SETTINGS.length);
    expect(dailyCase(new Date(2026, 11, 23, 0, 1))).toEqual(dailyCase(new Date(2026, 11, 23, 23, 59)));
  });
});

/** If these change, every link already shared becomes a different murder. Raise LINK_VERSION instead. */
it.each(SETTINGS.flatMap((s) => ['quiet heron 412', 'σταμάτης'].map((seed) => [s.id, seed] as const)))(
  '%s / %s is still the same case',
  (setting, seed) => {
    const { setting: _, ...rest } = makeCase(setting, seed);
    const hash = createHash('sha256').update(JSON.stringify(rest)).digest('hex').slice(0, 16);
    expect({ title: rest.title, killer: rest.people[rest.truth.killer]!.first, hash }).toMatchSnapshot();
  },
);
