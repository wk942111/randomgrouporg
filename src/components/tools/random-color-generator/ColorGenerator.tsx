'use client';

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { copyText, downloadText } from '@/utils/download';
import {
  COLOR_STYLES,
  formatHsl,
  formatRgb,
  hexToRgb,
  hueName,
  prefersWhiteText,
  randomColor,
  rgbToHsl,
  type ColorStyle,
} from './colors';

const MIN_COUNT = 1;
const MAX_COUNT = 10;
const DEFAULT_COUNT = 5;
const COPIED_MS = 1500;

interface Swatch {
  id: number;
  hex: string;
  locked: boolean;
}

type Format = 'hex' | 'rgb' | 'hsl';
const FORMATS: Format[] = ['hex', 'rgb', 'hsl'];

/** 焦点在可输入元素或可交互控件上时，空格键保留原有行为 */
function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return Boolean(
    target.closest('input, textarea, select, button, a, summary, [role="button"], [contenteditable="true"]')
  );
}

function describe(hex: string) {
  const rgb = hexToRgb(hex);
  const hsl = rgbToHsl(rgb);
  return {
    rgb,
    hsl,
    values: { hex, rgb: formatRgb(rgb), hsl: formatHsl(hsl) } as Record<Format, string>,
    name: hueName(hsl),
    whiteText: prefersWhiteText(rgb),
  };
}

function LockIcon({ locked }: { locked: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="11" width="14" height="10" rx="2" />
      {locked ? <path d="M8 11V7a4 4 0 0 1 8 0v4" /> : <path d="M8 11V7a4 4 0 0 1 7.5-2" />}
    </svg>
  );
}

export function ColorGenerator() {
  const t = useTranslations('tools.colorGenerator.ui');

  const [count, setCount] = useState(DEFAULT_COUNT);
  const [style, setStyle] = useState<ColorStyle>('any');
  const [swatches, setSwatches] = useState<Swatch[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const idRef = useRef(0);
  const copiedTimerRef = useRef<number>();

  const makeSwatch = useCallback((colorStyle: ColorStyle): Swatch => {
    idRef.current += 1;
    return { id: idRef.current, hex: randomColor(colorStyle), locked: false };
  }, []);

  /** 重新生成：保留锁定的颜色，其余按当前风格随机 */
  const regenerate = useCallback(
    (nextCount: number, colorStyle: ColorStyle) => {
      setSwatches((current) =>
        Array.from({ length: nextCount }, (_, index) => {
          const existing = current[index];
          return existing?.locked ? existing : makeSwatch(colorStyle);
        })
      );
    },
    [makeSwatch]
  );

  // 挂载后再生成，避免服务端渲染与客户端水合不一致
  useEffect(() => {
    regenerate(DEFAULT_COUNT, 'any');
  }, [regenerate]);

  useEffect(() => () => window.clearTimeout(copiedTimerRef.current), []);

  // 空格键重新生成（焦点在输入框、按钮等控件上时不触发）
  const shortcutRef = useRef(() => {});
  shortcutRef.current = () => regenerate(count, style);
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'Space' && event.key !== ' ') return;
      if (event.defaultPrevented || event.repeat) return;
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      if (isInteractiveTarget(event.target)) return;
      event.preventDefault();
      shortcutRef.current();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleCountChange = (next: number) => {
    setCount(next);
    // 增加时补充新颜色，减少时从末尾移除，已有颜色保持不变
    setSwatches((current) =>
      current.length >= next
        ? current.slice(0, next)
        : [...current, ...Array.from({ length: next - current.length }, () => makeSwatch(style))]
    );
  };

  const handleStyleChange = (next: ColorStyle) => {
    setStyle(next);
    regenerate(count, next);
  };

  const toggleLock = (id: number) => {
    setSwatches((current) =>
      current.map((swatch) => (swatch.id === id ? { ...swatch, locked: !swatch.locked } : swatch))
    );
  };

  const unlockAll = () => {
    setSwatches((current) => current.map((swatch) => ({ ...swatch, locked: false })));
  };

  const copyWithFeedback = async (key: string, text: string) => {
    if (!(await copyText(text))) return;
    window.clearTimeout(copiedTimerRef.current);
    setCopiedKey(key);
    copiedTimerRef.current = window.setTimeout(() => setCopiedKey(null), COPIED_MS);
  };

  const colorName = (hex: string) => t(`colorNames.${describe(hex).name}`);

  const allHex = () => swatches.map((swatch) => swatch.hex).join('\n');

  const cssVariables = () =>
    [':root {', ...swatches.map((swatch, index) => `  --color-${index + 1}: ${swatch.hex};`), '}'].join(
      '\n'
    );

  const plainText = () =>
    swatches
      .map((swatch, index) => {
        const info = describe(swatch.hex);
        return `${index + 1}. ${info.values.hex} | ${info.values.rgb} | ${info.values.hsl} | ${colorName(
          swatch.hex
        )}`;
      })
      .join('\n');

  const lockedCount = swatches.filter((swatch) => swatch.locked).length;
  const toolbarButton = 'btn btn-secondary text-sm py-2 px-4';
  const kbd = (chunks: ReactNode) => (
    <kbd className="rounded border border-neutral-300 bg-white px-1.5 py-0.5 font-mono text-xs text-neutral-700 shadow-sm">
      {chunks}
    </kbd>
  );

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 设置 */}
        <div className="lg:w-2/5 space-y-6">
          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={handleCountChange}
            min={MIN_COUNT}
            max={MAX_COUNT}
            hint={t('countHint', { max: MAX_COUNT })}
          />

          <div className="space-y-2">
            <OptionToggle
              label={t('styleLabel')}
              value={style}
              options={COLOR_STYLES.map((value) => ({ value, label: t(`styles.${value}`) }))}
              onChange={handleStyleChange}
            />
            <p className="text-sm text-neutral-500">{t(`styleHints.${style}`)}</p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => regenerate(count, style)}
              className="btn btn-primary w-full sm:w-auto"
            >
              {t('generateButton')}
            </button>
            <p className="text-sm text-neutral-500">{t.rich('spaceHint', { key: kbd })}</p>
            <p className="text-sm text-neutral-500">{t('lockHint')}</p>
          </div>
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {lockedCount > 0 && (
              <div className="flex items-center gap-3 text-sm text-neutral-500">
                <span>{t('lockedCount', { count: lockedCount })}</span>
                <button
                  type="button"
                  onClick={unlockAll}
                  className="underline underline-offset-2 hover:text-primary-700"
                >
                  {t('unlockAll')}
                </button>
              </div>
            )}
          </div>

          {swatches.length > 0 && (
            <div
              className="flex h-10 overflow-hidden rounded-lg border border-neutral-200"
              role="img"
              aria-label={t('paletteLabel', { colors: swatches.map((swatch) => swatch.hex).join(', ') })}
            >
              {swatches.map((swatch) => (
                <div key={swatch.id} className="flex-1" style={{ backgroundColor: swatch.hex }} />
              ))}
            </div>
          )}

          <div className="bg-neutral-50 rounded-lg p-3 sm:p-4 min-h-[300px]" aria-live="polite">
            {swatches.length > 0 ? (
              <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {swatches.map((swatch, index) => {
                  const info = describe(swatch.hex);
                  const textClass = info.whiteText ? 'text-white' : 'text-neutral-900';
                  return (
                    <li
                      key={swatch.id}
                      className={`flex sm:flex-col overflow-hidden rounded-lg bg-white shadow-sm min-w-0 ${
                        swatch.locked ? 'ring-2 ring-primary-500' : ''
                      }`}
                    >
                      <span className="sr-only">{t('colorLabel', { number: index + 1 })}</span>
                      <div
                        className={`relative w-24 shrink-0 sm:w-auto sm:h-28 p-2 flex flex-col justify-between ${textClass}`}
                        style={{ backgroundColor: swatch.hex }}
                      >
                        <div className="flex items-start justify-between gap-1">
                          <span className="text-xs font-medium opacity-80">#{index + 1}</span>
                          <button
                            type="button"
                            onClick={() => toggleLock(swatch.id)}
                            aria-pressed={swatch.locked}
                            aria-label={swatch.locked ? t('unlockLabel') : t('lockLabel')}
                            title={swatch.locked ? t('unlockLabel') : t('lockLabel')}
                            className={`rounded-md p-1.5 transition-colors ${
                              swatch.locked
                                ? info.whiteText
                                  ? 'bg-white/30'
                                  : 'bg-black/15'
                                : info.whiteText
                                  ? 'hover:bg-white/20'
                                  : 'hover:bg-black/10'
                            }`}
                          >
                            <LockIcon locked={swatch.locked} />
                          </button>
                        </div>
                        <p className="text-xs sm:text-sm font-semibold break-words">{t(`colorNames.${info.name}`)}</p>
                      </div>
                      <div className="flex-1 min-w-0 p-2 space-y-1">
                        {FORMATS.map((format) => {
                          const key = `${swatch.id}-${format}`;
                          const isCopied = copiedKey === key;
                          const value = info.values[format];
                          return (
                            <button
                              key={format}
                              type="button"
                              onClick={() => copyWithFeedback(key, value)}
                              aria-label={t('copyValue', { value })}
                              className="w-full flex items-center justify-between gap-2 rounded-md px-1.5 sm:px-2 py-1.5 text-left hover:bg-neutral-100"
                            >
                              <span className="text-[11px] font-medium uppercase tracking-wide text-neutral-400 shrink-0">
                                {t(`formats.${format}`)}
                              </span>
                              <span
                                dir="ltr"
                                className={`min-w-0 break-words text-right font-mono text-xs ${
                                  isCopied ? 'text-primary-700 font-sans font-medium' : 'text-neutral-800'
                                }`}
                              >
                                {isCopied ? t('copied') : value}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <div className="h-[268px] flex items-center justify-center text-center text-neutral-400 px-4">
                {t('empty')}
              </div>
            )}
          </div>

          {swatches.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm text-neutral-500">{t('copyHint')}</p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => copyWithFeedback('all-hex', allHex())}
                  className={toolbarButton}
                >
                  {copiedKey === 'all-hex' ? t('copied') : t('copyAllHex')}
                </button>
                <button
                  type="button"
                  onClick={() => copyWithFeedback('css', cssVariables())}
                  className={toolbarButton}
                >
                  {copiedKey === 'css' ? t('copied') : t('copyCss')}
                </button>
                <button
                  type="button"
                  onClick={() => downloadText('random_colors.txt', plainText())}
                  className={toolbarButton}
                >
                  {t('exportTxt')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
