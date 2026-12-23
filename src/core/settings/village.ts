import type { Setting } from './types';

export const village: Setting = {
  id: 'village',
  name: 'Saltmarsh',
  where: 'in Saltmarsh',
  blurb: 'A village of twelve lamps at the end of a flooded road.',
  ground: 'marsh mud',
  places: [
    {
      name: 'Drowned Bell Inn', at: 'at the inn', hub: true, window: 'square', wall: '#6b3f3a', floor: '#3a2724',
      log: ['The landlord’s slate', 'Chalked up: {who}, supper and two glasses, {from} to {to}.'],
      props: [['hearth', 110], ['armchair', 255], ['round', 400], ['bar', 610], ['coats', 755]],
    },
    {
      name: 'St Wendel’s Church', at: 'in the church', window: 'arch', wall: '#54617a', floor: '#2e3546',
      log: ['The bell-ringing book', '{who} rang practice changes from {from} to {to}. The sexton’s mark is beside it.'],
      props: [['pew', 130], ['altar', 390], ['piano', 610], ['clock', 745]],
    },
    {
      name: 'Bakery', at: 'in the bakery', window: 'square', wall: '#a5643e', floor: '#4a3026',
      log: ['The dough board', '{who} kneaded tomorrow’s bread from {from} to {to}. The proving times are pencilled in as it went.'],
      props: [['oven', 130], ['table', 350], ['shelf', 545], ['barrels', 705]],
    },
    {
      name: 'Doctor’s House', at: 'at the doctor’s house', window: 'square', wall: '#4d7470', floor: '#2b3d3f',
      log: ['The appointment book', 'An appointment for {who}, {from} to {to}, with the bandages used listed.'],
      props: [['jars', 110], ['desk', 300], ['bed', 520], ['cabinet', 715]],
    },
    {
      name: 'Schoolhouse', at: 'in the schoolhouse', window: 'square', wall: '#5b6b45', floor: '#33372a',
      log: ['The evening class register', '{who}, present from {from} to {to}. Every page of exercises is timed.'],
      props: [['globe', 90], ['desk', 250], ['board', 455], ['bench', 640], ['clock', 755]],
    },
    {
      name: 'Smithy', at: 'in the smithy', window: 'none', wall: '#5a3b46', floor: '#2a2028',
      log: ['The forge tally', 'Fire tended by {who}, {from} to {to}. Each load of coal is notched with its hour.'],
      props: [['stove', 110], ['anvil', 290], ['bench', 460], ['barrels', 620], ['ladder', 745]],
    },
    {
      name: 'Mill', at: 'at the mill', window: 'round', wall: '#7d6a4b', floor: '#3b3226',
      log: ['The grain ledger', '{who} weighed sacks from {from} to {to}, one line every few minutes.'],
      props: [['gears', 160], ['crates', 360], ['ladder', 495], ['desk', 640], ['ropes', 755]],
    },
    {
      name: 'Marsh Manor', at: 'at the manor', hub: true, window: 'arch', wall: '#3d4f7c', floor: '#262d47',
      log: ['The butler’s visitor book', '{who}, received {from}, coat returned {to}.'],
      props: [['painting', 110], ['piano', 285], ['sofa', 480], ['shelf', 640], ['lamp', 755]],
    },
    {
      name: 'Post Office', at: 'at the post office', window: 'square', wall: '#8a4b52', floor: '#402a31',
      log: ['The telephone log', 'One long call by {who}, connected {from}, ended {to}. The exchange confirms it.'],
      props: [['slots', 130], ['bar', 360], ['safe', 555], ['crates', 705]],
    },
    {
      name: 'Boathouse', at: 'in the boathouse', window: 'round', wall: '#3f6573', floor: '#22363f',
      log: ['The tide table', '{who} read the water gauge from {from} to {to}, one reading every ten minutes.'],
      props: [['nets', 110], ['boat', 350], ['crates', 575], ['barrels', 720]],
    },
  ],
  roles: [
    { title: 'innkeeper', station: 0, hat: 'cap' },
    { title: 'vicar', station: 1, hat: 'wide' },
    { title: 'baker', station: 2, hat: 'chef' },
    { title: 'doctor', station: 3 },
    { title: 'schoolteacher', station: 4 },
    { title: 'blacksmith', station: 5, hat: 'cap' },
    { title: 'miller', station: 6, hat: 'cap' },
    { title: 'owner of the manor', station: 7, hat: 'top' },
    { title: 'postmaster', station: 8, hat: 'peaked' },
    { title: 'ferry keeper', station: 9, hat: 'peaked' },
    { title: 'housekeeper', station: 7, hat: 'bonnet' },
    { title: 'travelling painter', station: 0, hat: 'beret' },
  ],
  weapons: [
    { name: 'bread knife', home: 2, wound: 'blade', icon: 'knife' },
    { name: 'altar candlestick', home: 1, wound: 'blunt', icon: 'candlestick' },
    { name: 'forge hammer', home: 5, wound: 'blunt', icon: 'hammer' },
    { name: 'mooring rope', home: 9, wound: 'cord', icon: 'rope' },
    { name: 'scalpel', home: 3, wound: 'blade', icon: 'opener' },
    { name: 'bell cord', home: 6, wound: 'cord', icon: 'wire' },
  ],
  surnames: ['Pell', 'Marsh', 'Thackeray', 'Oake', 'Finch', 'Harrow', 'Dunmore', 'Wick', 'Sallow', 'Crane', 'Tolliver', 'Bramble', 'Hask', 'Loom', 'Quill', 'Ferris'],
};
