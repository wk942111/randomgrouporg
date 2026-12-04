'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { OptionToggle } from '../shared/OptionToggle';
import { parseLines } from '@/utils/random';
import { pairOneList, pairTwoLists, type OddMode, type PairResult } from '@/utils/pairGenerator';
import { copyText, csvCell, downloadText } from '@/utils/download';

type Mode = 'one' | 'two';

export function PairGenerator() {
  const t = useTranslations('tools.pairGenerator.ui');
  const [mode, setMode] = useState<Mode>('one');
  const [textA, setTextA] = useState('');
  const [textB, setTextB] = useState('');
  const [oddMode, setOddMode] = useState<OddMode>('trio');
  const [result, setResult] = useState<PairResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const namesA = parseLines(textA);
  const namesB = parseLines(textB);

  const handleGenerate = () => {
    setIsCopied(false);
    if (mode === 'one') {
      if (namesA.length < 2) {
        setError(t('errorNotEnough'));
        setResult(null);
        return;
      }
      setError(null);
      setResult(pairOneList(namesA, oddMode));
      return;
    }

    if (namesA.length === 0 || namesB.length === 0) {
      setError(t('errorTwoLists'));
      setResult(null);
      return;
    }
    setError(null);
    setResult(pairTwoLists(namesA, namesB));
  };

  const handleClear = () => {
    setTextA('');
    setTextB('');
    setResult(null);
    setError(null);
    setIsCopied(false);
  };

  const handleSample = () => {
    setTextA(t('sampleNames'));
    if (mode === 'two') setTextB(t('sampleNamesB'));
    setError(null);
  };

  const handleModeChange = (nextMode: Mode) => {
    setMode(nextMode);
    setResult(null);
    setError(null);
  };

  const toPlainText = (pairResult: PairResult): string => {
    const lines = pairResult.pairs.map(
      (pair, index) => `${t('pair', { number: index + 1 })}: ${pair.join(' & ')}`
    );
    if (pairResult.unpaired.length > 0) {
      lines.push('', `${t('unpaired')}: ${pairResult.unpaired.join(', ')}`);
    }
    return lines.join('\n');
  };

  const handleCopy = async () => {
    if (!result) return;
    setIsCopied(await copyText(toPlainText(result)));
  };

  const handleExportTxt = () => {
    if (result) downloadText('random_pairs.txt', toPlainText(result));
  };

  const handleExportCsv = () => {
    if (!result) return;
    const rows = result.pairs.map((pair, index) =>
      [t('pair', { number: index + 1 }), ...pair].map(csvCell).join(',')
    );
    result.unpaired.forEach((name) => rows.push([t('unpaired'), name].map(csvCell).join(',')));
    downloadText('random_pairs.csv', rows.join('\n'), 'text/csv');
  };

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 输入与设置 */}
        <div className="lg:w-2/5 space-y-6">
          <OptionToggle
            label={t('modeLabel')}
            value={mode}
            onChange={handleModeChange}
            options={[
              { value: 'one', label: t('modeOneList') },
              { value: 'two', label: t('modeTwoLists') },
            ]}
          />

          {mode === 'one' ? (
            <NameListInput
              label={t('listLabel')}
              value={textA}
              onChange={setTextA}
              placeholder={t('placeholder')}
              countLabel={t('lineCount', { count: namesA.length })}
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-4">
              <NameListInput
                label={t('listALabel')}
                value={textA}
                onChange={setTextA}
                placeholder={t('placeholder')}
                countLabel={t('lineCount', { count: namesA.length })}
                minHeightClass="min-h-[160px]"
              />
              <NameListInput
                label={t('listBLabel')}
                value={textB}
                onChange={setTextB}
                placeholder={t('placeholder')}
                countLabel={t('lineCount', { count: namesB.length })}
                minHeightClass="min-h-[160px]"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleSample}
            className="text-sm text-primary-600 hover:text-primary-700 underline underline-offset-2"
          >
            {t('sampleButton')}
          </button>

          {mode === 'one' && (
            <OptionToggle
              label={t('oddLabel')}
              value={oddMode}
              onChange={setOddMode}
              options={[
                { value: 'trio', label: t('oddTrio') },
                { value: 'solo', label: t('oddSolo') },
              ]}
            />
          )}

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleGenerate} className="btn btn-primary flex-1 sm:flex-none">
              {result ? t('reshuffleButton') : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary flex-1 sm:flex-none hover:text-red-600"
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 结果 */}
        <div className="lg:w-3/5 space-y-4" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">{t('resultsTitle')}</h2>
            {result && (
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={handleCopy} className="btn btn-secondary text-sm py-2 px-4">
                  {isCopied ? t('copied') : t('copyButton')}
                </button>
                <button type="button" onClick={handleExportTxt} className="btn btn-secondary text-sm py-2 px-4">
                  {t('exportTxt')}
                </button>
                <button type="button" onClick={handleExportCsv} className="btn btn-secondary text-sm py-2 px-4">
                  {t('exportCsv')}
                </button>
              </div>
            )}
          </div>

          <div className="min-h-[300px] bg-neutral-50 rounded-lg p-4">
            {result ? (
              <div className="space-y-4">
                <ol className="grid gap-3 sm:grid-cols-2">
                  {result.pairs.map((pair, index) => (
                    <li key={`${index}-${pair.join('|')}`} className="bg-white rounded-lg p-4 shadow-sm">
                      <p className="text-xs font-semibold uppercase tracking-wide text-primary-600 mb-1">
                        {t('pair', { number: index + 1 })}
                      </p>
                      <p className="text-neutral-900 break-words">{pair.join(' & ')}</p>
                    </li>
                  ))}
                </ol>
                {result.unpaired.length > 0 && (
                  <div className="bg-white rounded-lg p-4 shadow-sm border border-dashed border-neutral-300">
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500 mb-1">
                      {t('unpaired')}
                    </p>
                    <p className="text-neutral-700 break-words">{result.unpaired.join(', ')}</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="h-[268px] flex items-center justify-center text-center text-neutral-400">
                {t('empty')}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
