import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface FormatRow {
  format: string;
  anonymity: string;
  stealing: string;
  groupSize: string;
  timeControl: string;
  bestFor: string;
}

interface ActionBoundRow {
  players: string;
  steals1: string;
  steals2: string;
  steals3: string;
  recommendation: string;
}

interface GiftExchangeGuideProps {
  locale: string;
}

/**
 * 服务端 GEO 深度参考模块：
 * 1. White Elephant / Secret Santa / Yankee Swap / Left-Right 四大礼物交换玩法规则对比表
 * 2. 不同参与人数与每礼最大被偷次数下的总操作次数确定性上界对照表
 * 3. Web Crypto Fisher–Yates 无偏洗牌算法与浏览器本地零上传隐私边界 + 集群互链
 */
export async function GiftExchangeGuide({ locale }: GiftExchangeGuideProps) {
  const t = await getTranslations({ locale, namespace: 'tools.giftExchange.guide' });
  const formatRows = t.raw('formatRows') as FormatRow[];
  const boundRows = t.raw('boundRows') as ActionBoundRow[];

  const headCell = 'px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const bodyCell = 'px-3 py-2.5 align-top text-neutral-700';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <section
      aria-labelledby="gift-exchange-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      {/* 区块 1：四大礼物交换玩法对比表 */}
      <div className="min-w-0">
        <h2
          id="gift-exchange-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>

        <div
          className="mt-5 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-labelledby="gift-exchange-guide-heading"
        >
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colFormat')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAnonymity')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStealing')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGroupSize')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTimeControl')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBestFor')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {formatRows.map((row) => (
                <tr key={row.format}>
                  <th
                    scope="row"
                    dir="auto"
                    className={`${bodyCell} text-start font-semibold text-neutral-900 whitespace-nowrap`}
                  >
                    {row.format}
                  </th>
                  <td dir="auto" className={bodyCell}>
                    {row.anonymity}
                  </td>
                  <td dir="auto" className={bodyCell}>
                    {row.stealing}
                  </td>
                  <td className={`${bodyCell} whitespace-nowrap tabular-nums`}>
                    <bdi dir="ltr">{row.groupSize}</bdi>
                  </td>
                  <td dir="auto" className={bodyCell}>
                    {row.timeControl}
                  </td>
                  <td dir="auto" className={bodyCell}>
                    {row.bestFor}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 区块 2：参与人数 × 最大被偷次数确定性总动作上界 */}
      <div className="min-w-0 pt-2 border-t border-neutral-100">
        <h3
          id="gift-exchange-bounds-heading"
          dir="auto"
          className="text-lg sm:text-xl font-semibold text-neutral-900 break-words hyphens-auto"
        >
          {t('boundsTitle')}
        </h3>
        <p dir="auto" className="mt-2 text-sm text-neutral-600 break-words">
          {t('boundsIntro')}
        </p>

        <div
          className="mt-4 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-labelledby="gift-exchange-bounds-heading"
        >
          <table className="w-full min-w-[580px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colPlayers')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSteals1')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSteals2')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSteals3')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRecommendation')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {boundRows.map((row) => (
                <tr key={row.players}>
                  <th
                    scope="row"
                    className={`${bodyCell} text-start font-semibold text-neutral-900 whitespace-nowrap tabular-nums`}
                  >
                    <bdi dir="ltr">{row.players}</bdi>
                  </th>
                  <td className={`${bodyCell} whitespace-nowrap tabular-nums`}>
                    <bdi dir="ltr">{row.steals1}</bdi>
                  </td>
                  <td className={`${bodyCell} whitespace-nowrap tabular-nums`}>
                    <bdi dir="ltr">{row.steals2}</bdi>
                  </td>
                  <td className={`${bodyCell} whitespace-nowrap tabular-nums`}>
                    <bdi dir="ltr">{row.steals3}</bdi>
                  </td>
                  <td dir="auto" className={bodyCell}>
                    {row.recommendation}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p dir="auto" className="mt-3 text-xs sm:text-sm text-neutral-500 break-words">
          {t('boundsNote')}
        </p>
      </div>

      {/* 区块 3：公平洗牌机制、本地隐私边界与站内互链 */}
      <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 space-y-3 min-w-0">
        <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
          {t('fairnessTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-700 leading-relaxed break-words">
          {t('fairnessBody')}
        </p>
        <p dir="auto" className="text-sm text-neutral-700 leading-relaxed break-words">
          {t('relatedIntro')}{' '}
          <LocalizedLink href="/secret-santa-generator" className={linkClass}>
            {t('linkSecretSanta')}
          </LocalizedLink>
          {' · '}
          <LocalizedLink href="/random-name-picker" className={linkClass}>
            {t('linkNamePicker')}
          </LocalizedLink>
          {' · '}
          <LocalizedLink href="/draft-order-generator" className={linkClass}>
            {t('linkDraftOrder')}
          </LocalizedLink>
        </p>
      </div>
    </section>
  );
}
