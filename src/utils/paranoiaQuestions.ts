import { createPrivateHash } from '@/utils/privateHash';
import { parseLines, randomInt, shuffle } from '@/utils/random';

export type ParanoiaTier = 'icebreaker' | 'funny' | 'deep' | 'party';
export type ParanoiaDeckFilter = 'all' | ParanoiaTier | 'custom';
export type RevealChance = 25 | 50 | 75;

export interface ParanoiaCard {
  id: string;
  tier: ParanoiaTier | 'custom';
  text: string;
  source: 'local' | 'en' | 'custom';
}

export type LocalizedQuestionBank = Record<ParanoiaTier, string[]>;

export const PARANOIA_TIERS: readonly ParanoiaTier[] = ['icebreaker', 'funny', 'deep', 'party'];
export const REVEAL_CHANCES: readonly RevealChance[] = [25, 50, 75];

const HASH_PREFIX = '#paranoia=';
const MAX_PAYLOAD_LENGTH = 8000;
const MAX_CUSTOM_QUESTIONS = 80;
const MAX_PLAYERS = 30;

export const paranoiaShareHash = createPrivateHash(HASH_PREFIX, 'paranoiaQuestionsShare');

/**
 * 200 original, clean, healthy Paranoia whisper-game questions (50 per tier).
 * Every question is phrased so the answer is the name of someone in the group.
 */
export const EN_PARANOIA_BANK: LocalizedQuestionBank = {
  icebreaker: [
    'Who in this room is most likely to remember everyone’s coffee order by heart?',
    'Who here would win a weekend baking competition on their very first try?',
    'Who is the first person you would call if you locked yourself out of your house?',
    'Who in this group takes the best candid photos without even trying?',
    'Who here is most likely to strike up a friendly conversation with a stranger in an elevator?',
    'Who would you trust most to plan a surprise weekend road trip for everyone?',
    'Who in this room has the best taste in road-trip playlists?',
    'Who is most likely to arrive at the airport three hours early just to relax?',
    'Who here could easily befriend a stray cat or dog within ten seconds?',
    'Who in this group would survive longest on a cozy desert island with only a Swiss Army knife?',
    'Who is most likely to read a 400-page book in a single rainy weekend?',
    'Who here always knows the best hidden café or restaurant in town?',
    'Who would make the calmest co-pilot during a sudden traffic detour?',
    'Who in this room is most likely to keep a houseplant alive for ten years?',
    'Who here gives the most thoughtful birthday gifts every single year?',
    'Who would you pick first as your trivia partner on a live TV game show?',
    'Who in this group is most likely to adopt a brand-new hobby next month and master it?',
    'Who here has the most contagious laugh in the entire room?',
    'Who is most likely to remember an anniversary or milestone nobody else wrote down?',
    'Who would be the best tour guide in a city they have only visited once?',
    'Who in this room is most likely to organize a group picnic with matching napkins?',
    'Who here could win a friendly board-game night without breaking a sweat?',
    'Who is most likely to bring spare phone chargers and snacks for the whole group?',
    'Who in this group would make the best morning radio host?',
    'Who here is most likely to volunteer first for karaoke at a casual hangout?',
    'Who would you trust to pick the movie for tonight without showing anyone the trailer?',
    'Who in this room has the neater workspace or desk setup?',
    'Who here is most likely to turn a five-minute walk into a scenic two-hour adventure?',
    'Who is most likely to learn twenty phrases in a new language before going on vacation?',
    'Who in this group gives the warmest pep talks right before a big presentation?',
    'Who here would be the first to sign up for a pottery or cooking class together?',
    'Who is most likely to own the coziest hoodie or blanket collection?',
    'Who in this room could effortlessly charm an entire table of new people?',
    'Who here is most likely to spot a four-leaf clover before anyone else looks down?',
    'Who would be the best person to share a tiny hotel room with on a group trip?',
    'Who in this group always seems to have the exact tool or band-aid someone needs?',
    'Who here is most likely to watch the sunrise on purpose during a vacation?',
    'Who would make the best team captain for a weekend charity run?',
    'Who in this room is most likely to write a genuinely funny wedding toast?',
    'Who here is best at keeping a secret birthday surprise completely hidden?',
    'Who is most likely to try the most unusual flavor at an ice cream shop?',
    'Who in this group would win a slow-cooking chili or soup contest?',
    'Who here is most likely to pack a full suitcase a full week before departure?',
    'Who would you choose to negotiate a group discount at a bustling street market?',
    'Who in this room always notices when someone gets a subtle new haircut?',
    'Who here is most likely to turn an ordinary dinner into a themed tasting night?',
    'Who would make the most enthusiastic cheerleader from the sidelines?',
    'Who in this group is most likely to send handwritten postcards while traveling?',
    'Who here could keep a straight face longest during a silent staring contest?',
    'Who in this room is most likely to still be hosting game nights twenty years from now?',
  ],
  funny: [
    'Who in this room is most likely to accidentally reply-all to a company-wide email?',
    'Who here spends twenty minutes picking a movie and then falls asleep during the opening credits?',
    'Who is most likely to walk into a glass door while confidently giving someone directions?',
    'Who in this group has the highest chance of becoming an accidental viral meme?',
    'Who here owns at least five reusable water bottles and still forgets to drink water?',
    'Who is most likely to laugh so hard they cannot finish telling their own joke?',
    'Who in this room would definitely lose their phone while holding it in their hand?',
    'Who here is most likely to order the spiciest dish on the menu and immediately regret it?',
    'Who would accidentally start a slow clap in public when nobody else joins in?',
    'Who in this group takes the longest to reply to a simple yes-or-no text message?',
    'Who here is most likely to invent a bizarre midnight snack combination that actually works?',
    'Who is most likely to say “I’m five minutes away” before putting their shoes on?',
    'Who in this room would try a DIY haircut right before an important group photo?',
    'Who here is most likely to buy a fancy gadget and lose the manual on day one?',
    'Who would definitely get lost inside a shopping mall they have visited ten times?',
    'Who in this group is most likely to talk to pets in a completely different high-pitched voice?',
    'Who here has the highest chance of accidentally joining the wrong group tour on vacation?',
    'Who is most likely to forget why they walked into a room three times in one evening?',
    'Who in this room would turn a tiny five-minute errand into a chaotic sitcom episode?',
    'Who here is most likely to name their car, bike, or robot vacuum?',
    'Who would survive the shortest amount of time in a cheesy horror movie because they went to check the weird noise?',
    'Who in this group is most likely to clap when the airplane lands—ironically or seriously?',
    'Who here has the most chaotic collection of open browser tabs right now?',
    'Who is most likely to wave back enthusiastically at someone waving to the person behind them?',
    'Who in this room would accidentally spoil a movie while insisting they are not spoiling it?',
    'Who here is most likely to adopt three rescue pets in a single spontaneous weekend?',
    'Who would definitely burn toast while trying to make a gourmet brunch?',
    'Who in this group is most likely to show up to a casual hangout accidentally overdressed?',
    'Who here could spend an entire afternoon reorganizing a playlist instead of doing chores?',
    'Who is most likely to get overly competitive during a friendly game of Uno or Mario Kart?',
    'Who in this room would accidentally mute themselves for two full minutes on a video call?',
    'Who here is most likely to push a door clearly labeled “Pull” twice in a row?',
    'Who would definitely try to pet a wild raccoon or squirrel while insisting it looks friendly?',
    'Who in this group tells the same hilarious story slightly more dramatically every time?',
    'Who here is most likely to set seven morning alarms and still hit snooze on all seven?',
    'Who would accidentally walk out of a café with someone else’s identical umbrella?',
    'Who in this room is most likely to go grocery shopping hungry and come home with zero real meals?',
    'Who here is most likely to quote a meme or movie line in a completely serious conversation?',
    'Who would definitely lose track of time in a bookstore and forget why they went out?',
    'Who in this group has the funniest dramatic reaction to minor inconveniences?',
    'Who here is most likely to bring a full camping backpack to a two-hour beach visit?',
    'Who would accidentally subscribe to three free trials and remember them a year later?',
    'Who in this room is most likely to sing the wrong lyrics at full volume with 100% confidence?',
    'Who here is most likely to trip over absolutely nothing on a completely flat sidewalk?',
    'Who would definitely narrate their own life like a nature documentary when home alone?',
    'Who in this group is most likely to drop their phone on their face while scrolling in bed?',
    'Who here is most likely to forget someone’s name three seconds after shaking their hand?',
    'Who would turn a polite rock-paper-scissors tiebreaker into a best-of-fifteen championship?',
    'Who in this room is most likely to take twenty identical photos “just in case one is blurry”?',
    'Who here is most likely to laugh at an awkward silence and make the whole table crack up?',
  ],
  deep: [
    'Who in this room would you trust first with a major life decision?',
    'Who here has grown or changed in the most inspiring way over the past few years?',
    'Who in this group is the best listener when someone just needs to vent without advice?',
    'Who here is most likely to drop everything at midnight to help a friend in need?',
    'Who in this room quietly notices when someone is feeling left out and brings them back in?',
    'Who here gives the most honest feedback without ever making you feel judged?',
    'Who in this group seems calm on the outside even when carrying a huge responsibility?',
    'Who here would you pick to be your business co-founder if you started from scratch tomorrow?',
    'Who in this room has a hidden talent that deserves way more recognition?',
    'Who here is most likely to stay loyal to their core values no matter the pressure?',
    'Who in this group has taught you something meaningful without even realizing it?',
    'Who here is the bravest when it comes to starting over in a brand-new place?',
    'Who in this room makes other people feel instantly comfortable being themselves?',
    'Who here would you want sitting next to you during a stressful ten-hour flight delay?',
    'Who in this group is most likely to write a memoir people would genuinely love to read?',
    'Who here is better at forgiving and moving forward than almost anyone else?',
    'Who in this room secretly works much harder than they ever let people see?',
    'Who here asks the most thoughtful questions when getting to know someone new?',
    'Who in this group would you trust to take care of your home or pet for a whole month?',
    'Who here has the clearest sense of what truly makes them happy?',
    'Who in this room is most likely to stand up for a friend who isn’t in the room?',
    'Who here balances ambition and kindness better than anyone else you know?',
    'Who in this group would still be your close friend even if you lived on different continents?',
    'Who here has the most underrated sense of humor once you really get to know them?',
    'Who in this room is most likely to leave a lasting positive impact on their community?',
    'Who here stays remarkably grounded even after achieving something huge?',
    'Who in this group would you call first to celebrate unexpected good news?',
    'Who here is most likely to remember the small kindnesses people did for them years ago?',
    'Who in this room has the strongest intuition about people’s true intentions?',
    'Who here brings the most steadiness whenever a group plan starts falling apart?',
    'Who in this group is most likely to pursue a bold dream others might be too cautious to try?',
    'Who here is the best at reading the mood of a room without a single word being spoken?',
    'Who in this room would make an unforgettable mentor or teacher?',
    'Who here is most likely to choose a meaningful experience over a flashy status symbol?',
    'Who in this group has the rarest combination of creativity and discipline?',
    'Who here do you admire for handling tough setbacks with quiet grace?',
    'Who in this room is most likely to keep everyone connected ten years from now?',
    'Who here makes ordinary hangouts feel like memories you will actually keep?',
    'Who in this group is most likely to admit when they were wrong right away?',
    'Who here has the biggest heart hidden behind a playful or sarcastic exterior?',
    'Who in this room would you trust to mediate a heated disagreement fairly?',
    'Who here is most likely to reinvent their career completely and thrive doing it?',
    'Who in this group radiates genuine optimism without ever sounding fake?',
    'Who here is the easiest person to sit with in comfortable silence?',
    'Who in this room is most likely to build something that outlasts them?',
    'Who here reminds you not to take minor worries too seriously?',
    'Who in this group shows love through small practical actions rather than big speeches?',
    'Who here would you want on your side during a genuinely challenging chapter of life?',
    'Who in this room deserves a standing ovation for how much they juggle every week?',
    'Who here would you most want to have a two-hour late-night conversation with?',
  ],
  party: [
    'Who in this room is secretly the most competitive person at the table right now?',
    'Who here is most likely to ghost a group chat for three days and reappear with a meme?',
    'Who in this group would win a reality strategy show like Survivor through pure social charm?',
    'Who here is the hardest person to read during a bluffing game like Mafia or Werewolf?',
    'Who in this room is most likely to know all the latest friend-group lore before anyone else?',
    'Who here has the best poker face when they are definitely hiding a funny story?',
    'Who in this group is most likely to turn a quiet Friday dinner into an unforgettable late night?',
    'Who here is most likely to be the first one on the dance floor—and the last one to leave?',
    'Who in this room would definitely peek at a surprise gift if nobody was watching?',
    'Who here is most likely to make a bold prediction tonight and act smug if it comes true?',
    'Who in this group has the most dramatic “I almost didn’t come tonight” entrance energy?',
    'Who here is most likely to start a playful debate over a completely harmless opinion?',
    'Who in this room would be the worst person to play Monopoly against for real stakes?',
    'Who here is most likely to leave a party early with a sneaky Irish goodbye?',
    'Who in this group always pretends they are “just watching” before taking over the game?',
    'Who here is most likely to convince everyone to book a spontaneous weekend trip at midnight?',
    'Who in this room secretly judges everyone else’s music taste—with love?',
    'Who here has the highest chance of accidentally spilling a surprise party plan?',
    'Who in this group is most likely to flirt their way out of a silly dare or penalty?',
    'Who here would be the most hilarious villain in a scripted mystery dinner party?',
    'Who in this room is most likely to take over the speaker aux cord within ten minutes?',
    'Who here is the biggest instigator whenever a group game starts heating up?',
    'Who in this group is most likely to double-book two social plans on the exact same night?',
    'Who here has the most mysterious side quests nobody finds out about until months later?',
    'Who in this room would definitely flip the coin a second time if they disliked the first outcome?',
    'Who here is most likely to keep score secretly even when everyone said “we’re just playing for fun”?',
    'Who in this group could talk their way past a VIP velvet rope with sheer confidence?',
    'Who here is most likely to get everyone laughing at the exact wrong serious moment?',
    'Who in this room has the boldest fashion sense when dressing up for a night out?',
    'Who here is most likely to remember an embarrassing story from five years ago and bring it up tonight?',
    'Who in this group is most likely to bet on an underdog just for the thrill of the upset?',
    'Who here is the hardest person to convince once they have made up their mind?',
    'Who in this room is most likely to stay awake until 3 a.m. just to finish one more round?',
    'Who here has the most unpredictable weekend plans from one week to the next?',
    'Who in this group is most likely to roast a close friend and immediately hype them right back up?',
    'Who here would be the first to suggest raising the reveal odds from 50% to 75%?',
    'Who in this room is most likely to organize an elaborate prank that is actually harmless and clever?',
    'Who here is most likely to disappear for twenty minutes at a party and come back with three new friends?',
    'Who in this group secretly loves being named as the answer to a Paranoia question?',
    'Who here is most likely to get caught overthinking a whisper question for a full minute?',
    'Who in this room would definitely try to guess the unrevealed question for the rest of the night?',
    'Who here has the strongest main-character energy whenever they walk into a room?',
    'Who in this group is most likely to accept a harmless dare without hesitating for a second?',
    'Who here is most likely to start a friendly bet over something totally trivial tonight?',
    'Who in this room would be the best mastermind in a heist movie—purely for the plot?',
    'Who here is most likely to keep a hilarious reaction photo of everyone in the group?',
    'Who in this group is most likely to switch alliances halfway through a tabletop game?',
    'Who here is most likely to insist “one last round” three separate times tonight?',
    'Who in this room would look most suspicious even when they are completely innocent?',
    'Who here is most likely to turn tonight’s Paranoia answers into inside jokes for the rest of the year?',
  ],
};

/** Build the active pool of cards based on locale, filter, custom questions, and optional English pack */
export function buildParanoiaPool(options: {
  locale: string;
  localizedBank: LocalizedQuestionBank;
  customQuestions: readonly string[];
  filter: ParanoiaDeckFilter;
  includeEnglishPack: boolean;
}): ParanoiaCard[] {
  const { locale, localizedBank, customQuestions, filter, includeEnglishPack } = options;
  const isEnglish = locale === 'en';
  const cards: ParanoiaCard[] = [];

  const customCards: ParanoiaCard[] = customQuestions
    .map((text, index) => ({
      id: `custom:${index}:${text.slice(0, 24)}`,
      tier: 'custom' as const,
      text,
      source: 'custom' as const,
    }));

  if (filter === 'custom') {
    return customCards;
  }

  const tiersToInclude: readonly ParanoiaTier[] =
    filter === 'all' ? PARANOIA_TIERS : [filter];

  for (const tier of tiersToInclude) {
    if (isEnglish) {
      const enItems = EN_PARANOIA_BANK[tier] ?? [];
      enItems.forEach((text, idx) => {
        cards.push({ id: `en:${tier}:${idx}`, tier, text, source: 'en' });
      });
    } else {
      const localItems = localizedBank[tier] ?? [];
      localItems.forEach((text, idx) => {
        cards.push({ id: `local:${tier}:${idx}`, tier, text, source: 'local' });
      });
      if (includeEnglishPack) {
        const enItems = EN_PARANOIA_BANK[tier] ?? [];
        enItems.forEach((text, idx) => {
          cards.push({ id: `en:${tier}:${idx}`, tier, text, source: 'en' });
        });
      }
    }
  }

  if (filter === 'all') {
    cards.push(...customCards);
  }

  return cards;
}

/** Fisher-Yates shuffle queue without replacement */
export function buildShuffledQueue(cards: readonly ParanoiaCard[]): string[] {
  return shuffle(cards.map((c) => c.id));
}

/** Draw the next card ID from a Fisher-Yates queue; auto-reshuffles when empty */
export function drawNextFromQueue(
  pool: readonly ParanoiaCard[],
  queue: readonly string[],
  lastCardId: string | null
): { card: ParanoiaCard | null; nextQueue: string[]; reshuffled: boolean } {
  if (pool.length === 0) {
    return { card: null, nextQueue: [], reshuffled: false };
  }

  const byId = new Map(pool.map((c) => [c.id, c]));
  let workingQueue = queue.filter((id) => byId.has(id));
  let reshuffled = false;

  if (workingQueue.length === 0) {
    workingQueue = buildShuffledQueue(pool);
    // Avoid immediate back-to-back repeat across reshuffle boundary when possible
    if (workingQueue.length > 1 && lastCardId && workingQueue[0] === lastCardId) {
      const swapIdx = 1 + randomInt(workingQueue.length - 1);
      [workingQueue[0], workingQueue[swapIdx]] = [workingQueue[swapIdx], workingQueue[0]];
    }
    reshuffled = true;
  }

  const [pickedId, ...rest] = workingQueue;
  return {
    card: byId.get(pickedId) ?? null,
    nextQueue: rest,
    reshuffled,
  };
}

/**
 * Cryptographically unbiased virtual coin flip with configurable reveal chance (25%, 50%, or 75%).
 * Uses rejection-sampled Web Crypto integer in [0, 100) via @/utils/random.
 */
export function flipRevealCoin(revealChance: RevealChance): {
  revealed: boolean;
  roll: number;
} {
  const roll = randomInt(100);
  return {
    revealed: roll < revealChance,
    roll,
  };
}

/** Compute next clockwise (asker, responder) pair for a player list of length >= 2 */
export function nextClockwiseTurn(
  playerCount: number,
  currentAskerIndex: number
): { askerIndex: number; responderIndex: number } {
  if (playerCount < 2) return { askerIndex: 0, responderIndex: 0 };
  const askerIndex = (currentAskerIndex + 1) % playerCount;
  const responderIndex = (askerIndex + 1) % playerCount;
  return { askerIndex, responderIndex };
}

/** Pick a random distinct (asker, responder) pair via Web Crypto */
export function randomTurnPair(playerCount: number): {
  askerIndex: number;
  responderIndex: number;
} {
  if (playerCount < 2) return { askerIndex: 0, responderIndex: 0 };
  const askerIndex = randomInt(playerCount);
  const offset = 1 + randomInt(playerCount - 1);
  const responderIndex = (askerIndex + offset) % playerCount;
  return { askerIndex, responderIndex };
}

export interface ParanoiaSharePayload {
  questions: string[];
  players: string[];
}

function sanitizeLines(lines: readonly string[], limit: number): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of lines) {
    const clean = raw.replace(/[\u0000-\u001F\u007F]/g, ' ').trim();
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= limit) break;
  }
  return out;
}

/** Encode custom questions (+ optional players) into a privateHash share token */
export function encodeParanoiaShareToken(payload: ParanoiaSharePayload): string | null {
  const questions = sanitizeLines(payload.questions, MAX_CUSTOM_QUESTIONS);
  const players = sanitizeLines(payload.players, MAX_PLAYERS);
  if (questions.length === 0 && players.length === 0) return null;

  const serialized = JSON.stringify({ q: questions, p: players });
  const bytes = new TextEncoder().encode(serialized);
  if (bytes.length > MAX_PAYLOAD_LENGTH) return null;

  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  const encoded = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  if (encoded.length > MAX_PAYLOAD_LENGTH) return null;
  return `${encoded.length.toString(36)}.${encoded}`;
}

/** Decode privateHash share token safely */
export function decodeParanoiaShareToken(token: string): ParanoiaSharePayload | null {
  const match = /^([0-9a-z]{1,4})\.([A-Za-z0-9_-]+)/.exec(token.slice(0, MAX_PAYLOAD_LENGTH + 64));
  if (!match) return null;
  const length = parseInt(match[1], 36);
  if (length < 1 || length > MAX_PAYLOAD_LENGTH || match[2].length < length) return null;

  try {
    const base64 = match[2].slice(0, length).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64.padEnd(Math.ceil(length / 4) * 4, '='));
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    const jsonText = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const parsed = JSON.parse(jsonText) as { q?: unknown; p?: unknown };
    const questions = Array.isArray(parsed.q)
      ? sanitizeLines(
          parsed.q.filter((item): item is string => typeof item === 'string'),
          MAX_CUSTOM_QUESTIONS
        )
      : [];
    const players = Array.isArray(parsed.p)
      ? sanitizeLines(
          parsed.p.filter((item): item is string => typeof item === 'string'),
          MAX_PLAYERS
        )
      : [];
    if (questions.length === 0 && players.length === 0) return null;
    return { questions, players };
  } catch {
    return null;
  }
}

export function buildParanoiaShareUrl(token: string): string {
  return `${window.location.origin}${window.location.pathname}${HASH_PREFIX}${token}`;
}

export function parseCustomInputLines(text: string): string[] {
  return sanitizeLines(parseLines(text), MAX_CUSTOM_QUESTIONS);
}

export function parsePlayerInputLines(text: string): string[] {
  return sanitizeLines(parseLines(text), MAX_PLAYERS);
}
