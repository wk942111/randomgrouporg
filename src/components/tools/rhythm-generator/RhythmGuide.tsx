import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ClassicPatternRow {
  key: 'tresillo' | 'cinquillo' | 'venda' | 'bossa' | 'samba';
  notation: string;
  params: string;
  steps: string;
  highlight?: boolean;
}

const CLASSIC_EUCLIDEAN_ROWS: ClassicPatternRow[] = [
  {
    key: 'tresillo',
    notation: 'E(3, 8)',
    params: 'n = 8, k = 3',
    steps: 'x . . x . . x .',
  },
  {
    key: 'cinquillo',
    notation: 'E(5, 8)',
    params: 'n = 8, k = 5',
    steps: 'x . x x . x x .',
  },
  {
    key: 'venda',
    notation: 'E(5, 12)',
    params: 'n = 12, k = 5',
    steps: 'x . . x . x . . x . x .',
  },
  {
    key: 'bossa',
    notation: 'E(5, 16)',
    params: 'n = 16, k = 5',
    steps: 'x . . x . . x . . x . . x . . .',
    highlight: true,
  },
  {
    key: 'samba',
    notation: 'E(7, 16)',
    params: 'n = 16, k = 7',
    steps: 'x . . x . x . x . . x . x . x .',
  },
];

const COMPARE_ROWS = ['mechanism', 'groove', 'surprise', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 5 种世界音乐经典欧几里得节奏型 E(k, n) 分布表、
 * Bjorklund 欧几里得算法 vs 加权随机切分对比、
 * Web Crypto + Web Audio 零上传说明及音乐工具集群互链。
 */
export async function RhythmGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.rhythmGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="rhythm-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="rhythm-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 5 种世界音乐经典欧几里得节奏型 E(k, n) 步进分布与曲风归属表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('tableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colNotation')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colParams')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPattern')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRhythmName')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGenres')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {CLASSIC_EUCLIDEAN_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-primary-700">
                      {row.notation}
                    </code>
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span dir="ltr" className="font-mono text-xs text-neutral-700 tabular-nums">
                      {row.params}
                    </span>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-2 py-0.5 text-xs font-mono text-neutral-800">
                      {row.steps}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start font-medium text-neutral-900`}>
                    {t(`patterns.${row.key}.name`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`patterns.${row.key}.genres`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Bjorklund 欧几里得算法 vs 加权随机切分选型对比 */}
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
                  {t('compareColEuclidean')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColSyncopated')}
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
                    {t(`compareRows.${rowKey}.euclidean`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.syncopated`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法原理与浏览器本地零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-all"
          >
            E(k, n) → Bjorklund(k, n) ⊕ rotation(r)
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
            window.crypto.getRandomValues() + Web Audio API
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-chord-progression-generator" className={linkClass}>
          {t('linkChordProgression')}
        </LocalizedLink>
        <LocalizedLink href="/random-song-generator" className={linkClass}>
          {t('linkSongGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/classroom-timer" className={linkClass}>
          {t('linkClassroomTimer')}
        </LocalizedLink>
        <LocalizedLink href="/dice-roller" className={linkClass}>
          {t('linkDiceRoller')}
        </LocalizedLink>
      </div>
    </section>
  );
}
