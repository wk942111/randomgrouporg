import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const DECADE_KEYS = [
  '1950s',
  '1960s',
  '1970s',
  '1980s',
  '1990s',
  '2000s',
  '2010s',
  '2020s',
] as const;

const COMPARE_ROWS = ['taste', 'production', 'immersion', 'club'] as const;

/**
 * 服务端深度参考模块：
 * 8 个音乐年代经典专辑风潮速查表、完整概念专辑盲抽 vs 单曲随机推荐对比、
 * Web Crypto Fisher-Yates 算法与浏览器本地零上传隐私边界、音乐类工具集群互链。
 */
export async function AlbumGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomAlbumGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="album-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="album-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 8 个音乐年代经典专辑风潮与代表流派速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('decadeTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colDecade')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGenres')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colProduction')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExperience')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colEntry')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {DECADE_KEYS.map((decade) => (
                <tr key={decade}>
                  <th
                    scope="row"
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap tabular-nums"
                  >
                    {decade}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`decades.${decade}.genres`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`decades.${decade}.production`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`decades.${decade}.experience`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`decades.${decade}.entry`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 完整概念专辑盲抽 vs 单曲随机推荐选型对比 */}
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
                  {t('compareColDimension')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColAlbum')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColTrack')}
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
                    {t(`compareRows.${rowKey}.album`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.track`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层随机算法与浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algoTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algoBody')}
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

      {/* 4. 音乐与娱乐工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-song-generator" className={linkClass}>
          {t('linkSongGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/band-name-generator" className={linkClass}>
          {t('linkBandName')}
        </LocalizedLink>
        <LocalizedLink href="/random-chord-progression-generator" className={linkClass}>
          {t('linkChordProgression')}
        </LocalizedLink>
        <LocalizedLink href="/melody-generator" className={linkClass}>
          {t('linkMelody')}
        </LocalizedLink>
        <LocalizedLink href="/random-movie-generator" className={linkClass}>
          {t('linkMovie')}
        </LocalizedLink>
      </div>
    </section>
  );
}
