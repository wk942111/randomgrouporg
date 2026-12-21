'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText, downloadText } from '@/utils/download';
import {
  ALL_IDENTITY_FIELDS,
  MINIMAL_IDENTITY_FIELDS,
  exportIdentitiesCsv,
  exportIdentitiesJson,
  exportIdentitiesSql,
  formatSingleIdentityText,
  generateSyntheticIdentities,
  type AgePreset,
  type GenderFilter,
  type IdentityFieldKey,
  type RegionStyle,
  type SyntheticIdentity,
} from '@/utils/fakeIdentity';

type ViewMode = 'cards' | 'table';

const REGIONS: readonly RegionStyle[] = ['us', 'uk', 'de', 'jp', 'intl'];
const GENDERS: readonly GenderFilter[] = ['any', 'female', 'male', 'nonbinary'];
const AGE_PRESETS: readonly AgePreset[] = ['18-25', '26-40', '41-65', 'custom'];
const COUNT_PRESETS = [1, 5, 10, 25, 50] as const;

const LTR_FIELDS = new Set<IdentityFieldKey>([
  'dateOfBirth',
  'age',
  'email',
  'phone',
  'username',
  'uuid',
]);

function ageBoundsForPreset(preset: AgePreset, customMin: number, customMax: number): [number, number] {
  if (preset === '18-25') return [18, 25];
  if (preset === '26-40') return [26, 40];
  if (preset === '41-65') return [41, 65];
  const minVal = Math.max(18, Math.min(90, Number.isFinite(customMin) ? customMin : 18));
  const maxVal = Math.max(18, Math.min(90, Number.isFinite(customMax) ? customMax : 65));
  return minVal <= maxVal ? [minVal, maxVal] : [maxVal, minVal];
}

export function FakeIdentityGenerator() {
  const t = useTranslations('tools.fakeIdentityGenerator.ui');

  const [region, setRegion] = useState<RegionStyle>('us');
  const [gender, setGender] = useState<GenderFilter>('any');
  const [agePreset, setAgePreset] = useState<AgePreset>('26-40');
  const [customMinAge, setCustomMinAge] = useState<number>(21);
  const [customMaxAge, setCustomMaxAge] = useState<number>(55);
  const [count, setCount] = useState<number>(3);
  const [selectedFields, setSelectedFields] = useState<IdentityFieldKey[]>([...ALL_IDENTITY_FIELDS]);
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [records, setRecords] = useState<SyntheticIdentity[]>([]);
  const [copiedTarget, setCopiedTarget] = useState<string | null>(null);
  const [showSqlPreview, setShowSqlPreview] = useState<boolean>(false);

  const fieldLabels = useMemo<Record<IdentityFieldKey, string>>(
    () => ({
      fullName: t('fieldFullName'),
      gender: t('fieldGender'),
      dateOfBirth: t('fieldDateOfBirth'),
      age: t('fieldAge'),
      email: t('fieldEmail'),
      phone: t('fieldPhone'),
      streetAddress: t('fieldStreetAddress'),
      cityStatePostal: t('fieldCityStatePostal'),
      country: t('fieldCountry'),
      username: t('fieldUsername'),
      jobTitle: t('fieldJobTitle'),
      uuid: t('fieldUuid'),
    }),
    [t],
  );

  const genderDisplayMap = useMemo(
    () => ({
      female: t('genderFemale'),
      male: t('genderMale'),
      nonbinary: t('genderNonbinary'),
    }),
    [t],
  );

  const regionDisplayMap = useMemo(
    () => ({
      us: t('regionUs'),
      uk: t('regionUk'),
      de: t('regionDe'),
      jp: t('regionJp'),
      intl: t('regionIntl'),
    }),
    [t],
  );

  const orderedFields = useMemo(
    () => ALL_IDENTITY_FIELDS.filter((f) => selectedFields.includes(f)),
    [selectedFields],
  );

  const runGenerate = (
    nextRegion = region,
    nextGender = gender,
    nextPreset = agePreset,
    nextMin = customMinAge,
    nextMax = customMaxAge,
    nextCount = count,
  ) => {
    const [minAge, maxAge] = ageBoundsForPreset(nextPreset, nextMin, nextMax);
    const clampedCount = Math.max(1, Math.min(50, Math.round(nextCount || 1)));
    const next = generateSyntheticIdentities({
      region: nextRegion,
      gender: nextGender,
      minAge,
      maxAge,
      count: clampedCount,
    });
    setRecords(next);
  };

  useEffect(() => {
    runGenerate('us', 'any', '26-40', 21, 55, 3);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggleField = (field: IdentityFieldKey) => {
    setSelectedFields((prev) => {
      if (prev.includes(field)) {
        if (prev.length <= 1) return prev;
        return prev.filter((item) => item !== field);
      }
      return [...prev, field];
    });
  };

  const triggerCopied = (key: string) => {
    setCopiedTarget(key);
    window.setTimeout(() => {
      setCopiedTarget((curr) => (curr === key ? null : curr));
    }, 1800);
  };

  const sqlOutput = useMemo(
    () => exportIdentitiesSql(records, orderedFields, 'test_users'),
    [records, orderedFields],
  );

  const handleCopyJson = async () => {
    if (records.length === 0) return;
    const ok = await copyText(exportIdentitiesJson(records, orderedFields));
    if (ok) triggerCopied('json');
  };

  const handleCopySql = async () => {
    if (records.length === 0) return;
    const ok = await copyText(sqlOutput);
    if (ok) triggerCopied('sql');
  };

  const handleDownloadJson = () => {
    if (records.length === 0) return;
    downloadText('synthetic-test-identities.json', exportIdentitiesJson(records, orderedFields), 'application/json');
  };

  const handleDownloadCsv = () => {
    if (records.length === 0) return;
    downloadText(
      'synthetic-test-identities.csv',
      exportIdentitiesCsv(records, orderedFields, fieldLabels),
      'text/csv',
    );
  };

  const handleDownloadSql = () => {
    if (records.length === 0) return;
    downloadText('synthetic-test-users.sql', sqlOutput, 'text/plain');
  };

  const handleCopySingle = async (record: SyntheticIdentity) => {
    const ok = await copyText(formatSingleIdentityText(record, orderedFields, fieldLabels));
    if (ok) triggerCopied(record.id);
  };

  const formatFieldValue = (record: SyntheticIdentity, field: IdentityFieldKey): string => {
    if (field === 'gender') return genderDisplayMap[record.gender];
    return String(record[field]);
  };

  return (
    <div className="space-y-6 min-w-0">
      {/* Compliance Notice Banner */}
      <div
        role="note"
        className="rounded-xl border border-amber-300/80 bg-amber-50/90 px-4 py-3 flex flex-wrap items-center gap-2.5 min-w-0"
      >
        <span
          dir="ltr"
          className="inline-flex items-center rounded-md bg-amber-600 px-2.5 py-0.5 text-xs font-bold tracking-wide text-white"
        >
          {t('complianceBadge')}
        </span>
        <p dir="auto" className="text-xs sm:text-sm text-amber-950 break-words flex-1 min-w-[200px]">
          {t('complianceNotice')}
        </p>
      </div>

      {/* Controls Card */}
      <div className="card p-4 sm:p-6 bg-white space-y-5 min-w-0">
        {/* Region & Gender Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 min-w-0">
          <div className="space-y-2 min-w-0">
            <label dir="auto" className="block text-sm font-semibold text-neutral-800">
              {t('regionLabel')}
            </label>
            <div className="grid grid-cols-2 min-[420px]:grid-cols-3 sm:grid-cols-5 gap-2">
              {REGIONS.map((item) => {
                const active = region === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setRegion(item)}
                    aria-pressed={active}
                    className={`px-2.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors break-words ${
                      active
                        ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {regionDisplayMap[item]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2 min-w-0">
            <label dir="auto" className="block text-sm font-semibold text-neutral-800">
              {t('genderLabel')}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {GENDERS.map((item) => {
                const active = gender === item;
                const label =
                  item === 'any'
                    ? t('genderAny')
                    : item === 'female'
                      ? t('genderFemale')
                      : item === 'male'
                        ? t('genderMale')
                        : t('genderNonbinary');
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setGender(item)}
                    aria-pressed={active}
                    className={`px-2.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors break-words ${
                      active
                        ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Age Range & Batch Count Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 min-w-0">
          <div className="space-y-2 min-w-0">
            <label dir="auto" className="block text-sm font-semibold text-neutral-800">
              {t('ageRangeLabel')}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {AGE_PRESETS.map((preset) => {
                const active = agePreset === preset;
                const label = preset === 'custom' ? t('ageCustom') : preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setAgePreset(preset)}
                    aria-pressed={active}
                    className={`px-2.5 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors ${
                      active
                        ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                        : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    <span dir={preset === 'custom' ? 'auto' : 'ltr'}>{label}</span>
                  </button>
                );
              })}
            </div>
            {agePreset === 'custom' && (
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="min-w-0">
                  <label htmlFor="fake-id-min-age" dir="auto" className="block text-xs text-neutral-600 mb-1">
                    {t('minAgeLabel')}
                  </label>
                  <input
                    id="fake-id-min-age"
                    type="number"
                    min={18}
                    max={90}
                    dir="ltr"
                    value={customMinAge}
                    onChange={(e) => setCustomMinAge(Number(e.target.value))}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-1.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                  />
                </div>
                <div className="min-w-0">
                  <label htmlFor="fake-id-max-age" dir="auto" className="block text-xs text-neutral-600 mb-1">
                    {t('maxAgeLabel')}
                  </label>
                  <input
                    id="fake-id-max-age"
                    type="number"
                    min={18}
                    max={90}
                    dir="ltr"
                    value={customMaxAge}
                    onChange={(e) => setCustomMaxAge(Number(e.target.value))}
                    className="w-full rounded-lg border border-neutral-300 px-3 py-1.5 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="fake-id-count" dir="auto" className="text-sm font-semibold text-neutral-800">
                {t('countLabel')}
              </label>
              <span dir="auto" className="text-xs text-neutral-500">
                {t('countHint')}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                id="fake-id-count"
                type="number"
                min={1}
                max={50}
                dir="ltr"
                value={count}
                onChange={(e) => {
                  const val = parseInt(e.target.value, 10);
                  setCount(Number.isNaN(val) ? 1 : Math.max(1, Math.min(50, val)));
                }}
                className="w-20 rounded-lg border border-neutral-300 px-3 py-2 text-sm font-semibold text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
              />
              <div className="flex flex-wrap gap-1.5">
                {COUNT_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setCount(preset)}
                    dir="ltr"
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      count === preset
                        ? 'border-primary-600 bg-primary-50 text-primary-700'
                        : 'border-neutral-200 bg-white text-neutral-600 hover:bg-neutral-50'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Field Selector */}
        <div className="space-y-2.5 pt-1 border-t border-neutral-100 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span dir="auto" className="text-sm font-semibold text-neutral-800">
              {t('fieldsLabel')} ({orderedFields.length}/{ALL_IDENTITY_FIELDS.length})
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedFields([...ALL_IDENTITY_FIELDS])}
                className="text-xs font-medium text-primary-700 hover:underline"
              >
                {t('selectAllFields')}
              </button>
              <span className="text-neutral-300" aria-hidden="true">|</span>
              <button
                type="button"
                onClick={() => setSelectedFields([...MINIMAL_IDENTITY_FIELDS])}
                className="text-xs font-medium text-primary-700 hover:underline"
              >
                {t('selectMinimalFields')}
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {ALL_IDENTITY_FIELDS.map((field) => {
              const checked = selectedFields.includes(field);
              return (
                <label
                  key={field}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium cursor-pointer select-none transition-colors ${
                    checked
                      ? 'border-primary-300 bg-primary-50/80 text-primary-900'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-600 hover:bg-neutral-100'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleField(field)}
                    className="h-3.5 w-3.5 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
                  />
                  <span dir="auto">{fieldLabels[field]}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Primary Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => runGenerate()}
            className="inline-flex items-center justify-center rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-primary-700 active:scale-[0.99] transition-all"
          >
            {count === 1 ? t('generateSingleButton') : t('generateBatchButton', { count })}
          </button>
          <button
            type="button"
            onClick={() => setRecords([])}
            className="inline-flex items-center justify-center rounded-xl border border-neutral-300 bg-white px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50 transition-colors"
          >
            {t('clearButton')}
          </button>
        </div>
      </div>

      {/* Results & Export Panel */}
      <div className="card p-4 sm:p-6 bg-white space-y-4 min-w-0" aria-live="polite">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-4">
          <div className="min-w-0">
            <h2 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
              {t('resultsTitle')}
            </h2>
            {records.length > 0 && (
              <p dir="auto" className="text-xs sm:text-sm text-neutral-500 mt-0.5">
                {t('resultsSummary', { count: records.length, fields: orderedFields.length })}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Toggle */}
            <div
              role="group"
              aria-label={t('viewModeLabel')}
              className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5"
            >
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                aria-pressed={viewMode === 'cards'}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('viewCards')}
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-pressed={viewMode === 'table'}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  viewMode === 'table'
                    ? 'bg-white text-primary-700 shadow-sm'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {t('viewTable')}
              </button>
            </div>
          </div>
        </div>

        {records.length === 0 ? (
          <p dir="auto" className="py-8 text-center text-sm text-neutral-500">
            {t('emptyState')}
          </p>
        ) : (
          <>
            {/* Export Toolbar */}
            <div className="rounded-xl border border-neutral-200 bg-neutral-50/80 p-3 flex flex-wrap items-center justify-between gap-2.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 transition-colors"
                >
                  {copiedTarget === 'json' ? t('copied') : t('copyJson')}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-800 hover:bg-primary-100 transition-colors"
                >
                  {t('exportJson')}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-800 hover:bg-primary-100 transition-colors"
                >
                  {t('exportCsv')}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSql}
                  className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-800 hover:bg-primary-100 transition-colors"
                >
                  {t('exportSql')}
                </button>
                <button
                  type="button"
                  onClick={() => setShowSqlPreview((v) => !v)}
                  className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
                >
                  {showSqlPreview ? t('hideSqlPreview') : t('showSqlPreview')}
                </button>
              </div>
              <span
                dir="ltr"
                className="inline-flex items-center rounded-md border border-amber-300 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-900"
              >
                {t('complianceBadge')}
              </span>
            </div>

            {showSqlPreview && (
              <div className="rounded-xl border border-neutral-200 bg-neutral-900 text-neutral-100 p-3.5 space-y-2 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span dir="ltr" className="text-xs font-mono text-amber-300">
                    SQL · INSERT INTO test_users
                  </span>
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="rounded-md bg-neutral-800 px-2.5 py-1 text-xs font-medium text-neutral-100 hover:bg-neutral-700"
                  >
                    {copiedTarget === 'sql' ? t('copied') : t('copySql')}
                  </button>
                </div>
                <pre
                  dir="ltr"
                  className="overflow-x-auto text-xs font-mono leading-relaxed text-neutral-200 max-h-64"
                >
                  {sqlOutput}
                </pre>
              </div>
            )}

            {/* Cards View */}
            {viewMode === 'cards' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
                {records.map((record, idx) => (
                  <article
                    key={record.id}
                    className="rounded-xl border border-neutral-200 bg-neutral-50/40 p-4 space-y-3 min-w-0"
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-neutral-200/70 pb-2.5 min-w-0">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            dir="ltr"
                            className="text-xs font-bold text-primary-700 bg-primary-50 border border-primary-200/80 rounded px-1.5 py-0.5"
                          >
                            #{idx + 1}
                          </span>
                          <span className="text-xs font-medium text-neutral-600 bg-neutral-100 rounded px-1.5 py-0.5">
                            {regionDisplayMap[record.region]}
                          </span>
                        </div>
                        <h3
                          dir="auto"
                          className="mt-1.5 text-base font-bold text-neutral-900 break-words"
                        >
                          {record.fullName}
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopySingle(record)}
                        className="shrink-0 rounded-lg border border-neutral-200 bg-white px-2.5 py-1 text-xs font-medium text-neutral-700 hover:bg-neutral-100 transition-colors"
                      >
                        {copiedTarget === record.id ? t('copied') : t('copyRecord')}
                      </button>
                    </div>

                    <dl className="grid grid-cols-1 gap-2 text-xs sm:text-sm min-w-0">
                      {orderedFields.map((field) => {
                        const isLtr = LTR_FIELDS.has(field);
                        return (
                          <div
                            key={field}
                            className="flex flex-col min-[420px]:flex-row min-[420px]:items-baseline gap-0.5 min-[420px]:gap-2 min-w-0"
                          >
                            <dt
                              dir="auto"
                              className="text-neutral-500 font-medium shrink-0 min-[420px]:w-36"
                            >
                              {fieldLabels[field]}
                            </dt>
                            <dd
                              dir={isLtr ? 'ltr' : 'auto'}
                              className={`text-neutral-900 min-w-0 flex-1 ${
                                isLtr ? 'font-mono text-xs break-all' : 'break-words'
                              }`}
                            >
                              {formatFieldValue(record, field)}
                            </dd>
                          </div>
                        );
                      })}
                    </dl>
                  </article>
                ))}
              </div>
            ) : (
              /* Table View */
              <div className="overflow-x-auto rounded-xl border border-neutral-200">
                <table className="w-full text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-neutral-200 bg-neutral-50">
                      <th
                        scope="col"
                        className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap"
                      >
                        #
                      </th>
                      {orderedFields.map((field) => (
                        <th
                          key={field}
                          scope="col"
                          dir="auto"
                          className="px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap"
                        >
                          {fieldLabels[field]}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {records.map((record, idx) => (
                      <tr key={record.id} className="hover:bg-neutral-50/70">
                        <th
                          scope="row"
                          dir="ltr"
                          className="px-3 py-2 text-start font-semibold text-neutral-500 whitespace-nowrap"
                        >
                          {idx + 1}
                        </th>
                        {orderedFields.map((field) => {
                          const isLtr = LTR_FIELDS.has(field);
                          return (
                            <td
                              key={field}
                              dir={isLtr ? 'ltr' : 'auto'}
                              className={`px-3 py-2 text-start text-neutral-800 align-top ${
                                isLtr ? 'font-mono text-xs whitespace-nowrap' : 'whitespace-nowrap'
                              }`}
                            >
                              {formatFieldValue(record, field)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
