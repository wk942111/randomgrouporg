import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { CONCRETE_GENRES, GRAMMAR_TEMPLATE_COUNT, TOTAL_LEXICON_WORDS } from '@/utils/bandName';

const GENRE_WORD_COUNTS: Record<(typeof CONCRETE_GENRES)[number], string> = {
  indie: '2–3',
  metal: '2–3',
  punk: '2–3',
  jazz: '2–4',
  synthwave: '1–2',
  folk: '2–4',
  hiphop: '1–2',
  pop: '1–2',
  postrock: '3–5',
  blues: '2–4',
};

const COMPARE_ROWS = ['collision', 'brand', 'pronunciation', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 10 大音乐流派乐队命名语法结构与代表特征表、
 * 抽象隐喻型 vs The+复数经典型 vs 单字自造词型选型对比表、
 * 1,625+ 意象词库与 8 语法模板算法及 Web Crypto 零上传边界说明、
 * 站内音乐与命名工具集群互链。
 */
export async function BandNameGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.bandNameGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="band-name-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="band-name-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 10 大音乐流派乐队命名语法结构与代表特征表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('genreTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colGenre')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSyntax')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colImagery')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colWordCount')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colVisualTrait')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {CONCRETE_GENRES.map((genreKey) => (
                <tr key={genreKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`genreRows.${genreKey}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`genreRows.${genreKey}.syntax`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`genreRows.${genreKey}.imagery`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {GENRE_WORD_COUNTS[genreKey]}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`genreRows.${genreKey}.visual`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 三大乐队命名范式选型对比表 */}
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
                  {t('compareColMetaphor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColThePlural')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColCoined')}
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
                    {t(`compareRows.${rowKey}.metaphor`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.thePlural`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.coined`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 词库语法引擎与 Web Crypto 本地零上传边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('engineTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('engineBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-words"
          >
            {CONCRETE_GENRES.length} genres · {TOTAL_LEXICON_WORDS} curated words ·{' '}
            {GRAMMAR_TEMPLATE_COUNT} templates · 24 rhyme families
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-words"
          >
            window.crypto.getRandomValues() → rejection sampling · 0 server requests
          </p>
        </div>
      </div>

      {/* 4. 相关音乐与命名工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-song-generator" className={linkClass}>
          {t('linkSongGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-chord-progression-generator" className={linkClass}>
          {t('linkChordProgression')}
        </LocalizedLink>
        <LocalizedLink href="/team-name-generator" className={linkClass}>
          {t('linkTeamName')}
        </LocalizedLink>
      </div>
    </section>
  );
}
