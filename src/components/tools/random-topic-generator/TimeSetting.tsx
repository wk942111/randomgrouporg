'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';

const PRESET_SECONDS = [30, 60, 120, 180, 300];
const MAX_MINUTES = 60;

interface TimeSettingProps {
  label: string;
  /** 当前时长（秒） */
  value: number;
  onChange: (seconds: number) => void;
  /** 是否提供“不需要”选项（准备时间可以为 0） */
  allowNone?: boolean;
}

/** 时长选择：预设按钮 + 自定义分秒 */
export function TimeSetting({ label, value, onChange, allowNone = false }: TimeSettingProps) {
  const t = useTranslations('tools.topicGenerator.ui');
  const [isCustom, setIsCustom] = useState(false);

  const minutes = Math.floor(value / 60);
  const seconds = value % 60;
  const presets = allowNone ? [0, ...PRESET_SECONDS] : PRESET_SECONDS;
  const presetLabel = (preset: number) => {
    if (preset === 0) return t('timeNone');
    return preset < 60 ? t('secondsShort', { count: preset }) : t('minutesShort', { count: preset / 60 });
  };

  return (
    <div className="space-y-3">
      <OptionToggle
        label={label}
        value={isCustom ? 'custom' : String(value)}
        options={[
          ...presets.map((preset) => ({ value: String(preset), label: presetLabel(preset) })),
          { value: 'custom', label: t('timeCustom') },
        ]}
        onChange={(next) => {
          setIsCustom(next === 'custom');
          if (next !== 'custom') onChange(Number(next));
        }}
      />
      {isCustom && (
        <div className="flex flex-wrap gap-4">
          <NumberStepper
            label={t('minutesLabel')}
            value={minutes}
            min={0}
            max={MAX_MINUTES}
            onChange={(next) => onChange(Math.floor(next) * 60 + seconds)}
          />
          <NumberStepper
            label={t('secondsLabel')}
            value={seconds}
            min={0}
            max={59}
            onChange={(next) => onChange(minutes * 60 + Math.floor(next))}
          />
        </div>
      )}
    </div>
  );
}
