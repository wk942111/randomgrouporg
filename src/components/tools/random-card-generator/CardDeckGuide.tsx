import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface DeckRow {
  key: 'suit' | 'color' | 'rank' | 'exactCard' | 'jokers';
  deck52: string;
  deck54: string;
  shoe8: string;
  highlight?: boolean;
}

const DECK_ROWS: DeckRow[] = [
  { key: 'suit', deck52: '13 (25.00%)', deck54: '13 (24.07%)', shoe8: '104' },
  { key: 'color', deck52: '26 (50.00%)', deck54: '26 (48.15%)', shoe8: '208' },
  { key: 'rank', deck52: '4 (7.69%)', deck54: '4 (7.41%)', shoe8: '32', highlight: true },
  { key: 'exactCard', deck52: '1 (1.92%)', deck54: '1 (1.85%)', shoe8: '8' },
  { key: 'jokers', deck52: '0 (0.00%)', deck54: '2 (3.70%)', shoe8: '16' },
];

const MODE_ROWS = ['deckState', 'repeats', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 52/54 张标准牌组概率与花色分布表、不放回 vs 放回 vs 多副牌选型对比、
 * Web Crypto Fisher-Yates 洗牌算法与浏览器本地零上传隐私边界、站内互链。
 */
export async function CardDeckGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.cardGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const numCell = 'px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap font-mono text-xs sm:text-sm text-neutral-800 tabular-nums';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="card-deck-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="card-deck-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 52 张 vs 54 张（含大小王）牌组概率与花色分布表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('deckTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colCategory')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDeck52')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDeck54')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colShoe8')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {DECK_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`deckRows.${row.key}`)}
                  </th>
                  <td dir="ltr" className={numCell}>
                    {row.deck52}
                  </td>
                  <td dir="ltr" className={numCell}>
                    {row.deck54}
                  </td>
                  <td dir="ltr" className={numCell}>
                    {row.shoe8}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 不放回 vs 放回 vs 多副牌选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('modeCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('modeCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('modeColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColWithout')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColWith')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColMulti')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MODE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`modeRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.without`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.with`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.multi`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto Fisher-Yates 洗牌算法与本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algoTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algoBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-all"
          >
            52! &asymp; 8.0658 &times; 10⁶⁷ &middot; Fisher–Yates CSPRNG
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/poker-hand-generator" className={linkClass}>
          {t('linkPokerHand')}
        </LocalizedLink>
        <LocalizedLink href="/blackjack-simulator" className={linkClass}>
          {t('linkBlackjack')}
        </LocalizedLink>
        <LocalizedLink href="/random-tarot-card-generator" className={linkClass}>
          {t('linkTarot')}
        </LocalizedLink>
        <LocalizedLink href="/dice-roller" className={linkClass}>
          {t('linkDiceRoller')}
        </LocalizedLink>
      </div>
    </section>
  );
}
