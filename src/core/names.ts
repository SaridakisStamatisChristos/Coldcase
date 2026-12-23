/** Case codes: two plain words and a number, easy to read out loud. */
const FIRST = (
  'silent crooked hollow velvet broken lonely winter bitter paper quiet scarlet borrowed ' +
  'faded missing locked midnight frozen hidden crimson foggy restless gilded narrow drowned ' +
  'whispering empty burning second stolen patient sleepless final'
).split(' ');
const SECOND = (
  'lantern raven key orchard clock candle ferry mirror harbour violin letter stair ' +
  'thimble garden chimney bell lamp coat bridge window ribbon parlour glove portrait ' +
  'harvest compass teacup gate shadow whistle almanac door'
).split(' ');

export const randomSeed = (random: (n: number) => number): string =>
  `${FIRST[random(FIRST.length)]} ${SECOND[random(SECOND.length)]} ${random(10_000)}`;
