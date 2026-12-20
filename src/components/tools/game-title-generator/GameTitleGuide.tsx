import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const GENRE_ROWS = ['rpg', 'roguelike', 'cozy', 'scifi', 'horror', 'puzzleArcade'] as const;
const FORMAT_ROWS = ['storeSearch', 'wordOfMouth', 'capsuleFit', 'bestGenres'] as const;

const STORE_LENGTHS: Record<(typeof GENRE_ROWS)[number], string> = {
  rpg: '18–42 chars',
  roguelike: '10–22 chars',
  cozy: '12–26 chars',
  scifi: '14–34 chars',
  horror: '12–28 chars',
  puzzleArcade: '8–22 chars',
};

/**
 * 服务端深度参考模块：
 * 6 类主流游戏题材标题结构模板与命名辨识度对比表、3 种标题形态的商店检索与口碑选型对比、
 * Web Crypto 构词算法与浏览器本地零上传隐私边界、以及同集群工具互链。
 */
export async function GameTitleGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.gameTitleGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="game-title-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="game-title-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6 类主流游戏题材标题结构模板与命名辨识度对比表 */}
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
                  {t('colRoots')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSubtitleRec')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStoreLength')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {GENRE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`genreRows.${rowKey}.genre`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`genreRows.${rowKey}.syntax`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`genreRows.${rowKey}.roots`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`genreRows.${rowKey}.subtitleRec`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {STORE_LENGTHS[rowKey]}
                    </code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 三类核心游戏标题形态在商店检索与口碑传播中的选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('formatCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('formatCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('formatColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('formatColShort')}
                </th>
                <th scope="col" className={headCell}>
                  {t('formatColSubtitled')}
                </th>
                <th scope="col" className={headCell}>
                  {t('formatColAction')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {FORMAT_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`formatRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formatRows.${rowKey}.short`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formatRows.${rowKey}.subtitled`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formatRows.${rowKey}.action`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层构词算法与浏览器本地零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            window.crypto.getRandomValues(Uint32Array) &rarr; 10 Genres &times; 50 Grammar Patterns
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

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-game-generator" className={linkClass}>
          {t('linkRandomGame')}
        </LocalizedLink>
        <LocalizedLink href="/book-title-generator" className={linkClass}>
          {t('linkBookTitle')}
        </LocalizedLink>
        <LocalizedLink href="/gamertag-generator" className={linkClass}>
          {t('linkGamertag')}
        </LocalizedLink>
        <LocalizedLink href="/random-plot-generator" className={linkClass}>
          {t('linkRandomPlot')}
        </LocalizedLink>
      </div>
    </section>
  );
}
