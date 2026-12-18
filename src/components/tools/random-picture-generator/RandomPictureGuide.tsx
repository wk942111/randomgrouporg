import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const CATEGORY_ROWS = [
  { key: 'animals', count: '1–3' },
  { key: 'objects', count: '1–4' },
  { key: 'buildings', count: '1–2' },
  { key: 'food', count: '1–3' },
  { key: 'nature', count: '1–2' },
  { key: 'transport', count: '3–6' },
] as const;

const COMPARE_ROWS = ['cognition', 'esl', 'improv', 'openness'] as const;

/**
 * 服务端深度参考模块：
 * 6 大视觉图卡分类与看图活动对照表、纯视觉图卡 vs 纯文字词卡认知选型对比、
 * 120 张离线矢量 SVG 与 Web Crypto Fisher-Yates 零上传隐私边界说明、站内集群互链。
 */
export async function RandomPictureGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomPictureGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="picture-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="picture-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6 大视觉图卡分类、图元特征与看图创意活动模式对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('categoryTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colCategory')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colElements')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCardCount')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHiddenLabel')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colActivity')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {CATEGORY_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`categories.${row.key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`categories.${row.key}.elements`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.count}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`categories.${row.key}.hiddenLabel`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`categories.${row.key}.activity`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 纯视觉图形提示 vs 纯文字词卡选型对比 */}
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
                  {t('compareColPicture')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColText')}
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
                    {t(`compareRows.${rowKey}.picture`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.text`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 离线矢量架构 + Web Crypto 零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('vectorTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('vectorBody')}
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

      {/* 4. 相关视觉与创意工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-drawing-generator" className={linkClass}>
          {t('linkDrawingGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/pictionary-word-generator" className={linkClass}>
          {t('linkPictionaryWords')}
        </LocalizedLink>
        <LocalizedLink href="/random-object-generator" className={linkClass}>
          {t('linkObjectGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-emoji-generator" className={linkClass}>
          {t('linkEmojiGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/charades-generator" className={linkClass}>
          {t('linkCharadesGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
