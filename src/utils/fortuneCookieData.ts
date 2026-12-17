import { shuffle } from '@/utils/random';
import { createPrivateHash } from '@/utils/privateHash';

export type FortuneCategory = 'wisdom' | 'humor' | 'career' | 'love' | 'growth';

export type FortuneFilter = 'all' | FortuneCategory;

export interface FortuneItem {
  id: number;
  category: FortuneCategory;
  text: string;
  keyword: string;
}

export interface CustomCookiePayload {
  m: string;
  f?: string;
  n?: number[];
}

export const FORTUNE_CATEGORIES: readonly FortuneCategory[] = [
  'wisdom',
  'humor',
  'career',
  'love',
  'growth',
] as const;

export const fortuneCookieHash = createPrivateHash('#cookie=', '__rg_fortune_cookie__');

type RawFortuneEntry = readonly [text: string, keyword: string];

const WISDOM_ENTRIES: readonly RawFortuneEntry[] = [
  ['A quiet morning decision often outperforms a loud afternoon debate.', 'Clarity'],
  ['The bridge you hesitate to cross is usually shorter than it looks.', 'Courage'],
  ['Patience turns an ordinary seed into shade for future travelers.', 'Patience'],
  ['Listen to the small detail everyone else rushes past today.', 'Attentiveness'],
  ['A calm mind spots the open door inside a crowded room.', 'Stillness'],
  ['What feels like a detour is often a gentler route to the summit.', 'Perspective'],
  ['Kindness given without tally returns in the season you need it most.', 'Generosity'],
  ['Every finished masterpiece began as an imperfect first draft.', 'Beginnings'],
  ['When the wind shifts, adjusting your sails beats arguing with the sky.', 'Adaptability'],
  ['Wisdom is knowing which unanswered question deserves more time.', 'Discernment'],
  ['Small honest steps outdistance grand plans left in a drawer.', 'Momentum'],
  ['The lantern you carry for another brightens your own footpath too.', 'Empathy'],
  ['Rest is not the opposite of progress; it is the hinge that keeps it moving.', 'Balance'],
  ['A well-timed pause saves more energy than a hurried correction.', 'Composure'],
  ['Curiosity opens locks that certainty never notices.', 'Wonder'],
  ['Gratitude turns what is already on the table into a feast.', 'Gratitude'],
  ['The clearest water settles only after the jar stops shaking.', 'Serenity'],
  ['Trust the quiet craftsmanship you practiced when nobody was watching.', 'Integrity'],
  ['Not every stone in the road is an obstacle; some are stepping stones.', 'Resilience'],
  ['Good timing is often prepared weeks earlier by steady habits.', 'Readiness'],
  ['Simplicity is the art of keeping what matters and releasing the noise.', 'Simplicity'],
  ['An open palm receives far more than a clenched fist.', 'Openness'],
  ['Ask better questions today and the week will answer with clarity.', 'Inquiry'],
  ['Strength shows softly when you stay gentle under pressure.', 'Grace'],
  ['Your next chapter does not require permission from your last mistake.', 'Renewal'],
  ['A single honest conversation can untangle months of quiet guesswork.', 'Candor'],
  ['Notice what energizes you; it is quietly pointing toward your compass.', 'Direction'],
  ['The tree with deep roots rarely fears a sudden autumn gust.', 'Groundedness'],
  ['Measure your progress against yesterday rather than someone else’s horizon.', 'Self-Pace'],
  ['A light heart travels farther than a heavy suitcase of worries.', 'Lightness'],
  ['True wealth begins the moment you stop rushing through good days.', 'Presence'],
  ['Even a brief spark can guide you through a long corridor.', 'Insight'],
  ['Leave space on your calendar for the unexpected invitation.', 'Margin'],
  ['Consistency whispers while talent shouts, yet consistency finishes the race.', 'Steadiness'],
  ['Before choosing speed, confirm you are facing the right coastline.', 'Alignment'],
  ['Forgiving an old version of yourself frees hands for new work.', 'Release'],
  ['Every season teaches a skill the next season will quietly request.', 'Seasonality'],
  ['A truthful mirror is kinder than flattering fog.', 'Honesty'],
  ['Hold your plans firmly enough to act and lightly enough to learn.', 'Flexibility'],
  ['The answer you seek may already live inside a routine you overlooked.', 'Awareness'],
  ['Build habits that still hold together on rainy Tuesdays.', 'Reliability'],
  ['Quiet confidence needs neither applause nor an audience.', 'Poise'],
  ['Where attention lingers, small possibilities begin to take root.', 'Focus'],
  ['A fresh angle often transforms an old riddle into a simple choice.', 'Reframing'],
  ['Honor the small promises you make to yourself before noon.', 'Trust'],
  ['Peace arrives faster when you stop rehearsing yesterday’s arguments.', 'Tranquility'],
  ['The horizon widens with every honest mile you walk.', 'Vision'],
  ['Generous listening is one of the rarest gifts you can offer today.', 'Presence'],
  ['Let your standards guide you without letting perfection stall you.', 'Craft'],
  ['A well-kept boundary protects both your time and your warmth.', 'Boundaries'],
  ['What you water daily becomes the landscape you inhabit tomorrow.', 'Stewardship'],
  ['Courage rarely feels bold at the start; it usually feels like showing up.', 'Bravery'],
  ['Trade one needless hurry for five minutes of unhurried thought.', 'Deliberation'],
  ['The finest compass is a clear conscience at the end of the evening.', 'Conscience'],
  ['Fortune favors the curious hand that knocks twice with a smile.', 'Serendipity'],
];

const HUMOR_ENTRIES: readonly RawFortuneEntry[] = [
  ['The snack you have been thinking about is also thinking about you.', 'Craving'],
  ['Your future self thanks you in advance for finally closing those 47 browser tabs.', 'Tabs'],
  ['Ignore the previous cookie; this one has far better taste.', 'Plot Twist'],
  ['A mysterious sock will reappear exactly one week after you replace it.', 'Laundry'],
  ['Today is an excellent day to pretend you understood that spreadsheet on the first try.', 'Bluff'],
  ['Someone nearby is secretly impressed by how fast you type when caffeinated.', 'Caffeine'],
  ['Beware of meetings that could have been a three-word message.', 'Brevity'],
  ['Your lucky charm today is the charger you actually remembered to pack.', 'Prepared'],
  ['A bold nap is not laziness; it is a scheduled system reboot.', 'Recharge'],
  ['You will soon say “just five more minutes” and mean twenty-five.', 'Optimism'],
  ['The universe recommends drinking water before blaming Mercury.', 'Hydration'],
  ['Your best idea of the week will arrive three seconds after you step into the shower.', 'Eureka'],
  ['Someone will ask “quick question?” and it will not be quick.', 'Brace'],
  ['Today’s forecast calls for 80% productivity and 20% staring into the fridge.', 'Forecast'],
  ['A plant in your care is quietly cheering for you to remember Tuesday.', 'Botany'],
  ['Your password is strong, even if you cannot remember which special character won.', 'Memory'],
  ['An unexpected compliment will brighten your day, possibly from your own reflection.', 'Charm'],
  ['Do not trust a cookie that promises zero calories; trust one that delivers laughs.', 'Wit'],
  ['You are one good playlist away from becoming unstoppable at chores.', 'Groove'],
  ['The parking spot of your dreams awaits just slightly closer than usual.', 'Luck'],
  ['A sudden burst of motivation will strike at 11:48 PM for no logical reason.', 'Night Owl'],
  ['Your coffee mug believes in you even before the first sip.', 'Morning'],
  ['Today you will successfully look busy while deciding what to eat for lunch.', 'Strategy'],
  ['An awkward wave returned by a stranger builds lifelong character.', 'Comedy'],
  ['If plan A stalls, remember the alphabet thoughtfully gave you 25 backups.', 'Backup'],
  ['You will find money in a jacket pocket you completely forgot owning.', 'Windfall'],
  ['Someone is about to laugh at a joke you did not realize was funny.', 'Timing'],
  ['A pet or passing dog will judge you favorably this week.', 'Approval'],
  ['Your next “I will just browse” session may require mild supervision.', 'Restraint'],
  ['Treat yourself kindly; you survived every awkward haircut so far.', 'Nostalgia'],
  ['The Wi-Fi signal will stay strongest right when you decide to take a walk.', 'Irony'],
  ['A small victory dance in the kitchen is strongly endorsed by management.', 'Celebration'],
  ['Your pen will vanish the exact moment you need to sign something important.', 'Mystery'],
  ['Good news: nobody else remembers that minor typo from three years ago.', 'Relief'],
  ['A well-timed meme will solve what two paragraphs could not.', 'Levity'],
  ['Your umbrella will guarantee sunny skies the moment you carry it.', 'Weather'],
  ['Today’s superpower is replying to an email you avoided since last Thursday.', 'Heroics'],
  ['Do not eat the paper slip; the fiber benefits are wildly overstated.', 'Caution'],
  ['An elevator will open right as you arrive, making you feel oddly royal.', 'Royalty'],
  ['Your future holds warm bread, crisp air, and at least one great punchline.', 'Delight'],
  ['A dramatic sigh will reduce your stress by an estimated twelve percent.', 'Exhale'],
  ['You will remember the perfect comeback two hours early this time.', 'Spark'],
  ['Your desk clutter follows an ancient system only you can decode.', 'Order'],
  ['Someone will bring treats to the room just as your willpower takes a break.', 'Temptation'],
  ['You are officially exempt from overthinking one minor inconvenience today.', 'Pass'],
  ['A tiny typo will accidentally invent your new favorite phrase.', 'Wordplay'],
  ['Your alarm clock tried its best; give it partial credit.', 'Snooze'],
  ['Expect a plot twist involving a surprisingly delicious leftover.', 'Encore'],
  ['Your inner critic is currently muted for scheduled maintenance.', 'Silence'],
  ['A spontaneous laugh will arrive right when the room gets too serious.', 'Sparkle'],
  ['Check your pockets before laundry day; adventure favors the observant.', 'Treasure'],
  ['Today you will win an argument with a stubborn jar lid on the first twist.', 'Victory'],
  ['The green light streak ahead of you is no coincidence.', 'Flow'],
  ['Your weekend plans will look much brighter once you decline one unnecessary chore.', 'Freedom'],
  ['A crisp cookie and a good grin solve more puzzles than people admit.', 'Cheer'],
];

const CAREER_ENTRIES: readonly RawFortuneEntry[] = [
  ['A project you polished quietly is about to catch the right pair of eyes.', 'Visibility'],
  ['Clarify the problem in two sentences and the room will follow your lead.', 'Leadership'],
  ['One thoughtful follow-up message could reopen a door you thought had closed.', 'Initiative'],
  ['Documenting your process today will save your future team hours next month.', 'Systems'],
  ['Your willingness to ask the plain question makes you the sharpest voice at the table.', 'Clarity'],
  ['A collaboration outside your usual circle will spark a fresh opportunity.', 'Synergy'],
  ['Focus on the single deliverable that moves the needle before noon.', 'Leverage'],
  ['Reliable execution builds a reputation louder than any slide deck.', 'Craftsmanship'],
  ['Someone values your calm judgment far more than they have told you yet.', 'Trust'],
  ['Saying no to a low-impact request creates room for standout work.', 'Prioritization'],
  ['Share credit generously this week; influence grows fastest when circulated.', 'Teamwork'],
  ['A tiny prototype will persuade faster than a ten-page proposal.', 'Action'],
  ['Prepare two options instead of one problem and watch decisions speed up.', 'Solutions'],
  ['Your next career leap starts with a skill you can practice for twenty minutes a day.', 'Upskilling'],
  ['An old professional contact is ready for a friendly check-in.', 'Network'],
  ['Look closely at the bottleneck everyone treats as permanent; it can be simplified.', 'Innovation'],
  ['Clear expectations prevent ninety percent of last-minute fire drills.', 'Alignment'],
  ['Let data inform the direction while empathy guides how you deliver it.', 'Judgment'],
  ['A stretch assignment disguised as extra work holds your next promotion story.', 'Opportunity'],
  ['Protect one uninterrupted hour for deep work and watch your output double.', 'Deep Work'],
  ['Feedback that stings slightly today may sharpen your edge all year.', 'Refinement'],
  ['Your knack for translating complex ideas into simple steps is a rare asset.', 'Translation'],
  ['Check the basics twice before launching; polish turns good into unforgettable.', 'Precision'],
  ['An unexpected mentor is closer to your daily workflow than you think.', 'Mentorship'],
  ['Keep a quiet log of small wins; you will be glad it exists at review season.', 'Track Record'],
  ['Negotiate with curiosity rather than tension and better terms will appear.', 'Negotiation'],
  ['Trimming one unnecessary step will delight both clients and teammates.', 'Efficiency'],
  ['Consistency in small deadlines earns freedom on big creative bets.', 'Credibility'],
  ['The presentation will land strongest if you open with the outcome first.', 'Impact'],
  ['A bold pitch delivered with steady facts will earn serious consideration.', 'Conviction'],
  ['Step back from the inbox for thirty minutes to see the whole chessboard.', 'Strategy'],
  ['Your calm tone during a bumpy rollout will be remembered long after the fix.', 'Composure'],
  ['Turn a recurring frustration into a checklist and reclaim your afternoon.', 'Process'],
  ['Fresh momentum arrives when you ship version one and listen closely.', 'Iteration'],
  ['A side experiment you enjoyed building may soon solve a real business need.', 'Initiative'],
  ['Listen for what the client did not say; the real opportunity lives there.', 'Insight'],
  ['Delegation is not losing control; it is multiplying what a team can achieve.', 'Scale'],
  ['Revisit a paused idea from six months ago; the timing is friendlier now.', 'Timing'],
  ['A crisp summary email after a complex call makes everyone’s day lighter.', 'Communication'],
  ['Invest in tools and habits that compound week after week.', 'Compounding'],
  ['Your integrity on a small decision opens doors to larger responsibility.', 'Ethics'],
  ['Celebrate a teammate’s milestone today and watch morale lift across the group.', 'Recognition'],
  ['A steady pace beats frantic sprints when the quarter gets crowded.', 'Sustainability'],
  ['Ask for the role, budget, or timeline you truly need to do stellar work.', 'Advocacy'],
  ['Simplifying a messy handoff will earn quiet gratitude from three departments.', 'Bridge'],
  ['Your curiosity about how other teams work will make you an indispensable bridge.', 'Context'],
  ['Let finished work speak before starting a fourth parallel track.', 'Completion'],
  ['An upcoming conversation rewards preparation more than improvisation.', 'Preparation'],
  ['Keep your portfolio and notes current; lucky breaks prefer ready hands.', 'Readiness'],
  ['Small improvements to customer experience echo farther than loud marketing.', 'Value'],
  ['A clear boundary around evening rest will sharpen tomorrow’s decisions.', 'Stamina'],
  ['Pairing with someone who thinks differently will unlock a stubborn problem.', 'Perspective'],
  ['Review your quarterly goal once today and drop one task that no longer fits.', 'Pruning'],
  ['Your next breakthrough lies just past the draft that feels slightly too rough.', 'Persistence'],
  ['Build work you are proud to sign your name beneath, even in small print.', 'Pride'],
];

const LOVE_ENTRIES: readonly RawFortuneEntry[] = [
  ['A warm message sent without an occasion will mean more than you imagine.', 'Warmth'],
  ['Shared laughter over something small weaves stronger bonds than grand gestures.', 'Joy'],
  ['Someone in your life is waiting for the simple words you almost said yesterday.', 'Affection'],
  ['True closeness grows in the quiet moments when phones stay face down.', 'Presence'],
  ['A thoughtful question about someone’s day opens a deeper conversation than advice.', 'Care'],
  ['An old friendship still has bright chapters waiting for a quick hello.', 'Reconnection'],
  ['Patience with a loved one’s quirks turns friction into fondness.', 'Tenderness'],
  ['Let yourself receive kindness as gracefully as you offer it to others.', 'Receptivity'],
  ['A walk together will untangle a topic that felt heavy indoors.', 'Harmony'],
  ['The people who truly know you cheer loudest when you stay authentically yourself.', 'Belonging'],
  ['Expressing appreciation specifically turns routine days into cherished memories.', 'Appreciation'],
  ['A new connection may start through a shared curiosity rather than a grand introduction.', 'Spark'],
  ['Honest gentleness heals faster than polite silence.', 'Sincerity'],
  ['Remembering a tiny preference shows love louder than an expensive gift.', 'Thoughtfulness'],
  ['Make room this week for someone who leaves you feeling lighter after talking.', 'Kindred'],
  ['A sincere apology clears the sky faster than defending a minor point.', 'Humility'],
  ['Playfulness keeps long relationships feeling newly discovered.', 'Playfulness'],
  ['Check in on the friend who always seems to be the strong one.', 'Compassion'],
  ['Love thrives when both voices have space to finish their sentences.', 'Respect'],
  ['An ordinary dinner shared with good company becomes the highlight of the month.', 'Togetherness'],
  ['Someone remembers a favor you forgot doing and still smiles about it.', 'Kindness'],
  ['Vulnerability offered to a trustworthy person builds an unshakable bridge.', 'Trust'],
  ['Celebrate a friend’s joy wholeheartedly and your own circle will glow.', 'Solidarity'],
  ['A handwritten note or voice memo will outshine a dozen quick reactions.', 'Heart'],
  ['Give people the grace to grow beyond the version of them you met last year.', 'Grace'],
  ['Warm eye contact and an unhurried smile can turn a stranger into an ally.', 'Friendliness'],
  ['Choose curiosity over assumption the next time a text reads shorter than usual.', 'Understanding'],
  ['A planned date or coffee catch-up deserves a protected spot on the calendar.', 'Devotion'],
  ['Your loyalty is quietly anchoring someone through a busy season.', 'Steadfastness'],
  ['Listening without fixing is sometimes the deepest act of love.', 'Empathy'],
  ['Shared traditions, even silly ones, turn acquaintances into family.', 'Ritual'],
  ['A heartfelt compliment about someone’s character will stay with them all week.', 'Encouragement'],
  ['Healthy boundaries invite deeper trust rather than distance.', 'Clarity'],
  ['Someone new will appreciate your sense of humor right away.', 'Chemistry'],
  ['Pause to thank the person who keeps everyday life running smoothly beside you.', 'Gratitude'],
  ['The bravest move in friendship is often sending the first invitation.', 'Initiative'],
  ['Keep a few shared stories alive; remembering together strengthens roots.', 'Memory'],
  ['Affection grows effortlessly when nobody is keeping score.', 'Generosity'],
  ['A brief reunion this month will remind you how little time can fade real bonds.', 'Continuity'],
  ['Speak kindly about friends when they are not in the room; trust travels fast.', 'Loyalty'],
  ['Small daily check-ins build more security than rare dramatic promises.', 'Consistency'],
  ['Your warmth makes rooms safer for quiet voices to speak up.', 'Welcome'],
  ['An honest “I thought of you today” can brighten someone’s entire afternoon.', 'Thought'],
  ['Let forgiveness loosen a knot that has been sitting in your pocket too long.', 'Peace'],
  ['Shared curiosity is one of the finest foundations for lasting companionship.', 'Discovery'],
  ['A spontaneous act of hospitality will return tenfold in good company.', 'Hospitality'],
  ['Notice who celebrates your small steps; keep them close.', 'Allies'],
  ['Love asks less for perfection and more for showing up with an open heart.', 'Presence'],
  ['A calm conversation tonight will bring you closer than avoiding the topic.', 'Openness'],
  ['Your patience with family stories preserves treasures for years to come.', 'Heritage'],
  ['Surprise someone by taking one small chore off their plate without announcing it.', 'Service'],
  ['Laughter shared in a crowded kitchen is its own kind of fortune.', 'Hearth'],
  ['Trust the gentle pace of a connection that feels steady and unforced.', 'Ease'],
  ['You are loved in more quiet ways than you have paused to count today.', 'Beloved'],
  ['Leave the people you meet a little more encouraged than when you arrived.', 'Radiant'],
];

const GROWTH_ENTRIES: readonly RawFortuneEntry[] = [
  ['Fifteen focused minutes a day beats an ambitious weekend plan that never starts.', 'Habit'],
  ['Confusion is not a sign to quit; it is the doorway right before comprehension.', 'Breakthrough'],
  ['Teach someone one concept you learned this week and watch it lock into memory.', 'Mastery'],
  ['Your notes become twice as valuable when you summarize them in your own words.', 'Synthesis'],
  ['Progress hides in the repetitions that feel ordinary while you are doing them.', 'Practice'],
  ['A beginner’s mindset lets you spot shortcuts experts stopped noticing.', 'Curiosity'],
  ['Break the intimidating chapter into three bite-sized milestones and begin with one.', 'Chunking'],
  ['Every mistake inspected calmly becomes tuition you never have to pay twice.', 'Feedback'],
  ['Read one page outside your usual field today to cross-pollinate your thinking.', 'Breadth'],
  ['Keep your practice tools within arm’s reach so starting takes five seconds.', 'Environment'],
  ['Skill grows fastest when challenge sits just slightly above comfort.', 'Stretch'],
  ['Sleep is the silent study partner that organizes everything you practiced today.', 'Consolidation'],
  ['Track your streak with kindness; missing once is data, never defeat.', 'Continuity'],
  ['Ask “how does this work underneath?” and surface knowledge turns into craft.', 'Depth'],
  ['A small daily journal entry reveals patterns a busy month would hide.', 'Reflection'],
  ['Compare your work only to your own draft from ninety days ago.', 'Trajectory'],
  ['Curate your inputs carefully; what you read shapes what you build.', 'Curation'],
  ['Active recall for ten minutes outperforms an hour of passive highlighting.', 'Retention'],
  ['Celebrate finishing the messy attempt; refinement needs raw clay first.', 'Drafting'],
  ['Surround yourself with learners who treat questions as a sign of strength.', 'Community'],
  ['One well-chosen book read slowly outperforms ten skimmed in a rush.', 'Depth'],
  ['Write down the question you cannot answer yet; your brain will work on it overnight.', 'Incubation'],
  ['Mastering fundamentals makes advanced techniques feel surprisingly natural.', 'Foundations'],
  ['Switch environments when focus fades; a fresh table often resets attention.', 'Refresh'],
  ['Let curiosity lead your next project and discipline will feel lighter.', 'Intrinsic'],
  ['Reviewing old projects shows just how many mountains you already climbed.', 'Milestone'],
  ['Take a two-minute stretch between study blocks to keep mental sharpness high.', 'Rhythm'],
  ['A tiny public commitment turns a vague wish into a concrete experiment.', 'Accountability'],
  ['Treat difficult feedback as a map pointing straight to the next level.', 'Upgrade'],
  ['The skill that feels awkward in week one often feels effortless by week twelve.', 'Fluency'],
  ['Practice slowly enough to get the form right; speed arrives on its own.', 'Technique'],
  ['Replace “I am not good at this” with “I am still early in this skill.”', 'Mindset'],
  ['Combine two modest skills you enjoy and you will create a rare signature strength.', 'Synthesis'],
  ['Keep a list of things that sparked wonder; revisit it when energy dips.', 'Inspiration'],
  ['Small experiments cost little and teach far more than endless speculation.', 'Experiment'],
  ['Your attention is a finite craft material; spend it on work that builds you.', 'Focus'],
  ['Revisit a foundational lesson once a year; you will hear nuances you missed before.', 'Layers'],
  ['Confidence follows competence, and competence follows steady reps.', 'Reps'],
  ['Set a clear stop time for study so tomorrow’s session starts eager, not drained.', 'Pacing'],
  ['Turning a passive hobby into a creative output accelerates learning rapidly.', 'Creation'],
  ['Document one lesson learned at the end of every week to double your growth rate.', 'Review'],
  ['A well-structured checklist frees mental bandwidth for creative leaps.', 'Clarity'],
  ['Patience during a plateau is what separates dabblers from builders.', 'Grit'],
  ['Learn the vocabulary of a new subject and doors start opening everywhere.', 'Fluency'],
  ['Start with the hardest ten minutes while your mind is freshest.', 'Priority'],
  ['Every expert once searched for the exact beginner question you just asked.', 'Humility'],
  ['Pair learning with real-world use within forty-eight hours to make it stick.', 'Application'],
  ['Protect your curiosity from cynicism; wonder keeps the mind nimble.', 'Vitality'],
  ['One thoughtful mentor conversation can trim months off a learning curve.', 'Guidance'],
  ['Measure effort you control rather than outcomes you only influence.', 'Agency'],
  ['A fresh notebook is an invitation to think more clearly than yesterday.', 'Clarity'],
  ['Stay willing to unlearn an old habit when a sharper method appears.', 'Evolution'],
  ['Your future fluency is built from today’s willingness to look slightly clumsy.', 'Courage'],
  ['End each session by noting the exact first step for tomorrow’s restart.', 'Runway'],
  ['Growth rarely announces itself with fireworks; it arrives quietly and stays.', 'Transformation'],
];

function buildFortuneCatalog(): FortuneItem[] {
  const groups: ReadonlyArray<readonly [FortuneCategory, readonly RawFortuneEntry[]]> = [
    ['wisdom', WISDOM_ENTRIES],
    ['humor', HUMOR_ENTRIES],
    ['career', CAREER_ENTRIES],
    ['love', LOVE_ENTRIES],
    ['growth', GROWTH_ENTRIES],
  ];

  const items: FortuneItem[] = [];
  let id = 1;
  for (const [category, entries] of groups) {
    for (const [text, keyword] of entries) {
      items.push({ id, category, text, keyword });
      id += 1;
    }
  }
  return items;
}

export const FORTUNE_COOKIES: readonly FortuneItem[] = buildFortuneCatalog();

export function filterFortunes(category: FortuneFilter): FortuneItem[] {
  if (category === 'all') {
    return [...FORTUNE_COOKIES];
  }
  return FORTUNE_COOKIES.filter((item) => item.category === category);
}

/**
 * Generates 6 distinct CSPRNG lucky numbers in [1, 69], sorted ascending.
 */
export function generateLuckyNumbers(): number[] {
  const pool: number[] = [];
  for (let i = 1; i <= 69; i += 1) {
    pool.push(i);
  }
  return shuffle(pool)
    .slice(0, 6)
    .sort((a, b) => a - b);
}

/**
 * Returns a fresh without-replacement CSPRNG shuffled queue for the selected category.
 */
export function createFortuneQueue(category: FortuneFilter): FortuneItem[] {
  return shuffle(filterFortunes(category));
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function nextXorshift(state: number): number {
  let x = state || 2463534242;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  return x >>> 0;
}

/**
 * Deterministically picks today's fortune and 6 unique lucky numbers (1–69)
 * from the calendar date string (YYYY-MM-DD) and selected category.
 */
export function getDailyFortune(
  dateStr: string,
  category: FortuneFilter
): { fortune: FortuneItem; luckyNumbers: number[] } {
  const candidates = filterFortunes(category);
  let state = hashSeed(`fortune-cookie:${dateStr}:${category}`);
  state = nextXorshift(state);
  const fortune = candidates[state % candidates.length];

  const pool: number[] = [];
  for (let i = 1; i <= 69; i += 1) {
    pool.push(i);
  }
  const picked: number[] = [];
  for (let i = 0; i < 6; i += 1) {
    state = nextXorshift(state);
    const idx = i + (state % (pool.length - i));
    const tmp = pool[i];
    pool[i] = pool[idx];
    pool[idx] = tmp;
    picked.push(pool[i]);
  }
  picked.sort((a, b) => a - b);

  return { fortune, luckyNumbers: picked };
}

export function getLocalDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function encodeCustomCookie(payload: CustomCookiePayload): string {
  const cleanPayload: CustomCookiePayload = {
    m: payload.m.trim().slice(0, 280),
  };
  if (payload.f && payload.f.trim()) {
    cleanPayload.f = payload.f.trim().slice(0, 60);
  }
  if (payload.n && payload.n.length === 6) {
    cleanPayload.n = payload.n;
  }

  const json = JSON.stringify(cleanPayload);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeCustomCookie(token: string): CustomCookiePayload | null {
  try {
    const normalized = token.replace(/-/g, '+').replace(/_/g, '/');
    const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
    const binary = atob(normalized + pad);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    const parsed: unknown = JSON.parse(json);
    if (!parsed || typeof parsed !== 'object') return null;

    const rec = parsed as Record<string, unknown>;
    if (typeof rec.m !== 'string') return null;
    const message = rec.m.trim().slice(0, 280);
    if (!message) return null;

    const from =
      typeof rec.f === 'string' && rec.f.trim().length > 0
        ? rec.f.trim().slice(0, 60)
        : undefined;

    let nums: number[] | undefined;
    if (Array.isArray(rec.n)) {
      const valid = Array.from(
        new Set(
          rec.n.filter(
            (v): v is number =>
              typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 69
          )
        )
      ).slice(0, 6);
      if (valid.length === 6) {
        nums = valid.sort((a, b) => a - b);
      }
    }

    return { m: message, f: from, n: nums };
  } catch {
    return null;
  }
}
