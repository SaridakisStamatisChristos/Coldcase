import { circus } from './circus';
import { island } from './island';
import { theatre } from './theatre';
import { train } from './train';
import type { Setting } from './types';
import { village } from './village';

export * from './types';
export const SETTINGS: readonly Setting[] = [village, train, island, theatre, circus];
export const settingById = (id: string): Setting | undefined => SETTINGS.find((s) => s.id === id);
