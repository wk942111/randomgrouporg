import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface FormatRow {
  key: 'secretSanta' | 'giftExchange' | 'randomPairs';
  highlight?: boolean;
}

const FORMAT_ROWS: FormatRow[] = [
  { key: 'secretSanta', highlight: true },
  { key: 'giftExchange' },
  { key: 'randomPairs' },
];

/**
 * 服务端深度参考模块：
 * Secret Santa（匿名单向错排 + 排除规则 + 隐私链接）vs 白象/礼物交换 vs 随机配对对比表、
 * 错排计数 !n 与 Web Crypto 拒绝采样 + Kuhn 二分图匹配算法、#reveal= URL Hash 零上传隐私边界及站内互链。
 */
export async function SecretSantaGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.secretSanta.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="secret-santa-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="secret-santa-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Secret Santa vs 白象礼物交换 vs 随机配对选型对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('compareTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colFormat')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMatching')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPrivacy')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBestFor')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {FORMAT_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`formats.${row.key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formats.${row.key}.matching`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formats.${row.key}.privacy`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formats.${row.key}.bestFor`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 错排与排除求解算法 + #reveal= URL Hash 隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algoTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algoBody')}
          </p>
          <dl className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                n = 4
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-primary-700 tabular-nums">
                !4 = 9
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                n = 6
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                !6 = 265
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                n = 8
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                !8 = 14,833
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
            /secret-santa-generator#reveal=&lt;base64url&gt;
          </p>
        </div>
      </div>

      {/* 3. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/gift-exchange-generator" className={linkClass}>
          {t('linkGiftExchange')}
        </LocalizedLink>
        <LocalizedLink href="/random-pair-generator" className={linkClass}>
          {t('linkPairGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-name-picker" className={linkClass}>
          {t('linkNamePicker')}
        </LocalizedLink>
      </div>
    </section>
  );
}
