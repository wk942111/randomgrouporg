'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { copyText } from '@/utils/download';

interface DateListProps {
  items: { key: string; text: string }[];
  onRemove: (key: string) => void;
}

/** 约会清单：存下来以后再做的大冒险 */
export function DateList({ items, onRemove }: DateListProps) {
  const t = useTranslations('tools.truthOrDareCouples.ui');
  const [isCopied, setIsCopied] = useState(false);
  const timerRef = useRef<number>();
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleCopy = async () => {
    const lines = [t('dateListTitle'), ...items.map((item) => `- ${item.text}`)];
    setIsCopied(await copyText(lines.join('\n')));
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <section aria-labelledby="couples-date-list" className="rounded-lg border border-neutral-200 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3
          id="couples-date-list"
          ref={headingRef}
          tabIndex={-1}
          className="font-medium text-neutral-900 focus:outline-none"
        >
          {t('dateListTitle')}
          {items.length > 0 && <span className="text-neutral-500"> ({items.length})</span>}
        </h3>
        {items.length > 0 && (
          <button
            type="button"
            onClick={handleCopy}
            className="text-sm text-primary-600 underline underline-offset-2 hover:text-primary-700"
          >
            {isCopied ? t('copied') : t('dateListCopy')}
          </button>
        )}
      </div>

      {items.length > 0 ? (
        <ul className="mt-2 max-h-72 divide-y divide-neutral-100 overflow-y-auto">
          {items.map((item) => (
            <li key={item.key} className="flex items-start gap-2 py-2 text-sm text-neutral-700">
              <span dir="auto" className="min-w-0 flex-1 break-words">
                {item.text}
              </span>
              <button
                type="button"
                onClick={() => {
                  onRemove(item.key);
                  // 被点的按钮会消失，焦点移到清单标题
                  headingRef.current?.focus({ preventScroll: true });
                }}
                aria-label={`${t('dateListRemove')}: ${item.text}`}
                title={t('dateListRemove')}
                className="shrink-0 rounded px-2 text-lg leading-5 text-neutral-400 hover:text-red-600"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p dir="auto" className="mt-1 text-sm text-neutral-500">
          {t('dateListEmpty')}
        </p>
      )}
    </section>
  );
}
