import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface CastSpecRow {
  key: 's1' | 's2' | 's3' | 's4' | 's5' | 's6';
  sizeBadge: string;
  turns: string;
  highlight?: boolean;
}

const CAST_SPEC_ROWS: readonly CastSpecRow[] = [
  { key: 's1', sizeBadge: '1', turns: '1–2' },
  { key: 's2', sizeBadge: '2', turns: '2–3', highlight: true },
  { key: 's3', sizeBadge: '3', turns: '3–5', highlight: true },
  { key: 's4', sizeBadge: '4', turns: '4–5' },
  { key: 's5', sizeBadge: '5', turns: '5–6' },
  { key: 's6', sizeBadge: '6', turns: '6–7' },
];

const COMPARE_ROWS = ['pacing', 'voice', 'banter'] as const;

/**
 * 服务端深度参考模块：
 * 1–6 人对话模板结构与选型对比表、双人/三人/群像模板差异对比、
 * Web Crypto 无偏抽样与 Fisher-Yates 角色位置换算法及零上传隐私边界说明、站内集群互链。
 */
export async function IncorrectQuoteGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.incorrectQuoteGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="incorrect-quote-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="incorrect-quote-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 1–6 人对话模板结构、节奏张力与多角色剧本选型对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('castTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colCastSize')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTurns')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colConflict')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colArchetype')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colScenario')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {CAST_SPEC_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        dir="ltr"
                        className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary-100 text-xs font-bold text-primary-800 tabular-nums"
                      >
                        {row.sizeBadge}
                      </span>
                      <span>{t(`castRows.${row.key}.label`)}</span>
                    </span>
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums"
                    >
                      {row.turns}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`castRows.${row.key}.conflict`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`castRows.${row.key}.archetype`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`castRows.${row.key}.scenario`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 双人反差 vs 三人三角吐槽 vs 4–6 人群像混乱选型对比 */}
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
                  {t('compareColDuo')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColTrio')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColEnsemble')}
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
                    {t(`compareRows.${rowKey}.duo`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.trio`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.ensemble`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto 无偏洗牌算法与零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-primary-950 break-all"
          >
            crypto.getRandomValues(Uint32Array) &rarr; Fisher–Yates(deck, cast[0..n-1])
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
            #quote=&lt;len36&gt;.&lt;base64url&gt; &rarr; browser-only state
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/ship-name-generator" className={linkClass}>
          {t('linkShipName')}
        </LocalizedLink>
        <LocalizedLink href="/oc-generator" className={linkClass}>
          {t('linkOcGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-character-generator" className={linkClass}>
          {t('linkCharacterGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-quote-generator" className={linkClass}>
          {t('linkQuoteGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/paranoia-questions" className={linkClass}>
          {t('linkParanoiaQuestions')}
        </LocalizedLink>
      </div>
    </section>
  );
}
