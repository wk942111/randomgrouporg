'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText } from '@/utils/download';
import {
  formatGravity,
  type BreathabilityId,
  type PlanetLockField,
  type PlanetProfile,
} from './planetEngine';
import { PlanetSvg } from './PlanetSvg';

interface PlanetCardProps {
  planet: PlanetProfile;
  landmarkText: string;
  ecologyText: string;
  hookText: string;
  getMarkdown: () => string;
  isSaved: boolean;
  notice?: string;
  onToggleSave: () => void;
  onToggleLock: (field: PlanetLockField) => void;
  onRerollField: (field: PlanetLockField) => void;
  onRerollCard: () => void;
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

const BREATHABILITY_BADGE: Record<BreathabilityId, string> = {
  breathable: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  filterMask: 'bg-sky-50 text-sky-700 border-sky-200',
  respirator: 'bg-amber-50 text-amber-800 border-amber-200',
  sealedSuit: 'bg-orange-50 text-orange-800 border-orange-200',
  hostile: 'bg-rose-50 text-rose-700 border-rose-200',
};

export function PlanetCard({
  planet,
  landmarkText,
  ecologyText,
  hookText,
  getMarkdown,
  isSaved,
  notice,
  onToggleSave,
  onToggleLock,
  onRerollField,
  onRerollCard,
}: PlanetCardProps) {
  const t = useTranslations('tools.planetGenerator.ui');
  const [isCopied, setIsCopied] = useState(false);

  const handleCopyMarkdown = async () => {
    setIsCopied(await copyText(getMarkdown()));
    window.setTimeout(() => setIsCopied(false), 2000);
  };

  const renderFieldControls = (field: PlanetLockField) => {
    const isLocked = planet.locks.includes(field);
    const fieldLabel = t(`fields.${field}`);
    const lockLabel = t('lockField', { field: fieldLabel });
    const rerollLabel = t('rerollField', { field: fieldLabel });
    const btnClass =
      'w-8 h-8 inline-flex items-center justify-center rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500';

    return (
      <span className="flex shrink-0 items-center">
        <button
          type="button"
          onClick={() => onToggleLock(field)}
          aria-pressed={isLocked}
          aria-label={lockLabel}
          title={lockLabel}
          className={`${btnClass} ${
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
          className={`${btnClass} text-neutral-400 enabled:hover:text-primary-700 enabled:hover:bg-primary-50 disabled:opacity-30`}
        >
          <RefreshIcon />
        </button>
      </span>
    );
  };

  const typeLabel = t(`types.${planet.type}`);
  const starLabel = t(`stars.${planet.star}`);
  const atmosphereLabel = t(`atmospheres.${planet.atmosphere}`);
  const breathabilityLabel = t(`breathability.${planet.breathability}`);
  const ringLabel = t(`rings.${planet.ring}`);
  const moonsText =
    planet.moons === 0
      ? t('moonsZero')
      : planet.moons === 1
        ? t('moonsOne')
        : t('moonsMany', { count: planet.moons });

  return (
    <article className="min-w-0 rounded-xl border border-neutral-200 bg-white p-4 sm:p-5">
      {/* 头部：程序化 SVG 星球 + 名称与类型徽章 */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <div className="flex flex-col min-[380px]:flex-row items-start min-[380px]:items-center gap-3 sm:gap-4 min-w-0 flex-1 w-full">
          <PlanetSvg
            planet={planet}
            label={t('planetVisualLabel', { name: planet.name, type: typeLabel })}
          />
          <div className="min-w-0 w-full flex-1 space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 border border-primary-200 px-2.5 py-0.5 text-xs font-semibold text-primary-700">
                {typeLabel}
              </span>
              <span className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs font-medium text-neutral-700">
                <bdi dir="ltr">{planet.star === 'binary' ? starLabel : `${planet.star}`}</bdi>
              </span>
            </div>

            <div className="flex items-start justify-between gap-2">
              <h3 className="text-xl sm:text-2xl font-bold text-neutral-900 break-words" dir="ltr">
                <bdi dir="ltr">{planet.name}</bdi>
              </h3>
              {renderFieldControls('name')}
            </div>

            <div className="flex items-center justify-between gap-2 text-xs text-neutral-500">
              <span dir="auto" className="min-w-0 break-words">
                {t('fields.type')}: <strong className="font-medium text-neutral-700">{typeLabel}</strong>
              </span>
              {renderFieldControls('type')}
            </div>
          </div>
        </div>
      </div>

      {/* 物理参数网格 */}
      <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-5">
        <div className="min-w-0 border-t border-neutral-100 py-2.5">
          <dt className="text-xs font-medium text-neutral-500">{t('fields.star')}</dt>
          <dd className="flex items-center justify-between gap-2 pt-0.5">
            <span dir="auto" className="min-w-0 flex-1 text-sm font-medium text-neutral-900 break-words">
              {starLabel}
            </span>
            {renderFieldControls('star')}
          </dd>
        </div>

        <div className="min-w-0 border-t border-neutral-100 py-2.5">
          <dt className="text-xs font-medium text-neutral-500">{t('fields.gravity')}</dt>
          <dd className="flex items-center justify-between gap-2 pt-0.5">
            <span className="min-w-0 flex-1 text-sm font-semibold text-neutral-900 tabular-nums">
              <bdi dir="ltr">{formatGravity(planet.gravityG)}</bdi>
            </span>
            {renderFieldControls('gravity')}
          </dd>
        </div>

        <div className="min-w-0 border-t border-neutral-100 py-2.5">
          <dt className="text-xs font-medium text-neutral-500">{t('fields.atmosphere')}</dt>
          <dd className="flex items-start justify-between gap-2 pt-0.5">
            <div className="min-w-0 flex-1 space-y-1">
              <p dir="auto" className="text-sm font-medium text-neutral-900 break-words">
                {atmosphereLabel}
              </p>
              <span
                dir="auto"
                className={`inline-block rounded-md border px-2 py-0.5 text-xs font-medium break-words ${BREATHABILITY_BADGE[planet.breathability]}`}
              >
                {breathabilityLabel}
              </span>
            </div>
            {renderFieldControls('atmosphere')}
          </dd>
        </div>

        <div className="min-w-0 border-t border-neutral-100 py-2.5">
          <dt className="text-xs font-medium text-neutral-500">{t('fields.moonsRings')}</dt>
          <dd className="flex items-start justify-between gap-2 pt-0.5">
            <div className="min-w-0 flex-1 text-sm text-neutral-900 space-y-0.5">
              <p dir="auto" className="font-medium break-words">
                {moonsText}
              </p>
              <p dir="auto" className="text-xs text-neutral-600 break-words">
                {ringLabel}
              </p>
            </div>
            {renderFieldControls('moonsRings')}
          </dd>
        </div>

        {/* 标志性地貌奇观 */}
        <div className="min-w-0 sm:col-span-2 border-t border-neutral-100 py-2.5">
          <dt className="text-xs font-medium text-neutral-500">{t('fields.landmark')}</dt>
          <dd className="flex items-start justify-between gap-2 pt-0.5">
            <span dir="auto" className="min-w-0 flex-1 text-sm text-neutral-900 break-words leading-relaxed">
              {landmarkText}
            </span>
            {renderFieldControls('landmark')}
          </dd>
        </div>

        {/* 生态特征 */}
        <div className="min-w-0 sm:col-span-2 border-t border-neutral-100 py-2.5">
          <dt className="text-xs font-medium text-neutral-500">{t('fields.ecology')}</dt>
          <dd className="flex items-start justify-between gap-2 pt-0.5">
            <span dir="auto" className="min-w-0 flex-1 text-sm text-neutral-800 break-words leading-relaxed">
              {ecologyText}
            </span>
            {renderFieldControls('ecology')}
          </dd>
        </div>

        {/* 故事钩子 */}
        <div className="min-w-0 sm:col-span-2 border-t border-neutral-100 pt-2.5">
          <div className="rounded-lg bg-primary-50/70 border border-primary-100 px-3 py-2.5">
            <dt className="text-xs font-semibold text-primary-700">{t('fields.hook')}</dt>
            <dd className="flex items-start justify-between gap-2 pt-1">
              <span dir="auto" className="min-w-0 flex-1 text-sm font-medium text-neutral-900 break-words leading-relaxed">
                {hookText}
              </span>
              {renderFieldControls('hook')}
            </dd>
          </div>
        </div>
      </dl>

      {/* 卡片操作栏 */}
      <div className="mt-4 flex flex-wrap gap-2 border-t border-neutral-100 pt-3.5">
        <button type="button" onClick={onRerollCard} className="btn btn-secondary text-sm py-2 px-3.5">
          {t('rerollCard')}
        </button>
        <button
          type="button"
          onClick={handleCopyMarkdown}
          className="btn btn-secondary text-sm py-2 px-3.5"
        >
          {isCopied ? t('copied') : t('copyMarkdown')}
        </button>
        <button
          type="button"
          onClick={onToggleSave}
          aria-pressed={isSaved}
          className={`btn btn-secondary text-sm py-2 px-3.5 ${isSaved ? 'text-primary-700 border-primary-300' : ''}`}
        >
          <span aria-hidden="true" className="me-1">
            {isSaved ? '★' : '☆'}
          </span>
          {isSaved ? t('saved') : t('saveCard')}
        </button>
      </div>

      {notice && (
        <p
          role="status"
          dir="auto"
          className="mt-3 rounded-lg bg-primary-50 border border-primary-200 px-3.5 py-2.5 text-sm text-primary-700 break-words"
        >
          {notice}
        </p>
      )}
    </article>
  );
}
