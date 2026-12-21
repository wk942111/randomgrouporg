import { randomInt, shuffle } from '@/utils/random';

export type AestheticVibe = 'warm' | 'cool' | 'neon' | 'vintage' | 'nature';
export type AestheticFilter = 'all' | AestheticVibe;

export interface AestheticItem {
  id: string;
  name: string;
  vibe: AestheticVibe;
  era: string;
  palette: [string, string, string, string, string];
  textures: [string, string, string];
  elements: [string, string, string];
  keywords: [string, string, string, string];
  moodTags: [string, string, string];
  lighting: string;
}

export interface FusionAesthetic {
  id: string;
  name: string;
  primary: AestheticItem;
  secondary: AestheticItem;
  palette: [string, string, string, string, string];
  textures: string[];
  elements: string[];
  keywords: string[];
  moodTags: string[];
  lighting: string;
}

export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export const AESTHETIC_VIBES: readonly AestheticVibe[] = [
  'warm',
  'cool',
  'neon',
  'vintage',
  'nature',
];

export const AESTHETICS: readonly AestheticItem[] = [
  // ======================== VINTAGE (14) ========================
  {
    id: 'dark-academia',
    name: 'Dark Academia',
    vibe: 'vintage',
    era: '19th Century Revival',
    palette: ['#2B2118', '#4A3728', '#7A5C43', '#C4A484', '#E8DFD5'],
    textures: ['Aged leather', 'Herringbone tweed', 'Deckle-edge parchment'],
    elements: ['Gothic library arches', 'Tailored trench coat', 'Brass reading lamp'],
    keywords: ['Scholarly', 'Candlelit', 'Melancholic', 'Classical'],
    moodTags: ['Moody', 'Earthy', 'Refined'],
    lighting: 'Warm amber desk lamps against overcast rain-streaked windows',
  },
  {
    id: 'light-academia',
    name: 'Light Academia',
    vibe: 'vintage',
    era: 'Classical Revival',
    palette: ['#F6F1E7', '#E6D8C3', '#C9B393', '#8E735B', '#4E3F33'],
    textures: ['Unbleached linen', 'Cream cashmere', 'Carved travertine'],
    elements: ['Sunlit museum courtyard', 'Pleated trousers', 'Leather-bound sketchbook'],
    keywords: ['Romantic', 'Airy', 'Literary', 'Sun-washed'],
    moodTags: ['Soft', 'Optimistic', 'Classic'],
    lighting: 'Morning sunlight streaming across limestone columns and open pages',
  },
  {
    id: 'art-deco',
    name: 'Art Deco',
    vibe: 'vintage',
    era: '1920s–1930s',
    palette: ['#0F2A2E', '#1B494F', '#D4AF37', '#F2DFB6', '#141414'],
    textures: ['Brushed brass', 'Black lacquer', 'Fluted smoked glass'],
    elements: ['Sunburst skyscraper spire', 'Geometric fan motif', 'Velvet evening drape'],
    keywords: ['Opulent', 'Symmetrical', 'Glamorous', 'Architectural'],
    moodTags: ['Luxe', 'Bold', 'Structured'],
    lighting: 'Golden uplighting grazing metallic reliefs and beveled mirrors',
  },
  {
    id: 'mid-century-modern',
    name: 'Mid-Century Modern',
    vibe: 'vintage',
    era: '1950s–1960s',
    palette: ['#D96B27', '#2E5E4E', '#E3B23C', '#F4EFE6', '#5C4033'],
    textures: ['Oiled walnut', 'Bouclé weave', 'Matte terrazzo'],
    elements: ['Tapered wooden legs', 'Clerestory glass wall', 'Sculptural lounge chair'],
    keywords: ['Functional', 'Organic', 'Retro-clean', 'Geometric'],
    moodTags: ['Warm', 'Balanced', 'Iconic'],
    lighting: 'Crisp afternoon daylight slicing through wide horizontal windows',
  },
  {
    id: 'steampunk',
    name: 'Steampunk',
    vibe: 'vintage',
    era: 'Victorian Retro-Future',
    palette: ['#3B2417', '#6E472B', '#B87333', '#C5A059', '#D9CCB8'],
    textures: ['Riveted copper', 'Distressed saddle leather', 'Tarnished brass gears'],
    elements: ['Clockwork pocket watch', 'Aviator goggles', 'Ironwork observatory dome'],
    keywords: ['Mechanical', 'Inventive', 'Industrial', 'Adventurous'],
    moodTags: ['Metallic', 'Rich', 'Dramatic'],
    lighting: 'Tungsten filament glow drifting through rising steam and dark iron',
  },
  {
    id: 'gothic-romance',
    name: 'Gothic Romance',
    vibe: 'vintage',
    era: '18th–19th Century Gothic',
    palette: ['#130F16', '#3A1120', '#6E1D33', '#9A8C98', '#E5DCE0'],
    textures: ['Crushed velvet', 'Black Chantilly lace', 'Weathered slate'],
    elements: ['Pointed cathedral rose window', 'Wrought-iron chandelier', 'Corseted cloak'],
    keywords: ['Dramatic', 'Poetic', 'Shadowed', 'Velvety'],
    moodTags: ['Dark', 'Passionate', 'Ornate'],
    lighting: 'Moonlight silver and flickering crimson candlelight on stone',
  },
  {
    id: 'vintage-americana',
    name: 'Vintage Americana',
    vibe: 'vintage',
    era: '1950s–1970s',
    palette: ['#B83A2D', '#274C77', '#E6B85C', '#F2E8CF', '#5C4738'],
    textures: ['Selvedge denim', 'Faded enamel signage', 'Sun-bleached canvas'],
    elements: ['Chrome roadside diner', 'Varsity jacket', 'Vintage highway motel sign'],
    keywords: ['Nostalgic', 'Road-trip', 'Weathered', 'Classic'],
    moodTags: ['Heartland', 'Retro', 'Crisp'],
    lighting: 'Late-afternoon highway sun reflecting off polished chrome',
  },
  {
    id: 'rococo-revival',
    name: 'Rococo Revival',
    vibe: 'vintage',
    era: '18th Century France',
    palette: ['#F9EAEB', '#E8B4BC', '#B9D6D3', '#D9B66D', '#FFFBF5'],
    textures: ['Gilded stucco', 'Silk brocade', 'Hand-painted porcelain'],
    elements: ['Carved cabriole mirror', 'Pearl ribbon choker', 'Pastel salon paneling'],
    keywords: ['Ornate', 'Whimsical', 'Aristocratic', 'Delicate'],
    moodTags: ['Pastel', 'Lavish', 'Dreamy'],
    lighting: 'Soft chandelier shimmer diffused across tall draped salon windows',
  },
  {
    id: 'film-noir',
    name: 'Film Noir',
    vibe: 'vintage',
    era: '1940s Cinema',
    palette: ['#0D0D0F', '#26272B', '#595C66', '#A7AAB3', '#EBECEE'],
    textures: ['Wet asphalt', 'Wool fedora felt', 'Silver gelatin film grain'],
    elements: ['Venetian blind shadows', 'Double-breasted overcoat', 'Rainy alley streetlamp'],
    keywords: ['Cinematic', 'High-contrast', 'Mysterious', 'Stark'],
    moodTags: ['Monochrome', 'Moody', 'Sharp'],
    lighting: 'Hard Venetian-blind chiaroscuro with wet pavement reflections',
  },
  {
    id: 'art-nouveau',
    name: 'Art Nouveau',
    vibe: 'vintage',
    era: '1890–1910',
    palette: ['#2C4A3E', '#7A8E6B', '#C99E4E', '#C47451', '#F2E7D3'],
    textures: ['Stained Tiffany glass', 'Wrought bronze', 'Lithograph cotton paper'],
    elements: ['Whiplash floral archway', 'Botanical iron metro sign', 'Flowing embroidered gown'],
    keywords: ['Sinous', 'Botanical', 'Handcrafted', 'Lyrical'],
    moodTags: ['Organic', 'Gilded', 'Poetic'],
    lighting: 'Warm stained-glass luminescence filtering into curved interiors',
  },
  {
    id: 'baroque-opulence',
    name: 'Baroque Opulence',
    vibe: 'vintage',
    era: '17th Century Europe',
    palette: ['#1E1612', '#5B1A18', '#9B6B2E', '#C9A24B', '#E7D8C9'],
    textures: ['Heavy damask', 'Veined dark marble', 'Hammered gold leaf'],
    elements: ['Frescoed vaulted ceiling', 'Gilded picture frame', 'Brocade tailored coat'],
    keywords: ['Theatrical', 'Grandiose', 'Rich', 'Sculptural'],
    moodTags: ['Regal', 'Deep', 'Luminous'],
    lighting: 'Directional Caravaggio spotlight emerging from deep velvet shadow',
  },
  {
    id: 'cassette-futurism',
    name: 'Cassette Futurism',
    vibe: 'vintage',
    era: 'Late 1970s–1980s Sci-Fi',
    palette: ['#202426', '#4A5256', '#D95D24', '#E5B243', '#D8D3C4'],
    textures: ['Textured beige ABS plastic', 'CRT phosphor glass', 'Brushed aluminum switches'],
    elements: ['Chunky mechanical keyboard', 'Magnetic tape reel', 'Modular corridor bulkhead'],
    keywords: ['Tactile', 'Analog-tech', 'Utilitarian', 'Retro-sci-fi'],
    moodTags: ['Industrial', 'Nostalgic', 'Precise'],
    lighting: 'Amber monochrome CRT screen glow inside dim control consoles',
  },
  {
    id: 'old-money',
    name: 'Old Money',
    vibe: 'vintage',
    era: 'Timeless Heritage',
    palette: ['#1B2A41', '#324A5F', '#B69D74', '#E8E2D5', '#F8F6F0'],
    textures: ['Fine merino knit', 'Saddle-stitched leather', 'Polished mahogany'],
    elements: ['Stone estate terrace', 'Tailored navy blazer', 'Sailboat teak deck'],
    keywords: ['Understated', 'Polished', 'Heritage', 'Tailored'],
    moodTags: ['Quiet-luxe', 'Composed', 'Crisp'],
    lighting: 'Golden coastal late-afternoon light over manicured hedges',
  },
  {
    id: 'twee-indie',
    name: 'Twee Indie',
    vibe: 'vintage',
    era: 'Late 2000s–2010s',
    palette: ['#D99B26', '#2B5B6C', '#C85A53', '#F2E5C6', '#4E3829'],
    textures: ['Corduroy ribs', 'Knit wool cardigan', 'Matte instant-film prints'],
    elements: ['Peter Pan collar', 'Vintage bicycle basket', 'Wes Anderson symmetry'],
    keywords: ['Quirky', 'Bookish', 'Playful', 'Storybook'],
    moodTags: ['Cheerful', 'Retro', 'Charming'],
    lighting: 'Soft golden-hour film tint with warm pastel vignette',
  },

  // ======================== NATURE (13) ========================
  {
    id: 'cottagecore',
    name: 'Cottagecore',
    vibe: 'nature',
    era: 'Pastoral Revival',
    palette: ['#5D6E4E', '#A7B48E', '#E8D5B7', '#D49A7C', '#FBF7F0'],
    textures: ['Embroidered cotton', 'Woven willow wicker', 'Raw stoneware'],
    elements: ['Thatched stone cottage', 'Puff-sleeve linen dress', 'Pressed wildflower journal'],
    keywords: ['Pastoral', 'Handmade', 'Gentle', 'Rustic'],
    moodTags: ['Cozy', 'Botanical', 'Serene'],
    lighting: 'Dappled orchard sunlight filtering through lace curtains',
  },
  {
    id: 'solarpunk',
    name: 'Solarpunk',
    vibe: 'nature',
    era: 'Eco-Futurism',
    palette: ['#1D6F52', '#4CAF7A', '#F4C44E', '#E9F4EA', '#2A8FA3'],
    textures: ['Photovoltaic glass', 'Cross-laminated timber', 'Living vertical moss'],
    elements: ['Greenhouse skybridge', 'Wind-turbine spire', 'Breathable hemp utility wear'],
    keywords: ['Optimistic', 'Regenerative', 'Sun-powered', 'Symbiotic'],
    moodTags: ['Fresh', 'Radiant', 'Hopeful'],
    lighting: 'Bright midday sun refracting through terraced glass gardens',
  },
  {
    id: 'goblincore',
    name: 'Goblincore',
    vibe: 'nature',
    era: '2020s Woodland Subculture',
    palette: ['#3A4A2D', '#667546', '#7F5539', '#B08968', '#DDE2C6'],
    textures: ['Velvety forest moss', 'Rough tree bark', 'Tumbled river pebbles'],
    elements: ['Patchwork overalls', 'Foraged mushroom basket', 'Hollow oak lantern'],
    keywords: ['Earthy', 'Untamed', 'Curious', 'Folklore'],
    moodTags: ['Mossy', 'Grounded', 'Playful'],
    lighting: 'Misty woodland canopy light after a soft autumn rain',
  },
  {
    id: 'minimalist-japandi',
    name: 'Minimalist Japandi',
    vibe: 'nature',
    era: 'Contemporary Fusion',
    palette: ['#F3EFE8', '#DDD3C2', '#A89780', '#5A6154', '#2C2A27'],
    textures: ['White oak slats', 'Handmade washi paper', 'Matte lime plaster'],
    elements: ['Low platform silhouette', 'Shoji-inspired partition', 'Sculptural ceramic vessel'],
    keywords: ['Harmonious', 'Restrained', 'Tactile', 'Calm'],
    moodTags: ['Zen', 'Warm-neutral', 'Minimal'],
    lighting: 'Diffused paper-screen daylight casting soft architectural shadows',
  },
  {
    id: 'wabi-sabi',
    name: 'Wabi-Sabi',
    vibe: 'nature',
    era: 'Traditional Japanese Philosophy',
    palette: ['#E7E2D8', '#C2B8A3', '#8C8170', '#5C5549', '#35312B'],
    textures: ['Cracked raku clay', 'Weathered cedar', 'Raw slubbed linen'],
    elements: ['Kintsugi tea bowl', 'Earthen plaster alcove', 'Draped indigo kimono'],
    keywords: ['Imperfect', 'Weathered', 'Contemplative', 'Organic'],
    moodTags: ['Quiet', 'Earthy', 'Timeless'],
    lighting: 'Low oblique afternoon light accentuating subtle surface patina',
  },
  {
    id: 'fairycore',
    name: 'Fairycore',
    vibe: 'nature',
    era: 'Ethereal Fantasy',
    palette: ['#DCE9D5', '#B9D6B0', '#F4D8E1', '#D9C2E9', '#FAF8F2'],
    textures: ['Iridescent organza', 'Dewy petals', 'Sheer embroidered tulle'],
    elements: ['Mossy stone arch', 'Corseted chiffon dress', 'Twinkling vine canopy'],
    keywords: ['Enchanted', 'Gossamer', 'Delicate', 'Woodland'],
    moodTags: ['Whimsical', 'Soft', 'Magical'],
    lighting: 'Shimmering twilight glow catching morning mist and dewdrops',
  },
  {
    id: 'coastal-grandmother',
    name: 'Coastal Grandmother',
    vibe: 'nature',
    era: '2020s Seaside Lifestyle',
    palette: ['#F9F8F4', '#E5DEC9', '#A8C0CF', '#5C7C94', '#C4A882'],
    textures: ['Washed oatmeal linen', 'Cable-knit cotton', 'Bleached driftwood'],
    elements: ['Shingled beach veranda', 'Wide-brim straw hat', 'Hydrangea stoneware pitcher'],
    keywords: ['Breezy', 'Effortless', 'Sun-bleached', 'Relaxed'],
    moodTags: ['Crisp', 'Airy', 'Inviting'],
    lighting: 'Bright ocean breeze daylight bouncing off white clapboard walls',
  },
  {
    id: 'forestcore',
    name: 'Forestcore',
    vibe: 'nature',
    era: 'Contemporary Woodland',
    palette: ['#1B3A2A', '#2F5D42', '#648C63', '#8B6B4A', '#DCE3D5'],
    textures: ['Pine needles', 'Waxed canvas', 'Hand-knitted wool'],
    elements: ['Timber A-frame cabin', 'Lace-up leather boots', 'Fern-lined trail'],
    keywords: ['Deep-woods', 'Crisp', 'Wilderness', 'Restorative'],
    moodTags: ['Verdant', 'Cool-earth', 'Peaceful'],
    lighting: 'Shafts of emerald-tinted sunlight piercing tall evergreen canopies',
  },
  {
    id: 'desert-boho',
    name: 'Desert Boho',
    vibe: 'nature',
    era: 'Southwestern Contemporary',
    palette: ['#C86D49', '#DFA06E', '#EED8BA', '#7E8C69', '#5A3A2B'],
    textures: ['Hand-troweled adobe', 'Woven jute rug', 'Dry pampas grass'],
    elements: ['Arched clay doorway', 'Fringed suede vest', 'Sun-baked cactus courtyard'],
    keywords: ['Arid', 'Sun-drenched', 'Artisanal', 'Free-spirited'],
    moodTags: ['Warm', 'Textured', 'Grounded'],
    lighting: 'Amber desert sunset washing across smooth terracotta walls',
  },
  {
    id: 'botanical-atelier',
    name: 'Botanical Atelier',
    vibe: 'nature',
    era: 'Victorian Conservatory',
    palette: ['#244736', '#4E7A5B', '#A3B899', '#D6B97B', '#F4F1E8'],
    textures: ['Glasshouse ironwork', 'Botanical engraving paper', 'Terracotta pots'],
    elements: ['Arched glass conservatory', 'Canvas gardening apron', 'Specimen drying rack'],
    keywords: ['Curated', 'Scientific', 'Lush', 'Verdant'],
    moodTags: ['Crisp', 'Natural', 'Artful'],
    lighting: 'Humid glasshouse radiance diffusing through misted panes',
  },
  {
    id: 'nordic-hygge',
    name: 'Nordic Hygge',
    vibe: 'nature',
    era: 'Scandinavian Cozy',
    palette: ['#F2EDE4', '#D8C8B4', '#9C8A78', '#5E6B63', '#3D352E'],
    textures: ['Chunky merino throw', 'Pale birchwood', 'Beeswax taper candles'],
    elements: ['Cast-iron hearth', 'Oversized knit sweater', 'Ceramic coffee mug'],
    keywords: ['Comforting', 'Intimate', 'Winter-warm', 'Simple'],
    moodTags: ['Cozy', 'Soft', 'Calm'],
    lighting: 'Warm candlelight softening pale winter twilight indoors',
  },
  {
    id: 'meadowcore',
    name: 'Meadowcore',
    vibe: 'nature',
    era: 'Contemporary Pastoral',
    palette: ['#769F4E', '#B5D178', '#F7D969', '#F4B6C2', '#FBFBF2'],
    textures: ['Gingham cotton', 'Woven straw', 'Soft grass blades'],
    elements: ['Wildflower picnic blanket', 'Tiered sundress', 'Wooden garden gate'],
    keywords: ['Sunlit', 'Joyful', 'Blooming', 'Breezy'],
    moodTags: ['Bright', 'Sweet', 'Fresh'],
    lighting: 'Clear June sunshine illuminating golden fields and wildflowers',
  },
  {
    id: 'eco-brutalism',
    name: 'Eco Brutalism',
    vibe: 'nature',
    era: '2010s–Present',
    palette: ['#5D6360', '#8C928E', '#2F6F4E', '#67A36B', '#DDE2DC'],
    textures: ['Board-formed concrete', 'Cascading ivy', 'Weathered corten steel'],
    elements: ['Cantilevered garden terrace', 'Monolithic planter tower', 'Utility overshirt'],
    keywords: ['Monumental', 'Overgrown', 'Stark-lush', 'Sculptural'],
    moodTags: ['Raw', 'Verdant', 'Bold'],
    lighting: 'Crisp architectural daylight contrasting wet concrete with vivid foliage',
  },

  // ======================== NEON (13) ========================
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    vibe: 'neon',
    era: '1980s–Present Sci-Fi',
    palette: ['#0B0D17', '#1B1F3B', '#FF2A85', '#00F0FF', '#FCEE09'],
    textures: ['Rain-slicked carbon fiber', 'Holographic acrylic', 'Glowing LED mesh'],
    elements: ['Megacity neon skyline', 'Techwear tactical shell', 'Visor AR optics'],
    keywords: ['High-tech', 'Nocturnal', 'Electric', 'Dystopian'],
    moodTags: ['Neon', 'Edgy', 'Futuristic'],
    lighting: 'Electric magenta and cyan reflections shimmering on midnight rain',
  },
  {
    id: 'y2k',
    name: 'Y2K',
    vibe: 'neon',
    era: '1998–2004',
    palette: ['#C8D6E5', '#FF66C4', '#4DA6FF', '#A3F7BF', '#222831'],
    textures: ['Liquid chrome', 'Translucent jelly plastic', 'Iridescent nylon'],
    elements: ['Flip phone charm', 'Metallic puffer vest', 'Blobular 3D typography'],
    keywords: ['Millennial-future', 'Glossy', 'Playful', 'Metallic'],
    moodTags: ['Pop', 'Chrome', 'Upbeat'],
    lighting: 'Specular studio flash gleaming across silvery holographic vinyl',
  },
  {
    id: 'vaporwave',
    name: 'Vaporwave',
    vibe: 'neon',
    era: '2010s Internet Art',
    palette: ['#FF71CE', '#01CDFE', '#05FFA1', '#B967FF', '#2E1A47'],
    textures: ['VHS scanlines', 'Checkered marble tile', 'Glossy 90s CGI'],
    elements: ['Classical marble bust', 'Palm tree silhouette', 'Retro desktop window'],
    keywords: ['Surreal', 'Nostalgic', 'Lo-fi', 'Irony'],
    moodTags: ['Pastel-neon', 'Dreamy', 'Retro-digital'],
    lighting: 'Endless pink-cyan horizon gradient over glossy grid reflections',
  },
  {
    id: 'synthwave',
    name: 'Synthwave',
    vibe: 'neon',
    era: '1980s Retro-Future',
    palette: ['#120428', '#3B0F5C', '#FF2E93', '#FF8C42', '#00D9F5'],
    textures: ['Brushed midnight steel', 'Laser grid vectors', 'Chrome striping'],
    elements: ['Wedge-shaped sports car', 'Segmented sunset sun', 'Arcade cabinet glow'],
    keywords: ['Kinetic', 'Retro-80s', 'Turbo', 'Atmospheric'],
    moodTags: ['Vibrant', 'Nocturnal', 'Bold'],
    lighting: 'Glowing horizon bands radiating ultraviolet and sunset orange',
  },
  {
    id: 'frutiger-aero',
    name: 'Frutiger Aero',
    vibe: 'neon',
    era: '2004–2013',
    palette: ['#00A8E8', '#5CE1E6', '#7ED957', '#FFFFFF', '#007EA7'],
    textures: ['Glossy skeuomorphic glass', 'Suspended water droplets', 'Translucent aurora mesh'],
    elements: ['Floating soap bubbles', 'Sunlit tropical aquarium', 'Curved white tech shell'],
    keywords: ['Hydro-gloss', 'Optimistic', 'Clean', 'Breezy'],
    moodTags: ['Aquamarine', 'Fresh', 'Glossy'],
    lighting: 'Crisp sunlit sky lens flare passing through crystalline water',
  },
  {
    id: 'acid-graphics',
    name: 'Acid Graphics',
    vibe: 'neon',
    era: '2020s Neo-Rave',
    palette: ['#0E0E10', '#CCFF00', '#B026FF', '#D9D9E3', '#FF3B30'],
    textures: ['Distorted chrome foil', 'Halftone dot matrix', 'Thermal heat-map gradients'],
    elements: ['Liquefied display type', 'Metallic wireframe globe', 'Oversized graphic hoodie'],
    keywords: ['Experimental', 'Chaotic', 'Club-culture', 'Sharp'],
    moodTags: ['Electric', 'Acidic', 'Avant-garde'],
    lighting: 'Strobe flash and UV glow cutting across raw monochrome surfaces',
  },
  {
    id: 'cyber-y2k',
    name: 'Cyber Y2K',
    vibe: 'neon',
    era: 'Early 2000s Club-Future',
    palette: ['#12151C', '#8F9BB3', '#00E5FF', '#7B61FF', '#E6EEF8'],
    textures: ['Tribal chrome wire', 'Frosted polycarbonate', 'Reflective ripstop'],
    elements: ['Wrap-around silver shades', 'Cargo parachute pants', 'Matrix-style HUD glyph'],
    keywords: ['Sleek', 'Kinetic', 'Digital', 'Metallic'],
    moodTags: ['Cool-neon', 'Crisp', 'Futuristic'],
    lighting: 'Cold ice-blue LED rim lighting on mirror-polished silver curves',
  },
  {
    id: 'hyperpop-candy',
    name: 'Hyperpop Candy',
    vibe: 'neon',
    era: '2020s Pop Maximalism',
    palette: ['#FF2E9F', '#FFE600', '#00E5FF', '#9D4EDD', '#FFF5FA'],
    textures: ['Inflatable vinyl', 'Glitter resin', '3D glossy balloon foil'],
    elements: ['Platform chunky sneakers', 'Sticker-bombed visor', 'Iridescent star clips'],
    keywords: ['Maximalist', 'Sugary', 'High-voltage', 'Playful'],
    moodTags: ['Saturated', 'Energetic', 'Pop'],
    lighting: 'High-key studio ring lights bursting with rainbow specular reflections',
  },
  {
    id: 'glitchcore',
    name: 'Glitchcore',
    vibe: 'neon',
    era: '2020s Internet Subculture',
    palette: ['#090A0F', '#FF0055', '#00FF9F', '#3A86FF', '#F1F5F9'],
    textures: ['RGB chromatic split', 'Corrupted pixel blocks', 'Static noise overlays'],
    elements: ['Fragmented UI dialog', 'LED face mask', 'Wireframe grid corridor'],
    keywords: ['Disruptive', 'Hyper-digital', 'Raw', 'Kinetic'],
    moodTags: ['Electric', 'Chaotic', 'Sharp'],
    lighting: 'Flickering screen static casting hard cyan and crimson color fringes',
  },
  {
    id: 'memphis-pop',
    name: 'Memphis Pop',
    vibe: 'neon',
    era: '1980s Milan Design',
    palette: ['#FF4D6D', '#FFD166', '#06D6A0', '#118AB2', '#1A1A2E'],
    textures: ['Plastic laminate', 'Squiggle terrazzo', 'Bold screenprint ink'],
    elements: ['Asymmetric geometric shelf', 'Zigzag patterned knit', 'Primary-color totem lamp'],
    keywords: ['Playful', 'Graphic', 'Anti-minimal', 'Geometric'],
    moodTags: ['Vibrant', 'Bold', 'Punchy'],
    lighting: 'Bright even gallery illumination emphasizing sharp graphic shapes',
  },
  {
    id: 'outrun-arcade',
    name: 'Outrun Arcade',
    vibe: 'neon',
    era: '1980s Arcade Culture',
    palette: ['#140C29', '#FF007F', '#FF6B00', '#FFD400', '#00F5D4'],
    textures: ['CRT glass bezel', 'Glossy vinyl decals', 'Neon glass tubing'],
    elements: ['Arcade joystick console', 'Bomber satin jacket', 'Glowing highway horizon'],
    keywords: ['Adrenaline', 'Arcade', 'High-speed', 'Neon-retro'],
    moodTags: ['Energetic', 'Retro', 'Radiant'],
    lighting: 'Pulsing neon marquee glow reflected on dark arcade carpet',
  },
  {
    id: 'holo-chrome',
    name: 'Holo Chrome',
    vibe: 'neon',
    era: '2020s Digital 3D',
    palette: ['#E2E8F0', '#A5F3FC', '#F0ABFC', '#C4B5FD', '#1E293B'],
    textures: ['Liquid mercury metal', 'Prismatic foil', 'Refractive crystal'],
    elements: ['Fluid 3D ribbon sculpture', 'Mirrored visor', 'Minimalist glass podium'],
    keywords: ['Prismatic', 'Sculptural', 'Fluid', 'Luminous'],
    moodTags: ['Iridescent', 'Sleek', 'Modern'],
    lighting: 'Studio softboxes refracting pastel spectrums across polished chrome',
  },
  {
    id: 'dreamcore',
    name: 'Dreamcore',
    vibe: 'neon',
    era: '2020s Surreal Internet',
    palette: ['#9AD1FF', '#F7B2D9', '#FFF3B0', '#B8E0D2', '#4A4E69'],
    textures: ['Soft bloom haze', 'Low-res camcorder grain', 'Cloudy pastel gradients'],
    elements: ['Floating sunlit staircase', 'Endless manicured lawn', 'Vintage CRT television'],
    keywords: ['Liminal', 'Surreal', 'Nostalgic', 'Hazy'],
    moodTags: ['Uncanny', 'Pastel', 'Ethereal'],
    lighting: 'Overexposed dreamlike bloom with impossible soft sky luminescence',
  },

  // ======================== COOL (12) ========================
  {
    id: 'bauhaus',
    name: 'Bauhaus',
    vibe: 'cool',
    era: '1919–1933 Germany',
    palette: ['#D9261C', '#1A4B8C', '#F2C12E', '#F4F1EA', '#181818'],
    textures: ['Tubular chrome steel', 'Matte primary lacquer', 'Grid-printed cotton paper'],
    elements: ['Cantilever steel chair', 'Glass curtain wall', 'Primary circle-triangle-square'],
    keywords: ['Modernist', 'Geometric', 'Rational', 'Iconic'],
    moodTags: ['Crisp', 'Primary', 'Structured'],
    lighting: 'Clean north-facing workshop daylight across geometric volumes',
  },
  {
    id: 'brutalism',
    name: 'Brutalism',
    vibe: 'cool',
    era: '1950s–1970s Architecture',
    palette: ['#2B2D2F', '#5E6368', '#9AA0A6', '#D8DCE0', '#E04F26'],
    textures: ['Raw poured concrete', 'Exposed aggregate', 'Heavy oxidized steel'],
    elements: ['Monolithic concrete tower', 'Recessed geometric window', 'Oversized monochrome coat'],
    keywords: ['Monumental', 'Unapologetic', 'Raw', 'Architectural'],
    moodTags: ['Stark', 'Industrial', 'Bold'],
    lighting: 'Sharp high-contrast daylight carving deep geometric shadows',
  },
  {
    id: 'swiss-international',
    name: 'Swiss International',
    vibe: 'cool',
    era: '1950s–1960s Graphic Design',
    palette: ['#FFFFFF', '#F1F3F5', '#111315', '#E63946', '#1D3557'],
    textures: ['Uncoated archival stock', 'Matte offset ink', 'Anodized aluminum'],
    elements: ['Strict modular grid', 'Neo-grotesque headline', 'Asymmetric poster layout'],
    keywords: ['Objective', 'Typographic', 'Disciplined', 'Timeless'],
    moodTags: ['Ultra-clean', 'Editorial', 'Sharp'],
    lighting: 'Balanced daylight gallery clarity with zero ornamental clutter',
  },
  {
    id: 'liminal-space',
    name: 'Liminal Space',
    vibe: 'cool',
    era: '2020s Atmospheric Photography',
    palette: ['#D6D9CE', '#9DA8A3', '#607378', '#E5DCAB', '#2B3336'],
    textures: ['Acoustic ceiling tiles', 'Low-pile corridor carpet', 'Frosted glass'],
    elements: ['Empty fluorescent hallway', 'Quiet tiled pool', 'Late-night transit lounge'],
    keywords: ['Transitional', 'Hushed', 'Still', 'Atmospheric'],
    moodTags: ['Eerie', 'Muted', 'Minimal'],
    lighting: 'Humming cool-white fluorescent tubes over empty reflective floors',
  },
  {
    id: 'nordic-minimalism',
    name: 'Nordic Minimalism',
    vibe: 'cool',
    era: 'Contemporary Scandinavian',
    palette: ['#F7F9FA', '#DFE5EA', '#9AA8B5', '#4D5C6B', '#1F2933'],
    textures: ['Soap-washed ash wood', 'Matte stoneware', 'Crisp percale cotton'],
    elements: ['Tall white-framed window', 'Clean-lined wool coat', 'Slim pendant luminaire'],
    keywords: ['Airy', 'Clutter-free', 'Functional', 'Quiet'],
    moodTags: ['Cool-neutral', 'Serene', 'Pure'],
    lighting: 'Pale northern daylight amplified by bright matte-white surfaces',
  },
  {
    id: 'cyber-minimalism',
    name: 'Cyber Minimalism',
    vibe: 'cool',
    era: '2020s Tech Design',
    palette: ['#0A0C10', '#181C24', '#38BDF8', '#94A3B8', '#F8FAFC'],
    textures: ['Bead-blasted titanium', 'Smoked glass', 'Fine micro-dot grid'],
    elements: ['Borderless HUD interface', 'Monochrome technical shell', 'Precision CNC dial'],
    keywords: ['Precision', 'Sleek', 'Data-driven', 'Clean'],
    moodTags: ['Technical', 'Dark-cool', 'Modern'],
    lighting: 'Subtle cyan edge illumination floating in deep obsidian space',
  },
  {
    id: 'arctic-glass',
    name: 'Arctic Glass',
    vibe: 'cool',
    era: 'Contemporary Glacial',
    palette: ['#ECF8FF', '#BEE3F8', '#63B3ED', '#2B6CB0', '#1A365D'],
    textures: ['Frosted acrylic', 'Crystalline ice facets', 'Brushed silver'],
    elements: ['Glass pavilion facade', 'Translucent rain trench', 'Sculpted ice glassware'],
    keywords: ['Crystalline', 'Glacial', 'Translucent', 'Crisp'],
    moodTags: ['Icy', 'Pure', 'Luminous'],
    lighting: 'Blue-hour polar skylight refracting through frosted glass layers',
  },
  {
    id: 'monochrome-editorial',
    name: 'Monochrome Editorial',
    vibe: 'cool',
    era: 'High-Fashion Contemporary',
    palette: ['#0A0A0A', '#2B2B2B', '#6E6E6E', '#C7C7C7', '#FAFAFA'],
    textures: ['Structured wool gabardine', 'Glossy art-book stock', 'Polished obsidian'],
    elements: ['Sculptural oversized blazer', 'Minimal concrete plinth', 'High-contrast serif masthead'],
    keywords: ['Chic', 'Editorial', 'Architectural', 'Timeless'],
    moodTags: ['Monochrome', 'Refined', 'Confident'],
    lighting: 'Crisp studio beauty-dish lighting sculpting clean tonal gradients',
  },
  {
    id: 'industrial-loft',
    name: 'Industrial Loft',
    vibe: 'cool',
    era: 'Urban Adaptive Reuse',
    palette: ['#26292E', '#4F565E', '#8A7968', '#C5C9CE', '#A64B2A'],
    textures: ['Blackened steel beams', 'Sealed concrete floor', 'Reclaimed brick'],
    elements: ['Steel-mullion factory window', 'Exposed ductwork', 'Workwear canvas jacket'],
    keywords: ['Urban', 'Utilitarian', 'Spacious', 'Raw'],
    moodTags: ['Grounded', 'Cool-industrial', 'Honest'],
    lighting: 'Broad overcast skylight streaming through towering warehouse grids',
  },
  {
    id: 'ethereal-celestial',
    name: 'Ethereal Celestial',
    vibe: 'cool',
    era: 'Astral Modern',
    palette: ['#0F172A', '#1E2952', '#4F5D95', '#C7D2FE', '#E9C46A'],
    textures: ['Midnight silk', 'Fine gold constellation foil', 'Opaline glass'],
    elements: ['Brass astrolabe', 'Star-chart tapestry', 'Flowing pleated cape'],
    keywords: ['Cosmic', 'Mystical', 'Luminous', 'Nocturnal'],
    moodTags: ['Starlit', 'Dreamy', 'Regal'],
    lighting: 'Silvery moonlight and fine gilded starlight over deep indigo',
  },
  {
    id: 'mermaidcore',
    name: 'Mermaidcore',
    vibe: 'cool',
    era: '2020s Oceanic Fantasy',
    palette: ['#0F4C5C', '#2EC4B6', '#A8E6CF', '#E0BBE4', '#F0F9FF'],
    textures: ['Mother-of-pearl sheen', 'Wet silk chiffon', 'Iridescent sequin mesh'],
    elements: ['Draped halter silhouette', 'Sculptural shell jewelry', 'Sunlit underwater ripples'],
    keywords: ['Iridescent', 'Aquatic', 'Fluid', 'Shimmering'],
    moodTags: ['Pearlescent', 'Cool', 'Enchanting'],
    lighting: 'Caustic sunlight patterns dancing across turquoise tidal water',
  },
  {
    id: 'space-age-mod',
    name: 'Space Age Mod',
    vibe: 'cool',
    era: '1960s Atomic Future',
    palette: ['#F8FAFC', '#CBD5E1', '#2563EB', '#F97316', '#0F172A'],
    textures: ['Molded glossy fiberglass', 'Polished chrome dome', 'Vinyl patent leather'],
    elements: ['Bubble pod chair', 'Circular porthole doorway', 'Go-go geometric shift dress'],
    keywords: ['Atomic', 'Curvilinear', 'Futuristic', 'Clean'],
    moodTags: ['Retro-future', 'Crisp', 'Playful'],
    lighting: 'Bright laboratory-white reflection across curved fiberglass shells',
  },

  // ======================== WARM (12) ========================
  {
    id: 'mediterranean-terracotta',
    name: 'Mediterranean Terracotta',
    vibe: 'warm',
    era: 'Timeless Coastal Europe',
    palette: ['#C85A32', '#E29D6B', '#F4E9DA', '#4E7A5B', '#2C5E8A'],
    textures: ['Sun-baked terracotta tile', 'Limewashed stucco', 'Hand-glazed majolica'],
    elements: ['Whitewashed coastal arch', 'Olive grove pergola', 'Breezy linen resort shirt'],
    keywords: ['Sun-kissed', 'Rustic-luxe', 'Coastal', 'Inviting'],
    moodTags: ['Earthy', 'Radiant', 'Warm'],
    lighting: 'High Mediterranean afternoon sun casting cobalt-edged shadows',
  },
  {
    id: 'grandmillennial',
    name: 'Grandmillennial',
    vibe: 'warm',
    era: '2020s Modern Traditional',
    palette: ['#F7F1E5', '#D97B84', '#3D6B59', '#3B5998', '#D4A359'],
    textures: ['Chintz floral cotton', 'Pleated silk lampshade', 'Woven rattan'],
    elements: ['Blue-and-white ginger jar', 'Scalloped needlepoint pillow', 'Monogrammed cardigan'],
    keywords: ['Charming', 'Layered', 'Heirloom', 'Cheerful'],
    moodTags: ['Warm', 'Nostalgic', 'Preppy'],
    lighting: 'Soft morning sunshine warming patterned parlor drapes',
  },
  {
    id: 'golden-hour-indie',
    name: 'Golden Hour Indie',
    vibe: 'warm',
    era: 'Contemporary Film',
    palette: ['#F29F05', '#D96B27', '#A63C24', '#F5D6A7', '#4A2C2A'],
    textures: ['35mm warm film grain', 'Sun-faded cotton', 'Amber tinted glass'],
    elements: ['Rooftop string lights', 'Vintage analog SLR', 'Relaxed vintage denim'],
    keywords: ['Cinematic', 'Amber', 'Nostalgic', 'Intimate'],
    moodTags: ['Glowing', 'Warm', 'Romantic'],
    lighting: 'Low sunset flare bathing scenes in honeyed amber warmth',
  },
  {
    id: 'warm-minimalism',
    name: 'Warm Minimalism',
    vibe: 'warm',
    era: '2020s Interior Design',
    palette: ['#F5F0E8', '#E0D3C0', '#C2A88B', '#8C6E54', '#46372C'],
    textures: ['Honed travertine', 'Soft ivory bouclé', 'Brushed warm bronze'],
    elements: ['Curved plaster niche', 'Tailored camel coat', 'Sculptural travertine table'],
    keywords: ['Serene', 'Tactile', 'Refined', 'Organic'],
    moodTags: ['Sand-toned', 'Calm', 'Elevated'],
    lighting: 'Gentle golden daylight gliding across curved plaster walls',
  },
  {
    id: 'moroccan-riad',
    name: 'Moroccan Riad',
    vibe: 'warm',
    era: 'Traditional Maghreb Craft',
    palette: ['#B84A2E', '#D98A2B', '#1F6E6C', '#F2E3C9', '#5E2B22'],
    textures: ['Hand-cut zellige tile', 'Tadelakt lime plaster', 'Pierced brass lantern'],
    elements: ['Horseshoe courtyard arch', 'Tiled reflection fountain', 'Embroidered kaftan'],
    keywords: ['Artisanal', 'Intricate', 'Courtyard', 'Spice-toned'],
    moodTags: ['Rich', 'Exotic', 'Warm'],
    lighting: 'Patterned lantern filigree glowing beside sunlit tiled pools',
  },
  {
    id: 'bohemian-maximalism',
    name: 'Bohemian Maximalism',
    vibe: 'warm',
    era: '1970s–Present Eclectic',
    palette: ['#B5382A', '#E09F3E', '#2A6F68', '#8F4F6E', '#F4E4C8'],
    textures: ['Kilim woven wool', 'Macramé cotton cord', 'Tasseled velvet'],
    elements: ['Layered patterned rugs', 'Rattan peacock chair', 'Embroidered kimono layer'],
    keywords: ['Eclectic', 'Expressive', 'Layered', 'Free-spirited'],
    moodTags: ['Vibrant', 'Cozy', 'Artistic'],
    lighting: 'Warm stained-glass and sunlit plants casting rich layered shadows',
  },
  {
    id: 'coquette-pastel',
    name: 'Coquette Pastel',
    vibe: 'warm',
    era: '2020s Romantic Revival',
    palette: ['#FFF6F8', '#FADADD', '#E89EB8', '#D9C5B2', '#7D4F50'],
    textures: ['Satin ribbon', 'Pointelle knit cotton', 'Eyelet lace'],
    elements: ['Silk ballet flats', 'Vintage vanity mirror', 'Pearl-trimmed cardigan'],
    keywords: ['Delicate', 'Feminine', 'Ribboned', 'Sweet'],
    moodTags: ['Blush', 'Soft', 'Romantic'],
    lighting: 'Airy diffused window light tinted with rosy cream warmth',
  },
  {
    id: 'retro-70s-groovy',
    name: '70s Groovy Retro',
    vibe: 'warm',
    era: '1970s Pop Culture',
    palette: ['#D95D24', '#E6A82E', '#6B7A3A', '#6E3B28', '#F5E6CA'],
    textures: ['Shag pile carpet', 'Wide-wale corduroy', 'Amber tinted acrylic'],
    elements: ['Sunken conversation pit', 'Flared trousers', 'Psychedelic wave typography'],
    keywords: ['Funky', 'Earth-warm', 'Nostalgic', 'Expressive'],
    moodTags: ['Retro', 'Playful', 'Sunny'],
    lighting: 'Warm orange globe-lamp glow in wood-paneled lounges',
  },
  {
    id: 'california-surf',
    name: 'California Surf',
    vibe: 'warm',
    era: '1960s–Present West Coast',
    palette: ['#F4A261', '#E76F51', '#2A9D8F', '#F7EBD9', '#264653'],
    textures: ['Sun-bleached canvas', 'Resin surfboard gloss', 'Washed terry cloth'],
    elements: ['Palm-lined boardwalk', 'Retro striped tee', 'Wood-paneled beach wagon'],
    keywords: ['Sun-soaked', 'Laid-back', 'Coastal', 'Carefree'],
    moodTags: ['Sunny', 'Breezy', 'Warm'],
    lighting: 'Hazy Pacific beach sun fading into warm coral twilight',
  },
  {
    id: 'autumnal-hearth',
    name: 'Autumnal Hearth',
    vibe: 'warm',
    era: 'Seasonal Cozy',
    palette: ['#8C3B24', '#C46D2E', '#D9A441', '#593426', '#EFE3D0'],
    textures: ['Brushed flannel', 'Hand-thrown stoneware', 'Crackling cedar logs'],
    elements: ['Stone fireplace mantel', 'Cable-knit scarf', 'Copper cider kettle'],
    keywords: ['Harvest', 'Spiced', 'Toasty', 'Comforting'],
    moodTags: ['Crisp-warm', 'Cozy', 'Earthy'],
    lighting: 'Flickering hearth firelight meeting crisp October dusk',
  },
  {
    id: 'soft-kawaii',
    name: 'Soft Kawaii',
    vibe: 'warm',
    era: 'Contemporary Tokyo Pastel',
    palette: ['#FFD6E0', '#FFF1C9', '#C7F2E3', '#D9D2FF', '#FF8FAB'],
    textures: ['Plush fleece', 'Matte pastel vinyl', 'Frosted resin charms'],
    elements: ['Rounded pastel cafe', 'Oversized bow cardigan', 'Miniature character stationery'],
    keywords: ['Adorable', 'Rounded', 'Cheerful', 'Gentle'],
    moodTags: ['Sweet', 'Pastel', 'Joyful'],
    lighting: 'Bright cotton-candy daylight with soft studio diffusion',
  },
  {
    id: 'sunlit-provencal',
    name: 'Sunlit Provençal',
    vibe: 'warm',
    era: 'Southern France Country',
    palette: ['#F3E8D2', '#E5B85B', '#9D8EC1', '#6E8558', '#C67B5C'],
    textures: ['Stone-washed linen', 'Chalky ochre plaster', 'Aged limestone'],
    elements: ['Painted wooden shutters', 'Lavender market basket', 'Wrought-iron bistro table'],
    keywords: ['Provincial', 'Fragrant', 'Sun-drenched', 'Timeless'],
    moodTags: ['Honeyed', 'Romantic', 'Pastoral'],
    lighting: 'Luminous southern French afternoon light warming ochre facades',
  },
];

export function hexToRgb(hex: string): RgbColor {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = Number.parseInt(full, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function formatRgb(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgb(${r}, ${g}, ${b})`;
}

/** 根据 WCAG 相对亮度自动返回高对比度前景色（深灰或纯白） */
export function getContrastTextColor(hex: string): '#111827' | '#FFFFFF' {
  const { r, g, b } = hexToRgb(hex);
  const linearize = (channel: number) => {
    const s = channel / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
  return luminance > 0.34 ? '#111827' : '#FFFFFF';
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

export function rgbToHex({ r, g, b }: RgbColor): string {
  const toHex = (v: number) => clampByte(v).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/** 跨美学调色板 RGB 线性融合，用于合成桥接过渡色 */
export function mixHexColors(hexA: string, hexB: string, ratio = 0.5): string {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const t = Math.max(0, Math.min(1, ratio));
  return rgbToHex({
    r: a.r * (1 - t) + b.r * t,
    g: a.g * (1 - t) + b.g * t,
    b: a.b * (1 - t) + b.b * t,
  });
}

export function filterAestheticsByVibe(filter: AestheticFilter): AestheticItem[] {
  if (filter === 'all') return [...AESTHETICS];
  return AESTHETICS.filter((item) => item.vibe === filter);
}

/** 基于 Web Crypto 的无重复单一美学抽签 */
export function drawUniqueAesthetic(
  filter: AestheticFilter,
  seenIds: ReadonlySet<string>
): { item: AestheticItem; poolReset: boolean } {
  const pool = filterAestheticsByVibe(filter);
  const unseen = pool.filter((item) => !seenIds.has(item.id));
  if (unseen.length > 0) {
    return { item: unseen[randomInt(unseen.length)], poolReset: false };
  }
  const fresh = shuffle(pool);
  return { item: fresh[0], poolReset: true };
}

/** 双美学混搭挑战（Fusion Mode）：无重复抽取 2 种不同流派并合成 5 色跨界调色板 */
export function drawFusionAesthetic(
  filter: AestheticFilter,
  lastPairId?: string
): FusionAesthetic {
  const pool = filterAestheticsByVibe(filter);
  const workingPool = pool.length >= 2 ? pool : [...AESTHETICS];

  let first: AestheticItem = workingPool[0];
  let second: AestheticItem = workingPool[1];

  for (let attempt = 0; attempt < 6; attempt++) {
    const shuffled = shuffle(workingPool);
    first = shuffled[0];
    second = shuffled[1];
    const pairKey = [first.id, second.id].sort().join('__');
    if (pairKey !== lastPairId) break;
  }

  const bridgeColor = mixHexColors(first.palette[1], second.palette[1], 0.5);
  const palette: [string, string, string, string, string] = [
    first.palette[0],
    first.palette[2],
    bridgeColor,
    second.palette[2],
    second.palette[4],
  ];

  const dedupe = (items: string[], max: number) => {
    const set = new Set<string>();
    const out: string[] = [];
    for (const item of items) {
      if (!set.has(item)) {
        set.add(item);
        out.push(item);
      }
      if (out.length >= max) break;
    }
    return out;
  };

  return {
    id: `${first.id}__${second.id}`,
    name: `${first.name} × ${second.name}`,
    primary: first,
    secondary: second,
    palette,
    textures: dedupe(
      [first.textures[0], second.textures[0], first.textures[1], second.textures[1]],
      4
    ),
    elements: dedupe(
      [first.elements[0], second.elements[0], first.elements[1], second.elements[1]],
      4
    ),
    keywords: dedupe(
      [first.keywords[0], second.keywords[0], first.keywords[1], second.keywords[1]],
      4
    ),
    moodTags: dedupe([first.moodTags[0], second.moodTags[0], first.moodTags[1]], 3),
    lighting: `${first.lighting}; blended with ${second.lighting.toLowerCase()}`,
  };
}

/** 导出标准 CSS 自定义属性（`:root { --aesthetic-1: ... }`） */
export function buildCssVariables(
  palette: readonly string[],
  aestheticName: string
): string {
  const safeName = aestheticName.replace(/\*\//g, '');
  const lines = [
    `/* ${safeName} — randomgroup.org */`,
    ':root {',
    ...palette.map((hex, index) => {
      const { r, g, b } = hexToRgb(hex);
      return `  --aesthetic-${index + 1}: ${hex.toUpperCase()}; /* rgb(${r}, ${g}, ${b}) */`;
    }),
    '}',
  ];
  return lines.join('\n');
}
