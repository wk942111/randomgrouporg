import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import type { ChemistryTopic } from './chemistryData';

interface TopicGuideRow {
  key: ChemistryTopic;
  formula: string;
}

const TOPIC_ROWS: readonly TopicGuideRow[] = [
  { key: 'bonding', formula: 'Na⁺Cl⁻ · H₂O · H₂C=CH₂' },
  { key: 'compounds', formula: 'NaHCO₃ · CaCO₃ · Al₂O₃' },
  { key: 'acidsBases', formula: 'HCl + NaOH → NaCl + H₂O' },
  { key: 'statesMatter', formula: 'CO₂(s) → CO₂(g) · ΔH_vap' },
  { key: 'stoichiometryLab', formula: '2H₂ + O₂ → 2H₂O · M₁V₁ = M₂V₂' },
];

const COMPARE_ROWS = ['scope', 'skill', 'timing', 'pairing'] as const;

/**
 * 服务端深度参考模块：
 * 基础化学随机测验 5 大主题板块与核心规律速查表、
 * 综合化学原理测验 vs 元素周期表闪卡抽签的复习分工对比、
 * 分层校验题库 + Web Crypto Fisher-Yates 无放回算法与零上传隐私边界、站内集群互链。
 */
export async function ChemistryGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.chemistryQuiz.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="chemistry-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="chemistry-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 基础化学随机测验 5 大主题板块与核心规律速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('topicTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colTopic')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCoreConcepts')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExampleFocus')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCommonPitfall')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStage')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {TOPIC_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words align-top"
                  >
                    <div>{t(`topics.${row.key}.name`)}</div>
                    <code
                      dir="ltr"
                      className="mt-1 inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono font-normal text-neutral-700"
                    >
                      {row.formula}
                    </code>
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`topics.${row.key}.concepts`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`topics.${row.key}.focus`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`topics.${row.key}.pitfall`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`topics.${row.key}.stage`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 综合化学原理测验 vs 元素周期表闪卡抽签选型对比 */}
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
                  {t('compareColQuiz')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColElement')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words align-top"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.quiz`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.element`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 分层随机抽题算法与浏览器零上传隐私边界 */}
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
            window.crypto.getRandomValues() → Fisher-Yates (45 Qs · 5 topics · 4 choices)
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
            0 KB uploaded · 100% client-side scoring &amp; missed-question retry
          </p>
        </div>
      </div>

      {/* 4. 站内理科测验集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-element-generator" className={linkClass}>
          {t('linkElementGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/science-trivia" className={linkClass}>
          {t('linkScienceTrivia')}
        </LocalizedLink>
        <LocalizedLink href="/biology-quiz" className={linkClass}>
          {t('linkBiologyQuiz')}
        </LocalizedLink>
        <LocalizedLink href="/random-math-problem-generator" className={linkClass}>
          {t('linkMathProblem')}
        </LocalizedLink>
      </div>
    </section>
  );
}
