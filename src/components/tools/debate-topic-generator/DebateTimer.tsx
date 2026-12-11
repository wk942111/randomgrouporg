'use client';

import { useTranslations } from 'next-intl';
import { formatTime, getTimerColor } from '../classroom-timer/timerUtils';
import type { useRoundTimer } from '../pictionary-word-generator/useRoundTimer';

const PRESET_MINUTES = [1, 2, 3, 5] as const;

interface DebateTimerProps {
  timer: ReturnType<typeof useRoundTimer>;
  isFullscreen: boolean;
}

/** 内置辩论倒计时器：支持 1 / 2 / 3 / 5 分钟一键切换、开始/暂停/重置与声音提示 */
export function DebateTimer({ timer, isFullscreen }: DebateTimerProps) {
  const t = useTranslations('tools.debateTopicGenerator.ui');

  const isTimeUp = timer.status === 'finished';
  const fraction =
    timer.durationMs > 0
      ? Math.min(1, Math.max(0, timer.remainingMs / timer.durationMs))
      : 0;
  const color = getTimerColor(isTimeUp ? 0 : fraction);
  const currentMinutes = Math.round(timer.durationMs / 60000);

  return (
    <div
      className={`flex min-w-0 flex-col justify-between gap-4 rounded-2xl border-2 p-4 sm:p-5 lg:col-span-2 ${
        isTimeUp ? 'border-red-500 bg-red-50' : 'border-neutral-200 bg-white'
      }`}
    >
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-neutral-800">{t('timerTitle')}</p>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('timerPresetsLabel')}>
            {PRESET_MINUTES.map((minutes) => {
              const isSelected = currentMinutes === minutes;
              return (
                <button
                  key={minutes}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => timer.reset(minutes * 60 * 1000)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    isSelected
                      ? 'border-primary-600 bg-primary-600 text-white'
                      : 'border-neutral-200 bg-neutral-50 text-neutral-700 hover:border-primary-300'
                  }`}
                >
                  {t('minutesShort', { count: minutes })}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-col items-center justify-center gap-3 py-1 text-center">
        <p
          role="timer"
          aria-label={t('timeLeftLabel')}
          dir="ltr"
          className={`font-bold leading-none tabular-nums ${
            isFullscreen ? 'text-6xl sm:text-7xl xl:text-8xl' : 'text-5xl sm:text-6xl'
          } ${color.textClass}`}
        >
          {formatTime(timer.remainingMs)}
        </p>

        <div className="w-full h-2 rounded-full bg-neutral-200/80 overflow-hidden" aria-hidden="true">
          <div
            className="h-full rounded-full transition-[width] duration-200"
            style={{ width: `${fraction * 100}%`, backgroundColor: color.stroke }}
          />
        </div>

        <p role="status" className="min-h-[1.5rem] text-sm font-bold text-red-600">
          {isTimeUp ? t('timesUp') : ''}
        </p>

        <div className="flex flex-wrap justify-center gap-2">
          {timer.status === 'running' ? (
            <button
              type="button"
              onClick={timer.pause}
              className="btn btn-primary text-sm py-2 px-4"
            >
              {t('pauseButton')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (isTimeUp) timer.reset();
                else timer.start();
              }}
              className="btn btn-primary text-sm py-2 px-4"
            >
              {timer.status === 'paused'
                ? t('resumeButton')
                : isTimeUp
                  ? t('restartButton')
                  : t('startButton')}
            </button>
          )}
          <button
            type="button"
            onClick={() => timer.reset()}
            disabled={timer.status === 'idle'}
            className="btn btn-secondary text-sm py-2 px-4 disabled:opacity-40"
          >
            {t('resetButton')}
          </button>
        </div>
      </div>

      <label className="flex items-center justify-center gap-2 text-xs sm:text-sm text-neutral-600 cursor-pointer pt-1 border-t border-neutral-100">
        <input
          type="checkbox"
          checked={timer.isSoundOn}
          onChange={(event) => timer.setSound(event.target.checked)}
          className="h-4 w-4 rounded border-neutral-300 accent-primary-600"
        />
        <span>{t('soundLabel')}</span>
      </label>
    </div>
  );
}
