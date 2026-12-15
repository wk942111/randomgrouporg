import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface AlgoRow {
  key: 'portmanteau' | 'splice' | 'vowelBridge' | 'reverse' | 'bilingualRomantic';
  highlight?: boolean;
}

const ALGO_ROWS: AlgoRow[] = [
  { key: 'portmanteau', highlight: true },
  { key: 'splice' },
  { key: 'vowelBridge' },
  { key: 'reverse' },
  { key: 'bilingualRomantic' },
];

const COMPARE_ROWS = ['flow', 'recognition', 'multiName', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 5 种 CP/组合名融合算法与适用场景对比表、
 * 音节融合 vs 机械截取 vs 多角色组合选型对比、
 * 元辅音交替可读性分级边界说明、Web Crypto + Hash 零上传隐私声明及站内互链。
 */
export async function ShipNameGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.shipNameGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="ship-name-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="ship-name-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 5 种 CP/组合名融合算法与适用场景对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('algoTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colAlgorithm')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRule')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExample')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colReadability')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBestFor')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ALGO_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`algos.${row.key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`algos.${row.key}.rule`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start font-medium text-primary-800`}>
                    {t(`algos.${row.key}.example`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`algos.${row.key}.readability`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`algos.${row.key}.bestFor`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 音节融合 vs 机械拼接 vs 多角色（3–4 人）选型对比 */}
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
                  {t('compareColPortmanteau')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColSplice')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColGroup')}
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
                    {t(`compareRows.${rowKey}.portmanteau`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.splice`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.group`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 可读性启发式评分模型 + Web Crypto 与零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('scoringTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('scoringBody')}
          </p>
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
            <div className="rounded-lg border border-emerald-200 bg-white p-2 min-w-0">
              <dt dir="ltr" className="text-xs font-bold text-emerald-700 tabular-nums">
                S
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs font-medium text-neutral-700 tabular-nums">
                84–99
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200 bg-white p-2 min-w-0">
              <dt dir="ltr" className="text-xs font-bold text-primary-700 tabular-nums">
                A
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs font-medium text-neutral-700 tabular-nums">
                70–83
              </dd>
            </div>
            <div className="rounded-lg border border-amber-200 bg-white p-2 min-w-0">
              <dt dir="ltr" className="text-xs font-bold text-amber-700 tabular-nums">
                B
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs font-medium text-neutral-700 tabular-nums">
                56–69
              </dd>
            </div>
            <div className="rounded-lg border border-neutral-200 bg-white p-2 min-w-0">
              <dt dir="ltr" className="text-xs font-bold text-neutral-600 tabular-nums">
                C
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs font-medium text-neutral-700 tabular-nums">
                20–55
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
            window.crypto.getRandomValues() · #ship=&lt;local-hash&gt;
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-name-generator" className={linkClass}>
          {t('linkNameGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/fantasy-name-generator" className={linkClass}>
          {t('linkFantasyName')}
        </LocalizedLink>
        <LocalizedLink href="/random-pair-generator" className={linkClass}>
          {t('linkPairGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-username-generator" className={linkClass}>
          {t('linkUsernameGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
