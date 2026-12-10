'use client';

import { useId } from 'react';
import { useTranslations } from 'next-intl';
import { NumberStepper } from '../shared/NumberStepper';
import { OptionToggle } from '../shared/OptionToggle';
import { MAX_MODIFIER, MIN_MODIFIER, ROLL_MODES } from '../dice-roller/diceUtils';
import { CHECK_KINDS, type CheckConfig } from './d20Rules';

const MAX_TARGET = 99;

interface CheckControlsProps {
  config: CheckConfig;
  isRolling: boolean;
  onChange: (config: CheckConfig) => void;
  onRoll: () => void;
}

/** “d20 检定”标签页：攻击或检定/豁免，支持优势、劣势、修正值和目标值 */
export function CheckControls({ config, isRolling, onChange, onRoll }: CheckControlsProps) {
  const t = useTranslations('tools.dndDiceRoller.ui');
  const targetId = useId();

  const handleTarget = (raw: string) => {
    const value = Math.floor(Number(raw));
    onChange({ ...config, target: raw === '' || !(value >= 1) ? null : Math.min(MAX_TARGET, value) });
  };

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onRoll();
      }}
    >
      <button type="submit" disabled={isRolling} className="btn btn-primary w-full disabled:opacity-60">
        {isRolling ? t('rolling') : t('checkButton')}
      </button>
      <OptionToggle
        label={t('modeLabel')}
        value={config.mode}
        options={ROLL_MODES.map((value) => ({ value, label: t(`modes.${value}`) }))}
        onChange={(mode) => onChange({ ...config, mode })}
      />
      <OptionToggle
        label={t('checkKindLabel')}
        value={config.kind}
        options={CHECK_KINDS.map((value) => ({ value, label: t(`checkKinds.${value}`) }))}
        onChange={(kind) => onChange({ ...config, kind })}
      />
      <div className="flex flex-wrap gap-4">
        <NumberStepper
          label={t('modifierLabel')}
          value={config.modifier}
          onChange={(modifier) => onChange({ ...config, modifier: Math.trunc(modifier) })}
          min={MIN_MODIFIER}
          max={MAX_MODIFIER}
        />
        <div className="min-w-0 space-y-2">
          <label htmlFor={targetId} className="block text-sm font-medium text-neutral-700 break-words">
            {t(config.kind === 'attack' ? 'acLabel' : 'dcLabel')}
          </label>
          <input
            id={targetId}
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_TARGET}
            value={config.target ?? ''}
            onChange={(event) => handleTarget(event.target.value)}
            placeholder="15"
            className="w-24 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-center outline-none focus:border-primary-500 focus:bg-primary-50 placeholder:text-neutral-300"
          />
        </div>
      </div>
      <p dir="auto" className="text-sm text-neutral-500">{t(`kindHints.${config.kind}`)}</p>
    </form>
  );
}
