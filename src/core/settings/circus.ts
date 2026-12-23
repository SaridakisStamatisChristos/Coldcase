import type { Setting } from './types';

export const circus: Setting = {
  id: 'circus',
  name: 'Circus Fortuna',
  where: 'at the Circus Fortuna',
  blurb: 'The last night of the season. The crowd went home at seven. The lights stayed on.',
  ground: 'wet sawdust',
  places: [
    {
      name: 'Big Top', at: 'in the big top', hub: true, window: 'none', wall: '#a83a3f', floor: '#6b4a2c',
      log: ['The rehearsal board', '{who} ran the act again and again, {from} to {to}. Each run is chalked up with its time.'],
      props: [['trapeze', 130], ['stand', 280], ['hoop', 415], ['drum', 550], ['curtain', 725]],
    },
    {
      name: 'Cook Tent', at: 'in the cook tent', hub: true, window: 'none', wall: '#b9793a', floor: '#4f3724',
      log: ['The supper tickets', 'Supper for {who}: soup {from}, coffee {to}. The cook punches every ticket.'],
      props: [['stove', 110], ['table', 300], ['round', 500], ['barrels', 690]],
    },
    {
      name: 'Ringmaster’s Wagon', at: 'in the ringmaster’s wagon', window: 'square', wall: '#7a2f4b', floor: '#35202c',
      log: ['The contract book', '{who} went through a contract line by line, {from} to {to}. Every page is initialled and timed.'],
      props: [['bed', 150], ['desk', 365], ['safe', 535], ['coats', 645], ['lamp', 745]],
    },
    {
      name: 'Costume Wagon', at: 'in the costume wagon', window: 'square', wall: '#8a5b9c', floor: '#392a45',
      log: ['The mending list', '{who} sewed on sequins from {from} to {to}. Four hundred, counted off as they went.'],
      props: [['mirror', 110], ['rail', 310], ['trunk', 500], ['wardrobe', 690]],
    },
    {
      name: 'Menagerie', at: 'in the menagerie', window: 'none', wall: '#6f7a3c', floor: '#3b3a20',
      log: ['The feeding chart', '{who} sat up with the sick lion from {from} to {to}. Its temperature is noted every ten minutes.'],
      props: [['cage', 180], ['crates', 380], ['stand', 520], ['barrels', 690]],
    },
    {
      name: 'Fortune Tent', at: 'in the fortune tent', window: 'none', wall: '#3f3f86', floor: '#232350',
      log: ['The séance record', '{who} held hands in the circle from {from} to {to}. Six people signed that nobody let go.'],
      props: [['curtain', 110], ['crystal', 320], ['armchair', 480], ['jars', 670]],
    },
    {
      name: 'Hall of Mirrors', at: 'in the hall of mirrors', window: 'none', wall: '#3f7c86', floor: '#213f48',
      log: ['The polishing rota', '{who} polished glass from {from} to {to}. Forty mirrors, ticked off in order.'],
      props: [['mirror', 110], ['mirror', 270], ['painting', 420], ['mirror', 565], ['ladder', 720]],
    },
    {
      name: 'Shooting Gallery', at: 'in the shooting gallery', window: 'none', wall: '#2f6b5a', floor: '#1d3a33',
      log: ['The score card', '{who} threw at the board from {from} to {to}. Every round has a score and a time.'],
      props: [['target', 130], ['target', 290], ['bar', 505], ['crates', 710]],
    },
    {
      name: 'Carousel', at: 'at the carousel', window: 'none', wall: '#c06a7c', floor: '#5a3440',
      log: ['The ride counter', '{who} worked the lever from {from} to {to}. The counter clicks once a ride, and it never paused.'],
      props: [['horse', 120], ['horse', 290], ['gears', 480], ['horse', 690]],
    },
    {
      name: 'Generator Wagon', at: 'in the generator wagon', window: 'round', wall: '#54506a', floor: '#292738',
      log: ['The fuel log', 'Fuel hand-pumped by {who}, {from} to {to}. Stop for a minute and every bulb dies. None did.'],
      props: [['boiler', 190], ['bench', 400], ['ropes', 545], ['barrels', 690]],
    },
  ],
  roles: [
    { title: 'ringmaster', station: 2, hat: 'top' },
    { title: 'fortune-teller', station: 5, hat: 'scarf' },
    { title: 'acrobat', station: 0 },
    { title: 'clown', station: 3, hat: 'cap' },
    { title: 'knife-thrower', station: 7, hat: 'wide' },
    { title: 'lion tamer', station: 4, hat: 'top' },
    { title: 'tightrope walker', station: 0 },
    { title: 'circus cook', station: 1, hat: 'chef' },
    { title: 'mechanic', station: 9, hat: 'cap' },
    { title: 'costume mender', station: 3, hat: 'bonnet' },
    { title: 'mirror keeper', station: 6, hat: 'beret' },
    { title: 'carousel keeper', station: 8, hat: 'peaked' },
  ],
  weapons: [
    { name: 'throwing knife', home: 7, wound: 'blade', icon: 'opener' },
    { name: 'cook’s cleaver', home: 1, wound: 'blade', icon: 'knife' },
    { name: 'crystal ball', home: 5, wound: 'blunt', icon: 'ball' },
    { name: 'tent hammer', home: 9, wound: 'blunt', icon: 'hammer' },
    { name: 'trapeze rope', home: 0, wound: 'cord', icon: 'rope' },
    { name: 'lion whip', home: 4, wound: 'cord', icon: 'whip' },
  ],
  surnames: ['Fortuna', 'Zampano', 'Bellamy', 'Corvo', 'Valentin', 'Marchetti', 'Sparrow', 'Lazare', 'Kovacs', 'Tamberlin', 'Rizzo', 'Halloran', 'Dragomir', 'Pinto', 'Silver', 'Orsini'],
};
