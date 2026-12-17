import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import type { ScaleId } from '@/utils/melody';

interface ScaleTableRow {
  key: ScaleId;
  semitones: string;
  highlight?: boolean;
}

const SCALE_TABLE_ROWS: readonly ScaleTableRow[] = [
  { key: 'major', semitones: '0-2-4-5-7-9-11', highlight: true },
  { key: 'minor', semitones: '0-2-3-5-7-8-10' },
  { key: 'majorPentatonic', semitones: '0-2-4-7-9' },
  { key: 'minorPentatonic', semitones: '0-3-5-7-10' },
  { key: 'dorian', semitones: '0-2-3-5-7-9-10' },
  { key: 'mixolydian', semitones: '0-2-4-5-7-9-10' },
  { key: 'blues', semitones: '0-3-5-6-7-10' },
  { key: 'harmonicMinor', semitones: '0-2-3-5-7-8-11' },
];

const COMPARE_ROWS = ['contour', 'singability', 'cadence', 'bestUse'] as const;

/**
 * 服务端深度参考模块：
 * 8 种旋律音阶音程/特征音/情感/曲风对照表、阶进约束马尔可夫 vs 均匀随机选型对比、
 * Web Crypto 驱动算法与 100% 本地 Web Audio / MIDI 零上传说明，以及集群互链。
 */
export async function MelodyReferenceGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.melodyGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="melody-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="melody-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 8 种常用旋律音阶对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('scaleTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colScale')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colIntervals')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFeature')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMood')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGenres')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SCALE_TABLE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`scales.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.semitones}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`scales.${row.key}.feature`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`scales.${row.key}.mood`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`scales.${row.key}.genres`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 阶进约束马尔可夫旋律生成 vs 均匀随机音符生成选型对比 */}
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
                  {t('compareColMarkov')}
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
                    {t(`compareRows.${rowKey}.markov`)}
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

      {/* 3. 马尔可夫级进模型与 100% 本地 Web Crypto / Web Audio / MIDI 隐私边界 */}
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
            P(step &plusmn;1) &gt; P(third &plusmn;2) &gt; P(leap &ge;3) &middot; SMF Type 0 (480 TPQ)
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-3">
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
            window.crypto.getRandomValues() &rarr; Web Audio API &rarr; .mid
          </p>
        </div>
      </div>

      {/* 4. 相关音乐与随机工具集群互链 */}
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
        <LocalizedLink href="/random-number-generator" className={linkClass}>
          {t('linkNumberGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/weighted-random-picker" className={linkClass}>
          {t('linkWeightedPicker')}
        </LocalizedLink>
      </div>
    </section>
  );
}
