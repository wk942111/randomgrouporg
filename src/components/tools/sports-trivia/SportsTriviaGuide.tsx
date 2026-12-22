import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { SPORT_CATEGORIES } from '@/utils/sportsTriviaData';

const COMPARE_ROWS = ['weights', 'difficulty', 'scoring', 'roundLength', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 1. 7 大体育项目随机问答专题覆盖维度与派对配置建议表
 * 2. 单项垂直球迷深度战 vs 跨项目综合奥运破冰赛配置对比表
 * 3. Web Crypto Fisher-Yates 无放回洗牌与干扰项排布 + 100% 本地零上传隐私边界
 * 4. 相关体育与问答工具集群互链
 */
export async function SportsTriviaGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.sportsTrivia.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="sports-trivia-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="sports-trivia-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 7 大体育项目随机问答专题覆盖维度与派对配置建议表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('coverageTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colSport')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFocus')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAudience')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRounds')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDifficulty')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SPORT_CATEGORIES.map((sport) => (
                <tr key={sport}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`sportsTable.${sport}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`sportsTable.${sport}.focus`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`sportsTable.${sport}.audience`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`sportsTable.${sport}.rounds`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`sportsTable.${sport}.difficulty`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 单项垂直体育问答 vs 跨项目综合奥运问答选型对比 */}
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
                  {t('compareColMixed')}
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
                    {t(`compareRows.${rowKey}.single`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.mixed`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层索引、Web Crypto Fisher-Yates 洗牌算法与零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-all"
          >
            deck = FisherYates(index[sport][tier], crypto.getRandomValues)
          </p>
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
            100% client-side memory · 0 network requests · 0 tracking
          </p>
        </div>
      </div>

      {/* 4. 相关体育与问答工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-trivia-generator" className={linkClass}>
          {t('linkGeneralTrivia')}
        </LocalizedLink>
        <LocalizedLink href="/random-soccer-team-generator" className={linkClass}>
          {t('linkSoccerTeam')}
        </LocalizedLink>
        <LocalizedLink href="/random-nba-player-generator" className={linkClass}>
          {t('linkNbaPlayer')}
        </LocalizedLink>
        <LocalizedLink href="/random-nba-team-generator" className={linkClass}>
          {t('linkNbaTeam')}
        </LocalizedLink>
      </div>
    </section>
  );
}
