import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const GENRE_ROWS = ['modern', 'scifi', 'mystery', 'historical', 'postApoc', 'fantasy'] as const;

const COMPARE_ROWS = ['freedom', 'mechanics', 'arcUtility', 'bestFit'] as const;

/**
 * 服务端深度参考模块：
 * 1. 6 大叙事题材角色前史核心冲突模板与槽位权重对照表
 * 2. 通用跨题材角色前史生成器 vs D&D 5e 规则绑定背景生成器选型对比
 * 3. 互斥约束语法图 + Web Crypto 无偏抽取与浏览器本地零上传隐私边界说明
 * 4. 站内角色与剧情工具集群互链
 */
export async function CharacterBackstoryGuide({ locale }: { locale: string }) {
  const t = await getTranslations({
    locale,
    namespace: 'tools.characterBackstoryGenerator.guide',
  });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="character-backstory-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="character-backstory-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6 大叙事题材角色前史核心冲突模板与槽位权重对照表 */}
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
                  {t('colOrigin')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTurningPoint')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSecretCost')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMedia')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {GENRE_ROWS.map((genreKey, idx) => (
                <tr key={genreKey} className={idx % 2 === 1 ? 'bg-neutral-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`genres.${genreKey}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`genres.${genreKey}.origin`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`genres.${genreKey}.turningPoint`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`genres.${genreKey}.secretCost`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`genres.${genreKey}.media`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 通用跨题材角色前史生成器 vs D&D 5e 规则绑定背景生成器选型对比 */}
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
                  {t('compareColUniversal')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColDnd')}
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
                  <td dir="auto" className={`${cell} text-start bg-primary-50/30`}>
                    {t(`compareRows.${rowKey}.universal`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.dnd`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 互斥约束语法图算法与浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('engineTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('engineBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            6 Genres &times; 6 Narrative Slots &times; Exclusion Graph &rarr; 3-Act Arc
          </p>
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
            window.crypto.getRandomValues() &rarr; 0 Server Uploads
          </p>
        </div>
      </div>

      {/* 4. 站内角色与故事创作工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/oc-generator" className={linkClass}>
          {t('linkOcGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-backstory-generator" className={linkClass}>
          {t('linkDndBackstory')}
        </LocalizedLink>
        <LocalizedLink href="/random-plot-generator" className={linkClass}>
          {t('linkRandomPlot')}
        </LocalizedLink>
        <LocalizedLink href="/random-character-generator" className={linkClass}>
          {t('linkRandomCharacter')}
        </LocalizedLink>
      </div>
    </section>
  );
}
