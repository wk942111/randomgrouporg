import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { getDictionaryStats, type WordLength } from '@/utils/wordLadderEngine';

interface DifficultyRow {
  length: WordLength;
  key: 'len3' | 'len4' | 'len5';
  typicalSteps: string;
  highlight?: boolean;
}

const DIFFICULTY_ROWS: DifficultyRow[] = [
  { length: 3, key: 'len3', typicalSteps: '3–5' },
  { length: 4, key: 'len4', typicalSteps: '4–6', highlight: true },
  { length: 5, key: 'len5', typicalSteps: '5–7' },
];

const COMPARE_ROWS = ['connectivity', 'bottlenecks', 'strategy', 'classroomFit'] as const;

const WORKED_EXAMPLE = [
  { word: 'COLD', changed: -1 },
  { word: 'CORD', changed: 1 },
  { word: 'WORD', changed: 0 },
  { word: 'WORM', changed: 3 },
  { word: 'WARM', changed: 1 },
] as const;

/**
 * 服务端深度参考模块：
 * 3/4/5 字母词梯词典连通度与最优步数难度表、4 字母高频 vs 5 字母进阶选型对比、
 * COLD → WARM 最短路径算例、BFS + Web Crypto 零上传算法边界与相关工具集群互链。
 */
export async function WordLadderGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.wordLadder.guide' });

  const statsByLength: Record<WordLength, ReturnType<typeof getDictionaryStats>> = {
    3: getDictionaryStats(3),
    4: getDictionaryStats(4),
    5: getDictionaryStats(5),
  };

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="word-ladder-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="word-ladder-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 3 / 4 / 5 字母词梯词典连通度与最优步数难度表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('dictTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colLength')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colVocabSize')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colOptimalSteps')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAvgNeighbors')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAudience')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {DIFFICULTY_ROWS.map((row) => {
                const stat = statsByLength[row.length];
                return (
                  <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                    <th
                      scope="row"
                      dir="auto"
                      className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                    >
                      {t(`tiers.${row.key}.label`)}
                    </th>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <span dir="ltr" className="font-semibold text-neutral-900 tabular-nums">
                        {stat.wordCount.toLocaleString('en-US')}
                      </span>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                        {row.typicalSteps}
                      </code>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <span dir="ltr" className="font-mono text-xs sm:text-sm font-semibold text-primary-700 tabular-nums">
                        ~{stat.avgNeighbors.toFixed(1)}
                      </span>
                    </td>
                    <td dir="auto" className={`${cell} text-start`}>
                      {t(`tiers.${row.key}.audience`)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 4 字母高频词梯 vs 5 字母进阶词梯选型对比 */}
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
                  {t('compareColFour')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColFive')}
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
                    {t(`compareRows.${rowKey}.four`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.five`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 经典 4 步算例与 BFS + Web Crypto 零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('exampleTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('exampleBody')}
          </p>
          <div dir="ltr" className="flex flex-wrap items-center gap-1.5 pt-1">
            {WORKED_EXAMPLE.map((item, idx) => (
              <span key={item.word} className="inline-flex items-center gap-1.5">
                <span className="inline-flex items-center rounded-lg border border-primary-200 bg-white px-2 py-1 text-xs font-mono font-bold text-neutral-900">
                  {item.word.split('').map((ch, cIdx) => (
                    <span
                      key={cIdx}
                      className={cIdx === item.changed ? 'text-primary-600 underline' : undefined}
                    >
                      {ch}
                    </span>
                  ))}
                </span>
                {idx < WORKED_EXAMPLE.length - 1 && (
                  <span className="text-primary-400 text-xs" aria-hidden="true">
                    →
                  </span>
                )}
              </span>
            ))}
          </div>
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
            BFS(G, start) &rarr; &#123; end : dist(start, end) = k &#125; &middot; Web Crypto
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/hangman-game-online" className={linkClass}>
          {t('linkHangman')}
        </LocalizedLink>
        <LocalizedLink href="/word-scramble-generator" className={linkClass}>
          {t('linkWordScramble')}
        </LocalizedLink>
        <LocalizedLink href="/5-letter-word-generator" className={linkClass}>
          {t('linkFiveLetter')}
        </LocalizedLink>
        <LocalizedLink href="/spelling-test-generator" className={linkClass}>
          {t('linkSpellingTest')}
        </LocalizedLink>
      </div>
    </section>
  );
}
