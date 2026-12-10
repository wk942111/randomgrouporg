import { randomInt, shuffle } from '@/utils/random';

/** 8 个标准 Emoji 分类 */
export const EMOJI_CATEGORIES = [
  'smileys',
  'people',
  'animals',
  'food',
  'travel',
  'activities',
  'objects',
  'symbols',
] as const;

export type EmojiCategory = (typeof EMOJI_CATEGORIES)[number];

export interface EmojiItem {
  /** 标准 Unicode Emoji 字符 */
  char: string;
  /** 清晰英文名称，用于无障碍朗读、提示与导出 */
  name: string;
  category: EmojiCategory;
}

/** 每个分类的代表性图标，用于筛选药丸 */
export const CATEGORY_ICONS: Record<EmojiCategory, string> = {
  smileys: '😀',
  people: '👋',
  animals: '🐶',
  food: '🍕',
  travel: '✈️',
  activities: '⚽',
  objects: '💡',
  symbols: '❤️',
};

type EmojiRow = [string, string];

const RAW_BY_CATEGORY: Record<EmojiCategory, readonly EmojiRow[]> = {
  smileys: [
    ['😀', 'Grinning Face'],
    ['😃', 'Grinning Face with Big Eyes'],
    ['😄', 'Grinning Face with Smiling Eyes'],
    ['😁', 'Beaming Face with Smiling Eyes'],
    ['😆', 'Grinning Squinting Face'],
    ['😅', 'Grinning Face with Sweat'],
    ['😂', 'Face with Tears of Joy'],
    ['🤣', 'Rolling on the Floor Laughing'],
    ['😊', 'Smiling Face with Smiling Eyes'],
    ['😇', 'Smiling Face with Halo'],
    ['🙂', 'Slightly Smiling Face'],
    ['😉', 'Winking Face'],
    ['😌', 'Relieved Face'],
    ['😍', 'Smiling Face with Heart-Eyes'],
    ['🥰', 'Smiling Face with Hearts'],
    ['😘', 'Face Blowing a Kiss'],
    ['😋', 'Face Savoring Food'],
    ['😛', 'Face with Tongue'],
    ['😜', 'Winking Face with Tongue'],
    ['🤪', 'Zany Face'],
    ['🤨', 'Face with Raised Eyebrow'],
    ['🧐', 'Face with Monocle'],
    ['🤓', 'Nerd Face'],
    ['😎', 'Smiling Face with Sunglasses'],
    ['🤩', 'Star-Struck'],
    ['🥳', 'Partying Face'],
    ['😏', 'Smirking Face'],
    ['🤔', 'Thinking Face'],
    ['😴', 'Sleeping Face'],
    ['🤯', 'Exploding Head'],
    ['😱', 'Face Screaming in Fear'],
    ['🥶', 'Cold Face'],
  ],
  people: [
    ['👍', 'Thumbs Up'],
    ['👎', 'Thumbs Down'],
    ['👏', 'Clapping Hands'],
    ['🙌', 'Raising Hands'],
    ['🤝', 'Handshake'],
    ['🙏', 'Folded Hands'],
    ['👌', 'OK Hand'],
    ['✌️', 'Victory Hand'],
    ['🤞', 'Crossed Fingers'],
    ['🤟', 'Love-You Gesture'],
    ['🤘', 'Sign of the Horns'],
    ['🤙', 'Call Me Hand'],
    ['👋', 'Waving Hand'],
    ['✋', 'Raised Hand'],
    ['🖖', 'Vulcan Salute'],
    ['💪', 'Flexed Biceps'],
    ['✍️', 'Writing Hand'],
    ['🤳', 'Selfie'],
    ['👀', 'Eyes'],
    ['🧠', 'Brain'],
    ['👶', 'Baby'],
    ['👧', 'Girl'],
    ['👦', 'Boy'],
    ['👩', 'Woman'],
    ['👨', 'Man'],
    ['👵', 'Older Woman'],
    ['👴', 'Older Man'],
    ['💃', 'Woman Dancing'],
    ['🕺', 'Man Dancing'],
    ['👸', 'Princess'],
    ['🤴', 'Prince'],
    ['🧙', 'Mage'],
  ],
  animals: [
    ['🐶', 'Dog Face'],
    ['🐱', 'Cat Face'],
    ['🐭', 'Mouse Face'],
    ['🐹', 'Hamster'],
    ['🐰', 'Rabbit Face'],
    ['🦊', 'Fox'],
    ['🐻', 'Bear'],
    ['🐼', 'Panda'],
    ['🐨', 'Koala'],
    ['🐯', 'Tiger Face'],
    ['🦁', 'Lion'],
    ['🐮', 'Cow Face'],
    ['🐷', 'Pig Face'],
    ['🐸', 'Frog'],
    ['🐵', 'Monkey Face'],
    ['🐔', 'Chicken'],
    ['🐧', 'Penguin'],
    ['🐦', 'Bird'],
    ['🦉', 'Owl'],
    ['🐺', 'Wolf'],
    ['🐴', 'Horse Face'],
    ['🦄', 'Unicorn'],
    ['🐝', 'Honeybee'],
    ['🦋', 'Butterfly'],
    ['🐢', 'Turtle'],
    ['🐙', 'Octopus'],
    ['🐳', 'Spouting Whale'],
    ['🐬', 'Dolphin'],
    ['🌸', 'Cherry Blossom'],
    ['🌻', 'Sunflower'],
    ['🌵', 'Cactus'],
    ['🌴', 'Palm Tree'],
  ],
  food: [
    ['🍎', 'Red Apple'],
    ['🍐', 'Pear'],
    ['🍊', 'Tangerine'],
    ['🍋', 'Lemon'],
    ['🍌', 'Banana'],
    ['🍉', 'Watermelon'],
    ['🍇', 'Grapes'],
    ['🍓', 'Strawberry'],
    ['🍒', 'Cherries'],
    ['🍑', 'Peach'],
    ['🍍', 'Pineapple'],
    ['🥥', 'Coconut'],
    ['🥑', 'Avocado'],
    ['🍅', 'Tomato'],
    ['🌶️', 'Hot Pepper'],
    ['🌽', 'Ear of Corn'],
    ['🥕', 'Carrot'],
    ['🍞', 'Bread'],
    ['🥐', 'Croissant'],
    ['🧀', 'Cheese Wedge'],
    ['🍕', 'Pizza'],
    ['🍔', 'Hamburger'],
    ['🍟', 'French Fries'],
    ['🌭', 'Hot Dog'],
    ['🌮', 'Taco'],
    ['🍣', 'Sushi'],
    ['🍜', 'Steaming Bowl'],
    ['🍩', 'Doughnut'],
    ['🍪', 'Cookie'],
    ['🎂', 'Birthday Cake'],
    ['☕', 'Hot Beverage'],
    ['🍵', 'Teacup Without Handle'],
  ],
  travel: [
    ['🚗', 'Automobile'],
    ['🚕', 'Taxi'],
    ['🚌', 'Bus'],
    ['🚑', 'Ambulance'],
    ['🚒', 'Fire Engine'],
    ['🚲', 'Bicycle'],
    ['🛵', 'Motor Scooter'],
    ['✈️', 'Airplane'],
    ['🚀', 'Rocket'],
    ['⛵', 'Sailboat'],
    ['🚢', 'Ship'],
    ['🚂', 'Locomotive'],
    ['🗺️', 'World Map'],
    ['🏔️', 'Snow-Capped Mountain'],
    ['🌋', 'Volcano'],
    ['🏖️', 'Beach with Umbrella'],
    ['🏝️', 'Desert Island'],
    ['🏜️', 'Desert'],
    ['🏕️', 'Camping'],
    ['🏙️', 'Cityscape'],
    ['🗼', 'Tokyo Tower'],
    ['🗽', 'Statue of Liberty'],
    ['🏯', 'Japanese Castle'],
    ['🏰', 'Castle'],
    ['🎡', 'Ferris Wheel'],
    ['🎢', 'Roller Coaster'],
    ['⛺', 'Tent'],
    ['🌈', 'Rainbow'],
    ['☀️', 'Sun'],
    ['🌙', 'Crescent Moon'],
    ['⭐', 'Star'],
    ['🔥', 'Fire'],
  ],
  activities: [
    ['⚽', 'Soccer Ball'],
    ['🏀', 'Basketball'],
    ['🏈', 'American Football'],
    ['⚾', 'Baseball'],
    ['🎾', 'Tennis'],
    ['🏐', 'Volleyball'],
    ['🎱', 'Pool 8 Ball'],
    ['🏓', 'Ping Pong'],
    ['🏸', 'Badminton'],
    ['🥊', 'Boxing Glove'],
    ['⛳', 'Flag in Hole'],
    ['🎯', 'Bullseye'],
    ['🎳', 'Bowling'],
    ['🎮', 'Video Game'],
    ['🎲', 'Game Die'],
    ['🧩', 'Puzzle Piece'],
    ['♟️', 'Chess Pawn'],
    ['🎭', 'Performing Arts'],
    ['🎨', 'Artist Palette'],
    ['🎬', 'Clapper Board'],
    ['🎤', 'Microphone'],
    ['🎧', 'Headphone'],
    ['🎼', 'Musical Score'],
    ['🎹', 'Musical Keyboard'],
    ['🥁', 'Drum'],
    ['🎸', 'Guitar'],
    ['🎻', 'Violin'],
    ['🏆', 'Trophy'],
    ['🥇', '1st Place Medal'],
    ['🎖️', 'Military Medal'],
    ['🎉', 'Party Popper'],
    ['🎊', 'Confetti Ball'],
  ],
  objects: [
    ['⌚', 'Watch'],
    ['📱', 'Mobile Phone'],
    ['💻', 'Laptop'],
    ['⌨️', 'Keyboard'],
    ['🖥️', 'Desktop Computer'],
    ['📷', 'Camera'],
    ['📹', 'Video Camera'],
    ['📺', 'Television'],
    ['📻', 'Radio'],
    ['🧭', 'Compass'],
    ['⏰', 'Alarm Clock'],
    ['💡', 'Light Bulb'],
    ['🔦', 'Flashlight'],
    ['🕯️', 'Candle'],
    ['📚', 'Books'],
    ['📖', 'Open Book'],
    ['✏️', 'Pencil'],
    ['✂️', 'Scissors'],
    ['🔑', 'Key'],
    ['🔒', 'Locked'],
    ['🔨', 'Hammer'],
    ['🔧', 'Wrench'],
    ['🧲', 'Magnet'],
    ['💎', 'Gem Stone'],
    ['💍', 'Ring'],
    ['🎁', 'Wrapped Gift'],
    ['🎀', 'Ribbon'],
    ['🎈', 'Balloon'],
    ['✉️', 'Envelope'],
    ['📦', 'Package'],
    ['👑', 'Crown'],
    ['🎒', 'Backpack'],
  ],
  symbols: [
    ['❤️', 'Red Heart'],
    ['🧡', 'Orange Heart'],
    ['💛', 'Yellow Heart'],
    ['💚', 'Green Heart'],
    ['💙', 'Blue Heart'],
    ['💜', 'Purple Heart'],
    ['🖤', 'Black Heart'],
    ['💔', 'Broken Heart'],
    ['❣️', 'Heart Exclamation'],
    ['💕', 'Two Hearts'],
    ['💞', 'Revolving Hearts'],
    ['💓', 'Beating Heart'],
    ['💗', 'Growing Heart'],
    ['💖', 'Sparkling Heart'],
    ['💘', 'Heart with Arrow'],
    ['💝', 'Heart with Ribbon'],
    ['💟', 'Heart Decoration'],
    ['✨', 'Sparkles'],
    ['⚡', 'High Voltage'],
    ['💥', 'Collision'],
    ['💫', 'Dizzy'],
    ['💯', 'Hundred Points'],
    ['✅', 'Check Mark Button'],
    ['❌', 'Cross Mark'],
    ['❓', 'Red Question Mark'],
    ['❗', 'Red Exclamation Mark'],
    ['♻️', 'Recycling Symbol'],
    ['🔔', 'Bell'],
    ['🎵', 'Musical Note'],
    ['🎶', 'Musical Notes'],
    ['♾️', 'Infinity'],
    ['☮️', 'Peace Symbol'],
  ],
};

/** 全部 256 个精选跨平台稳定 Emoji */
export const EMOJIS: readonly EmojiItem[] = EMOJI_CATEGORIES.flatMap((category) =>
  RAW_BY_CATEGORY[category].map(([char, name]) => ({ char, name, category }))
);

/** 每个分类的 Emoji 数量 */
export const EMOJI_COUNTS_BY_CATEGORY: Record<EmojiCategory, number> = Object.fromEntries(
  EMOJI_CATEGORIES.map((category) => [category, RAW_BY_CATEGORY[category].length])
) as Record<EmojiCategory, number>;

/** 按所选分类过滤 Emoji */
export function filterEmojis(categories: readonly EmojiCategory[]): EmojiItem[] {
  const selected = new Set(categories);
  return EMOJIS.filter((item) => selected.has(item.category));
}

/** 从候选池中抽取指定数量的 Emoji（支持允许/不允许重复） */
export function pickEmojis(
  pool: readonly EmojiItem[],
  count: number,
  noRepeats: boolean
): EmojiItem[] {
  if (pool.length === 0 || count <= 0) return [];
  if (noRepeats) {
    return shuffle(pool).slice(0, Math.min(count, pool.length));
  }
  return Array.from({ length: count }, () => pool[randomInt(pool.length)]);
}

/**
 * 抽取跨类别 Emoji 故事/猜词组合：
 * 优先从不同分类中各抽取 1 个，提升联想和讲故事的趣味性。
 */
export function pickStoryEmojis(count: number): EmojiItem[] {
  const chosenCategories = shuffle(EMOJI_CATEGORIES).slice(
    0,
    Math.min(count, EMOJI_CATEGORIES.length)
  );
  const picked: EmojiItem[] = chosenCategories.map((category) => {
    const items = RAW_BY_CATEGORY[category];
    const [char, name] = items[randomInt(items.length)];
    return { char, name, category };
  });
  return shuffle(picked);
}
