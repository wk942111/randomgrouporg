import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface FormationRow {
  key: 'f433' | 'f442' | 'f352';
  code: string;
  quota: string;
}

const FORMATION_ROWS: FormationRow[] = [
  { key: 'f433', code: '4-3-3', quota: '1-4-3-3' },
  { key: 'f442', code: '4-4-2', quota: '1-4-4-2' },
  { key: 'f352', code: '3-5-2', quota: '1-3-5-2' },
];

const COMPARE_ROWS = ['pool', 'balance', 'repeats', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 3 种经典 11 人足球首发阵型位置配额与随机抽取策略表、
 * 全位置盲抽 vs 阵型位置配额分层抽签选型对比、
 * 240 名跨时代男女足球员索引库 + Web Crypto 无放回算法与浏览器零上传边界、以及集群互链。
 */
export async function SoccerPlayerGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomSoccerPlayer.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="soccer-player-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="soccer-player-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 3 种经典 11 人足球首发阵型位置配额与随机抽取策略表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('formationTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colFormation')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colQuota')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStyle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colConstraint')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colChallenge')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {FORMATION_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    <code
                      dir="ltr"
                      className="rounded bg-primary-50 px-1.5 py-0.5 text-xs font-mono font-bold text-primary-700"
                    >
                      {row.code}
                    </code>
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.quota}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formations.${row.key}.style`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formations.${row.key}.constraint`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formations.${row.key}.challenge`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 全位置无约束盲抽 vs 按阵型位置配额无放回抽签选型对比 */}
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
                  {t('compareColBlind')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColStratified')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.blind`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.stratified`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 分层无放回算法索引库与浏览器本地零上传边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-all"
          >
            window.crypto.getRandomValues() &rarr; Fisher-Yates &rarr; GK/DEF/MID/FWD
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
          <dl className="grid grid-cols-2 gap-2 pt-1">
            <div className="rounded-lg border border-neutral-200 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                {t('statPoolLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-bold text-primary-700 tabular-nums">
                240
              </dd>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                {t('statUploadLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-bold text-neutral-900 tabular-nums">
                0 bytes
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* 4. 准确集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-soccer-team-generator" className={linkClass}>
          {t('linkSoccerTeam')}
        </LocalizedLink>
        <LocalizedLink href="/world-cup-simulator" className={linkClass}>
          {t('linkWorldCup')}
        </LocalizedLink>
        <LocalizedLink href="/random-nba-player-generator" className={linkClass}>
          {t('linkNbaPlayer')}
        </LocalizedLink>
        <LocalizedLink href="/random-nfl-player-generator" className={linkClass}>
          {t('linkNflPlayer')}
        </LocalizedLink>
      </div>
    </section>
  );
}
