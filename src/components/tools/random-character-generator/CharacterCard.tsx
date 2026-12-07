'use client';

import { useTranslations } from 'next-intl';
import { CopyButton } from './CopyButton';
import { FIELDS, type Character, type Field } from './characters';

interface CharacterCardProps {
  character: Character;
  /** 返回字段的显示文本 */
  getText: (field: Field) => string;
  /** 整张卡片的纯文本，用于复制 */
  getCardText: () => string;
  /** 卡片底部的提示（如收藏已满） */
  notice?: string;
  isSaved: boolean;
  onToggleSave: () => void;
  onToggleLock: (field: Field) => void;
  onRerollField: (field: Field) => void;
  onRerollCard: () => void;
}

/** 文本较长的字段 */
const WIDE_FIELDS: Field[] = ['role', 'strengths', 'looks', 'goal', 'secret', 'prompt'];

/** 两列布局中独占一行的字段：长文本字段，以及没有相邻短字段可以并排的字段（避免留空） */
function getWideFields(rows: Field[]): Set<Field> {
  const wide = new Set(WIDE_FIELDS);
  for (let i = 0; i < rows.length; i++) {
    if (wide.has(rows[i])) continue;
    const next = rows[i + 1];
    if (next && !wide.has(next)) i++;
    else wide.add(rows[i]);
  }
  return wide;
}

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: 'w-4 h-4',
  'aria-hidden': true,
} as const;

function LockIcon({ isLocked }: { isLocked: boolean }) {
  return (
    <svg {...iconProps}>
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d={isLocked ? 'M8 11V8a4 4 0 0 1 8 0v3' : 'M8 11V7a4 4 0 0 1 7.5-2'} />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg {...iconProps}>
      <path d="M20 11a8 8 0 0 0-14.3-4L4 9" />
      <path d="M4 4v5h5" />
      <path d="M4 13a8 8 0 0 0 14.3 4L20 15" />
      <path d="M20 20v-5h-5" />
    </svg>
  );
}

/** 一张角色卡：每个字段都可以单独更换或锁定 */
export function CharacterCard({
  character,
  getText,
  getCardText,
  notice,
  isSaved,
  onToggleSave,
  onToggleLock,
  onRerollField,
  onRerollCard,
}: CharacterCardProps) {
  const t = useTranslations('tools.characterGenerator.ui');

  const renderControls = (field: Field) => {
    const isLocked = character.locks.includes(field);
    const fieldLabel = t(`fields.${field}`);
    const lockLabel = t('lockField', { field: fieldLabel });
    const rerollLabel = t('rerollField', { field: fieldLabel });
    const buttonClass =
      'w-9 h-9 inline-flex items-center justify-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500';
    return (
      <span className="flex shrink-0">
        <button
          type="button"
          onClick={() => onToggleLock(field)}
          aria-pressed={isLocked}
          aria-label={lockLabel}
          title={lockLabel}
          className={`${buttonClass} ${
            isLocked
              ? 'bg-primary-100 text-primary-700'
              : 'text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100'
          }`}
        >
          <LockIcon isLocked={isLocked} />
        </button>
        <button
          type="button"
          onClick={() => onRerollField(field)}
          disabled={isLocked}
          aria-label={rerollLabel}
          title={rerollLabel}
          className={`${buttonClass} text-neutral-400 enabled:hover:text-primary-700 enabled:hover:bg-primary-50 disabled:opacity-30`}
        >
          <RefreshIcon />
        </button>
      </span>
    );
  };

  const rows = FIELDS.filter((field) => field !== 'name' && character.values[field]?.length);
  const wideFields = getWideFields(rows);

  return (
    <article className="rounded-xl border border-neutral-200 bg-white p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className="inline-block rounded-full bg-primary-50 px-3 py-1 text-xs font-medium text-primary-700">
            {t(`themes.${character.theme}`)}
          </span>
          <h3 className="mt-2 text-2xl font-bold text-neutral-900 break-words" dir="auto">
            {getText('name')}
          </h3>
        </div>
        {renderControls('name')}
      </div>

      <dl className="mt-3 grid sm:grid-cols-2 sm:gap-x-5">
        {rows.map((field) => (
          <div
            key={field}
            className={`min-w-0 border-t border-neutral-100 py-2 ${
              wideFields.has(field) ? 'sm:col-span-2' : ''
            }`}
          >
            <dt className="text-xs font-medium text-neutral-500">{t(`fields.${field}`)}</dt>
            <dd className="flex items-start justify-between gap-2">
              <span
                dir="auto"
                className={`min-w-0 flex-1 pt-1 break-words ${
                  field === 'prompt' ? 'font-medium text-primary-800' : 'text-neutral-900'
                }`}
              >
                {getText(field)}
              </span>
              {renderControls(field)}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-3 flex flex-wrap gap-2 border-t border-neutral-100 pt-4">
        <button type="button" onClick={onRerollCard} className="btn btn-secondary text-sm py-2 px-4">
          {t('rerollCard')}
        </button>
        <CopyButton getText={getCardText} label={t('copyCard')} copiedLabel={t('copied')} />
        <button
          type="button"
          onClick={onToggleSave}
          aria-pressed={isSaved}
          className={`btn btn-secondary text-sm py-2 px-4 ${isSaved ? 'text-primary-700' : ''}`}
        >
          <span aria-hidden="true" className="me-1">
            {isSaved ? '★' : '☆'}
          </span>
          {isSaved ? t('saved') : t('saveCard')}
        </button>
      </div>
      {notice && (
        <p className="mt-3 rounded-lg bg-primary-50 border border-primary-200 px-4 py-3 text-sm text-primary-700">
          {notice}
        </p>
      )}
    </article>
  );
}
