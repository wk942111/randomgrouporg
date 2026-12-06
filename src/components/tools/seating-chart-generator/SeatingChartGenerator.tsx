'use client';

import { useId, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { parseLines } from '@/utils/random';
import {
  MAX_SIZE,
  MIN_SIZE,
  assignSeats,
  buildPrintHtml,
  seatsToCsv,
  swapSeats,
  toRows,
  type FillMode,
  type Seat,
} from '@/utils/seatingChart';

const DEFAULT_ROWS = 5;
const DEFAULT_COLS = 6;

export function SeatingChartGenerator() {
  const t = useTranslations('tools.seatingChart.ui');
  const titleId = useId();
  const [text, setText] = useState('');
  const [rows, setRows] = useState(DEFAULT_ROWS);
  const [cols, setCols] = useState(DEFAULT_COLS);
  const [fill, setFill] = useState<FillMode>('front');
  const [title, setTitle] = useState('');
  const [seats, setSeats] = useState<Seat[] | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const names = parseLines(text);
  const totalSeats = rows * cols;
  const isOverCapacity = names.length > totalSeats;
  const emptyCount = Math.max(0, totalSeats - names.length);
  const shownSeats: Seat[] = seats ?? Array.from({ length: totalSeats }, () => null);

  const resetChart = () => {
    setSeats(null);
    setSelected(null);
    setError(null);
  };

  const handleRowsChange = (value: number) => {
    setRows(value);
    resetChart();
  };

  const handleColsChange = (value: number) => {
    setCols(value);
    resetChart();
  };

  const handleGenerate = () => {
    setSelected(null);
    if (names.length === 0) {
      setError(t('errorNoNames'));
      setSeats(null);
      return;
    }
    if (isOverCapacity) {
      setError(t('errorTooMany', { count: names.length, seats: totalSeats }));
      setSeats(null);
      return;
    }
    setError(null);
    setSeats(assignSeats(names, rows, cols, fill));
  };

  const handleClear = () => {
    setText('');
    setTitle('');
    setError(null);
    resetChart();
  };

  const handleSample = () => {
    setText(t('sampleNames'));
    setError(null);
  };

  const handleSeatClick = (index: number) => {
    if (!seats) return;
    if (selected === null) {
      setSelected(index);
      return;
    }
    if (selected !== index) setSeats(swapSeats(seats, selected, index));
    setSelected(null);
  };

  const seatPosition = (index: number) => ({
    row: Math.floor(index / cols) + 1,
    seat: (index % cols) + 1,
  });

  const getText = (): string => {
    if (!seats) return '';
    const lines: string[] = [];
    if (title.trim()) lines.push(title.trim(), '');
    lines.push(`[${t('front')}]`);
    toRows(seats, cols).forEach((row, index) => {
      const cells = row.map((seat) => seat ?? `(${t('emptySeat')})`);
      lines.push(`${t('rowLabel', { number: index + 1 })}: ${cells.join(' | ')}`);
    });
    return lines.join('\n');
  };

  const getCsv = (): string => {
    if (!seats) return '';
    const header = title.trim() ? [title.trim(), t('front')] : [t('front')];
    return seatsToCsv(seats, cols, header);
  };

  const handlePrint = () => {
    if (!seats) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      setError(t('popupBlocked'));
      return;
    }
    const html = buildPrintHtml({
      seats,
      cols,
      title: title.trim(),
      frontLabel: t('front'),
      lang: document.documentElement.lang || 'en',
      dir: document.documentElement.dir || 'ltr',
    });
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  };

  const selectedPosition = selected !== null ? seatPosition(selected) : null;

  return (
    <div className="card p-6 bg-white">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* 输入与设置 */}
        <div className="lg:w-2/5 space-y-6 min-w-0">
          <NameListInput
            label={t('namesLabel')}
            value={text}
            onChange={setText}
            placeholder={t('placeholder')}
            countLabel={t('lineCount', { count: names.length })}
          />

          <button
            type="button"
            onClick={handleSample}
            className="text-sm text-primary-600 hover:text-primary-700 underline underline-offset-2"
          >
            {t('sampleButton')}
          </button>

          <div className="flex flex-wrap gap-x-6 gap-y-4">
            <NumberStepper
              label={t('rowsLabel')}
              value={rows}
              onChange={handleRowsChange}
              min={MIN_SIZE}
              max={MAX_SIZE}
            />
            <NumberStepper
              label={t('columnsLabel')}
              value={cols}
              onChange={handleColsChange}
              min={MIN_SIZE}
              max={MAX_SIZE}
            />
          </div>

          <p
            className={`text-sm rounded-lg px-3 py-2 ${
              isOverCapacity ? 'bg-red-50 text-red-700' : 'bg-neutral-50 text-neutral-600'
            }`}
          >
            {t('summary', { seats: totalSeats, names: names.length, empty: emptyCount })}
          </p>

          <OptionToggle
            label={t('fillLabel')}
            value={fill}
            onChange={setFill}
            options={[
              { value: 'front', label: t('fillFront') },
              { value: 'spread', label: t('fillSpread') },
            ]}
          />

          <div className="space-y-2">
            <label htmlFor={titleId} className="block text-sm font-medium text-neutral-700">
              {t('titleLabel')}
            </label>
            <input
              id={titleId}
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder={t('titlePlaceholder')}
              maxLength={80}
              className="input-field"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleGenerate} className="btn btn-primary flex-1 sm:flex-none">
              {seats ? t('reshuffleButton') : t('generateButton')}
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
        <div className="lg:w-3/5 space-y-4 min-w-0" aria-live="polite">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900">
              {seats && title.trim() ? title.trim() : t('resultsTitle')}
            </h2>
            {seats && (
              <div className="flex flex-wrap gap-2">
                <ResultToolbar
                  getText={getText}
                  getCsv={getCsv}
                  fileName="seating_chart"
                  labels={{
                    copy: t('copyButton'),
                    copied: t('copied'),
                    exportTxt: t('exportTxt'),
                    exportCsv: t('exportCsv'),
                  }}
                />
                <button type="button" onClick={handlePrint} className="btn btn-secondary text-sm py-2 px-4">
                  {t('printButton')}
                </button>
              </div>
            )}
          </div>

          <div className="bg-neutral-50 rounded-lg p-4">
            <div
              className="overflow-x-auto pb-1"
              onKeyDown={(event) => {
                if (event.key === 'Escape') setSelected(null);
              }}
            >
              <div
                className="space-y-3"
                style={{ minWidth: `calc(${cols} * 5.5rem + ${cols - 1} * 0.5rem)` }}
              >
                <div className="rounded-md border-2 border-neutral-300 bg-white py-2 px-3 text-center text-sm font-medium text-neutral-700">
                  {t('front')}
                </div>
                <div
                  className="grid gap-2"
                  style={{ gridTemplateColumns: `repeat(${cols}, minmax(5.5rem, 1fr))` }}
                >
                  {shownSeats.map((seat, index) => {
                    const position = seatPosition(index);
                    const isSelected = selected === index;
                    const label = seat
                      ? t('seatAria', { ...position, name: seat })
                      : t('seatAriaEmpty', position);
                    return (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleSeatClick(index)}
                        disabled={!seats}
                        aria-pressed={seats ? isSelected : undefined}
                        aria-label={label}
                        title={label}
                        className={`h-16 rounded-lg border px-1.5 text-sm leading-tight text-center [overflow-wrap:anywhere] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                          isSelected
                            ? 'border-primary-500 bg-primary-50 text-primary-800 ring-2 ring-primary-500'
                            : seat
                              ? 'border-neutral-200 bg-white text-neutral-900 shadow-sm hover:border-primary-300'
                              : 'border-dashed border-neutral-300 bg-transparent text-neutral-400 hover:border-primary-300'
                        } ${seats ? 'cursor-pointer' : 'cursor-default'}`}
                      >
                        {seat ?? <span className="text-xs">{t('emptySeat')}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <p className="text-sm text-neutral-500">
            {!seats
              ? t('previewNote')
              : selectedPosition
                ? t('swapSelected', selectedPosition)
                : t('swapHint')}
          </p>
        </div>
      </div>
    </div>
  );
}
