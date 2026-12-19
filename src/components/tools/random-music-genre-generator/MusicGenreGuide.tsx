import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const GUIDE_FAMILY_ROWS = [
  'rock',
  'electronic',
  'jazzBlues',
  'hipHopRnb',
  'pop',
  'folkCountry',
  'classicalAmbient',
  'metalPunk',
] as const;

const MODE_COMPARE_ROWS = ['sampling', 'production', 'podcast', 'musicClub'] as const;

/**
 * 服务端深度参考模块：
 * 8 大音乐主干流派速查表、单流派抽取 vs 双风格跨界融合选型对比、
 * 153+ 流派树 Web Crypto Fisher-Yates 无放回算法与浏览器本地零上传边界，以及站内音乐集群互链。
 */
export async function MusicGenreGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomMusicGenreGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="music-genre-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="music-genre-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 8 大音乐主干流派、代表亚流派、核心乐器与情绪节奏速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('familyTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colFamily')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSubgenres')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colInstruments')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMood')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colScenarios')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {GUIDE_FAMILY_ROWS.map((familyKey) => (
                <tr key={familyKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`familyRows.${familyKey}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`familyRows.${familyKey}.subgenres`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`familyRows.${familyKey}.instruments`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`familyRows.${familyKey}.mood`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`familyRows.${familyKey}.scenarios`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 单一细分流派抽取 vs 双风格跨界融合（Genre Fusion）选型对比 */}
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
                  {t('modeColDimension')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColSingle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColFusion')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MODE_COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`modeRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.single`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.fusion`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 离线流派树 Fisher-Yates 无放回抽样算法与浏览器本地零上传隐私边界 */}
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
            Fisher–Yates(pool, crypto.getRandomValues) &rArr; A &ne; B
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

      {/* 4. 站内音乐创作工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-chord-progression-generator" className={linkClass}>
          {t('linkChordProgression')}
        </LocalizedLink>
        <LocalizedLink href="/melody-generator" className={linkClass}>
          {t('linkMelodyGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/band-name-generator" className={linkClass}>
          {t('linkBandName')}
        </LocalizedLink>
        <LocalizedLink href="/random-song-generator" className={linkClass}>
          {t('linkRandomSong')}
        </LocalizedLink>
      </div>
    </section>
  );
}
