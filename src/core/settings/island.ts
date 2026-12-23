import type { Setting } from './types';

export const island: Setting = {
  id: 'island',
  name: 'Gull Rock',
  where: 'on Gull Rock',
  blurb: 'A grand hotel on a small island. The last boat left at six.',
  ground: 'wet sand',
  places: [
    {
      name: 'Lobby', at: 'in the lobby', hub: true, window: 'arch', wall: '#7a5a8c', floor: '#3a2c48',
      log: ['The front-desk ledger', '{who} waited at the desk from {from} to {to}. The clerk’s stamp clock proves it.'],
      props: [['plant', 80], ['sofa', 235], ['bar', 480], ['clock', 650], ['coats', 755]],
    },
    {
      name: 'Dining Room', at: 'in the dining room', hub: true, window: 'arch', wall: '#a25a4b', floor: '#4a2b2a',
      log: ['The supper card', '{who}, five courses, first plate {from}, coffee {to}.'],
      props: [['table', 190], ['lamp', 345], ['round', 480], ['cabinet', 650], ['plant', 760]],
    },
    {
      name: 'Library', at: 'in the library', window: 'square', wall: '#3f5f4d', floor: '#24362e',
      log: ['The chess record', '{who} against a guest by telephone, first move {from}, checkmate {to}.'],
      props: [['shelf', 110], ['armchair', 275], ['desk', 440], ['globe', 590], ['shelf', 715]],
    },
    {
      name: 'Ballroom', at: 'in the ballroom', window: 'arch', wall: '#b07a3c', floor: '#51381f',
      log: ['The rehearsal sheet', '{who} practised the same waltz from {from} to {to}. The bandleader signed it.'],
      props: [['curtain', 100], ['piano', 320], ['mirror', 505], ['seats', 685]],
    },
    {
      name: 'Kitchen', at: 'in the kitchen', window: 'none', wall: '#5d7d86', floor: '#2f4048',
      log: ['The roasting chart', '{who} basted the roast from {from} to {to}, a tick every ten minutes.'],
      props: [['oven', 120], ['table', 340], ['sink', 530], ['jars', 705]],
    },
    {
      name: 'Boiler Room', at: 'in the boiler room', window: 'none', wall: '#5b4038', floor: '#291f1f',
      log: ['The boiler card', 'Valve held by {who}, {from} to {to}. Leave it for a minute and the lights go out. They did not.'],
      props: [['boiler', 190], ['bench', 405], ['barrels', 565], ['ladder', 715]],
    },
    {
      name: 'Lighthouse', at: 'in the lighthouse', window: 'round', wall: '#3f5a86', floor: '#24334f',
      log: ['The light book', '{who} turned the lamp by hand from {from} to {to}. Ships noted every flash.'],
      props: [['lens', 180], ['ladder', 350], ['desk', 505], ['trunk', 690]],
    },
    {
      name: 'Boat Shed', at: 'in the boat shed', window: 'round', wall: '#47706c', floor: '#263c3c',
      log: ['The pump notes', '{who} pumped out the launch from {from} to {to}. The level is marked as it fell.'],
      props: [['boat', 230], ['nets', 460], ['crates', 610], ['ropes', 740]],
    },
    {
      name: 'Greenhouse', at: 'in the greenhouse', window: 'arch', wall: '#4e7f5c', floor: '#2a4333',
      log: ['The orchid diary', '{who} watched the night orchid open, {from} to {to}, and drew each stage.'],
      props: [['plant', 90], ['bench', 260], ['plant', 420], ['table', 575], ['plant', 740]],
    },
    {
      name: 'Billiard Room', at: 'in the billiard room', window: 'square', wall: '#2f6a57', floor: '#1b3b33',
      log: ['The billiard marker’s book', '{who} at the table from {from} to {to}. Every break is chalked.'],
      props: [['painting', 100], ['billiard', 370], ['hearth', 620], ['armchair', 745]],
    },
  ],
  roles: [
    { title: 'hotel manager', station: 0 },
    { title: 'head chef', station: 4, hat: 'chef' },
    { title: 'lighthouse keeper', station: 6, hat: 'peaked' },
    { title: 'bandleader', station: 3, hat: 'top' },
    { title: 'gardener', station: 8, hat: 'wide' },
    { title: 'engineer', station: 5, hat: 'cap' },
    { title: 'boatman', station: 7, hat: 'cap' },
    { title: 'novelist', station: 2, hat: 'beret' },
    { title: 'waiter', station: 1 },
    { title: 'actress', station: 3, hat: 'scarf' },
    { title: 'banker', station: 9, hat: 'top' },
    { title: 'chambermaid', station: 0, hat: 'bonnet' },
  ],
  weapons: [
    { name: 'filleting knife', home: 4, wound: 'blade', icon: 'knife' },
    { name: 'pruning knife', home: 8, wound: 'blade', icon: 'knife' },
    { name: 'billiard cue', home: 9, wound: 'blunt', icon: 'cue' },
    { name: 'boat hook', home: 7, wound: 'blunt', icon: 'hook' },
    { name: 'piano wire', home: 3, wound: 'cord', icon: 'wire' },
    { name: 'bronze bust', home: 2, wound: 'blunt', icon: 'statue' },
  ],
  surnames: ['Avery', 'Delacroix', 'Montague', 'Rosen', 'Whitlock', 'Santos', 'Greaves', 'Orlov', 'Penhale', 'Castle', 'Mercer', 'Lacey', 'Fontaine', 'Gull', 'Trevanion', 'Drake'],
};
