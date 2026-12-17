import { randomInt, shuffle } from '@/utils/random';

export const BOOK_GENRES = [
  'fantasy',
  'scifi',
  'mystery',
  'romance',
  'historical',
  'nonfiction',
  'selfHelp',
  'horror',
  'ya',
  'poetry',
] as const;

export type BookGenre = (typeof BOOK_GENRES)[number];

export const TITLE_LENGTH_STYLES = ['minimal', 'classic', 'sentence'] as const;

export type TitleLengthStyle = (typeof TITLE_LENGTH_STYLES)[number];

export type LengthStyleFilter = 'all' | TitleLengthStyle;

export interface GenerateBookTitlesOptions {
  genre: BookGenre;
  lengthStyle: LengthStyleFilter;
  keywords?: string[];
  includeSubtitle: boolean;
  count?: number;
}

export interface GeneratedBookTitle {
  id: string;
  title: string;
  subtitle?: string;
  genre: BookGenre;
  lengthStyle: TitleLengthStyle;
  wordCount: number;
}

export const SUBTITLE_RECOMMENDED_GENRES: ReadonlySet<BookGenre> = new Set<BookGenre>([
  'nonfiction',
  'selfHelp',
]);

interface GenreLexicon {
  adjectives: readonly string[];
  nouns: readonly string[];
  secondNouns: readonly string[];
  verbs: readonly string[];
  places: readonly string[];
  concepts: readonly string[];
  minimalTemplates: readonly string[];
  classicTemplates: readonly string[];
  sentenceTemplates: readonly string[];
  keywordMinimalTemplates: readonly string[];
  keywordClassicTemplates: readonly string[];
  keywordSentenceTemplates: readonly string[];
  subtitleTemplates: readonly string[];
}

const GENRE_LEXICONS: Record<BookGenre, GenreLexicon> = {
  fantasy: {
    adjectives: [
      'Ashen', 'Gilded', 'Shattered', 'Crimson', 'Hollow', 'Sunken', 'Ivory', 'Obsidian',
      'Starlit', 'Woven', 'Forgotten', 'Radiant', 'Crowned', 'Velvet', 'Silver', 'Ironbound',
    ],
    nouns: [
      'Crown', 'Throne', 'Ember', 'Citadel', 'Blade', 'Oath', 'Lantern', 'Spire',
      'Grimoire', 'Sigil', 'Sovereign', 'Relic', 'Chalice', 'Keep', 'Runestone', 'Tempest',
    ],
    secondNouns: [
      'Ash', 'Bone', 'Starlight', 'Shadows', 'Thorns', 'Frost', 'Flames', 'Storms',
      'Glass', 'Cinders', 'Aether', 'Ruin', 'Silver', 'Salt', 'Blood', 'Dusk',
    ],
    verbs: [
      'Awakens', 'Shatters', 'Burns', 'Whispers', 'Rises', 'Unravels',
      'Summons', 'Remembers', 'Forgets', 'Endures', 'Calls', 'Falls',
    ],
    places: [
      'Valenmoor', 'the Glass Sea', 'Blackthorn Spire', 'the Sunken Realm', 'Aurelia',
      'the Ember Wastes', 'Hollow Crown', 'Frostmere', 'the Seventh Citadel', 'Cinderfall',
      'the Starless Reach', 'Oakhaven',
    ],
    concepts: [
      'Destiny', 'Prophecy', 'Alchemy', 'Betrayal', 'Sovereignty', 'Vengeance',
      'Starfall', 'Reckoning', 'Dominion', 'Kinship', 'Enchantment', 'Legacy',
    ],
    minimalTemplates: [
      '{adj} {noun}',
      '{noun}fall',
      '{noun}born',
      'The {noun}',
      '{adj} {noun2}',
    ],
    classicTemplates: [
      'The {adj} {noun}',
      '{noun} of {noun2}',
      'A {noun} of {noun2} and {concept}',
      'The {noun} of {place}',
      'Heir to the {adj} {noun}',
      'Songs of {adj} {noun2}',
    ],
    sentenceTemplates: [
      'Where the {adj} {noun} {verb}',
      'When the {noun} of {noun2} {verb}',
      'The Day {place} Lost Its {noun}',
      'Before the {adj} {noun} {verb} Again',
      'All That Remains of the {adj} {noun}',
    ],
    keywordMinimalTemplates: [
      '{adj} {kw1}',
      '{kw1}born',
      'The {kw1}',
      '{kw1} & {kw2}',
    ],
    keywordClassicTemplates: [
      'The {adj} {kw1}',
      '{kw1} of {noun2}',
      'The {noun} of {kw1}',
      'A {kw1} of {kw2} and {noun2}',
      '{kw1} Beneath {place}',
    ],
    keywordSentenceTemplates: [
      'Where {kw1} and {kw2} Still {verb}',
      'When the {adj} {kw1} Finally {verb}',
      'The Oath That Bound {kw1} to {place}',
      'Before {kw1} Claims the {adj} {noun}',
    ],
    subtitleTemplates: [
      'Book One of the {adj} {noun} Chronicles',
      'A Novel of {concept} and {noun2}',
      'Tales from {place}',
      'The {noun} of {noun2} Trilogy',
      'A {adj} Fantasy of {kw1} and {concept}',
    ],
  },
  scifi: {
    adjectives: [
      'Orbital', 'Quantum', 'Silent', 'Solar', 'Synthetic', 'Fractured', 'Zero-G', 'Helios',
      'Deep-Space', 'Neural', 'Pale', 'Drift', 'Binary', 'Crystalline', 'Aether', 'Rogue',
    ],
    nouns: [
      'Horizon', 'Protocol', 'Signal', 'Archive', 'Station', 'Vector', 'Engine', 'Colony',
      'Anomaly', 'Singularity', 'Relay', 'Starship', 'Meridian', 'Beacon', 'Matrix', 'Orbit',
    ],
    secondNouns: [
      'Dust', 'Light', 'Telemetry', 'Gravity', 'Echoes', 'Vacuum', 'Time', 'Circuits',
      'Stardust', 'Silicon', 'Entropy', 'Void', 'Plasma', 'Coordinates', 'Memory', 'Pulse',
    ],
    verbs: [
      'Fails', 'Drifts', 'Converges', 'Transmits', 'Collapses', 'Awakens',
      'Fractures', 'Reboots', 'Signals', 'Vanishes', 'Accelerates', 'Endures',
    ],
    places: [
      'Kepler-9', 'the Outer Rim', 'Europa Drift', 'Sector Seven', 'Titan Orbit',
      'the Kuiper Gate', 'Station Zero', 'Proxima Reach', 'the Red Meridian', 'Vespera',
      'the Dyson Ring', 'Helios Basin',
    ],
    concepts: [
      'Entanglement', 'First Contact', 'Extinction', 'Recursion', 'Evolution', 'Continuity',
      'Paradox', 'Ascension', 'Diaspora', 'Telemetry', 'Simulation', 'Horizon',
    ],
    minimalTemplates: [
      '{adj} {noun}',
      '{noun} Zero',
      'The {noun}',
      '{adj} {noun2}',
      '{noun} Nine',
    ],
    classicTemplates: [
      'The {adj} {noun}',
      '{noun} of {place}',
      'Beyond the {adj} {noun}',
      'Echoes of the {adj} {noun}',
      'The {noun} at {place}',
      'Children of {adj} {noun2}',
    ],
    sentenceTemplates: [
      'The Last {noun} Leaving {place}',
      'When the {adj} {noun} Stops Answering',
      'What We Found Beyond {place}',
      'Before the {adj} {noun} {verb}',
      'Every {noun} Leads Back to {place}',
    ],
    keywordMinimalTemplates: [
      '{adj} {kw1}',
      '{kw1} Protocol',
      'The {kw1}',
      '{kw1} // {kw2}',
    ],
    keywordClassicTemplates: [
      'The {kw1} {noun}',
      '{kw1} at {place}',
      'Beyond the {adj} {kw1}',
      'The {kw1} and {kw2} Paradox',
      'Signals from {kw1}',
    ],
    keywordSentenceTemplates: [
      'When {kw1} Reached the Edge of {place}',
      'The Last Transmission From {kw1} and {kw2}',
      'How {kw1} Rewrote the {adj} {noun}',
      'Before {kw1} Collapses Into {noun2}',
    ],
    subtitleTemplates: [
      'A Space Opera of {concept} and Survival',
      'Book One of the {place} Sequence',
      'A Hard Sci-Fi Novel of {kw1}',
      'Chronicles of the {adj} {noun}',
      'A Thriller Set Beyond {place}',
    ],
  },
  mystery: {
    adjectives: [
      'Silent', 'Locked', 'Missing', 'Last', 'Broken', 'Hidden', 'Vanished', 'Cold',
      'Unseen', 'Hollow', 'Midnight', 'Bitter', 'Quiet', 'Second', 'Deadly', 'Dark',
    ],
    nouns: [
      'Alibi', 'Witness', 'Letter', 'Key', 'Room', 'Confession', 'Footprint', 'Passenger',
      'Dossier', 'House', 'Stranger', 'Verdict', 'Cipher', 'Clock', 'Guest', 'Ledger',
    ],
    secondNouns: [
      'Lies', 'Secrets', 'Shadows', 'Rain', 'Glass', 'Ash', 'Silence', 'Snow',
      'Ink', 'Smoke', 'Doubt', 'Betrayal', 'Dust', 'Whisper', 'Evidence', 'Footsteps',
    ],
    verbs: [
      'Disappeared', 'Lied', 'Watched', 'Waited', 'Remembered', 'Vanished',
      'Confessed', 'Fled', 'Returned', 'Knew', 'Broke', 'Stopped',
    ],
    places: [
      'Blackwood Manor', 'the Pier', 'Alder House', 'Platform Four', 'the Glass Hotel',
      'Ravencliff', 'the North Wing', 'Harbor Street', 'Mistvale', 'the Old Rectory',
      'Wren Cottage', 'Cedar Ridge',
    ],
    concepts: [
      'Deception', 'Motive', 'Reckoning', 'Suspicion', 'Truth', 'Disappearance',
      'Blackmail', 'Conspiracy', 'Vengeance', 'Guilt', 'Redemption', 'Perjury',
    ],
    minimalTemplates: [
      '{adj} {noun}',
      'No {noun}',
      'The {noun}',
      '{adj} {noun2}',
      'Dead {noun}',
    ],
    classicTemplates: [
      'The {adj} {noun}',
      'The {noun} at {place}',
      'A House of {adj} {noun2}',
      'The {noun} Nobody Saw',
      'Behind the {adj} {noun}',
      'Seven {noun2} at {place}',
    ],
    sentenceTemplates: [
      'Who Locked the Door at {place}',
      'The Night the {adj} {noun} {verb}',
      'Every Guest at {place} {verb}',
      'She Knew the {noun} Was a Lie',
      'Why the {adj} {noun} Never {verb}',
    ],
    keywordMinimalTemplates: [
      '{adj} {kw1}',
      'Missing {kw1}',
      'The {kw1}',
      '{kw1} / {kw2}',
    ],
    keywordClassicTemplates: [
      'The {adj} {kw1}',
      'The {kw1} at {place}',
      'The Last {kw1} of {kw2}',
      'Secrets of the {adj} {kw1}',
      'The {noun} Behind {kw1}',
    ],
    keywordSentenceTemplates: [
      'Who Took {kw1} From {place}',
      'The Night {kw1} and {kw2} {verb}',
      'What {kw1} Left Inside {place}',
      'Nobody Believed {kw1} Until Midnight',
    ],
    subtitleTemplates: [
      'A Psychological Thriller of {concept}',
      'A {place} Mystery',
      'A Detective Novel of {kw1} and {noun2}',
      'A Gripping Crime Thriller',
      'A Closed-Room Mystery of {concept}',
    ],
  },
  romance: {
    adjectives: [
      'Golden', 'Sweet', 'Second-Chance', 'Summer', 'Secret', 'Starlit', 'Wild', 'Tender',
      'Autumn', 'Sunlit', 'Velvet', 'Unexpected', 'Midnight', 'Slow', 'Warm', 'Unwritten',
    ],
    nouns: [
      'Promise', 'Letter', 'Summer', 'Dance', 'Heart', 'Vow', 'Season', 'Bookshop',
      'Song', 'Harbor', 'Kiss', 'Notebook', 'Weekend', 'Orchard', 'Encounter', 'Horizon',
    ],
    secondNouns: [
      'Rain', 'Honey', 'Lavender', 'Starlight', 'Coffee', 'Roses', 'Tides', 'Embers',
      'Paper', 'Salt', 'Sunsets', 'Dreams', 'Laughter', 'Petals', 'Breezes', 'Promises',
    ],
    verbs: [
      'Stayed', 'Returned', 'Changed', 'Begins', 'Waited', 'Found',
      'Lingers', 'Blooms', 'Calls', 'Dances', 'Glows', 'Promises',
    ],
    places: [
      'Willow Bay', 'Amalfi', 'Maple Street', 'the Bookshop', 'Cedar Cove', 'Paris',
      'Rosewood Inn', 'the Vineyard', 'Lavender Hill', 'Harbor View', 'Lake Como', 'Starling Point',
    ],
    concepts: [
      'Devotion', 'Serendipity', 'Longing', 'Homecoming', 'Grace', 'Yearning',
      'Kindness', 'Chemistry', 'Reunion', 'Belonging', 'Affection', 'Forever',
    ],
    minimalTemplates: [
      '{adj} {noun}',
      'Always {noun}',
      '{adj} {noun2}',
      'Yours, {noun}',
      'Only {noun}',
    ],
    classicTemplates: [
      'The {adj} {noun}',
      'A {noun} in {place}',
      'Love and {noun2} in {place}',
      'The {noun} Between Us',
      'Meet Me at {place}',
      'Letters of {adj} {noun2}',
    ],
    sentenceTemplates: [
      'The Summer We Met at {place}',
      'Every Road Leads Back to {place}',
      'What We Promised Under {adj} {noun2}',
      'If Only the {adj} {noun} {verb}',
      'How a Single {noun} Changed Everything',
    ],
    keywordMinimalTemplates: [
      '{adj} {kw1}',
      'Finding {kw1}',
      '{kw1} Always',
      '{kw1} & {kw2}',
    ],
    keywordClassicTemplates: [
      'The {adj} {kw1}',
      'A {kw1} in {place}',
      'Loving {kw1} Under {noun2}',
      'Between {kw1} and {kw2}',
      'The {noun} of {kw1}',
    ],
    keywordSentenceTemplates: [
      'The Season {kw1} Found Home at {place}',
      'Every Letter {kw1} Wrote to {kw2}',
      'How {kw1} Taught Me to Believe Again',
      'When {kw1} Returned to {place} in Autumn',
    ],
    subtitleTemplates: [
      'A {place} Romance',
      'A Novel of {concept} and Second Chances',
      'A Contemporary Love Story of {kw1}',
      'A Cozy Slow-Burn Romance',
      'Book One of the {place} Hearts Series',
    ],
  },
  historical: {
    adjectives: [
      'Gilded', 'Forgotten', 'Imperial', 'Iron', 'Saffron', 'Winter', 'Lost', 'Crimson',
      'Silent', 'Copper', 'Distant', 'Merchant', 'Royal', 'Weathered', 'Candlelit', 'Grand',
    ],
    nouns: [
      'Empire', 'Cartographer', 'Duchess', 'Chronicle', 'Harbor', 'Watchmaker', 'Tapestry', 'Crown',
      'Envoy', 'Library', 'Violin', 'Ledger', 'Archivist', 'Citadel', 'Voyage', 'Dynasty',
    ],
    secondNouns: [
      'Silk', 'Salt', 'Stone', 'Gold', 'Ink', 'Ash', 'Timber', 'Spices',
      'Marble', 'Iron', 'Amber', 'Velvet', 'Parchment', 'Tides', 'Linen', 'Smoke',
    ],
    verbs: [
      'Endured', 'Fell', 'Crossed', 'Remembers', 'Rose', 'Survived',
      'Sailed', 'Turned', 'Echoed', 'Built', 'Guarded', 'Shaped',
    ],
    places: [
      'Venice', 'Constantinople', 'the Silk Road', 'Vienna', 'Alexandria', 'Lisbon',
      'Edinburgh', 'Kyoto', 'the Amber Coast', 'Florence', 'Prague', 'the North Sea',
    ],
    concepts: [
      'Sovereignty', 'Exile', 'Honor', 'Rebellion', 'Memory', 'Diplomacy',
      'Inheritance', 'Courage', 'Resistance', 'Legacy', 'Trade', 'Devotion',
    ],
    minimalTemplates: [
      '{adj} {noun}',
      'The {noun}',
      '{noun} of {noun2}',
      '{adj} {place}',
      '{noun2}fall',
    ],
    classicTemplates: [
      'The {adj} {noun}',
      'The {noun} of {place}',
      'A Kingdom of {noun2} and {concept}',
      'The Last {noun} of {place}',
      'Daughters of {adj} {noun2}',
      'Merchant of {place}',
    ],
    sentenceTemplates: [
      'The Year the {adj} {noun} {verb}',
      'Across the Sea of {noun2} to {place}',
      'What the {noun} of {place} Left Behind',
      'When Empires of {noun2} Finally {verb}',
      'The Secret Kept in {place} Since Winter',
    ],
    keywordMinimalTemplates: [
      '{adj} {kw1}',
      'The {kw1}',
      '{kw1} Chronicles',
      '{kw1} & {kw2}',
    ],
    keywordClassicTemplates: [
      'The {kw1} of {place}',
      'The {adj} {kw1}',
      'Chronicles of {kw1} and {kw2}',
      'The {noun} Who Guarded {kw1}',
      '{kw1} in the Age of {noun2}',
    ],
    keywordSentenceTemplates: [
      'The Year {kw1} Changed the Fate of {place}',
      'What {kw1} and {kw2} Survived in {place}',
      'Letters Written From {place} About {kw1}',
      'How the {adj} {kw1} Outlived an Empire',
    ],
    subtitleTemplates: [
      'A Historical Novel of {place}',
      'A Saga of {concept}, {noun2}, and Survival',
      'A Sweeping Tale of {kw1}',
      'Based on the Hidden Chronicles of {place}',
      'An Epic of the {adj} Century',
    ],
  },
  nonfiction: {
    adjectives: [
      'Strategic', 'Lean', 'Compound', 'Decisive', 'Resilient', 'Modern', 'Clear', 'Essential',
      'Asymmetric', 'Durable', 'Scalable', 'Adaptive', 'Focused', 'Practical', 'Disciplined', 'Hidden',
    ],
    nouns: [
      'Advantage', 'Playbook', 'Engine', 'Framework', 'Blueprint', 'Economics', 'System', 'Strategy',
      'Leverage', 'Signal', 'Architecture', 'Craft', 'Flywheel', 'Principle', 'Decision', 'Edge',
    ],
    secondNouns: [
      'Growth', 'Teams', 'Capital', 'Markets', 'Execution', 'Trust', 'Scale', 'Focus',
      'Leadership', 'Innovation', 'Clarity', 'Value', 'Systems', 'Impact', 'Momentum', 'Design',
    ],
    verbs: [
      'Scales', 'Wins', 'Compounds', 'Transforms', 'Drives', 'Builds',
      'Unlocks', 'Shapes', 'Sustains', 'Accelerates', 'Clarifies', 'Delivers',
    ],
    places: [
      'Modern Teams', 'High-Growth Markets', 'the Boardroom', 'the Digital Era', 'Global Markets',
      'Small Teams', 'the New Economy', 'Uncertain Times', 'Competitive Markets', 'Every Organization',
      'Product Teams', 'the Real World',
    ],
    concepts: [
      'Execution', 'Decision Making', 'Long-Term Value', 'Operational Excellence', 'Customer Trust',
      'Strategic Focus', 'Sustainable Growth', 'Creative Leverage', 'Category Leadership', 'Systems Thinking',
      'Measurable Results', 'Organizational Clarity',
    ],
    minimalTemplates: [
      '{adj} {noun}',
      '{noun} First',
      'The {noun}',
      'Zero {noun2}',
      '{noun} Loop',
    ],
    classicTemplates: [
      'The {adj} {noun}',
      'The {noun} of {noun2}',
      '{adj} {noun2} at Scale',
      'Building {adj} {noun2}',
      'The {noun} for {concept}',
      'Beyond {adj} {noun2}',
    ],
    sentenceTemplates: [
      'How {adj} {noun2} {verb} in {place}',
      'Why Great {noun2} Beat Larger Budgets',
      'The Quiet {noun} Behind {concept}',
      'What {place} Get Wrong About {concept}',
      'How to Build a {adj} {noun} That Lasts',
    ],
    keywordMinimalTemplates: [
      '{adj} {kw1}',
      '{kw1} First',
      '{kw1} OS',
      '{kw1} & {kw2}',
    ],
    keywordClassicTemplates: [
      'The {kw1} {noun}',
      '{adj} {kw1} for {place}',
      'Mastering {kw1} and {kw2}',
      'The Economics of {kw1}',
      'Scaling {kw1} With {noun2}',
    ],
    keywordSentenceTemplates: [
      'How {kw1} {verb} {concept} in {place}',
      'Why {kw1} and {kw2} Define the Next Decade',
      'The Practical Playbook for {kw1} at Scale',
      'Turning {kw1} Into a {adj} {noun}',
    ],
    subtitleTemplates: [
      'A Practical Playbook for {concept} and {noun2}',
      'How {adj} Leaders Build Durable {noun2} in {place}',
      'Proven Frameworks for {kw1} Without Burnout',
      'A Field Guide to {concept}, {noun2}, and {noun}',
      'Simple Rules That Turn {kw1} Into Lasting Results',
    ],
  },
  selfHelp: {
    adjectives: [
      'Quiet', 'Mindful', 'Daily', 'Unshakable', 'Calm', 'Intentional', 'Deep', 'Steady',
      'Courageous', 'Clear', 'Grounded', 'Gentle', 'Essential', 'Focused', 'Present', 'Resilient',
    ],
    nouns: [
      'Habit', 'Clarity', 'Compass', 'Reset', 'Rhythm', 'Mindset', 'Practice', 'Boundary',
      'Focus', 'Energy', 'Shift', 'Path', 'Anchor', 'Hour', 'Art', 'Space',
    ],
    secondNouns: [
      'Peace', 'Purpose', 'Attention', 'Confidence', 'Balance', 'Joy', 'Discipline', 'Rest',
      'Growth', 'Calm', 'Freedom', 'Resilience', 'Courage', 'Strength', 'Presence', 'Momentum',
    ],
    verbs: [
      'Rewires', 'Restores', 'Simplifies', 'Transforms', 'Elevates', 'Calms',
      'Strengthens', 'Guides', 'Unlocks', 'Sustains', 'Centers', 'Shapes',
    ],
    places: [
      'a Noisy World', 'Everyday Life', 'Busy Mornings', 'Uncertain Seasons', 'Modern Life',
      'the Digital Age', 'Hard Moments', 'Quiet Hours', 'High-Stress Days', 'Every Chapter',
      'Daily Routines', 'Real Life',
    ],
    concepts: [
      'Lasting Focus', 'Emotional Balance', 'Personal Clarity', 'Deep Work', 'Daily Calm',
      'Inner Confidence', 'Healthy Boundaries', 'Sustainable Energy', 'Self-Trust', 'Intentional Living',
      'Creative Freedom', 'Quiet Strength',
    ],
    minimalTemplates: [
      '{adj} {noun}',
      'Choose {noun2}',
      'The {noun}',
      'Start {adj}',
      'Simply {noun2}',
    ],
    classicTemplates: [
      'The {adj} {noun}',
      'The Art of {adj} {noun2}',
      'Finding {noun2} in {place}',
      'Small {noun}s, Big {noun2}',
      'A {adj} Guide to {concept}',
      'Reclaiming Your {noun2}',
    ],
    sentenceTemplates: [
      'How One {adj} {noun} {verb} Your Day',
      'Stop Chasing Noise and Build {concept}',
      'The Quiet Way to {concept} in {place}',
      'What Happens When You Protect Your {noun2}',
      'Make Space for {noun2} Before the Day Begins',
    ],
    keywordMinimalTemplates: [
      '{adj} {kw1}',
      'Choose {kw1}',
      'The {kw1} Shift',
      '{kw1} & {kw2}',
    ],
    keywordClassicTemplates: [
      'The {adj} {kw1}',
      'The {kw1} {noun}',
      'Building {kw1} and {kw2}',
      'Finding {kw1} in {place}',
      'A Daily Practice of {kw1}',
    ],
    keywordSentenceTemplates: [
      'How {kw1} {verb} Your {noun2} in {place}',
      'Why {kw1} and {kw2} Matter More Than Willpower',
      'Simple Daily Rituals to Strengthen Your {kw1}',
      'Reclaim Your {kw1} Without Losing {noun2}',
    ],
    subtitleTemplates: [
      'Tiny Daily Habits for {concept} in {place}',
      'A Practical Guide to {noun2}, {concept}, and Inner Peace',
      'How to Build {kw1} and Let Go of Overwhelm',
      'Science-Informed Practices for {concept}',
      'Reclaim Your Attention, Energy, and {kw1}',
    ],
  },
  horror: {
    adjectives: [
      'Hollow', 'Pale', 'Rotting', 'Whispering', 'Black', 'Cold', 'Forsaken', 'Hungry',
      'Silent', 'Withered', 'Creeping', 'Sunken', 'Bleak', 'Cursed', 'Dread', 'Nameless',
    ],
    nouns: [
      'Cellar', 'Attic', 'Hollow', 'Lantern', 'Mirror', 'Choir', 'Orchard', 'Chapel',
      'Doorway', 'Corridor', 'Lullaby', 'Shroud', 'Marrow', 'Bell', 'House', 'Staircase',
    ],
    secondNouns: [
      'Teeth', 'Ash', 'Rot', 'Bones', 'Shadows', 'Moths', 'Salt', 'Fog',
      'Whispers', 'Rust', 'Thorns', 'Silence', 'Blood', 'Dust', 'Crows', 'Static',
    ],
    verbs: [
      'Knocks', 'Watches', 'Breathes', 'Wakes', 'Listens', 'Creeps',
      'Calls', 'Lingering', 'Follows', 'Hungers', 'Waits', 'Remembers',
    ],
    places: [
      'Hollow Creek', 'Ward Nine', 'Blackpine House', 'the Salt Marsh', 'Ashwood',
      'the Old Sanatorium', 'Barrow Hill', 'the Cellar Below', 'Crowfield', 'Grimhaven',
      'the Fogged Pier', 'Deadwood Lane',
    ],
    concepts: [
      'Dread', 'Haunting', 'Decay', 'Possession', 'Isolation', 'Nightmare',
      'Madness', 'Survival', 'Darkness', 'Omen', 'Silence', 'Reckoning',
    ],
    minimalTemplates: [
      '{adj} {noun}',
      'The {noun}',
      'Beneath {noun2}',
      '{noun} of {noun2}',
      'Stay Quiet',
    ],
    classicTemplates: [
      'The {adj} {noun}',
      'The Thing in {place}',
      'House of {adj} {noun2}',
      'Whispers From {place}',
      'Beneath the {adj} {noun}',
      'A Choir of {adj} {noun2}',
    ],
    sentenceTemplates: [
      'Something Still {verb} Inside {place}',
      'Never Answer the {noun} After Midnight',
      'The Night the {adj} {noun} Opened',
      'What Came Back From {place}',
      'Do Not Look Into the {adj} {noun}',
    ],
    keywordMinimalTemplates: [
      '{adj} {kw1}',
      'The {kw1}',
      'Hollow {kw1}',
      '{kw1} in {noun2}',
    ],
    keywordClassicTemplates: [
      'The {adj} {kw1}',
      'The {kw1} of {place}',
      'Beneath the {kw1} of {kw2}',
      'Whispers of the {adj} {kw1}',
      'What Stalks {kw1} at Night',
    ],
    keywordSentenceTemplates: [
      'Something Followed {kw1} Out of {place}',
      'The Night {kw1} and {kw2} Stopped Breathing',
      'Never Speak of {kw1} Inside {place}',
      'What {kw1} Awakened Beneath the {noun}',
    ],
    subtitleTemplates: [
      'A Gothic Horror Novel of {concept}',
      'A Haunting Set in {place}',
      'A Supernatural Thriller of {kw1}',
      'Tales of {noun2} and {concept}',
      'A Chilling Novel of Survival',
    ],
  },
  ya: {
    adjectives: [
      'Electric', 'Wild', 'Broken', 'Golden', 'Reckless', 'Paper', 'Bright', 'Fierce',
      'Secret', 'Starlight', 'Runaway', 'Silver', 'Fearless', 'Neon', 'Midnight', 'Unruly',
    ],
    nouns: [
      'Rebels', 'Academy', 'Sparks', 'Crown', 'Map', 'Summer', 'Stars', 'Labyrinth',
      'Oath', 'Runners', 'Comet', 'Club', 'Kingdom', 'Promise', 'Signal', 'Wings',
    ],
    secondNouns: [
      'Fire', 'Glass', 'Lightning', 'Stardust', 'Secrets', 'Storms', 'Dreams', 'Graffiti',
      'Shadows', 'Roses', 'Gold', 'Echoes', 'Sparks', 'Wings', 'Tides', 'Ink',
    ],
    verbs: [
      'Burn', 'Rise', 'Break', 'Run', 'Shine', 'Dare',
      'Collide', 'Escape', 'Spark', 'Revolt', 'Dream', 'Fly',
    ],
    places: [
      'Starfall Academy', 'Neon Harbor', 'Brightwater', 'the Sky District', 'Silvercrest',
      'the Glass Maze', 'Westbrook', 'Cinder Isle', 'Moonrise Prep', 'the Outlands',
      'Sunburst Ridge', 'the Last Train',
    ],
    concepts: [
      'Rebellion', 'Friendship', 'Identity', 'First Love', 'Courage', 'Freedom',
      'Destiny', 'Rivalry', 'Belonging', 'Discovery', 'Loyalty', 'Adventure',
    ],
    minimalTemplates: [
      '{adj} {noun}',
      '{noun} of {noun2}',
      'We {verb}',
      'Paper {noun}',
      '{adj} {noun2}',
    ],
    classicTemplates: [
      'The {adj} {noun}',
      'Rebels of {place}',
      'A Crown of {adj} {noun2}',
      'The Last {noun} of {place}',
      'Girls of {noun2} and {concept}',
      'Chasing {adj} {noun2}',
    ],
    sentenceTemplates: [
      'All the {adj} {noun} We Never Told',
      'The Night We Escaped {place}',
      'We Were Never Meant to {verb}',
      'How to Survive {place} in Ten Days',
      'Everything Changes After {adj} {noun}',
    ],
    keywordMinimalTemplates: [
      '{adj} {kw1}',
      '{kw1} Rising',
      'Team {kw1}',
      '{kw1} & {kw2}',
    ],
    keywordClassicTemplates: [
      'The {adj} {kw1}',
      '{kw1} of {place}',
      'A {kw1} of {kw2} and {noun2}',
      'The {kw1} Rebellion',
      'Chasing {kw1} Across {place}',
    ],
    keywordSentenceTemplates: [
      'The Rules {kw1} Broke at {place}',
      'When {kw1} and {kw2} Lit Up the Sky',
      'Everything {kw1} Left Behind at {place}',
      'We Promised {kw1} We Would Never Look Back',
    ],
    subtitleTemplates: [
      'A Young Adult Novel of {concept}',
      'Book One of the {place} Trilogy',
      'A Coming-of-Age Adventure of {kw1}',
      'A Fast-Paced YA Fantasy of {noun2}',
      'A Story of {concept} and {noun2}',
    ],
  },
  poetry: {
    adjectives: [
      'Saltwater', 'Quiet', 'Blue', 'Amber', 'Tender', 'Fragile', 'Luminous', 'Small',
      'Dusk', 'Silver', 'Bare', 'Soft', 'Wandering', 'Still', 'Autumn', 'Woven',
    ],
    nouns: [
      'Almanac', 'Elegy', 'Fieldnotes', 'Orchard', 'Letters', 'Shoreline', 'Fragments', 'Mercy',
      'Lanterns', 'Footnotes', 'Seasons', 'Hours', 'Solitude', 'Bridges', 'Margins', 'Hymns',
    ],
    secondNouns: [
      'Light', 'Rain', 'Salt', 'Water', 'Silence', 'Bread', 'Glass', 'Birds',
      'Wind', 'Cedar', 'Honey', 'Dusk', 'Paper', 'Ash', 'Tides', 'Leaves',
    ],
    verbs: [
      'Stays', 'Folds', 'Breathes', 'Opens', 'Gathers', 'Listens',
      'Mends', 'Drifts', 'Softens', 'Remembers', 'Waits', 'Blooms',
    ],
    places: [
      'a Quiet Room', 'the Coast', 'Late October', 'Early Morning', 'the Kitchen Table',
      'the Riverbank', 'a Small Town', 'Northern Rain', 'the Open Window', 'Winter Light',
      'the Meadow', 'Half-Light',
    ],
    concepts: [
      'Attention', 'Memory', 'Grief', 'Wonder', 'Belonging', 'Patience',
      'Stillness', 'Return', 'Gratitude', 'Time', 'Tenderness', 'Presence',
    ],
    minimalTemplates: [
      '{adj} {noun}',
      '{noun2} Notes',
      'Small {noun}',
      '{adj} {noun2}',
      'After {noun2}',
    ],
    classicTemplates: [
      'Notes on {adj} {noun2}',
      'The {noun} of {place}',
      'A {adj} {noun} for {concept}',
      'Letters Written in {place}',
      'Where {noun2} Meets the {noun}',
      'Essays on {concept} and {noun2}',
    ],
    sentenceTemplates: [
      'How to Hold {adj} {noun2} Without Breaking',
      'What the {noun} Remembers in {place}',
      'Everything We Learned While Watching the {noun2}',
      'The Small Mercies Found in {place}',
      'On Leaving a Light On for {concept}',
    ],
    keywordMinimalTemplates: [
      '{adj} {kw1}',
      '{kw1} Notes',
      'After {kw1}',
      '{kw1} & {kw2}',
    ],
    keywordClassicTemplates: [
      'Notes on {kw1} and {noun2}',
      'The {adj} {kw1}',
      'Elegies for {kw1} and {kw2}',
      'A Field Guide to {kw1}',
      '{kw1} in {place}',
    ],
    keywordSentenceTemplates: [
      'What {kw1} Taught Me About {concept}',
      'Letters on {kw1} Written in {place}',
      'Where {kw1} and {kw2} Gather Like {noun2}',
      'On Holding {kw1} Gently Through Winter',
    ],
    subtitleTemplates: [
      'Poems on {concept}, {noun2}, and Return',
      'Essays from {place}',
      'Reflections on {kw1} and Everyday Wonder',
      'Selected Poems and Short Prose',
      'A Collection of {adj} {noun}',
    ],
  },
};

function pick<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

function normalizeKeyword(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 32);
  if (!cleaned) return '';
  if (/^[a-z]/.test(cleaned)) {
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  return cleaned;
}

function countTitleWords(title: string): number {
  const trimmed = title.trim();
  if (!trimmed) return 0;
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length > 1) return parts.length;
  const cjkChars = trimmed.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g);
  if (cjkChars && cjkChars.length > 0) return cjkChars.length;
  return 1;
}

function renderTemplate(
  template: string,
  lexicon: GenreLexicon,
  kw1?: string,
  kw2?: string
): string {
  const fallbackKw1 = kw1 || pick(lexicon.nouns);
  const fallbackKw2 = kw2 || pick(lexicon.secondNouns);
  const replaced = template
    .replace(/\{adj\}/g, () => pick(lexicon.adjectives))
    .replace(/\{noun\}/g, () => pick(lexicon.nouns))
    .replace(/\{noun2\}/g, () => pick(lexicon.secondNouns))
    .replace(/\{verb\}/g, () => pick(lexicon.verbs))
    .replace(/\{place\}/g, () => pick(lexicon.places))
    .replace(/\{concept\}/g, () => pick(lexicon.concepts))
    .replace(/\{kw1\}/g, () => fallbackKw1)
    .replace(/\{kw2\}/g, () => fallbackKw2);

  return replaced.replace(/\s+/g, ' ').trim();
}

function getTemplatesForStyle(
  lexicon: GenreLexicon,
  style: TitleLengthStyle,
  hasKeywords: boolean
): readonly string[] {
  if (hasKeywords) {
    if (style === 'minimal') return lexicon.keywordMinimalTemplates;
    if (style === 'classic') return lexicon.keywordClassicTemplates;
    return lexicon.keywordSentenceTemplates;
  }
  if (style === 'minimal') return lexicon.minimalTemplates;
  if (style === 'classic') return lexicon.classicTemplates;
  return lexicon.sentenceTemplates;
}

export function generateBookTitles(options: GenerateBookTitlesOptions): GeneratedBookTitle[] {
  const count = Math.max(1, Math.min(30, options.count ?? 10));
  const lexicon = GENRE_LEXICONS[options.genre];
  const normalizedKeywords = (options.keywords ?? [])
    .map(normalizeKeyword)
    .filter(Boolean)
    .slice(0, 2);

  const kw1 = normalizedKeywords[0];
  const kw2 = normalizedKeywords[1];
  const hasKeywords = Boolean(kw1);

  const stylesPool: TitleLengthStyle[] =
    options.lengthStyle === 'all'
      ? ['minimal', 'classic', 'classic', 'sentence', 'classic']
      : [options.lengthStyle];

  const seen = new Set<string>();
  const results: GeneratedBookTitle[] = [];
  const maxAttempts = count * 12;
  let attempts = 0;

  while (results.length < count && attempts < maxAttempts) {
    attempts += 1;
    const style =
      options.lengthStyle === 'all'
        ? stylesPool[results.length % stylesPool.length]
        : options.lengthStyle;

    // When keywords are entered, embed them in ~80% of results and keep ~20% pure genre inspiration
    const useKeywordTemplate = hasKeywords && (attempts <= count || randomInt(10) < 8);
    const pool = shuffle(getTemplatesForStyle(lexicon, style, useKeywordTemplate));
    const template = pool[0];

    const title = renderTemplate(template, lexicon, kw1, kw2);
    const dedupeKey = title.toLowerCase();
    if (!title || seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    const subtitle = options.includeSubtitle
      ? renderTemplate(pick(lexicon.subtitleTemplates), lexicon, kw1, kw2)
      : undefined;

    results.push({
      id: `${options.genre}-${Date.now()}-${results.length}-${randomInt(100000)}`,
      title,
      subtitle,
      genre: options.genre,
      lengthStyle: style,
      wordCount: countTitleWords(title),
    });
  }

  return results;
}

export function formatTitleLine(item: GeneratedBookTitle): string {
  return item.subtitle ? `${item.title}: ${item.subtitle}` : item.title;
}

export function formatTitlesAsTxt(items: readonly GeneratedBookTitle[]): string {
  return items.map((item, idx) => `${idx + 1}. ${formatTitleLine(item)}`).join('\n');
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function formatTitlesAsCsv(items: readonly GeneratedBookTitle[]): string {
  const header = ['Index', 'Title', 'Subtitle', 'Genre', 'LengthStyle', 'WordCount']
    .map(escapeCsvCell)
    .join(',');
  const rows = items.map((item, idx) =>
    [
      String(idx + 1),
      item.title,
      item.subtitle ?? '',
      item.genre,
      item.lengthStyle,
      String(item.wordCount),
    ]
      .map(escapeCsvCell)
      .join(',')
  );
  return `\uFEFF${[header, ...rows].join('\n')}`;
}
