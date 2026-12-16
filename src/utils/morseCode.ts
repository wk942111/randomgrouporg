import { randomInt } from '@/utils/random';

export type MorseCategory = 'letter' | 'digit' | 'punctuation';
export type MorseSymbolStyle = 'ascii' | 'typographic';
export type PracticeKind = 'callsign' | 'phrase' | 'mixed';
export type QuizDifficulty = 'letters' | 'words' | 'callsigns';

export interface MorseEntry {
  char: string;
  code: string;
  category: MorseCategory;
}

/**
 * ITU-R M.1677 International Morse Code table (A–Z, 0–9, and common punctuation).
 */
export const MORSE_TABLE: readonly MorseEntry[] = [
  // Letters A–Z
  { char: 'A', code: '.-', category: 'letter' },
  { char: 'B', code: '-...', category: 'letter' },
  { char: 'C', code: '-.-.', category: 'letter' },
  { char: 'D', code: '-..', category: 'letter' },
  { char: 'E', code: '.', category: 'letter' },
  { char: 'F', code: '..-.', category: 'letter' },
  { char: 'G', code: '--.', category: 'letter' },
  { char: 'H', code: '....', category: 'letter' },
  { char: 'I', code: '..', category: 'letter' },
  { char: 'J', code: '.---', category: 'letter' },
  { char: 'K', code: '-.-', category: 'letter' },
  { char: 'L', code: '.-..', category: 'letter' },
  { char: 'M', code: '--', category: 'letter' },
  { char: 'N', code: '-.', category: 'letter' },
  { char: 'O', code: '---', category: 'letter' },
  { char: 'P', code: '.--.', category: 'letter' },
  { char: 'Q', code: '--.-', category: 'letter' },
  { char: 'R', code: '.-.', category: 'letter' },
  { char: 'S', code: '...', category: 'letter' },
  { char: 'T', code: '-', category: 'letter' },
  { char: 'U', code: '..-', category: 'letter' },
  { char: 'V', code: '...-', category: 'letter' },
  { char: 'W', code: '.--', category: 'letter' },
  { char: 'X', code: '-..-', category: 'letter' },
  { char: 'Y', code: '-.--', category: 'letter' },
  { char: 'Z', code: '--..', category: 'letter' },
  // Digits 0–9
  { char: '0', code: '-----', category: 'digit' },
  { char: '1', code: '.----', category: 'digit' },
  { char: '2', code: '..---', category: 'digit' },
  { char: '3', code: '...--', category: 'digit' },
  { char: '4', code: '....-', category: 'digit' },
  { char: '5', code: '.....', category: 'digit' },
  { char: '6', code: '-....', category: 'digit' },
  { char: '7', code: '--...', category: 'digit' },
  { char: '8', code: '---..', category: 'digit' },
  { char: '9', code: '----.', category: 'digit' },
  // Standard ITU & radio punctuation
  { char: '.', code: '.-.-.-', category: 'punctuation' },
  { char: ',', code: '--..--', category: 'punctuation' },
  { char: '?', code: '..--..', category: 'punctuation' },
  { char: "'", code: '.----.', category: 'punctuation' },
  { char: '!', code: '-.-.--', category: 'punctuation' },
  { char: '/', code: '-..-.', category: 'punctuation' },
  { char: '(', code: '-.--.', category: 'punctuation' },
  { char: ')', code: '-.--.-', category: 'punctuation' },
  { char: '&', code: '.-...', category: 'punctuation' },
  { char: ':', code: '---...', category: 'punctuation' },
  { char: ';', code: '-.-.-.', category: 'punctuation' },
  { char: '=', code: '-...-', category: 'punctuation' },
  { char: '+', code: '.-.-.', category: 'punctuation' },
  { char: '-', code: '-....-', category: 'punctuation' },
  { char: '_', code: '..--.-', category: 'punctuation' },
  { char: '"', code: '.-..-.', category: 'punctuation' },
  { char: '$', code: '...-..-', category: 'punctuation' },
  { char: '@', code: '.--.-.', category: 'punctuation' },
] as const;

export const CHAR_TO_MORSE: ReadonlyMap<string, string> = new Map(
  MORSE_TABLE.map((entry) => [entry.char, entry.code])
);

export const MORSE_TO_CHAR: ReadonlyMap<string, string> = new Map(
  MORSE_TABLE.map((entry) => [entry.code, entry.char])
);

/** Compute total dit units of a single Morse character (dit=1, dah=3, intra-char gap=1). */
export function getCharDitUnits(code: string): number {
  if (!code) return 0;
  let units = 0;
  for (let i = 0; i < code.length; i++) {
    units += code[i] === '-' ? 3 : 1;
    if (i < code.length - 1) units += 1;
  }
  return units;
}

/** Format canonical ASCII Morse ('.' and '-') into either ASCII or typographic ('·' and '—'). */
export function formatMorseSymbols(asciiMorse: string, style: MorseSymbolStyle): string {
  if (style === 'ascii') return asciiMorse;
  return asciiMorse.replace(/\./g, '·').replace(/-/g, '—');
}

/** Normalize user-typed Morse symbols (dot/middle-dot/bullet and hyphen/em-dash/en-dash) to canonical ASCII. */
export function normalizeMorseInput(raw: string): string {
  return raw
    .replace(/[·•∙*]/g, '.')
    .replace(/[—–−_]/g, '-')
    .replace(/\|/g, '/');
}

export interface EncodeResult {
  asciiMorse: string;
  formattedMorse: string;
  skippedChars: string[];
  characterCount: number;
}

/** Encode plain text into ITU-R M.1677 International Morse Code. */
export function encodeTextToMorse(
  text: string,
  style: MorseSymbolStyle = 'ascii'
): EncodeResult {
  const normalized = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  const words = normalized.trim().split(/\s+/).filter(Boolean);
  const encodedWords: string[] = [];
  const skippedSet = new Set<string>();
  let characterCount = 0;

  for (const word of words) {
    const letters: string[] = [];
    for (const ch of word) {
      const code = CHAR_TO_MORSE.get(ch);
      if (code) {
        letters.push(code);
        characterCount += 1;
      } else {
        skippedSet.add(ch);
      }
    }
    if (letters.length > 0) {
      encodedWords.push(letters.join(' '));
    }
  }

  const asciiMorse = encodedWords.join(' / ');
  return {
    asciiMorse,
    formattedMorse: formatMorseSymbols(asciiMorse, style),
    skippedChars: Array.from(skippedSet),
    characterCount,
  };
}

export interface DecodeResult {
  text: string;
  unknownTokens: string[];
}

/** Decode International Morse Code (ASCII or typographic symbols) back into plain text. */
export function decodeMorseToText(rawMorse: string): DecodeResult {
  const cleaned = normalizeMorseInput(rawMorse).trim();
  if (!cleaned) {
    return { text: '', unknownTokens: [] };
  }

  // Split words on '/', newlines, or 3+ consecutive spaces
  const rawWords = cleaned
    .replace(/\r?\n/g, ' / ')
    .replace(/\s{3,}/g, ' / ')
    .split(/\s*\/\s*/)
    .filter((w) => w.trim().length > 0);

  const unknownSet = new Set<string>();
  const decodedWords: string[] = [];

  for (const rawWord of rawWords) {
    const tokens = rawWord.trim().split(/\s+/).filter(Boolean);
    const chars: string[] = [];
    for (const token of tokens) {
      const ch = MORSE_TO_CHAR.get(token);
      if (ch) {
        chars.push(ch);
      } else {
        chars.push('?');
        unknownSet.add(token);
      }
    }
    if (chars.length > 0) {
      decodedWords.push(chars.join(''));
    }
  }

  return {
    text: decodedWords.join(' '),
    unknownTokens: Array.from(unknownSet),
  };
}

export interface MorseTimelineEvent {
  type: 'tone' | 'gap';
  startSec: number;
  endSec: number;
  symbol?: '.' | '-';
  charLabel?: string;
}

export interface MorseTimingSummary {
  events: MorseTimelineEvent[];
  totalDurationSec: number;
  ditSec: number;
  dahSec: number;
  charGapSec: number;
  wordGapSec: number;
  effectiveWpm: number;
}

/**
 * Build an exact playback timeline using ITU-R 1:3:7 PARIS timing and ARRL Farnsworth spacing.
 * When farnsworthWpm === wpm, charGapSec = 3 * ditSec and wordGapSec = 7 * ditSec exactly.
 */
export function buildMorseTimeline(
  asciiMorse: string,
  wpmInput: number,
  farnsworthInput: number
): MorseTimingSummary {
  const wpm = Math.max(5, Math.min(30, Math.round(wpmInput)));
  const effectiveWpm = Math.max(5, Math.min(wpm, Math.round(farnsworthInput)));

  const ditSec = 1.2 / wpm;
  const dahSec = 3 * ditSec;
  const intraGapSec = ditSec;

  // ARRL Farnsworth formula: ta = (60*c - 37.2*s) / (c*s), tc = 3*ta/19, tw = 7*ta/19
  const ta = (60 * wpm - 37.2 * effectiveWpm) / (wpm * effectiveWpm);
  const charGapSec = (3 * ta) / 19;
  const wordGapSec = (7 * ta) / 19;

  const normalized = normalizeMorseInput(asciiMorse).trim();
  if (!normalized) {
    return {
      events: [],
      totalDurationSec: 0,
      ditSec,
      dahSec,
      charGapSec,
      wordGapSec,
      effectiveWpm,
    };
  }

  const words = normalized
    .replace(/\r?\n/g, ' / ')
    .replace(/\s{3,}/g, ' / ')
    .split(/\s*\/\s*/)
    .filter((w) => w.trim().length > 0);

  const events: MorseTimelineEvent[] = [];
  let cursor = 0;

  words.forEach((word, wordIdx) => {
    const tokens = word.trim().split(/\s+/).filter(Boolean);
    tokens.forEach((token, tokenIdx) => {
      const charLabel = MORSE_TO_CHAR.get(token) ?? '?';
      const elements = token.split('').filter((c): c is '.' | '-' => c === '.' || c === '-');

      elements.forEach((sym, elIdx) => {
        const dur = sym === '-' ? dahSec : ditSec;
        events.push({
          type: 'tone',
          startSec: cursor,
          endSec: cursor + dur,
          symbol: sym,
          charLabel,
        });
        cursor += dur;

        if (elIdx < elements.length - 1) {
          events.push({
            type: 'gap',
            startSec: cursor,
            endSec: cursor + intraGapSec,
            charLabel,
          });
          cursor += intraGapSec;
        }
      });

      if (tokenIdx < tokens.length - 1 && elements.length > 0) {
        events.push({
          type: 'gap',
          startSec: cursor,
          endSec: cursor + charGapSec,
        });
        cursor += charGapSec;
      }
    });

    if (wordIdx < words.length - 1) {
      events.push({
        type: 'gap',
        startSec: cursor,
        endSec: cursor + wordGapSec,
      });
      cursor += wordGapSec;
    }
  });

  return {
    events,
    totalDurationSec: cursor,
    ditSec,
    dahSec,
    charGapSec,
    wordGapSec,
    effectiveWpm,
  };
}

/**
 * Pure local 16-bit mono PCM WAV synthesizer using a raised-cosine envelope to eliminate clicks.
 */
export function synthesizeMorseWavBlob(
  asciiMorse: string,
  options: { wpm: number; farnsworthWpm: number; frequencyHz: number; sampleRate?: number }
): Blob | null {
  const sampleRate = options.sampleRate ?? 22050;
  const freq = Math.max(400, Math.min(900, Math.round(options.frequencyHz)));
  const timeline = buildMorseTimeline(asciiMorse, options.wpm, options.farnsworthWpm);

  if (timeline.events.length === 0 || timeline.totalDurationSec <= 0) {
    return null;
  }

  const leadPadSec = 0.08;
  const tailPadSec = 0.15;
  // Guard browser memory on extremely long text inputs (cap at 180 seconds)
  const totalSec = Math.min(180, leadPadSec + timeline.totalDurationSec + tailPadSec);
  const numSamples = Math.max(1, Math.ceil(totalSec * sampleRate));
  const dataByteLength = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataByteLength);
  const view = new DataView(buffer);

  // RIFF / WAVE header (PCM format 1, 1 channel, 16-bit)
  writeAsciiString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataByteLength, true);
  writeAsciiString(view, 8, 'WAVE');
  writeAsciiString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // AudioFormat = PCM
  view.setUint16(22, 1, true); // NumChannels = 1 (mono)
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // ByteRate
  view.setUint16(32, 2, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample
  writeAsciiString(view, 36, 'data');
  view.setUint32(40, dataByteLength, true);

  const amplitude = 0.72 * 32767;
  const twoPiFreq = 2 * Math.PI * freq;

  for (const ev of timeline.events) {
    if (ev.type !== 'tone') continue;
    const startSample = Math.floor((leadPadSec + ev.startSec) * sampleRate);
    const endSample = Math.min(numSamples, Math.floor((leadPadSec + ev.endSec) * sampleRate));
    const toneSamples = endSample - startSample;
    if (toneSamples <= 0) continue;

    // Smooth 5ms raised-cosine edge ramp (clamped to 25% of tone length)
    const rampSamples = Math.max(1, Math.min(Math.floor(0.005 * sampleRate), Math.floor(toneSamples * 0.25)));

    for (let i = 0; i < toneSamples; i++) {
      let env = 1;
      if (i < rampSamples) {
        env = 0.5 * (1 - Math.cos((Math.PI * i) / rampSamples));
      } else if (i >= toneSamples - rampSamples) {
        const rem = toneSamples - 1 - i;
        env = 0.5 * (1 - Math.cos((Math.PI * rem) / rampSamples));
      }
      const sampleIdx = startSample + i;
      const t = i / sampleRate;
      const pcm = Math.round(amplitude * env * Math.sin(twoPiFreq * t));
      view.setInt16(44 + sampleIdx * 2, pcm, true);
    }
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

function writeAsciiString(view: DataView, offset: number, text: string): void {
  for (let i = 0; i < text.length; i++) {
    view.setUint8(offset + i, text.charCodeAt(i));
  }
}

const CALLSIGN_PREFIXES = [
  'K',
  'W',
  'N',
  'AA',
  'KA',
  'VE',
  'G',
  'DL',
  'F',
  'JA',
  'VK',
  'EA',
  'I',
  'OH',
  'SM',
  'PA',
  'SP',
  'HA',
  'PY',
  'HL',
] as const;

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const PRACTICE_PHRASES = [
  'CQ CQ DE W1AW',
  'SOS SEND HELP',
  'RST 599 QTH',
  'HELLO WORLD 73',
  'RADIO CHECK OVER',
  'SIGNAL STRONG COPY',
  'NORTH STAR BEACON',
  'WEATHER CLEAR 73',
  'TEST MORSE CODE',
  'STAND BY ROGER',
  'SAFE HARBOR PORT',
  'QRP POWER 5W',
  'GOOD COPY K',
  'BEACON ACTIVE NOW',
] as const;

const QUIZ_WORDS = [
  'SOS',
  'CODE',
  'WAVE',
  'ECHO',
  'STAR',
  'BEAM',
  'PORT',
  'TIME',
  'LINK',
  'NODE',
  'TONE',
  'CALL',
  'TEST',
  'COPY',
  'RADIO',
  'MORSE',
  'NORTH',
  'SOUTH',
  'ALPHA',
  'BRAVO',
  'DELTA',
  'OSCAR',
  'TANGO',
  'HOTEL',
  'ROMEO',
  'ZULU',
  'SPARK',
  'PULSE',
  'ALERT',
  'SIGNAL',
] as const;

/** Generate a realistic ITU-style amateur radio callsign using Web Crypto randomness. */
export function generateRandomCallsign(): string {
  const prefix = CALLSIGN_PREFIXES[randomInt(CALLSIGN_PREFIXES.length)];
  const digit = randomInt(10);
  const suffixLen = 2 + randomInt(2); // 2 or 3 letters
  let suffix = '';
  for (let i = 0; i < suffixLen; i++) {
    suffix += LETTERS[randomInt(LETTERS.length)];
  }
  return `${prefix}${digit}${suffix}`;
}

/** Generate a random practice sample (callsign, radio phrase, or combined). */
export function generatePracticeSample(kind: PracticeKind): string {
  if (kind === 'callsign') {
    return `CQ DE ${generateRandomCallsign()} K`;
  }
  if (kind === 'phrase') {
    return PRACTICE_PHRASES[randomInt(PRACTICE_PHRASES.length)];
  }
  return randomInt(2) === 0
    ? `CQ DE ${generateRandomCallsign()} K`
    : PRACTICE_PHRASES[randomInt(PRACTICE_PHRASES.length)];
}

/** Generate a listening & decoding quiz prompt using Web Crypto randomness. */
export function generateQuizChallenge(difficulty: QuizDifficulty): string {
  if (difficulty === 'letters') {
    const count = 3 + randomInt(2); // 3 or 4 random letters
    let out = '';
    for (let i = 0; i < count; i++) {
      out += LETTERS[randomInt(LETTERS.length)];
    }
    return out;
  }
  if (difficulty === 'callsigns') {
    return generateRandomCallsign();
  }
  return QUIZ_WORDS[randomInt(QUIZ_WORDS.length)];
}

/** Normalize user answer and expected prompt for fair quiz grading. */
export function normalizeQuizAnswer(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, ' ');
}

/** Curated 9-row ITU-R M.1677 reference items for the server-side GEO guide table. */
export const GUIDE_REFERENCE_ROWS = [
  { key: 'e', category: 'letter', char: 'E', code: '.', units: getCharDitUnits('.') },
  { key: 't', category: 'letter', char: 'T', code: '-', units: getCharDitUnits('-') },
  { key: 'a', category: 'letter', char: 'A', code: '.-', units: getCharDitUnits('.-') },
  { key: 's', category: 'letter', char: 'S', code: '...', units: getCharDitUnits('...') },
  { key: 'o', category: 'letter', char: 'O', code: '---', units: getCharDitUnits('---') },
  { key: 'five', category: 'digit', char: '5', code: '.....', units: getCharDitUnits('.....') },
  { key: 'zero', category: 'digit', char: '0', code: '-----', units: getCharDitUnits('-----') },
  { key: 'question', category: 'punctuation', char: '?', code: '..--..', units: getCharDitUnits('..--..') },
  { key: 'slash', category: 'punctuation', char: '/', code: '-..-.', units: getCharDitUnits('-..-.') },
] as const;
