/** How people talk. Six voices, one sentence or two at a time. */
import { clock, span, type Person, type Voice } from './model';

type Lines = Record<Voice, readonly string[]>;

const SAW: Lines = {
  gruff: ['{Who} was {at}, {span}. Saw it myself.', '{Span}. {Who}. {At}. That’s all there is.', '{Who} and me, {at}, {from} to {to}. Didn’t talk much.'],
  chatty: [
    'Oh, {who} was {at} with me from {from} right up to {to}, and I could barely get a word in!',
    'I can tell you exactly. {Who} was {at} from {from} until {to}. We talked about the weather the entire time.', '{Who}? {At}, from {from} to {to}! I remember because my tea went cold.'],
  formal: [
    'I can state that {who} was {at} between {from} and {to}.',
    'For the record, {who} did not leave my sight {at} from {from} to {to}.', 'I was {at} with {who} from {from} until {to}, and would swear to it.'],
  nervous: [
    'I think… no, I’m sure. {Who} was {at}, {span}. Please don’t say I told you.',
    'It was {who}. {At}, from {from} to {to}. I kept looking at the clock.', '{Who} was with me {at}. From {from} to {to}. Is that bad? It isn’t bad, is it?'],
  wry: [
    '{Who} graced us {at} from {from} to {to}. I counted the minutes.',
    '{Who} was {at}, {span}. I know, because I was trying to leave.', '{At}, {span}, I had the pleasure of {who}’s company. It was mostly a pleasure.'],
  dreamy: [
    '{Who}… yes. {At}, {span}. The lamplight was lovely.',
    'I remember {who} {at}, from {from} until {to}. It felt longer.', 'There was {who}, {at}, {span}. We hardly spoke. It was peaceful.'],
};
const GLIMPSE: Lines = {
  gruff: ['Passed by at {from}. {Who} was {at}, {span}.'],
  chatty: ['I only went past, but {who} was {at}, plain as day! From {from} to {to}, because I went past twice.'],
  formal: ['I was not in the room, but I observed {who} {at} from {from} to {to}.'],
  nervous: ['I wasn’t spying! I just saw {who} {at}. From {from} to {to}. That’s all.'],
  wry: ['One does notice things in passing. {Who}, {at}, {span}.'],
  dreamy: ['I walked past, thinking of nothing, and there was {who} {at}. {Span}.'],
};
const GLIMPSE_ONCE: Lines = {
  gruff: ['Saw {who} {at}. {From}, near enough on the dot.'],
  chatty: ['I went past at {from} and who should be {at}? {Who}! All alone, too.'],
  formal: ['At {from} precisely I observed {who} {at}, alone.'],
  nervous: ['There was one thing. {Who} was {at} at {from}. Alone. It’s probably nothing.'],
  wry: ['At {from} I saw {who} {at}, looking like someone who hoped not to be seen.'],
  dreamy: ['The clock said {from}, and {who} was {at}, quite alone. I thought it was a picture.'],
};
const ALIVE: Lines = {
  gruff: ['{Victim} was alive at {to}. {At}. Said goodnight and walked off.'],
  chatty: ['I must have been one of the last! {Victim} was {at} with me until {to}, right as rain.'],
  formal: ['{Victim} was {at}, alive and well, until {to}. I am certain of the time.'],
  nervous: ['I saw {victim} {at}. Until {to}. Alive, I swear, alive.'],
  wry: ['{Victim} was {at} until {to}, very much alive and complaining about the food.'],
  dreamy: ['{Victim} was {at} until {to}, humming something. I keep hearing it.'],
};
const THERE: Lines = {
  gruff: ['The {weapon}? In its place {at} when I left at {to}.'],
  chatty: ['The {weapon} was still {at} when I left at {to}, because I nearly knocked it down!'],
  formal: ['When I left at {to}, the {weapon} was {at}, where it belongs.'],
  nervous: ['The {weapon} was there. {At}. I left at {to} and it was there.'],
  wry: ['The {weapon} was {at} when I left at {to}. I notice sharp company and dull objects.'],
  dreamy: ['The {weapon} was {at} at {to}. It caught the light.'],
};
const GONE: Lines = {
  gruff: ['{At}, {from}. {Weapon} was gone.'],
  chatty: ['I was {at} at {from}, and the {weapon} had vanished, and nobody would own up!'],
  formal: ['At {from} I was {at}, and the {weapon} was missing.'],
  nervous: ['At {from} the {weapon} wasn’t {at} any more. I should have said something.'],
  wry: ['By {from} the {weapon} had left {at} without paying its respects.'],
  dreamy: ['At {from} there was only an empty space {at}, where the {weapon} used to be.'],
};
const COAT: Lines = {
  gruff: ['Someone was {at} at {from}. Too dark for a face. Wore {who}’s coat.'],
  chatty: ['I saw {who}’s coat {at} at {from}! The coat, mind you. I never saw the face.'],
  formal: ['At {from} I observed a figure {at}. I recognised {who}’s coat. I did not see a face.'],
  nervous: ['There was someone {at} at {from}. In {who}’s coat. I couldn’t see who, honestly.'],
  wry: ['At {from}, {who}’s coat was {at}. I assume someone was in it.'],
  dreamy: ['A shadow stood {at} at {from}, wearing {who}’s coat. It never turned round.'],
};
const CLAIM: Record<Voice, string> = {
  gruff: 'Where was I? Write it down, then.',
  chatty: 'Me? Oh, I was all over the place. Let me think.',
  formal: 'My movements were as follows.',
  nervous: 'I didn’t do anything. I was only here and there.',
  wry: 'My evening, such as it was.',
  dreamy: 'The hours ran together a little, but I believe it went like this.',
};
const CAUGHT: Record<Voice, string> = {
  gruff: 'Fine. I lied.',
  chatty: 'Oh dear. Oh, this is embarrassing. All right!',
  formal: 'You leave me no choice. My first statement was untrue.',
  nervous: 'I knew you’d find out. I’m sorry, I’m so sorry.',
  wry: 'Well. That’s the trouble with evidence.',
  dreamy: 'You’ve seen it, then. I hoped nobody would.',
};
const DODGE: Record<Voice, string> = {
  gruff: 'So I was there for a minute. That a crime?',
  chatty: 'Oh, that! I completely forgot. I popped in, looked round and popped out again!',
  formal: 'A slip of the memory. I was there briefly and saw nothing of note.',
  nervous: 'I… yes. For a moment. I didn’t say because I knew how it would look!',
  wry: 'I may have stretched my legs. Do arrest my shoes.',
  dreamy: 'Was I? I wander sometimes. I don’t always notice where.',
};
const DENY: Record<Voice, string> = {
  gruff: 'Doesn’t change a thing I told you.',
  chatty: 'But that fits with what I said, doesn’t it? I’m sure it does!',
  formal: 'I see no contradiction with my statement.',
  nervous: 'I don’t know what you want me to say to that. I told you the truth.',
  wry: 'Fascinating. And?',
  dreamy: 'It’s pretty, but it isn’t about me.',
};
const LOST: Record<Voice, string> = {
  gruff: 'My {item}? Lost it days ago. Anyone could’ve picked it up.',
  chatty: 'My {item}! I’ve been looking for that everywhere! Where on earth was it?',
  formal: 'That {item} is mine. It went missing two days ago, and I reported it.',
  nervous: 'That’s mine, but I lost it! Somebody must have put it there. You have to believe me!',
  wry: 'My {item}. I wondered who had borrowed it. Now I wonder why.',
  dreamy: 'Oh, my {item}. It wandered off on Tuesday.',
};

const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

function fill(line: string, words: Record<string, string>): string {
  const out = line.replace(/\{(\w+)\}/g, (_, key: string) => {
    const value = words[key.toLowerCase()];
    if (value === undefined) throw new Error(`no word for {${key}} in "${line}"`);
    return key === key.toLowerCase() ? value : capital(value);
  });
  // A name can open a sentence in lower case only by accident of the template.
  return out.replace(/(^|[.!?…] )(\p{Ll})/gu, (_, gap: string, c: string) =>
    gap.startsWith('…') ? gap + c : gap + c.toUpperCase(),
  );
}

const TABLES = { saw: SAW, glimpse: GLIMPSE, once: GLIMPSE_ONCE, alive: ALIVE, there: THERE, gone: GONE, coat: COAT };

export function say(
  turn: number,
  kind: keyof typeof TABLES,
  speaker: Person,
  words: { who?: string; at: string; from: number; to: number; weapon?: string; victim?: string },
): string {
  const { from, to, ...rest } = words;
  const lines = TABLES[kind][speaker.voice];
  return fill(lines[turn % lines.length]!, {
    ...rest,
    from: clock(from),
    to: clock(to + 1),
    span: span(from, to),
  });
}

export const claimLine = (p: Person): string => CLAIM[p.voice];
export const caughtLine = (p: Person): string => CAUGHT[p.voice];
export const dodgeLine = (p: Person): string => DODGE[p.voice];
export const denyLine = (p: Person): string => DENY[p.voice];
export const lostLine = (p: Person): string => LOST[p.voice].replace('{item}', p.item);
