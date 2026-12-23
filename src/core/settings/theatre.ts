import type { Setting } from './types';

export const theatre: Setting = {
  id: 'theatre',
  name: 'The Meridian',
  where: 'at the Meridian Theatre',
  blurb: 'Dress rehearsal, doors locked from the inside. The curtain never went up.',
  ground: 'stage chalk',
  places: [
    {
      name: 'Stage', at: 'on the stage', hub: true, window: 'none', wall: '#7c2f3b', floor: '#4b3022',
      log: ['The prompt book', '{who} spoke lines from {from} to {to}. The prompter ticked every one.'],
      props: [['curtain', 90], ['sofa', 290], ['round', 455], ['painting', 590], ['curtain', 715]],
    },
    {
      name: 'Auditorium', at: 'in the auditorium', hub: true, window: 'none', wall: '#5b2f55', floor: '#2f1b33',
      log: ['The director’s notes', '{who} gave notes from the third row, {from} to {to}. They are all timed.'],
      props: [['seats', 180], ['seats', 420], ['spotlight', 600], ['curtain', 730]],
    },
    {
      name: 'Dressing Room', at: 'in the dressing room', window: 'none', wall: '#a8606a', floor: '#4b2d38',
      log: ['The make-up chart', '{who} in the chair from {from} to {to}. That beard takes every minute of it.'],
      props: [['mirror', 110], ['desk', 285], ['rail', 480], ['sofa', 690]],
    },
    {
      name: 'Prop Store', at: 'in the prop store', window: 'none', wall: '#5f5a3a', floor: '#322f22',
      log: ['The prop list', 'Counted and signed by {who}, {from} to {to}. Two hundred items, no gaps.'],
      props: [['shelf', 110], ['globe', 240], ['trunk', 375], ['armchair', 530], ['crates', 695]],
    },
    {
      name: 'Wardrobe', at: 'in the wardrobe room', window: 'square', wall: '#4f6d8c', floor: '#2a3a4d',
      log: ['The fitting card', 'Fitting for {who}, first pin {from}, last stitch {to}.'],
      props: [['wardrobe', 120], ['rail', 330], ['table', 540], ['mirror', 720]],
    },
    {
      name: 'Fly Loft', at: 'in the fly loft', window: 'round', wall: '#3d4a5c', floor: '#232b37',
      log: ['The cue sheet', 'Ropes worked by {who}, {from} to {to}. A cue every few minutes, none missed.'],
      props: [['ropes', 100], ['sandbags', 260], ['ladder', 415], ['gears', 580], ['ropes', 740]],
    },
    {
      name: 'Orchestra Pit', at: 'in the orchestra pit', window: 'none', wall: '#3a4a45', floor: '#1f2a28',
      log: ['The marked score', '{who} played through from {from} to {to}. The conductor wrote the times in the margin.'],
      props: [['piano', 170], ['bench', 370], ['lamp', 500], ['seats', 680]],
    },
    {
      name: 'Box Office', at: 'in the box office', window: 'square', wall: '#8f5a35', floor: '#43291c',
      log: ['The ticket roll', '{who} numbered tickets from {from} to {to}. The machine prints the minute.'],
      props: [['slots', 120], ['bar', 340], ['safe', 540], ['desk', 700]],
    },
    {
      name: 'Foyer Bar', at: 'in the foyer bar', window: 'arch', wall: '#2f5f63', floor: '#1b383b',
      log: ['The bar tab', 'Tab opened by {who} at {from}, settled at {to}, a drink every ten minutes.'],
      props: [['plant', 80], ['round', 230], ['bar', 470], ['coats', 645], ['plant', 755]],
    },
    {
      name: 'Trap Room', at: 'in the trap room', window: 'none', wall: '#4d3b57', floor: '#251d2d',
      log: ['The trapdoor log', 'Winch held by {who}, {from} to {to}. Let go once and the trap falls. It did not.'],
      props: [['gears', 150], ['barrels', 335], ['ladder', 480], ['trunk', 610], ['ropes', 745]],
    },
  ],
  roles: [
    { title: 'director', station: 1, hat: 'scarf' },
    { title: 'leading actor', station: 2, hat: 'top' },
    { title: 'understudy', station: 0 },
    { title: 'prop master', station: 3, hat: 'cap' },
    { title: 'costume maker', station: 4, hat: 'scarf' },
    { title: 'rigger', station: 5, hat: 'cap' },
    { title: 'pianist', station: 6 },
    { title: 'box-office clerk', station: 7, hat: 'peaked' },
    { title: 'bar manager', station: 8 },
    { title: 'playwright', station: 1, hat: 'beret' },
    { title: 'stagehand', station: 9, hat: 'cap' },
    { title: 'critic', station: 8, hat: 'wide' },
  ],
  weapons: [
    { name: 'stage dagger', home: 3, wound: 'blade', icon: 'opener' },
    { name: 'long hatpin', home: 4, wound: 'blade', icon: 'opener' },
    { name: 'brass lamp', home: 6, wound: 'blunt', icon: 'lamp' },
    { name: 'winch handle', home: 9, wound: 'blunt', icon: 'wrench' },
    { name: 'silk scarf', home: 2, wound: 'cord', icon: 'scarf' },
    { name: 'curtain rope', home: 5, wound: 'cord', icon: 'rope' },
  ],
  surnames: ['Belmonte', 'Garrick', 'Vance', 'Lovelace', 'Sterling', 'Bright', 'Marlowe', 'Tempest', 'Fairfax', 'Rook', 'Sinclair', 'Devine', 'Hollis', 'Larkin', 'Nightly', 'Peverell'],
};
