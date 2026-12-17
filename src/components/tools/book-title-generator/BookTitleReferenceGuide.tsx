import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { BOOK_GENRES, type BookGenre } from '@/utils/bookTitleGenerator';

interface GenreWordRange {
  genre: BookGenre;
  words: string;
  highlight?: boolean;
}

const GENRE_ROWS: readonly GenreWordRange[] = [
  { genre: 'fantasy', words: '2–5' },
  { genre: 'scifi', words: '2–4' },
  { genre: 'mystery', words: '3–6' },
  { genre: 'romance', words: '2–5' },
  { genre: 'historical', words: '3–5' },
  { genre: 'nonfiction', words: '2–4 + 6–12', highlight: true },
  { genre: 'selfHelp', words: '2–4 + 6–12', highlight: true },
  { genre: 'horror', words: '2–5' },
  { genre: 'ya', words: '2–6' },
  { genre: 'poetry', words: '2–5' },
];

const COMPARE_ROWS = ['genres', 'structure', 'conversion', 'subtitleRole'] as const;

// Keep BOOK_GENRES referenced so row ordering remains coupled to engine constants
const ORDERED_GENRE_ROWS: readonly GenreWordRange[] = BOOK_GENRES.map((genre) => {
  const match = GENRE_ROWS.find((row) => row.genre === genre);
  return match ?? { genre, words: '2–5' };
});

/**
 * 服务端深度参考模块：
 * 10 大图书流派高频畅销书名结构与副标题策略对照表、
 * 意象隐喻式 vs 悬念问题式 vs 价值承诺+副标题式 3 类书名选型对比、
 * Web Crypto 无偏模板采样与纯前端零上传隐私边界说明，以及写作/阅读集群互链。
 */
export async function BookTitleReferenceGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.bookTitleGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="book-title-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="book-title-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 10 大图书流派书名结构与副标题策略对照表 */}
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
                  {t('colPattern')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSubtitle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colWordRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHook')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ORDERED_GENRE_ROWS.map((row) => (
                <tr key={row.genre} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`genreRows.${row.genre}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`genreRows.${row.genre}.pattern`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`genreRows.${row.genre}.subtitle`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums"
                    >
                      {row.words}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`genreRows.${row.genre}.hook`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 三类书名点击转化选型对比表 */}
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
                  {t('compareColMetaphor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColSuspense')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColValue')}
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
                    {t(`compareRows.${rowKey}.suspense`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.value`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法机制与浏览器零上传隐私边界 */}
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
            window.crypto.getRandomValues(Uint32Array) &rarr; rejection-sampled slot index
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

      {/* 4. 写作与阅读集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/writing-prompt-generator" className={linkClass}>
          {t('linkWritingPrompt')}
        </LocalizedLink>
        <LocalizedLink href="/random-book-generator" className={linkClass}>
          {t('linkBookGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-word-generator" className={linkClass}>
          {t('linkWordGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
