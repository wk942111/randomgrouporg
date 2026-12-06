'use client';

import { useId, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { parseLines } from '@/utils/random';
import {
  MAX_ENTRANTS,
  MIN_ENTRANTS,
  buildPrintHtml,
  buildRounds,
  countByes,
  createBracket,
  getChampion,
  roundName,
  togglePick,
  type Bracket,
  type MatchView,
  type Picks,
  type SeedMode,
  type SlotState,
} from './bracket';

/** 第一轮每场比赛占用的高度（px），后续轮次按 2 的倍数放大，保证与上一轮两场比赛居中对齐 */
const CELL_HEIGHT = 80;

interface GeneratedBracket extends Bracket {
  showSeeds: boolean;
}

function TrophyIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} className={className} aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z"
        clipRule="evenodd"
      />
    </svg>
  );
}

export function BracketGenerator() {
  const t = useTranslations('tools.bracketGenerator.ui');
  const titleId = useId();
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [seedMode, setSeedMode] = useState<SeedMode>('random');
  const [bracket, setBracket] = useState<GeneratedBracket | null>(null);
  const [picks, setPicks] = useState<Picks>({});
  const [error, setError] = useState<string | null>(null);

  const names = parseLines(text);
  const rounds = useMemo(() => (bracket ? buildRounds(bracket, picks) : []), [bracket, picks]);
  const champion = bracket ? getChampion(rounds) : null;
  const championName = bracket && champion !== null ? bracket.entrants[champion].name : null;
  const hasPicks = Object.keys(picks).length > 0;

  const getRoundLabel = (round: number, roundCount: number): string => {
    const name = roundName(round, roundCount);
    if (name.key === 'round') return t('roundNumber', { number: name.number });
    return t(name.key);
  };

  const handleGenerate = () => {
    if (names.length < MIN_ENTRANTS) {
      setError(t('errorNotEnough'));
      return;
    }
    if (names.length > MAX_ENTRANTS) {
      setError(t('errorTooMany', { count: names.length }));
      return;
    }
    setError(null);
    setPicks({});
    setBracket({ ...createBracket(names, seedMode), showSeeds: seedMode === 'seeded' });
  };

  const handleClear = () => {
    setText('');
    setTitle('');
    setBracket(null);
    setPicks({});
    setError(null);
  };

  const handleSample = () => {
    setText(t('sampleNames'));
    setError(null);
  };

  const handlePick = (item: MatchView, index: number) => {
    if (!bracket || !item.isPlayable) return;
    setPicks((current) => togglePick(bracket, current, item.round, item.match, index));
  };

  const slotText = (slot: SlotState, withSeed: boolean): string => {
    if (slot.kind === 'bye') return t('bye');
    if (slot.kind === 'tbd') return t('tbd');
    const entrant = bracket!.entrants[slot.index];
    return withSeed ? `(${entrant.seed}) ${entrant.name}` : entrant.name;
  };

  const getText = (): string => {
    if (!bracket) return '';
    const lines: string[] = [];
    if (title.trim()) lines.push(title.trim());
    lines.push(
      t('summary', {
        count: bracket.entrants.length,
        rounds: bracket.roundCount,
        byes: countByes(bracket),
      }),
      ''
    );
    rounds.forEach((matches, round) => {
      lines.push(`== ${getRoundLabel(round, bracket.roundCount)} ==`);
      matches.forEach((item) => {
        const pairing = `${slotText(item.top, bracket.showSeeds)} ${t('vs')} ${slotText(item.bottom, bracket.showSeeds)}`;
        const result =
          item.winner !== null ? ` — ${t('winnerLabel')}: ${bracket.entrants[item.winner].name}` : '';
        lines.push(`${t('matchLabel', { number: item.match + 1 })}: ${pairing}${result}`);
      });
      lines.push('');
    });
    lines.push(`${t('champion')}: ${championName ?? t('tbd')}`);
    return lines.join('\n');
  };

  const handlePrint = () => {
    if (!bracket) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      setError(t('popupBlocked'));
      return;
    }
    setError(null);
    const html = buildPrintHtml({
      bracket,
      rounds,
      title: title.trim(),
      roundLabels: rounds.map((_, round) => getRoundLabel(round, bracket.roundCount)),
      championLabel: t('champion'),
      byeLabel: t('bye'),
      tbdLabel: t('tbd'),
      showSeeds: bracket.showSeeds,
      lang: document.documentElement.lang || 'en',
      dir: document.documentElement.dir || 'ltr',
    });
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
  };

  /** 比赛中的一方：可比的比赛渲染为按钮，轮空和待定渲染为灰色文字 */
  const renderSlot = (item: MatchView, slot: SlotState, isTop: boolean) => {
    const rowBase = `flex h-8 w-full items-center gap-2 px-2 text-sm ${isTop ? '' : 'border-t border-neutral-200'}`;
    if (slot.kind !== 'entrant') {
      return (
        <div className={`${rowBase} italic text-neutral-400`}>{slot.kind === 'bye' ? t('bye') : t('tbd')}</div>
      );
    }
    const entrant = bracket!.entrants[slot.index];
    const isWinner = item.winner === slot.index;
    const isLoser = item.winner !== null && !isWinner;
    const seed = bracket!.showSeeds ? (
      <span className="w-5 shrink-0 text-xs tabular-nums text-neutral-400">{entrant.seed}</span>
    ) : null;
    const name = (
      <span className={`min-w-0 flex-1 truncate ${isLoser && !item.isBye ? 'line-through' : ''}`}>{entrant.name}</span>
    );

    if (!item.isPlayable) {
      // 轮空自动晋级，或对手尚未决出
      return (
        <div className={`${rowBase} ${item.isBye ? 'font-medium text-neutral-800' : 'text-neutral-700'}`} title={entrant.name}>
          {seed}
          {name}
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={() => handlePick(item, slot.index)}
        aria-pressed={isWinner}
        aria-label={t('pickAria', { name: entrant.name })}
        title={entrant.name}
        className={`${rowBase} text-start focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-500 ${
          isWinner
            ? 'bg-primary-50 font-medium text-primary-800'
            : isLoser
              ? 'text-neutral-400 hover:bg-neutral-50'
              : 'text-neutral-900 hover:bg-primary-50'
        }`}
      >
        {seed}
        {name}
        {isWinner && <CheckIcon />}
      </button>
    );
  };

  const renderMatch = (item: MatchView) => (
    <div
      className={`w-full overflow-hidden rounded-md border bg-white ${
        item.isBye ? 'border-dashed border-neutral-300' : 'border-neutral-300 shadow-sm'
      }`}
    >
      {renderSlot(item, item.top, true)}
      {renderSlot(item, item.bottom, false)}
    </div>
  );

  const areaHeight = bracket ? (bracket.slots.length / 2) * CELL_HEIGHT : 0;

  return (
    <div className="card p-6 bg-white">
      <div className="space-y-8">
        {/* 输入与设置 */}
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-3 min-w-0">
            <NameListInput
              label={t('namesLabel')}
              value={text}
              onChange={setText}
              placeholder={t('placeholder')}
              countLabel={t('lineCount', { count: names.length })}
              minHeightClass="min-h-[220px]"
            />
            <button
              type="button"
              onClick={handleSample}
              className="text-sm text-primary-600 hover:text-primary-700 underline underline-offset-2"
            >
              {t('sampleButton')}
            </button>
          </div>

          <div className="space-y-6 min-w-0">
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

            <div className="space-y-2">
              <OptionToggle
                label={t('seedingLabel')}
                value={seedMode}
                onChange={setSeedMode}
                options={[
                  { value: 'random', label: t('seedRandom') },
                  { value: 'seeded', label: t('seedOrdered') },
                ]}
              />
              <p className="text-sm text-neutral-500">
                {seedMode === 'random' ? t('seedRandomHint') : t('seedOrderedHint')}
              </p>
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
                {error}
              </p>
            )}

            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={handleGenerate} className="btn btn-primary flex-1 sm:flex-none">
                {bracket ? t('redrawButton') : t('generateButton')}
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
        </div>

        {/* 对阵图 */}
        <div className="space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-medium text-neutral-900 min-w-0 break-words">
              {bracket && title.trim() ? title.trim() : t('resultsTitle')}
            </h2>
            {bracket && (
              <div className="flex flex-wrap gap-2">
                <ResultToolbar
                  getText={getText}
                  fileName="tournament_bracket"
                  labels={{ copy: t('copyButton'), copied: t('copied'), exportTxt: t('exportTxt') }}
                />
                <button type="button" onClick={handlePrint} className="btn btn-secondary text-sm py-2 px-4">
                  {t('printButton')}
                </button>
                <button
                  type="button"
                  onClick={() => setPicks({})}
                  disabled={!hasPicks}
                  className="btn btn-secondary text-sm py-2 px-4 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  {t('resetResultsButton')}
                </button>
              </div>
            )}
          </div>

          <div aria-live="polite" className="space-y-3">
            {bracket && (
              <p className="text-sm text-neutral-600">
                {t('summary', {
                  count: bracket.entrants.length,
                  rounds: bracket.roundCount,
                  byes: countByes(bracket),
                })}
              </p>
            )}
            {championName && (
              <div className="flex items-center gap-3 rounded-lg border border-primary-200 bg-primary-50 px-4 py-3 text-primary-800">
                <TrophyIcon className="h-6 w-6 shrink-0 text-primary-600" />
                <p className="min-w-0 font-medium break-words">{t('championAnnouncement', { name: championName })}</p>
              </div>
            )}
          </div>

          <div className="bg-neutral-50 rounded-lg p-4">
            {bracket ? (
              <div className="overflow-x-auto pb-2">
                <div className="flex w-max gap-6">
                  {rounds.map((matches, round) => {
                    const isLast = round === rounds.length - 1;
                    // 两场一组，便于画出晋级到下一轮的连线
                    const groups: MatchView[][] = [];
                    for (let i = 0; i < matches.length; i += isLast ? 1 : 2) {
                      groups.push(isLast ? [matches[i]] : [matches[i], matches[i + 1]]);
                    }
                    return (
                      <section key={round} className="flex w-44 shrink-0 flex-col" aria-label={getRoundLabel(round, rounds.length)}>
                        <h3 className="mb-3 h-5 truncate text-center text-xs font-semibold uppercase tracking-wide text-primary-600">
                          {getRoundLabel(round, rounds.length)}
                        </h3>
                        <div className="flex flex-col" style={{ height: `${areaHeight}px` }}>
                          {groups.map((group) => (
                            <div key={group[0].match} className="relative flex flex-1 flex-col">
                              {group.map((item) => (
                                <div key={item.match} className="relative flex flex-1 items-center">
                                  {round > 0 && (
                                    <span aria-hidden="true" className="absolute -start-3 top-1/2 w-3 border-t-2 border-neutral-300" />
                                  )}
                                  {renderMatch(item)}
                                </div>
                              ))}
                              <span
                                aria-hidden="true"
                                className={
                                  isLast
                                    ? 'absolute -end-3 top-1/2 w-3 border-t-2 border-neutral-300'
                                    : 'absolute -end-3 top-1/4 bottom-1/4 w-3 rounded-e-md border-y-2 border-e-2 border-neutral-300'
                                }
                              />
                            </div>
                          ))}
                        </div>
                      </section>
                    );
                  })}

                  {/* 冠军 */}
                  <section className="flex w-44 shrink-0 flex-col" aria-label={t('champion')}>
                    <h3 className="mb-3 h-5 truncate text-center text-xs font-semibold uppercase tracking-wide text-primary-600">
                      {t('champion')}
                    </h3>
                    <div className="relative flex items-center" style={{ height: `${areaHeight}px` }}>
                      <span aria-hidden="true" className="absolute -start-3 top-1/2 w-3 border-t-2 border-neutral-300" />
                      {championName ? (
                        <div
                          className="w-full rounded-lg border-2 border-primary-600 bg-primary-600 px-3 py-3 text-center text-white shadow-md"
                          title={championName}
                        >
                          <TrophyIcon className="mx-auto mb-1 h-6 w-6" />
                          <p className="font-semibold [overflow-wrap:anywhere]">{championName}</p>
                        </div>
                      ) : (
                        <div className="w-full rounded-lg border-2 border-dashed border-neutral-300 bg-white px-3 py-3 text-center text-neutral-400">
                          <TrophyIcon className="mx-auto mb-1 h-6 w-6" />
                          <p className="text-sm italic">{t('tbd')}</p>
                        </div>
                      )}
                    </div>
                  </section>
                </div>
              </div>
            ) : (
              <div className="min-h-[240px] flex items-center justify-center text-center text-neutral-400">
                {t('empty')}
              </div>
            )}
          </div>

          {bracket && <p className="text-sm text-neutral-500">{t('pickHint')}</p>}
        </div>
      </div>
    </div>
  );
}
