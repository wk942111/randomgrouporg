import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { BALANCE_TABLE_ROWS } from '@/utils/mafiaRoles';

const COMPARE_ROWS = ['roles', 'nightFlow', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 6–16 人经典杀手/狼人杀阵营平衡配比表、
 * 经典杀手（Mafia）vs 狼人杀（Werewolf）vs 传手机无纸化发牌选型对比、
 * Web Crypto Fisher–Yates 无偏洗牌算法与零上传隐私边界说明，及派对集群互链。
 */
export async function MafiaRoleGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.mafiaRoleGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="mafia-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="mafia-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6–16 人标准平衡阵营人数配比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('ratioTableTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('ratioTableIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colPlayers')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colEvil')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSpecial')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colVillagers')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colEvilShare')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {BALANCE_TABLE_ROWS.map((row) => (
                <tr key={row.players} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 tabular-nums whitespace-nowrap"
                  >
                    {row.players}
                  </th>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start font-medium text-rose-700 tabular-nums whitespace-nowrap">
                    {row.evil}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-800 tabular-nums whitespace-nowrap">
                    {row.special}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start text-neutral-700 tabular-nums whitespace-nowrap">
                    {row.villagers}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-primary-700 tabular-nums whitespace-nowrap">
                    {row.evilPercent}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 经典杀手 vs 狼人杀 vs 传手机无纸化发牌选型对比 */}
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
                  {t('compareColMafia')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColWerewolf')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColPassPlay')}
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
                    {t(`compareRows.${rowKey}.mafia`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.werewolf`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.passPlay`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto Fisher-Yates 无偏洗牌与零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            P(role = r) = count(r) / N · N! uniform permutations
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

      {/* 4. 派对与分组工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/secret-santa-generator" className={linkClass}>
          {t('linkSecretSanta')}
        </LocalizedLink>
        <LocalizedLink href="/random-name-picker" className={linkClass}>
          {t('linkNamePicker')}
        </LocalizedLink>
        <LocalizedLink href="/charades-generator" className={linkClass}>
          {t('linkCharades')}
        </LocalizedLink>
        <LocalizedLink href="/truth-or-dare-questions" className={linkClass}>
          {t('linkTruthOrDare')}
        </LocalizedLink>
      </div>
    </section>
  );
}
