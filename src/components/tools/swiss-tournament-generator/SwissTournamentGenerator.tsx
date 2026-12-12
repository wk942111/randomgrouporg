'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { NameListInput } from '../shared/NameListInput';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { ResultToolbar } from '../shared/ResultToolbar';
import { copyText, csvCell } from '@/utils/download';
import { parseLines } from '@/utils/random';
import {
  MAX_PLAYERS,
  MAX_ROUNDS,
  MIN_PLAYERS,
  MIN_ROUNDS,
  SCORING_RULES,
  buildSwissShareUrl,
  computeStandings,
  countCompletedMatches,
  createTournament,
  decodeSwissShareToken,
  encodeSwissShareToken,
  formatPoints,
  generateNextRound,
  isRoundComplete,
  recommendedRounds,
  setMatchResult,
  swissShareHash,
  type MatchOutcome,
  type PairingMode,
  type ScoringSystem,
  type SwissTournamentState,
} from '@/utils/swissTournament';

export function SwissTournamentGenerator() {
  const t = useTranslations('tools.swissTournamentGenerator.ui');

  const [text, setText] = useState(() => t('samplePlayers'));
  const [totalRounds, setTotalRounds] = useState(3);
  const [roundsTouched, setRoundsTouched] = useState(false);
  const [scoring, setScoring] = useState<ScoringSystem>('chess');
  const [pairingMode, setPairingMode] = useState<PairingMode>('random');
  const [tournament, setTournament] = useState<SwissTournamentState | null>(null);
  const [activeRound, setActiveRound] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [shareCopied, setShareCopied] = useState(false);
  const [sharedLoaded, setSharedLoaded] = useState(false);
  const initializedFromHash = useRef(false);

  const names = useMemo(() => parseLines(text), [text]);
  const recRounds = useMemo(
    () => recommendedRounds(Math.max(MIN_PLAYERS, names.length)),
    [names.length]
  );

  // 自动跟随名单人数更新推荐轮次（用户手动修改轮次前）
  useEffect(() => {
    if (!roundsTouched && names.length >= MIN_PLAYERS && names.length <= MAX_PLAYERS) {
      setTotalRounds(recommendedRounds(names.length));
    }
  }, [names.length, roundsTouched]);

  // 启动时从隐私哈希恢复分享的赛事配置
  useEffect(() => {
    if (initializedFromHash.current) return;
    initializedFromHash.current = true;
    const token = swissShareHash.read();
    if (!token) return;
    const decoded = decodeSwissShareToken(token);
    if (!decoded) return;

    swissShareHash.remember(token);
    setText(decoded.players.join('\n'));
    setTotalRounds(decoded.totalRounds);
    setRoundsTouched(true);
    setScoring(decoded.scoring);
    setPairingMode(decoded.pairingMode);
    setSharedLoaded(true);
  }, []);

  const standings = useMemo(
    () => (tournament ? computeStandings(tournament) : []),
    [tournament]
  );

  const playerMap = useMemo(() => {
    const map = new Map<number, string>();
    if (tournament) {
      for (const p of tournament.players) map.set(p.id, p.name);
    }
    return map;
  }, [tournament]);

  const currentRoundObj = useMemo(() => {
    if (!tournament) return null;
    return (
      tournament.rounds.find((r) => r.round === activeRound) ??
      tournament.rounds[tournament.rounds.length - 1] ??
      null
    );
  }, [tournament, activeRound]);

  const latestRoundObj = tournament ? tournament.rounds[tournament.rounds.length - 1] : null;
  const latestProgress = latestRoundObj ? countCompletedMatches(latestRoundObj) : null;
  const latestComplete = latestRoundObj ? isRoundComplete(latestRoundObj) : false;
  const allRoundsDone = Boolean(
    tournament && tournament.rounds.length >= tournament.totalRounds && latestComplete
  );

  const validatePlayers = (): boolean => {
    if (names.length < MIN_PLAYERS) {
      setError(t('errorTooFew', { min: MIN_PLAYERS }));
      return false;
    }
    if (names.length > MAX_PLAYERS) {
      setError(t('errorTooMany', { max: MAX_PLAYERS, count: names.length }));
      return false;
    }
    setError(null);
    return true;
  };

  const handleStart = () => {
    if (!validatePlayers()) return;
    const created = createTournament(names, totalRounds, scoring, pairingMode);
    setTournament(created);
    setActiveRound(1);
    setSharedLoaded(false);
  };

  const handleReset = () => {
    setTournament(null);
    setActiveRound(1);
    setError(null);
  };

  const handleClear = () => {
    setText('');
    setTournament(null);
    setActiveRound(1);
    setRoundsTouched(false);
    setError(null);
    setSharedLoaded(false);
    swissShareHash.forget();
  };

  const handleSample = () => {
    setText(t('samplePlayers'));
    setRoundsTouched(false);
    setError(null);
    setSharedLoaded(false);
  };

  const handleShare = async () => {
    if (!validatePlayers()) return;
    const token = encodeSwissShareToken({
      players: names,
      totalRounds,
      scoring,
      pairingMode,
    });
    if (!token) return;
    swissShareHash.remember(token);
    const url = buildSwissShareUrl(token);
    const ok = await copyText(url);
    if (ok) {
      setShareCopied(true);
      window.setTimeout(() => setShareCopied(false), 2200);
    }
  };

  const handleMatchResult = (roundNum: number, matchId: string, outcome: MatchOutcome) => {
    setTournament((prev) => (prev ? setMatchResult(prev, roundNum, matchId, outcome) : prev));
  };

  const handleGenerateNextRound = () => {
    if (!tournament || !latestComplete || tournament.rounds.length >= tournament.totalRounds) {
      return;
    }
    const next = generateNextRound(tournament);
    setTournament(next);
    setActiveRound(next.rounds.length);
  };

  const formatOutcomeText = (outcome: MatchOutcome, ruleWin: number): string => {
    if (outcome === 'bye') return `${t('byeBadge')} (+${formatPoints(ruleWin)})`;
    if (outcome === 'home') return t('resultHomeWin');
    if (outcome === 'draw') return t('resultDraw');
    if (outcome === 'away') return t('resultAwayWin');
    return t('txtPending');
  };

  const getText = (): string => {
    if (!tournament) return '';
    const rule = SCORING_RULES[tournament.scoring];
    const lines: string[] = [
      t('txtTitle', { players: tournament.players.length, rounds: tournament.totalRounds }),
      '',
      `=== ${t('txtStandingsHeader')} ===`,
      ...standings.map(
        (s) =>
          `${s.rank}. ${s.name} — ${formatPoints(s.points)} ${t('colPoints')} (${s.wins}-${s.draws}-${s.losses}, ${t('colBuchholz')}: ${formatPoints(s.buchholz)})`
      ),
    ];

    for (const round of tournament.rounds) {
      lines.push('', `=== ${t('txtRoundHeader', { round: round.round })} ===`);
      for (const match of round.matches) {
        const homeName = playerMap.get(match.homeId) ?? '';
        if (match.awayId === null) {
          lines.push(
            `${t('boardLabel', { board: match.board })}: ${homeName} — ${formatOutcomeText('bye', rule.win)}`
          );
        } else {
          const awayName = playerMap.get(match.awayId) ?? '';
          lines.push(
            `${t('boardLabel', { board: match.board })}: ${homeName} ${t('vsLabel')} ${awayName} [${formatOutcomeText(match.result, rule.win)}]`
          );
        }
      }
    }

    return lines.join('\n');
  };

  const getCsv = (): string => {
    if (!tournament) return '';
    const rule = SCORING_RULES[tournament.scoring];
    const header = [
      t('csvSection'),
      t('csvRound'),
      t('csvBoard'),
      t('csvPlayerA'),
      t('csvPlayerB'),
      t('csvResult'),
      t('csvRecord'),
      t('csvBuchholz'),
    ]
      .map(csvCell)
      .join(',');

    const rows: string[] = [header];

    for (const s of standings) {
      rows.push(
        [
          t('txtStandingsHeader'),
          String(tournament.rounds.length),
          String(s.rank),
          s.name,
          '',
          formatPoints(s.points),
          `${s.wins}-${s.draws}-${s.losses}`,
          formatPoints(s.buchholz),
        ]
          .map(csvCell)
          .join(',')
      );
    }

    for (const round of tournament.rounds) {
      for (const match of round.matches) {
        const homeName = playerMap.get(match.homeId) ?? '';
        const awayName = match.awayId === null ? t('byeBadge') : (playerMap.get(match.awayId) ?? '');
        rows.push(
          [
            t('txtRoundHeader', { round: round.round }),
            String(round.round),
            String(match.board),
            homeName,
            awayName,
            formatOutcomeText(match.result, rule.win),
            '',
            '',
          ]
            .map(csvCell)
            .join(',')
        );
      }
    }

    return rows.join('\n');
  };

  const activeScoringRule = tournament ? SCORING_RULES[tournament.scoring] : SCORING_RULES[scoring];

  return (
    <div className="space-y-6 min-w-0">
      {/* 配置与名单输入区 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-w-0">
        <div className="lg:col-span-5 card p-4 sm:p-6 bg-white space-y-5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
            <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
              {t('setupHeading')}
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSample}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {t('sampleButton')}
              </button>
              <button
                type="button"
                onClick={handleClear}
                className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
              >
                {t('clearButton')}
              </button>
            </div>
          </div>

          {sharedLoaded && (
            <div
              role="status"
              dir="auto"
              className="rounded-lg border border-primary-200 bg-primary-50 px-3 py-2 text-xs sm:text-sm text-primary-800 break-words"
            >
              {t('sharedLoadedBanner')}
            </div>
          )}

          <NameListInput
            label={t('playersLabel')}
            value={text}
            onChange={(val) => {
              setText(val);
              if (error) setError(null);
            }}
            placeholder={t('playersPlaceholder')}
            countLabel={t('playerCount', { count: names.length })}
            minHeightClass="min-h-[190px]"
          />

          <NumberStepper
            label={t('roundsLabel')}
            value={totalRounds}
            onChange={(val) => {
              setTotalRounds(val);
              setRoundsTouched(true);
            }}
            min={MIN_ROUNDS}
            max={MAX_ROUNDS}
            hint={t('roundsHint', {
              count: Math.max(MIN_PLAYERS, Math.min(MAX_PLAYERS, names.length || MIN_PLAYERS)),
              recommended: recRounds,
            })}
          />

          <OptionToggle<ScoringSystem>
            label={t('scoringLabel')}
            value={scoring}
            onChange={setScoring}
            options={[
              { value: 'chess', label: t('scoringChess') },
              { value: 'soccer', label: t('scoringSoccer') },
            ]}
          />

          <OptionToggle<PairingMode>
            label={t('pairingLabel')}
            value={pairingMode}
            onChange={setPairingMode}
            options={[
              { value: 'random', label: t('pairingRandom') },
              { value: 'seeded', label: t('pairingSeeded') },
            ]}
          />

          {error && (
            <p
              role="alert"
              dir="auto"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 break-words"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={handleStart}
              className="btn btn-primary flex-1 min-w-[140px]"
            >
              {tournament ? t('restartButton') : t('startButton')}
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="btn btn-secondary text-sm px-3.5"
            >
              {shareCopied ? t('shareCopied') : t('shareButton')}
            </button>
          </div>
        </div>

        {/* 右侧：对阵交互与实时积分榜 */}
        <div className="lg:col-span-7 space-y-6 min-w-0">
          {!tournament ? (
            <div className="card p-6 sm:p-8 bg-white flex flex-col items-center justify-center text-center min-h-[340px] min-w-0">
              <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mb-4 font-bold text-lg">
                #1
              </div>
              <h3 dir="auto" className="text-lg font-semibold text-neutral-900 mb-2 break-words">
                {t('tournamentHeading')}
              </h3>
              <p dir="auto" className="text-sm sm:text-base text-neutral-600 max-w-md break-words">
                {t('emptyState')}
              </p>
            </div>
          ) : (
            <>
              {/* 赛事控制栏与导出 */}
              <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-3 min-w-0">
                  <div className="min-w-0 space-y-1">
                    <h2 dir="auto" className="text-lg font-bold text-neutral-900 break-words">
                      {t('tournamentHeading')}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-neutral-600">
                      <span className="inline-flex items-center rounded-full bg-primary-50 px-2.5 py-0.5 font-medium text-primary-700">
                        {t('roundProgress', {
                          current: tournament.rounds.length,
                          total: tournament.totalRounds,
                        })}
                      </span>
                      {latestProgress && (
                        <span className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 text-neutral-700">
                          {t('matchesProgress', {
                            completed: latestProgress.completed,
                            total: latestProgress.total,
                          })}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="btn btn-secondary text-xs sm:text-sm py-1.5 px-3"
                  >
                    {t('resetButton')}
                  </button>
                </div>

                <ResultToolbar
                  getText={getText}
                  getCsv={getCsv}
                  fileName="swiss_tournament"
                  labels={{
                    copy: t('copyButton'),
                    copied: t('copied'),
                    exportTxt: t('exportTxt'),
                    exportCsv: t('exportCsv'),
                  }}
                />

                {allRoundsDone && (
                  <div
                    role="status"
                    dir="auto"
                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-800 break-words"
                  >
                    {t('tournamentCompleteBanner', { total: tournament.totalRounds })}
                  </div>
                )}
              </div>

              {/* 轮次切换与当轮对阵卡 */}
              <div className="card p-4 sm:p-5 bg-white space-y-4 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                  <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
                    {t('roundHeading', { round: currentRoundObj?.round ?? 1 })}
                  </h3>
                  <div className="flex flex-wrap gap-1.5" role="tablist">
                    {tournament.rounds.map((r) => {
                      const isActive = r.round === currentRoundObj?.round;
                      return (
                        <button
                          key={r.round}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          onClick={() => setActiveRound(r.round)}
                          className={`rounded-lg px-2.5 py-1 text-xs sm:text-sm font-medium transition-colors ${
                            isActive
                              ? 'bg-primary-600 text-white shadow-sm'
                              : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                          }`}
                        >
                          {t('roundTab', { round: r.round })}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-3 min-w-0">
                  {currentRoundObj?.matches.map((match) => {
                    const homeName = playerMap.get(match.homeId) ?? '';
                    const awayName =
                      match.awayId === null ? null : (playerMap.get(match.awayId) ?? '');

                    if (awayName === null) {
                      return (
                        <div
                          key={match.id}
                          className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 flex flex-wrap items-center justify-between gap-2 min-w-0"
                        >
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span className="text-xs font-semibold text-neutral-500">
                              {t('boardLabel', { board: match.board })}
                            </span>
                            <span dir="auto" className="font-semibold text-neutral-900 break-words">
                              {homeName}
                            </span>
                          </div>
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
                            <span>{t('byeBadge')}</span>
                            <span dir="ltr">
                              {t('byeAutoWin', { points: formatPoints(activeScoringRule.win) })}
                            </span>
                          </span>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={match.id}
                        className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-3 space-y-2.5 min-w-0"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1.5 min-w-0">
                          <span className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                            {t('boardLabel', { board: match.board })}
                          </span>
                          <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-neutral-900 min-w-0">
                            <span
                              dir="auto"
                              className={`break-words ${
                                match.result === 'home' ? 'text-primary-700' : ''
                              }`}
                            >
                              {homeName}
                            </span>
                            <span className="text-xs font-normal text-neutral-400 px-0.5">
                              {t('vsLabel')}
                            </span>
                            <span
                              dir="auto"
                              className={`break-words ${
                                match.result === 'away' ? 'text-primary-700' : ''
                              }`}
                            >
                              {awayName}
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                          <button
                            type="button"
                            aria-pressed={match.result === 'home'}
                            onClick={() => handleMatchResult(match.round, match.id, 'home')}
                            className={`rounded-lg border px-2 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                              match.result === 'home'
                                ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                                : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/50'
                            }`}
                          >
                            {t('resultHomeWin')}
                          </button>
                          <button
                            type="button"
                            aria-pressed={match.result === 'draw'}
                            onClick={() => handleMatchResult(match.round, match.id, 'draw')}
                            className={`rounded-lg border px-2 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                              match.result === 'draw'
                                ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                                : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/50'
                            }`}
                          >
                            {t('resultDraw')}
                          </button>
                          <button
                            type="button"
                            aria-pressed={match.result === 'away'}
                            onClick={() => handleMatchResult(match.round, match.id, 'away')}
                            className={`rounded-lg border px-2 py-1.5 text-xs sm:text-sm font-medium transition-colors break-words ${
                              match.result === 'away'
                                ? 'border-primary-600 bg-primary-600 text-white shadow-sm'
                                : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300 hover:bg-primary-50/50'
                            }`}
                          >
                            {t('resultAwayWin')}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* 生成下一轮按钮与提示 */}
                {tournament.rounds.length < tournament.totalRounds && (
                  <div className="pt-2 border-t border-neutral-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 min-w-0">
                    {!latestComplete && latestProgress ? (
                      <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
                        {t('completeRoundHint', {
                          remaining: latestProgress.total - latestProgress.completed,
                          round: tournament.rounds.length,
                        })}
                      </p>
                    ) : (
                      <span className="hidden sm:inline" />
                    )}
                    <button
                      type="button"
                      disabled={!latestComplete}
                      onClick={handleGenerateNextRound}
                      className="btn btn-primary disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      {t('nextRoundButton', { round: tournament.rounds.length + 1 })}
                    </button>
                  </div>
                )}
              </div>

              {/* 实时积分榜（含 Buchholz 对手分） */}
              <div className="card p-4 sm:p-5 bg-white space-y-3 min-w-0">
                <h3 dir="auto" className="text-base sm:text-lg font-bold text-neutral-900 break-words">
                  {t('standingsHeading')}
                </h3>
                <div className="overflow-x-auto rounded-xl border border-neutral-200">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-neutral-200 bg-neutral-50">
                        <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('colRank')}
                        </th>
                        <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700">
                          {t('colPlayer')}
                        </th>
                        <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('colPoints')}
                        </th>
                        <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('colRecord')}
                        </th>
                        <th scope="col" className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap">
                          {t('colBuchholz')}
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {standings.map((row) => (
                        <tr
                          key={row.playerId}
                          className={row.rank === 1 && row.played > 0 ? 'bg-primary-50/40' : undefined}
                        >
                          <td
                            dir="ltr"
                            className="px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-600 tabular-nums whitespace-nowrap"
                          >
                            {row.rank}
                          </td>
                          <td
                            dir="auto"
                            className="px-2.5 sm:px-3 py-2 text-start font-medium text-neutral-900 break-words"
                          >
                            {row.name}
                          </td>
                          <td
                            dir="ltr"
                            className="px-2.5 sm:px-3 py-2 text-start font-bold text-primary-700 tabular-nums whitespace-nowrap"
                          >
                            {formatPoints(row.points)}
                          </td>
                          <td
                            dir="ltr"
                            className="px-2.5 sm:px-3 py-2 text-start text-neutral-700 tabular-nums whitespace-nowrap"
                          >
                            {`${row.wins}-${row.draws}-${row.losses}`}
                          </td>
                          <td
                            dir="ltr"
                            className="px-2.5 sm:px-3 py-2 text-start text-neutral-600 tabular-nums whitespace-nowrap"
                          >
                            {formatPoints(row.buchholz)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
