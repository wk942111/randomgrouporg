'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { copyText, downloadText } from '@/utils/download';
import {
  TAC_PRESETS,
  exportImeiCsv,
  exportImeiJson,
  exportImeiSql,
  exportImeiTxt,
  generateImeiBatch,
  isValidTac,
  parseAndValidateImei,
  type GeneratedImeiRecord,
  type ImeiFormat,
  type TacPresetId,
} from '@/utils/imei';

const FORMAT_STORAGE_KEY = 'imeiGenerator.format.v1';
const PRESET_STORAGE_KEY = 'imeiGenerator.preset.v1';
const COUNT_STORAGE_KEY = 'imeiGenerator.count.v1';
const HYPHEN_STORAGE_KEY = 'imeiGenerator.hyphen.v1';

const VALID_PRESET_IDS: readonly TacPresetId[] = [
  'gsmaTest',
  'iosSim',
  'androidSim',
  'euIot',
  'apacDevice',
  'dualMode',
  'randomAny',
  'custom',
];

const SAMPLE_VALID_IMEI = '004401101234561';
const SAMPLE_INVALID_IMEI = '004401101234569';
const SAMPLE_IMEISV = '0044011012345602';

export function ImeiGenerator() {
  const t = useTranslations('tools.imeiGenerator.ui');

  const [format, setFormat] = useState<ImeiFormat>('imei15');
  const [presetId, setPresetId] = useState<TacPresetId>('gsmaTest');
  const [customTac, setCustomTac] = useState<string>('00440110');
  const [count, setCount] = useState<number>(5);
  const [hyphenated, setHyphenated] = useState<boolean>(false);
  const [isLoaded, setIsLoaded] = useState<boolean>(false);

  const [records, setRecords] = useState<GeneratedImeiRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState<boolean>(false);
  const [copiedRowIndex, setCopiedRowIndex] = useState<number | null>(null);

  const [validatorInput, setValidatorInput] = useState<string>(SAMPLE_VALID_IMEI);
  const [showLuhnSteps, setShowLuhnSteps] = useState<boolean>(true);
  const validatorSectionRef = useRef<HTMLDivElement | null>(null);

  // 初始化恢复本地偏好并生成首批示例测试数据
  useEffect(() => {
    let initialFormat: ImeiFormat = 'imei15';
    let initialPreset: TacPresetId = 'gsmaTest';
    let initialCount = 5;
    let initialHyphen = false;

    try {
      const savedFormat = window.localStorage.getItem(FORMAT_STORAGE_KEY);
      if (savedFormat === 'imei15' || savedFormat === 'imeisv16') {
        initialFormat = savedFormat;
      }
      const savedPreset = window.localStorage.getItem(PRESET_STORAGE_KEY) as TacPresetId | null;
      if (savedPreset && VALID_PRESET_IDS.includes(savedPreset) && savedPreset !== 'custom') {
        initialPreset = savedPreset;
      }
      const savedCount = Number(window.localStorage.getItem(COUNT_STORAGE_KEY));
      if (Number.isInteger(savedCount) && savedCount >= 1 && savedCount <= 100) {
        initialCount = savedCount;
      }
      const savedHyphen = window.localStorage.getItem(HYPHEN_STORAGE_KEY);
      if (savedHyphen === 'true' || savedHyphen === 'false') {
        initialHyphen = savedHyphen === 'true';
      }
    } catch {
      // 存储不可用时忽略
    }

    setFormat(initialFormat);
    setPresetId(initialPreset);
    setCount(initialCount);
    setHyphenated(initialHyphen);
    setRecords(
      generateImeiBatch({
        count: initialCount,
        format: initialFormat,
        presetId: initialPreset,
        customTac: '00440110',
        hyphenated: initialHyphen,
      })
    );
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    try {
      window.localStorage.setItem(FORMAT_STORAGE_KEY, format);
      window.localStorage.setItem(PRESET_STORAGE_KEY, presetId);
      window.localStorage.setItem(COUNT_STORAGE_KEY, String(count));
      window.localStorage.setItem(HYPHEN_STORAGE_KEY, String(hyphenated));
    } catch {
      // 存储不可用时忽略
    }
  }, [format, presetId, count, hyphenated, isLoaded]);

  const parsedValidation = useMemo(
    () => parseAndValidateImei(validatorInput),
    [validatorInput]
  );

  const handleGenerate = () => {
    if (presetId === 'custom' && !isValidTac(customTac)) {
      setError(t('errorCustomTac'));
      return;
    }
    setError(null);
    const nextRecords = generateImeiBatch({
      count,
      format,
      presetId,
      customTac,
      hyphenated,
    });
    setRecords(nextRecords);
  };

  const handleClear = () => {
    setRecords([]);
    setError(null);
  };

  const handleCopyAll = async () => {
    if (records.length === 0) return;
    const ok = await copyText(exportImeiTxt(records));
    if (ok) {
      setCopiedAll(true);
      window.setTimeout(() => setCopiedAll(false), 2000);
    }
  };

  const handleCopyRow = async (record: GeneratedImeiRecord) => {
    const ok = await copyText(record.formatted);
    if (ok) {
      setCopiedRowIndex(record.index);
      window.setTimeout(() => {
        setCopiedRowIndex((cur) => (cur === record.index ? null : cur));
      }, 1500);
    }
  };

  const handleInspectRow = (record: GeneratedImeiRecord) => {
    setValidatorInput(record.value);
    setShowLuhnSteps(true);
    validatorSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  const handleExportTxt = () => {
    if (records.length === 0) return;
    downloadText(`test_${format}.txt`, exportImeiTxt(records), 'text/plain');
  };

  const handleExportCsv = () => {
    if (records.length === 0) return;
    const csv = exportImeiCsv(records, [
      t('csvIndex'),
      t('csvFormat'),
      t('csvValue'),
      t('csvTac'),
      t('csvSnr'),
      t('csvCheckDigit'),
      t('csvSvn'),
    ]);
    downloadText(`test_${format}.csv`, csv, 'text/csv');
  };

  const handleExportJson = () => {
    if (records.length === 0) return;
    downloadText(`test_${format}.json`, exportImeiJson(records), 'application/json');
  };

  const handleExportSql = () => {
    if (records.length === 0) return;
    downloadText(`test_${format}.sql`, exportImeiSql(records), 'application/sql');
  };

  const presetOptions: { value: TacPresetId; label: string }[] = [
    ...TAC_PRESETS.map((p) => ({
      value: p.id as TacPresetId,
      label: `${t(`preset_${p.id}`)} (${p.tac})`,
    })),
    { value: 'randomAny', label: t('preset_randomAny') },
    { value: 'custom', label: t('preset_custom') },
  ];

  const generateButtonLabel =
    count > 1 ? t('generateManyButton', { count }) : t('generateButton');

  const exportBtnClass = 'btn btn-secondary text-xs sm:text-sm py-1.5 px-3';

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0 space-y-6">
      {/* 合规测试声明横幅 */}
      <div
        role="note"
        className="rounded-xl border border-amber-200 bg-amber-50/70 px-3.5 py-2.5 text-xs sm:text-sm text-amber-950 min-w-0"
      >
        <p dir="auto" className="leading-relaxed break-words">
          <strong className="font-semibold">{t('complianceTitle')}: </strong>
          {t('complianceBody')}
        </p>
      </div>

      {/* 上半部分：批量 IMEI / IMEISV 生成器（桌面左右布局） */}
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 min-w-0">
        {/* 左侧参数面板 */}
        <div className="min-w-0 lg:w-2/5 space-y-5">
          <OptionToggle<ImeiFormat>
            label={t('formatLabel')}
            value={format}
            onChange={(next) => {
              setFormat(next);
              setError(null);
            }}
            options={[
              { value: 'imei15', label: t('formatImei15') },
              { value: 'imeisv16', label: t('formatImeisv16') },
            ]}
          />

          <p dir="auto" className="text-xs text-neutral-500 -mt-3 break-words">
            {format === 'imei15' ? t('formatImei15Hint') : t('formatImeisv16Hint')}
          </p>

          {/* TAC 预设或自定义前缀 */}
          <div className="min-w-0 space-y-2">
            <label
              htmlFor="imei-tac-preset"
              dir="auto"
              className="block text-sm font-medium text-neutral-700 break-words"
            >
              {t('tacPresetLabel')}
            </label>
            <select
              id="imei-tac-preset"
              dir="auto"
              value={presetId}
              onChange={(e) => {
                setPresetId(e.target.value as TacPresetId);
                setError(null);
              }}
              className="input-field w-full text-sm"
            >
              {presetOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {presetId === 'custom' && (
            <div className="min-w-0 space-y-1.5 rounded-xl border border-primary-200 bg-primary-50/40 p-3">
              <label
                htmlFor="imei-custom-tac"
                dir="auto"
                className="block text-xs font-semibold text-neutral-800 break-words"
              >
                {t('customTacLabel')}
              </label>
              <input
                id="imei-custom-tac"
                type="text"
                inputMode="numeric"
                dir="ltr"
                maxLength={8}
                value={customTac}
                onChange={(e) => {
                  const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 8);
                  setCustomTac(digitsOnly);
                  setError(null);
                }}
                placeholder="00440110"
                className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 font-mono text-sm tracking-wider text-neutral-900 tabular-nums outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-200"
              />
              <div className="flex items-center justify-between gap-2 text-xs">
                <span dir="auto" className="text-neutral-500 break-words">
                  {t('customTacHint')}
                </span>
                <span
                  dir="ltr"
                  className={`shrink-0 font-mono tabular-nums font-medium ${
                    isValidTac(customTac) ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {customTac.length}/8
                </span>
              </div>
            </div>
          )}

          {/* 生成数量 */}
          <NumberStepper
            label={t('countLabel')}
            value={count}
            onChange={setCount}
            min={1}
            max={100}
            hint={t('countHint')}
          />

          {/* 连字符分段开关 */}
          <label className="flex items-start gap-2.5 cursor-pointer select-none min-w-0">
            <input
              type="checkbox"
              checked={hyphenated}
              onChange={(e) => {
                const nextHyphen = e.target.checked;
                setHyphenated(nextHyphen);
                setRecords((prev) =>
                  prev.map((rec) => {
                    const tail = rec.checkDigit ?? rec.svn ?? '';
                    return {
                      ...rec,
                      formatted: nextHyphen ? `${rec.tac}-${rec.snr}-${tail}` : rec.value,
                    };
                  })
                );
              }}
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            <span dir="auto" className="text-sm text-neutral-700 break-words">
              {t('hyphenToggleLabel')}
            </span>
          </label>

          {error && (
            <p role="alert" dir="auto" className="text-sm text-red-700 break-words">
              {error}
            </p>
          )}

          {/* 主操作按钮 */}
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleGenerate}
              className="btn btn-primary flex-1 min-w-[140px]"
            >
              {generateButtonLabel}
            </button>
            <button type="button" onClick={handleClear} className="btn btn-secondary">
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 右侧结果输出区 */}
        <div className="min-w-0 lg:w-3/5 flex flex-col space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {records.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                <button type="button" onClick={handleCopyAll} className={exportBtnClass}>
                  {copiedAll ? t('copied') : t('copyButton')}
                </button>
                <button type="button" onClick={handleExportTxt} className={exportBtnClass}>
                  {t('exportTxt')}
                </button>
                <button type="button" onClick={handleExportCsv} className={exportBtnClass}>
                  {t('exportCsv')}
                </button>
                <button type="button" onClick={handleExportJson} className={exportBtnClass}>
                  {t('exportJson')}
                </button>
                <button type="button" onClick={handleExportSql} className={exportBtnClass}>
                  {t('exportSql')}
                </button>
              </div>
            )}
          </div>

          {/* 颜色图例 */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-neutral-600">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-primary-600" aria-hidden="true" />
              <span dir="auto">{t('legendTac')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm bg-neutral-500" aria-hidden="true" />
              <span dir="auto">{t('legendSnr')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className={`h-2.5 w-2.5 rounded-sm ${
                  format === 'imei15' ? 'bg-emerald-600' : 'bg-amber-600'
                }`}
                aria-hidden="true"
              />
              <span dir="auto">
                {format === 'imei15' ? t('legendCheckDigit') : t('legendSvn')}
              </span>
            </span>
          </div>

          {/* 列表结果区 */}
          <div
            aria-live="polite"
            className="min-w-0 flex-1 rounded-xl border border-neutral-200 bg-neutral-50/60 p-3 sm:p-4"
          >
            {records.length === 0 ? (
              <p dir="auto" className="py-10 text-center text-sm text-neutral-500 break-words">
                {t('emptyState')}
              </p>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto pe-0.5">
                {records.map((rec) => {
                  const tail = rec.checkDigit ?? rec.svn ?? '';
                  const isRowCopied = copiedRowIndex === rec.index;

                  return (
                    <div
                      key={`${rec.index}-${rec.value}`}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 min-w-0"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          dir="ltr"
                          className="w-6 shrink-0 text-xs font-medium text-neutral-400 tabular-nums"
                        >
                          #{rec.index}
                        </span>
                        <code
                          dir="ltr"
                          className="text-sm sm:text-base font-mono font-semibold tracking-wide tabular-nums break-all"
                        >
                          <span className="text-primary-700">{rec.tac}</span>
                          {hyphenated && <span className="text-neutral-300">-</span>}
                          <span className="text-neutral-800">{rec.snr}</span>
                          {hyphenated && <span className="text-neutral-300">-</span>}
                          <span
                            className={
                              rec.format === 'imei15'
                                ? 'text-emerald-700'
                                : 'text-amber-700'
                            }
                          >
                            {tail}
                          </span>
                        </code>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleInspectRow(rec)}
                          className="rounded-md border border-neutral-200 bg-neutral-50 px-2 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
                        >
                          {t('inspectButton')}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyRow(rec)}
                          className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-primary-700 hover:bg-primary-50 transition-colors"
                        >
                          {isRowCopied ? t('copied') : t('copyButton')}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 下半部分：独立 IMEI Luhn 校验与结构解析器 */}
      <div
        ref={validatorSectionRef}
        className="border-t border-neutral-200 pt-6 space-y-4 min-w-0"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2 min-w-0">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
              {t('validatorTitle')}
            </h2>
            <p dir="auto" className="mt-0.5 text-sm text-neutral-600 break-words">
              {t('validatorSubtitle')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
            <button
              type="button"
              onClick={() => setValidatorInput(SAMPLE_VALID_IMEI)}
              className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
            >
              {t('sampleValidButton')}
            </button>
            <button
              type="button"
              onClick={() => setValidatorInput(SAMPLE_INVALID_IMEI)}
              className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
            >
              {t('sampleInvalidButton')}
            </button>
            <button
              type="button"
              onClick={() => setValidatorInput(SAMPLE_IMEISV)}
              className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
            >
              {t('sampleImeisvButton')}
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 min-w-0">
          <label htmlFor="imei-validator-input" className="sr-only">
            {t('validatorInputLabel')}
          </label>
          <input
            id="imei-validator-input"
            type="text"
            dir="ltr"
            value={validatorInput}
            onChange={(e) => setValidatorInput(e.target.value)}
            placeholder={t('validatorPlaceholder')}
            className="input-field flex-1 min-w-0 font-mono text-sm sm:text-base tracking-wider tabular-nums"
          />
          {validatorInput && (
            <button
              type="button"
              onClick={() => setValidatorInput('')}
              className="btn btn-secondary shrink-0 text-sm py-2 px-4"
            >
              {t('clearButton')}
            </button>
          )}
        </div>

        {/* 校验状态与结构拆解 */}
        <div aria-live="polite" className="space-y-4 min-w-0">
          {parsedValidation.errorCode === 'empty' ? (
            <p dir="auto" className="text-sm text-neutral-500 break-words">
              {t('validatorEmptyHint')}
            </p>
          ) : parsedValidation.errorCode === 'nonDigits' ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <p dir="auto" className="break-words">
                {t('validatorErrorNonDigits')}
              </p>
            </div>
          ) : parsedValidation.errorCode === 'invalidLength' ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              <p dir="auto" className="break-words">
                {t('validatorErrorLength', { length: parsedValidation.cleanedDigits.length })}
              </p>
            </div>
          ) : (
            <>
              {/* 校验结论横幅 */}
              <div
                className={`rounded-xl border px-4 py-3 text-sm min-w-0 ${
                  parsedValidation.kind === 'imei15' && parsedValidation.isValidLuhn
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                    : parsedValidation.kind === 'imei15' && !parsedValidation.isValidLuhn
                      ? 'border-red-200 bg-red-50 text-red-950'
                      : 'border-primary-200 bg-primary-50/70 text-primary-950'
                }`}
              >
                {parsedValidation.kind === 'imei15' && parsedValidation.isValidLuhn && (
                  <p dir="auto" className="font-medium break-words">
                    {t('statusValidImei15', {
                      checkDigit: parsedValidation.expectedCheckDigit ?? '',
                      total: parsedValidation.totalWithCheckDigit ?? 0,
                    })}
                  </p>
                )}
                {parsedValidation.kind === 'imei15' && !parsedValidation.isValidLuhn && (
                  <p dir="auto" className="font-medium break-words">
                    {t('statusInvalidImei15', {
                      provided: parsedValidation.providedCheckDigit ?? '',
                      expected: parsedValidation.expectedCheckDigit ?? '',
                      corrected: parsedValidation.completedImei15 ?? '',
                    })}
                  </p>
                )}
                {parsedValidation.kind === 'imei14' && (
                  <p dir="auto" className="font-medium break-words">
                    {t('statusImei14Completed', {
                      expected: parsedValidation.expectedCheckDigit ?? '',
                      completed: parsedValidation.completedImei15 ?? '',
                    })}
                  </p>
                )}
                {parsedValidation.kind === 'imeisv16' && (
                  <p dir="auto" className="font-medium break-words">
                    {t('statusImeisv16', {
                      svn: parsedValidation.svn ?? '',
                      completed: parsedValidation.completedImei15 ?? '',
                    })}
                  </p>
                )}
              </div>

              {/* 三段结构拆解卡片 */}
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 min-w-0">
                <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
                  <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                    {t('partTacLabel')}
                  </dt>
                  <dd
                    dir="ltr"
                    className="mt-1 font-mono text-base font-bold text-primary-700 tabular-nums break-all"
                  >
                    {parsedValidation.tac}
                  </dd>
                </div>

                <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
                  <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                    {t('partSnrLabel')}
                  </dt>
                  <dd
                    dir="ltr"
                    className="mt-1 font-mono text-base font-bold text-neutral-900 tabular-nums break-all"
                  >
                    {parsedValidation.snr}
                  </dd>
                </div>

                <div className="rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 min-w-0">
                  <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                    {parsedValidation.kind === 'imeisv16'
                      ? t('partSvnLabel')
                      : t('partCheckDigitLabel')}
                  </dt>
                  <dd
                    dir="ltr"
                    className={`mt-1 font-mono text-base font-bold tabular-nums break-all ${
                      parsedValidation.kind === 'imeisv16'
                        ? 'text-amber-700'
                        : parsedValidation.isValidLuhn === false
                          ? 'text-red-700'
                          : 'text-emerald-700'
                    }`}
                  >
                    {parsedValidation.kind === 'imeisv16'
                      ? parsedValidation.svn
                      : parsedValidation.providedCheckDigit ?? parsedValidation.expectedCheckDigit}
                  </dd>
                </div>
              </dl>

              {/* Luhn Mod-10 逐步计算过程表 */}
              <div className="space-y-2.5 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 dir="auto" className="text-sm font-semibold text-neutral-800 break-words">
                    {t('luhnStepsHeading')}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowLuhnSteps((open) => !open)}
                    aria-expanded={showLuhnSteps}
                    className="text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
                  >
                    {showLuhnSteps ? t('hideLuhnSteps') : t('showLuhnSteps')}
                  </button>
                </div>

                {showLuhnSteps && (
                  <div className="space-y-2 min-w-0">
                    <div className="overflow-x-auto rounded-xl border border-neutral-200">
                      <table className="w-full text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-neutral-200 bg-neutral-50">
                            <th
                              scope="col"
                              className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                            >
                              {t('luhnColPos')}
                            </th>
                            <th
                              scope="col"
                              className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                            >
                              {t('luhnColDigit')}
                            </th>
                            <th
                              scope="col"
                              className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                            >
                              {t('luhnColWeight')}
                            </th>
                            <th
                              scope="col"
                              className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                            >
                              {t('luhnColContribution')}
                            </th>
                            <th
                              scope="col"
                              className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                            >
                              {t('luhnColRunningSum')}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {parsedValidation.luhnSteps.map((step) => (
                            <tr
                              key={step.position}
                              className={step.isDoubled ? 'bg-primary-50/30' : undefined}
                            >
                              <td dir="ltr" className="px-2.5 py-1.5 text-start font-mono tabular-nums text-neutral-600">
                                #{step.position}
                              </td>
                              <td dir="ltr" className="px-2.5 py-1.5 text-start font-mono font-semibold tabular-nums text-neutral-900">
                                {step.digit}
                              </td>
                              <td dir="ltr" className="px-2.5 py-1.5 text-start font-mono tabular-nums text-neutral-700">
                                {step.isDoubled ? '×2' : '×1'}
                              </td>
                              <td dir="ltr" className="px-2.5 py-1.5 text-start font-mono tabular-nums text-neutral-800">
                                {step.isDoubled && step.doubledValue > 9
                                  ? `${step.doubledValue} → ${step.contribution}`
                                  : String(step.contribution)}
                              </td>
                              <td dir="ltr" className="px-2.5 py-1.5 text-start font-mono tabular-nums text-neutral-700">
                                {step.runningSum}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <p
                      dir="ltr"
                      className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-mono text-neutral-700 break-all"
                    >
                      Sum(1..14) = {parsedValidation.luhnSum14} · Check Digit = (10 − ({parsedValidation.luhnSum14} mod 10)) mod 10 = {parsedValidation.expectedCheckDigit}
                    </p>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
