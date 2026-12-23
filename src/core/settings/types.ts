export type PropName =
  | 'table' | 'desk' | 'round' | 'bed' | 'shelf' | 'jars' | 'cabinet' | 'stove' | 'oven' | 'hearth'
  | 'bar' | 'piano' | 'altar' | 'pew' | 'bench' | 'crates' | 'barrels' | 'trunk' | 'armchair'
  | 'clock' | 'mirror' | 'wardrobe' | 'coats' | 'rail' | 'boiler' | 'gears' | 'anvil' | 'slots'
  | 'board' | 'globe' | 'boat' | 'nets' | 'lamp' | 'plant' | 'ladder' | 'ropes' | 'sandbags'
  | 'spotlight' | 'curtain' | 'seats' | 'billiard' | 'sink' | 'painting' | 'safe' | 'lens' | 'sofa'
  | 'trapeze' | 'stand' | 'hoop' | 'drum' | 'cage' | 'crystal' | 'target' | 'horse';

export interface PlaceSpec {
  name: string;
  /** "in the bakery" */
  at: string;
  /** People drift here in the evening. */
  hub?: boolean;
  /** Something that records who was here: [object, sentence with {who} {from} {to}]. */
  log: readonly [string, string];
  /** Left to right: what stands in the room and where (0..800). */
  props: readonly (readonly [PropName, number])[];
  /** Colours of wall and floor. */
  wall: string;
  floor: string;
  window: 'arch' | 'square' | 'round' | 'none';
}

export type Wound = 'blade' | 'blunt' | 'cord';
export type WeaponIcon =
  | 'knife' | 'candlestick' | 'hammer' | 'rope' | 'bottle' | 'wrench'
  | 'opener' | 'statue' | 'scarf' | 'cue' | 'wire' | 'hook' | 'lamp' | 'ball' | 'whip';
export interface WeaponSpec {
  name: string;
  /** Index of the place it is kept in. */
  home: number;
  wound: Wound;
  icon: WeaponIcon;
}

export interface RoleSpec {
  title: string;
  /** Index of the place this person lives or works in. */
  station: number;
  hat?: 'cap' | 'top' | 'bonnet' | 'peaked' | 'chef' | 'beret' | 'wide' | 'scarf';
}

export interface Setting {
  id: 'village' | 'train' | 'island' | 'theatre' | 'circus';
  name: string;
  /** "in Saltmarsh" */
  where: string;
  blurb: string;
  places: readonly PlaceSpec[];
  roles: readonly RoleSpec[];
  weapons: readonly WeaponSpec[];
  surnames: readonly string[];
  /** What a footprint at the scene is made in, per setting. */
  ground: string;
}
