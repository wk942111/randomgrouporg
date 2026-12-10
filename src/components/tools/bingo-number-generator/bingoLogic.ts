import { shuffle } from '@/utils/random';

/** 宾果玩法模式：75 球美式 / 90 球英式 */
export type BingoMode = '75' | '90';

/** 75 球美式宾果的 5 个字母列 */
export type BingoLetter = 'B' | 'I' | 'N' | 'G' | 'O';

export interface BingoColumnDef {
  letter: BingoLetter;
  min: number;
  max: number;
  /** 球体/徽章主题色类名 */
  ballBg: string;
  ballRing: string;
  headerBg: string;
  calledCell: string;
}

export const BINGO_75_COLUMNS: readonly BingoColumnDef[] = [
  {
    letter: 'B',
    min: 1,
    max: 15,
    ballBg: 'from-primary-500 to-primary-700',
    ballRing: 'ring-primary-300',
    headerBg: 'bg-primary-600 text-white',
    calledCell: 'bg-primary-600 text-white border-primary-600',
  },
  {
    letter: 'I',
    min: 16,
    max: 30,
    ballBg: 'from-rose-500 to-red-700',
    ballRing: 'ring-rose-300',
    headerBg: 'bg-rose-600 text-white',
    calledCell: 'bg-rose-600 text-white border-rose-600',
  },
  {
    letter: 'N',
    min: 31,
    max: 45,
    ballBg: 'from-emerald-500 to-accent-700',
    ballRing: 'ring-emerald-300',
    headerBg: 'bg-accent-600 text-white',
    calledCell: 'bg-accent-600 text-white border-accent-600',
  },
  {
    letter: 'G',
    min: 46,
    max: 60,
    ballBg: 'from-amber-500 to-orange-600',
    ballRing: 'ring-amber-300',
    headerBg: 'bg-amber-600 text-white',
    calledCell: 'bg-amber-600 text-white border-amber-600',
  },
  {
    letter: 'O',
    min: 61,
    max: 75,
    ballBg: 'from-indigo-500 to-violet-700',
    ballRing: 'ring-indigo-300',
    headerBg: 'bg-indigo-600 text-white',
    calledCell: 'bg-indigo-600 text-white border-indigo-600',
  },
];

/** 自动叫号可选间隔（秒） */
export const AUTO_INTERVALS = [3, 5, 8, 10] as const;
export type AutoInterval = (typeof AUTO_INTERVALS)[number];

/** 返回模式对应的总球数 */
export function getTotalBalls(mode: BingoMode): number {
  return mode === '75' ? 75 : 90;
}

/** 75 球模式下根据号码返回对应的 B-I-N-G-O 列定义 */
export function getBingoColumn(ball: number): BingoColumnDef {
  const index = Math.min(4, Math.max(0, Math.floor((ball - 1) / 15)));
  return BINGO_75_COLUMNS[index];
}

/** 格式化显示球号：75 球显示 B-12，90 球显示 12 */
export function formatBingoBall(ball: number, mode: BingoMode): string {
  if (mode === '75') {
    return `${getBingoColumn(ball).letter}-${ball}`;
  }
  return String(ball);
}

/** 生成洗牌后的完整不重复牌堆（使用浏览器安全随机数） */
export function createShuffledDeck(mode: BingoMode): number[] {
  const total = getTotalBalls(mode);
  const numbers = Array.from({ length: total }, (_, index) => index + 1);
  return shuffle(numbers);
}

/** 将站点 locale 映射到浏览器 SpeechSynthesis 的 BCP-47 语言标签 */
const SPEECH_LANG_MAP: Record<string, string> = {
  en: 'en-US',
  zh: 'zh-CN',
  'zh-Hant': 'zh-TW',
  ko: 'ko-KR',
  ja: 'ja-JP',
  pt: 'pt-BR',
  es: 'es-ES',
  de: 'de-DE',
  fr: 'fr-FR',
  vi: 'vi-VN',
  ar: 'ar-SA',
  hu: 'hu-HU',
  nl: 'nl-NL',
  pl: 'pl-PL',
  it: 'it-IT',
  sv: 'sv-SE',
  th: 'th-TH',
};

/** 检测浏览器是否支持 Web Speech API 语音播报 */
export function isSpeechSynthesisSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

/** 停止当前语音播报 */
export function cancelSpeech(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // 浏览器限制或不支持时忽略
  }
}

/** 语音播报当前叫出的宾果号码，失败时优雅降级 */
export function speakBingoBall(ball: number, mode: BingoMode, locale: string): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
    const spokenText = mode === '75' ? `${getBingoColumn(ball).letter} ${ball}` : String(ball);
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = SPEECH_LANG_MAP[locale] ?? locale;
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  } catch {
    // 浏览器阻止自动播报或语音引擎异常时静默忽略
  }
}
