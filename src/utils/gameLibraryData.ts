import { createPrivateHash } from '@/utils/privateHash';
import { parseLines } from '@/utils/random';

export type GameCategory = 'party' | 'tabletop' | 'coop' | 'indie' | 'strategy' | 'solo';
export type PlayerBucket = 'solo' | 'duo' | 'small' | 'party';
export type DurationBucket = 'quick' | 'medium' | 'long';
export type PlatformFormat = 'verbal' | 'tabletop' | 'pcConsole' | 'mobile';

export interface CuratedGame {
  id: string;
  title: string;
  category: GameCategory;
  players: readonly PlayerBucket[];
  playerRange: string;
  duration: DurationBucket;
  durationMins: string;
  formats: readonly PlatformFormat[];
}

export interface BacklogEntry {
  id: string;
  title: string;
  weight: number;
}

export const GAME_CATEGORIES: readonly GameCategory[] = [
  'party',
  'tabletop',
  'coop',
  'indie',
  'strategy',
  'solo',
];

export const PLAYER_BUCKETS: readonly PlayerBucket[] = ['solo', 'duo', 'small', 'party'];
export const DURATION_BUCKETS: readonly DurationBucket[] = ['quick', 'medium', 'long'];
export const PLATFORM_FORMATS: readonly PlatformFormat[] = [
  'verbal',
  'tabletop',
  'pcConsole',
  'mobile',
];

type RawGameTuple = readonly [
  id: string,
  title: string,
  category: GameCategory,
  players: readonly PlayerBucket[],
  playerRange: string,
  duration: DurationBucket,
  durationMins: string,
  formats: readonly PlatformFormat[],
];

const RAW_GAMES: readonly RawGameTuple[] = [
  // 1. Party & Icebreakers (28)
  ['p01', 'Codenames', 'party', ['small', 'party'], '4–8+', 'quick', '15 min', ['tabletop', 'mobile']],
  ['p02', 'Wavelength', 'party', ['duo', 'small', 'party'], '2–12', 'medium', '30 min', ['tabletop', 'mobile']],
  ['p03', 'Jackbox Quiplash', 'party', ['small', 'party'], '3–8', 'quick', '15 min', ['pcConsole', 'mobile']],
  ['p04', 'Mafia / Werewolf', 'party', ['party'], '6–16', 'medium', '30 min', ['verbal', 'tabletop']],
  ['p05', 'Spyfall', 'party', ['small', 'party'], '3–8', 'quick', '10 min', ['verbal', 'tabletop', 'mobile']],
  ['p06', 'Two Truths and a Lie', 'party', ['duo', 'small', 'party'], '2–15', 'quick', '10 min', ['verbal']],
  ['p07', 'Charades', 'party', ['small', 'party'], '4–16', 'quick', '15 min', ['verbal', 'mobile']],
  ['p08', 'Taboo', 'party', ['small', 'party'], '4–10', 'medium', '30 min', ['tabletop', 'verbal']],
  ['p09', 'Pictionary', 'party', ['small', 'party'], '4–12', 'medium', '30 min', ['tabletop', 'verbal']],
  ['p10', 'Just One', 'party', ['small', 'party'], '3–7', 'quick', '15 min', ['tabletop', 'verbal']],
  ['p11', 'Telestrations', 'party', ['small', 'party'], '4–8', 'medium', '30 min', ['tabletop']],
  ['p12', 'The Resistance: Avalon', 'party', ['party'], '5–10', 'medium', '30 min', ['tabletop']],
  ['p13', 'Secret Hitler', 'party', ['party'], '5–10', 'medium', '45 min', ['tabletop']],
  ['p14', 'Dixit', 'party', ['small', 'party'], '3–8', 'medium', '30 min', ['tabletop']],
  ['p15', 'Monikers', 'party', ['small', 'party'], '4–16', 'medium', '40 min', ['tabletop', 'verbal']],
  ['p16', 'Heads Up!', 'party', ['duo', 'small', 'party'], '2–12', 'quick', '10 min', ['mobile', 'verbal']],
  ['p17', 'Among Us', 'party', ['small', 'party'], '4–15', 'quick', '15 min', ['pcConsole', 'mobile']],
  ['p18', 'Gartic Phone', 'party', ['small', 'party'], '4–16', 'quick', '15 min', ['pcConsole', 'mobile']],
  ['p19', 'Skribbl.io', 'party', ['duo', 'small', 'party'], '2–12', 'quick', '15 min', ['pcConsole', 'mobile']],
  ['p20', 'UNO', 'party', ['duo', 'small', 'party'], '2–10', 'quick', '15 min', ['tabletop', 'mobile']],
  ['p21', 'Exploding Kittens', 'party', ['duo', 'small', 'party'], '2–5', 'quick', '15 min', ['tabletop', 'mobile']],
  ['p22', 'Codenames Pictures', 'party', ['small', 'party'], '4–8', 'quick', '15 min', ['tabletop']],
  ['p23', 'Sushi Go Party!', 'party', ['duo', 'small', 'party'], '2–8', 'quick', '20 min', ['tabletop']],
  ['p24', 'Anomia', 'party', ['small', 'party'], '3–6', 'quick', '15 min', ['tabletop']],
  ['p25', 'Concept', 'party', ['small', 'party'], '4–12', 'medium', '40 min', ['tabletop']],
  ['p26', '20 Questions', 'party', ['duo', 'small', 'party'], '2–10', 'quick', '10 min', ['verbal']],
  ['p27', 'One Night Ultimate Werewolf', 'party', ['small', 'party'], '3–10', 'quick', '10 min', ['tabletop', 'mobile']],
  ['p28', 'Herd Mentality', 'party', ['small', 'party'], '4–20', 'quick', '20 min', ['tabletop', 'verbal']],

  // 2. Tabletop & Card Classics (28)
  ['t01', 'Catan', 'tabletop', ['small'], '3–4', 'long', '60–90 min', ['tabletop', 'mobile']],
  ['t02', 'Ticket to Ride', 'tabletop', ['duo', 'small', 'party'], '2–5', 'medium', '45 min', ['tabletop', 'pcConsole', 'mobile']],
  ['t03', 'Carcassonne', 'tabletop', ['duo', 'small', 'party'], '2–5', 'medium', '35 min', ['tabletop', 'mobile']],
  ['t04', 'Azul', 'tabletop', ['duo', 'small'], '2–4', 'medium', '35 min', ['tabletop']],
  ['t05', 'Splendor', 'tabletop', ['duo', 'small'], '2–4', 'medium', '30 min', ['tabletop', 'mobile']],
  ['t06', 'Wingspan', 'tabletop', ['solo', 'duo', 'small', 'party'], '1–5', 'medium', '50 min', ['tabletop', 'pcConsole', 'mobile']],
  ['t07', '7 Wonders', 'tabletop', ['small', 'party'], '3–7', 'medium', '30 min', ['tabletop']],
  ['t08', 'Cascadia', 'tabletop', ['solo', 'duo', 'small'], '1–4', 'medium', '35 min', ['tabletop']],
  ['t09', 'Dominion', 'tabletop', ['duo', 'small'], '2–4', 'medium', '30 min', ['tabletop', 'pcConsole']],
  ['t10', 'Mahjong', 'tabletop', ['small'], '4', 'long', '60–120 min', ['tabletop', 'mobile']],
  ['t11', 'Chess', 'tabletop', ['duo'], '2', 'medium', '30 min', ['tabletop', 'pcConsole', 'mobile']],
  ['t12', 'Checkers', 'tabletop', ['duo'], '2', 'quick', '15 min', ['tabletop', 'mobile']],
  ['t13', 'Go (Baduk)', 'tabletop', ['duo'], '2', 'long', '60+ min', ['tabletop', 'pcConsole', 'mobile']],
  ['t14', 'Backgammon', 'tabletop', ['duo'], '2', 'medium', '30 min', ['tabletop', 'mobile']],
  ['t15', 'Cribbage', 'tabletop', ['duo', 'small'], '2–4', 'medium', '30 min', ['tabletop', 'mobile']],
  ['t16', 'Rummikub', 'tabletop', ['duo', 'small'], '2–4', 'medium', '40 min', ['tabletop', 'mobile']],
  ['t17', 'Phase 10', 'tabletop', ['duo', 'small', 'party'], '2–6', 'medium', '45 min', ['tabletop', 'mobile']],
  ['t18', 'Yahtzee', 'tabletop', ['solo', 'duo', 'small', 'party'], '1–8', 'quick', '15 min', ['tabletop', 'mobile']],
  ['t19', 'Farkle', 'tabletop', ['duo', 'small', 'party'], '2–8', 'quick', '15 min', ['tabletop', 'mobile']],
  ['t20', 'Sequence', 'tabletop', ['duo', 'small', 'party'], '2–12', 'medium', '30 min', ['tabletop']],
  ['t21', 'Clue (Cluedo)', 'tabletop', ['small', 'party'], '3–6', 'medium', '45 min', ['tabletop', 'mobile']],
  ['t22', 'Monopoly Deal', 'tabletop', ['duo', 'small', 'party'], '2–5', 'quick', '15 min', ['tabletop']],
  ['t23', 'Love Letter', 'tabletop', ['duo', 'small', 'party'], '2–6', 'quick', '15 min', ['tabletop']],
  ['t24', 'Coup', 'tabletop', ['duo', 'small', 'party'], '2–6', 'quick', '15 min', ['tabletop']],
  ['t25', 'Skull', 'tabletop', ['small', 'party'], '3–6', 'quick', '15 min', ['tabletop']],
  ['t26', 'Hive', 'tabletop', ['duo'], '2', 'quick', '15 min', ['tabletop']],
  ['t27', 'Patchwork', 'tabletop', ['duo'], '2', 'quick', '20 min', ['tabletop', 'mobile']],
  ['t28', 'Qwirkle', 'tabletop', ['duo', 'small'], '2–4', 'medium', '40 min', ['tabletop']],

  // 3. Co-op & Puzzle (28)
  ['c01', 'It Takes Two', 'coop', ['duo'], '2', 'long', '60+ min', ['pcConsole']],
  ['c02', 'Portal 2 Co-op', 'coop', ['duo'], '2', 'medium', '45 min', ['pcConsole']],
  ['c03', 'Overcooked! All You Can Eat', 'coop', ['solo', 'duo', 'small'], '1–4', 'medium', '30 min', ['pcConsole']],
  ['c04', 'Pandemic', 'coop', ['duo', 'small'], '2–4', 'medium', '45 min', ['tabletop', 'pcConsole']],
  ['c05', 'Forbidden Island', 'coop', ['duo', 'small'], '2–4', 'medium', '30 min', ['tabletop']],
  ['c06', 'Hanabi', 'coop', ['duo', 'small', 'party'], '2–5', 'medium', '25 min', ['tabletop']],
  ['c07', 'Keep Talking and Nobody Explodes', 'coop', ['duo', 'small', 'party'], '2–6', 'quick', '15 min', ['pcConsole', 'mobile', 'verbal']],
  ['c08', 'We Were Here', 'coop', ['duo'], '2', 'medium', '45 min', ['pcConsole']],
  ['c09', 'Split Fiction', 'coop', ['duo'], '2', 'long', '60+ min', ['pcConsole']],
  ['c10', 'A Way Out', 'coop', ['duo'], '2', 'long', '60+ min', ['pcConsole']],
  ['c11', 'Escape Room: The Game', 'coop', ['small', 'party'], '3–5', 'long', '60 min', ['tabletop']],
  ['c12', 'Exit: The Game', 'coop', ['solo', 'duo', 'small'], '1–4', 'long', '60–90 min', ['tabletop']],
  ['c13', 'MicroMacro: Crime City', 'coop', ['solo', 'duo', 'small'], '1–4', 'medium', '30 min', ['tabletop']],
  ['c14', 'The Crew: Quest for Planet Nine', 'coop', ['duo', 'small', 'party'], '2–5', 'quick', '20 min', ['tabletop']],
  ['c15', 'Spirit Island', 'coop', ['solo', 'duo', 'small'], '1–4', 'long', '90+ min', ['tabletop', 'pcConsole']],
  ['c16', 'Gloomhaven: Jaws of the Lion', 'coop', ['solo', 'duo', 'small'], '1–4', 'long', '90+ min', ['tabletop']],
  ['c17', 'Monster Hunter: World', 'coop', ['solo', 'duo', 'small'], '1–4', 'long', '60+ min', ['pcConsole']],
  ['c18', 'Terraria', 'coop', ['solo', 'duo', 'small', 'party'], '1–8', 'long', '60+ min', ['pcConsole', 'mobile']],
  ['c19', 'Deep Rock Galactic', 'coop', ['solo', 'duo', 'small'], '1–4', 'medium', '35 min', ['pcConsole']],
  ['c20', 'Helldivers 2', 'coop', ['solo', 'duo', 'small'], '1–4', 'medium', '40 min', ['pcConsole']],
  ['c21', 'Lethal Company', 'coop', ['duo', 'small'], '2–4', 'medium', '45 min', ['pcConsole']],
  ['c22', 'Phasmophobia', 'coop', ['solo', 'duo', 'small'], '1–4', 'medium', '35 min', ['pcConsole']],
  ['c23', 'Moving Out 2', 'coop', ['solo', 'duo', 'small'], '1–4', 'medium', '30 min', ['pcConsole']],
  ['c24', 'PlateUp!', 'coop', ['solo', 'duo', 'small'], '1–4', 'medium', '35 min', ['pcConsole']],
  ['c25', 'PICO PARK', 'coop', ['duo', 'small', 'party'], '2–8', 'medium', '30 min', ['pcConsole']],
  ['c26', 'Unrailed!', 'coop', ['solo', 'duo', 'small'], '1–4', 'medium', '30 min', ['pcConsole']],
  ['c27', 'Sky Team', 'coop', ['duo'], '2', 'quick', '15 min', ['tabletop']],
  ['c28', 'Mysterium', 'coop', ['duo', 'small', 'party'], '2–7', 'medium', '45 min', ['tabletop']],

  // 4. Indie Gems (28)
  ['i01', 'Hades', 'indie', ['solo'], '1', 'medium', '30–45 min', ['pcConsole', 'mobile']],
  ['i02', 'Balatro', 'indie', ['solo'], '1', 'medium', '30 min', ['pcConsole', 'mobile']],
  ['i03', 'Hollow Knight', 'indie', ['solo'], '1', 'long', '60+ min', ['pcConsole']],
  ['i04', 'Celeste', 'indie', ['solo'], '1', 'medium', '30 min', ['pcConsole']],
  ['i05', 'Stardew Valley', 'indie', ['solo', 'duo', 'small'], '1–4', 'long', '60+ min', ['pcConsole', 'mobile']],
  ['i06', 'Slay the Spire', 'indie', ['solo'], '1', 'medium', '45 min', ['pcConsole', 'mobile']],
  ['i07', 'Vampire Survivors', 'indie', ['solo', 'duo', 'small'], '1–4', 'medium', '30 min', ['pcConsole', 'mobile']],
  ['i08', 'Dead Cells', 'indie', ['solo'], '1', 'medium', '35 min', ['pcConsole', 'mobile']],
  ['i09', 'Undertale', 'indie', ['solo'], '1', 'long', '60+ min', ['pcConsole']],
  ['i10', 'Cuphead', 'indie', ['solo', 'duo'], '1–2', 'medium', '35 min', ['pcConsole']],
  ['i11', 'Dave the Diver', 'indie', ['solo'], '1', 'medium', '45 min', ['pcConsole']],
  ['i12', 'Outer Wilds', 'indie', ['solo'], '1', 'long', '60+ min', ['pcConsole']],
  ['i13', 'Inscryption', 'indie', ['solo'], '1', 'medium', '45 min', ['pcConsole']],
  ['i14', 'TUNIC', 'indie', ['solo'], '1', 'long', '60+ min', ['pcConsole']],
  ['i15', 'Ori and the Will of the Wisps', 'indie', ['solo'], '1', 'long', '60+ min', ['pcConsole']],
  ['i16', 'Shovel Knight', 'indie', ['solo', 'duo'], '1–2', 'medium', '40 min', ['pcConsole']],
  ['i17', 'Return of the Obra Dinn', 'indie', ['solo'], '1', 'long', '60+ min', ['pcConsole']],
  ['i18', 'Disco Elysium', 'indie', ['solo'], '1', 'long', '90+ min', ['pcConsole']],
  ['i19', 'DREDGE', 'indie', ['solo'], '1', 'medium', '45 min', ['pcConsole']],
  ['i20', 'Animal Well', 'indie', ['solo'], '1', 'medium', '45 min', ['pcConsole']],
  ['i21', 'Papers, Please', 'indie', ['solo'], '1', 'medium', '30 min', ['pcConsole', 'mobile']],
  ['i22', 'Baba Is You', 'indie', ['solo'], '1', 'medium', '30 min', ['pcConsole', 'mobile']],
  ['i23', 'Into the Breach', 'indie', ['solo'], '1', 'medium', '35 min', ['pcConsole', 'mobile']],
  ['i24', 'FTL: Faster Than Light', 'indie', ['solo'], '1', 'medium', '45 min', ['pcConsole']],
  ['i25', 'Risk of Rain 2', 'indie', ['solo', 'duo', 'small'], '1–4', 'medium', '45 min', ['pcConsole']],
  ['i26', 'Subnautica', 'indie', ['solo'], '1', 'long', '60+ min', ['pcConsole']],
  ['i27', 'Brotato', 'indie', ['solo'], '1', 'quick', '20 min', ['pcConsole', 'mobile']],
  ['i28', 'COCOON', 'indie', ['solo'], '1', 'medium', '45 min', ['pcConsole']],

  // 5. Strategy & Competitive Versus (28)
  ['s01', 'Civilization VI', 'strategy', ['solo', 'duo', 'small', 'party'], '1–8', 'long', '120+ min', ['pcConsole', 'mobile']],
  ['s02', 'Age of Empires II', 'strategy', ['solo', 'duo', 'small', 'party'], '1–8', 'long', '60+ min', ['pcConsole']],
  ['s03', 'StarCraft II', 'strategy', ['solo', 'duo', 'small'], '1–4', 'medium', '30 min', ['pcConsole']],
  ['s04', 'League of Legends', 'strategy', ['solo', 'duo', 'small', 'party'], '1–5', 'medium', '35 min', ['pcConsole']],
  ['s05', 'Dota 2', 'strategy', ['solo', 'duo', 'small', 'party'], '1–5', 'medium', '45 min', ['pcConsole']],
  ['s06', 'Rocket League', 'strategy', ['solo', 'duo', 'small'], '1–4', 'quick', '10 min', ['pcConsole']],
  ['s07', 'Mario Kart 8 Deluxe', 'strategy', ['solo', 'duo', 'small', 'party'], '1–4', 'quick', '15 min', ['pcConsole']],
  ['s08', 'Super Smash Bros. Ultimate', 'strategy', ['duo', 'small', 'party'], '2–8', 'quick', '15 min', ['pcConsole']],
  ['s09', 'Street Fighter 6', 'strategy', ['solo', 'duo'], '1–2', 'quick', '15 min', ['pcConsole']],
  ['s10', 'Tekken 8', 'strategy', ['solo', 'duo'], '1–2', 'quick', '15 min', ['pcConsole']],
  ['s11', 'Valorant', 'strategy', ['solo', 'duo', 'small', 'party'], '1–5', 'medium', '40 min', ['pcConsole']],
  ['s12', 'Counter-Strike 2', 'strategy', ['solo', 'duo', 'small', 'party'], '1–5', 'medium', '40 min', ['pcConsole']],
  ['s13', 'Apex Legends', 'strategy', ['solo', 'duo', 'small'], '1–3', 'quick', '20 min', ['pcConsole']],
  ['s14', 'Chess960', 'strategy', ['duo'], '2', 'medium', '30 min', ['tabletop', 'pcConsole', 'mobile']],
  ['s15', 'Terraforming Mars', 'strategy', ['solo', 'duo', 'small', 'party'], '1–5', 'long', '90+ min', ['tabletop', 'pcConsole', 'mobile']],
  ['s16', 'Root', 'strategy', ['duo', 'small'], '2–4', 'long', '75 min', ['tabletop', 'pcConsole', 'mobile']],
  ['s17', 'Scythe', 'strategy', ['solo', 'duo', 'small', 'party'], '1–5', 'long', '90+ min', ['tabletop', 'pcConsole']],
  ['s18', 'Dune: Imperium', 'strategy', ['solo', 'duo', 'small'], '1–4', 'long', '90 min', ['tabletop', 'pcConsole']],
  ['s19', 'Brass: Birmingham', 'strategy', ['duo', 'small'], '2–4', 'long', '120 min', ['tabletop']],
  ['s20', 'Twilight Imperium', 'strategy', ['small', 'party'], '3–6', 'long', '240+ min', ['tabletop']],
  ['s21', 'Risk', 'strategy', ['duo', 'small', 'party'], '2–6', 'long', '90 min', ['tabletop', 'mobile']],
  ['s22', 'Stratego', 'strategy', ['duo'], '2', 'medium', '45 min', ['tabletop']],
  ['s23', 'The Battle of Polytopia', 'strategy', ['solo', 'duo', 'small', 'party'], '1–8', 'medium', '30 min', ['mobile', 'pcConsole']],
  ['s24', 'Hearthstone', 'strategy', ['solo', 'duo'], '1–2', 'quick', '15 min', ['pcConsole', 'mobile']],
  ['s25', 'Magic: The Gathering Arena', 'strategy', ['solo', 'duo'], '1–2', 'quick', '15 min', ['pcConsole', 'mobile']],
  ['s26', 'Teamfight Tactics', 'strategy', ['solo', 'duo', 'small', 'party'], '1–8', 'medium', '35 min', ['pcConsole', 'mobile']],
  ['s27', 'XCOM 2', 'strategy', ['solo'], '1', 'long', '60+ min', ['pcConsole', 'mobile']],
  ['s28', 'Advance Wars 1+2', 'strategy', ['solo', 'duo', 'small'], '1–4', 'medium', '45 min', ['pcConsole']],

  // 6. Solo Chill & Quick Puzzles (28)
  ['q01', 'Sudoku', 'solo', ['solo'], '1', 'quick', '10 min', ['tabletop', 'mobile']],
  ['q02', 'Wordle', 'solo', ['solo'], '1', 'quick', '5 min', ['mobile', 'pcConsole']],
  ['q03', 'Solitaire (Klondike)', 'solo', ['solo'], '1', 'quick', '10 min', ['tabletop', 'mobile', 'pcConsole']],
  ['q04', 'Spider Solitaire', 'solo', ['solo'], '1', 'quick', '15 min', ['tabletop', 'mobile', 'pcConsole']],
  ['q05', 'Minesweeper', 'solo', ['solo'], '1', 'quick', '10 min', ['pcConsole', 'mobile']],
  ['q06', '2048', 'solo', ['solo'], '1', 'quick', '10 min', ['mobile', 'pcConsole']],
  ['q07', 'Tetris', 'solo', ['solo', 'duo'], '1–2', 'quick', '10 min', ['pcConsole', 'mobile']],
  ['q08', 'Mahjong Solitaire', 'solo', ['solo'], '1', 'quick', '15 min', ['tabletop', 'mobile', 'pcConsole']],
  ['q09', 'Nonogram (Picross)', 'solo', ['solo'], '1', 'quick', '15 min', ['mobile', 'pcConsole']],
  ['q10', 'Crossword Puzzle', 'solo', ['solo', 'duo'], '1–2', 'quick', '15 min', ['tabletop', 'mobile']],
  ['q11', 'Chess Puzzles', 'solo', ['solo'], '1', 'quick', '10 min', ['mobile', 'pcConsole']],
  ['q12', 'Mini Metro', 'solo', ['solo'], '1', 'quick', '15 min', ['mobile', 'pcConsole']],
  ['q13', 'Monument Valley', 'solo', ['solo'], '1', 'medium', '30 min', ['mobile', 'pcConsole']],
  ['q14', "Alto's Odyssey", 'solo', ['solo'], '1', 'quick', '10 min', ['mobile']],
  ['q15', 'Two Dots', 'solo', ['solo'], '1', 'quick', '10 min', ['mobile']],
  ['q16', 'Threes!', 'solo', ['solo'], '1', 'quick', '10 min', ['mobile']],
  ['q17', 'Poly Bridge', 'solo', ['solo'], '1', 'medium', '30 min', ['pcConsole', 'mobile']],
  ['q18', 'Dorfromantik', 'solo', ['solo'], '1', 'medium', '35 min', ['pcConsole']],
  ['q19', 'A Short Hike', 'solo', ['solo'], '1', 'medium', '45 min', ['pcConsole']],
  ['q20', 'Unpacking', 'solo', ['solo'], '1', 'medium', '35 min', ['pcConsole', 'mobile']],
  ['q21', 'PowerWash Simulator', 'solo', ['solo', 'duo'], '1–2', 'medium', '45 min', ['pcConsole']],
  ['q22', 'Cozy Grove', 'solo', ['solo'], '1', 'medium', '30 min', ['pcConsole', 'mobile']],
  ['q23', 'GeoGuessr Solo', 'solo', ['solo', 'duo'], '1–2', 'quick', '15 min', ['pcConsole', 'mobile']],
  ['q24', 'NYT Connections', 'solo', ['solo'], '1', 'quick', '5 min', ['mobile', 'pcConsole']],
  ['q25', 'KenKen', 'solo', ['solo'], '1', 'quick', '10 min', ['tabletop', 'mobile']],
  ['q26', 'Kakuro', 'solo', ['solo'], '1', 'quick', '15 min', ['tabletop', 'mobile']],
  ['q27', 'Reigns', 'solo', ['solo'], '1', 'quick', '15 min', ['mobile', 'pcConsole']],
  ['q28', 'Word Association Chain', 'solo', ['solo', 'duo', 'small', 'party'], '1–10', 'quick', '10 min', ['verbal']],
];

export const CURATED_GAMES: readonly CuratedGame[] = RAW_GAMES.map(
  ([id, title, category, players, playerRange, duration, durationMins, formats]) => ({
    id,
    title,
    category,
    players,
    playerRange,
    duration,
    durationMins,
    formats,
  })
);

/**
 * 解析自定义 Backlog 文本：
 * 每行支持 `Game Name`、`Game Name:3`、`Game Name, 3` 或 `Game Name | 3`，
 * 未提供权重时默认为 1，权重范围限制为 0.1–1000。
 */
export function parseBacklogText(text: string): BacklogEntry[] {
  const lines = parseLines(text);
  const seen = new Map<string, BacklogEntry>();

  lines.forEach((rawLine, index) => {
    let title = rawLine;
    let weight = 1;

    const match = /^(.+?)\s*[:|,;\t]\s*(\d+(?:\.\d+)?)$/.exec(rawLine);
    if (match) {
      const candidateTitle = match[1].trim();
      const parsedWeight = Number.parseFloat(match[2]);
      if (candidateTitle.length > 0 && Number.isFinite(parsedWeight) && parsedWeight > 0) {
        title = candidateTitle;
        weight = Math.min(1000, Math.max(0.1, Math.round(parsedWeight * 100) / 100));
      }
    }

    const normalizedKey = title.toLowerCase();
    const existing = seen.get(normalizedKey);
    if (existing) {
      existing.weight = Math.min(1000, Math.round((existing.weight + weight) * 100) / 100);
    } else {
      seen.set(normalizedKey, {
        id: `custom-${index}-${normalizedKey.slice(0, 16)}`,
        title,
        weight,
      });
    }
  });

  return Array.from(seen.values());
}

/** 隐私 Hash 分享工具：#games=<长度36进制>.<UTF-8 base64url> */
const HASH_PREFIX = '#games=';
const MAX_PAYLOAD_LENGTH = 8000;
const MAX_BACKLOG_LINES = 250;

export const gameShareHash = createPrivateHash(HASH_PREFIX, 'randomGameShare');

export function encodeGameBacklogToken(text: string): string | null {
  const lines = parseLines(text).slice(0, MAX_BACKLOG_LINES);
  if (lines.length === 0) return null;

  const bytes = new TextEncoder().encode(lines.join('\n'));
  if (bytes.length > MAX_PAYLOAD_LENGTH) return null;

  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  const payload = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  if (payload.length > MAX_PAYLOAD_LENGTH) return null;
  return `${payload.length.toString(36)}.${payload}`;
}

export function decodeGameBacklogToken(token: string): string | null {
  const match = /^([0-9a-z]{1,4})\.([A-Za-z0-9_-]+)/.exec(token.slice(0, MAX_PAYLOAD_LENGTH + 64));
  if (!match) return null;
  const length = Number.parseInt(match[1], 36);
  if (length < 1 || length > MAX_PAYLOAD_LENGTH || match[2].length < length) return null;

  try {
    const base64 = match[2].slice(0, length).replace(/-/g, '+').replace(/_/g, '/');
    const binary = atob(base64.padEnd(Math.ceil(length / 4) * 4, '='));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const lines = parseLines(decoded.replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, ' ')).slice(
      0,
      MAX_BACKLOG_LINES
    );
    return lines.length > 0 ? lines.join('\n') : null;
  } catch {
    return null;
  }
}

export function buildGameShareUrl(token: string): string {
  return `${window.location.origin}${window.location.pathname}${HASH_PREFIX}${token}`;
}
