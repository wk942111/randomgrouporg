import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const COMPARISON_ROWS = [
  'layout',
  'entropy',
  'collision',
  'ordering',
  'privacy',
  'useCases',
] as const;

/**
 * 专属服务端深度参考模块：
 * 1. UUID v1 vs UUID v4 vs UUID v7 位结构、随机熵比特数、碰撞概率、时间有序性与隐私泄漏对比表
 * 2. RFC 9562 下 UUID v4 与 UUID v7 选型决策对比与格式/零上传边界说明
 * 3. 相关随机开发工具集群互链（<LocalizedLink>）
 */
export async function UuidStructureGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.uuidGenerator.guide' });

  const headCell =
    'px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <section
      aria-labelledby="uuid-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0"
    >
      <h2
        id="uuid-guide-heading"
        dir="auto"
        className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
      >
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600 break-words">
        {t('intro')}
      </p>

      {/* 一、UUID v1 vs UUID v4 vs UUID v7 位结构与核心属性对比表 */}
      <div className="mt-6 space-y-3 min-w-0">
        <div className="min-w-0">
          <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
            {t('tableTitle')}
          </h3>
          <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
            {t('tableIntro')}
          </p>
        </div>

        <div
          className="overflow-x-auto rounded-xl border border-neutral-200"
          tabIndex={0}
          role="region"
          aria-label={t('tableTitle')}
        >
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colAttribute')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colV1')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colV4')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colV7')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMPARISON_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-3 py-2.5 text-start align-top font-semibold text-neutral-900 bg-neutral-50/60 whitespace-nowrap"
                  >
                    {t(`rows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={cell}>
                    {t(`rows.${rowKey}.v1`)}
                  </td>
                  <td dir="auto" className={cell}>
                    {t(`rows.${rowKey}.v4`)}
                  </td>
                  <td dir="auto" className={cell}>
                    {t(`rows.${rowKey}.v7`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 二、何时选 UUID v4 vs UUID v7（RFC 9562 选型对比） */}
      <div className="mt-8 pt-6 border-t border-neutral-100 space-y-4 min-w-0">
        <div className="min-w-0">
          <h2 dir="auto" className="text-lg sm:text-xl font-bold text-neutral-900 break-words">
            {t('selectionTitle')}
          </h2>
          <p dir="auto" className="mt-1 text-sm text-neutral-600 break-words">
            {t('selectionIntro')}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-xl border border-neutral-200 bg-neutral-50/60 p-4 min-w-0">
            <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {t('v4CardTitle')}
            </h3>
            <p dir="auto" className="mt-1.5 text-sm leading-relaxed text-neutral-700 break-words">
              {t('v4CardBody')}
            </p>
          </div>
          <div className="rounded-xl border border-primary-200 bg-primary-50/40 p-4 min-w-0">
            <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
              {t('v7CardTitle')}
            </h3>
            <p dir="auto" className="mt-1.5 text-sm leading-relaxed text-primary-900/90 break-words">
              {t('v7CardBody')}
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-white p-4 min-w-0">
          <h3 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
            {t('formatNoteTitle')}
          </h3>
          <p dir="auto" className="mt-1 text-sm leading-relaxed text-neutral-600 break-words">
            {t.raw('formatNoteBody') as string}
          </p>
        </div>
      </div>

      {/* 三、站内相关工具集群互链 */}
      <p className="mt-6 pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-neutral-600">
        <span dir="auto">{t('relatedPrompt')}</span>
        <LocalizedLink href="/random-string-generator" className={linkClass}>
          {t('linkStringGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-password-generator" className={linkClass}>
          {t('linkPasswordGenerator')}
        </LocalizedLink>
      </p>
    </section>
  );
}
