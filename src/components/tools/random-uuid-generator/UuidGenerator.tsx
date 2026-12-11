'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';

type UuidVersion = 'v4' | 'v7';
type UuidFormat = 'standard' | 'compact' | 'braces' | 'urn';
type UuidCase = 'lower' | 'upper';

const MIN_COUNT = 1;
const MAX_COUNT = 100;
const FILE_NAME = 'random_uuids';

const VERSION_LIST: UuidVersion[] = ['v4', 'v7'];
const FORMAT_LIST: UuidFormat[] = ['standard', 'compact', 'braces', 'urn'];
const CASE_LIST: UuidCase[] = ['lower', 'upper'];

interface V7MonotonicState {
  lastTs: number;
  seq: number;
}

/** 从浏览器 Web Crypto 密码学安全随机源填充字节，若不可用则回退到无偏 randomInt */
function fillRandomBytes(length: number): Uint8Array {
  const bytes = new Uint8Array(length);
  const cryptoApi = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (cryptoApi?.getRandomValues) {
    cryptoApi.getRandomValues(bytes);
    return bytes;
  }
  for (let i = 0; i < length; i++) {
    bytes[i] = randomInt(256);
  }
  return bytes;
}

function bytesToCanonicalUuid(bytes: Uint8Array): string {
  const hex: string[] = [];
  for (let i = 0; i < 16; i++) {
    hex.push(bytes[i].toString(16).padStart(2, '0'));
  }
  return [
    hex.slice(0, 4).join(''),
    hex.slice(4, 6).join(''),
    hex.slice(6, 8).join(''),
    hex.slice(8, 10).join(''),
    hex.slice(10, 16).join(''),
  ].join('-');
}

/** RFC 9562 Section 5.4: UUID v4（122 位密码学随机熵 + 6 位版本/变体标记） */
function generateUuidV4(): string {
  const cryptoApi = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (cryptoApi?.randomUUID) {
    return cryptoApi.randomUUID().toLowerCase();
  }
  const bytes = fillRandomBytes(16);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return bytesToCanonicalUuid(bytes);
}

/** RFC 9562 Section 5.7 & 6.2: UUID v7（48-bit Unix ms + 12-bit 单调递增 rand_a + 62-bit rand_b） */
function generateUuidV7(state: V7MonotonicState): { uuid: string; timestampMs: number } {
  let ts = Date.now();
  let seq: number;
  const bytes = fillRandomBytes(16);

  if (ts > state.lastTs) {
    // RFC 9562 §6.2: 最高位清零留足单毫秒单调递增空间
    seq = ((bytes[6] & 0x07) << 8) | bytes[7];
  } else {
    ts = state.lastTs;
    seq = state.seq + 1;
    if (seq > 0x0fff) {
      ts += 1;
      seq = ((bytes[6] & 0x07) << 8) | bytes[7];
    }
  }

  state.lastTs = ts;
  state.seq = seq;

  bytes[0] = Math.floor(ts / 0x10000000000) & 0xff;
  bytes[1] = Math.floor(ts / 0x100000000) & 0xff;
  bytes[2] = (ts >>> 24) & 0xff;
  bytes[3] = (ts >>> 16) & 0xff;
  bytes[4] = (ts >>> 8) & 0xff;
  bytes[5] = ts & 0xff;

  bytes[6] = 0x70 | ((seq >>> 8) & 0x0f);
  bytes[7] = seq & 0xff;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  return { uuid: bytesToCanonicalUuid(bytes), timestampMs: ts };
}

function formatUuid(canonical: string, format: UuidFormat, letterCase: UuidCase): string {
  const body = letterCase === 'upper' ? canonical.toUpperCase() : canonical;
  if (format === 'compact') return body.replace(/-/g, '');
  if (format === 'braces') return `{${body}}`;
  if (format === 'urn') return `urn:uuid:${body}`;
  return body;
}

export function UuidGenerator() {
  const t = useTranslations('tools.uuidGenerator.ui');
  const [version, setVersion] = useState<UuidVersion>('v4');
  const [count, setCount] = useState<number>(5);
  const [format, setFormat] = useState<UuidFormat>('standard');
  const [letterCase, setLetterCase] = useState<UuidCase>('lower');
  const [rawUuids, setRawUuids] = useState<string[]>([]);
  const [lastTimestampMs, setLastTimestampMs] = useState<number | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const v7StateRef = useRef<V7MonotonicState>({ lastTs: 0, seq: 0 });
  const copyTimerRef = useRef<number | null>(null);

  const generateBatch = useCallback((targetVersion: UuidVersion, targetCount: number) => {
    const safeCount = Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.round(targetCount)));
    const items: string[] = [];
    let latestTs: number | null = null;

    for (let i = 0; i < safeCount; i++) {
      if (targetVersion === 'v7') {
        const entry = generateUuidV7(v7StateRef.current);
        items.push(entry.uuid);
        latestTs = entry.timestampMs;
      } else {
        items.push(generateUuidV4());
      }
    }

    setCopiedIndex(null);
    setRawUuids(items);
    setLastTimestampMs(targetVersion === 'v7' ? latestTs : null);
  }, []);

  useEffect(() => {
    generateBatch(version, count);
  }, [version, count, generateBatch]);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  const formattedUuids = useMemo(
    () => rawUuids.map((item) => formatUuid(item, format, letterCase)),
    [rawUuids, format, letterCase]
  );

  const handleCopyOne = async (index: number) => {
    const target = formattedUuids[index];
    if (!target) return;
    const isSuccess = await copyText(target);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopiedIndex(isSuccess ? index : null);
    copyTimerRef.current = window.setTimeout(() => setCopiedIndex(null), 2000);
  };

  const handleCodeClick = (index: number) => {
    const selected = typeof window !== 'undefined' ? window.getSelection()?.toString() : '';
    if (selected) return;
    void handleCopyOne(index);
  };

  const getText = () => formattedUuids.join('\n');
  const getCsv = () =>
    [
      [t('csvIndex'), t('csvVersion'), t('csvUuid')].map(csvCell).join(','),
      ...formattedUuids.map((value, index) =>
        [String(index + 1), version.toUpperCase(), value].map(csvCell).join(',')
      ),
    ].join('\n');

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="grid gap-6 lg:grid-cols-5 lg:gap-8">
        {/* 左侧控制区 */}
        <div className="min-w-0 space-y-5 lg:col-span-2">
          <OptionToggle
            label={t('versionLabel')}
            value={version}
            options={VERSION_LIST.map((v) => ({ value: v, label: t(`versions.${v}`) }))}
            onChange={setVersion}
          />

          <NumberStepper
            label={t('countLabel', { min: MIN_COUNT, max: MAX_COUNT })}
            value={count}
            onChange={(next) => setCount(Math.round(next))}
            min={MIN_COUNT}
            max={MAX_COUNT}
          />

          <OptionToggle
            label={t('formatLabel')}
            value={format}
            options={FORMAT_LIST.map((f) => ({ value: f, label: t.raw(`formats.${f}`) as string }))}
            onChange={setFormat}
          />

          <OptionToggle
            label={t('caseLabel')}
            value={letterCase}
            options={CASE_LIST.map((c) => ({ value: c, label: t(`cases.${c}`) }))}
            onChange={setLetterCase}
          />

          <button
            type="button"
            onClick={() => generateBatch(version, count)}
            className="btn btn-primary w-full sm:w-auto"
          >
            {t('generateButton')}
          </button>

          <div className="space-y-1.5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 text-xs text-neutral-600">
            <p dir="auto" className="font-medium text-neutral-800 break-words">
              {version === 'v4' ? t('specBadgeV4') : t('specBadgeV7')}
            </p>
            <p dir="auto" className="break-words">
              {t('privacyNote')}
            </p>
          </div>
        </div>

        {/* 右侧结果区 */}
        <div className="min-w-0 space-y-4 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900">
              {t('resultsTitle')}
            </h2>
            {formattedUuids.length > 0 && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName={FILE_NAME}
                labels={{
                  copy: t('copyAll'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          <div
            aria-live="polite"
            className="max-h-96 min-h-[16rem] overflow-y-auto rounded-lg bg-neutral-50 p-2.5 sm:p-3"
          >
            {formattedUuids.length > 0 ? (
              <ol className="space-y-2">
                {formattedUuids.map((uuid, index) => (
                  <li
                    key={`${index}-${uuid}`}
                    className="flex items-center gap-2 sm:gap-3 rounded-lg bg-white px-2.5 sm:px-3 py-2 shadow-sm transition-colors hover:bg-primary-50/30 min-w-0"
                  >
                    <span
                      dir="ltr"
                      className="w-6 shrink-0 text-end font-mono text-xs tabular-nums text-neutral-400"
                    >
                      {index + 1}
                    </span>
                    <code
                      dir="ltr"
                      onClick={() => handleCodeClick(index)}
                      className="min-w-0 flex-1 cursor-pointer select-all break-all text-left font-mono text-xs min-[360px]:text-sm sm:text-base text-neutral-900"
                    >
                      {uuid}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyOne(index)}
                      aria-label={
                        copiedIndex === index ? undefined : t('copyItemLabel', { number: index + 1 })
                      }
                      className="shrink-0 rounded-md border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-xs sm:text-sm font-medium text-primary-700 transition-colors hover:border-primary-300 hover:bg-primary-50"
                    >
                      {copiedIndex === index ? t('copied') : t('copyOne')}
                    </button>
                  </li>
                ))}
              </ol>
            ) : null}
          </div>

          {version === 'v7' && lastTimestampMs !== null && (
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('timestampLabel')}{' '}
              <code dir="ltr" className="font-mono text-neutral-700 break-all">
                {new Date(lastTimestampMs).toISOString()}
              </code>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
