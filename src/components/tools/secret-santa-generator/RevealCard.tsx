'use client';

import { useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { formatExchangeDate, type RevealPayload } from './secretSanta';

interface RevealCardProps {
  /** 解析成功的揭晓信息；为 null 表示链接无效 */
  payload: RevealPayload | null;
  /** 清除 hash，回到组织者模式 */
  onOrganize: () => void;
}

/** 收礼人通过私密链接打开页面时看到的揭晓卡片：只显示自己的配对 */
export function RevealCard({ payload, onOrganize }: RevealCardProps) {
  const t = useTranslations('tools.secretSanta.ui');
  const locale = useLocale();
  const [isRevealed, setIsRevealed] = useState(false);

  const organizeButton = (
    <button type="button" onClick={onOrganize} className="btn btn-secondary">
      {t('organizeOwnButton')}
    </button>
  );

  return (
    <div className="card p-6 bg-white">
      <div className="mx-auto max-w-lg text-center space-y-6 py-4" aria-live="polite">
        <div className="text-6xl leading-none" aria-hidden="true">
          🎁
        </div>

        {!payload ? (
          <>
            <h2 className="text-2xl font-semibold text-neutral-900">{t('revealInvalidTitle')}</h2>
            <p className="text-neutral-600">{t('revealInvalidText')}</p>
            {organizeButton}
          </>
        ) : !isRevealed ? (
          <>
            <h2 className="text-2xl sm:text-3xl font-semibold text-neutral-900 break-words">
              {t('revealGreeting', { name: payload.g })}
            </h2>
            <p className="text-neutral-600">{t('revealIntro')}</p>
            <button
              type="button"
              onClick={() => setIsRevealed(true)}
              className="btn btn-primary text-base px-8 py-4"
            >
              {t('revealButton')}
            </button>
            <p className="text-sm text-neutral-500 break-words">{t('revealNotYou', { name: payload.g })}</p>
          </>
        ) : (
          <>
            <div className="space-y-2">
              <p className="text-neutral-600 break-words">{t('revealGreeting', { name: payload.g })}</p>
              <h2 className="text-lg font-medium text-neutral-700">{t('revealYouGive')}</h2>
              <p className="text-4xl sm:text-5xl font-bold text-primary-700 break-words">{payload.r}</p>
            </div>

            {(payload.b || payload.d || payload.n) && (
              <dl className="rounded-xl bg-neutral-50 p-4 text-left space-y-3">
                {payload.b && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t('revealBudget')}
                    </dt>
                    <dd className="text-neutral-900 break-words">{payload.b}</dd>
                  </div>
                )}
                {payload.d && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t('revealDate')}
                    </dt>
                    <dd className="text-neutral-900 break-words">{formatExchangeDate(payload.d, locale)}</dd>
                  </div>
                )}
                {payload.n && (
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
                      {t('revealNotes')}
                    </dt>
                    <dd className="text-neutral-900 break-words whitespace-pre-line">{payload.n}</dd>
                  </div>
                )}
              </dl>
            )}

            <p className="text-sm font-medium text-neutral-600">{t('revealKeepSecret')}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => setIsRevealed(false)} className="btn btn-secondary">
                {t('revealHide')}
              </button>
              {organizeButton}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
