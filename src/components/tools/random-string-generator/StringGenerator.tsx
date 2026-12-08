'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell, downloadText } from '@/utils/download';
import { BigCount, formatBits } from './formatStats';
import {
  CHAR_TYPES,
  DEFAULT_OPTIONS,
  MAX_AFFIX,
  MAX_COUNT,
  MAX_CUSTOM,
  MAX_GROUP,
  MAX_LENGTH,
  PRESETS,
  PRESET_IDS,
  SYMBOLS,
  analyze,
  generateStrings,
  type CharType,
  type PresetId,
  type StringOptions,
} from './stringLogic';

const FILE_NAME = 'random_strings';
/** 结果较多时不让读屏软件逐条朗读 */
const LIVE_MAX_COUNT = 5;

const TYPE_SAMPLES: Record<CharType, string> = {
  upper: 'A–Z',
  lower: 'a–z',
  digits: '0–9',
  symbols: `${SYMBOLS.slice(0, 5)}…`,
};

interface CheckboxProps {
  label: string;
  sample?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function Checkbox({ label, sample, checked, onChange }: CheckboxProps) {
  return (
    <label className="flex items-start gap-2 text-sm text-neutral-700">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 rounded border-neutral-300 accent-primary-600"
      />
      <span className="min-w-0">
        <span dir="auto">{label}</span>
        {sample && (
          <span dir="ltr" className="block font-mono text-xs text-neutral-500">
            {sample}
          </span>
        )}
      </span>
    </label>
  );
}

interface TextFieldProps {
  label: string;
  value: string;
  maxLength: number;
  placeholder?: string;
  onChange: (value: string) => void;
}

function TextField({ label, value, maxLength, placeholder, onChange }: TextFieldProps) {
  const id = useId();
  return (
    <div className="min-w-0 space-y-1">
      <label htmlFor={id} className="block text-sm font-medium text-neutral-700">
        {label}
      </label>
      <input
        id={id}
        type="text"
        dir="ltr"
        value={value}
        maxLength={maxLength}
        placeholder={placeholder}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        onChange={(event) => onChange(event.target.value)}
        className="input-field font-mono text-sm"
      />
    </div>
  );
}

export function StringGenerator() {
  const t = useTranslations('tools.stringGenerator.ui');
  const locale = useLocale();
  const [options, setOptions] = useState<StringOptions>(DEFAULT_OPTIONS);
  const [preset, setPreset] = useState<PresetId | null>('alphanumeric');
  const [results, setResults] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const analysis = useMemo(() => analyze(options), [options]);
  const { error } = analysis;
  const isUuid = options.format === 'uuid';

  const generate = () => {
    setCopiedIndex(null);
    setResults(error ? [] : generateStrings(options));
  };

  // 挂载后和每次修改设置后重新生成，保证结果与下方显示的组合数一致
  useEffect(generate, [options, error]);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  const update = (patch: Partial<StringOptions>) =>
    setOptions((previous) => ({ ...previous, ...patch }));

  /** 修改字符集或分组后不再属于某个预设 */
  const customize = (patch: Partial<StringOptions>) => {
    setPreset(null);
    update(patch);
  };

  const applyPreset = (id: PresetId) => {
    setPreset(id);
    update(PRESETS[id]);
  };

  const handleCopyOne = async (index: number) => {
    const isSuccess = await copyText(results[index]);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopiedIndex(isSuccess ? index : null);
    copyTimerRef.current = window.setTimeout(() => setCopiedIndex(null), 2000);
  };

  const getText = () => results.join('\n');
  const getCsv = () =>
    [
      [t('csvIndex'), t('csvString')].map(csvCell).join(','),
      ...results.map((value, index) => `${index + 1},${csvCell(value)}`),
    ].join('\n');

  const errorMessage = (() => {
    if (error === 'noChars') return t('errorNoChars');
    if (error === 'tooShort') {
      return t('errorTooShort', { min: analysis.typeCount, option: t('atLeastOne') });
    }
    if (error === 'tooLong') {
      return t('errorTooLong', {
        size: analysis.charsetSize,
        length: options.length,
        option: t('uniqueChars'),
      });
    }
    if (error === 'notEnough') {
      return t('errorNotEnough', {
        size: analysis.combinations.toString(),
        option: t('uniqueStrings'),
      });
    }
    return null;
  })();

  return (
    <div className="card p-4 sm:p-6 bg-white">
      <div className="grid gap-6 lg:grid-cols-5 lg:grid-rows-[auto_1fr] lg:gap-x-8">
        {/* 主要设置与生成按钮 */}
        <div className="min-w-0 space-y-4 lg:col-span-2">
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-neutral-700">{t('presetsLabel')}</legend>
            <div className="flex flex-wrap gap-2">
              {PRESET_IDS.map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={preset === id}
                  onClick={() => applyPreset(id)}
                  className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                    preset === id
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-neutral-200 text-neutral-700 hover:border-primary-300 hover:text-primary-700'
                  }`}
                >
                  {t(`presets.${id}`)}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="flex flex-wrap gap-x-6 gap-y-4">
            {!isUuid && (
              <NumberStepper
                label={t('lengthLabel', { max: MAX_LENGTH })}
                value={options.length}
                onChange={(length) => update({ length: Math.round(length) })}
                min={1}
                max={MAX_LENGTH}
              />
            )}
            <NumberStepper
              label={t('countLabel', { max: MAX_COUNT })}
              value={options.count}
              onChange={(count) => update({ count: Math.round(count) })}
              min={1}
              max={MAX_COUNT}
            />
          </div>

          <button
            type="button"
            onClick={generate}
            disabled={error !== null}
            className="btn btn-primary w-full sm:w-auto disabled:opacity-50"
          >
            {t('generateButton')}
          </button>

          {errorMessage && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {errorMessage}
            </p>
          )}
        </div>

        {/* 结果：手机上紧跟生成按钮，桌面在右侧 */}
        <div className="min-w-0 space-y-4 lg:col-span-3 lg:row-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {results.length > 0 && (
              <div className="flex flex-wrap gap-2">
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
                <button
                  type="button"
                  onClick={() =>
                    downloadText(
                      `${FILE_NAME}.json`,
                      JSON.stringify(results, null, 2),
                      'application/json'
                    )
                  }
                  className="btn btn-secondary text-sm py-2 px-4"
                >
                  {t('exportJson')}
                </button>
              </div>
            )}
          </div>

          {/* 固定高度的滚动区，数量再多页面也不会变长 */}
          <div
            className="h-80 overflow-y-auto rounded-lg bg-neutral-50 p-3"
            aria-live={results.length <= LIVE_MAX_COUNT ? 'polite' : 'off'}
          >
            {results.length > 0 ? (
              <ol className="space-y-2">
                {results.map((value, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-3 rounded-lg bg-white px-3 py-2 shadow-sm"
                  >
                    <code
                      dir="ltr"
                      className="min-w-0 flex-1 self-center whitespace-pre-wrap break-all text-left font-mono text-sm text-neutral-900 sm:text-base"
                    >
                      {value}
                    </code>
                    <button
                      type="button"
                      onClick={() => handleCopyOne(index)}
                      aria-label={
                        copiedIndex === index ? undefined : t('copyItemLabel', { number: index + 1 })
                      }
                      className="shrink-0 rounded-md px-2 py-1 text-sm font-medium text-primary-700 hover:bg-primary-50"
                    >
                      {copiedIndex === index ? t('copied') : t('copyOne')}
                    </button>
                  </li>
                ))}
              </ol>
            ) : (
              <p
                dir="auto"
                className="flex h-full items-center justify-center text-center text-neutral-400"
              >
                {t('empty')}
              </p>
            )}
          </div>

          {/* 组合数与信息熵 */}
          {analysis.combinations > BigInt(0) && (
            <div className="space-y-2">
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {[
                  { label: t('statEntropy'), value: t('bits', { bits: formatBits(locale, analysis.entropyBits) }) },
                  { label: t('statCombinations'), value: <BigCount value={analysis.combinations} locale={locale} /> },
                  { label: t('statCharset'), value: analysis.charsetSize },
                ].map((item) => (
                  <div key={item.label} className="min-w-0 rounded-lg border border-neutral-200 px-3 py-2">
                    <dt className="break-words text-xs text-neutral-500">{item.label}</dt>
                    <dd className="font-semibold tabular-nums text-neutral-900">{item.value}</dd>
                  </div>
                ))}
              </dl>
              <p dir="auto" className="text-xs text-neutral-500">
                {isUuid ? t('uuidNote') : t('statsNote')}
              </p>
            </div>
          )}
        </div>

        {/* 字符集与次要设置 */}
        <div className="min-w-0 space-y-5 lg:col-span-2">
          {!isUuid && (
            <>
              <fieldset>
                <legend className="mb-2 text-sm font-medium text-neutral-700">
                  {t('charsetLabel')}
                </legend>
                <div className="grid grid-cols-2 gap-3">
                  {CHAR_TYPES.map((type) => (
                    <Checkbox
                      key={type}
                      label={t(`types.${type}`)}
                      sample={TYPE_SAMPLES[type]}
                      checked={options[type]}
                      onChange={(checked) => customize({ [type]: checked })}
                    />
                  ))}
                </div>
              </fieldset>
              <div className="space-y-1">
                <TextField
                  label={t('customLabel')}
                  value={options.custom}
                  maxLength={MAX_CUSTOM}
                  placeholder="-_@#"
                  onChange={(custom) => customize({ custom })}
                />
                <p dir="auto" className="text-xs text-neutral-500">{t('customHint')}</p>
              </div>
              <Checkbox
                label={t('excludeAmbiguous')}
                sample="0 O 1 l I"
                checked={options.excludeAmbiguous}
                onChange={(excludeAmbiguous) => customize({ excludeAmbiguous })}
              />
            </>
          )}

          <details className="rounded-lg border border-neutral-200 px-4 py-3">
            <summary className="cursor-pointer text-sm font-medium text-neutral-900 hover:text-primary-700">
              {t('moreOptions')}
            </summary>
            <div className="mt-4 space-y-4">
              <Checkbox
                label={t('uniqueStrings')}
                checked={options.uniqueStrings}
                onChange={(uniqueStrings) => update({ uniqueStrings })}
              />
              {!isUuid && (
                <>
                  <Checkbox
                    label={t('atLeastOne')}
                    checked={options.atLeastOne}
                    onChange={(atLeastOne) => customize({ atLeastOne })}
                  />
                  <Checkbox
                    label={t('uniqueChars')}
                    checked={options.uniqueChars}
                    onChange={(uniqueChars) => customize({ uniqueChars })}
                  />
                </>
              )}
              <div className="grid grid-cols-2 gap-3">
                <TextField
                  label={t('prefixLabel')}
                  value={options.prefix}
                  maxLength={MAX_AFFIX}
                  onChange={(prefix) => update({ prefix })}
                />
                <TextField
                  label={t('suffixLabel')}
                  value={options.suffix}
                  maxLength={MAX_AFFIX}
                  onChange={(suffix) => update({ suffix })}
                />
              </div>
              {!isUuid && (
                <>
                  <NumberStepper
                    label={t('groupLabel')}
                    value={options.groupSize}
                    onChange={(groupSize) => customize({ groupSize: Math.round(groupSize) })}
                    min={0}
                    max={MAX_GROUP}
                    hint={t('groupHint')}
                  />
                  <div className="w-32">
                    <TextField
                      label={t('separatorLabel')}
                      value={options.separator}
                      maxLength={3}
                      onChange={(separator) => customize({ separator })}
                    />
                  </div>
                  <p dir="auto" className="text-xs text-neutral-500">{t('extraLengthHint')}</p>
                </>
              )}
            </div>
          </details>
        </div>
      </div>
    </div>
  );
}
