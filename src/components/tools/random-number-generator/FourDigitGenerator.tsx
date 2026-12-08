'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { FOUR_DIGIT_PATH } from '@/config/tools';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { NumberRangeNav } from './NumberRangeNav';
import { csvCell } from '@/utils/download';
import { MAX_COUNT } from '@/utils/numberGenerator';
import {
  DIGIT_OPTIONS,
  buildCandidates,
  drawCodes,
  formatCode,
  type DigitCount,
} from './fourDigitLogic';

const HISTORY_SIZE = 10;
/** 历史记录中每条最多显示的号码个数 */
const HISTORY_PREVIEW = 20;
/** 滚动动画：每 50ms 换一次数字，共 12 次 */
const ROLL_INTERVAL = 50;
const ROLL_TICKS = 12;
/** 数量较多时跳过动画，也不让读屏软件逐条朗读 */
const ROLL_MAX_COUNT = 20;

interface Draw {
  id: number;
  digits: number;
  /** 抽取时符合规则的号码总数 */
  size: number;
  codes: string[];
}

/** 保证“0000–9999”在阿拉伯语段落里也按从左到右显示 */
function isolateLtr(text: string): string {
  return `⁦${text}⁩`;
}

interface RuleCheckboxProps {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function RuleCheckbox({ label, hint, checked, onChange }: RuleCheckboxProps) {
  return (
    <label className="flex items-start gap-3 text-sm text-neutral-700">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-1 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
      />
      <span className="min-w-0">
        <span dir="auto" className="block font-medium">{label}</span>
        <span dir="auto" className="block text-neutral-500">{hint}</span>
      </span>
    </label>
  );
}

/** 4 位数子页面：固定位数的随机号码，可保留前导零（也支持 3、5、6 位） */
export function FourDigitGenerator() {
  const t = useTranslations('tools.numberGenerator.ui');
  const locale = useLocale();
  const [digits, setDigits] = useState<DigitCount>(4);
  const [count, setCount] = useState(1);
  const [leadingZero, setLeadingZero] = useState(true);
  const [uniqueDigits, setUniqueDigits] = useState(false);
  const [excludeEasy, setExcludeEasy] = useState(false);
  const [allowDuplicates, setAllowDuplicates] = useState(false);
  const [result, setResult] = useState<Draw | null>(null);
  const [rolling, setRolling] = useState<string[] | null>(null);
  const [history, setHistory] = useState<Draw[]>([]);
  const timerRef = useRef<number | null>(null);
  const nextIdRef = useRef(1);

  const candidates = useMemo(
    () => buildCandidates({ digits, leadingZero, uniqueDigits, excludeEasy }),
    [digits, leadingZero, uniqueDigits, excludeEasy]
  );
  const notEnough = !allowDuplicates && count > candidates.length;

  const formatCount = (value: number) =>
    new Intl.NumberFormat(locale, { numberingSystem: 'latn' }).format(value);

  const stopRolling = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  };

  const finish = (draw: Draw) => {
    setRolling(null);
    setResult(draw);
    setHistory((previous) => [draw, ...previous].slice(0, HISTORY_SIZE));
  };

  const createDraw = (): Draw => ({
    id: nextIdRef.current++,
    digits,
    size: candidates.length,
    codes: drawCodes(candidates, digits, count, allowDuplicates),
  });

  // 打开页面就显示一个号码；离开页面时停止动画
  useEffect(() => {
    if (nextIdRef.current === 1) finish(createDraw());
    return stopRolling;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGenerate = () => {
    if (notEnough) return;
    stopRolling();

    const draw = createDraw();
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || count > ROLL_MAX_COUNT) {
      finish(draw);
      return;
    }

    const randomFrame = () => drawCodes(candidates, digits, count, true);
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

  const getText = () => (result ? result.codes.join('\n') : '');
  const getCsv = () => {
    if (!result) return '';
    const rows = [[t('csvIndex'), t('csvNumber')].map(csvCell).join(',')];
    result.codes.forEach((code, index) => rows.push(`${index + 1},${code}`));
    return rows.join('\n');
  };

  const isRolling = rolling !== null;
  const shown = rolling ?? result?.codes ?? null;
  const end = formatCode(10 ** digits - 1, digits);
  const start = formatCode(10 ** (digits - 1), digits);

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="grid gap-6 lg:grid-cols-5 lg:grid-rows-[auto_1fr] lg:gap-x-8">
        {/* 主要设置与生成按钮 */}
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <OptionToggle
            label={t('fourDigit.digitsLabel')}
            value={String(digits)}
            onChange={(value) => setDigits(Number(value) as DigitCount)}
            options={DIGIT_OPTIONS.map((value) => ({ value: String(value), label: String(value) }))}
          />
          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={(value) => setCount(Math.round(value))}
            min={1}
            max={MAX_COUNT}
            hint={t('countHint', { max: MAX_COUNT })}
          />
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isRolling || notEnough}
            className="btn btn-primary w-full sm:w-auto disabled:opacity-70"
          >
            {t('generateButton')}
          </button>
          {notEnough && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {t('fourDigit.errorNotEnough', {
                size: formatCount(candidates.length),
                option: t('duplicatesLabel'),
              })}
            </p>
          )}
        </div>

        {/* 结果：手机上紧跟生成按钮，桌面在右侧 */}
        <div className="min-w-0 space-y-4 lg:col-span-3 lg:row-span-2">
          <div className="flex min-h-[38px] flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {result && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName={`random_${result.digits}_digit_numbers`}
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
            className="flex h-72 flex-col rounded-lg bg-neutral-50 p-4"
            aria-live={shown && shown.length > ROLL_MAX_COUNT ? 'off' : 'polite'}
            aria-busy={isRolling}
          >
            {shown && shown.length === 1 && (
              <div className="flex flex-1 items-center justify-center">
                <span
                  dir="ltr"
                  className={`font-mono font-extrabold tabular-nums ${
                    shown[0].length <= 4 ? 'text-7xl sm:text-9xl' : 'text-6xl sm:text-8xl'
                  } ${isRolling ? 'text-neutral-400' : 'text-primary-600'}`}
                >
                  {shown[0]}
                </span>
              </div>
            )}
            {shown && shown.length > 1 && (
              <ul className="flex flex-1 flex-wrap content-start gap-2 overflow-y-auto">
                {shown.map((code, index) => (
                  <li
                    key={index}
                    dir="ltr"
                    className={`rounded-lg bg-white px-3 py-2 font-mono font-semibold tabular-nums shadow-sm ${
                      shown.length <= 12 ? 'text-2xl' : 'text-base'
                    } ${isRolling ? 'text-neutral-400' : 'text-neutral-900'}`}
                  >
                    {code}
                  </li>
                ))}
              </ul>
            )}
            {!shown && (
              <p dir="auto" className="flex flex-1 items-center justify-center text-center text-neutral-400">
                {t('empty')}
              </p>
            )}
            {result && (
              <p dir="auto" className="mt-3 text-center text-sm text-neutral-500">
                {t('fourDigit.resultSummary', {
                  count: formatCount(result.codes.length),
                  size: formatCount(result.size),
                })}
              </p>
            )}
          </div>

          <p dir="auto" className="text-sm text-neutral-500">{t('fourDigit.pinNote')}</p>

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
              <ol className="max-h-60 divide-y divide-neutral-100 overflow-y-auto rounded-lg border border-neutral-200 bg-white text-sm">
                {history.map((draw) => (
                  <li key={draw.id} className="px-3 py-2 text-start font-mono font-medium text-neutral-900">
                    <span dir="ltr" className="break-words">
                      {draw.codes.slice(0, HISTORY_PREVIEW).join(', ')}
                      {draw.codes.length > HISTORY_PREVIEW ? ' …' : ''}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* 号码规则 */}
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <RuleCheckbox
            label={t('fourDigit.leadingZeroLabel')}
            hint={t('fourDigit.leadingZeroHint', {
              on: isolateLtr(`${formatCode(0, digits)}–${end}`),
              off: isolateLtr(`${start}–${end}`),
            })}
            checked={leadingZero}
            onChange={setLeadingZero}
          />
          <RuleCheckbox
            label={t('fourDigit.uniqueDigitsLabel')}
            hint={t('fourDigit.uniqueDigitsHint')}
            checked={uniqueDigits}
            onChange={setUniqueDigits}
          />
          <RuleCheckbox
            label={t('fourDigit.excludeEasyLabel')}
            hint={t('fourDigit.excludeEasyHint')}
            checked={excludeEasy}
            onChange={setExcludeEasy}
          />
          <RuleCheckbox
            label={t('duplicatesLabel')}
            hint={t('duplicatesHint')}
            checked={allowDuplicates}
            onChange={setAllowDuplicates}
          />
        </div>
      </div>

      <NumberRangeNav currentPath={FOUR_DIGIT_PATH} />
    </div>
  );
}
