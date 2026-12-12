import { randomInt } from '@/utils/random';

export type MusicalKey =
  | 'C'
  | 'Db'
  | 'D'
  | 'Eb'
  | 'E'
  | 'F'
  | 'F#'
  | 'G'
  | 'Ab'
  | 'A'
  | 'Bb'
  | 'B';

export type KeySelection = MusicalKey | 'random';
export type ScaleType = 'major' | 'minor';
export type StyleTemplate = 'diatonic' | 'pop' | 'jazz' | 'rockFolk' | 'blues';
export type BarLength = 4 | 8;
export type ChordComplexity = 'triads' | 'sevenths';
export type HarmonicFunction = 'T' | 'S' | 'D';

export interface ProgressionChord {
  bar: number;
  degreeIndex: number; // 0..6
  symbol: string;
  roman: string;
  func: HarmonicFunction;
  notes: string[];
  midiNotes: number[];
  locked: boolean;
}

export interface ProgressionResult {
  key: MusicalKey;
  scale: ScaleType;
  style: StyleTemplate;
  bars: BarLength;
  complexity: ChordComplexity;
  chords: ProgressionChord[];
}

export const MUSICAL_KEYS: readonly MusicalKey[] = [
  'C',
  'Db',
  'D',
  'Eb',
  'E',
  'F',
  'F#',
  'G',
  'Ab',
  'A',
  'Bb',
  'B',
] as const;

export const MIN_BPM = 60;
export const MAX_BPM = 160;
export const DEFAULT_BPM = 104;

/** 每个调性的根音基准 MIDI（C3=48 .. B3=59） */
const KEY_ROOT_MIDI: Record<MusicalKey, number> = {
  C: 48,
  Db: 49,
  D: 50,
  Eb: 51,
  E: 52,
  F: 53,
  'F#': 54,
  G: 55,
  Ab: 56,
  A: 57,
  Bb: 58,
  B: 59,
};

/** 精确的 12 自然大调顺阶音名拼写（严格遵守升号/降号调号） */
const MAJOR_SCALE_NOTES: Record<MusicalKey, readonly string[]> = {
  C: ['C', 'D', 'E', 'F', 'G', 'A', 'B'],
  Db: ['Db', 'Eb', 'F', 'Gb', 'Ab', 'Bb', 'C'],
  D: ['D', 'E', 'F#', 'G', 'A', 'B', 'C#'],
  Eb: ['Eb', 'F', 'G', 'Ab', 'Bb', 'C', 'D'],
  E: ['E', 'F#', 'G#', 'A', 'B', 'C#', 'D#'],
  F: ['F', 'G', 'A', 'Bb', 'C', 'D', 'E'],
  'F#': ['F#', 'G#', 'A#', 'B', 'C#', 'D#', 'E#'],
  G: ['G', 'A', 'B', 'C', 'D', 'E', 'F#'],
  Ab: ['Ab', 'Bb', 'C', 'Db', 'Eb', 'F', 'G'],
  A: ['A', 'B', 'C#', 'D', 'E', 'F#', 'G#'],
  Bb: ['Bb', 'C', 'D', 'Eb', 'F', 'G', 'A'],
  B: ['B', 'C#', 'D#', 'E', 'F#', 'G#', 'A#'],
};

/** 精确的 12 自然小调顺阶音名拼写（采用常用实用调号） */
const MINOR_SCALE_NOTES: Record<MusicalKey, readonly string[]> = {
  C: ['C', 'D', 'Eb', 'F', 'G', 'Ab', 'Bb'],
  Db: ['C#', 'D#', 'E', 'F#', 'G#', 'A', 'B'],
  D: ['D', 'E', 'F', 'G', 'A', 'Bb', 'C'],
  Eb: ['Eb', 'F', 'Gb', 'Ab', 'Bb', 'Cb', 'Db'],
  E: ['E', 'F#', 'G', 'A', 'B', 'C', 'D'],
  F: ['F', 'G', 'Ab', 'Bb', 'C', 'Db', 'Eb'],
  'F#': ['F#', 'G#', 'A', 'B', 'C#', 'D', 'E'],
  G: ['G', 'A', 'Bb', 'C', 'D', 'Eb', 'F'],
  Ab: ['G#', 'A#', 'B', 'C#', 'D#', 'E', 'F#'],
  A: ['A', 'B', 'C', 'D', 'E', 'F', 'G'],
  Bb: ['Bb', 'C', 'Db', 'Eb', 'F', 'Gb', 'Ab'],
  B: ['B', 'C#', 'D', 'E', 'F#', 'G', 'A'],
};

const MAJOR_SEMITONES = [0, 2, 4, 5, 7, 9, 11] as const;
const MINOR_SEMITONES = [0, 2, 3, 5, 7, 8, 10] as const;

type ChordQuality = 'maj' | 'min' | 'dim' | 'maj7' | 'min7' | 'dom7' | 'm7b5';

interface DegreeSpec {
  triadQuality: 'maj' | 'min' | 'dim';
  seventhQuality: 'maj7' | 'min7' | 'dom7' | 'm7b5';
  romanTriad: string;
  romanSeventh: string;
  func: HarmonicFunction;
}

const MAJOR_DEGREES: readonly DegreeSpec[] = [
  { triadQuality: 'maj', seventhQuality: 'maj7', romanTriad: 'I', romanSeventh: 'Imaj7', func: 'T' },
  { triadQuality: 'min', seventhQuality: 'min7', romanTriad: 'ii', romanSeventh: 'ii7', func: 'S' },
  { triadQuality: 'min', seventhQuality: 'min7', romanTriad: 'iii', romanSeventh: 'iii7', func: 'T' },
  { triadQuality: 'maj', seventhQuality: 'maj7', romanTriad: 'IV', romanSeventh: 'IVmaj7', func: 'S' },
  { triadQuality: 'maj', seventhQuality: 'dom7', romanTriad: 'V', romanSeventh: 'V7', func: 'D' },
  { triadQuality: 'min', seventhQuality: 'min7', romanTriad: 'vi', romanSeventh: 'vi7', func: 'T' },
  { triadQuality: 'dim', seventhQuality: 'm7b5', romanTriad: 'vii°', romanSeventh: 'viiø7', func: 'D' },
];

const MINOR_DEGREES: readonly DegreeSpec[] = [
  { triadQuality: 'min', seventhQuality: 'min7', romanTriad: 'i', romanSeventh: 'im7', func: 'T' },
  { triadQuality: 'dim', seventhQuality: 'm7b5', romanTriad: 'ii°', romanSeventh: 'iiø7', func: 'S' },
  { triadQuality: 'maj', seventhQuality: 'maj7', romanTriad: 'III', romanSeventh: 'IIImaj7', func: 'T' },
  { triadQuality: 'min', seventhQuality: 'min7', romanTriad: 'iv', romanSeventh: 'iv7', func: 'S' },
  { triadQuality: 'min', seventhQuality: 'min7', romanTriad: 'v', romanSeventh: 'v7', func: 'D' },
  { triadQuality: 'maj', seventhQuality: 'maj7', romanTriad: 'VI', romanSeventh: 'VImaj7', func: 'S' },
  { triadQuality: 'maj', seventhQuality: 'dom7', romanTriad: 'VII', romanSeventh: 'VII7', func: 'D' },
];

const QUALITY_SUFFIX: Record<ChordQuality, string> = {
  maj: '',
  min: 'm',
  dim: 'dim',
  maj7: 'maj7',
  min7: 'm7',
  dom7: '7',
  m7b5: 'm7b5',
};

const QUALITY_INTERVALS: Record<ChordQuality, readonly number[]> = {
  maj: [0, 4, 7],
  min: [0, 3, 7],
  dim: [0, 3, 6],
  maj7: [0, 4, 7, 11],
  min7: [0, 3, 7, 10],
  dom7: [0, 4, 7, 10],
  m7b5: [0, 3, 6, 10],
};

/** 降半音符号辅助，用于 Blues 属七和弦的降七音精确拼写 */
const FLAT_NOTE_NAMES = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'] as const;
const SHARP_NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const SHARP_KEYS = new Set<MusicalKey>(['G', 'D', 'A', 'E', 'B', 'F#']);

function pitchClassToName(pc: number, key: MusicalKey): string {
  const idx = ((pc % 12) + 12) % 12;
  return SHARP_KEYS.has(key) ? SHARP_NOTE_NAMES[idx] : FLAT_NOTE_NAMES[idx];
}

/** 构造单个顺阶和弦的完整信息（含精确音名与柔和 MIDI 排列） */
export function buildChord(
  key: MusicalKey,
  scale: ScaleType,
  degreeIndex: number,
  complexity: ChordComplexity,
  style: StyleTemplate,
  bar: number,
  locked = false
): ProgressionChord {
  const safeDegree = ((degreeIndex % 7) + 7) % 7;
  const scaleNotes = scale === 'major' ? MAJOR_SCALE_NOTES[key] : MINOR_SCALE_NOTES[key];
  const semitones = scale === 'major' ? MAJOR_SEMITONES : MINOR_SEMITONES;
  const spec = scale === 'major' ? MAJOR_DEGREES[safeDegree] : MINOR_DEGREES[safeDegree];

  let quality: ChordQuality =
    complexity === 'sevenths' ? spec.seventhQuality : spec.triadQuality;
  let roman = complexity === 'sevenths' ? spec.romanSeventh : spec.romanTriad;

  // Blues 风格在大调七和弦下将 I 与 IV 处理为地道布鲁斯属七和弦（I7 / IV7 / V7）
  const isBluesDominant =
    style === 'blues' &&
    scale === 'major' &&
    complexity === 'sevenths' &&
    (safeDegree === 0 || safeDegree === 3 || safeDegree === 4);

  if (isBluesDominant) {
    quality = 'dom7';
    roman = safeDegree === 0 ? 'I7' : safeDegree === 3 ? 'IV7' : 'V7';
  }

  const rootName = scaleNotes[safeDegree];
  const rootSemitone = semitones[safeDegree];
  const rootPc = (KEY_ROOT_MIDI[key] + rootSemitone) % 12;

  // 根音落在 C3–B3（48–59），和声柱音落在 C4–G5（60–79）使试听温暖饱满
  const bassMidi = KEY_ROOT_MIDI[key] + rootSemitone;
  const normalizedBass = bassMidi > 59 ? bassMidi - 12 : bassMidi;

  const intervals = QUALITY_INTERVALS[quality];
  const upperStart = normalizedBass + 12;
  const midiNotes: number[] = [
    normalizedBass,
    ...intervals.map((iv) => {
      const n = upperStart + iv;
      return n > 77 ? n - 12 : n;
    }),
  ];

  let notes: string[];
  if (isBluesDominant && safeDegree !== 4) {
    // 精确标出布鲁斯属七和弦的 b7 音名
    notes = [
      scaleNotes[safeDegree],
      scaleNotes[(safeDegree + 2) % 7],
      scaleNotes[(safeDegree + 4) % 7],
      pitchClassToName(rootPc + 10, key),
    ];
  } else {
    notes =
      complexity === 'sevenths'
        ? [
            scaleNotes[safeDegree],
            scaleNotes[(safeDegree + 2) % 7],
            scaleNotes[(safeDegree + 4) % 7],
            scaleNotes[(safeDegree + 6) % 7],
          ]
        : [
            scaleNotes[safeDegree],
            scaleNotes[(safeDegree + 2) % 7],
            scaleNotes[(safeDegree + 4) % 7],
          ];
  }

  return {
    bar,
    degreeIndex: safeDegree,
    symbol: `${rootName}${QUALITY_SUFFIX[quality]}`,
    roman,
    func: spec.func,
    notes,
    midiNotes,
    locked,
  };
}

interface WeightedOption {
  degree: number;
  weight: number;
}

function pickWeightedDegree(options: readonly WeightedOption[]): number {
  const total = options.reduce((acc, item) => acc + item.weight, 0);
  if (total <= 0) return 0;
  let roll = randomInt(total);
  for (const item of options) {
    if (roll < item.weight) return item.degree;
    roll -= item.weight;
  }
  return options[options.length - 1].degree;
}

/** 顺阶功能性和声转移表（每个级数 0..6 对应的常见下一级数与权重） */
const DIATONIC_TRANSITIONS: Record<ScaleType, Record<number, readonly WeightedOption[]>> = {
  major: {
    0: [
      { degree: 3, weight: 28 },
      { degree: 4, weight: 28 },
      { degree: 5, weight: 24 },
      { degree: 1, weight: 12 },
      { degree: 2, weight: 8 },
    ],
    1: [
      { degree: 4, weight: 52 },
      { degree: 6, weight: 14 },
      { degree: 3, weight: 18 },
      { degree: 5, weight: 16 },
    ],
    2: [
      { degree: 5, weight: 46 },
      { degree: 3, weight: 32 },
      { degree: 1, weight: 14 },
      { degree: 4, weight: 8 },
    ],
    3: [
      { degree: 4, weight: 42 },
      { degree: 0, weight: 24 },
      { degree: 1, weight: 20 },
      { degree: 5, weight: 14 },
    ],
    4: [
      { degree: 0, weight: 52 },
      { degree: 5, weight: 26 },
      { degree: 3, weight: 14 },
      { degree: 2, weight: 8 },
    ],
    5: [
      { degree: 3, weight: 36 },
      { degree: 1, weight: 30 },
      { degree: 4, weight: 22 },
      { degree: 2, weight: 12 },
    ],
    6: [
      { degree: 0, weight: 58 },
      { degree: 2, weight: 22 },
      { degree: 5, weight: 20 },
    ],
  },
  minor: {
    0: [
      { degree: 3, weight: 26 },
      { degree: 5, weight: 26 },
      { degree: 6, weight: 24 },
      { degree: 4, weight: 14 },
      { degree: 2, weight: 10 },
    ],
    1: [
      { degree: 4, weight: 46 },
      { degree: 6, weight: 26 },
      { degree: 0, weight: 16 },
      { degree: 5, weight: 12 },
    ],
    2: [
      { degree: 5, weight: 38 },
      { degree: 3, weight: 28 },
      { degree: 6, weight: 22 },
      { degree: 0, weight: 12 },
    ],
    3: [
      { degree: 4, weight: 34 },
      { degree: 6, weight: 28 },
      { degree: 0, weight: 22 },
      { degree: 5, weight: 16 },
    ],
    4: [
      { degree: 0, weight: 46 },
      { degree: 5, weight: 26 },
      { degree: 3, weight: 16 },
      { degree: 6, weight: 12 },
    ],
    5: [
      { degree: 6, weight: 36 },
      { degree: 2, weight: 26 },
      { degree: 3, weight: 22 },
      { degree: 1, weight: 16 },
    ],
    6: [
      { degree: 0, weight: 44 },
      { degree: 2, weight: 26 },
      { degree: 5, weight: 18 },
      { degree: 3, weight: 12 },
    ],
  },
};

/** 风格化 4 小节经典骨架池（会与功能转移随机组合） */
const STYLE_PATTERNS_4: Record<
  Exclude<StyleTemplate, 'diatonic'>,
  Record<ScaleType, readonly (readonly number[])[]>
> = {
  pop: {
    major: [
      [0, 4, 5, 3], // I - V - vi - IV
      [5, 3, 0, 4], // vi - IV - I - V
      [0, 5, 3, 4], // I - vi - IV - V
      [3, 4, 2, 5], // IV - V - iii - vi
      [0, 3, 5, 4], // I - IV - vi - V
      [3, 0, 4, 5], // IV - I - V - vi
      [0, 2, 3, 4], // I - iii - IV - V
      [5, 1, 4, 0], // vi - ii - V - I
    ],
    minor: [
      [0, 5, 2, 6], // i - VI - III - VII
      [0, 6, 5, 6], // i - VII - VI - VII
      [0, 3, 5, 4], // i - iv - VI - v
      [5, 6, 0, 2], // VI - VII - i - III
      [0, 5, 3, 6], // i - VI - iv - VII
      [0, 2, 6, 5], // i - III - VII - VI
      [3, 5, 0, 6], // iv - VI - i - VII
    ],
  },
  jazz: {
    major: [
      [1, 4, 0, 5], // ii7 - V7 - Imaj7 - vi7
      [0, 5, 1, 4], // Imaj7 - vi7 - ii7 - V7
      [2, 5, 1, 4], // iii7 - vi7 - ii7 - V7
      [3, 1, 4, 0], // IVmaj7 - ii7 - V7 - Imaj7
      [0, 2, 1, 4], // Imaj7 - iii7 - ii7 - V7
      [1, 4, 2, 5], // ii7 - V7 - iii7 - vi7
      [0, 3, 1, 4], // Imaj7 - IVmaj7 - ii7 - V7
    ],
    minor: [
      [1, 4, 0, 5], // iiø7 - v7 - im7 - VImaj7
      [0, 3, 6, 2], // im7 - iv7 - VII7 - IIImaj7
      [0, 5, 1, 4], // im7 - VImaj7 - iiø7 - v7
      [3, 6, 2, 5], // iv7 - VII7 - IIImaj7 - VImaj7
      [0, 1, 4, 0], // im7 - iiø7 - v7 - im7
      [5, 1, 4, 0], // VImaj7 - iiø7 - v7 - im7
    ],
  },
  rockFolk: {
    major: [
      [0, 3, 4, 0], // I - IV - V - I
      [0, 4, 3, 4], // I - V - IV - V
      [0, 3, 0, 4], // I - IV - I - V
      [3, 0, 4, 0], // IV - I - V - I
      [0, 5, 3, 0], // I - vi - IV - I
      [0, 4, 5, 3], // I - V - vi - IV
      [5, 3, 4, 0], // vi - IV - V - I
    ],
    minor: [
      [0, 6, 5, 6], // i - VII - VI - VII
      [0, 3, 6, 0], // i - iv - VII - i
      [0, 5, 6, 0], // i - VI - VII - i
      [0, 6, 3, 0], // i - VII - iv - i
      [0, 3, 4, 0], // i - iv - v - i
      [0, 2, 3, 6], // i - III - iv - VII
    ],
  },
  blues: {
    major: [
      [0, 3, 0, 4], // I7 - IV7 - I7 - V7
      [0, 0, 3, 4], // I7 - I7 - IV7 - V7
      [0, 3, 4, 3], // I7 - IV7 - V7 - IV7
      [0, 4, 3, 0], // I7 - V7 - IV7 - I7
      [0, 3, 1, 4], // I7 - IV7 - ii7 - V7
    ],
    minor: [
      [0, 3, 0, 4], // i - iv - i - v
      [0, 0, 3, 4], // i - i - iv - v
      [0, 3, 5, 4], // i - iv - VI - v
      [0, 3, 4, 3], // i - iv - v - iv
      [0, 5, 3, 4], // i - VI - iv - v
    ],
  },
};

function generateDegreesForStyle(
  scale: ScaleType,
  style: StyleTemplate,
  bars: BarLength
): number[] {
  if (style === 'diatonic') {
    const startCandidates: WeightedOption[] =
      scale === 'major'
        ? [
            { degree: 0, weight: 46 },
            { degree: 5, weight: 22 },
            { degree: 3, weight: 16 },
            { degree: 1, weight: 16 },
          ]
        : [
            { degree: 0, weight: 48 },
            { degree: 5, weight: 20 },
            { degree: 2, weight: 16 },
            { degree: 3, weight: 16 },
          ];
    const seq: number[] = [pickWeightedDegree(startCandidates)];
    const table = DIATONIC_TRANSITIONS[scale];
    for (let i = 1; i < bars; i++) {
      const prev = seq[i - 1];
      const candidates = table[prev] ?? table[0];
      let next = pickWeightedDegree(candidates);
      // 最后一个小节偏向属功能或下属功能以便循环衔接
      if (i === bars - 1 && next === seq[0] && candidates.length > 1) {
        const alt = candidates.filter((c) => c.degree !== seq[0]);
        if (alt.length > 0) next = pickWeightedDegree(alt);
      }
      seq.push(next);
    }
    return seq;
  }

  const patterns = STYLE_PATTERNS_4[style][scale];
  const table = DIATONIC_TRANSITIONS[scale];

  if (bars === 4) {
    // 70% 选用风格经典骨架（偶有单小节变异），30% 纯功能马尔可夫采样
    if (randomInt(10) < 7) {
      const base = [...patterns[randomInt(patterns.length)]];
      // 35% 概率对第 2 或第 3 小节做一次顺阶替换，增加创作惊喜
      if (style !== 'blues' && randomInt(100) < 35) {
        const slot = 1 + randomInt(2);
        const prev = base[slot - 1];
        const nextBar = base[slot + 1];
        const options = (table[prev] ?? table[0]).filter(
          (o) => o.degree !== prev && o.degree !== nextBar
        );
        if (options.length > 0) {
          base[slot] = pickWeightedDegree(options);
        }
      }
      return base;
    }
    return generateDegreesForStyle(scale, 'diatonic', 4);
  }

  // 8 小节：前半段 A + 后半段 B（展开或终止式收束）
  const firstHalf = [...patterns[randomInt(patterns.length)]];
  let secondHalf: number[];

  if (style === 'blues') {
    // 8 小节经典 Blues 结构
    const blues8Major: readonly (readonly number[])[] = [
      [0, 0, 3, 3, 0, 4, 3, 4],
      [0, 3, 0, 0, 3, 3, 0, 4],
      [0, 0, 3, 4, 0, 3, 4, 0],
    ];
    const blues8Minor: readonly (readonly number[])[] = [
      [0, 0, 3, 3, 0, 5, 4, 0],
      [0, 3, 0, 0, 3, 5, 4, 4],
      [0, 0, 3, 4, 0, 3, 5, 4],
    ];
    const pool = scale === 'major' ? blues8Major : blues8Minor;
    return [...pool[randomInt(pool.length)]];
  }

  if (randomInt(10) < 6) {
    const candidate = patterns[randomInt(patterns.length)];
    secondHalf = [...candidate];
  } else {
    secondHalf = [];
    let prev = firstHalf[3];
    for (let i = 0; i < 4; i++) {
      const opts = (table[prev] ?? table[0]).filter((o) => o.degree !== prev);
      const picked = opts.length > 0 ? pickWeightedDegree(opts) : 0;
      secondHalf.push(picked);
      prev = picked;
    }
  }

  // 避免第 4 小节与第 5 小节生硬同和弦
  if (secondHalf[0] === firstHalf[3]) {
    const opts = (table[firstHalf[3]] ?? table[0]).filter(
      (o) => o.degree !== firstHalf[3] && o.degree !== secondHalf[1]
    );
    if (opts.length > 0) {
      secondHalf[0] = pickWeightedDegree(opts);
    }
  }

  return [...firstHalf, ...secondHalf];
}

export interface GenerateOptions {
  keySelection: KeySelection;
  scale: ScaleType;
  style: StyleTemplate;
  bars: BarLength;
  complexity: ChordComplexity;
  previousChords?: readonly ProgressionChord[];
}

/** 生成随机和弦进行，严格保留已锁定的小节 */
export function generateChordProgression(options: GenerateOptions): ProgressionResult {
  const { keySelection, scale, style, bars, complexity, previousChords } = options;
  const resolvedKey: MusicalKey =
    keySelection === 'random' ? MUSICAL_KEYS[randomInt(MUSICAL_KEYS.length)] : keySelection;

  const freshDegrees = generateDegreesForStyle(scale, style, bars);
  const table = DIATONIC_TRANSITIONS[scale];

  const chords: ProgressionChord[] = [];
  for (let i = 0; i < bars; i++) {
    const existing = previousChords && i < previousChords.length ? previousChords[i] : undefined;
    if (existing && existing.locked) {
      chords.push({ ...existing, bar: i + 1 });
      continue;
    }

    let degree = freshDegrees[i];
    // 如果和前一格锁定和弦撞了相同符号（非 Blues），换一个自然顺阶转移
    if (style !== 'blues' && i > 0 && chords[i - 1].degreeIndex === degree) {
      const prevDeg = chords[i - 1].degreeIndex;
      const alts = (table[prevDeg] ?? table[0]).filter((o) => o.degree !== prevDeg);
      if (alts.length > 0) {
        degree = pickWeightedDegree(alts);
      }
    }

    chords.push(buildChord(resolvedKey, scale, degree, complexity, style, i + 1, false));
  }

  return {
    key: resolvedKey,
    scale,
    style,
    bars,
    complexity,
    chords,
  };
}

/** 确定性默认初始和弦进行（供 SSR 首帧渲染，杜绝 hydration mismatch） */
export function createInitialProgression(): ProgressionResult {
  const key: MusicalKey = 'C';
  const scale: ScaleType = 'major';
  const style: StyleTemplate = 'pop';
  const bars: BarLength = 4;
  const complexity: ChordComplexity = 'sevenths';
  const degrees = [0, 5, 1, 4]; // Cmaj7 - Am7 - Dm7 - G7

  return {
    key,
    scale,
    style,
    bars,
    complexity,
    chords: degrees.map((deg, idx) =>
      buildChord(key, scale, deg, complexity, style, idx + 1, false)
    ),
  };
}

/** MIDI 编号转标准十二平均律频率（A4 = 440Hz） */
export function midiToFrequency(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

/**
 * 纯本地 Web Audio API 柔和合成和弦发声（零网络请求、零音频文件）。
 * 使用低通滤波 + 三角波/正弦波轻微琶音错位，返回停止清理函数。
 */
export function playChordWithContext(
  ctx: AudioContext,
  midiNotes: readonly number[],
  durationSec: number
): () => void {
  const now = ctx.currentTime;
  const masterGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(1650, now);
  filter.Q.setValueAtTime(0.7, now);

  masterGain.gain.setValueAtTime(0.0001, now);
  masterGain.gain.exponentialRampToValueAtTime(0.28, now + 0.035);
  masterGain.gain.setValueAtTime(0.24, now + Math.max(0.08, durationSec * 0.55));
  masterGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.08);

  filter.connect(masterGain);
  masterGain.connect(ctx.destination);

  const oscillators: OscillatorNode[] = [];
  const noteCount = Math.max(1, midiNotes.length);
  const perNoteGainVal = 0.85 / noteCount;

  midiNotes.forEach((midi, idx) => {
    const startOffset = idx * 0.028; // 柔和轻琶音
    const freq = midiToFrequency(midi);
    const osc = ctx.createOscillator();
    const noteGain = ctx.createGain();

    osc.type = idx === 0 ? 'triangle' : idx % 2 === 1 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now + startOffset);

    noteGain.gain.setValueAtTime(0.0001, now + startOffset);
    noteGain.gain.linearRampToValueAtTime(
      idx === 0 ? perNoteGainVal * 1.15 : perNoteGainVal,
      now + startOffset + 0.03
    );
    noteGain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec + 0.06);

    osc.connect(noteGain);
    noteGain.connect(filter);
    osc.start(now + startOffset);
    osc.stop(now + durationSec + 0.12);
    oscillators.push(osc);
  });

  return () => {
    try {
      const stopAt = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(stopAt);
      masterGain.gain.setTargetAtTime(0.0001, stopAt, 0.015);
      oscillators.forEach((osc) => {
        try {
          osc.stop(stopAt + 0.05);
        } catch {
          // 节点已停止时忽略
        }
      });
    } catch {
      // AudioContext 已关闭时忽略
    }
  };
}
