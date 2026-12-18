import { randomInt } from '@/utils/random';

export type PoeticFormId =
  | 'sonnet'
  | 'villanelle'
  | 'freeVerse'
  | 'limerick'
  | 'ode'
  | 'haiku'
  | 'tanka'
  | 'acrostic'
  | 'ballad'
  | 'prosePoem';

export type FormCategoryFilter = 'all' | 'metered' | 'open';

export type ImageryId =
  | 'rainWindow'
  | 'rustKey'
  | 'nightTrain'
  | 'saltTide'
  | 'amberLantern'
  | 'crackedTeacup'
  | 'cedarSmoke'
  | 'paperBoat'
  | 'clockworkBell'
  | 'frostOrchard'
  | 'neonPuddle'
  | 'linenCurtain';

export type MoodId =
  | 'wistful'
  | 'luminous'
  | 'tense'
  | 'playful'
  | 'serene'
  | 'defiant'
  | 'uncanny'
  | 'tender';

export type ConstraintId =
  | 'noColorWords'
  | 'questionEnding'
  | 'twoTimeframes'
  | 'objectSpeaker'
  | 'singleSentence'
  | 'threeQuestions'
  | 'hiddenRefrain'
  | 'soundEcho'
  | 'reverseChronology'
  | 'smallToVast';

export type StarterId =
  | 's1'
  | 's2'
  | 's3'
  | 's4'
  | 's5'
  | 's6'
  | 's7'
  | 's8'
  | 's9'
  | 's10';

export interface PoeticFormMeta {
  id: PoeticFormId;
  category: 'metered' | 'open';
  patternCode: string;
  lineSpecCode: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

export const POETIC_FORMS: readonly PoeticFormMeta[] = [
  {
    id: 'sonnet',
    category: 'metered',
    patternCode: 'ABAB CDCD EFEF GG',
    lineSpecCode: '14 lines',
    difficulty: 'advanced',
  },
  {
    id: 'villanelle',
    category: 'metered',
    patternCode: 'ABA ×5 + ABAA',
    lineSpecCode: '19 lines',
    difficulty: 'advanced',
  },
  {
    id: 'freeVerse',
    category: 'open',
    patternCode: 'Open cadence',
    lineSpecCode: 'Flexible',
    difficulty: 'beginner',
  },
  {
    id: 'limerick',
    category: 'metered',
    patternCode: 'AABBA',
    lineSpecCode: '5 lines',
    difficulty: 'beginner',
  },
  {
    id: 'ode',
    category: 'metered',
    patternCode: 'ABABCDECDE',
    lineSpecCode: '3+ stanzas',
    difficulty: 'intermediate',
  },
  {
    id: 'haiku',
    category: 'metered',
    patternCode: '5-7-5',
    lineSpecCode: '3 lines',
    difficulty: 'beginner',
  },
  {
    id: 'tanka',
    category: 'metered',
    patternCode: '5-7-5-7-7',
    lineSpecCode: '5 lines',
    difficulty: 'intermediate',
  },
  {
    id: 'acrostic',
    category: 'open',
    patternCode: 'A-C-R-O-S-T-I-C',
    lineSpecCode: 'Spine word',
    difficulty: 'beginner',
  },
  {
    id: 'ballad',
    category: 'metered',
    patternCode: 'ABCB (4-3-4-3)',
    lineSpecCode: 'Quatrains',
    difficulty: 'intermediate',
  },
  {
    id: 'prosePoem',
    category: 'open',
    patternCode: 'Prose block',
    lineSpecCode: '1–2 paras',
    difficulty: 'intermediate',
  },
] as const;

export const GUIDE_TABLE_FORM_IDS = [
  'sonnet',
  'villanelle',
  'freeVerse',
  'limerick',
  'ode',
  'haiku',
  'tanka',
  'ballad',
] as const;

export type GuideTableFormId = (typeof GUIDE_TABLE_FORM_IDS)[number];

export const IMAGERY_IDS: readonly ImageryId[] = [
  'rainWindow',
  'rustKey',
  'nightTrain',
  'saltTide',
  'amberLantern',
  'crackedTeacup',
  'cedarSmoke',
  'paperBoat',
  'clockworkBell',
  'frostOrchard',
  'neonPuddle',
  'linenCurtain',
] as const;

export const MOOD_IDS: readonly MoodId[] = [
  'wistful',
  'luminous',
  'tense',
  'playful',
  'serene',
  'defiant',
  'uncanny',
  'tender',
] as const;

export const CONSTRAINT_IDS: readonly ConstraintId[] = [
  'noColorWords',
  'questionEnding',
  'twoTimeframes',
  'objectSpeaker',
  'singleSentence',
  'threeQuestions',
  'hiddenRefrain',
  'soundEcho',
  'reverseChronology',
  'smallToVast',
] as const;

export const STARTER_IDS: readonly StarterId[] = [
  's1',
  's2',
  's3',
  's4',
  's5',
  's6',
  's7',
  's8',
  's9',
  's10',
] as const;

export const TIMER_PRESETS_MINUTES = [5, 10, 15] as const;

export const TOTAL_PROMPT_COMBINATIONS =
  POETIC_FORMS.length *
  IMAGERY_IDS.length *
  MOOD_IDS.length *
  CONSTRAINT_IDS.length *
  STARTER_IDS.length;

export interface PoetryPromptSelection {
  formId: PoeticFormId;
  imageryId: ImageryId;
  moodId: MoodId;
  constraintId: ConstraintId;
  starterId: StarterId;
}

export interface LockState {
  form: boolean;
  imagery: boolean;
  constraint: boolean;
}

export function getFormMeta(id: PoeticFormId): PoeticFormMeta {
  return POETIC_FORMS.find((form) => form.id === id) ?? POETIC_FORMS[0];
}

export function getFormsByCategory(filter: FormCategoryFilter): readonly PoeticFormMeta[] {
  if (filter === 'all') return POETIC_FORMS;
  return POETIC_FORMS.filter((form) => form.category === filter);
}

/** 从给定数组中通过 Web Crypto 均匀抽取一个与当前值不同的元素（若长度 > 1） */
export function pickUniform<T>(items: readonly T[], exclude?: T): T {
  if (items.length === 0) {
    throw new Error('Cannot pick from an empty list');
  }
  if (items.length === 1) return items[0];
  if (exclude === undefined) {
    return items[randomInt(items.length)];
  }
  const candidates = items.filter((item) => item !== exclude);
  if (candidates.length === 0) {
    return items[randomInt(items.length)];
  }
  return candidates[randomInt(candidates.length)];
}

/** 结合锁定状态与诗体过滤条件，生成下一组三维诗歌灵感 */
export function drawPoetryPrompt(
  current: PoetryPromptSelection | null,
  locks: LockState,
  categoryFilter: FormCategoryFilter,
  forcedFormId?: PoeticFormId
): PoetryPromptSelection {
  const pool = getFormsByCategory(categoryFilter);
  const formIds = pool.map((f) => f.id);

  const formId: PoeticFormId = forcedFormId
    ? forcedFormId
    : locks.form && current
      ? current.formId
      : pickUniform(formIds, current?.formId);

  const imageryId: ImageryId =
    locks.imagery && current ? current.imageryId : pickUniform(IMAGERY_IDS, current?.imageryId);

  const moodId: MoodId =
    locks.imagery && current ? current.moodId : pickUniform(MOOD_IDS, current?.moodId);

  const constraintId: ConstraintId =
    locks.constraint && current
      ? current.constraintId
      : pickUniform(CONSTRAINT_IDS, current?.constraintId);

  const starterId: StarterId =
    locks.constraint && current
      ? current.starterId
      : pickUniform(STARTER_IDS, current?.starterId);

  return {
    formId,
    imageryId,
    moodId,
    constraintId,
    starterId,
  };
}

/** 统计诗歌草稿的非空行数、词数（兼顾空格分词与 CJK 字符）与总字符数 */
export function countPoemStats(text: string): { lines: number; words: number; chars: number } {
  const normalized = text.replace(/\r\n/g, '\n');
  const trimmed = normalized.trim();
  if (!trimmed) {
    return { lines: 0, words: 0, chars: 0 };
  }

  const lines = normalized
    .split('\n')
    .filter((line) => line.trim().length > 0).length;

  const cjkMatches = trimmed.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g) ?? [];
  const withoutCjk = trimmed.replace(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g, ' ');
  const spaceTokens = withoutCjk
    .split(/\s+/)
    .filter((token) => /[\p{L}\p{N}]/u.test(token));

  const words = cjkMatches.length + spaceTokens.length;
  const chars = normalized.replace(/\s/g, '').length;

  return { lines, words, chars };
}

export function formatCountdown(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(clamped / 60);
  const seconds = clamped % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}
