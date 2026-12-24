import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface DistributionRow {
  key: 'weighted100' | 'uniform26' | 'uniformWithRep' | 'phonics';
  vowelShare: string;
  highFreqWeight: string;
  rareOdds: string;
  highlight?: boolean;
}

const DISTRIBUTION_ROWS: DistributionRow[] = [
  {
    key: 'weighted100',
    vowelShare: '42 / 100 (42.0%)',
    highFreqWeight: 'E 12% · A/I 9% · O 8%',
    rareOdds: 'Q/X/Z: 1.0% (1/100)',
    highlight: true,
  },
  {
    key: 'uniform26',
    vowelShare: '5 / 26 (19.2%)',
    highFreqWeight: '3.85% (1/26)',
    rareOdds: 'Q/X/Z: 3.85% (1/26)',
  },
  {
    key: 'uniformWithRep',
    vowelShare: '5 / 26 (19.2%)',
    highFreqWeight: '3.85% const',
    rareOdds: 'Q/X/Z: 3.85% const',
  },
  {
    key: 'phonics',
    vowelShare: '14 / 41 (34.1%)',
    highFreqWeight: '2× A–U + 10 digraphs',
    rareOdds: 'Q/X/Z: 2.44% (1/41)',
  },
];

const COMPARE_ROWS = ['wordPlayability', 'bagState', 'classroomUse'] as const;

/**
 * 服务端深度参考模块：
 * 标准 100 块加权字母袋与等概率 26 字母抽样分布对比表、
 * 100 块无放回加权袋 vs 等概率有放回抽字母选型对比、
 * 有限多集 Web Crypto Fisher-Yates 洗牌算法与零上传隐私边界、以及站内精准互链。
 */
export async function LetterTilesGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.letterTiles.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="letter-tiles-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="letter-tiles-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 标准 100 块加权字母袋与等概率 26 字母抽样分布对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('distTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colMode')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colVowelShare')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHighFreq')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRareOdds')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBestUse')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {DISTRIBUTION_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`distRows.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.vowelShare}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.highFreqWeight}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.rareOdds}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`distRows.${row.key}.bestUse`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 100 块无放回加权字母袋 vs 等概率有放回抽字母选型对比 */}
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
                  {t('compareColWeighted')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColUniform')}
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
                    {t(`compareRows.${rowKey}.weighted`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.uniform`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 有限多集 Fisher-Yates 算法与本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-all"
          >
            P(tile = x) = remaining(x) / N_remaining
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
            window.crypto.getRandomValues() &rarr; Fisher&ndash;Yates (zero upload)
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-letter-generator" className={linkClass}>
          {t('linkRandomLetter')}
        </LocalizedLink>
        <LocalizedLink href="/word-scramble-generator" className={linkClass}>
          {t('linkWordScramble')}
        </LocalizedLink>
        <LocalizedLink href="/phonics-flashcards" className={linkClass}>
          {t('linkPhonicsFlashcards')}
        </LocalizedLink>
        <LocalizedLink href="/word-ladder" className={linkClass}>
          {t('linkWordLadder')}
        </LocalizedLink>
      </div>
    </section>
  );
}
