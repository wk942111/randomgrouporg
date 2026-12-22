import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const PLANET_ROWS = [
  { key: 'mercury', orbitNumeric: '88 d' },
  { key: 'venus', orbitNumeric: '224.7 d' },
  { key: 'earth', orbitNumeric: '365.25 d' },
  { key: 'mars', orbitNumeric: '687 d' },
  { key: 'jupiter', orbitNumeric: '11.86 yr' },
  { key: 'saturn', orbitNumeric: '29.45 yr' },
  { key: 'uranus', orbitNumeric: '84.0 yr' },
  { key: 'neptune', orbitNumeric: '164.8 yr' },
] as const;

const COMPARE_ROWS = ['density', 'rings', 'tilt', 'moons'] as const;

/**
 * 服务端深度参考模块：
 * 太阳系八大行星核心物理参数与课堂高频考点速查表、
 * 类地岩石行星 vs 气态/冰巨星考点对比、
 * NASA/IAU 天文常数与 Web Crypto 随机出题及零上传隐私说明、站内集群互链。
 */
export async function PlanetQuizGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.planetQuiz.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="planet-quiz-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="planet-quiz-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 太阳系八大行星核心物理参数与课堂高频考点速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('planetTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colPlanet')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colType')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colOrbit')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAtmosphere')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPitfall')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {PLANET_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    {t(`planets.${row.key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`planets.${row.key}.type`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums">
                      {row.orbitNumeric}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`planets.${row.key}.atmosphere`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`planets.${row.key}.pitfall`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 类地岩石行星 vs 气态巨行星 vs 冰巨星高频考点对比 */}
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
                  {t('cmpColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('cmpColTerrestrial')}
                </th>
                <th scope="col" className={headCell}>
                  {t('cmpColGas')}
                </th>
                <th scope="col" className={headCell}>
                  {t('cmpColIce')}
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
                    {t(`compareRows.${rowKey}.terrestrial`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.gas`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.ice`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. NASA/IAU 天文常数 + Web Crypto 随机引擎与浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <dl className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                {t('statWorldsLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-primary-700 tabular-nums">
                8 + 3 + 3
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                {t('statBaselineLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                NASA / IAU
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                {t('statRngLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                Web Crypto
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
            window.crypto.getRandomValues(Uint32Array) · Fisher–Yates
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-planet-generator" className={linkClass}>
          {t('linkPlanetGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-trivia-generator" className={linkClass}>
          {t('linkTriviaGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/world-map-quiz" className={linkClass}>
          {t('linkWorldMapQuiz')}
        </LocalizedLink>
        <LocalizedLink href="/geography-trivia" className={linkClass}>
          {t('linkGeographyTrivia')}
        </LocalizedLink>
      </div>
    </section>
  );
}
