import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface RuleRow {
  key: 'singleSet' | 'perQuarter' | 'halftimeRedraw';
  shuffles: string;
  odds: string;
  highDigits: string;
  highlight?: boolean;
}

const RULE_ROWS: RuleRow[] = [
  { key: 'singleSet', shuffles: '2 (10 + 10)', odds: '1 / 100 (1.0%)', highDigits: '0, 7, 3, 4' },
  {
    key: 'perQuarter',
    shuffles: '8 (4 × 20)',
    odds: '1 / 100 (1.0%)',
    highDigits: '0, 7, 3, 4',
    highlight: true,
  },
  {
    key: 'halftimeRedraw',
    shuffles: '4 (2 × 20)',
    odds: '1 / 100 (1.0%)',
    highDigits: '0, 7, 3, 4',
  },
];

const EXPERIENCE_ROWS = ['readability', 'digitSkew', 'suspense', 'bestSetting'] as const;

/**
 * 服务端深度参考模块：
 * 10×10 观赛方格池「单套数字」与「每节重抽数字」规则公平性对比表、
 * 办公室与家庭观赛体验选型对比、Web Crypto 10! 均匀置换算法与本地零上传隐私边界、
 * 以及相关体育/抽签工具集群互链。
 */
export async function FootballSquaresGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.footballSquaresGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="football-squares-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="football-squares-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 10x10 观赛方格池规则公平性对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('ruleTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colRuleMode')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colShuffleCount')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colQuarterOdds')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHighDigits')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPartyScale')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {RULE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`rules.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.shuffles}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.odds}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.highDigits}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`rules.${row.key}.partyScale`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 单套坐标 vs 四节重抽体验选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('compareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('compareColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColSingle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColPerQuarter')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {EXPERIENCE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.single`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.perQuarter`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层密码学置换算法与零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <dl className="grid grid-cols-1 min-[380px]:grid-cols-2 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                {t('statAxisPermutationsLabel')}
              </dt>
              <dd
                dir="ltr"
                className="mt-0.5 text-xs sm:text-sm font-bold text-primary-700 tabular-nums"
              >
                10! = 3,628,800
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                {t('statGridSizeLabel')}
              </dt>
              <dd
                dir="ltr"
                className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums"
              >
                10 × 10 = 100
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            crypto.getRandomValues() + Fisher-Yates (0–9) · Local Only
          </p>
        </div>
      </div>

      {/* 4. 相关体育与派对抽签工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-nfl-team-generator" className={linkClass}>
          {t('linkNflTeams')}
        </LocalizedLink>
        <LocalizedLink href="/bracket-generator" className={linkClass}>
          {t('linkBracket')}
        </LocalizedLink>
        <LocalizedLink href="/draft-order-generator" className={linkClass}>
          {t('linkDraftOrder')}
        </LocalizedLink>
        <LocalizedLink href="/raffle-winner-picker" className={linkClass}>
          {t('linkRaffle')}
        </LocalizedLink>
      </div>
    </section>
  );
}
