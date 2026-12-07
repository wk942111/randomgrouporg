'use client';

import { useTranslations } from 'next-intl';
import { DC_CODE, type StateText, type UsState } from './states';

interface StateFactsProps {
  state: UsState;
  text: StateText;
  className?: string;
}

/** 一个州的资料：首府、最大城市、区域、加入联邦的时间、别名 */
export function StateFacts({ state, text, className = '' }: StateFactsProps) {
  const t = useTranslations('tools.stateGenerator.ui');

  const facts: [string, string][] = [];
  if (text.capital) facts.push([t('capitalLabel'), text.capital]);
  if (text.largestCity) facts.push([t('largestCityLabel'), text.largestCity]);
  facts.push([t('regionLabel'), t(`regions.${state.region}`)]);
  if (state.year !== null && state.order !== null) {
    facts.push([t('joinedLabel'), t('joinedValue', { year: String(state.year), order: state.order })]);
  }
  facts.push([
    t('nicknameLabel'),
    // 译名与英文不同时附上英文原文
    text.nickname === state.nickname ? state.nickname : `${text.nickname} (${state.nickname})`,
  ]);

  return (
    <div className={className}>
      {state.code === DC_CODE && <p className="mb-2 text-sm text-neutral-600">{t('dcNote')}</p>}
      <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-start text-sm">
        {facts.map(([label, value]) => (
          <div key={label} className="min-w-0 last:col-span-2">
            <dt className="text-xs text-neutral-500">{label}</dt>
            <dd dir="auto" className="font-medium text-neutral-900 break-words text-start">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
