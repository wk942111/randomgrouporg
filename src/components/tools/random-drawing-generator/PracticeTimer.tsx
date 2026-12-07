'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { formatTime, getTimerColor } from '../classroom-timer/timerUtils';
import type { useRoundTimer } from '../pictionary-word-generator/useRoundTimer';
import { OptionToggle } from '../shared/OptionToggle';

type TimerOption = '30' | '60' | '120' | '300' | '600' | '0';

const TIMER_OPTIONS: TimerOption[] = ['30', '60', '120', '300', '600', '0'];

interface PracticeTimerProps {
  timer: ReturnType<typeof useRoundTimer>;
}

/** 练习计时：选择时长、开始/暂停/重置，提示音默认关闭 */
export function PracticeTimer({ timer }: PracticeTimerProps) {
  const t = useTranslations('tools.drawingGenerator.ui');
  // 共用的计时 hook 默认开启声音，这里单独记录开关，并在开始计时前同步过去
  const [isSoundOn, setIsSoundOn] = useState(false);

  const isTimerOn = timer.durationMs > 0;
  const isTimeUp = timer.status === 'finished';
  const fraction = isTimerOn ? Math.min(1, Math.max(0, timer.remainingMs / timer.durationMs)) : 0;
  const color = getTimerColor(isTimeUp ? 0 : fraction);

  const optionLabel = (value: TimerOption) => {
    const seconds = Number(value);
    if (seconds === 0) return t('timerOff');
    return seconds < 60
      ? t('timerSeconds', { count: seconds })
      : t('timerMinutes', { count: seconds / 60 });
  };

  const handleStart = () => {
    timer.setSound(isSoundOn);
    timer.start();
  };

  const handleSound = (on: boolean) => {
    setIsSoundOn(on);
    timer.setSound(on);
  };

  return (
    <div className="space-y-3">
      <OptionToggle
        label={t('timerLabel')}
        value={String(timer.durationMs / 1000) as TimerOption}
        options={TIMER_OPTIONS.map((value) => ({ value, label: optionLabel(value) }))}
        onChange={(next) => timer.reset(Number(next) * 1000)}
      />
      {isTimerOn && (
        <div
          className={`rounded-xl border p-4 space-y-3 ${
            isTimeUp ? 'border-red-500 bg-red-50' : 'border-neutral-200 bg-white'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span
              role="timer"
              aria-label={t('timeLeftLabel')}
              dir="ltr"
              className={`text-4xl font-bold tabular-nums ${color.textClass}`}
            >
              {formatTime(timer.remainingMs)}
            </span>
            <div className="flex flex-wrap gap-2">
              {timer.status === 'running' ? (
                <button
                  type="button"
                  onClick={timer.pause}
                  className="btn btn-secondary text-sm py-2 px-4"
                >
                  {t('pauseButton')}
                </button>
              ) : (
                !isTimeUp && (
                  <button
                    type="button"
                    onClick={handleStart}
                    className="btn btn-secondary text-sm py-2 px-4"
                  >
                    {timer.status === 'paused' ? t('resumeButton') : t('startButton')}
                  </button>
                )
              )}
              {timer.status !== 'idle' && (
                <button
                  type="button"
                  onClick={() => timer.reset()}
                  className="btn btn-secondary text-sm py-2 px-4"
                >
                  {t('resetButton')}
                </button>
              )}
            </div>
          </div>
          <div className="h-2 rounded-full bg-neutral-100 overflow-hidden" aria-hidden="true">
            <div
              className="h-full rounded-full"
              style={{ width: `${fraction * 100}%`, backgroundColor: color.stroke }}
            />
          </div>
          <p role="status" className={isTimeUp ? 'font-bold text-red-600' : 'sr-only'}>
            {isTimeUp ? t('timesUp') : ''}
          </p>
          <label className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={isSoundOn}
              onChange={(event) => handleSound(event.target.checked)}
              className="h-4 w-4 rounded border-neutral-300 accent-primary-600"
            />
            <span>{t('soundLabel')}</span>
          </label>
        </div>
      )}
    </div>
  );
}
