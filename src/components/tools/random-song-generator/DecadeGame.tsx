'use client';

import { useTranslations } from 'next-intl';
import { SongTitle } from './SongTitle';
import { DECADES, decadeOf, youtubeSearchUrl, type Song } from './songs';

export const EXACT_POINTS = 2;
export const CLOSE_POINTS = 1;

export interface GameState {
  songs: Song[];
  /** 每题选择的年代，长度即已答题数 */
  answers: number[];
  /** 当前题号；等于 songs.length 时显示总结 */
  index: number;
}

function pointsFor(song: Song, answer: number): number {
  const distance = Math.abs(decadeOf(song) - answer);
  if (distance === 0) return EXACT_POINTS;
  return distance === 10 ? CLOSE_POINTS : 0;
}

interface DecadeGameProps {
  game: GameState | null;
  onChange: (game: GameState) => void;
}

/** “猜年代”：先看歌名和歌手，选年代后揭晓并计分 */
export function DecadeGame({ game, onChange }: DecadeGameProps) {
  const t = useTranslations('tools.songGenerator.ui');

  if (!game) {
    return (
      <div className="min-h-[420px] bg-neutral-50 rounded-lg p-6 flex flex-col items-center justify-center gap-3 text-center">
        <p dir="auto" className="text-neutral-700 text-center">
          {t('guessIntro')}
        </p>
        <p dir="auto" className="text-sm text-neutral-500 text-center">
          {t('guessRules', { exact: EXACT_POINTS, close: CLOSE_POINTS })}
        </p>
      </div>
    );
  }

  const { songs, answers, index } = game;
  const score = answers.reduce((sum, answer, i) => sum + pointsFor(songs[i], answer), 0);
  const max = songs.length * EXACT_POINTS;

  if (index >= songs.length) {
    const ratio = score / max;
    const verdict = ratio >= 0.75 ? 'guessHigh' : ratio >= 0.4 ? 'guessMid' : 'guessLow';
    return (
      <div className="min-h-[420px] bg-neutral-50 rounded-lg p-4 sm:p-6 space-y-4" aria-live="polite">
        <p dir="auto" className="text-center text-2xl font-semibold text-neutral-900">
          {t('guessFinal', { score, max })}
        </p>
        <p dir="auto" className="text-center text-neutral-600">
          {t(verdict)}
        </p>
        <ol className="divide-y divide-neutral-100 rounded-lg bg-white px-4">
          {songs.map((song, i) => {
            const points = pointsFor(song, answers[i]);
            return (
              <li key={song.id} className="flex items-center justify-between gap-3 py-2 text-sm text-neutral-700">
                <span className="min-w-0 break-words">
                  <bdi>{song.title}</bdi> – <bdi>{song.artist}</bdi> <bdi>({song.year})</bdi>
                </span>
                <bdi className={`shrink-0 font-medium ${points > 0 ? 'text-primary-700' : 'text-neutral-400'}`}>
                  +{points}
                </bdi>
              </li>
            );
          })}
        </ol>
      </div>
    );
  }

  const song = songs[index];
  const answer = answers[index] as number | undefined;
  const isAnswered = answer !== undefined;
  const points = isAnswered ? pointsFor(song, answer) : 0;

  const optionClass = (decade: number) => {
    if (!isAnswered) return 'bg-white border-neutral-200 text-neutral-800 hover:border-primary-400';
    if (decade === decadeOf(song)) return 'bg-primary-600 border-primary-600 text-white';
    if (decade === answer) return 'bg-red-50 border-red-300 text-red-700';
    return 'bg-white border-neutral-200 text-neutral-400';
  };

  return (
    <div className="min-h-[420px] bg-neutral-50 rounded-lg p-4 sm:p-6 flex flex-col gap-4">
      <div className="flex flex-wrap justify-between gap-2 text-sm font-medium text-neutral-600">
        <bdi>{t('guessRound', { round: index + 1, total: songs.length })}</bdi>
        <bdi>{t('guessScore', { score })}</bdi>
      </div>

      <div className="min-h-[130px] flex flex-col justify-center" aria-live="polite">
        <SongTitle song={song} isLarge />
      </div>

      <fieldset>
        <legend className="mb-2 w-full text-center text-sm font-medium text-neutral-700">{t('guessQuestion')}</legend>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {DECADES.map((decade) => (
            <button
              key={decade}
              type="button"
              disabled={isAnswered}
              aria-pressed={answer === decade}
              onClick={() => onChange({ ...game, answers: [...answers, decade] })}
              className={`rounded-lg border px-2 py-2.5 text-sm font-medium ${optionClass(decade)}`}
            >
              {t('decade', { decade: String(decade) })}
            </button>
          ))}
        </div>
      </fieldset>

      {/* 预留高度，揭晓答案时按钮不跳动 */}
      <div className="min-h-[112px] flex flex-col items-center justify-center gap-3 text-center" aria-live="polite">
        {isAnswered && (
          <>
            <p dir="auto" className="text-center text-neutral-800">
              <span className="font-semibold">
                {points === EXACT_POINTS ? t('guessExact') : points === CLOSE_POINTS ? t('guessClose') : t('guessWrong')}
              </span>{' '}
              {t('guessAnswer', { year: String(song.year) })} <bdi className="font-medium text-primary-700">+{points}</bdi>
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => onChange({ ...game, index: index + 1 })}
                className="btn btn-primary text-sm py-2 px-4"
              >
                {index + 1 < songs.length ? t('guessNext') : t('guessFinish')}
              </button>
              <a
                href={youtubeSearchUrl(song)}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className="btn btn-secondary text-sm py-2 px-4"
              >
                {t('youtube')}
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
