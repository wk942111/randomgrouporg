import { csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';

export type ImeiFormat = 'imei15' | 'imeisv16';

export type TacPresetId =
  | 'gsmaTest'
  | 'iosSim'
  | 'androidSim'
  | 'euIot'
  | 'apacDevice'
  | 'dualMode'
  | 'randomAny'
  | 'custom';

export interface TacPreset {
  id: Exclude<TacPresetId, 'randomAny' | 'custom'>;
  tac: string;
  rbi: string;
}

/**
 * 合成 QA / 测试用 8 位 TAC 模板（仅用于软件开发、表单校验与测试夹具，不对应真实运营商设备）
 */
export const TAC_PRESETS: readonly TacPreset[] = [
  { id: 'gsmaTest', tac: '00440110', rbi: '00' },
  { id: 'iosSim', tac: '35391810', rbi: '35' },
  { id: 'androidSim', tac: '35824005', rbi: '35' },
  { id: 'euIot', tac: '35461209', rbi: '35' },
  { id: 'apacDevice', tac: '86741204', rbi: '86' },
  { id: 'dualMode', tac: '99000862', rbi: '99' },
] as const;

const RANDOM_RBI_POOL = ['00', '01', '35', '86', '99'] as const;

export interface GeneratedImeiRecord {
  index: number;
  format: ImeiFormat;
  value: string;
  formatted: string;
  tac: string;
  snr: string;
  checkDigit: string | null;
  svn: string | null;
  luhnValid: boolean;
  presetId: TacPresetId;
}

export interface LuhnStep {
  /** 1-based digit position (1..14) */
  position: number;
  digit: number;
  isDoubled: boolean;
  doubledValue: number;
  contribution: number;
  runningSum: number;
}

export interface ParsedImeiResult {
  rawInput: string;
  cleanedDigits: string;
  kind: 'imei15' | 'imei14' | 'imeisv16' | 'invalid';
  tac: string;
  snr: string;
  providedCheckDigit: string | null;
  expectedCheckDigit: string | null;
  svn: string | null;
  isValidLuhn: boolean | null;
  completedImei15: string | null;
  formatted: string | null;
  luhnSteps: LuhnStep[];
  luhnSum14: number;
  totalWithCheckDigit: number | null;
  remainder: number | null;
  errorCode: 'empty' | 'nonDigits' | 'invalidLength' | null;
}

export function isValidTac(tac: string): boolean {
  return /^\d{8}$/.test(tac);
}

export function sanitizeDigits(raw: string): string {
  return raw.replace(/[\s\-_./]/g, '');
}

function randomDigits(length: number): string {
  let out = '';
  for (let i = 0; i < length; i++) {
    out += String(randomInt(10));
  }
  return out;
}

/**
 * 计算 14 位数字（8 位 TAC + 6 位 SNR）的 ISO/IEC 7812 Luhn (Mod-10) 校验步骤与第 15 位校验码
 */
export function evaluateLuhn14(payload14: string): {
  steps: LuhnStep[];
  sum14: number;
  checkDigit: string;
} {
  const steps: LuhnStep[] = [];
  let runningSum = 0;

  for (let i = 0; i < 14; i++) {
    const digit = Number(payload14[i]);
    const isDoubled = i % 2 === 1;
    const doubledValue = isDoubled ? digit * 2 : digit;
    const contribution = doubledValue > 9 ? doubledValue - 9 : doubledValue;
    runningSum += contribution;
    steps.push({
      position: i + 1,
      digit,
      isDoubled,
      doubledValue,
      contribution,
      runningSum,
    });
  }

  const checkDigit = String((10 - (runningSum % 10)) % 10);
  return { steps, sum14: runningSum, checkDigit };
}

export function computeLuhnCheckDigit(payload14: string): string {
  return evaluateLuhn14(payload14).checkDigit;
}

export function formatImeiSegments(
  tac: string,
  snr: string,
  tail: string,
  hyphenated: boolean
): string {
  return hyphenated ? `${tac}-${snr}-${tail}` : `${tac}${snr}${tail}`;
}

export function resolveTac(presetId: TacPresetId, customTac: string): string {
  if (presetId === 'custom' && isValidTac(customTac)) {
    return customTac;
  }
  if (presetId === 'randomAny') {
    const rbi = RANDOM_RBI_POOL[randomInt(RANDOM_RBI_POOL.length)];
    return `${rbi}${randomDigits(6)}`;
  }
  const found = TAC_PRESETS.find((item) => item.id === presetId);
  return found ? found.tac : TAC_PRESETS[0].tac;
}

export function generateImeiBatch(options: {
  count: number;
  format: ImeiFormat;
  presetId: TacPresetId;
  customTac: string;
  hyphenated: boolean;
}): GeneratedImeiRecord[] {
  const safeCount = Math.max(1, Math.min(100, Math.trunc(options.count)));
  const seen = new Set<string>();
  const records: GeneratedImeiRecord[] = [];

  for (let i = 0; i < safeCount; i++) {
    let attempts = 0;
    let record: GeneratedImeiRecord | null = null;

    while (attempts < 12) {
      attempts += 1;
      const tac = resolveTac(options.presetId, options.customTac);
      const snr = randomDigits(6);

      if (options.format === 'imei15') {
        const checkDigit = computeLuhnCheckDigit(`${tac}${snr}`);
        const value = `${tac}${snr}${checkDigit}`;
        if (seen.has(value) && attempts < 12) continue;
        seen.add(value);
        record = {
          index: i + 1,
          format: 'imei15',
          value,
          formatted: formatImeiSegments(tac, snr, checkDigit, options.hyphenated),
          tac,
          snr,
          checkDigit,
          svn: null,
          luhnValid: true,
          presetId: options.presetId,
        };
        break;
      }

      // 16-digit IMEISV: 8-digit TAC + 6-digit SNR + 2-digit SVN (00..98; 99 reserved by GSMA)
      const svnNum = randomInt(99);
      const svn = String(svnNum).padStart(2, '0');
      const value = `${tac}${snr}${svn}`;
      if (seen.has(value) && attempts < 12) continue;
      seen.add(value);
      record = {
        index: i + 1,
        format: 'imeisv16',
        value,
        formatted: formatImeiSegments(tac, snr, svn, options.hyphenated),
        tac,
        snr,
        checkDigit: null,
        svn,
        luhnValid: false,
        presetId: options.presetId,
      };
      break;
    }

    if (record) records.push(record);
  }

  return records;
}

/**
 * 实时解析并校验任意 14 / 15 / 16 位 IMEI / IMEISV 字符串，返回完整位段与 Luhn 步骤
 */
export function parseAndValidateImei(rawInput: string): ParsedImeiResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      rawInput,
      cleanedDigits: '',
      kind: 'invalid',
      tac: '',
      snr: '',
      providedCheckDigit: null,
      expectedCheckDigit: null,
      svn: null,
      isValidLuhn: null,
      completedImei15: null,
      formatted: null,
      luhnSteps: [],
      luhnSum14: 0,
      totalWithCheckDigit: null,
      remainder: null,
      errorCode: 'empty',
    };
  }

  const cleaned = sanitizeDigits(trimmed);
  if (!/^\d+$/.test(cleaned)) {
    return {
      rawInput,
      cleanedDigits: cleaned,
      kind: 'invalid',
      tac: '',
      snr: '',
      providedCheckDigit: null,
      expectedCheckDigit: null,
      svn: null,
      isValidLuhn: null,
      completedImei15: null,
      formatted: null,
      luhnSteps: [],
      luhnSum14: 0,
      totalWithCheckDigit: null,
      remainder: null,
      errorCode: 'nonDigits',
    };
  }

  if (cleaned.length !== 14 && cleaned.length !== 15 && cleaned.length !== 16) {
    return {
      rawInput,
      cleanedDigits: cleaned,
      kind: 'invalid',
      tac: '',
      snr: '',
      providedCheckDigit: null,
      expectedCheckDigit: null,
      svn: null,
      isValidLuhn: null,
      completedImei15: null,
      formatted: null,
      luhnSteps: [],
      luhnSum14: 0,
      totalWithCheckDigit: null,
      remainder: null,
      errorCode: 'invalidLength',
    };
  }

  const tac = cleaned.slice(0, 8);
  const snr = cleaned.slice(8, 14);
  const { steps, sum14, checkDigit } = evaluateLuhn14(`${tac}${snr}`);
  const completedImei15 = `${tac}${snr}${checkDigit}`;

  if (cleaned.length === 15) {
    const provided = cleaned[14];
    const total = sum14 + Number(provided);
    const remainder = total % 10;
    return {
      rawInput,
      cleanedDigits: cleaned,
      kind: 'imei15',
      tac,
      snr,
      providedCheckDigit: provided,
      expectedCheckDigit: checkDigit,
      svn: null,
      isValidLuhn: provided === checkDigit,
      completedImei15,
      formatted: `${tac}-${snr}-${provided}`,
      luhnSteps: steps,
      luhnSum14: sum14,
      totalWithCheckDigit: total,
      remainder,
      errorCode: null,
    };
  }

  if (cleaned.length === 14) {
    const total = sum14 + Number(checkDigit);
    return {
      rawInput,
      cleanedDigits: cleaned,
      kind: 'imei14',
      tac,
      snr,
      providedCheckDigit: null,
      expectedCheckDigit: checkDigit,
      svn: null,
      isValidLuhn: null,
      completedImei15,
      formatted: `${tac}-${snr}-${checkDigit}`,
      luhnSteps: steps,
      luhnSum14: sum14,
      totalWithCheckDigit: total,
      remainder: 0,
      errorCode: null,
    };
  }

  const svn = cleaned.slice(14, 16);
  return {
    rawInput,
    cleanedDigits: cleaned,
    kind: 'imeisv16',
    tac,
    snr,
    providedCheckDigit: null,
    expectedCheckDigit: checkDigit,
    svn,
    isValidLuhn: null,
    completedImei15,
    formatted: `${tac}-${snr}-${svn}`,
    luhnSteps: steps,
    luhnSum14: sum14,
    totalWithCheckDigit: null,
    remainder: null,
    errorCode: null,
  };
}

export function exportImeiTxt(records: readonly GeneratedImeiRecord[]): string {
  return records.map((r) => r.formatted).join('\n');
}

export function exportImeiCsv(
  records: readonly GeneratedImeiRecord[],
  headers: readonly [string, string, string, string, string, string, string]
): string {
  const rows = records.map((r) =>
    [
      String(r.index),
      r.format === 'imei15' ? 'IMEI-15' : 'IMEISV-16',
      r.formatted,
      r.tac,
      r.snr,
      r.checkDigit ?? '',
      r.svn ?? '',
    ]
      .map(csvCell)
      .join(',')
  );
  return [headers.map(csvCell).join(','), ...rows].join('\n');
}

export function exportImeiJson(records: readonly GeneratedImeiRecord[]): string {
  const payload = records.map((r) => ({
    index: r.index,
    format: r.format === 'imei15' ? 'IMEI-15' : 'IMEISV-16',
    value: r.value,
    formatted: r.formatted,
    tac: r.tac,
    snr: r.snr,
    checkDigit: r.checkDigit,
    svn: r.svn,
    luhnValid: r.format === 'imei15' ? r.luhnValid : null,
  }));
  return JSON.stringify(payload, null, 2);
}

export function exportImeiSql(records: readonly GeneratedImeiRecord[]): string {
  if (records.length === 0) return '';
  const values = records.map((r) => {
    const fmt = r.format === 'imei15' ? 'IMEI-15' : 'IMEISV-16';
    const cd = r.checkDigit !== null ? `'${r.checkDigit}'` : 'NULL';
    const svn = r.svn !== null ? `'${r.svn}'` : 'NULL';
    return `  ('${r.value}', '${fmt}', '${r.tac}', '${r.snr}', ${cd}, ${svn})`;
  });
  return [
    '-- Synthetic test data for QA and validation only',
    'INSERT INTO test_imei_records (imei_value, format, tac, snr, check_digit, svn) VALUES',
    `${values.join(',\n')};`,
  ].join('\n');
}
