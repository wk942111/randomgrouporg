'use client';

import { useId, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { csvCell } from '@/utils/download';
import { parseLines, randomInt, shuffle } from '@/utils/random';

type DrawMode = 'equal' | 'lottery';
type DraftStyle = 'snake' | '3rr' | 'linear';
type InputMode = 'list' | 'paste';
type ResultTab = 'firstRound' | 'fullBoard';

interface TeamEntry {
  id: number;
  name: string;
  weight: number;
}

interface RankedTeam {
  slot: number;
  name: string;
  weight: number;
  firstPickOdds: number;
}

interface RoundPick {
  round: number;
  pickInRound: number;
  overallPick: number;
  team: RankedTeam;
}

interface RoundRow {
  round: number;
  reversed: boolean;
  picks: RoundPick[];
}

interface DraftResult {
  drawMode: DrawMode;
  style: DraftStyle;
  roundsCount: number;
  rankedTeams: RankedTeam[];
  rounds: RoundRow[];
}

const MIN_TEAMS = 2;
const MAX_TEAMS = 32;
const MIN_ROUNDS = 1;
const MAX_ROUNDS = 15;
const DEFAULT_ROUNDS = 5;
const DEFAULT_QUICK_COUNT = 10;
const MAX_WEIGHT = 10000;

/**
 * 基于 @/utils/random 的 randomInt 构造 53-bit 高精度均匀随机数 [0, 1)
 * 2^27 * 2^26 = 2^53 = 9007199254740992（IEEE 754 双精度精确尾数位）
 */
function randomUnit53(): number {
  const high = randomInt(0x8000000);
  const low = randomInt(0x4000000);
  return (high * 67108864 + low) / 9007199254740992;
}

/** 53-bit 高精度无放回加权抽样：按乐透权重依次抽取第 1 至第 N 顺位 */
function weightedLotteryDraw(entries: readonly TeamEntry[]): TeamEntry[] {
  const pool = entries.map((entry) => ({
    ...entry,
    weight: Math.max(0, entry.weight),
  }));
  const ordered: TeamEntry[] = [];

  while (pool.length > 0) {
    const totalWeight = pool.reduce((sum, item) => sum + item.weight, 0);
    if (totalWeight <= 0) {
      ordered.push(...shuffle(pool));
      break;
    }

    const threshold = randomUnit53() * totalWeight;
    let cumulative = 0;
    let chosenIndex = pool.length - 1;
    for (let i = 0; i < pool.length; i++) {
      cumulative += pool[i].weight;
      if (threshold < cumulative) {
        chosenIndex = i;
        break;
      }
    }
    ordered.push(pool[chosenIndex]);
    pool.splice(chosenIndex, 1);
  }

  return ordered;
}

/** 判断某轮是否为倒序（Snake：偶数轮倒序；3RR：第 2、3 轮倒序，第 4 轮起交替；Linear：全正序） */
function isRoundReversed(round: number, style: DraftStyle): boolean {
  if (style === 'linear') return false;
  if (style === 'snake') return round % 2 === 0;
  // 3RR (Third Round Reversal)
  if (round === 1) return false;
  if (round === 2 || round === 3) return true;
  return round % 2 === 1;
}

/** 生成多轮完整选秀表 */
function buildDraftBoard(
  rankedTeams: RankedTeam[],
  roundsCount: number,
  style: DraftStyle
): RoundRow[] {
  const teamCount = rankedTeams.length;
  const rows: RoundRow[] = [];

  for (let round = 1; round <= roundsCount; round++) {
    const reversed = isRoundReversed(round, style);
    const ordered = reversed ? [...rankedTeams].reverse() : rankedTeams;
    const picks: RoundPick[] = ordered.map((team, index) => ({
      round,
      pickInRound: index + 1,
      overallPick: (round - 1) * teamCount + index + 1,
      team,
    }));
    rows.push({ round, reversed, picks });
  }

  return rows;
}

/** 解析批量文本：支持每行 `队名` 或 `队名, 权重` / `队名\t权重` */
function parseEntriesFromText(raw: string, startId: number): TeamEntry[] {
  const lines = parseLines(raw);
  return lines.map((line, index) => {
    const match = line.match(/^(.+?)[,\t]\s*(\d+(?:\.\d+)?)\s*$/);
    if (match) {
      const parsedName = match[1].trim();
      const parsedWeight = Math.min(MAX_WEIGHT, Math.max(1, Math.round(Number(match[2]))));
      if (parsedName && Number.isFinite(parsedWeight)) {
        return { id: startId + index, name: parsedName, weight: parsedWeight };
      }
    }
    return { id: startId + index, name: line, weight: 1 };
  });
}

function serializeEntriesToText(entries: readonly TeamEntry[], includeWeights: boolean): string {
  return entries
    .map((entry) => (includeWeights ? `${entry.name}, ${entry.weight}` : entry.name))
    .join('\n');
}

export function DraftOrderGenerator() {
  const t = useTranslations('tools.draftOrderGenerator.ui');
  const titleId = useId();
  const pasteId = useId();
  const addTeamId = useId();
  const suspenseId = useId();

  const [nextId, setNextId] = useState(100);
  const [entries, setEntries] = useState<TeamEntry[]>(() =>
    parseEntriesFromText(t('sampleTeams'), 1)
  );
  const [inputMode, setInputMode] = useState<InputMode>('list');
  const [pasteText, setPasteText] = useState(() => t('sampleTeams'));
  const [newTeamName, setNewTeamName] = useState('');
  const [quickCount, setQuickCount] = useState(DEFAULT_QUICK_COUNT);
  const [leagueTitle, setLeagueTitle] = useState('');

  const [drawMode, setDrawMode] = useState<DrawMode>('equal');
  const [style, setStyle] = useState<DraftStyle>('snake');
  const [roundsCount, setRoundsCount] = useState(DEFAULT_ROUNDS);
  const [suspenseReveal, setSuspenseReveal] = useState(false);

  const [result, setResult] = useState<DraftResult | null>(null);
  const [revealedCount, setRevealedCount] = useState(0);
  const [resultTab, setResultTab] = useState<ResultTab>('firstRound');
  const [error, setError] = useState<string | null>(null);

  const activeEntries = useMemo(
    () => (inputMode === 'paste' ? parseEntriesFromText(pasteText, 1) : entries),
    [inputMode, pasteText, entries]
  );

  const totalWeight = useMemo(
    () => activeEntries.reduce((sum, entry) => sum + Math.max(0, entry.weight), 0),
    [activeEntries]
  );

  const teamPicksSummary = useMemo(() => {
    if (!result) return new Map<number, { picks: number[]; avg: string }>();
    const map = new Map<number, number[]>();
    for (const team of result.rankedTeams) {
      map.set(team.slot, []);
    }
    for (const round of result.rounds) {
      for (const pick of round.picks) {
        map.get(pick.team.slot)?.push(pick.overallPick);
      }
    }
    const summary = new Map<number, { picks: number[]; avg: string }>();
    map.forEach((picks, slot) => {
      const avg =
        picks.length > 0
          ? (picks.reduce((sum, num) => sum + num, 0) / picks.length).toFixed(2)
          : '0.00';
      summary.set(slot, { picks, avg });
    });
    return summary;
  }, [result]);

  const syncEntries = (updated: TeamEntry[]) => {
    setEntries(updated);
    setPasteText(serializeEntriesToText(updated, drawMode === 'lottery'));
    setError(null);
  };

  const handleInputModeChange = (nextMode: InputMode) => {
    if (nextMode === inputMode) return;
    if (nextMode === 'paste') {
      setPasteText(serializeEntriesToText(entries, drawMode === 'lottery'));
    } else {
      const parsed = parseEntriesFromText(pasteText, nextId);
      setNextId((id) => id + parsed.length + 1);
      setEntries(parsed);
    }
    setInputMode(nextMode);
  };

  const handleDrawModeChange = (nextDrawMode: DrawMode) => {
    setDrawMode(nextDrawMode);
    if (inputMode === 'paste') {
      const parsed = parseEntriesFromText(pasteText, nextId);
      setNextId((id) => id + parsed.length + 1);
      setEntries(parsed);
      setPasteText(serializeEntriesToText(parsed, nextDrawMode === 'lottery'));
    }
    if (nextDrawMode === 'lottery') {
      setInputMode('list');
    }
  };

  const handleLoadSample = () => {
    const sample = parseEntriesFromText(t('sampleTeams'), nextId);
    setNextId((id) => id + sample.length + 1);
    const withWeights =
      drawMode === 'lottery'
        ? sample.map((item, idx) => ({ ...item, weight: sample.length - idx }))
        : sample;
    syncEntries(withWeights);
  };

  const handleQuickFill = () => {
    const generated: TeamEntry[] = Array.from({ length: quickCount }, (_, index) => ({
      id: nextId + index,
      name: t('quickTeamName', { number: index + 1 }),
      weight: drawMode === 'lottery' ? quickCount - index : 1,
    }));
    setNextId((id) => id + quickCount + 1);
    syncEntries(generated);
  };

  const handleAddTeam = () => {
    const trimmed = newTeamName.trim();
    if (!trimmed) return;
    const updated = [...entries, { id: nextId, name: trimmed, weight: 1 }];
    setNextId((id) => id + 1);
    setNewTeamName('');
    syncEntries(updated);
  };

  const handleUpdateTeamName = (id: number, name: string) => {
    const updated = entries.map((entry) => (entry.id === id ? { ...entry, name } : entry));
    syncEntries(updated);
  };

  const handleUpdateTeamWeight = (id: number, raw: string) => {
    const cleaned = raw.replace(/[^\d]/g, '').slice(0, 5);
    const parsed = cleaned === '' ? 0 : Math.min(MAX_WEIGHT, Number(cleaned));
    const updated = entries.map((entry) =>
      entry.id === id ? { ...entry, weight: Number.isFinite(parsed) ? parsed : 0 } : entry
    );
    syncEntries(updated);
  };

  const handleRemoveTeam = (id: number) => {
    syncEntries(entries.filter((entry) => entry.id !== id));
  };

  const handleTieredWeights = () => {
    const base = inputMode === 'paste' ? parseEntriesFromText(pasteText, nextId) : entries;
    const count = base.length;
    const updated = base.map((entry, index) => ({
      ...entry,
      weight: Math.max(1, count - index),
    }));
    syncEntries(updated);
  };

  const handleEqualWeights = () => {
    const base = inputMode === 'paste' ? parseEntriesFromText(pasteText, nextId) : entries;
    const updated = base.map((entry) => ({ ...entry, weight: 1 }));
    syncEntries(updated);
  };

  const handleGenerate = () => {
    const cleaned = activeEntries
      .map((entry) => ({ ...entry, name: entry.name.trim() }))
      .filter((entry) => entry.name.length > 0);

    if (cleaned.length < MIN_TEAMS) {
      setError(t('errorNotEnough'));
      return;
    }
    if (cleaned.length > MAX_TEAMS) {
      setError(t('errorTooMany', { count: cleaned.length }));
      return;
    }

    if (drawMode === 'lottery') {
      const positiveCount = cleaned.filter((entry) => entry.weight > 0).length;
      if (positiveCount < MIN_TEAMS) {
        setError(t('errorInvalidWeights'));
        return;
      }
    }

    setError(null);

    const orderedRaw = drawMode === 'lottery' ? weightedLotteryDraw(cleaned) : shuffle(cleaned);
    const sumW = cleaned.reduce((sum, item) => sum + Math.max(0, item.weight), 0);

    const rankedTeams: RankedTeam[] = orderedRaw.map((item, index) => {
      const odds =
        drawMode === 'lottery' && sumW > 0
          ? (Math.max(0, item.weight) / sumW) * 100
          : 100 / orderedRaw.length;
      return {
        slot: index + 1,
        name: item.name,
        weight: drawMode === 'lottery' ? Math.max(0, item.weight) : 1,
        firstPickOdds: odds,
      };
    });

    const rounds = buildDraftBoard(rankedTeams, roundsCount, style);
    setResult({
      drawMode,
      style,
      roundsCount,
      rankedTeams,
      rounds,
    });
    setRevealedCount(suspenseReveal ? 0 : rankedTeams.length);
    setResultTab('firstRound');
  };

  const handleClear = () => {
    setEntries([]);
    setPasteText('');
    setLeagueTitle('');
    setResult(null);
    setRevealedCount(0);
    setError(null);
  };

  const styleLabel = (targetStyle: DraftStyle) => {
    if (targetStyle === 'snake') return t('styleSnake');
    if (targetStyle === '3rr') return t('style3rr');
    return t('styleLinear');
  };

  const isFullyRevealed = result ? revealedCount >= result.rankedTeams.length : false;
  const nextRevealSlot = result ? result.rankedTeams.length - revealedCount : 0;

  /** 判断第 slot 顺位（1..N）是否已揭示（从倒数第 1 名往状元签倒序揭晓） */
  const isSlotRevealed = (slot: number): boolean => {
    if (!result) return false;
    return slot > result.rankedTeams.length - revealedCount;
  };

  const getText = (): string => {
    if (!result) return '';
    const lines: string[] = [];
    if (leagueTitle.trim()) lines.push(leagueTitle.trim());
    lines.push(
      result.drawMode === 'lottery'
        ? t('summaryLottery', {
            teams: result.rankedTeams.length,
            rounds: result.roundsCount,
            style: styleLabel(result.style),
          })
        : t('summaryEqual', {
            teams: result.rankedTeams.length,
            rounds: result.roundsCount,
            style: styleLabel(result.style),
          }),
      '',
      `== ${t('txtFirstRoundHeader')} ==`
    );

    for (const team of result.rankedTeams) {
      const oddsPart =
        result.drawMode === 'lottery'
          ? ` (${t('lotteryWeightBadge', {
              weight: team.weight,
              pct: team.firstPickOdds.toFixed(2),
            })})`
          : '';
      lines.push(`${team.slot}. ${team.name}${oddsPart}`);
    }

    lines.push('', `== ${t('txtFullBoardHeader')} ==`);
    for (const round of result.rounds) {
      const dirArrow = round.reversed ? '←' : '→';
      lines.push(
        `${t('roundShort', { round: round.round })} (${dirArrow}): ${round.picks
          .map((pick) => `#${pick.overallPick} ${pick.team.name}`)
          .join(' | ')}`
      );
    }

    return lines.join('\n').trimEnd();
  };

  const getCsv = (): string => {
    if (!result) return '';
    const header = [
      t('csvRound'),
      t('csvPickInRound'),
      t('csvOverallPick'),
      t('csvTeam'),
      t('csvFirstRoundSlot'),
      t('csvLotteryWeight'),
      t('csvFirstPickOdds'),
    ]
      .map(csvCell)
      .join(',');

    const rows: string[] = [header];
    for (const round of result.rounds) {
      for (const pick of round.picks) {
        rows.push(
          [
            String(pick.round),
            String(pick.pickInRound),
            String(pick.overallPick),
            pick.team.name,
            String(pick.team.slot),
            String(pick.team.weight),
            pick.team.firstPickOdds.toFixed(2),
          ]
            .map(csvCell)
            .join(',')
        );
      }
    }
    return rows.join('\n');
  };

  return (
    <div className="card p-4 sm:p-6 bg-white min-w-0">
      <div className="flex flex-col lg:flex-row gap-8 min-w-0">
        {/* 左侧：队伍输入、乐透权重与选秀规则设置 */}
        <div className="lg:w-2/5 min-w-0 space-y-5">
          {/* 抽签模式切换 */}
          <div className="space-y-2 min-w-0">
            <OptionToggle
              label={t('drawModeLabel')}
              value={drawMode}
              onChange={handleDrawModeChange}
              options={[
                { value: 'equal', label: t('drawModeEqual') },
                { value: 'lottery', label: t('drawModeLottery') },
              ]}
            />
            <p dir="auto" className="text-sm text-neutral-500 break-words">
              {drawMode === 'equal' ? t('drawModeEqualHint') : t('drawModeLotteryHint')}
            </p>
          </div>

          {/* 队伍名单录入区 */}
          <div className="space-y-3 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-medium text-neutral-700">
                {t('teamsLabel')}{' '}
                <span className="text-neutral-500 font-normal">
                  ({t('teamCount', { count: activeEntries.length })})
                </span>
              </span>
              <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 text-xs">
                <button
                  type="button"
                  aria-pressed={inputMode === 'list'}
                  onClick={() => handleInputModeChange('list')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    inputMode === 'list'
                      ? 'bg-white text-primary-700 font-medium shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('editModeList')}
                </button>
                <button
                  type="button"
                  aria-pressed={inputMode === 'paste'}
                  onClick={() => handleInputModeChange('paste')}
                  className={`px-2.5 py-1 rounded-md transition-colors ${
                    inputMode === 'paste'
                      ? 'bg-white text-primary-700 font-medium shadow-sm'
                      : 'text-neutral-600 hover:text-neutral-900'
                  }`}
                >
                  {t('editModePaste')}
                </button>
              </div>
            </div>

            {inputMode === 'paste' ? (
              <textarea
                id={pasteId}
                dir="auto"
                value={pasteText}
                onChange={(event) => {
                  setPasteText(event.target.value);
                  setError(null);
                }}
                placeholder={t('pastePlaceholder')}
                className="input-field min-h-[200px] resize-y text-sm"
              />
            ) : (
              <div className="space-y-2.5 min-w-0">
                {drawMode === 'lottery' && entries.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary-100 bg-primary-50/50 px-3 py-2 text-xs">
                    <span dir="auto" className="font-medium text-primary-800 break-words">
                      {t('totalTicketsLabel', { total: totalWeight })}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={handleTieredWeights}
                        className="text-primary-700 hover:text-primary-900 underline underline-offset-2"
                      >
                        {t('presetTieredWeights')}
                      </button>
                      <button
                        type="button"
                        onClick={handleEqualWeights}
                        className="text-neutral-600 hover:text-neutral-900 underline underline-offset-2"
                      >
                        {t('presetEqualWeights')}
                      </button>
                    </div>
                  </div>
                )}

                <div className="max-h-[260px] overflow-y-auto space-y-1.5 pe-0.5">
                  {entries.map((entry, idx) => {
                    const oddsPct =
                      drawMode === 'lottery' && totalWeight > 0
                        ? ((Math.max(0, entry.weight) / totalWeight) * 100).toFixed(2)
                        : entries.length > 0
                          ? (100 / entries.length).toFixed(2)
                          : '0.00';

                    return (
                      <div
                        key={entry.id}
                        className="flex flex-wrap sm:flex-nowrap items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50/70 px-2.5 py-1.5 min-w-0"
                      >
                        <span
                          dir="ltr"
                          className="w-5 shrink-0 text-xs font-semibold tabular-nums text-neutral-400"
                        >
                          {idx + 1}.
                        </span>
                        <input
                          type="text"
                          dir="auto"
                          value={entry.name}
                          onChange={(event) => handleUpdateTeamName(entry.id, event.target.value)}
                          maxLength={60}
                          className="min-w-0 flex-1 rounded-md border border-neutral-200 bg-white px-2 py-1 text-sm text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                        />
                        {drawMode === 'lottery' && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              dir="ltr"
                              value={entry.weight === 0 ? '' : String(entry.weight)}
                              onChange={(event) =>
                                handleUpdateTeamWeight(entry.id, event.target.value)
                              }
                              aria-label={t('weightAria', { team: entry.name })}
                              className="w-16 rounded-md border border-neutral-200 bg-white px-2 py-1 text-center text-sm tabular-nums text-neutral-900 focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200"
                            />
                            <span
                              dir="ltr"
                              className="w-16 text-end text-xs font-medium tabular-nums text-primary-700"
                            >
                              {oddsPct}%
                            </span>
                          </div>
                        )}
                        <button
                          type="button"
                          onClick={() => handleRemoveTeam(entry.id)}
                          aria-label={t('removeTeamAria', { team: entry.name })}
                          className="shrink-0 rounded-md px-1.5 py-1 text-xs text-neutral-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                        >
                          ×
                        </button>
                      </div>
                    );
                  })}
                </div>

                {/* 添加单支队伍 */}
                <div className="flex gap-2 min-w-0">
                  <input
                    id={addTeamId}
                    type="text"
                    dir="auto"
                    value={newTeamName}
                    onChange={(event) => setNewTeamName(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') {
                        event.preventDefault();
                        handleAddTeam();
                      }
                    }}
                    placeholder={t('addTeamPlaceholder')}
                    maxLength={60}
                    className="input-field py-2 text-sm flex-1 min-w-0"
                  />
                  <button
                    type="button"
                    onClick={handleAddTeam}
                    className="btn btn-secondary text-sm py-2 px-3 shrink-0"
                  >
                    {t('addTeamButton')}
                  </button>
                </div>
              </div>
            )}

            {/* 快捷载入示例 & 按数量快速生成 */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <button
                type="button"
                onClick={handleLoadSample}
                className="text-sm text-primary-600 hover:text-primary-700 underline underline-offset-2"
              >
                {t('sampleButton')}
              </button>
            </div>

            <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 min-w-0">
              <div className="flex flex-wrap items-end gap-3">
                <NumberStepper
                  label={t('quickCountLabel')}
                  value={quickCount}
                  onChange={setQuickCount}
                  min={MIN_TEAMS}
                  max={MAX_TEAMS}
                />
                <button
                  type="button"
                  onClick={handleQuickFill}
                  className="btn btn-secondary text-sm py-2 px-3"
                >
                  {t('quickFillButton', { count: quickCount })}
                </button>
              </div>
            </div>
          </div>

          {/* 顺位模式（Snake / 3RR / Linear） */}
          <div className="space-y-2 min-w-0">
            <OptionToggle
              label={t('draftStyleLabel')}
              value={style}
              onChange={setStyle}
              options={[
                { value: 'snake', label: t('styleSnake') },
                { value: '3rr', label: t('style3rr') },
                { value: 'linear', label: t('styleLinear') },
              ]}
            />
            <p dir="auto" className="text-sm text-neutral-500 break-words">
              {style === 'snake'
                ? t('styleSnakeHint')
                : style === '3rr'
                  ? t('style3rrHint')
                  : t('styleLinearHint')}
            </p>
          </div>

          {/* 轮数 + 联赛名 */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 min-w-0">
            <NumberStepper
              label={t('roundsLabel')}
              value={roundsCount}
              onChange={setRoundsCount}
              min={MIN_ROUNDS}
              max={MAX_ROUNDS}
            />
            <div className="space-y-2 min-w-0">
              <label
                htmlFor={titleId}
                className="block text-sm font-medium text-neutral-700 break-words"
              >
                {t('leagueTitleLabel')}
              </label>
              <input
                id={titleId}
                type="text"
                dir="auto"
                value={leagueTitle}
                onChange={(event) => setLeagueTitle(event.target.value)}
                placeholder={t('leagueTitlePlaceholder')}
                maxLength={80}
                className="input-field py-2 text-sm"
              />
            </div>
          </div>

          {/* 悬念倒序揭示开关 */}
          <label
            htmlFor={suspenseId}
            className="flex items-start gap-2.5 rounded-lg border border-neutral-200 bg-neutral-50/80 px-3 py-2.5 cursor-pointer"
          >
            <input
              id={suspenseId}
              type="checkbox"
              checked={suspenseReveal}
              onChange={(event) => setSuspenseReveal(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500 shrink-0"
            />
            <span dir="auto" className="text-sm text-neutral-700 break-words">
              {t('revealSuspenseLabel')}
            </span>
          </label>

          {error && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 break-words"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button type="button" onClick={handleGenerate} className="btn btn-primary flex-1">
              {result ? t('regenerateButton') : t('generateButton')}
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn btn-secondary hover:text-red-600"
            >
              {t('clearButton')}
            </button>
          </div>
        </div>

        {/* 右侧：首轮顺位（支持倒序揭示状元签）与多轮完整选秀顺位表 */}
        <div className="lg:w-3/5 min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-lg font-medium text-neutral-900 min-w-0 break-words">
              {result && leagueTitle.trim() ? leagueTitle.trim() : t('resultsTitle')}
            </h2>
            {result && isFullyRevealed && (
              <ResultToolbar
                getText={getText}
                getCsv={getCsv}
                fileName="draft_order"
                labels={{
                  copy: t('copyButton'),
                  copied: t('copied'),
                  exportTxt: t('exportTxt'),
                  exportCsv: t('exportCsv'),
                }}
              />
            )}
          </div>

          <div aria-live="polite" className="space-y-2 min-w-0">
            {result && (
              <p dir="auto" className="text-sm text-neutral-600 break-words">
                {result.drawMode === 'lottery'
                  ? t('summaryLottery', {
                      teams: result.rankedTeams.length,
                      rounds: result.roundsCount,
                      style: styleLabel(result.style),
                    })
                  : t('summaryEqual', {
                      teams: result.rankedTeams.length,
                      rounds: result.roundsCount,
                      style: styleLabel(result.style),
                    })}
              </p>
            )}
          </div>

          {result ? (
            <div className="space-y-4 min-w-0">
              {/* 视图切换 + 倒序揭示控制栏 */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div
                  role="group"
                  className="inline-flex max-w-full flex-wrap rounded-lg border border-neutral-200 bg-neutral-50 p-1 gap-1"
                >
                  <button
                    type="button"
                    aria-pressed={resultTab === 'firstRound'}
                    onClick={() => setResultTab('firstRound')}
                    className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                      resultTab === 'firstRound'
                        ? 'bg-white text-primary-700 shadow-sm font-medium'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {t('tabFirstRound')}
                  </button>
                  <button
                    type="button"
                    aria-pressed={resultTab === 'fullBoard'}
                    onClick={() => setResultTab('fullBoard')}
                    className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                      resultTab === 'fullBoard'
                        ? 'bg-white text-primary-700 shadow-sm font-medium'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    {t('tabFullBoard', { rounds: result.roundsCount })}
                  </button>
                </div>

                {isFullyRevealed && (
                  <button
                    type="button"
                    onClick={() => {
                      setRevealedCount(0);
                      setResultTab('firstRound');
                    }}
                    className="text-xs font-medium text-primary-600 hover:text-primary-700 underline underline-offset-2"
                  >
                    {t('restartRevealButton')}
                  </button>
                )}
              </div>

              {/* 倒序揭示操作条 */}
              {!isFullyRevealed && (
                <div className="rounded-lg border border-primary-200 bg-primary-50/70 p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p dir="auto" className="text-sm font-semibold text-primary-900 break-words">
                      {t('revealProgress', {
                        revealed: revealedCount,
                        total: result.rankedTeams.length,
                      })}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedCount((count) => Math.min(result.rankedTeams.length, count + 1))
                      }
                      className="btn btn-primary text-sm py-2 px-4"
                    >
                      {t('revealNextButton', { pick: nextRevealSlot })}
                    </button>
                    <button
                      type="button"
                      onClick={() => setRevealedCount(result.rankedTeams.length)}
                      className="btn btn-secondary text-sm py-2 px-3"
                    >
                      {t('revealAllButton')}
                    </button>
                  </div>
                </div>
              )}

              {/* 视图 1：首轮顺位卡片列表 */}
              {resultTab === 'firstRound' && (
                <ol className="space-y-2 min-w-0">
                  {result.rankedTeams.map((team) => {
                    const revealed = isSlotRevealed(team.slot);
                    const isFirstPick = team.slot === 1;
                    const pickMeta = teamPicksSummary.get(team.slot);

                    return (
                      <li
                        key={team.slot}
                        className={`rounded-lg border px-3 sm:px-4 py-3 flex flex-wrap items-center justify-between gap-2 transition-colors ${
                          revealed && isFirstPick
                            ? 'border-amber-300 bg-amber-50/70'
                            : revealed
                              ? 'border-neutral-200 bg-white'
                              : 'border-dashed border-neutral-200 bg-neutral-50'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0 flex-1">
                          <span
                            dir="ltr"
                            className={`inline-flex h-8 min-w-[2.25rem] items-center justify-center rounded-full px-2 text-xs font-bold tabular-nums shrink-0 ${
                              revealed && isFirstPick
                                ? 'bg-amber-500 text-white'
                                : revealed
                                  ? 'bg-primary-100 text-primary-800'
                                  : 'bg-neutral-200 text-neutral-500'
                            }`}
                          >
                            {t('pickBadge', { pick: team.slot })}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2 min-w-0">
                              <span
                                dir="auto"
                                className={`text-sm sm:text-base font-semibold break-words ${
                                  revealed ? 'text-neutral-900' : 'text-neutral-400 italic'
                                }`}
                              >
                                {revealed ? team.name : t('hiddenSlot')}
                              </span>
                              {revealed && isFirstPick && (
                                <span className="rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-[11px] font-semibold text-amber-900">
                                  {t('firstPickCrown')}
                                </span>
                              )}
                            </div>

                            {revealed && pickMeta && (
                              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-neutral-500">
                                <span dir="ltr" className="tabular-nums break-all">
                                  {t('teamPicksLabel', {
                                    picks: pickMeta.picks.slice(0, 6).join(', ') +
                                      (pickMeta.picks.length > 6 ? ', …' : ''),
                                  })}
                                </span>
                                <span dir="ltr" className="tabular-nums font-medium text-neutral-700">
                                  {t('teamAvgPick', { avg: pickMeta.avg })}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>

                        {revealed && result.drawMode === 'lottery' && (
                          <span
                            dir="ltr"
                            className="shrink-0 rounded-md border border-primary-100 bg-primary-50 px-2 py-1 text-xs font-medium tabular-nums text-primary-800"
                          >
                            {t('lotteryWeightBadge', {
                              weight: team.weight,
                              pct: team.firstPickOdds.toFixed(2),
                            })}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}

              {/* 视图 2：多轮完整选秀顺位表 */}
              {resultTab === 'fullBoard' && (
                <div className="space-y-3 min-w-0">
                  {!isFullyRevealed ? (
                    <div className="rounded-lg border border-dashed border-neutral-300 bg-neutral-50 p-6 text-center space-y-3">
                      <p dir="auto" className="text-sm text-neutral-600 break-words">
                        {t('boardLockedHint', {
                          revealed: revealedCount,
                          total: result.rankedTeams.length,
                        })}
                      </p>
                      <button
                        type="button"
                        onClick={() => setRevealedCount(result.rankedTeams.length)}
                        className="btn btn-primary text-sm py-2 px-4"
                      >
                        {t('revealAllButton')}
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-lg border border-neutral-200 bg-white">
                      <table className="w-full text-xs sm:text-sm text-neutral-700">
                        <thead>
                          <tr className="border-b border-neutral-200 bg-neutral-50">
                            <th
                              scope="col"
                              className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                            >
                              {t('colRound')}
                            </th>
                            <th
                              scope="col"
                              className="px-2 py-2 text-center font-semibold text-neutral-700 whitespace-nowrap"
                            >
                              {t('colDirection')}
                            </th>
                            {result.rankedTeams.map((team) => (
                              <th
                                key={team.slot}
                                scope="col"
                                className="px-2.5 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap"
                              >
                                {t('colSlot', { number: team.slot })}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-neutral-100">
                          {result.rounds.map((round) => (
                            <tr
                              key={round.round}
                              className={
                                result.style === '3rr' && round.round === 3
                                  ? 'bg-primary-50/40'
                                  : undefined
                              }
                            >
                              <td className="px-2.5 py-2 font-semibold tabular-nums text-neutral-900 whitespace-nowrap">
                                <span dir="ltr">{t('roundShort', { round: round.round })}</span>
                              </td>
                              <td className="px-2 py-2 text-center whitespace-nowrap">
                                <span
                                  dir="ltr"
                                  title={round.reversed ? t('dirReverse') : t('dirForward')}
                                  className={`inline-block rounded px-1.5 py-0.5 text-xs font-semibold ${
                                    round.reversed
                                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                      : 'bg-neutral-100 text-neutral-600'
                                  }`}
                                >
                                  {round.reversed ? '←' : '→'}
                                </span>
                              </td>
                              {round.picks.map((pick) => (
                                <td
                                  key={pick.overallPick}
                                  className="px-2.5 py-2 align-top min-w-[96px]"
                                >
                                  <div
                                    dir="ltr"
                                    className="text-[11px] font-semibold tabular-nums text-neutral-400"
                                  >
                                    #{pick.overallPick}
                                  </div>
                                  <div
                                    dir="auto"
                                    className="font-medium text-neutral-900 break-words leading-snug"
                                  >
                                    {pick.team.name}
                                  </div>
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="min-h-[280px] rounded-lg border border-dashed border-neutral-200 bg-neutral-50 flex items-center justify-center p-6 text-center text-neutral-500">
              <p dir="auto" className="max-w-md text-sm break-words">
                {t('empty')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
