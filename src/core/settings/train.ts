import type { Setting } from './types';

export const train: Setting = {
  id: 'train',
  name: 'The Northern Mail',
  where: 'on the Northern Mail',
  blurb: 'A night train, snowed in at the top of the pass. Nobody got on. Nobody got off.',
  ground: 'coal dust',
  places: [
    {
      name: 'Dining Car', at: 'in the dining car', hub: true, window: 'square', wall: '#7a3240', floor: '#3a1d2a',
      log: ['The dining bill', 'Table for {who}, seated {from}, cleared {to}. Each course is stamped with its time.'],
      props: [['round', 130], ['lamp', 255], ['table', 420], ['cabinet', 610], ['plant', 745]],
    },
    {
      name: 'Galley', at: 'in the galley', window: 'none', wall: '#8b6b3d', floor: '#3f3122',
      log: ['The kitchen rota', '{who} on washing-up, {from} to {to}. Initialled plate by plate.'],
      props: [['stove', 120], ['sink', 300], ['table', 490], ['shelf', 685]],
    },
    {
      name: 'Bar Car', at: 'in the bar car', hub: true, window: 'square', wall: '#24564f', floor: '#17332f',
      log: ['The card-game score', '{who} played every hand from {from} to {to}. The scores are timed.'],
      props: [['piano', 150], ['sofa', 345], ['bar', 580], ['plant', 750]],
    },
    {
      name: 'Sleeper Carlotta', at: 'in Sleeper Carlotta', window: 'square', wall: '#54446f', floor: '#2b2440',
      log: ['The bell panel', 'Compartment bell rung again and again by {who}, {from} to {to}. The steward noted each one.'],
      props: [['bed', 160], ['trunk', 345], ['mirror', 485], ['coats', 610], ['lamp', 740]],
    },
    {
      name: 'Sleeper Ottilie', at: 'in Sleeper Ottilie', window: 'square', wall: '#3b5d80', floor: '#22334a',
      log: ['The steward’s round', '{who} seen reading in the compartment on every round, {from} to {to}.'],
      props: [['coats', 90], ['bed', 285], ['desk', 510], ['trunk', 700]],
    },
    {
      name: 'Luggage Van', at: 'in the luggage van', window: 'none', wall: '#6d533b', floor: '#352a20',
      log: ['The luggage tally', '{who} tagged cases from {from} to {to}. The tags are punched by the minute.'],
      props: [['trunk', 110], ['crates', 285], ['shelf', 460], ['ropes', 585], ['barrels', 715]],
    },
    {
      name: 'Mail Van', at: 'in the mail van', window: 'square', wall: '#8c4433', floor: '#402520',
      log: ['The sorting sheet', '{who} sorted letters without a break, {from} to {to}. Every bag is time-stamped.'],
      props: [['slots', 150], ['table', 390], ['safe', 570], ['crates', 710]],
    },
    {
      name: 'Observation Car', at: 'in the observation car', window: 'arch', wall: '#334b6b', floor: '#1f2b40',
      log: ['The weather notebook', '{who} logged the snowfall from {from} to {to}, one line every ten minutes.'],
      props: [['lens', 130], ['armchair', 310], ['sofa', 490], ['round', 685]],
    },
    {
      name: 'Guard’s Van', at: 'in the guard’s van', window: 'round', wall: '#4d5a3c', floor: '#2a3024',
      log: ['The brake log', '{who} watched the brake gauge from {from} to {to}. No reading is missing.'],
      props: [['desk', 140], ['stove', 330], ['bench', 505], ['clock', 645], ['ladder', 750]],
    },
    {
      name: 'Engine', at: 'in the engine', window: 'round', wall: '#4b4650', floor: '#242129',
      log: ['The pressure chart', 'Steam kept up by {who}, {from} to {to}. The pen line never drops.'],
      props: [['boiler', 210], ['gears', 440], ['barrels', 610], ['bench', 735]],
    },
  ],
  roles: [
    { title: 'conductor', station: 8, hat: 'peaked' },
    { title: 'cook', station: 1, hat: 'chef' },
    { title: 'barman', station: 2 },
    { title: 'engine driver', station: 9, hat: 'cap' },
    { title: 'mail clerk', station: 6, hat: 'cap' },
    { title: 'opera singer', station: 3, hat: 'wide' },
    { title: 'retired colonel', station: 4 },
    { title: 'geologist', station: 7 },
    { title: 'jeweller', station: 3, hat: 'top' },
    { title: 'governess', station: 4, hat: 'bonnet' },
    { title: 'porter', station: 5, hat: 'peaked' },
    { title: 'journalist', station: 0, hat: 'beret' },
  ],
  weapons: [
    { name: 'carving knife', home: 1, wound: 'blade', icon: 'knife' },
    { name: 'champagne bottle', home: 2, wound: 'blunt', icon: 'bottle' },
    { name: 'coal wrench', home: 9, wound: 'blunt', icon: 'wrench' },
    { name: 'luggage strap', home: 5, wound: 'cord', icon: 'rope' },
    { name: 'letter opener', home: 6, wound: 'blade', icon: 'opener' },
    { name: 'signal cord', home: 8, wound: 'cord', icon: 'wire' },
  ],
  surnames: ['Varga', 'Lindqvist', 'Moreau', 'Petrov', 'Ashdown', 'Keller', 'Novak', 'Duval', 'Strand', 'Bellini', 'Hartmann', 'Ravel', 'Sorel', 'Winter', 'Castellan', 'Blom'],
};
