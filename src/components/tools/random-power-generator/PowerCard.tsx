'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { IconButton } from '@/components/tools/team-name-generator/NameActions';
import { copyText } from '@/utils/download';
import { MAX_LEVEL, type DrawnPower, type PowerText } from './powers';

interface PowerCardProps {
  card: DrawnPower;
  power: PowerText;
  /** 弱点文字；不传则不显示 */
  limit?: string;
  isLevelShown: boolean;
  /** 整张卡片的纯文本，用于复制 */
  text: string;
  isSaved: boolean;
  /** 所选类型里是否还有能换的能力 */
  canReroll: boolean;
  onToggleLock: () => void;
  onReroll: () => void;
  onRerollLimit: () => void;
  onToggleSave: () => void;
}

/** 一张能力卡：锁定、更换、复制、收藏，弱点可以单独更换 */
export function PowerCard({
  card,
  power,
  limit,
  isLevelShown,
  text,
  isSaved,
  canReroll,
  onToggleLock,
  onReroll,
  onRerollLimit,
  onToggleSave,
}: PowerCardProps) {
  const t = useTranslations('tools.powerGenerator.ui');
  const levels = t.raw('levels') as string[];
  const { name } = power;
  const [isCopied, setIsCopied] = useState(false);
  const timerRef = useRef<number>();

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = async () => {
    setIsCopied(await copyText(text));
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <li
      className={`min-w-0 flex flex-col rounded-xl border p-4 ${
        card.isLocked ? 'border-primary-300 bg-primary-50' : 'border-neutral-200'
      }`}
    >
      {card.player !== undefined && (
        <p className="mb-2 text-lg font-bold text-primary-700 break-words" dir="auto">
          {card.player}
        </p>
      )}
      <p className="text-xs font-medium text-neutral-500">{t(`types.${card.power.group}`)}</p>
      <h3 className="mt-1 text-xl font-semibold text-neutral-900 break-words" dir="auto">
        {name}
      </h3>
      <p className="mt-1 text-neutral-700 break-words" dir="auto">
        {power.text}
      </p>

      {isLevelShown && (
        <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <span className="font-medium text-neutral-900">{t('levelLabel')}</span>
          <span className="flex gap-1" aria-hidden>
            {Array.from({ length: MAX_LEVEL }, (_, index) => (
              <span
                key={index}
                className={`h-2 w-4 rounded-full ${
                  index < card.level ? 'bg-primary-600' : 'bg-neutral-200'
                }`}
              />
            ))}
          </span>
          <span className="text-neutral-700" dir="auto">
            {t('levelValue', { level: card.level, name: levels[card.level - 1] })}
          </span>
        </div>
      )}

      {limit !== undefined && (
        <div className="mt-3 flex items-start gap-1 text-sm">
          <div className="min-w-0 flex-1">
            <p className="font-medium text-neutral-900">{t('limitLabel')}</p>
            <p className="text-neutral-700 break-words" dir="auto">
              {limit}
            </p>
          </div>
          <IconButton
            icon="refresh"
            label={t('rerollLimit', { name })}
            onClick={onRerollLimit}
            disabled={card.isLocked}
          />
        </div>
      )}

      <div className="mt-auto pt-3 flex items-center gap-1">
        <IconButton
          icon={card.isLocked ? 'lock' : 'unlock'}
          label={t('lockPower', { name })}
          onClick={onToggleLock}
          isPressed={card.isLocked}
        />
        <IconButton
          icon="refresh"
          label={t('rerollPower', { name })}
          onClick={onReroll}
          disabled={card.isLocked || !canReroll}
        />
        <IconButton
          icon={isCopied ? 'check' : 'copy'}
          label={isCopied ? t('copied') : t('copyPower', { name })}
          onClick={handleCopy}
        />
        <IconButton
          icon="star"
          label={t('savePower', { name })}
          onClick={onToggleSave}
          isPressed={isSaved}
          isFilled={isSaved}
        />
      </div>
    </li>
  );
}
