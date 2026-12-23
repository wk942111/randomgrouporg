import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const MODE_KEYS = ['single', 'bisociation', 'rapidChain'] as const;
const COMPARE_KEYS = ['advertising', 'improv', 'esl'] as const;

/**
 * 服务端深度参考模块：
 * 1. 3 种词语联想训练模式与创意发散/语言教学适用对比表
 * 2. 自由链式联想（发散流畅度）vs 双远距词强制联结（Bisociation 跨界创新）选型对比
 * 3. 5 大语义域分层词库、Web Crypto 跨类别无放回抽样算法与浏览器本地零上传边界
 * 4. 集群内部互链
 */
export async function WordAssociationGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.wordAssociationGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="word-association-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="word-association-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 3 种词语联想训练模式与创意发散/语言教学适用对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('modeTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colMode')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTriggers')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMechanism')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPace')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAudience')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MODE_KEYS.map((key) => (
                <tr key={key} className={key === 'bisociation' ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`modes.${key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modes.${key}.triggers`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modes.${key}.mechanism`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modes.${key}.pace`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modes.${key}.audience`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 自由链式联想 vs 双远距词强制联结（Bisociation）选型对比 */}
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
                  {t('compareColContext')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColChain')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColBisociation')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMPARE_KEYS.map((key) => (
                <tr key={key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${key}.context`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${key}.chain`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${key}.bisociation`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法机制与浏览器零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
        </div>
      </div>

      {/* 4. 关联工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-word-generator" className={linkClass}>
          {t('linkWordGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/writing-prompt-generator" className={linkClass}>
          {t('linkWritingPrompt')}
        </LocalizedLink>
        <LocalizedLink href="/word-scramble-generator" className={linkClass}>
          {t('linkWordScramble')}
        </LocalizedLink>
        <LocalizedLink href="/word-ladder" className={linkClass}>
          {t('linkWordLadder')}
        </LocalizedLink>
      </div>
    </section>
  );
}
