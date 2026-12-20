import { randomInt } from '@/utils/random';

export type HairLength = 'ultraShort' | 'short' | 'medium' | 'long' | 'extraLong';
export type HairTextureType = 'type1' | 'type2' | 'type3' | 'type4';
export type HairTextureSubtype =
  | '1A'
  | '1B'
  | '1C'
  | '2A'
  | '2B'
  | '2C'
  | '3A'
  | '3B'
  | '3C'
  | '4A'
  | '4B'
  | '4C';
export type HairStructure = 'layered' | 'braided' | 'updo' | 'bangsCombo';
export type HairStyleVibe = 'classic' | 'streetwear' | 'retro' | 'fantasy';
export type HairColorCategory = 'natural' | 'highlighted' | 'fantasy';

export type FilterValue<T extends string> = 'all' | T;

export interface HairstyleCut {
  id: string;
  name: string;
  length: HairLength;
  textures: readonly HairTextureType[];
  structure: HairStructure;
  vibes: readonly HairStyleVibe[];
  compatibleBangs?: readonly string[];
  silhouetteNote: string;
}

export interface BangsOption {
  id: string;
  name: string;
  compatibleLengths: readonly HairLength[];
  note: string;
}

export interface HairColorPalette {
  id: string;
  name: string;
  category: HairColorCategory;
  swatches: readonly string[];
  finish: string;
}

export interface HairAccessory {
  id: string;
  name: string;
  vibes: readonly HairStyleVibe[];
  note: string;
}

export interface HairstyleFilters {
  length: FilterValue<HairLength>;
  texture: FilterValue<HairTextureType>;
  structure: FilterValue<HairStructure>;
  vibe: FilterValue<HairStyleVibe>;
  colorCategory: FilterValue<HairColorCategory>;
}

export interface SlotLocks {
  cut: boolean;
  bangs: boolean;
  color: boolean;
  accessory: boolean;
}

export interface GeneratedHairstyleLook {
  id: string;
  cut: HairstyleCut;
  textureType: HairTextureType;
  textureSubtype: HairTextureSubtype;
  bangs: BangsOption;
  color: HairColorPalette;
  accessory: HairAccessory;
  relaxedFilter: boolean;
  createdAt: number;
}

export const TEXTURE_SUBTYPES_BY_TYPE: Record<HairTextureType, readonly HairTextureSubtype[]> = {
  type1: ['1A', '1B', '1C'],
  type2: ['2A', '2B', '2C'],
  type3: ['3A', '3B', '3C'],
  type4: ['4A', '4B', '4C'],
};

export const HAIR_LENGTHS: readonly HairLength[] = [
  'ultraShort',
  'short',
  'medium',
  'long',
  'extraLong',
];

export const HAIR_TEXTURE_TYPES: readonly HairTextureType[] = [
  'type1',
  'type2',
  'type3',
  'type4',
];

export const HAIR_STRUCTURES: readonly HairStructure[] = [
  'layered',
  'braided',
  'updo',
  'bangsCombo',
];

export const HAIR_VIBES: readonly HairStyleVibe[] = [
  'classic',
  'streetwear',
  'retro',
  'fantasy',
];

export const HAIR_COLOR_CATEGORIES: readonly HairColorCategory[] = [
  'natural',
  'highlighted',
  'fantasy',
];

/** 18 种刘海与分缝样式，含发长兼容规则 */
export const BANGS_STYLES: readonly BangsOption[] = [
  {
    id: 'no-bangs',
    name: 'No Bangs (Open Forehead)',
    compatibleLengths: ['ultraShort', 'short', 'medium', 'long', 'extraLong'],
    note: 'Clean open brow silhouette highlighting cheekbones',
  },
  {
    id: 'curtain-bangs',
    name: 'Curtain Bangs',
    compatibleLengths: ['short', 'medium', 'long', 'extraLong'],
    note: 'Center-parted soft swoops framing the temples',
  },
  {
    id: 'wispy-air',
    name: 'Wispy Air Bangs',
    compatibleLengths: ['short', 'medium', 'long', 'extraLong'],
    note: 'Feathered translucent brow strands with airy spacing',
  },
  {
    id: 'blunt-full',
    name: 'Blunt Full Fringe',
    compatibleLengths: ['short', 'medium', 'long', 'extraLong'],
    note: 'Sharp horizontal line sitting just above the eyebrows',
  },
  {
    id: 'side-swept',
    name: 'Side-Swept Bangs',
    compatibleLengths: ['short', 'medium', 'long', 'extraLong'],
    note: 'Diagonal fringe grazing one brow for soft asymmetry',
  },
  {
    id: 'micro-baby',
    name: 'Micro Baby Bangs',
    compatibleLengths: ['ultraShort', 'short', 'medium', 'long', 'extraLong'],
    note: 'High cropped fringe mid-forehead for editorial edge',
  },
  {
    id: 'bottleneck',
    name: 'Bottleneck Bangs',
    compatibleLengths: ['short', 'medium', 'long', 'extraLong'],
    note: 'Shorter center pieces tapering into cheekbone layers',
  },
  {
    id: 'hime-locks',
    name: 'Hime Cheek-Length Locks',
    compatibleLengths: ['medium', 'long', 'extraLong'],
    note: 'Blunt jaw-grazing side locks paired with straight fringe',
  },
  {
    id: 'curly-fringe',
    name: 'Curly Cloud Fringe',
    compatibleLengths: ['short', 'medium', 'long', 'extraLong'],
    note: 'Springy ringlets or coils cascading over the brow',
  },
  {
    id: 'middle-part',
    name: 'Crisp Middle Part',
    compatibleLengths: ['short', 'medium', 'long', 'extraLong'],
    note: 'Balanced 50/50 split emphasizing symmetry',
  },
  {
    id: 'deep-side',
    name: 'Deep Side Part',
    compatibleLengths: ['short', 'medium', 'long', 'extraLong'],
    note: 'Dramatic off-center sweep adding instant crown lift',
  },
  {
    id: 'anime-ahoge',
    name: 'Face-Framing Strands & Ahoge',
    compatibleLengths: ['short', 'medium', 'long', 'extraLong'],
    note: 'Expressive stray crown tuft with tapered cheek strands',
  },
  {
    id: 'asym-long',
    name: 'Asymmetrical Eye-Skimming Fringe',
    compatibleLengths: ['short', 'medium', 'long', 'extraLong'],
    note: 'Long diagonal fringe partially veiling one eye',
  },
  {
    id: 'arched-vintage',
    name: 'Arched Bettie Fringe',
    compatibleLengths: ['short', 'medium', 'long', 'extraLong'],
    note: 'Curved U-shaped retro fringe framing the brow arch',
  },
  {
    id: 'choppy-shag',
    name: 'Choppy Razor Fringe',
    compatibleLengths: ['ultraShort', 'short', 'medium', 'long', 'extraLong'],
    note: 'Piecey point-cut fringe with raw rock-inspired texture',
  },
  {
    id: 'feathered-swoop',
    name: '70s Feathered Swoop',
    compatibleLengths: ['short', 'medium', 'long', 'extraLong'],
    note: 'Flipped outward cheek wings with voluminous bounce',
  },
  {
    id: 'slicked-back',
    name: 'Slicked-Back Hairline',
    compatibleLengths: ['ultraShort', 'short', 'medium', 'long', 'extraLong'],
    note: 'Brushed-off hairline with sculpted lift or glossy finish',
  },
  {
    id: 'braided-tendrils',
    name: 'Braided Accent Front Strands',
    compatibleLengths: ['medium', 'long', 'extraLong'],
    note: 'Two slim face-framing micro braids flanking the brow',
  },
];

/** 28 套自然色 / 挑染 / 幻想色发色色板（精准 HEX 色块） */
export const HAIR_COLOR_PALETTES: readonly HairColorPalette[] = [
  // Natural (10)
  {
    id: 'jet-raven',
    name: 'Raven Jet Black',
    category: 'natural',
    swatches: ['#121318', '#252834', '#3E4356'],
    finish: 'Mirror-gloss obsidian black with cool blue-slate sheen',
  },
  {
    id: 'espresso-roast',
    name: 'Deep Espresso Brown',
    category: 'natural',
    swatches: ['#2B1B15', '#472E23', '#6A4738'],
    finish: 'Rich roasted coffee brunette with soft satin warmth',
  },
  {
    id: 'chestnut-warm',
    name: 'Warm Chestnut',
    category: 'natural',
    swatches: ['#4D2A1E', '#75422E', '#9F6245'],
    finish: 'Classic sunlit chestnut with subtle mahogany undertones',
  },
  {
    id: 'ash-taupe',
    name: 'Cool Ash Brown',
    category: 'natural',
    swatches: ['#4A433D', '#6D645B', '#968B7F'],
    finish: 'Muted smoky mushroom brunette with matte depth',
  },
  {
    id: 'honey-bronde',
    name: 'Honey Bronde',
    category: 'natural',
    swatches: ['#8A6238', '#B8894F', '#DFB578'],
    finish: 'Golden-beige blend bridging soft brown and warm blonde',
  },
  {
    id: 'nordic-flax',
    name: 'Nordic Flaxen Blonde',
    category: 'natural',
    swatches: ['#BFA579', '#DEC79D', '#F2E3C4'],
    finish: 'Pale wheat blonde with cool sunlit highlights',
  },
  {
    id: 'copper-ginger',
    name: 'Natural Copper Ginger',
    category: 'natural',
    swatches: ['#8F3B1B', '#C2592B', '#E3834E'],
    finish: 'Vibrant autumn ginger glowing warm under rim light',
  },
  {
    id: 'auburn-velvet',
    name: 'Velvet Auburn',
    category: 'natural',
    swatches: ['#4F1E1A', '#7A3027', '#A84B3C'],
    finish: 'Deep reddish-brown blend with grounded natural warmth',
  },
  {
    id: 'salt-pepper',
    name: 'Salt & Pepper Silver',
    category: 'natural',
    swatches: ['#36383E', '#7A7E88', '#D3D6DD'],
    finish: 'Distinguished charcoal base streaked with natural silver',
  },
  {
    id: 'warm-cocoa',
    name: 'Soft Cocoa Brunette',
    category: 'natural',
    swatches: ['#3A261E', '#5D3F33', '#876251'],
    finish: 'Neutral mid-brown with balanced everyday sheen',
  },
  // Highlighted / Multi-tone (9)
  {
    id: 'caramel-balayage',
    name: 'Caramel Balayage',
    category: 'highlighted',
    swatches: ['#382218', '#8F5A34', '#D9A56C'],
    finish: 'Dark chocolate roots melting into painted caramel ribbons',
  },
  {
    id: 'platinum-money-piece',
    name: 'Espresso + Platinum Money Piece',
    category: 'highlighted',
    swatches: ['#231B19', '#5A4942', '#EFECE6'],
    finish: 'High-contrast bright platinum strands framing the face',
  },
  {
    id: 'cherry-underlights',
    name: 'Obsidian + Cherry Underlights',
    category: 'highlighted',
    swatches: ['#18161C', '#7F152B', '#D9264B'],
    finish: 'Stealth ruby under-layer peeking through dark outer strands',
  },
  {
    id: 'ash-silver-ombre',
    name: 'Smoky Charcoal to Silver Ombre',
    category: 'highlighted',
    swatches: ['#23262E', '#6B7280', '#D9DEE7'],
    finish: 'Shadowed graphite root fading into icy metallic tips',
  },
  {
    id: 'sun-kissed-babylights',
    name: 'Sun-Kissed Golden Babylights',
    category: 'highlighted',
    swatches: ['#6B4A2E', '#B58952', '#F3D9A4'],
    finish: 'Ultra-fine woven sunlit strands mimicking coastal glare',
  },
  {
    id: 'skunk-stripe-amber',
    name: 'Jet Black + Amber Chunky Streaks',
    category: 'highlighted',
    swatches: ['#151517', '#C96F28', '#F2B252'],
    finish: 'Y2K-inspired bold warm-amber panels over jet black',
  },
  {
    id: 'rose-gold-melt',
    name: 'Champagne to Rose Gold Melt',
    category: 'highlighted',
    swatches: ['#A87D6B', '#D99B8C', '#F2C5BB'],
    finish: 'Soft blush-gold gradient shimmering across wavy ends',
  },
  {
    id: 'split-dye-monochrome',
    name: 'Half-and-Half Split Monochrome',
    category: 'highlighted',
    swatches: ['#141519', '#9CA3AF', '#F4F5F7'],
    finish: 'Graphic 50/50 ink-black and snow-platinum split dye',
  },
  {
    id: 'teal-dip-dye',
    name: 'Midnight Brown + Teal Dip Dye',
    category: 'highlighted',
    swatches: ['#261D1B', '#0F6B73', '#2CC5C9'],
    finish: 'Deep brunette body dipped into electric lagoon tips',
  },
  // Fantasy (9)
  {
    id: 'sakura-quartz',
    name: 'Sakura Rose Quartz',
    category: 'fantasy',
    swatches: ['#D97A9E', '#F2A9C3', '#FCE0EB'],
    finish: 'Dreamy pastel blossom pink with pearl highlight bands',
  },
  {
    id: 'moonlight-lavender',
    name: 'Moonlight Lavender Mist',
    category: 'fantasy',
    swatches: ['#6B5CA5', '#A594DC', '#DDD4F7'],
    finish: 'Ethereal lilac-violet gradient suited for fantasy OCs',
  },
  {
    id: 'cyber-cobalt',
    name: 'Cyber Electric Cobalt',
    category: 'fantasy',
    swatches: ['#152B69', '#2558D4', '#5CA4FF'],
    finish: 'Saturated midnight-to-neon cobalt with crisp anime speculars',
  },
  {
    id: 'mint-matcha',
    name: 'Frosted Mint & Matcha',
    category: 'fantasy',
    swatches: ['#2D6B59', '#67B89B', '#BCEBD7'],
    finish: 'Cool botanical seafoam fading into luminous mint tips',
  },
  {
    id: 'phoenix-crimson',
    name: 'Phoenix Crimson Flame',
    category: 'fantasy',
    swatches: ['#69121B', '#C4232E', '#FF6B3D'],
    finish: 'Fiery ruby base igniting into tangerine-ember ends',
  },
  {
    id: 'starlight-white',
    name: 'Starlight Alabaster White',
    category: 'fantasy',
    swatches: ['#CBD5E1', '#E7EEF7', '#FAFBFD'],
    finish: 'Pure translucent snow white with cool ice-blue shadows',
  },
  {
    id: 'aurora-prism',
    name: 'Aurora Violet-Cyan Prism',
    category: 'fantasy',
    swatches: ['#5B37B7', '#2D9CDB', '#6EE7B7'],
    finish: 'Iridescent northern-lights blend across layered strands',
  },
  {
    id: 'neon-lime-shadow',
    name: 'Shadow Root + Neon Acid Lime',
    category: 'fantasy',
    swatches: ['#1C1F1A', '#76C926', '#C8F552'],
    finish: 'Streetwear dark root bursting into hyper-vivid chartreuse',
  },
  {
    id: 'sunset-peach',
    name: 'Solar Peach & Apricot',
    category: 'fantasy',
    swatches: ['#D96B52', '#F49D78', '#FFD2B8'],
    finish: 'Warm sherbet coral-peach glowing with soft pastel warmth',
  },
];

/** 24 种发饰与造型细节 */
export const HAIR_ACCESSORIES: readonly HairAccessory[] = [
  {
    id: 'none',
    name: 'No Accessory (Clean Silhouette)',
    vibes: ['classic', 'streetwear', 'retro', 'fantasy'],
    note: 'Lets the natural cut geometry and texture lead',
  },
  {
    id: 'tortoise-claw',
    name: 'Tortoiseshell Claw Clip',
    vibes: ['classic', 'retro'],
    note: 'Effortless half-up or twisted crown grip',
  },
  {
    id: 'satin-ribbon',
    name: 'Satin Ribbon Bow',
    vibes: ['classic', 'retro', 'fantasy'],
    note: 'Long trailing bow tied at the crown or ponytail base',
  },
  {
    id: 'metal-cuffs',
    name: 'Metallic Braid Cuff Rings',
    vibes: ['streetwear', 'fantasy'],
    note: 'Clustered silver or gold rings spaced along strands',
  },
  {
    id: 'pearl-pins',
    name: 'Minimalist Pearl Hairpins',
    vibes: ['classic', 'retro'],
    note: 'Delicate pearl-studded pins tucked behind one ear',
  },
  {
    id: 'velvet-scrunchie',
    name: 'Oversized Velvet Scrunchie',
    vibes: ['classic', 'retro', 'streetwear'],
    note: 'Soft plush volume wrapped around a bun or pony',
  },
  {
    id: 'sport-headband',
    name: 'Wide Stretch Headband',
    vibes: ['streetwear', 'retro'],
    note: 'Pushes front volume back with sleek athletic framing',
  },
  {
    id: 'silk-scarf',
    name: 'Patterned Vintage Silk Scarf',
    vibes: ['retro', 'classic'],
    note: 'Folded neckerchief knotted beneath the nape or braided in',
  },
  {
    id: 'star-clips',
    name: 'Star & Crescent Snap Clips',
    vibes: ['streetwear', 'fantasy'],
    note: 'Asymmetric celestial clips pinned along temple layers',
  },
  {
    id: 'kanzashi-stick',
    name: 'Carved Wooden Hair Stick',
    vibes: ['classic', 'retro', 'fantasy'],
    note: 'Diagonal pin anchoring a twisted chignon with tassel charm',
  },
  {
    id: 'ribbed-beanie',
    name: 'Cuffed Fisherman Beanie',
    vibes: ['streetwear', 'classic'],
    note: 'Low-profile knit crown with fringe peeking underneath',
  },
  {
    id: 'chain-pin',
    name: 'Fine Chain Hair-to-Ear Clip',
    vibes: ['streetwear', 'fantasy'],
    note: 'Draped metallic chain linking temple hair to cuff',
  },
  {
    id: 'floral-vine',
    name: 'Botanical Vine & Blossom Wreath',
    vibes: ['fantasy', 'retro'],
    note: 'Woven petals and small leaves resting along the crown',
  },
  {
    id: 'geo-barrette',
    name: 'Brushed Metal Geometric Barrette',
    vibes: ['classic', 'streetwear'],
    note: 'Architectural sleek clasp holding a deep side sweep',
  },
  {
    id: 'thread-wraps',
    name: 'Woven Accent Thread Wraps',
    vibes: ['streetwear', 'fantasy'],
    note: 'Contrasting colored cords spiraled around two narrow locks',
  },
  {
    id: 'cat-ear-clips',
    name: 'Stylized Mini Ear Clips',
    vibes: ['fantasy', 'streetwear'],
    note: 'Playful twin silhouette accents perched near the crown',
  },
  {
    id: 'leather-wrap',
    name: 'Structured Leather Headwrap',
    vibes: ['streetwear', 'fantasy'],
    note: 'Crisp matte band creating bold fantasy or techwear framing',
  },
  {
    id: 'gold-comb',
    name: 'Filigree Gold Side Comb',
    vibes: ['retro', 'fantasy', 'classic'],
    note: 'Ornate curved comb securing a swept side wave',
  },
  {
    id: 'chunky-clips',
    name: 'Y2K Chunky Color Snap Clips',
    vibes: ['streetwear', 'retro'],
    note: 'Stacked glossy clips aligned above the temple',
  },
  {
    id: 'mesh-ties',
    name: 'Sheer Organza Ribbon Ties',
    vibes: ['fantasy', 'classic'],
    note: 'Translucent airy bows knotted along twin braids or tails',
  },
  {
    id: 'beaded-ends',
    name: 'Translucent & Wooden Braid Beads',
    vibes: ['classic', 'streetwear', 'retro'],
    note: 'Rhythmic clusters of glossy beads weighing down braided ends',
  },
  {
    id: 'aviator-goggles',
    name: 'Steampunk / Aviator Crown Goggles',
    vibes: ['fantasy', 'streetwear'],
    note: 'Iconic adventure-character prop resting above the brow',
  },
  {
    id: 'padded-headband',
    name: 'Padded Velvet Crown Headband',
    vibes: ['classic', 'retro'],
    note: 'Sculpted raised silhouette adding regal height',
  },
  {
    id: 'crystal-pins',
    name: 'Scattered Starlight Crystal Pins',
    vibes: ['fantasy', 'classic'],
    note: 'Tiny faceted gems catching specular light across waves',
  },
];

/**
 * 128 款经典与潮流发型方案：
 * 覆盖 5 档发长 × 4 档发质卷度（Type 1–4）× 4 大造型结构 × 4 类风格倾向。
 */
export const HAIRSTYLES: readonly HairstyleCut[] = [
  // === ULTRA SHORT (22) ===
  {
    id: 'induction-buzz',
    name: 'Clean Buzz Cut',
    length: 'ultraShort',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'layered',
    vibes: ['classic', 'streetwear'],
    compatibleBangs: ['no-bangs'],
    silhouetteNote: 'Minimalist uniform close-cropped contour spotlighting facial bone structure',
  },
  {
    id: 'high-skin-fade-buzz',
    name: 'High Skin-Fade Buzz',
    length: 'ultraShort',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'layered',
    vibes: ['streetwear', 'classic'],
    compatibleBangs: ['no-bangs'],
    silhouetteNote: 'Razor-sharp temple gradient fading into crisp velvet crown density',
  },
  {
    id: 'wave-360-taper',
    name: '360 Waves with Low Taper',
    length: 'ultraShort',
    textures: ['type3', 'type4'],
    structure: 'layered',
    vibes: ['classic', 'streetwear'],
    compatibleBangs: ['no-bangs'],
    silhouetteNote: 'Brushed ripple patterns radiating cleanly from the crown with lined-up edges',
  },
  {
    id: 'classic-crew-cut',
    name: 'Classic Tapered Crew Cut',
    length: 'ultraShort',
    textures: ['type1', 'type2', 'type3'],
    structure: 'layered',
    vibes: ['classic', 'retro'],
    compatibleBangs: ['no-bangs', 'slicked-back'],
    silhouetteNote: 'Graduated short sides with slightly longer textured front lift',
  },
  {
    id: 'ivy-league-crop',
    name: 'Ivy League Side-Part Crop',
    length: 'ultraShort',
    textures: ['type1', 'type2'],
    structure: 'bangsCombo',
    vibes: ['classic', 'retro'],
    compatibleBangs: ['slicked-back', 'no-bangs'],
    silhouetteNote: 'Tailored collegiate crop with neat side comb-over front',
  },
  {
    id: 'textured-french-crop',
    name: 'Textured French Crop',
    length: 'ultraShort',
    textures: ['type1', 'type2', 'type3'],
    structure: 'bangsCombo',
    vibes: ['streetwear', 'classic'],
    compatibleBangs: ['micro-baby', 'choppy-shag'],
    silhouetteNote: 'Blunt cropped front fringe paired with tight faded sides',
  },
  {
    id: 'caesar-micro-fringe',
    name: 'Modern Caesar Cut',
    length: 'ultraShort',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'bangsCombo',
    vibes: ['classic', 'retro'],
    compatibleBangs: ['micro-baby'],
    silhouetteNote: 'Uniform forward-brushed top ending in a razor-straight micro fringe',
  },
  {
    id: 'garconne-pixie',
    name: 'Garçonne Ultra-Short Pixie',
    length: 'ultraShort',
    textures: ['type1', 'type2'],
    structure: 'bangsCombo',
    vibes: ['retro', 'classic'],
    compatibleBangs: ['micro-baby', 'choppy-shag'],
    silhouetteNote: '60s Parisian gamine silhouette hugging the nape with delicate brow wisps',
  },
  {
    id: 'twa-sculpted-afro',
    name: 'Sculpted Teeny Weeny Afro (TWA)',
    length: 'ultraShort',
    textures: ['type4'],
    structure: 'layered',
    vibes: ['classic', 'streetwear'],
    compatibleBangs: ['no-bangs'],
    silhouetteNote: 'Defined compact halo of tight coils with clean tapered perimeter',
  },
  {
    id: 'sponge-twist-fade',
    name: 'Sponge-Twisted High Top Fade',
    length: 'ultraShort',
    textures: ['type4'],
    structure: 'braided',
    vibes: ['streetwear', 'retro'],
    compatibleBangs: ['no-bangs'],
    silhouetteNote: 'Elevated sponge-coiled crown anchored by architectural faded sides',
  },
  {
    id: 'flat-top-fade',
    name: '90s Architectural Flat Top',
    length: 'ultraShort',
    textures: ['type4', 'type3'],
    structure: 'updo',
    vibes: ['retro', 'streetwear'],
    compatibleBangs: ['no-bangs'],
    silhouetteNote: 'Crisp horizontal deck silhouette creating an unmistakable graphic profile',
  },
  {
    id: 'buzz-etched-design',
    name: 'Geometric Shaved-Line Buzz',
    length: 'ultraShort',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'layered',
    vibes: ['streetwear', 'fantasy'],
    compatibleBangs: ['no-bangs'],
    silhouetteNote: 'Close crop accented by sharp razor-carved temple tracks',
  },
  {
    id: 'micro-cornrow-scalp',
    name: 'Close-Scalp Straight-Back Cornrows',
    length: 'ultraShort',
    textures: ['type3', 'type4'],
    structure: 'braided',
    vibes: ['streetwear', 'classic'],
    compatibleBangs: ['no-bangs'],
    silhouetteNote: 'Precision geometric scalp rows running front to nape',
  },
  {
    id: 'mini-finger-coils',
    name: 'Cropped Finger-Coil Fade',
    length: 'ultraShort',
    textures: ['type3', 'type4'],
    structure: 'layered',
    vibes: ['streetwear', 'classic'],
    compatibleBangs: ['no-bangs', 'choppy-shag'],
    silhouetteNote: 'Springy defined micro-ringlets clustered atop clean tapered sides',
  },
  {
    id: 'spiky-cyber-crop',
    name: 'Textured Spiky Cyber Crop',
    length: 'ultraShort',
    textures: ['type1', 'type2'],
    structure: 'updo',
    vibes: ['streetwear', 'fantasy'],
    compatibleBangs: ['choppy-shag', 'slicked-back'],
    silhouetteNote: 'Upward point-cut spikes radiating sharp anime-inspired energy',
  },
  {
    id: 'mini-mohawk-fade',
    name: 'Burst-Fade Mini Mohawk',
    length: 'ultraShort',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'updo',
    vibes: ['streetwear', 'fantasy'],
    compatibleBangs: ['no-bangs', 'slicked-back'],
    silhouetteNote: 'Narrow central crest flanked by semicircular burst fades around the ears',
  },
  {
    id: 'cropped-bowl-undercut',
    name: 'Editorial Micro Bowl Undercut',
    length: 'ultraShort',
    textures: ['type1', 'type2'],
    structure: 'bangsCombo',
    vibes: ['streetwear', 'retro'],
    compatibleBangs: ['micro-baby', 'choppy-shag'],
    silhouetteNote: 'High-contrast disconnected cap line hovering cleanly over buzzed sides',
  },
  {
    id: 'mini-bantu-crown',
    name: 'Mini Bantu Knots with Tapered Nape',
    length: 'ultraShort',
    textures: ['type4'],
    structure: 'updo',
    vibes: ['streetwear', 'fantasy', 'retro'],
    compatibleBangs: ['no-bangs'],
    silhouetteNote: 'Sculptural grid of compact coiled knots framing a clean fade',
  },
  {
    id: 'short-stitch-cornrows',
    name: 'Precision Stitch Cornrow Crown',
    length: 'ultraShort',
    textures: ['type4', 'type3'],
    structure: 'braided',
    vibes: ['streetwear', 'classic'],
    compatibleBangs: ['no-bangs'],
    silhouetteNote: 'Horizontal feed-in stitch parting patterns hugging the head shape',
  },
  {
    id: 'cropped-finger-waves',
    name: '1920s Cropped Finger Waves',
    length: 'ultraShort',
    textures: ['type2', 'type3', 'type4'],
    structure: 'bangsCombo',
    vibes: ['retro', 'classic'],
    compatibleBangs: ['slicked-back', 'micro-baby'],
    silhouetteNote: 'Glossy S-shaped sculpted ridges hugging the temples in vintage glamour',
  },
  {
    id: 'starter-comb-coils',
    name: 'Tapered Starter Comb Coils',
    length: 'ultraShort',
    textures: ['type4'],
    structure: 'braided',
    vibes: ['classic', 'streetwear'],
    compatibleBangs: ['no-bangs'],
    silhouetteNote: 'Uniform cylindrical coil starters forming a crisp textured halo',
  },
  {
    id: 'shaved-side-pixie-crest',
    name: 'Asymmetrical Shaved-Temple Pixie',
    length: 'ultraShort',
    textures: ['type1', 'type2', 'type3'],
    structure: 'layered',
    vibes: ['fantasy', 'streetwear'],
    compatibleBangs: ['choppy-shag', 'slicked-back'],
    silhouetteNote: 'One buzzed temple paired with a swept directional mini crest',
  },

  // === SHORT (28) ===
  {
    id: 'feathered-pixie-bob',
    name: 'Feathered Pixie-Bob (Bixie)',
    length: 'short',
    textures: ['type1', 'type2'],
    structure: 'layered',
    vibes: ['retro', 'classic'],
    silhouetteNote: '90s shaggy hybrid combining pixie crown lift with ear-skimming bob tails',
  },
  {
    id: 'french-chin-bob',
    name: 'Classic French Chin Bob',
    length: 'short',
    textures: ['type1', 'type2'],
    structure: 'bangsCombo',
    vibes: ['classic', 'retro'],
    silhouetteNote: 'Cheekbone-grazing blunt perimeter with effortless brow fringe',
  },
  {
    id: 'sleek-silk-bob',
    name: 'Razor-Sharp Silk Press Bob',
    length: 'short',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'layered',
    vibes: ['classic', 'streetwear'],
    silhouetteNote: 'Glass-smooth jaw-length bob with crisp geometric ends',
  },
  {
    id: 'italian-fluffy-bob',
    name: 'Voluminous Italian Bob',
    length: 'short',
    textures: ['type1', 'type2'],
    structure: 'layered',
    vibes: ['classic', 'retro'],
    silhouetteNote: 'Thick curved ends with bouncy flip-over parting versatility',
  },
  {
    id: 'textured-curly-bob',
    name: 'Rounded Curly Bob',
    length: 'short',
    textures: ['type3'],
    structure: 'layered',
    vibes: ['classic', 'retro'],
    silhouetteNote: 'Dry-cut circular shape letting ringlets bounce without triangle bulk',
  },
  {
    id: 'short-wolf-mullet',
    name: 'Short Shaggy Wolf Mullet',
    length: 'short',
    textures: ['type1', 'type2', 'type3'],
    structure: 'layered',
    vibes: ['streetwear', 'fantasy'],
    silhouetteNote: 'Fluffy heavily layered crown tapering into wispy collar-grazing nape',
  },
  {
    id: 'modern-curtain-mullet',
    name: 'Soft Curtain Mullet',
    length: 'short',
    textures: ['type1', 'type2'],
    structure: 'bangsCombo',
    vibes: ['streetwear', 'retro'],
    silhouetteNote: 'Center-split K-pop inspired front with tapered elongated back',
  },
  {
    id: 'classic-pompadour',
    name: 'Sculpted Pompadour Fade',
    length: 'short',
    textures: ['type1', 'type2', 'type3'],
    structure: 'updo',
    vibes: ['retro', 'classic'],
    silhouetteNote: 'Swept high front roll tapering seamlessly down clean faded sides',
  },
  {
    id: 'textured-quiff',
    name: 'Messy Textured Quiff',
    length: 'short',
    textures: ['type1', 'type2', 'type3'],
    structure: 'updo',
    vibes: ['classic', 'streetwear'],
    silhouetteNote: 'Matte lifted front volume with natural finger-tousled separation',
  },
  {
    id: 'two-block-kpop',
    name: 'Korean Two-Block Cut',
    length: 'short',
    textures: ['type1', 'type2'],
    structure: 'bangsCombo',
    vibes: ['streetwear', 'classic'],
    silhouetteNote: 'Disconnected longer crown cascading softly over tapered lower sides',
  },
  {
    id: 'comma-hair',
    name: 'Curved Comma Hair',
    length: 'short',
    textures: ['type1', 'type2'],
    structure: 'bangsCombo',
    vibes: ['streetwear', 'classic'],
    silhouetteNote: 'Signature inward-curving C-shaped front lock framing one side of the brow',
  },
  {
    id: 'slick-back-undercut',
    name: 'Slicked-Back Disconnected Undercut',
    length: 'short',
    textures: ['type1', 'type2'],
    structure: 'updo',
    vibes: ['classic', 'streetwear', 'retro'],
    silhouetteNote: 'Swept-back polished crown contrasting sharply against short temples',
  },
  {
    id: 'short-afro-taper',
    name: 'Rounded Afro with Temple Taper',
    length: 'short',
    textures: ['type4'],
    structure: 'layered',
    vibes: ['classic', 'retro', 'streetwear'],
    silhouetteNote: 'Full cloud-like coil silhouette refined with crisp sideburn tapers',
  },
  {
    id: 'two-strand-twists-short',
    name: 'Short Two-Strand Twists with Fade',
    length: 'short',
    textures: ['type4', 'type3'],
    structure: 'braided',
    vibes: ['streetwear', 'classic'],
    silhouetteNote: 'Rhythmic rope-like hanging twists crowning clean faded sides',
  },
  {
    id: 'short-bob-box-braids',
    name: 'Chin-Length Box Braid Bob',
    length: 'short',
    textures: ['type3', 'type4'],
    structure: 'braided',
    vibes: ['streetwear', 'classic', 'retro'],
    silhouetteNote: 'Swinging blunt-cut braided bob with crisp square scalp parts',
  },
  {
    id: 'short-freeform-locs',
    name: 'Ear-Length Textured Freeform Locs',
    length: 'short',
    textures: ['type4', 'type3'],
    structure: 'braided',
    vibes: ['streetwear', 'fantasy'],
    silhouetteNote: 'Organic sculptural loc clusters radiating dynamic silhouette movement',
  },
  {
    id: 'short-spiky-anime',
    name: 'Layered Anime Protagonist Spikes',
    length: 'short',
    textures: ['type1', 'type2'],
    structure: 'layered',
    vibes: ['fantasy', 'streetwear'],
    silhouetteNote: 'Dramatic triangular tapered locks radiating outward around the head',
  },
  {
    id: 'asymmetrical-a-line-bob',
    name: 'Asymmetrical A-Line Bob',
    length: 'short',
    textures: ['type1', 'type2'],
    structure: 'layered',
    vibes: ['streetwear', 'fantasy', 'classic'],
    silhouetteNote: 'Stacked nape angling steeply forward to one sharp jaw-skimming point',
  },
  {
    id: 'pageboy-retro-bob',
    name: 'Curled-Under Vintage Pageboy',
    length: 'short',
    textures: ['type1', 'type2'],
    structure: 'bangsCombo',
    vibes: ['retro', 'fantasy'],
    silhouetteNote: 'Smooth bell-shaped bob with ends rolled neatly inward all around',
  },
  {
    id: 'flapper-wavy-bob',
    name: 'Marcel Wave Flapper Bob',
    length: 'short',
    textures: ['type2', 'type3'],
    structure: 'layered',
    vibes: ['retro'],
    silhouetteNote: 'Deep sculpted horizontal S-waves framing the jawline with vintage poise',
  },
  {
    id: 'short-curly-shag',
    name: 'Compact Curly Shag',
    length: 'short',
    textures: ['type2', 'type3'],
    structure: 'bangsCombo',
    vibes: ['retro', 'streetwear'],
    silhouetteNote: 'Crown-boosted choppiness unleashing springy curls around the cheeks',
  },
  {
    id: 'mini-space-buns-short',
    name: 'Half-Up Mini Space Buns',
    length: 'short',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'updo',
    vibes: ['streetwear', 'fantasy'],
    silhouetteNote: 'Playful twin top knots perched over a breezy jaw-length base',
  },
  {
    id: 'tapered-curl-frohawk',
    name: 'Sculpted Coil Frohawk',
    length: 'short',
    textures: ['type3', 'type4'],
    structure: 'updo',
    vibes: ['streetwear', 'fantasy'],
    silhouetteNote: 'Voluminous central ridge of bouncy coils framed by tapered sides',
  },
  {
    id: 'short-jellyfish-bob',
    name: 'Mini Jellyfish Disconnected Bob',
    length: 'short',
    textures: ['type1', 'type2'],
    structure: 'bangsCombo',
    vibes: ['fantasy', 'streetwear'],
    silhouetteNote: 'Rounded ear-length top dome floating above wispy nape tendrils',
  },
  {
    id: 'short-cornrow-bun',
    name: 'Feed-In Cornrows to Mini Top Knot',
    length: 'short',
    textures: ['type3', 'type4'],
    structure: 'updo',
    vibes: ['streetwear', 'classic'],
    silhouetteNote: 'Upward converging scalp braids gathered into a crisp crown knot',
  },
  {
    id: 'windswept-surfer-crop',
    name: 'Windswept Surfer Wavy Crop',
    length: 'short',
    textures: ['type2', 'type3'],
    structure: 'layered',
    vibes: ['classic', 'retro'],
    silhouetteNote: 'Salt-tousled ear-grazing waves swept casually off the brow',
  },
  {
    id: 'short-faux-hawk-braids',
    name: 'Side-Braided Faux Hawk',
    length: 'short',
    textures: ['type2', 'type3', 'type4'],
    structure: 'braided',
    vibes: ['fantasy', 'streetwear'],
    silhouetteNote: 'Tight temple cornrows accentuating a lofty textured central strip',
  },
  {
    id: 'boyish-layered-wolf',
    name: 'Boyish Tapered Soft Wolf',
    length: 'short',
    textures: ['type1', 'type2'],
    structure: 'layered',
    vibes: ['streetwear', 'fantasy', 'classic'],
    silhouetteNote: 'Androgynous feathery ear tuck with light flicked nape pieces',
  },

  // === MEDIUM / COLLARBONE (28) ===
  {
    id: 'collarbone-lob',
    name: 'Textured Collarbone Lob',
    length: 'medium',
    textures: ['type1', 'type2'],
    structure: 'layered',
    vibes: ['classic'],
    silhouetteNote: 'Versatile grazing-collarbone length with subtle internal movement',
  },
  {
    id: 'mid-wolf-cut',
    name: 'Collarbone Wolf Cut',
    length: 'medium',
    textures: ['type1', 'type2', 'type3'],
    structure: 'bangsCombo',
    vibes: ['streetwear', 'fantasy'],
    silhouetteNote: 'High-volume crown shag cascading into feathered collar-skimming ends',
  },
  {
    id: '70s-shag-medium',
    name: '70s Rock-and-Roll Shag',
    length: 'medium',
    textures: ['type2', 'type3'],
    structure: 'bangsCombo',
    vibes: ['retro', 'streetwear'],
    silhouetteNote: 'Choppy razor-cut crown layers with cheeky feathered wings',
  },
  {
    id: 'hush-cut-korean',
    name: 'Airy Korean Hush Cut',
    length: 'medium',
    textures: ['type1', 'type2'],
    structure: 'layered',
    vibes: ['classic', 'streetwear'],
    silhouetteNote: 'Weightless C-curl layers tapering delicately around the collarbone',
  },
  {
    id: 'mid-hime-cut',
    name: 'Shoulder-Length Hime Cut',
    length: 'medium',
    textures: ['type1'],
    structure: 'bangsCombo',
    vibes: ['fantasy', 'retro', 'streetwear'],
    silhouetteNote: 'Crisp step-cut cheek panels contrasting with sleek straight lengths',
  },
  {
    id: 'shoulder-butterfly-cut',
    name: 'Midi Butterfly Layers',
    length: 'medium',
    textures: ['type1', 'type2', 'type3'],
    structure: 'layered',
    vibes: ['classic', 'retro'],
    silhouetteNote: 'Short face-framing wing layers blended over bouncy shoulder fullness',
  },
  {
    id: 'mid-jellyfish-cut',
    name: 'Avant-Garde Jellyfish Cut',
    length: 'medium',
    textures: ['type1', 'type2'],
    structure: 'bangsCombo',
    vibes: ['fantasy', 'streetwear'],
    silhouetteNote: 'Two-tiered silhouette pairing a round bob cap with slim collarbone tentacles',
  },
  {
    id: 'shoulder-knotless-braids',
    name: 'Shoulder-Length Knotless Braids',
    length: 'medium',
    textures: ['type3', 'type4'],
    structure: 'braided',
    vibes: ['classic', 'streetwear'],
    silhouetteNote: 'Seamless flat-root braids swinging lightly at the collarbone',
  },
  {
    id: 'mid-passion-twists',
    name: 'Bouncy Midi Passion Twists',
    length: 'medium',
    textures: ['type3', 'type4'],
    structure: 'braided',
    vibes: ['classic', 'retro', 'streetwear'],
    silhouetteNote: 'Bohemian springy coiled twists with soft wavy organic texture',
  },
  {
    id: 'fulani-shoulder-braids',
    name: 'Fulani Tribal Shoulder Braids',
    length: 'medium',
    textures: ['type3', 'type4'],
    structure: 'braided',
    vibes: ['classic', 'retro', 'fantasy'],
    silhouetteNote: 'Central scalp cornrow pattern flowing into beaded shoulder braids',
  },
  {
    id: 'mid-faux-locs',
    name: 'Collarbone Distressed Faux Locs',
    length: 'medium',
    textures: ['type3', 'type4'],
    structure: 'braided',
    vibes: ['streetwear', 'fantasy'],
    silhouetteNote: 'Richly textured matte locs with curled boho tendrils',
  },
  {
    id: 'high-pineapple-puff',
    name: 'High Crown Afro Puff',
    length: 'medium',
    textures: ['type3', 'type4'],
    structure: 'updo',
    vibes: ['classic', 'streetwear', 'retro'],
    silhouetteNote: 'Sleek brushed perimeter gathering buoyant curls into an elevated halo',
  },
  {
    id: 'double-afro-puffs',
    name: 'Twin High Afro Puffs',
    length: 'medium',
    textures: ['type3', 'type4'],
    structure: 'updo',
    vibes: ['streetwear', 'retro', 'fantasy'],
    silhouetteNote: 'Symmetrical twin cloud puffs creating an iconic expressive silhouette',
  },
  {
    id: 'french-twist-updo',
    name: 'Effortless French Twist',
    length: 'medium',
    textures: ['type1', 'type2', 'type3'],
    structure: 'updo',
    vibes: ['classic', 'retro'],
    silhouetteNote: 'Vertical sculpted roll tucked cleanly along the back of the head',
  },
  {
    id: 'claw-clip-cascade',
    name: 'Claw-Clip Cascading Updo',
    length: 'medium',
    textures: ['type1', 'type2', 'type3'],
    structure: 'updo',
    vibes: ['classic', 'retro'],
    silhouetteNote: 'Twisted back sweep with playful flicked ends fanning over the clip',
  },
  {
    id: 'spiky-y2k-bun',
    name: 'Y2K Spiky Fan Bun',
    length: 'medium',
    textures: ['type1', 'type2'],
    structure: 'updo',
    vibes: ['streetwear', 'retro', 'fantasy'],
    silhouetteNote: 'Tight sleek top knot with intentional stiff fanned ends splaying out',
  },
  {
    id: 'half-up-samurai-knot',
    name: 'Half-Up Warrior Top Knot',
    length: 'medium',
    textures: ['type1', 'type2', 'type3'],
    structure: 'updo',
    vibes: ['fantasy', 'streetwear', 'classic'],
    silhouetteNote: 'Upper crown pulled taut into a high bun while lower layers hang loose',
  },
  {
    id: 'crown-halo-braid',
    name: 'Woven Crown Halo Braid',
    length: 'medium',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'braided',
    vibes: ['fantasy', 'classic', 'retro'],
    silhouetteNote: 'Continuous Dutch braid wrapping cleanly around the head like a diadem',
  },
  {
    id: 'mid-curly-rezo-cut',
    name: 'Volume-Balanced Rezo Curly Cut',
    length: 'medium',
    textures: ['type3', 'type4'],
    structure: 'layered',
    vibes: ['classic', 'retro'],
    silhouetteNote: 'Even root-to-tip circumference maximizing springy bounce and crown lift',
  },
  {
    id: 'flipped-60s-lob',
    name: '60s Flipped-Ends Mod Lob',
    length: 'medium',
    textures: ['type1', 'type2'],
    structure: 'bangsCombo',
    vibes: ['retro', 'classic'],
    silhouetteNote: 'Rounded voluminous crown kicking sharply outward at the shoulders',
  },
  {
    id: 'beach-wave-midi',
    name: 'Tousled Salt-Spray Beach Midi',
    length: 'medium',
    textures: ['type2'],
    structure: 'layered',
    vibes: ['classic'],
    silhouetteNote: 'Relaxed undone S-waves with slightly straighter sun-bleached tips',
  },
  {
    id: 'mid-bantu-knot-out',
    name: 'Full Defined Bantu Knot-Out',
    length: 'medium',
    textures: ['type4', 'type3'],
    structure: 'layered',
    vibes: ['classic', 'retro', 'streetwear'],
    silhouetteNote: 'Lush springy spiral waves bursting with sculpted mid-length volume',
  },
  {
    id: 'dutch-twin-braids-mid',
    name: 'Twin Boxer Dutch Braids',
    length: 'medium',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'braided',
    vibes: ['streetwear', 'classic'],
    silhouetteNote: 'Raised 3D twin scalp braids running taut down both sides',
  },
  {
    id: 'messy-low-chignon',
    name: 'Romantic Messy Low Chignon',
    length: 'medium',
    textures: ['type1', 'type2', 'type3'],
    structure: 'updo',
    vibes: ['classic', 'retro', 'fantasy'],
    silhouetteNote: 'Softly pinned nape bun framed by delicate loosened cheek wisps',
  },
  {
    id: 'mid-octopus-cut',
    name: 'Layered Octopus Cut',
    length: 'medium',
    textures: ['type1', 'type2'],
    structure: 'layered',
    vibes: ['streetwear', 'fantasy'],
    silhouetteNote: 'Weighted dome of volume at the crown thinning into light fluid lower ends',
  },
  {
    id: 'side-swept-victory-rolls',
    name: 'Pin-Up Victory Rolls Midi',
    length: 'medium',
    textures: ['type1', 'type2', 'type3'],
    structure: 'updo',
    vibes: ['retro'],
    silhouetteNote: 'Sculpted hollow barrel curls perched symmetrically above the temples',
  },
  {
    id: 'mid-twist-out-halo',
    name: 'Defined Twist-Out Shoulder Halo',
    length: 'medium',
    textures: ['type4'],
    structure: 'layered',
    vibes: ['classic', 'streetwear'],
    silhouetteNote: 'Stretched velvety crinkle coils forming a balanced rounded frame',
  },
  {
    id: 'mid-half-braid-elven',
    name: 'Elven Half-Up Temple Braids',
    length: 'medium',
    textures: ['type1', 'type2', 'type3'],
    structure: 'braided',
    vibes: ['fantasy', 'classic'],
    silhouetteNote: 'Two slim temple braids pinned together behind flowing mid-length waves',
  },

  // === LONG (28) ===
  {
    id: 'long-butterfly-layers',
    name: '90s Supermodel Butterfly Layers',
    length: 'long',
    textures: ['type1', 'type2'],
    structure: 'layered',
    vibes: ['classic', 'retro'],
    silhouetteNote: 'Cascading blown-out feathered tiers framing the jawline and chest',
  },
  {
    id: 'long-u-cut-layers',
    name: 'Flowing U-Cut Long Layers',
    length: 'long',
    textures: ['type1', 'type2', 'type3'],
    structure: 'layered',
    vibes: ['classic'],
    silhouetteNote: 'Curved U-shaped hemline maintaining thick luxurious fullness at the tips',
  },
  {
    id: 'long-v-cut-cascade',
    name: 'Sharp V-Cut Layered Cascade',
    length: 'long',
    textures: ['type1', 'type2'],
    structure: 'layered',
    vibes: ['classic', 'fantasy'],
    silhouetteNote: 'Dramatic tapering point down the center back for dynamic motion',
  },
  {
    id: 'long-wolf-shag',
    name: 'Long Textured Wolf Shag',
    length: 'long',
    textures: ['type1', 'type2', 'type3'],
    structure: 'bangsCombo',
    vibes: ['streetwear', 'retro', 'fantasy'],
    silhouetteNote: 'Wild crown choppiness contrasted with wispy rockstar length',
  },
  {
    id: 'classic-long-hime',
    name: 'Classic Long Hime Cut',
    length: 'long',
    textures: ['type1'],
    structure: 'bangsCombo',
    vibes: ['fantasy', 'retro', 'streetwear'],
    silhouetteNote: 'Glass-straight long back paired with crisp jaw-length front blocks',
  },
  {
    id: 'long-mermaid-waves',
    name: 'Deep S-Bend Mermaid Waves',
    length: 'long',
    textures: ['type2', 'type3'],
    structure: 'layered',
    vibes: ['fantasy', 'classic', 'retro'],
    silhouetteNote: 'Continuous uniform ocean ripples cascading past the mid-back',
  },
  {
    id: 'long-corkscrew-ringlets',
    name: 'Long Cascading Corkscrew Curls',
    length: 'long',
    textures: ['type3'],
    structure: 'layered',
    vibes: ['classic', 'fantasy', 'retro'],
    silhouetteNote: 'Defined spiral ribbons stacked in airy long tiers for full bounce',
  },
  {
    id: 'long-boho-knotless',
    name: 'Long Bohemian Goddess Braids',
    length: 'long',
    textures: ['type3', 'type4'],
    structure: 'braided',
    vibes: ['classic', 'fantasy', 'streetwear'],
    silhouetteNote: 'Waist-grazing knotless braids interwoven with loose curly tendrils',
  },
  {
    id: 'long-senegalese-twists',
    name: 'Sleek Long Senegalese Twists',
    length: 'long',
    textures: ['type3', 'type4'],
    structure: 'braided',
    vibes: ['classic', 'streetwear'],
    silhouetteNote: 'Smooth glossy two-strand rope twists with fluid movement',
  },
  {
    id: 'long-butterfly-locs',
    name: 'Long Distressed Butterfly Locs',
    length: 'long',
    textures: ['type3', 'type4'],
    structure: 'braided',
    vibes: ['streetwear', 'fantasy', 'retro'],
    silhouetteNote: 'Looped organic wrapped texture creating rich bohemian dimension',
  },
  {
    id: 'long-fishtail-plait',
    name: 'Thick Side-Swept Fishtail Braid',
    length: 'long',
    textures: ['type1', 'type2', 'type3'],
    structure: 'braided',
    vibes: ['fantasy', 'classic'],
    silhouetteNote: 'Intricate herringbone weave draped softly over one shoulder',
  },
  {
    id: 'long-waterfall-braid',
    name: 'Cascading Waterfall Braid',
    length: 'long',
    textures: ['type1', 'type2', 'type3'],
    structure: 'braided',
    vibes: ['fantasy', 'classic', 'retro'],
    silhouetteNote: 'Horizontal woven strand letting ribboned waves drop through like water',
  },
  {
    id: 'long-bubble-ponytail',
    name: 'High Sculpted Bubble Ponytail',
    length: 'long',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'updo',
    vibes: ['streetwear', 'fantasy'],
    silhouetteNote: 'Segmented puffed spheres along a sleek snatched high pony',
  },
  {
    id: 'sleek-high-ponytail',
    name: 'Snatched High Gloss Ponytail',
    length: 'long',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'updo',
    vibes: ['streetwear', 'classic'],
    silhouetteNote: 'Tension-smoothed crown lifting a dramatic sweeping tail',
  },
  {
    id: 'anime-high-twintails',
    name: 'High Sweeping Twin Tails',
    length: 'long',
    textures: ['type1', 'type2', 'type3'],
    structure: 'updo',
    vibes: ['fantasy', 'streetwear'],
    silhouetteNote: 'Energetic paired high tails framing a clean graphic character silhouette',
  },
  {
    id: 'double-space-buns-long',
    name: 'Double Space Buns with Loose Tails',
    length: 'long',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'updo',
    vibes: ['fantasy', 'streetwear'],
    silhouetteNote: 'Twin sculptural crown buns with flowing ribbons of hair left down',
  },
  {
    id: 'half-up-ribbon-cascade',
    name: 'Half-Up Crown Ponytail Cascade',
    length: 'long',
    textures: ['type1', 'type2', 'type3'],
    structure: 'updo',
    vibes: ['classic', 'retro', 'fantasy'],
    silhouetteNote: '60s bouffant-inspired lifted half pony tumbling into soft curls',
  },
  {
    id: 'long-stretched-coils',
    name: 'Stretched Long Blowout Coils',
    length: 'long',
    textures: ['type4'],
    structure: 'layered',
    vibes: ['classic', 'retro', 'streetwear'],
    silhouetteNote: 'Dramatic cloud-like vertical volume with velvety crimped texture',
  },
  {
    id: 'long-tribal-stitch-braids',
    name: 'Half-Up Stitch Cornrows & Braids',
    length: 'long',
    textures: ['type3', 'type4'],
    structure: 'braided',
    vibes: ['streetwear', 'classic'],
    silhouetteNote: 'Graphic sculpted scalp rows transitioning into full cascading braids',
  },
  {
    id: 'long-viking-braids',
    name: 'Norse Multi-Braid Warrior Mane',
    length: 'long',
    textures: ['type1', 'type2', 'type3'],
    structure: 'braided',
    vibes: ['fantasy', 'streetwear'],
    silhouetteNote: 'Tightly woven temple braids converging into a windswept mane',
  },
  {
    id: 'long-drill-curls',
    name: 'Victorian Twin Drill Curls',
    length: 'long',
    textures: ['type2', 'type3'],
    structure: 'updo',
    vibes: ['fantasy', 'retro'],
    silhouetteNote: 'Theatrical coiled corkscrew twin-tails prized in gothic and anime design',
  },
  {
    id: 'long-side-shave-mane',
    name: 'Undercut Side-Shave Long Mane',
    length: 'long',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'layered',
    vibes: ['streetwear', 'fantasy'],
    silhouetteNote: 'Bold shaved temple contrasting with heavy swept-over cascading length',
  },
  {
    id: 'long-korean-c-curl',
    name: 'Long Layered Curtain & C-Curl',
    length: 'long',
    textures: ['type1', 'type2'],
    structure: 'bangsCombo',
    vibes: ['classic', 'streetwear'],
    silhouetteNote: 'Soft inward-curved ends paired with wispy cheek-framing layers',
  },
  {
    id: 'long-low-sleek-bun',
    name: 'Balletcore Sculpted Low Bun',
    length: 'long',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'updo',
    vibes: ['classic', 'retro'],
    silhouetteNote: 'Mirror-smooth middle part anchored in a compact glossy nape chignon',
  },
  {
    id: 'long-high-braid-bun',
    name: 'Braided Top-Knot Crown Bun',
    length: 'long',
    textures: ['type2', 'type3', 'type4'],
    structure: 'updo',
    vibes: ['classic', 'fantasy', 'streetwear'],
    silhouetteNote: 'Thick textured rope coil stacked prominently atop the crown',
  },
  {
    id: 'long-hollywood-waves',
    name: 'Old Hollywood Sculpted Waves',
    length: 'long',
    textures: ['type1', 'type2'],
    structure: 'bangsCombo',
    vibes: ['retro', 'classic'],
    silhouetteNote: 'Deep side-swept glossy ridges flowing in synchronized vintage curves',
  },
  {
    id: 'long-micro-locs',
    name: 'Flowing Long Sisterlocks / Micro Locs',
    length: 'long',
    textures: ['type4'],
    structure: 'braided',
    vibes: ['classic', 'streetwear', 'fantasy'],
    silhouetteNote: 'Hundreds of fine fluid locs moving with silk-like lightness',
  },
  {
    id: 'long-curtain-shag-curls',
    name: 'Long Curly Curtain Shag',
    length: 'long',
    textures: ['type3', 'type4'],
    structure: 'bangsCombo',
    vibes: ['retro', 'streetwear', 'classic'],
    silhouetteNote: 'Springy curly brow fringe blending into dramatic long tiered ringlets',
  },

  // === EXTRA LONG (22) ===
  {
    id: 'waist-glass-straight',
    name: 'Waist-Length Glass Straight Curtain',
    length: 'extraLong',
    textures: ['type1'],
    structure: 'bangsCombo',
    vibes: ['classic', 'fantasy', 'retro'],
    silhouetteNote: 'Sleek waterfall curtain falling past the waist with high specular gloss',
  },
  {
    id: 'hip-length-rapunzel-braid',
    name: 'Hip-Length Woven Fantasy Braid',
    length: 'extraLong',
    textures: ['type1', 'type2', 'type3'],
    structure: 'braided',
    vibes: ['fantasy', 'classic'],
    silhouetteNote: 'Thick romantic pulled-apart plait ideal for floral or ribbon accents',
  },
  {
    id: 'extra-long-box-braids',
    name: 'Waist-Length Jumbo Box Braids',
    length: 'extraLong',
    textures: ['type3', 'type4'],
    structure: 'braided',
    vibes: ['streetwear', 'classic', 'retro'],
    silhouetteNote: 'Bold heavy-gauge braids delivering dramatic rhythmic sway',
  },
  {
    id: 'extra-long-goddess-locs',
    name: 'Hip-Length Goddess Locs',
    length: 'extraLong',
    textures: ['type3', 'type4'],
    structure: 'braided',
    vibes: ['fantasy', 'streetwear', 'classic'],
    silhouetteNote: 'Extended wrapped locs finished with soft cascading curly ends',
  },
  {
    id: 'extra-long-mermaid-ripple',
    name: 'Waist-Length Ethereal Mermaid Waves',
    length: 'extraLong',
    textures: ['type2', 'type3'],
    structure: 'layered',
    vibes: ['fantasy', 'classic'],
    silhouetteNote: 'Fluid rippling waves billowing dramatically in wind or motion',
  },
  {
    id: 'extra-long-twin-tails',
    name: 'Floor-Sweeping Anime Twin Tails',
    length: 'extraLong',
    textures: ['type1', 'type2'],
    structure: 'updo',
    vibes: ['fantasy'],
    silhouetteNote: 'Iconic exaggerated double ribbons creating an unmistakable action silhouette',
  },
  {
    id: 'extra-long-high-pony',
    name: 'Waist-Grazing High Warrior Ponytail',
    length: 'extraLong',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'updo',
    vibes: ['fantasy', 'streetwear'],
    silhouetteNote: 'High-placed dynamic whip-like ponytail built for energetic poses',
  },
  {
    id: 'extra-long-hime-empress',
    name: 'Imperial Extra-Long Hime Cut',
    length: 'extraLong',
    textures: ['type1'],
    structure: 'bangsCombo',
    vibes: ['fantasy', 'retro'],
    silhouetteNote: 'Regal waist-skimming straight cascade paired with sharp geometric cheek locks',
  },
  {
    id: 'extra-long-jellyfish',
    name: 'Editorial Extra-Long Jellyfish Cut',
    length: 'extraLong',
    textures: ['type1', 'type2'],
    structure: 'bangsCombo',
    vibes: ['fantasy', 'streetwear'],
    silhouetteNote: 'Extreme two-tier contrast between short round bob dome and waist tails',
  },
  {
    id: 'extra-long-fulani-braids',
    name: 'Waist-Length Beaded Fulani Braids',
    length: 'extraLong',
    textures: ['type3', 'type4'],
    structure: 'braided',
    vibes: ['classic', 'fantasy', 'retro'],
    silhouetteNote: 'Geometric scalp braiding flowing into waist-length beaded strands',
  },
  {
    id: 'extra-long-crown-ponytail',
    name: 'Regal Half-Up Braided Cascade',
    length: 'extraLong',
    textures: ['type1', 'type2', 'type3'],
    structure: 'braided',
    vibes: ['fantasy', 'classic'],
    silhouetteNote: 'Intricate crown weaving anchoring an opulent waist-length waterfall',
  },
  {
    id: 'extra-long-layered-feathers',
    name: 'Extra-Long 70s Feathered Cascade',
    length: 'extraLong',
    textures: ['type1', 'type2'],
    structure: 'layered',
    vibes: ['retro', 'classic'],
    silhouetteNote: 'Multi-tiered airy feathering lightening heavy waist-length density',
  },
  {
    id: 'extra-long-twin-dutch',
    name: 'Waist-Length Twin Dutch Braids',
    length: 'extraLong',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'braided',
    vibes: ['streetwear', 'classic', 'fantasy'],
    silhouetteNote: 'Bold twin raised braids falling cleanly past the ribs',
  },
  {
    id: 'extra-long-double-buns-tails',
    name: 'Odango Twin Buns with Flowing Tails',
    length: 'extraLong',
    textures: ['type1', 'type2', 'type3'],
    structure: 'updo',
    vibes: ['fantasy', 'retro'],
    silhouetteNote: 'Classic magical-girl silhouette pairing round top buns with trailing tails',
  },
  {
    id: 'extra-long-freeform-locs',
    name: 'Waist-Length Sculptural Locs',
    length: 'extraLong',
    textures: ['type4', 'type3'],
    structure: 'braided',
    vibes: ['fantasy', 'streetwear', 'classic'],
    silhouetteNote: 'Commanding heavy textured locs draping down the back like a cloak',
  },
  {
    id: 'extra-long-bubble-twins',
    name: 'Extra-Long Twin Bubble Braids',
    length: 'extraLong',
    textures: ['type1', 'type2', 'type3', 'type4'],
    structure: 'updo',
    vibes: ['fantasy', 'streetwear'],
    silhouetteNote: 'Playful rhythm of segmented puffs descending past the waist',
  },
  {
    id: 'extra-long-curly-mane',
    name: 'Waist-Length Voluminous Ringlet Mane',
    length: 'extraLong',
    textures: ['type3'],
    structure: 'layered',
    vibes: ['fantasy', 'classic', 'retro'],
    silhouetteNote: 'Opulent cascade of springy ringlets with lioness-like presence',
  },
  {
    id: 'extra-long-low-side-plait',
    name: 'Over-the-Shoulder Fantasy Side Plait',
    length: 'extraLong',
    textures: ['type1', 'type2', 'type3'],
    structure: 'braided',
    vibes: ['fantasy', 'classic'],
    silhouetteNote: 'Loose sweeping side braid with softened volume and stray romantic wisps',
  },
  {
    id: 'extra-long-tiered-chignon',
    name: 'Ornate Multi-Loop Historical Updo',
    length: 'extraLong',
    textures: ['type1', 'type2', 'type3'],
    structure: 'updo',
    vibes: ['fantasy', 'retro'],
    silhouetteNote: 'Architectural stacked loops and trailing ribbons built for period or fantasy characters',
  },
  {
    id: 'extra-long-coiled-ponytail',
    name: 'High Stretched Coily Waterfall Pony',
    length: 'extraLong',
    textures: ['type4'],
    structure: 'updo',
    vibes: ['streetwear', 'fantasy', 'classic'],
    silhouetteNote: 'Towering textured coily ponytail billowing down past the waist',
  },
  {
    id: 'extra-long-wolf-layers',
    name: 'Extra-Long Gothic Wolf Layers',
    length: 'extraLong',
    textures: ['type1', 'type2'],
    structure: 'bangsCombo',
    vibes: ['fantasy', 'streetwear'],
    silhouetteNote: 'Razor-tapered gothic crown blending into dramatic wispy waist ends',
  },
  {
    id: 'extra-long-half-up-bun',
    name: 'Immortal Half-Up Crown Bun Cascade',
    length: 'extraLong',
    textures: ['type1', 'type2', 'type3'],
    structure: 'updo',
    vibes: ['fantasy', 'retro'],
    silhouetteNote: 'Xianxia and high-fantasy inspired top bun pinned above waist-length hair',
  },
];

function pickRandom<T>(items: readonly T[]): T {
  return items[randomInt(items.length)];
}

/** 根据筛选条件过滤发型剪裁列表 */
export function filterHairstyleCuts(filters: HairstyleFilters): HairstyleCut[] {
  return HAIRSTYLES.filter((cut) => {
    if (filters.length !== 'all' && cut.length !== filters.length) return false;
    if (filters.texture !== 'all' && !cut.textures.includes(filters.texture)) return false;
    if (filters.structure !== 'all' && cut.structure !== filters.structure) return false;
    if (filters.vibe !== 'all' && !cut.vibes.includes(filters.vibe)) return false;
    return true;
  });
}

/** 结合发长与剪裁兼容规则筛选可选刘海 */
export function getCompatibleBangs(cut: HairstyleCut): BangsOption[] {
  if (cut.compatibleBangs && cut.compatibleBangs.length > 0) {
    const allowed = new Set(cut.compatibleBangs);
    const matched = BANGS_STYLES.filter((b) => allowed.has(b.id));
    if (matched.length > 0) return matched;
  }
  const byLength = BANGS_STYLES.filter((b) => b.compatibleLengths.includes(cut.length));
  return byLength.length > 0 ? byLength : [...BANGS_STYLES];
}

/** 条件无偏采样：支持单槽锁定组合重随与极端条件优雅回退 */
export function generateHairstyleLook(
  filters: HairstyleFilters,
  locks: SlotLocks,
  current: GeneratedHairstyleLook | null,
  onlySlot?: keyof SlotLocks
): GeneratedHairstyleLook {
  let relaxedFilter = false;

  const shouldRoll = (slot: keyof SlotLocks): boolean => {
    if (!current) return true;
    if (onlySlot) return onlySlot === slot;
    return !locks[slot];
  };

  // 1. Cut & Texture
  let cut: HairstyleCut;
  let textureType: HairTextureType;
  let textureSubtype: HairTextureSubtype;

  if (shouldRoll('cut') || !current) {
    let candidates = filterHairstyleCuts(filters);
    if (candidates.length === 0) {
      relaxedFilter = true;
      // 逐步放宽：先放宽 vibe -> structure -> texture -> 全部
      const relaxedSteps: HairstyleFilters[] = [
        { ...filters, vibe: 'all' },
        { ...filters, vibe: 'all', structure: 'all' },
        { ...filters, vibe: 'all', structure: 'all', texture: 'all' },
        { length: 'all', texture: 'all', structure: 'all', vibe: 'all', colorCategory: filters.colorCategory },
      ];
      for (const step of relaxedSteps) {
        const next = filterHairstyleCuts(step);
        if (next.length > 0) {
          candidates = next;
          break;
        }
      }
    }
    // 如果候选数 > 1 且只重摇剪裁，尽量避免抽到完全相同的剪裁
    const nonSame =
      current && candidates.length > 1
        ? candidates.filter((item) => item.id !== current.cut.id)
        : candidates;
    cut = pickRandom(nonSame.length > 0 ? nonSame : candidates);

    const allowedTextures =
      filters.texture !== 'all' && cut.textures.includes(filters.texture)
        ? [filters.texture]
        : cut.textures;
    textureType = pickRandom(allowedTextures);
    textureSubtype = pickRandom(TEXTURE_SUBTYPES_BY_TYPE[textureType]);
  } else {
    cut = current.cut;
    textureType = current.textureType;
    textureSubtype = current.textureSubtype;
  }

  // 2. Bangs (遵守发长与剪裁兼容规则)
  let bangs: BangsOption;
  const compatibleBangs = getCompatibleBangs(cut);
  const currentBangsStillValid =
    current !== null && compatibleBangs.some((item) => item.id === current.bangs.id);

  if (shouldRoll('bangs') || !current || (!locks.bangs && !currentBangsStillValid)) {
    const nonSame =
      current && compatibleBangs.length > 1
        ? compatibleBangs.filter((item) => item.id !== current.bangs.id)
        : compatibleBangs;
    bangs = pickRandom(nonSame.length > 0 ? nonSame : compatibleBangs);
  } else {
    bangs = current.bangs;
  }

  // 3. Color Palette
  let color: HairColorPalette;
  if (shouldRoll('color') || !current) {
    const colorPool =
      filters.colorCategory === 'all'
        ? HAIR_COLOR_PALETTES
        : HAIR_COLOR_PALETTES.filter((p) => p.category === filters.colorCategory);
    const nonSame =
      current && colorPool.length > 1
        ? colorPool.filter((item) => item.id !== current.color.id)
        : colorPool;
    color = pickRandom(nonSame.length > 0 ? nonSame : colorPool);
  } else {
    color = current.color;
  }

  // 4. Accessory
  let accessory: HairAccessory;
  if (shouldRoll('accessory') || !current) {
    const vibeFiltered =
      filters.vibe === 'all'
        ? HAIR_ACCESSORIES
        : HAIR_ACCESSORIES.filter((acc) => acc.vibes.includes(filters.vibe as HairStyleVibe));
    const pool = vibeFiltered.length > 0 ? vibeFiltered : HAIR_ACCESSORIES;
    const nonSame =
      current && pool.length > 1 ? pool.filter((item) => item.id !== current.accessory.id) : pool;
    accessory = pickRandom(nonSame.length > 0 ? nonSame : pool);
  } else {
    accessory = current.accessory;
  }

  return {
    id: `${cut.id}-${textureSubtype}-${bangs.id}-${color.id}-${accessory.id}-${Date.now()}-${randomInt(10000)}`,
    cut,
    textureType,
    textureSubtype,
    bangs,
    color,
    accessory,
    relaxedFilter,
    createdAt: Date.now(),
  };
}

export function buildArtPrompt(look: GeneratedHairstyleLook, style: 'brief' | 'tags'): string {
  const hexList = look.color.swatches.join(' / ');
  if (style === 'tags') {
    const accTag = look.accessory.id === 'none' ? 'clean silhouette, no hair accessories' : look.accessory.name.toLowerCase();
    return [
      look.cut.name.toLowerCase(),
      `hair type ${look.textureSubtype}`,
      look.bangs.name.toLowerCase(),
      `${look.color.name.toLowerCase()} (${hexList})`,
      accTag,
      look.cut.silhouetteNote.toLowerCase(),
    ].join(', ');
  }
  return [
    `Hairstyle: ${look.cut.name} (${look.textureSubtype} texture)`,
    `Bangs & Parting: ${look.bangs.name} — ${look.bangs.note}`,
    `Color Palette: ${look.color.name} [${hexList}] — ${look.color.finish}`,
    `Accessory: ${look.accessory.name} — ${look.accessory.note}`,
    `Silhouette Cue: ${look.cut.silhouetteNote}`,
  ].join('\n');
}
