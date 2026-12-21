'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { copyText, downloadText } from '@/utils/download';
import {
  API_KEY_FORMATS,
  DEFAULT_SEGMENT_SIZE,
  ENTROPY_OPTIONS,
  MAX_KEY_COUNT,
  MAX_PREFIX_LENGTH,
  MIN_KEY_COUNT,
  PREFIX_PRESETS,
  computeApiKeyMetrics,
  formatKeysAsCsv,
  formatKeysAsEnv,
  formatKeysAsJson,
  formatKeysAsTxt,
  generateApiKeys,
  sanitizePrefix,
  type ApiKeyFormat,
  type EntropyBits,
  type GeneratedApiKey,
  type StrengthLevel,
} from '@/utils/apiKey';

const STRENGTH_BADGE_CLASSES: Record<StrengthLevel, string> = {
  standard: 'bg-sky-50 text-sky-800 border-sky-200',
  high: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  enterprise: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  quantumSafe: 'bg-violet-50 text-violet-800 border-violet-200',
};

/**
 * 密码学安全 API Key / Secret 生成器交互组件（零网络传输、零 localStorage 落盘）
 */
export function ApiKeyGenerator() {
  const t = useTranslations('tools.apiKeyGenerator.ui');

  const [format, setFormat] = useState<ApiKeyFormat>('base64url');
  const [entropyBits, setEntropyBits] = useState<EntropyBits>(256);
  const [prefix, setPrefix] = useState<string>('sk_live_');
  const [hyphenated, setHyphenated] = useState<boolean>(false);
  const [count, setCount] = useState<number>(1);
  const [keys, setKeys] = useState<GeneratedApiKey[]>([]);
  const [copiedId, setCopiedId] = useState<number | 'all' | null>(null);
  const [clearedNotice, setClearedNotice] = useState<boolean>(false);

  const copyTimerRef = useRef<number | null>(null);

  const metrics = useMemo(
    () => computeApiKeyMetrics(format, entropyBits),
    [format, entropyBits],
  );

  const runGenerate = useCallback(
    (nextOptions?: {
      format?: ApiKeyFormat;
      entropyBits?: EntropyBits;
      prefix?: string;
      hyphenated?: boolean;
      count?: number;
    }) => {
      const targetFormat = nextOptions?.format ?? format;
      const targetEntropy = nextOptions?.entropyBits ?? entropyBits;
      const targetPrefix = nextOptions?.prefix ?? prefix;
      const targetHyphenated = nextOptions?.hyphenated ?? hyphenated;
      const targetCount = nextOptions?.count ?? count;

      const generated = generateApiKeys({
        format: targetFormat,
        entropyBits: targetEntropy,
        prefix: targetPrefix,
        hyphenated: targetHyphenated,
        count: targetCount,
        segmentSize: DEFAULT_SEGMENT_SIZE,
      });
      setKeys(generated);
      setCopiedId(null);
      setClearedNotice(false);
    },
    [format, entropyBits, prefix, hyphenated, count],
  );

  // 客户端首次挂载后用 Web Crypto 生成 1 条初始密钥（避免 SSR 水合不一致且绝不持久化到 storage）
  useEffect(() => {
    runGenerate({
      format: 'base64url',
      entropyBits: 256,
      prefix: 'sk_live_',
      hyphenated: false,
      count: 1,
    });
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showCopyFeedback = (target: number | 'all') => {
    setCopiedId(target);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedId(null);
      copyTimerRef.current = null;
    }, 2000);
  };

  const handleCopySingle = async (item: GeneratedApiKey) => {
    if (await copyText(item.fullKey)) {
      showCopyFeedback(item.id);
    }
  };

  const handleCopyAll = async () => {
    if (keys.length === 0) return;
    if (await copyText(formatKeysAsTxt(keys))) {
      showCopyFeedback('all');
    }
  };

  const handleClearScreen = () => {
    setKeys([]);
    setCopiedId(null);
    setClearedNotice(true);
  };

  const handleExportEnv = () => {
    if (keys.length === 0) return;
    downloadText('api-keys.env', formatKeysAsEnv(keys), 'text/plain');
  };

  const handleExportJson = () => {
    if (keys.length === 0) return;
    downloadText('api-keys.json', formatKeysAsJson(keys, metrics), 'application/json');
  };

  const handleExportCsv = () => {
    if (keys.length === 0) return;
    const csvContent = formatKeysAsCsv(keys, {
      index: t('csvIndex'),
      env: t('csvEnv'),
      key: t('csvKey'),
      format: t('csvFormat'),
      entropy: t('csvEntropy'),
      length: t('csvLength'),
    });
    downloadText('api-keys.csv', csvContent, 'text/csv');
  };

  const handleExportTxt = () => {
    if (keys.length === 0) return;
    downloadText('api-keys.txt', formatKeysAsTxt(keys), 'text/plain');
  };

  const handleFormatChange = (nextFormat: ApiKeyFormat) => {
    setFormat(nextFormat);
    runGenerate({ format: nextFormat });
  };

  const handleEntropyChange = (nextEntropy: EntropyBits) => {
    setEntropyBits(nextEntropy);
    runGenerate({ entropyBits: nextEntropy });
  };

  const handlePrefixPresetClick = (preset: string) => {
    setPrefix(preset);
    runGenerate({ prefix: preset });
  };

  const handleCustomPrefixChange = (raw: string) => {
    const clean = sanitizePrefix(raw);
    setPrefix(clean);
    runGenerate({ prefix: clean });
  };

  const handleHyphenToggle = (checked: boolean) => {
    setHyphenated(checked);
    runGenerate({ hyphenated: checked });
  };

  const handleCountChange = (nextCount: number) => {
    setCount(nextCount);
    runGenerate({ count: nextCount });
  };

  const displayTotalLength = useMemo(() => {
    const segCount = hyphenated ? Math.max(0, Math.ceil(metrics.rawLength / DEFAULT_SEGMENT_SIZE) - 1) : 0;
    return prefix.length + metrics.rawLength + segCount;
  }, [hyphenated, metrics.rawLength, prefix.length]);

  const formatLabels: Record<ApiKeyFormat, string> = {
    base64url: t('formatBase64url'),
    hex: t('formatHex'),
    base58: t('formatBase58'),
    base32: t('formatBase32'),
    alphanumeric: t('formatAlphanumeric'),
  };

  const formatHints: Record<ApiKeyFormat, string> = {
    base64url: t('formatHintBase64url'),
    hex: t('formatHintHex'),
    base58: t('formatHintBase58'),
    base32: t('formatHintBase32'),
    alphanumeric: t('formatHintAlphanumeric'),
  };

  const strengthLabel = t(`strength.${metrics.strengthLevel}`);
  const strengthDesc = t(`strengthDesc.${metrics.strengthLevel}`);

  return (
    <div className="space-y-5 min-w-0">
      {/* 本地 Web Crypto 安全隐私徽章条 */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 flex items-start gap-2.5 min-w-0">
        <svg
          className="h-5 w-5 shrink-0 text-emerald-700 mt-0.5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
        <div className="min-w-0 flex-1">
          <p dir="auto" className="text-xs sm:text-sm font-semibold text-emerald-900 break-words">
            {t('securityBadgeTitle')}
          </p>
          <p dir="auto" className="text-xs text-emerald-800/90 mt-0.5 break-words">
            {t('securityBadgeDesc')}
          </p>
        </div>
      </div>

      {/* 主操作双栏布局 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-w-0">
        {/* 左侧：编码、熵位数、前缀与批量配置面板 */}
        <div className="lg:col-span-5 space-y-5 min-w-0">
          {/* 1. 编码格式 */}
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
              {t('formatLabel')}
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2">
              {API_KEY_FORMATS.map((item) => {
                const active = item === format;
                return (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleFormatChange(item)}
                    className={`min-w-0 rounded-lg border px-3 py-2 text-start text-sm transition-colors break-words ${
                      active
                        ? 'border-primary-500 bg-primary-50 text-primary-800 font-semibold shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="auto" className="block truncate">
                      {formatLabels[item]}
                    </span>
                  </button>
                );
              })}
            </div>
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {formatHints[format]}
            </p>
          </fieldset>

          {/* 2. 熵位数（128 / 192 / 256 / 512 bits） */}
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-semibold text-neutral-800 break-words">
              {t('entropyLabel')}
            </legend>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-2">
              {ENTROPY_OPTIONS.map((bits) => {
                const active = bits === entropyBits;
                return (
                  <button
                    key={bits}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleEntropyChange(bits)}
                    className={`min-w-0 rounded-lg border px-3 py-2 text-center text-sm transition-colors ${
                      active
                        ? 'border-primary-500 bg-primary-50 text-primary-800 font-semibold shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="ltr" className="font-mono tabular-nums">
                      {t('bitsOption', { bits })}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* 3. 环境前缀预设与自定义 */}
          <div className="min-w-0 space-y-2">
            <label
              htmlFor="api-key-prefix-input"
              dir="auto"
              className="block text-sm font-semibold text-neutral-800 break-words"
            >
              {t('prefixLabel')}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {PREFIX_PRESETS.map((preset) => {
                const active = prefix === preset;
                return (
                  <button
                    key={preset || 'none'}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handlePrefixPresetClick(preset)}
                    className={`rounded-md border px-2.5 py-1 text-xs transition-colors ${
                      active
                        ? 'border-primary-500 bg-primary-50 text-primary-800 font-semibold'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {preset ? (
                      <code dir="ltr" className="font-mono">
                        {preset}
                      </code>
                    ) : (
                      <span dir="auto">{t('prefixNone')}</span>
                    )}
                  </button>
                );
              })}
            </div>
            <input
              id="api-key-prefix-input"
              type="text"
              dir="ltr"
              value={prefix}
              maxLength={MAX_PREFIX_LENGTH}
              onChange={(event) => handleCustomPrefixChange(event.target.value)}
              placeholder={t('prefixPlaceholder')}
              className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 font-mono text-sm text-neutral-900 placeholder:text-neutral-400 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100"
            />
            <p dir="auto" className="text-xs text-neutral-500 break-words">
              {t('prefixHint')}
            </p>
          </div>

          {/* 4. 短横线分段开关与批量数量 */}
          <div className="space-y-4 pt-1 border-t border-neutral-100 min-w-0">
            <label className="flex items-start gap-2.5 cursor-pointer min-w-0">
              <input
                type="checkbox"
                checked={hyphenated}
                onChange={(event) => handleHyphenToggle(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
              />
              <span className="min-w-0">
                <span dir="auto" className="block text-sm font-medium text-neutral-800 break-words">
                  {t('hyphenLabel')}
                </span>
                <span dir="auto" className="block text-xs text-neutral-500 break-words">
                  {t('hyphenHint')}
                </span>
              </span>
            </label>

            <NumberStepper
              label={t('countLabel')}
              value={count}
              onChange={handleCountChange}
              min={MIN_KEY_COUNT}
              max={MAX_KEY_COUNT}
              hint={t('countHint')}
            />
          </div>

          {/* 5. 生成与安全清屏操作按钮 */}
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => runGenerate()}
              className="btn btn-primary flex-1 min-w-[140px] py-2.5 px-4 text-sm font-semibold"
            >
              {count > 1 ? t('generateManyButton', { count }) : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleClearScreen}
              disabled={keys.length === 0}
              className="btn btn-secondary py-2.5 px-4 text-sm font-medium text-rose-700 border-rose-200 hover:bg-rose-50 disabled:opacity-40"
            >
              {t('clearScreenButton')}
            </button>
          </div>
        </div>

        {/* 右侧：实时信息熵面板与生成密钥结果区 */}
        <div
          aria-live="polite"
          className="lg:col-span-7 flex flex-col gap-4 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3.5 sm:p-5 min-w-0"
        >
          {/* 结果头部与导出工具栏 */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 min-w-0">
            <div className="min-w-0">
              <h2 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
                {t('resultsTitle')}
              </h2>
              <p dir="auto" className="text-xs text-neutral-500 break-words">
                {keys.length > 0
                  ? t('resultsSubtitle', {
                      count: keys.length,
                      format: formatLabels[format],
                      bits: entropyBits,
                    })
                  : t('resultsEmptySubtitle')}
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={handleCopyAll}
                disabled={keys.length === 0}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3 disabled:opacity-40"
              >
                {copiedId === 'all' ? t('copied') : t('copyAllButton')}
              </button>
              <button
                type="button"
                onClick={handleExportEnv}
                disabled={keys.length === 0}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-2.5 font-mono disabled:opacity-40"
              >
                {t('exportEnv')}
              </button>
              <button
                type="button"
                onClick={handleExportJson}
                disabled={keys.length === 0}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-2.5 disabled:opacity-40"
              >
                {t('exportJson')}
              </button>
              <button
                type="button"
                onClick={handleExportCsv}
                disabled={keys.length === 0}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-2.5 disabled:opacity-40"
              >
                {t('exportCsv')}
              </button>
              <button
                type="button"
                onClick={handleExportTxt}
                disabled={keys.length === 0}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-2.5 disabled:opacity-40"
              >
                {t('exportTxt')}
              </button>
            </div>
          </div>

          {/* 实时香农信息熵、字符长度、密钥空间与算力等级仪表板 */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 min-w-0">
            <div className="rounded-lg border border-neutral-200 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-[11px] font-medium text-neutral-500 break-words">
                {t('metricEntropy')}
              </dt>
              <dd dir="ltr" className="mt-1 text-sm sm:text-base font-bold font-mono text-neutral-900 tabular-nums break-all">
                {metrics.exactEntropyBits.toFixed(1)} bits
              </dd>
              <p dir="ltr" className="text-[11px] font-mono text-neutral-500 tabular-nums">
                {metrics.bitsPerChar.toFixed(2)} b/ch
              </p>
            </div>

            <div className="rounded-lg border border-neutral-200 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-[11px] font-medium text-neutral-500 break-words">
                {t('metricLength')}
              </dt>
              <dd dir="ltr" className="mt-1 text-sm sm:text-base font-bold font-mono text-neutral-900 tabular-nums">
                {metrics.rawLength}
              </dd>
              <p dir="auto" className="text-[11px] text-neutral-500 break-words">
                {t('metricTotalChars', { total: displayTotalLength })}
              </p>
            </div>

            <div className="rounded-lg border border-neutral-200 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-[11px] font-medium text-neutral-500 break-words">
                {t('metricKeySpace')}
              </dt>
              <dd dir="ltr" className="mt-1 text-sm sm:text-base font-bold font-mono text-neutral-900 tabular-nums">
                2^{metrics.keySpaceExponent}
              </dd>
              <p dir="ltr" className="text-[11px] font-mono text-neutral-500 tabular-nums">
                N={metrics.alphabetSize}
              </p>
            </div>

            <div className="rounded-lg border border-neutral-200 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-[11px] font-medium text-neutral-500 break-words">
                {t('metricStrength')}
              </dt>
              <dd className="mt-1">
                <span
                  dir="auto"
                  className={`inline-block max-w-full rounded-md border px-2 py-0.5 text-xs font-semibold break-words ${STRENGTH_BADGE_CLASSES[metrics.strengthLevel]}`}
                >
                  {strengthLabel}
                </span>
              </dd>
              <p dir="auto" className="mt-0.5 text-[11px] text-neutral-500 break-words">
                {strengthDesc}
              </p>
            </div>
          </dl>

          {/* 密钥输出列表或清屏空态 */}
          {keys.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-300 bg-white px-4 py-8 text-center min-w-0">
              <p dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
                {clearedNotice ? t('clearedTitle') : t('emptyTitle')}
              </p>
              <p dir="auto" className="mt-1 text-xs text-neutral-500 max-w-md break-words">
                {clearedNotice ? t('clearedDesc') : t('emptyDesc')}
              </p>
            </div>
          ) : (
            <ul className="space-y-2 max-h-[420px] overflow-y-auto pe-0.5 min-w-0">
              {keys.map((item) => {
                const isItemCopied = copiedId === item.id;
                return (
                  <li
                    key={`${item.id}-${item.rawBody.slice(0, 8)}`}
                    className="rounded-xl border border-neutral-200 bg-white p-3 flex flex-col sm:flex-row sm:items-center gap-2.5 min-w-0 shadow-2xs"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-500">
                        <span
                          dir="ltr"
                          className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono font-semibold text-neutral-700"
                        >
                          {item.envName}
                        </span>
                        <span dir="ltr" className="font-mono tabular-nums">
                          {item.fullKey.length} chars · {item.entropyBits.toFixed(1)} bits
                        </span>
                      </div>
                      <code
                        dir="ltr"
                        className="block w-full rounded-lg bg-neutral-900 px-3 py-2 font-mono text-xs sm:text-sm text-emerald-300 break-all select-all"
                      >
                        {item.prefix && (
                          <span className="text-amber-300 font-semibold">{item.prefix}</span>
                        )}
                        <span>{item.formattedBody}</span>
                      </code>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopySingle(item)}
                      className={`shrink-0 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                        isItemCopied
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      {isItemCopied ? t('copied') : t('copySingleButton')}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
