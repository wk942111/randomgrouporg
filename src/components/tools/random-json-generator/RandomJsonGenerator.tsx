'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { copyText, downloadText } from '@/utils/download';
import {
  DEFAULT_ENUM_VALUES,
  DEFAULT_RECORDS,
  FIELD_TYPES,
  MAX_FIELDS,
  MAX_RECORDS,
  MIN_RECORDS,
  PRESET_IDS,
  clampRecordCount,
  computeJsonMetrics,
  createFieldId,
  formatByteSize,
  formatMockJson,
  generateMockJsonRecords,
  getPresetFields,
  type JsonFieldSpec,
  type JsonFieldType,
  type JsonIndentMode,
  type JsonPresetId,
  type JsonWrapperMode,
} from './jsonGenerator';

const INDENT_OPTIONS: readonly JsonIndentMode[] = ['2', '4', 'minified'];
const WRAPPER_OPTIONS: readonly JsonWrapperMode[] = ['array', 'object'];

interface Token {
  type: 'key' | 'string' | 'number' | 'boolean' | 'null' | 'plain';
  text: string;
}

const JSON_TOKEN_REGEX =
  /("(?:\\u[0-9a-fA-F]{4}|\\[^u]|[^\\"])*"(?:\s*:)?|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

function tokenizeJson(jsonText: string): Token[] {
  const tokens: Token[] = [];
  const regex = new RegExp(JSON_TOKEN_REGEX.source, 'g');
  let lastIndex = 0;
  let match: RegExpExecArray | null = regex.exec(jsonText);

  while (match !== null) {
    const index = match.index;
    if (index > lastIndex) {
      tokens.push({ type: 'plain', text: jsonText.slice(lastIndex, index) });
    }
    const raw = match[0];
    if (raw.startsWith('"')) {
      if (raw.endsWith(':')) {
        tokens.push({ type: 'key', text: raw.slice(0, -1) });
        tokens.push({ type: 'plain', text: ':' });
      } else {
        tokens.push({ type: 'string', text: raw });
      }
    } else if (raw === 'true' || raw === 'false') {
      tokens.push({ type: 'boolean', text: raw });
    } else if (raw === 'null') {
      tokens.push({ type: 'null', text: raw });
    } else {
      tokens.push({ type: 'number', text: raw });
    }
    lastIndex = index + raw.length;
    match = regex.exec(jsonText);
  }

  if (lastIndex < jsonText.length) {
    tokens.push({ type: 'plain', text: jsonText.slice(lastIndex) });
  }

  return tokens;
}

function tokenClassName(type: Token['type']): string {
  switch (type) {
    case 'key':
      return 'text-sky-300';
    case 'string':
      return 'text-emerald-300';
    case 'number':
      return 'text-amber-300';
    case 'boolean':
      return 'text-violet-300';
    case 'null':
      return 'text-rose-300';
    default:
      return 'text-neutral-300';
  }
}

export function RandomJsonGenerator() {
  const t = useTranslations('tools.randomJsonGenerator.ui');

  const [activePreset, setActivePreset] = useState<JsonPresetId | 'custom'>('userProfile');
  const [fields, setFields] = useState<JsonFieldSpec[]>(() => getPresetFields('userProfile'));
  const [recordCount, setRecordCount] = useState<number>(DEFAULT_RECORDS);
  const [indentMode, setIndentMode] = useState<JsonIndentMode>('2');
  const [wrapperMode, setWrapperMode] = useState<JsonWrapperMode>('array');
  const [records, setRecords] = useState<Record<string, unknown>[]>([]);
  const [copied, setCopied] = useState(false);

  const copyTimerRef = useRef<number | null>(null);

  const regenerate = useCallback((targetFields: readonly JsonFieldSpec[], targetCount: number) => {
    setCopied(false);
    setRecords(generateMockJsonRecords(targetFields, targetCount));
  }, []);

  useEffect(() => {
    regenerate(fields, recordCount);
  }, [fields, recordCount, regenerate]);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    },
    []
  );

  const jsonOutput = useMemo(
    () => formatMockJson(records, indentMode, wrapperMode),
    [records, indentMode, wrapperMode]
  );

  const metrics = useMemo(
    () => computeJsonMetrics(jsonOutput, records.length, fields.length),
    [jsonOutput, records.length, fields.length]
  );

  const tokens = useMemo(() => tokenizeJson(jsonOutput), [jsonOutput]);

  const handleSelectPreset = (presetId: JsonPresetId) => {
    setActivePreset(presetId);
    setFields(getPresetFields(presetId));
  };

  const handleAddField = () => {
    if (fields.length >= MAX_FIELDS) return;
    setActivePreset('custom');
    setFields((prev) => [
      ...prev,
      {
        id: createFieldId(),
        name: `field_${prev.length + 1}`,
        type: 'name',
      },
    ]);
  };

  const handleRemoveField = (id: string) => {
    if (fields.length <= 1) return;
    setActivePreset('custom');
    setFields((prev) => prev.filter((item) => item.id !== id));
  };

  const handleFieldNameChange = (id: string, name: string) => {
    setActivePreset('custom');
    setFields((prev) => prev.map((item) => (item.id === id ? { ...item, name } : item)));
  };

  const handleFieldTypeChange = (id: string, nextType: JsonFieldType) => {
    setActivePreset('custom');
    setFields((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          type: nextType,
          enumValues:
            nextType === 'enum' ? item.enumValues || DEFAULT_ENUM_VALUES : item.enumValues,
        };
      })
    );
  };

  const handleEnumValuesChange = (id: string, enumValues: string) => {
    setActivePreset('custom');
    setFields((prev) => prev.map((item) => (item.id === id ? { ...item, enumValues } : item)));
  };

  const handleCopy = async () => {
    if (!jsonOutput) return;
    const ok = await copyText(jsonOutput);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    setCopied(ok);
    if (ok) {
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    if (!jsonOutput) return;
    downloadText('random_mock_data.json', jsonOutput, 'application/json');
  };

  // Wrapper labels may include literal braces like { "data": [...] }; read via t.raw() for ICU safety.
  const wrapperOptions = WRAPPER_OPTIONS.map((mode) => ({
    value: mode,
    label: String(t.raw(`wrappers.${mode}`)),
  }));

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="grid gap-6 lg:grid-cols-5 lg:gap-8">
        {/* Left: Schema & Output Controls */}
        <div className="min-w-0 space-y-5 lg:col-span-2">
          <fieldset className="min-w-0 space-y-2">
            <legend dir="auto" className="block text-sm font-medium text-neutral-700 break-words">
              {t('presetLabel')}
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {PRESET_IDS.map((presetId) => {
                const isActive = activePreset === presetId;
                return (
                  <button
                    key={presetId}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelectPreset(presetId)}
                    className={`max-w-full break-words rounded-lg border px-2.5 py-1.5 text-xs sm:text-sm font-medium transition-colors ${
                      isActive
                        ? 'border-primary-500 bg-primary-50 text-primary-700 shadow-sm'
                        : 'border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                    }`}
                  >
                    <span dir="auto">{t(`presets.${presetId}`)}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Schema Field Editor */}
          <div className="min-w-0 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span dir="auto" className="text-sm font-medium text-neutral-700 break-words">
                {t('schemaFieldsLabel', { count: fields.length, max: MAX_FIELDS })}
              </span>
              <button
                type="button"
                onClick={handleAddField}
                disabled={fields.length >= MAX_FIELDS}
                className="rounded-lg border border-primary-200 bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700 transition-colors hover:bg-primary-100 disabled:opacity-40"
              >
                {t('addFieldButton')}
              </button>
            </div>

            <div className="max-h-72 space-y-2 overflow-y-auto pe-1 min-w-0">
              {fields.map((field) => (
                <div
                  key={field.id}
                  className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-2 space-y-1.5 min-w-0"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <input
                      type="text"
                      dir="ltr"
                      value={field.name}
                      onChange={(event) => handleFieldNameChange(field.id, event.target.value)}
                      placeholder={t('fieldNamePlaceholder')}
                      aria-label={t('fieldNameAria')}
                      className="min-w-0 flex-1 rounded-md border border-neutral-200 bg-white px-2 py-1.5 font-mono text-xs text-neutral-900 focus:border-primary-500 focus:outline-none"
                    />
                    <select
                      value={field.type}
                      onChange={(event) =>
                        handleFieldTypeChange(field.id, event.target.value as JsonFieldType)
                      }
                      aria-label={t('fieldTypeAria')}
                      className="w-[7.25rem] sm:w-32 shrink-0 rounded-md border border-neutral-200 bg-white px-1.5 py-1.5 text-xs text-neutral-800 focus:border-primary-500 focus:outline-none"
                    >
                      {FIELD_TYPES.map((fieldType) => (
                        <option key={fieldType} value={fieldType}>
                          {t(`fieldTypes.${fieldType}`)}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => handleRemoveField(field.id)}
                      disabled={fields.length <= 1}
                      aria-label={t('removeFieldAria', { name: field.name || field.type })}
                      className="shrink-0 rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-semibold text-neutral-500 transition-colors hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-35"
                    >
                      ×
                    </button>
                  </div>

                  {field.type === 'enum' && (
                    <input
                      type="text"
                      dir="ltr"
                      value={field.enumValues ?? ''}
                      onChange={(event) => handleEnumValuesChange(field.id, event.target.value)}
                      placeholder={t('enumPlaceholder')}
                      aria-label={t('enumValuesAria')}
                      className="w-full min-w-0 rounded-md border border-neutral-200 bg-white px-2 py-1 font-mono text-[11px] text-neutral-700 focus:border-primary-500 focus:outline-none"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <NumberStepper
            label={t('countLabel', { min: MIN_RECORDS, max: MAX_RECORDS })}
            value={recordCount}
            onChange={(next) => setRecordCount(clampRecordCount(next))}
            min={MIN_RECORDS}
            max={MAX_RECORDS}
          />

          <OptionToggle
            label={t('indentLabel')}
            value={indentMode}
            options={INDENT_OPTIONS.map((mode) => ({ value: mode, label: t(`indents.${mode}`) }))}
            onChange={setIndentMode}
          />

          <OptionToggle
            label={t('wrapperLabel')}
            value={wrapperMode}
            options={wrapperOptions}
            onChange={setWrapperMode}
          />

          <button
            type="button"
            onClick={() => regenerate(fields, recordCount)}
            className="btn btn-primary w-full sm:w-auto"
          >
            {t('generateButton')}
          </button>

          <div className="space-y-1.5 rounded-xl border border-neutral-200 bg-neutral-50/70 p-3 text-xs text-neutral-600">
            <p dir="auto" className="font-medium text-neutral-800 break-words">
              {t('csprngBadge')}
            </p>
            <p dir="auto" className="break-words">
              {t('privacyNote')}
            </p>
          </div>
        </div>

        {/* Right: JSON Output Preview & Export */}
        <div className="min-w-0 space-y-4 lg:col-span-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleCopy}
                className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs sm:text-sm font-medium text-primary-700 transition-colors hover:bg-primary-100"
              >
                {copied ? t('copied') : t('copyJson')}
              </button>
              <button
                type="button"
                onClick={handleDownload}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50"
              >
                {t('downloadJson')}
              </button>
              <button
                type="button"
                onClick={() => regenerate(fields, recordCount)}
                className="rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs sm:text-sm font-medium text-neutral-700 transition-colors hover:border-neutral-300 hover:bg-neutral-50"
              >
                {t('regenerateButton')}
              </button>
            </div>
          </div>

          {/* Live Payload Metrics */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 min-w-0">
            <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-2 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('metricRecords')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-semibold text-neutral-900 tabular-nums">
                {metrics.records}
              </dd>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-2 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('metricFields')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-semibold text-neutral-900 tabular-nums">
                {metrics.fields}
              </dd>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 px-3 py-2 min-w-0">
              <dt dir="auto" className="text-xs text-neutral-500 break-words">
                {t('metricLines')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-semibold text-neutral-900 tabular-nums">
                {metrics.lines}
              </dd>
            </div>
            <div className="rounded-lg border border-primary-100 bg-primary-50/50 px-3 py-2 min-w-0">
              <dt dir="auto" className="text-xs text-primary-700 break-words">
                {t('metricSize')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-semibold text-primary-900 tabular-nums">
                {formatByteSize(metrics.bytes)}
              </dd>
            </div>
          </dl>

          {/* Read-only Formatted JSON Code Block */}
          <div
            aria-live="polite"
            className="min-w-0 overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900 shadow-sm"
          >
            <div
              dir="ltr"
              className="flex items-center justify-between border-b border-neutral-800 bg-neutral-950/70 px-3 py-2 font-mono text-[11px] text-neutral-400"
            >
              <span>random_mock_data.json</span>
              <span>RFC 8259 · UTF-8</span>
            </div>
            <pre
              dir="ltr"
              className="max-h-[30rem] min-h-[18rem] overflow-x-auto overflow-y-auto p-3 sm:p-4 text-left font-mono text-xs sm:text-[13px] leading-relaxed"
            >
              <code>
                {tokens.map((tok, index) => (
                  <span key={index} className={tokenClassName(tok.type)}>
                    {tok.text}
                  </span>
                ))}
              </code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
