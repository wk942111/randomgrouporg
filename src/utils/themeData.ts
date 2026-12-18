import { createPrivateHash } from '@/utils/privateHash';
import { randomInt, shuffle } from '@/utils/random';

export type ThemeCategory =
  | 'party'
  | 'gameJam'
  | 'photoArt'
  | 'presentation'
  | 'writing'
  | 'teamEvent';

export type ThemeFilter = 'all' | ThemeCategory;

export interface CoreThemeItem {
  id: string;
  category: ThemeCategory;
  title: string;
  spark: string;
}

export interface MoodEraItem {
  id: string;
  label: string;
  eraTag: string;
  toneHint: string;
}

export interface ColorPaletteItem {
  id: string;
  name: string;
  hexes: readonly [string, string, string, string];
}

export interface GeneratedTheme {
  uid: string;
  category: ThemeCategory;
  core: CoreThemeItem;
  mood: MoodEraItem;
  palette: ColorPaletteItem;
}

export interface LockState {
  core: boolean;
  mood: boolean;
  palette: boolean;
}

export interface SavedThemeRecord {
  uid: string;
  category: ThemeCategory;
  coreId: string;
  moodId: string;
  paletteId: string;
  coreTitle: string;
  coreSpark: string;
  moodLabel: string;
  moodEraTag: string;
  moodToneHint: string;
  paletteName: string;
  paletteHexes: readonly [string, string, string, string];
}

export const THEME_CATEGORIES: readonly ThemeCategory[] = [
  'party',
  'gameJam',
  'photoArt',
  'presentation',
  'writing',
  'teamEvent',
] as const;

export const MIN_BATCH_COUNT = 1;
export const MAX_BATCH_COUNT = 10;
export const MAX_FAVORITES = 30;
export const FAVORITES_STORAGE_KEY = 'randomgroup:randomThemeGenerator:favorites';

/** 6 大垂直场景 × 14 条原创核心主题 = 84 条核心主题库 */
export const CORE_THEMES: readonly CoreThemeItem[] = [
  // 1. Party & Costume (14)
  { id: 'pt-01', category: 'party', title: 'Midnight Masquerade Ball', spark: 'Velvet masks, candlelit mystery, and dramatic grand entrances.' },
  { id: 'pt-02', category: 'party', title: 'Retro 1980s Arcade Night', spark: 'High-score cabinets, cassette playlists, and windbreaker chic.' },
  { id: 'pt-03', category: 'party', title: 'Botanical Greenhouse Soirée', spark: 'Hanging ferns, floral mocktails, and sunlit glasshouse attire.' },
  { id: 'pt-04', category: 'party', title: 'Cosmic Disco Observatory', spark: 'Mirrorball constellations, metallic accents, and starry projections.' },
  { id: 'pt-05', category: 'party', title: 'Roaring Twenties Jazz Speakeasy', spark: 'Secret door passwords, swing playlists, and Art Deco silhouettes.' },
  { id: 'pt-06', category: 'party', title: 'Bioluminescent Reef Gala', spark: 'UV-reactive decor, oceanic shimmer, and translucent fabrics.' },
  { id: 'pt-07', category: 'party', title: 'Cozy Alpine Ski Chalet', spark: 'Knit sweaters, spiced cider bar, and fireside board games.' },
  { id: 'pt-08', category: 'party', title: 'Clockwork Steampunk Carnival', spark: 'Brass goggles, pocket watches, and Victorian fairground games.' },
  { id: 'pt-09', category: 'party', title: 'Celestial Tarot Lounge', spark: 'Gold moon banners, zodiac trivia, and starry velvet drapery.' },
  { id: 'pt-10', category: 'party', title: 'Parisian Midnight Cinema', spark: 'Striped breton tops, outdoor projector reels, and café pastries.' },
  { id: 'pt-11', category: 'party', title: 'Moroccan Lantern Courtyard', spark: 'Floor cushions, brass tea service, and patterned shadow lamps.' },
  { id: 'pt-12', category: 'party', title: 'Neon Street Market Night', spark: 'Paper lanterns, street-food tasting stations, and bold graphic tees.' },
  { id: 'pt-13', category: 'party', title: 'Vintage Big-Top Sideshow', spark: 'Striped canopies, popcorn carts, and playful ringmaster costumes.' },
  { id: 'pt-14', category: 'party', title: 'Tropical Tiki Twilight Luau', spark: 'Woven bamboo decor, citrus skewers, and sunset ukulele sets.' },

  // 2. Game Jam & Design (14)
  { id: 'gj-01', category: 'gameJam', title: 'Gravity Flips Every Ten Seconds', spark: 'Platforming puzzles built around rhythmic ceiling-to-floor shifts.' },
  { id: 'gj-02', category: 'gameJam', title: 'One Button Controls Two Worlds', spark: 'Dual-screen sync where every jump alters a parallel dimension.' },
  { id: 'gj-03', category: 'gameJam', title: 'You Are the Dungeon Architect', spark: 'Place traps and patrol routes to outsmart overconfident heroes.' },
  { id: 'gj-04', category: 'gameJam', title: 'Time Moves Only When You Speak', spark: 'Audio-driven tactics where silence freezes hazards in midair.' },
  { id: 'gj-05', category: 'gameJam', title: 'Shrinking Island Diplomacy', spark: 'Rising tides force rival factions to trade tiles or sink together.' },
  { id: 'gj-06', category: 'gameJam', title: 'Sound Waves Reveal the Maze', spark: 'Ping echoes to map pitch-black corridors without waking sentries.' },
  { id: 'gj-07', category: 'gameJam', title: 'Midnight Robot Repair Café', spark: 'Diagnose quirky circuit faults under a ticking shift clock.' },
  { id: 'gj-08', category: 'gameJam', title: 'Tiny Courier in a Giant Kitchen', spark: 'Grapple across steaming kettles and cutting boards before dinner.' },
  { id: 'gj-09', category: 'gameJam', title: 'Shadow Puppet Stealth Heist', spark: 'Slip between projected light cones on a shifting theater stage.' },
  { id: 'gj-10', category: 'gameJam', title: 'Last Orbital Seed Vault', spark: 'Balance solar power, hydroponics, and sudden meteor showers.' },
  { id: 'gj-11', category: 'gameJam', title: 'Endless Express Between Realms', spark: 'Rearrange train cars mid-journey to survive changing biomes.' },
  { id: 'gj-12', category: 'gameJam', title: 'Haunted Radio Frequency Tuner', spark: 'Lock onto fading signals to guide stranded hikers out of fog.' },
  { id: 'gj-13', category: 'gameJam', title: 'Mirror-World Physics Escape', spark: 'Push objects in reflection to unlock switches on the real side.' },
  { id: 'gj-14', category: 'gameJam', title: 'Symbiotic Creature Co-Op', spark: 'Swap traits with a companion organism to cross hostile terrain.' },

  // 3. Photography & Illustration (14)
  { id: 'pa-01', category: 'photoArt', title: 'Rain-Slicked Neon Reflections', spark: 'Puddle symmetry, bokeh signage, and late-night umbrellas.' },
  { id: 'pa-02', category: 'photoArt', title: 'Overgrown Glass Conservatory', spark: 'Shattered skylights reclaimed by wild vines and shafts of mist.' },
  { id: 'pa-03', category: 'photoArt', title: 'Golden Hour Steam & Silhouettes', spark: 'Backlit commuters, warm haze, and elongated rim-lit shadows.' },
  { id: 'pa-04', category: 'photoArt', title: 'Miniature Worlds in Daily Objects', spark: 'Macro scale scenes staged inside teacups, books, or camera lenses.' },
  { id: 'pa-05', category: 'photoArt', title: 'Brutalist Concrete & Wildflowers', spark: 'Sharp architectural lines softened by unexpected blooms.' },
  { id: 'pa-06', category: 'photoArt', title: 'Midnight Laundromat Portraits', spark: 'Spinning drum glow, fluorescent contrast, and quiet solitude.' },
  { id: 'pa-07', category: 'photoArt', title: 'Bioluminescent Tide Pools', spark: 'Long-exposure coastal glow framing rocky textures at dusk.' },
  { id: 'pa-08', category: 'photoArt', title: 'Floating Ceramic Still Life', spark: 'Balanced bowls, dramatic side light, and tactile glaze grain.' },
  { id: 'pa-09', category: 'photoArt', title: 'Foggy Harbor Lighthouse Geometry', spark: 'Minimal negative space, weathered pilings, and muted waves.' },
  { id: 'pa-10', category: 'photoArt', title: 'Chromatic Prism Shadow Play', spark: 'Refracted rainbow beams slicing across monochrome textures.' },
  { id: 'pa-11', category: 'photoArt', title: 'Forgotten Attic Clockwork', spark: 'Dust motes in narrow sunbeams over brass gears and blueprints.' },
  { id: 'pa-12', category: 'photoArt', title: 'Sculpted Monochromatic Dunes', spark: 'Wind-carved S-curves captured at low-angle sunrise contrast.' },
  { id: 'pa-13', category: 'photoArt', title: 'Urban Rooftop Stargazing', spark: 'City skyline glow meeting crisp night-sky constellations.' },
  { id: 'pa-14', category: 'photoArt', title: 'Chiaroscuro Botanical Anatomy', spark: 'Deep velvety shadows highlighting translucent petals and stems.' },

  // 4. Slides & Talks (14)
  { id: 'pr-01', category: 'presentation', title: 'Lessons from Unlikely Failures', spark: 'Candid post-mortems reframed into actionable team playbooks.' },
  { id: 'pr-02', category: 'presentation', title: 'Designing for the Year 2050', spark: 'Speculative scenarios grounded in today’s measurable trends.' },
  { id: 'pr-03', category: 'presentation', title: 'Hidden Systems Behind Everyday Tech', spark: 'Visual diagrams peeling back the invisible layers of daily tools.' },
  { id: 'pr-04', category: 'presentation', title: 'Minimalist Storytelling in 5 Minutes', spark: 'One bold visual per slide with crisp, distraction-free pacing.' },
  { id: 'pr-05', category: 'presentation', title: 'Cross-Disciplinary Innovation Lab', spark: 'Borrowing breakthroughs from biology, architecture, or music.' },
  { id: 'pr-06', category: 'presentation', title: 'Building Trust in Automated Workflows', spark: 'Transparent guardrails, audit trails, and human-in-the-loop UX.' },
  { id: 'pr-07', category: 'presentation', title: 'The Power of Creative Constraints', spark: 'How tighter budgets and narrower scopes spark bolder ideas.' },
  { id: 'pr-08', category: 'presentation', title: 'From Sketch to First Prototype', spark: 'Before-and-after artifacts showing real iteration milestones.' },
  { id: 'pr-09', category: 'presentation', title: 'Sustainable Habits at Team Scale', spark: 'Small weekly rituals that compound without causing burnout.' },
  { id: 'pr-10', category: 'presentation', title: 'Rethinking Async Collaboration', spark: 'Clear briefs, shorter meetings, and visual decision logs.' },
  { id: 'pr-11', category: 'presentation', title: 'Data Narratives Without Clutter', spark: 'Turning dense spreadsheets into one clear chart and takeaway.' },
  { id: 'pr-12', category: 'presentation', title: 'Strategic Pivots That Saved the Roadmap', spark: 'Spotting weak signals early and redirecting momentum cleanly.' },
  { id: 'pr-13', category: 'presentation', title: 'Human-Centered Micro-Interactions', spark: 'Tiny feedback details that transform routine software into delight.' },
  { id: 'pr-14', category: 'presentation', title: 'Turning Ambiguity into Clear Milestones', spark: 'A three-step discovery framework for messy early-stage briefs.' },

  // 5. Creative Writing (14)
  { id: 'wr-01', category: 'writing', title: 'The Last Lighthouse on a Dry Sea', spark: 'A keeper still lights the beacon for ships crossing salt flats.' },
  { id: 'wr-02', category: 'writing', title: 'Letters Delivered Ten Years Late', spark: 'A recovered mailbag reopens promises everyone thought settled.' },
  { id: 'wr-03', category: 'writing', title: 'A City Where Memories Are Currency', spark: 'Citizens trade joyful afternoons to pay for winter heat.' },
  { id: 'wr-04', category: 'writing', title: 'The Clockmaker Who Stole Midnight', spark: 'An entire harbor town gets stuck at 11:59 p.m. on New Year’s Eve.' },
  { id: 'wr-05', category: 'writing', title: 'Two Strangers on a Snowbound Sleeper', spark: 'A stalled mountain train forces an honest midnight confession.' },
  { id: 'wr-06', category: 'writing', title: 'Atlas of Disappearing Islands', spark: 'A cartographer races the tide to chart shores that vanish by dawn.' },
  { id: 'wr-07', category: 'writing', title: 'The Bakery of Forgotten Dreams', spark: 'Every morning loaf restores one lost childhood memory per bite.' },
  { id: 'wr-08', category: 'writing', title: 'Signals from an Uncharted Moon', spark: 'An amateur radio operator decodes lullabies broadcast from orbit.' },
  { id: 'wr-09', category: 'writing', title: 'Secrets Inside a Restored Violin', spark: 'A luthier uncovers a coded map glued beneath the soundboard.' },
  { id: 'wr-10', category: 'writing', title: 'The Night the River Froze Upward', spark: 'Ice spires rise into the clouds, forming bridges to a hidden market.' },
  { id: 'wr-11', category: 'writing', title: 'Archivist of Unfinished Novels', spark: 'Characters step out of abandoned drafts demanding a real ending.' },
  { id: 'wr-12', category: 'writing', title: 'Shadows That Detach at Dusk', spark: 'A town’s silhouettes wander off to fulfill unspoken wishes.' },
  { id: 'wr-13', category: 'writing', title: 'Botanical Garden Aboard a Starship', spark: 'A generational crew discovers a plant blooming toward Earth.' },
  { id: 'wr-14', category: 'writing', title: 'The Elevator with an Unlisted Floor', spark: 'Pressing two buttons at once opens onto a quiet 1950s lobby.' },

  // 6. Team Building & Events (14)
  { id: 'te-01', category: 'teamEvent', title: 'Global Street Food Cook-Off', spark: 'Cross-functional squads craft signature bites under a 45-minute clock.' },
  { id: 'te-02', category: 'teamEvent', title: 'Detective Mystery Escape Sprint', spark: 'Clue envelopes, cipher puzzles, and rapid group deduction.' },
  { id: 'te-03', category: 'teamEvent', title: 'Cardboard Boat Engineering Derby', spark: 'Design, tape, and test seaworthy vessels in friendly heats.' },
  { id: 'te-04', category: 'teamEvent', title: 'Retro Board Game Olympiad', spark: 'Rotating tabletop brackets mixing strategy, trivia, and speed.' },
  { id: 'te-05', category: 'teamEvent', title: 'Zero-Proof Mixology Lab', spark: 'Teams invent themed botanical mocktails and pitch their menu.' },
  { id: 'te-06', category: 'teamEvent', title: 'Collaborative Canvas Mural Relay', spark: 'Each small group paints one tile that joins into a unified mural.' },
  { id: 'te-07', category: 'teamEvent', title: 'Decades Trivia & Music Showdown', spark: 'Fast audio rounds and lightning buzzers across generations.' },
  { id: 'te-08', category: 'teamEvent', title: 'Urban Photo Scavenger Quest', spark: 'Neighborhood riddles solved with creative group snapshots.' },
  { id: 'te-09', category: 'teamEvent', title: 'Wild Invention Pitch Tank', spark: 'Build absurd household gadgets from craft supplies and pitch live.' },
  { id: 'te-10', category: 'teamEvent', title: 'Sixty-Minute Micro Film Festival', spark: 'Script, shoot, and premiere 90-second shorts with live awards.' },
  { id: 'te-11', category: 'teamEvent', title: 'Acoustic Campfire Unplugged', spark: 'Storytelling circles, s’mores bar, and relaxed team spotlights.' },
  { id: 'te-12', category: 'teamEvent', title: 'Brick Architecture Tower Challenge', spark: 'Build the tallest bridge or skyline with surprise mid-round rules.' },
  { id: 'te-13', category: 'teamEvent', title: 'Mystery Basket Snack Showdown', spark: 'Transform quirky pantry ingredients into plated tasting courses.' },
  { id: 'te-14', category: 'teamEvent', title: 'Community Green Eco-Blitz', spark: 'Park planting, trail clean-up, and celebratory picnic debrief.' },
] as const;

/** 24 条时代 / 氛围基调词表 */
export const MOOD_ERAS: readonly MoodEraItem[] = [
  { id: 'md-01', label: 'Cyberpunk Neon', eraTag: '2090s Future', toneHint: 'High-tech grit, wet asphalt glow, and electric accents.' },
  { id: 'md-02', label: 'Art Deco Glamour', eraTag: '1920s Jazz Age', toneHint: 'Geometric symmetry, gilded trim, and champagne elegance.' },
  { id: 'md-03', label: 'Cozy Solarpunk', eraTag: 'Eco-Futurism', toneHint: 'Sunlit greenery, warm timber, and optimistic clean craft.' },
  { id: 'md-04', label: 'Nordic Minimalism', eraTag: 'Contemporary', toneHint: 'Airy negative space, crisp lines, and calm restraint.' },
  { id: 'md-05', label: 'Retro Synthwave', eraTag: '1980s Nostalgia', toneHint: 'Horizon grids, analog VHS warmth, and magenta sunsets.' },
  { id: 'md-06', label: 'Victorian Steampunk', eraTag: '1890s Brass', toneHint: 'Riveted copper, parchment diagrams, and clockwork flair.' },
  { id: 'md-07', label: 'Lo-Fi Pastel Dream', eraTag: 'Soft Analog', toneHint: 'Gentle film grain, hazy sunlight, and nostalgic calm.' },
  { id: 'md-08', label: 'Film Noir Shadows', eraTag: '1940s Cinema', toneHint: 'Venetian blind stripes, crisp monochrome, and smoky intrigue.' },
  { id: 'md-09', label: 'Mediterranean Sun-Baked', eraTag: 'Coastal Vintage', toneHint: 'Limestone plaster, olive branches, and relaxed golden warmth.' },
  { id: 'md-10', label: 'Gothic Candlelight', eraTag: 'Dark Romantic', toneHint: 'Velvet drapes, ironwork silhouettes, and hushed drama.' },
  { id: 'md-11', label: 'Mid-Century Modern', eraTag: '1960s Design', toneHint: 'Tapered wood, playful atomic curves, and warm optimism.' },
  { id: 'md-12', label: 'Y2K Chrome Futurism', eraTag: 'Early 2000s', toneHint: 'Liquid silver gradients, translucent acrylic, and upbeat energy.' },
  { id: 'md-13', label: 'Wabi-Sabi Organic', eraTag: 'Timeless Craft', toneHint: 'Raw linen, hand-thrown clay, and serene imperfection.' },
  { id: 'md-14', label: 'Groovy Pop Art', eraTag: '1970s Bold', toneHint: 'Wavy typography, halftone dots, and unapologetic color play.' },
  { id: 'md-15', label: 'Bioluminescent Deep', eraTag: 'Ethereal Glow', toneHint: 'Inky midnight backdrops pierced by luminous cyan sparks.' },
  { id: 'md-16', label: 'Alpine Hygge Warmth', eraTag: 'Winter Cabin', toneHint: 'Wool textures, hearth amber, and welcoming stillness.' },
  { id: 'md-17', label: 'Brutalist Editorial', eraTag: 'Raw Modern', toneHint: 'Bold typographic grids, stark contrast, and utilitarian punch.' },
  { id: 'md-18', label: 'Storybook Watercolor', eraTag: 'Handcrafted', toneHint: 'Soft pigment washes, ink outlines, and gentle whimsy.' },
  { id: 'md-19', label: 'Desert Mirage Nomad', eraTag: 'Warm Earthy', toneHint: 'Sun-bleached textiles, ochre horizons, and open serenity.' },
  { id: 'md-20', label: 'Velvet Jazz Lounge', eraTag: 'Late-Night Luxe', toneHint: 'Low amber lighting, brass sheen, and intimate rhythm.' },
  { id: 'md-21', label: 'Cottagecore Meadow', eraTag: 'Pastoral Folk', toneHint: 'Pressed wildflowers, gingham cloth, and unhurried charm.' },
  { id: 'md-22', label: 'Bauhaus Geometric', eraTag: '1930s Modernist', toneHint: 'Primary circles, sharp diagonals, and functional clarity.' },
  { id: 'md-23', label: 'Celestial Starlight', eraTag: 'Mythic Astral', toneHint: 'Deep indigo skies, brass astrolabes, and silver constellations.' },
  { id: 'md-24', label: 'Crisp Studio Editorial', eraTag: 'Clean Magazine', toneHint: 'Balanced whitespace, subtle shadows, and sharp focus.' },
] as const;

/** 24 套主视觉色板（每套 4 个和谐 HEX 色码） */
export const COLOR_PALETTES: readonly ColorPaletteItem[] = [
  { id: 'cp-01', name: 'Electric Tokyo', hexes: ['#0F172A', '#EC4899', '#06B6D4', '#FACC15'] },
  { id: 'cp-02', name: 'Sunlit Terracotta', hexes: ['#2D1E17', '#C85A32', '#E8B86D', '#F4EDE2'] },
  { id: 'cp-03', name: 'Emerald Botanical', hexes: ['#0B2E26', '#15803D', '#86EFAC', '#F7FEE7'] },
  { id: 'cp-04', name: 'Gilded Art Deco', hexes: ['#111827', '#B45309', '#F59E0B', '#FEF3C7'] },
  { id: 'cp-05', name: 'Nordic Frost', hexes: ['#1E293B', '#64748B', '#BAE6FD', '#F8FAFC'] },
  { id: 'cp-06', name: 'Sunset Synthwave', hexes: ['#1E1B4B', '#9333EA', '#F43F5E', '#FB923C'] },
  { id: 'cp-07', name: 'Matcha & Linen', hexes: ['#292524', '#65A30D', '#D9F99D', '#FAF7F0'] },
  { id: 'cp-08', name: 'Midnight Indigo', hexes: ['#0A1128', '#1D4ED8', '#60A5FA', '#E0F2FE'] },
  { id: 'cp-09', name: 'Velvet Burgundy', hexes: ['#2A0A18', '#9F1239', '#FDA4AF', '#FFF1F2'] },
  { id: 'cp-10', name: 'Desert Ochre', hexes: ['#3B2618', '#D97706', '#FCD34D', '#FEF9C3'] },
  { id: 'cp-11', name: 'Mint Sorbet', hexes: ['#134E4A', '#14B8A6', '#99F6E4', '#F0FDFA'] },
  { id: 'cp-12', name: 'Monochrome Ink', hexes: ['#09090B', '#3F3F46', '#A1A1AA', '#F4F4F5'] },
  { id: 'cp-13', name: 'Lavender Fog', hexes: ['#2E1065', '#7C3AED', '#C4B5FD', '#F5F3FF'] },
  { id: 'cp-14', name: 'Coral Reef', hexes: ['#164E63', '#0891B2', '#FB7185', '#FFE4E6'] },
  { id: 'cp-15', name: 'Copper Industrial', hexes: ['#1C1917', '#9A3412', '#EA580C', '#FED7AA'] },
  { id: 'cp-16', name: 'Pastel Peach', hexes: ['#431407', '#F97316', '#FDBA74', '#FFF7ED'] },
  { id: 'cp-17', name: 'Deep Sea Glow', hexes: ['#042F2E', '#0D9488', '#22D3EE', '#A5F3FC'] },
  { id: 'cp-18', name: 'Vintage Cinema', hexes: ['#18181B', '#991B1B', '#EAB308', '#FEF08A'] },
  { id: 'cp-19', name: 'Sage & Clay', hexes: ['#1F2937', '#4D7C0F', '#D6D3D1', '#F5F5F4'] },
  { id: 'cp-20', name: 'Royal Amethyst', hexes: ['#1E1038', '#6D28D9', '#E879F9', '#FAE8FF'] },
  { id: 'cp-21', name: 'Bauhaus Primary', hexes: ['#111827', '#DC2626', '#2563EB', '#FACC15'] },
  { id: 'cp-22', name: 'Autumn Maple', hexes: ['#3F1D1D', '#B91C1C', '#F59E0B', '#FEF3C7'] },
  { id: 'cp-23', name: 'Cloudy Sky', hexes: ['#1E3A5F', '#3B82F6', '#93C5FD', '#EFF6FF'] },
  { id: 'cp-24', name: 'Tropical Lagoon', hexes: ['#064E3B', '#10B981', '#F59E0B', '#FEFCE8'] },
] as const;

export const TOTAL_COMBINATIONS = CORE_THEMES.length * MOOD_ERAS.length * COLOR_PALETTES.length;

const CORE_BY_ID = new Map(CORE_THEMES.map((item) => [item.id, item]));
const MOOD_BY_ID = new Map(MOOD_ERAS.map((item) => [item.id, item]));
const PALETTE_BY_ID = new Map(COLOR_PALETTES.map((item) => [item.id, item]));

export function getCorePool(filter: ThemeFilter): readonly CoreThemeItem[] {
  if (filter === 'all') return CORE_THEMES;
  return CORE_THEMES.filter((item) => item.category === filter);
}

export function makeThemeUid(coreId: string, moodId: string, paletteId: string): string {
  return `${coreId}__${moodId}__${paletteId}`;
}

export function createInitialTheme(): GeneratedTheme {
  const core = CORE_THEMES[0];
  const mood = MOOD_ERAS[1];
  const palette = COLOR_PALETTES[3];
  return {
    uid: makeThemeUid(core.id, mood.id, palette.id),
    category: core.category,
    core,
    mood,
    palette,
  };
}

/**
 * 三维锁定无重复抽样引擎：
 * 基于 Web Crypto Fisher-Yates 洗牌对未锁定维度进行无放回独立抽样，
 * 保证单次 1–10 条结果在未锁定维度上零重复。
 */
export function generateThemeBatch(options: {
  filter: ThemeFilter;
  count: number;
  locks: LockState;
  anchor?: GeneratedTheme | null;
}): GeneratedTheme[] {
  const safeCount = Math.max(MIN_BATCH_COUNT, Math.min(MAX_BATCH_COUNT, Math.floor(options.count)));
  const corePool = getCorePool(options.filter);

  const validAnchorCore =
    options.locks.core &&
    options.anchor &&
    (options.filter === 'all' || options.anchor.core.category === options.filter)
      ? options.anchor.core
      : null;
  const lockedMood = options.locks.mood && options.anchor ? options.anchor.mood : null;
  const lockedPalette = options.locks.palette && options.anchor ? options.anchor.palette : null;

  // 若三栏全部锁定，只返回当前锁定项 1 条，避免产生完全相同的重复行
  if (validAnchorCore && lockedMood && lockedPalette) {
    return [
      {
        uid: makeThemeUid(validAnchorCore.id, lockedMood.id, lockedPalette.id),
        category: validAnchorCore.category,
        core: validAnchorCore,
        mood: lockedMood,
        palette: lockedPalette,
      },
    ];
  }

  const shuffledCores = validAnchorCore ? [] : shuffle(corePool);
  const shuffledMoods = lockedMood ? [] : shuffle(MOOD_ERAS);
  const shuffledPalettes = lockedPalette ? [] : shuffle(COLOR_PALETTES);

  const results: GeneratedTheme[] = [];
  for (let i = 0; i < safeCount; i++) {
    const core = validAnchorCore ?? shuffledCores[i % shuffledCores.length];
    const mood = lockedMood ?? shuffledMoods[i % shuffledMoods.length];
    const palette = lockedPalette ?? shuffledPalettes[i % shuffledPalettes.length];
    results.push({
      uid: makeThemeUid(core.id, mood.id, palette.id),
      category: core.category,
      core,
      mood,
      palette,
    });
  }
  return results;
}

/** 仅重摇单个未锁定维度（尽量避开当前值） */
export function rerollSingleDimension(
  theme: GeneratedTheme,
  dimension: 'core' | 'mood' | 'palette',
  filter: ThemeFilter
): GeneratedTheme {
  if (dimension === 'core') {
    const pool = getCorePool(filter).filter((item) => item.id !== theme.core.id);
    const source = pool.length > 0 ? pool : getCorePool(filter);
    const nextCore = source[randomInt(source.length)];
    return {
      ...theme,
      uid: makeThemeUid(nextCore.id, theme.mood.id, theme.palette.id),
      category: nextCore.category,
      core: nextCore,
    };
  }
  if (dimension === 'mood') {
    const pool = MOOD_ERAS.filter((item) => item.id !== theme.mood.id);
    const nextMood = pool[randomInt(pool.length)];
    return {
      ...theme,
      uid: makeThemeUid(theme.core.id, nextMood.id, theme.palette.id),
      mood: nextMood,
    };
  }
  const pool = COLOR_PALETTES.filter((item) => item.id !== theme.palette.id);
  const nextPalette = pool[randomInt(pool.length)];
  return {
    ...theme,
    uid: makeThemeUid(theme.core.id, theme.mood.id, nextPalette.id),
    palette: nextPalette,
  };
}

export function toSavedRecord(theme: GeneratedTheme): SavedThemeRecord {
  return {
    uid: theme.uid,
    category: theme.category,
    coreId: theme.core.id,
    moodId: theme.mood.id,
    paletteId: theme.palette.id,
    coreTitle: theme.core.title,
    coreSpark: theme.core.spark,
    moodLabel: theme.mood.label,
    moodEraTag: theme.mood.eraTag,
    moodToneHint: theme.mood.toneHint,
    paletteName: theme.palette.name,
    paletteHexes: theme.palette.hexes,
  };
}

export function fromSavedRecord(record: SavedThemeRecord): GeneratedTheme | null {
  const core = CORE_BY_ID.get(record.coreId);
  const mood = MOOD_BY_ID.get(record.moodId);
  const palette = PALETTE_BY_ID.get(record.paletteId);
  if (!core || !mood || !palette) return null;
  return {
    uid: makeThemeUid(core.id, mood.id, palette.id),
    category: core.category,
    core,
    mood,
    palette,
  };
}

/** 隐私 Hash 分享链接：#theme=<base36长度>.<base64url紧凑载荷> */
const HASH_PREFIX = '#theme=';
const MAX_PAYLOAD_LENGTH = 2048;

export const themeShareHash = createPrivateHash(HASH_PREFIX, 'randomThemeShare');

export interface SharedThemeState {
  filter: ThemeFilter;
  count: number;
  locks: LockState;
  themes: GeneratedTheme[];
}

const VALID_FILTERS = new Set<string>(['all', ...THEME_CATEGORIES]);

export function encodeThemeShareToken(state: SharedThemeState): string | null {
  if (state.themes.length === 0) return null;
  const compact = {
    f: state.filter,
    n: Math.max(MIN_BATCH_COUNT, Math.min(MAX_BATCH_COUNT, state.count)),
    l: [state.locks.core ? 1 : 0, state.locks.mood ? 1 : 0, state.locks.palette ? 1 : 0],
    t: state.themes.slice(0, MAX_BATCH_COUNT).map((item) => [item.core.id, item.mood.id, item.palette.id]),
  };
  try {
    const json = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(json);
    if (bytes.length > MAX_PAYLOAD_LENGTH) return null;
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    const payload = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    if (payload.length > MAX_PAYLOAD_LENGTH) return null;
    return `${payload.length.toString(36)}.${payload}`;
  } catch {
    return null;
  }
}

export function decodeThemeShareToken(token: string): SharedThemeState | null {
  const match = /^([0-9a-z]{1,4})\.([A-Za-z0-9_-]+)/.exec(token.slice(0, MAX_PAYLOAD_LENGTH + 32));
  if (!match) return null;
  const length = parseInt(match[1], 36);
  if (length < 2 || length > MAX_PAYLOAD_LENGTH || match[2].length < length) return null;

  try {
    const base64 = match[2].slice(0, length).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64.padEnd(Math.ceil(length / 4) * 4, '='));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) as {
      f?: unknown;
      n?: unknown;
      l?: unknown;
      t?: unknown;
    };

    const filter: ThemeFilter =
      typeof parsed.f === 'string' && VALID_FILTERS.has(parsed.f) ? (parsed.f as ThemeFilter) : 'all';
    const rawCount = typeof parsed.n === 'number' && Number.isFinite(parsed.n) ? Math.floor(parsed.n) : 1;
    const count = Math.max(MIN_BATCH_COUNT, Math.min(MAX_BATCH_COUNT, rawCount));
    const lockArr = Array.isArray(parsed.l) ? parsed.l : [0, 0, 0];
    const locks: LockState = {
      core: lockArr[0] === 1,
      mood: lockArr[1] === 1,
      palette: lockArr[2] === 1,
    };

    if (!Array.isArray(parsed.t)) return null;
    const themes: GeneratedTheme[] = [];
    for (const entry of parsed.t.slice(0, MAX_BATCH_COUNT)) {
      if (!Array.isArray(entry) || entry.length !== 3) continue;
      const core = typeof entry[0] === 'string' ? CORE_BY_ID.get(entry[0]) : undefined;
      const mood = typeof entry[1] === 'string' ? MOOD_BY_ID.get(entry[1]) : undefined;
      const palette = typeof entry[2] === 'string' ? PALETTE_BY_ID.get(entry[2]) : undefined;
      if (core && mood && palette) {
        themes.push({
          uid: makeThemeUid(core.id, mood.id, palette.id),
          category: core.category,
          core,
          mood,
          palette,
        });
      }
    }
    if (themes.length === 0) return null;
    return { filter, count, locks, themes };
  } catch {
    return null;
  }
}

export function buildThemeShareUrl(token: string): string {
  return `${window.location.origin}${window.location.pathname}${HASH_PREFIX}${token}`;
}
