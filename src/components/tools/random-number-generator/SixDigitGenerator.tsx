'use client';

import { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { NumberRangeNav } from './NumberRangeNav';
import { copyText, csvCell } from '@/utils/download';
import { randomInt } from '@/utils/random';

// TODO(coordinator): import SIX_DIGIT_PATH from '@/config/tools'
const SIX_DIGIT_PATH = '/random-number-generator/6-digit';

const MIN_COUNT = 1;
const MAX_COUNT = 50;
const HISTORY_SIZE = 10;
const HISTORY_PREVIEW = 12;
const ROLL_INTERVAL = 45;
const ROLL_TICKS = 10;
const ROLL_MAX_COUNT = 15;

interface SixDigitDraw {
  id: number;
  leadingZero: boolean;
  codes: string[];
}

function isolateLtr(text: string): string {
  return `⁦${text}⁩`;
}

function drawSixDigitCode(leadingZero: boolean): string {
  const value = leadingZero ? randomInt(1_000_000) : 100_000 + randomInt(900_000);
  return String(value).padStart(6, '0');
}

function drawSixDigitBatch(count: number, leadingZero: boolean, unique: boolean): string[] {
  const safeCount = Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.trunc(count)));
  if (!unique) {
    return Array.from({ length: safeCount }, () => drawSixDigitCode(leadingZero));
  }
  const seen = new Set<string>();
  const codes: string[] = [];
  while (codes.length < safeCount) {
    const code = drawSixDigitCode(leadingZero);
    if (seen.has(code)) continue;
    seen.add(code);
    codes.push(code);
  }
  return codes;
}

function formatSixDigitDisplay(code: string, grouped: boolean): string {
  return grouped ? `${code.slice(0, 3)} ${code.slice(3)}` : code;
}

interface OptionCheckboxProps {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function OptionCheckbox({ label, hint, checked, onChange }: OptionCheckboxProps) {
  return (
    <label className="flex items-start gap-3 text-sm text-neutral-700 cursor-pointer">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
      />
      <span className="min-w-0">
        <span dir="auto" className="block font-medium text-neutral-800 break-words">
          {label}
        </span>
        <span dir="auto" className="block text-neutral-500 break-words">
          {hint}
        </span>
      </span>
    </label>
  );
}

/** 6 位随机数字生成器：支持前导零、不重复、空格分组显示、单条一键复制与 TXT/CSV 导出 */
export function SixDigitGenerator() {
  const t = useTranslations('tools.numberGenerator.sixDigit.ui');
  const locale = useLocale();

  const [count, setCount] = useState(1);
  const [leadingZero, setLeadingZero] = useState(true);
  const [unique, setUnique] = useState(true);
  const [groupedDisplay, setGroupedDisplay] = useState(false);
  const [result, setResult] = useState<SixDigitDraw | null>(null);
  const [rolling, setRolling] = useState<string[] | null>(null);
  const [history, setHistory] = useState<SixDigitDraw[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const timerRef = useRef<number | null>(null);
  const copiedTimerRef = useRef<number | null>(null);
  const nextIdRef = useRef(1);

  const formatNumber = (value: number) =>
    new Intl.NumberFormat(locale, { numberingSystem: 'latn' }).format(value);

  const stopRolling = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const finish = (draw: SixDigitDraw) => {
    setRolling(null);
    setResult(draw);
    setHistory((previous) => [draw, ...previous].slice(0, HISTORY_SIZE));
  };

  const createDraw = (): SixDigitDraw => ({
    id: nextIdRef.current++,
    leadingZero,
    codes: drawSixDigitBatch(count, leadingZero, unique),
  });

  useEffect(() => {
    if (nextIdRef.current === 1) {
      finish(createDraw());
    }
    return () => {
      stopRolling();
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = () => {
    stopRolling();
    setCopiedIndex(null);

    const draw = createDraw();
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || count > ROLL_MAX_COUNT) {
      finish(draw);
      return;
    }

    const randomFrame = () => drawSixDigitBatch(count, leadingZero, false);
    let ticks = 0;
    setRolling(randomFrame());
    timerRef.current = window.setInterval(() => {
      ticks += 1;
      if (ticks >= ROLL_TICKS) {
        stopRolling();
        finish(draw);
        return;
      }
      setRolling(randomFrame());
    }, ROLL_INTERVAL);
  };

  const handleCopySingle = async (code: string, index: number) => {
    if (rolling !== null) return;
    const ok = await copyText(code);
    if (!ok) return;
    setCopiedIndex(index);
    if (copiedTimerRef.current !== null) {
      window.clearTimeout(copiedTimerRef.current);
    }
    copiedTimerRef.current = window.setTimeout(() => setCopiedIndex(null), 1600);
  };

  const getText = () => (result ? result.codes.join('\n') : '');
  const getCsv = () => {
    if (!result) return '';
    const rows = [[t('csvIndex'), t('csvNumber')].map(csvCell).join(',')];
    result.codes.forEach((code, index) => rows.push(`${index + 1},${code}`));
    return rows.join('\n');
  };

  const isRolling = rolling !== null;
  const shown = rolling ?? result?.codes ?? null;
  const activeSpaceSize = result?.leadingZero ? 1_000_000 : 900_000;
  const activeRange = result?.leadingZero ? '000000–999999' : '100000–999999';

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="grid gap-6 lg:grid-cols-5 lg:grid-rows-[auto_1fr] lg:gap-x-8">
        {/* 主要数量设置与生成按钮 */}
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={(value) => setCount(Math.min(MAX_COUNT, Math.max(MIN_COUNT, Math.round(value))))}
            min={MIN_COUNT}
            max={MAX_COUNT}
            hint={t('countHint', { max: MAX_COUNT })}
          />

          <button
            type="button"
            onClick={handleGenerate}
            disabled={isRolling}
            className="btn btn-primary w-full sm:w-auto disabled:opacity-70"
          >
            {result ? t('regenerateButton') : t('generateButton')}
          </button>
        </div>

        {/* 结果区 */}
        <div className="min-w-0 space-y-4 lg:col-span-3 lg:row-span-2">
          <div className="flex min-h-[38px] flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {result && !isRolling && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="random_6_digit_numbers"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          <div
            className="flex min-h-[16rem] flex-col rounded-lg bg-neutral-50 p-4"
            aria-live={shown && shown.length > ROLL_MAX_COUNT ? 'off' : 'polite'}
            aria-busy={isRolling}
          >
            {shown && shown.length === 1 && (
              <div className="flex flex-1 flex-col items-center justify-center gap-3 py-4">
                <button
                  type="button"
                  onClick={() => handleCopySingle(shown[0], 0)}
                  disabled={isRolling}
                  aria-label={t('copySingle', { code: shown[0] })}
                  className="group max-w-full rounded-xl px-3 py-2 transition-colors hover:bg-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <span
                    dir="ltr"
                    className={`block font-mono font-extrabold tabular-nums tracking-wider text-4xl min-[360px]:text-5xl sm:text-7xl ${
                      isRolling ? 'text-neutral-400' : 'text-primary-600'
                    }`}
                  >
                    {formatSixDigitDisplay(shown[0], groupedDisplay)}
                  </span>
                </button>
                <span className="text-xs font-medium text-neutral-500" dir="auto">
                  {copiedIndex === 0 ? (
                    <span className="text-primary-700 font-semibold">{t('copied')}</span>
                  ) : (
                    t('clickToCopy')
                  )}
                </span>
              </div>
            )}

            {shown && shown.length > 1 && (
              <>
                <ul className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-80 overflow-y-auto pr-0.5">
                  {shown.map((code, index) => {
                    const isCopied = copiedIndex === index;
                    return (
                      <li key={`${code}-${index}`} className="min-w-0">
                        <button
                          type="button"
                          onClick={() => handleCopySingle(code, index)}
                          disabled={isRolling}
                          aria-label={t('copySingle', { code })}
                          className={`w-full rounded-lg border px-2.5 py-2 text-center font-mono font-semibold tabular-nums shadow-sm transition-colors ${
                            isCopied
                              ? 'border-primary-500 bg-primary-50 text-primary-700'
                              : 'border-neutral-200 bg-white text-neutral-900 hover:border-primary-300 hover:text-primary-700'
                          } ${shown.length <= 12 ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'}`}
                        >
                          <span dir="ltr" className={isRolling ? 'text-neutral-400' : undefined}>
                            {isCopied ? t('copied') : formatSixDigitDisplay(code, groupedDisplay)}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <p dir="auto" className="mt-2.5 text-center text-xs text-neutral-500">
                  {t('clickToCopy')}
                </p>
              </>
            )}

            {!shown && (
              <p
                dir="auto"
                className="flex flex-1 items-center justify-center text-center text-neutral-400"
              >
                {t('empty')}
              </p>
            )}

            {result && !isRolling && (
              <p dir="auto" className="mt-3 text-center text-xs sm:text-sm text-neutral-500 break-words">
                {t('resultSummary', {
                  count: formatNumber(result.codes.length),
                  size: formatNumber(activeSpaceSize),
                  range: isolateLtr(activeRange),
                })}
              </p>
            )}
          </div>

          <p dir="auto" className="text-sm text-neutral-500 break-words">
            {t('securityTip')}
          </p>

          {history.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-medium text-neutral-700">{t('historyTitle')}</h3>
                <button
                  type="button"
                  onClick={() => setHistory([])}
                  className="text-sm text-neutral-500 hover:text-red-600"
                >
                  {t('clearHistory')}
                </button>
              </div>
              <ol className="max-h-52 divide-y divide-neutral-100 overflow-y-auto rounded-lg border border-neutral-200 bg-white text-sm">
                {history.map((draw) => (
                  <li
                    key={draw.id}
                    className="px-3 py-2 text-start font-mono font-medium text-neutral-900"
                  >
                    <span dir="ltr" className="break-words">
                      {draw.codes
                        .slice(0, HISTORY_PREVIEW)
                        .map((code) => formatSixDigitDisplay(code, groupedDisplay))
                        .join(', ')}
                      {draw.codes.length > HISTORY_PREVIEW ? ' …' : ''}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* 选项开关 */}
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <OptionCheckbox
            label={t('leadingZeroLabel')}
            hint={t('leadingZeroHint', {
              on: isolateLtr('000000–999999'),
              off: isolateLtr('100000–999999'),
            })}
            checked={leadingZero}
            onChange={setLeadingZero}
          />
          <OptionCheckbox
            label={t('uniqueLabel')}
            hint={t('uniqueHint')}
            checked={unique}
            onChange={setUnique}
          />
          <OptionCheckbox
            label={t('groupedLabel')}
            hint={t('groupedHint')}
            checked={groupedDisplay}
            onChange={setGroupedDisplay}
          />
        </div>
      </div>

      <NumberRangeNav currentPath={SIX_DIGIT_PATH} />
    </div>
  );
}
