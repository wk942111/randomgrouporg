import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const DIMENSION_KEYS = [
  'gravity',
  'atmosphere',
  'sensory',
  'metabolism',
  'reproduction',
  'sociality',
] as const;

const APPROACH_ROW_KEYS = ['workflow', 'strengths', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 科幻与奇幻架空物种设计 6 大生态演化维度与自洽约束表、
 * 环境演化倒推法 vs 文化原型法选型对比、
 * 生态位约束规则与 Web Crypto 零上传隐私边界说明及站内集群互链。
 */
export async function SpeciesReferenceGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.speciesGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="species-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="species-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6 大生态演化维度与内部自洽约束表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('matrixTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colDimension')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBranches')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDrivers')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCivilization')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPitfalls')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {DIMENSION_KEYS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`dimensions.${rowKey}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`dimensions.${rowKey}.branches`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`dimensions.${rowKey}.drivers`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`dimensions.${rowKey}.civilization`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`dimensions.${rowKey}.pitfalls`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 环境演化倒推法 vs 文化原型法选型对比 */}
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
                  {t('compareColEnv')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColCulture')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {APPROACH_ROW_KEYS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.envFirst`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.cultural`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 生态位约束算法与 Web Crypto 零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('engineTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('engineBody')}
          </p>
          <dl className="grid grid-cols-1 min-[420px]:grid-cols-3 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                1.8–3.2 G
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs font-bold text-primary-700">
                Dense Frame
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                Pelagic
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs font-bold text-neutral-900">
                Sonar / Electro
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                Sulfur
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs font-bold text-neutral-900">
                Silicon / IR
              </dd>
            </div>
          </dl>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2">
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
            window.crypto.getRandomValues(Uint32Array)
          </p>
        </div>
      </div>

      {/* 4. 相关世界观工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-planet-generator" className={linkClass}>
          {t('linkPlanetGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/fantasy-name-generator" className={linkClass}>
          {t('linkFantasyName')}
        </LocalizedLink>
        <LocalizedLink href="/random-character-generator" className={linkClass}>
          {t('linkCharacterGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-animal-generator" className={linkClass}>
          {t('linkAnimalGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
