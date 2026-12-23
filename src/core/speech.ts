/** How people talk. Eight voices, one sentence or two at a time. */
import { clock, span, type Person, type Voice } from './model';

type Lines = Record<Voice, readonly string[]>;

/** Together in one room. */
const SAW: Lines = {
  gruff: [
    '{Who} was {at}, {span}. Saw it myself.',
    '{Span}. {Who}. {At}. That’s all there is.',
    '{Who} and me, {at}, {from} to {to}. Didn’t talk much.',
    '{Who} never left before {to}. Was {at} from {from}. I’d have noticed.',
    'You want {who}? {At}, {span}. Next question.',
    '{At}. {Who}. Came {from}, went {to}. Done?',
  ],
  chatty: [
    'Oh, {who} was {at} with me from {from} right up to {to}, and I could barely get a word in!',
    'I can tell you exactly. {Who} was {at} from {from} until {to}. We talked about the weather the entire time.',
    '{Who}? {At}, from {from} to {to}! I remember because my tea went cold.',
    'Now let me see. It was {from} when we got to talking, {who} and I, {at}, and it was {to} before we stopped!',
    'You’ll never guess who I was {at} with. {Who}! From {from} to {to}, and not one yawn!',
    '{Who} was telling me about a cousin’s wedding, {at}, from {from} until {to}. I know every guest by name now.',
  ],
  formal: [
    'I can state that {who} was {at} between {from} and {to}.',
    'For the record, {who} did not leave my sight {at} from {from} to {to}.',
    'I was {at} with {who} from {from} until {to}, and would swear to it.',
    'My recollection is precise. {Who} was {at}, {span}.',
    'You may write down that {who} and I were both {at} from {from} to {to}.',
    'I had {who} in view, {at}, for the whole period from {from} to {to}.',
  ],
  nervous: [
    'I think… no, I’m sure. {Who} was {at}, {span}. Please don’t say I told you.',
    'It was {who}. {At}, from {from} to {to}. I kept looking at the clock.',
    '{Who} was with me {at}. From {from} to {to}. Is that bad? It isn’t bad, is it?',
    'I was {at} from {from}, and {who} was there, right there, until {to}. I’m not making it up.',
    'Could you ask {who}? We were both {at}. It was {from}, and then it was {to}. I counted.',
    'If I get the time wrong, am I in trouble? {Who} was {at} from {from} to {to}. I’m almost… no, I’m certain.',
  ],
  wry: [
    '{Who} graced us {at} from {from} to {to}. I counted the minutes.',
    '{Who} was {at}, {span}. I know, because I was trying to leave.',
    '{At}, {span}, I had the pleasure of {who}’s company. It was mostly a pleasure.',
    '{Who} held court {at} from {from} to {to}. The court was me.',
    'From {from} to {to}, {who} and I were {at}, pretending to enjoy ourselves.',
    'You’ll be sorry to hear {who} has an alibi. {At}, {span}. I was the audience.',
  ],
  dreamy: [
    '{Who}… yes. {At}, {span}. The lamplight was lovely.',
    'I remember {who} {at}, from {from} until {to}. It felt longer.',
    'There was {who}, {at}, {span}. We hardly spoke. It was peaceful.',
    'Some hours have a colour. From {from} to {to} was amber, and {who} was {at} in the middle of it.',
    '{Who} was {at}, {span}. I was drawing the shadows, and that one kept still.',
    'We were {at}, {who} and I, from {from} to {to}. Somebody was humming. It may have been me.',
  ],
  proud: [
    '{Who} had the honour of my company {at}, {span}.',
    'I notice everything. {Who} was {at} from {from} to {to}, and I could tell you which button was loose.',
    'Naturally I remember. {Who}, {at}, {span}. My memory is famous.',
    'I allowed {who} to sit with me {at} from {from} until {to}. I was in a generous mood.',
    'Others will give you guesses. I give you facts. {Who} was {at}, {span}.',
    '{Who} listened to my stories {at} from {from} to {to}. All of them. A lucky evening.',
  ],
  folksy: [
    '{Who} was {at}, {span}, sure as rain follows wind.',
    'My grandmother said to watch who sits still. {Who} sat still {at} from {from} to {to}.',
    'We shared a pot of something warm, {who} and I. {At}, {from} to {to}.',
    '{Who} was {at} from {from} till {to}. A clock can lie, but my knees know the hour.',
    'Two’s company, they say. That was {who} and me, {at}, {span}.',
    '{Who}? Planted {at} like an old turnip, {span}.',
  ],
};
/** From outside, for a while. */
const GLIMPSE: Lines = {
  gruff: [
    'Passed by at {from}. {Who} was {at}, {span}.',
    'Wasn’t in there. Saw {who} {at} though. {Span}.',
    '{Who}, {at}, {from} to {to}. Saw it going past. Twice.',
  ],
  chatty: [
    'I only went past, but {who} was {at}, plain as day! From {from} to {to}, because I went past twice.',
    'I don’t like to pry, but I did look in, and {who} was {at} from {from} to {to}!',
    'I was just stretching my legs, and there was {who} {at}! At {from}, and still there at {to}!',
  ],
  formal: [
    'I was not in the room, but I observed {who} {at} from {from} to {to}.',
    'From outside I could see {who} {at}. That was from {from} until {to}.',
    'I passed more than once. On each occasion, {from} to {to}, {who} was {at}.',
  ],
  nervous: [
    'I wasn’t spying! I just saw {who} {at}. From {from} to {to}. That’s all.',
    'I only looked in for a second. Well, two seconds. {Who} was {at}, {span}.',
    'I walked by, and {who} was {at}, and I walked by again, and it was {to}. It started at {from}. Sorry.',
  ],
  wry: [
    'One does notice things in passing. {Who}, {at}, {span}.',
    'I take my walks where the windows are. {Who} was {at} from {from} to {to}.',
    '{Who} was {at}, {span}. I was outside, being ignored.',
  ],
  dreamy: [
    'I walked past, thinking of nothing, and there was {who} {at}. {Span}.',
    'There was a face in the light. {Who}’s. {At}, {span}. I was only passing.',
    'I went by like a leaf. {Who} was {at} from {from} to {to}, and never looked up.',
  ],
  proud: [
    'Even in passing I miss nothing. {Who} was {at}, {span}.',
    'I happened to walk by, and {who} was {at} from {from} to {to}. You’re welcome.',
    'My eyes are excellent. {Who}, {at}, {span}, seen from outside.',
  ],
  folksy: [
    'I went by with my collar up, and {who} was {at}, {span}.',
    'A lit room tells on everyone. {Who} was {at} from {from} to {to}.',
    'I wasn’t asked in. Still, {who} was {at}, {from} till {to}, and that’s no secret.',
  ],
};
/** From outside, one moment, alone. */
const GLIMPSE_ONCE: Lines = {
  gruff: [
    'Saw {who} {at}. {From}, near enough on the dot.',
    '{From}. {Who} was {at}. Nobody else.',
    '{Who} was {at} at {from}. On their own. Make of it what you like.',
  ],
  chatty: [
    'I went past at {from} and who should be {at}? {Who}! All alone, too.',
    'Now this is probably nothing, but {who} was {at} at {from}, all alone!',
    'I said to myself, it’s {from}, what is {who} doing {at}? Not a soul about!',
  ],
  formal: [
    'At {from} precisely I observed {who} {at}, alone.',
    'I noted {who} {at} at {from}. There was nobody else present.',
    'One further point. {Who} was {at} at {from}, unaccompanied.',
  ],
  nervous: [
    'There was one thing. {Who} was {at} at {from}. Alone. It’s probably nothing.',
    'I wasn’t going to mention it. {Who} was {at}, at {from}, all alone. I didn’t say hello.',
    'I saw {who}. {At}. It was {from}. Nobody else was there and I walked faster.',
  ],
  wry: [
    'At {from} I saw {who} {at}, looking like someone who hoped not to be seen.',
    '{Who} was {at} at {from}, enjoying the excellent company of nobody.',
    'At {from} {who} was {at}, alone. We both pretended I hadn’t noticed.',
  ],
  dreamy: [
    'The clock said {from}, and {who} was {at}, quite alone. I thought it was a picture.',
    'One figure, {at}, at {from}. It was {who}. The rest was dark.',
    'I saw {who} {at}. It was {from}. There was a stillness about it.',
  ],
  proud: [
    'I alone saw it. {Who} was {at} at {from}, with nobody else about.',
    'At {from}, {who} was {at}, alone. Nobody else would have noticed. I did.',
    'You will want this. {Who}, {at}, {from}. Alone. I have an instinct for these things.',
  ],
  folksy: [
    'At {from} there was {who} {at}, alone as a scarecrow.',
    'A lone goose is worth a look. {Who} was {at} at {from}.',
    '{Who} was {at} by {from}, with nobody for company but the draught.',
  ],
};
/** The last sight of the victim. */
const ALIVE: Lines = {
  gruff: [
    '{Victim} was alive at {to}. {At}. Said goodnight and walked off.',
    'Last I saw {victim} was {to}. {At}. Alive. Bit quiet.',
  ],
  chatty: [
    'I must have been one of the last! {Victim} was {at} with me until {to}, right as rain.',
    '{Victim} was {at} until {to}, and promised to finish the story tomorrow. Oh, now I’ll never know how it ends!',
  ],
  formal: [
    '{Victim} was {at}, alive and well, until {to}. I am certain of the time.',
    'I last saw {victim} {at}, at {to}. There was nothing unusual to report.',
  ],
  nervous: [
    'I saw {victim} {at}. Until {to}. Alive, I swear, alive.',
    '{Victim} was {at} and then left at {to}. I should have said something. I should have gone too.',
  ],
  wry: [
    '{Victim} was {at} until {to}, very much alive and complaining about the food.',
    'At {to} {victim} left. We were {at}. I didn’t say goodbye, which now seems rude.',
  ],
  dreamy: [
    '{Victim} was {at} until {to}, humming something. I keep hearing it.',
    '{Victim} stood up at {to}. We had been {at}. The door took a long time to close.',
  ],
  proud: [
    'I was the last person of any note to see {victim}. {At}, until {to}.',
    '{Victim} was {at} until {to}, and thanked me for my advice. I give it freely.',
  ],
  folksy: [
    '{Victim} was {at} until {to}, bright as a new penny.',
    'We parted at {to}, {victim} and I. {At}, that was. You never know which goodbye is the big one.',
  ],
};
const THERE: Lines = {
  gruff: ['The {weapon}? In its place {at} when I left at {to}.', '{Weapon} was {at} at {to}. I’d have seen if it wasn’t.'],
  chatty: [
    'The {weapon} was still {at} when I left at {to}, because I nearly knocked it down!',
    'I remember the {weapon}! It was {at} at {to}, and I thought, somebody ought to dust that.',
  ],
  formal: [
    'When I left at {to}, the {weapon} was {at}, where it belongs.',
    'I can confirm that the {weapon} was still {at} at {to}.',
  ],
  nervous: [
    'The {weapon} was there. {At}. I left at {to} and it was there.',
    'I looked at the {weapon} on my way out. It was {to}. It was still {at}. I never touched it!',
  ],
  wry: [
    'The {weapon} was {at} when I left at {to}. I notice sharp company and dull objects.',
    'At {to} the {weapon} was still {at}, living its quiet life.',
  ],
  dreamy: ['The {weapon} was {at} at {to}. It caught the light.', 'I left at {to}. The {weapon} was {at}, sleeping, as things do.'],
  proud: [
    'The {weapon} was {at} at {to}. I have an eye for detail.',
    'When I left at {to}, everything {at} was in order, the {weapon} included. I would have remarked on it.',
  ],
  folksy: [
    'The {weapon} was {at} at {to}, right where it’s always been.',
    'A place for everything. The {weapon} was in its place {at} when I went at {to}.',
  ],
};
const GONE: Lines = {
  gruff: ['{At}, {from}. {Weapon} was gone.', 'Noticed it at {from}. No {weapon} {at}. Thought someone had borrowed it.'],
  chatty: [
    'I was {at} at {from}, and the {weapon} had vanished, and nobody would own up!',
    'By {from} there was no {weapon} {at}! I looked under everything!',
  ],
  formal: [
    'At {from} I was {at}, and the {weapon} was missing.',
    'I noted at {from} that the {weapon} was no longer {at}.',
  ],
  nervous: [
    'At {from} the {weapon} wasn’t {at} any more. I should have said something.',
    'It was gone. The {weapon}. I was {at} at {from}, and there was just a gap.',
  ],
  wry: [
    'By {from} the {weapon} had left {at} without paying its respects.',
    'At {from} I was {at}, and the {weapon} wasn’t. One of us had better manners.',
  ],
  dreamy: [
    'At {from} there was only an empty space {at}, where the {weapon} used to be.',
    'Something was missing {at} at {from}. It took me a while to see it was the {weapon}.',
  ],
  proud: [
    'I spotted at once that the {weapon} was missing. {At}, {from}. Nobody else had noticed.',
    'At {from} the {weapon} was not {at}. I said so at the time, but who listens?',
  ],
  folksy: [
    'Come {from} the {weapon} was gone from its spot {at}, like a tooth from a smile.',
    'I was {at} at {from}, and the {weapon} had walked. Things don’t walk.',
  ],
};
const COAT: Lines = {
  gruff: ['Someone was {at} at {from}. Too dark for a face. Wore {who}’s coat.', '{Who}’s coat was {at} at {from}. Couldn’t say who was in it.'],
  chatty: [
    'I saw {who}’s coat {at} at {from}! The coat, mind you. I never saw the face.',
    'It was {from}, and there was {who}’s coat, {at}, walking about! I waved. Nobody waved back.',
  ],
  formal: [
    'At {from} I observed a figure {at}. I recognised {who}’s coat. I did not see a face.',
    'I can identify the coat I saw {at} at {from} as {who}’s. I cannot identify the wearer.',
  ],
  nervous: [
    'There was someone {at} at {from}. In {who}’s coat. I couldn’t see who, honestly.',
    'I saw a coat. {Who}’s. {At}, at {from}. I didn’t see a face and that’s what frightened me.',
  ],
  wry: ['At {from}, {who}’s coat was {at}. I assume someone was in it.', '{Who}’s coat was {at} at {from}. Whether {who} was invited, I couldn’t tell.'],
  dreamy: [
    'A shadow stood {at} at {from}, wearing {who}’s coat. It never turned round.',
    'It was {from}. {Who}’s coat moved {at}, and the dark filled the rest of it.',
  ],
  proud: [
    'I know every coat here. The one I saw {at} at {from} was {who}’s. The face was hidden, or I would know that too.',
    'At {from} {who}’s coat was {at}. Even I could not make out a face.',
  ],
  folksy: [
    '{Who}’s coat was {at} at {from}. But a coat’s not a person, my father used to say.',
    'Saw {who}’s coat {at}, {from}. Couldn’t see the face for the dark.',
  ],
};
/** A voice, not a face. */
const VOICE: Lines = {
  gruff: ['Telephone rang at {from}. {Victim}, by the voice. Said “I’ll be late”, hung up.'],
  chatty: ['And then {victim} telephoned me at {from}! Such a bad line, I could hardly make out the voice!'],
  formal: ['At {from} I received a telephone call. The caller gave the name of {victim}. I had no means of checking.'],
  nervous: ['{Victim} rang me. At {from}. It sounded like {victim}. I think it did. It was very quiet.'],
  wry: ['{Victim} telephoned at {from}, sounding unwell. Which, I gather, was an understatement.'],
  dreamy: ['The telephone sang at {from}. A voice said it was {victim}. It sounded far away.'],
  proud: ['{Victim} telephoned me personally at {from}. A poor imitation of good manners, I thought.'],
  folksy: ['Had a call at {from}. {Victim}, the voice said. But a voice is only breath, isn’t it?'],
};
/** An innocent person who thinks someone they love did it. */
const MARTYR: Lines = {
  gruff: ['I did it. I killed {victim}. Leave everyone else out of it.'],
  chatty: ['It was me! I killed {victim}, all by myself, nobody helped, nobody else was anywhere near! Write that down!'],
  formal: ['I wish to confess. I killed {victim}. There is no need to question my family.'],
  nervous: ['It was me. It was! I killed {victim}. Please, just stop asking the others.'],
  wry: ['You can close your notebook. I killed {victim}. Terribly sorry about the mess.'],
  dreamy: ['I killed {victim}. I must have. Let it be me, and let it be over.'],
  proud: ['I killed {victim}. Who else here would have the nerve? You need look no further.'],
  folksy: ['It was me that killed {victim}. An old tree can stand the axe. Leave the young ones be.'],
};

const CLAIM: Lines = {
  gruff: ['Where was I? Write it down, then.', 'Here and there. Listen, I’ll say it once.', 'Fine. From the top.'],
  chatty: ['Me? Oh, I was all over the place. Let me think.', 'What an evening! Now, where do I begin?', 'I’ll tell you everything. Stop me if I go on.'],
  formal: ['My movements were as follows.', 'I have prepared a full account.', 'I kept a note of the times. Here it is.'],
  nervous: ['I didn’t do anything. I was only here and there.', 'Do I have to? All right. All right.', 'I’ve gone over it a hundred times. This is it.'],
  wry: ['My evening, such as it was.', 'I led a life of adventure, as you’ll see.', 'Try to stay awake.'],
  dreamy: ['The hours ran together a little, but I believe it went like this.', 'Evenings are like beads. These were mine.', 'I drifted. This is where I drifted.'],
  proud: ['My evening was a model of good conduct. See for yourself.', 'You will find my account in perfect order.', 'I am rarely asked to explain myself. But very well.'],
  folksy: ['One foot after the other, and that took me here.', 'I went where the warm was, mostly.', 'Nothing to hide and not much to tell.'],
};
const CAUGHT: Lines = {
  gruff: ['Fine. I lied.', 'All right. You’ve got me.'],
  chatty: ['Oh dear. Oh, this is embarrassing. All right!', 'You weren’t supposed to find that! Well, I suppose I’d better tell you.'],
  formal: ['You leave me no choice. My first statement was untrue.', 'I must correct the record.'],
  nervous: ['I knew you’d find out. I’m sorry, I’m so sorry.', 'I can’t keep it up. I can’t. I’ll tell you.'],
  wry: ['Well. That’s the trouble with evidence.', 'I had hoped you were less good at this.'],
  dreamy: ['You’ve seen it, then. I hoped nobody would.', 'Secrets get heavy. Here, take it.'],
  proud: ['I do not lie. I left something out. There is a difference.', 'Very well. I will trust you with the truth. Do deserve it.'],
  folksy: ['A lie has short legs. Mine’s stopped walking.', 'Well, that’s the cat out of the sack.'],
};
const DODGE: Lines = {
  gruff: ['So I was there for a minute. That a crime?', 'Forgot. Didn’t seem worth saying.', 'Can’t be expected to remember every door I walk through.'],
  chatty: [
    'Oh, that! I completely forgot. I popped in, looked round and popped out again!',
    'Did I leave that out? My head is a sieve! It was nothing, a minute at most!',
    'Goodness, was that the same evening? I was only passing through!',
  ],
  formal: [
    'A slip of the memory. I was there briefly and saw nothing of note.',
    'That detail escaped me. I consider it unimportant.',
    'I stand corrected. It was a short visit, and I had no reason to mention it.',
  ],
  nervous: [
    'I… yes. For a moment. I didn’t say because I knew how it would look!',
    'I forgot! I really forgot! You believe me, don’t you?',
    'It was only a minute. I thought it didn’t matter. Does it matter?',
  ],
  wry: [
    'I may have stretched my legs. Do arrest my shoes.',
    'Did I leave that out? How careless. I also breathed in and out.',
    'You’ve uncovered my shameful habit of walking into rooms.',
  ],
  dreamy: [
    'Was I? I wander sometimes. I don’t always notice where.',
    'Perhaps I was. That part of the evening is a little misty.',
    'If someone saw me there, then I must have been there. How strange.',
  ],
  proud: [
    'I do not account for every step to every passer-by.',
    'A trifle. I did not think you would need it spelled out.',
    'Someone in my position is seen everywhere. I had forgotten that one.',
  ],
  folksy: [
    'Well now, so I was. My head’s an old basket. Things drop out.',
    'In one door and out the other. I’d not have called it a visit.',
    'You’ve a better memory for my evening than I have.',
  ],
};
const DENY: Lines = {
  gruff: ['Doesn’t change a thing I told you.', 'So?', 'Told you that already.'],
  chatty: ['But that fits with what I said, doesn’t it? I’m sure it does!', 'Yes, exactly! That’s just what I told you!', 'Well, of course! What about it?'],
  formal: ['I see no contradiction with my statement.', 'That is consistent with my account.', 'I have nothing to add.'],
  nervous: ['I don’t know what you want me to say to that. I told you the truth.', 'Is that bad? That’s what I said, isn’t it?', 'Please check again. It matches. It has to match.'],
  wry: ['Fascinating. And?', 'You’ve proved I was where I said I was. Bravo.', 'I’ll alert the newspapers.'],
  dreamy: ['It’s pretty, but it isn’t about me.', 'Yes. That’s how I remember it, too.', 'I don’t see what you see in it.'],
  proud: ['It only confirms my word, which you should not have doubted.', 'I believe I mentioned that.', 'Is that all you have?'],
  folksy: ['That’s the same loaf I already gave you.', 'You’re fishing in a dry pond there.', 'Aye, and water’s wet.'],
};
const LOST: Lines = {
  gruff: ['My {item}? Lost it days ago. Anyone could’ve picked it up.', 'Been missing that. Somebody’s idea of a joke?'],
  chatty: ['My {item}! I’ve been looking for that everywhere! Where on earth was it?', 'Oh, you’ve found my {item}! But I never left it there!'],
  formal: ['That {item} is mine. It went missing two days ago, and I reported it.', 'I did not leave my {item} there. Somebody else must have.'],
  nervous: ['That’s mine, but I lost it! Somebody must have put it there. You have to believe me!', 'My {item}? No. No, no. I wasn’t there. Somebody wants you to think I was.'],
  wry: ['My {item}. I wondered who had borrowed it. Now I wonder why.', 'How thoughtful of someone to leave my {item} where you’d trip over it.'],
  dreamy: ['Oh, my {item}. It wandered off on Tuesday.', 'My {item} went there without me. I wonder who carried it.'],
  proud: ['My {item} was stolen. People do want what I have.', 'I would hardly leave my {item} lying about. Somebody put it there.'],
  folksy: ['That’s my {item}, right enough. But my {item} has no feet, so somebody carried it.', 'Lost it at the start of the week. Finders aren’t always friends.'],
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

const TABLES = { saw: SAW, glimpse: GLIMPSE, once: GLIMPSE_ONCE, alive: ALIVE, there: THERE, gone: GONE, coat: COAT, voice: VOICE };

/** `turn` picks the wording; count it up and nobody repeats themselves at once. */
const line = (table: Lines, voice: Voice, turn: number): string => {
  const lines = table[voice];
  return lines[turn % lines.length]!;
};

export function say(
  turn: number,
  kind: keyof typeof TABLES,
  speaker: Person,
  words: { who?: string; at: string; from: number; to: number; weapon?: string; victim?: string },
): string {
  const { from, to, ...rest } = words;
  return fill(line(TABLES[kind], speaker.voice, turn), {
    ...rest,
    from: clock(from),
    to: clock(to + 1),
    span: span(from, to),
  });
}

/** Two people with one voice still differ: their height and shoes pick the wording. */
const habit = (p: Person): number => p.height + p.shoe;

export const claimLine = (p: Person): string => line(CLAIM, p.voice, habit(p));
export const caughtLine = (p: Person): string => line(CAUGHT, p.voice, habit(p));
export const dodgeLine = (p: Person, turn = 0): string => line(DODGE, p.voice, habit(p) + turn);
export const denyLine = (p: Person, turn = 0): string => line(DENY, p.voice, habit(p) + turn);
export const lostLine = (p: Person): string => line(LOST, p.voice, habit(p)).replaceAll('{item}', p.item);
export const martyrLine = (p: Person, victim: string): string =>
  line(MARTYR, p.voice, 0).replace('{victim}', victim);
