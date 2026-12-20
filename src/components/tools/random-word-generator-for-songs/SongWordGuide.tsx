import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const TIER_ROWS = ['partyEasy', 'partyMedium', 'partyHard', 'songwriting'] as const;
const COMPARE_ROWS = ['goal', 'strategy', 'deckRule', 'output'] as const;

/**
 * 服务端深度参考模块：
 * 音乐接歌派对（Song Association）3 档难度词库与词曲创作模式对比表、
 * 派对接歌 vs 原创填词选词策略对比、522 词本地词库与 Web Crypto Fisher-Yates 算法及零上传隐私边界、集群互链。
 */
export async function SongWordGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.songWordGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="song-word-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="song-word-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 音乐接歌派对 3 档难度词库与词曲创作模式对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('tableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colMode')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colProfile')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTimer')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExamples')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBestFor')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {TIER_ROWS.map((rowKey) => (
                <tr
                  key={rowKey}
                  className={rowKey === 'songwriting' ? 'bg-primary-50/40' : undefined}
                >
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`rows.${rowKey}.mode`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`rows.${rowKey}.profile`)}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap font-medium text-neutral-800 tabular-nums">
                    {t(`rows.${rowKey}.timer`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`rows.${rowKey}.examples`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`rows.${rowKey}.bestFor`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 快节奏派对接歌 vs 原创填词模式选型对比 */}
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
                  {t('compareColParty')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColSongwriting')}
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
                    {t(`compareRows.${rowKey}.party`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.songwriting`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层词库算法与浏览器本地零上传隐私边界 */}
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
            window.crypto.getRandomValues() &rarr; Fisher-Yates (0 repeats)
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
            522 offline words &middot; 6 moods &middot; 0 server requests
          </p>
        </div>
      </div>

      {/* 4. 相关音乐与派对工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-song-generator" className={linkClass}>
          {t('linkRandomSong')}
        </LocalizedLink>
        <LocalizedLink href="/random-word-generator" className={linkClass}>
          {t('linkRandomWord')}
        </LocalizedLink>
        <LocalizedLink href="/random-chord-progression-generator" className={linkClass}>
          {t('linkChordProgression')}
        </LocalizedLink>
        <LocalizedLink href="/melody-generator" className={linkClass}>
          {t('linkMelodyGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/charades-generator" className={linkClass}>
          {t('linkCharades')}
        </LocalizedLink>
      </div>
    </section>
  );
}
