import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ScaleFormulaRow {
  key:
    | 'major'
    | 'naturalMinor'
    | 'harmonicMinor'
    | 'melodicMinor'
    | 'dorian'
    | 'phrygian'
    | 'lydian'
    | 'mixolydian'
    | 'pentatonicBlues';
  noteCount: string;
  formula: string;
  characteristic: string;
  highlight?: boolean;
}

const SCALE_FORMULA_ROWS: ScaleFormulaRow[] = [
  {
    key: 'major',
    noteCount: '7',
    formula: 'W-W-H-W-W-W-H',
    characteristic: 'M3, M7',
    highlight: true,
  },
  {
    key: 'naturalMinor',
    noteCount: '7',
    formula: 'W-H-W-W-H-W-W',
    characteristic: '♭3, ♭6, ♭7',
  },
  {
    key: 'harmonicMinor',
    noteCount: '7',
    formula: 'W-H-W-W-H-WH-H',
    characteristic: '♭6–♮7',
  },
  {
    key: 'melodicMinor',
    noteCount: '7',
    formula: 'W-H-W-W-W-W-H',
    characteristic: '♭3, ♮6, ♮7',
  },
  {
    key: 'dorian',
    noteCount: '7',
    formula: 'W-H-W-W-W-H-W',
    characteristic: '♭3, ♮6',
  },
  {
    key: 'phrygian',
    noteCount: '7',
    formula: 'H-W-W-W-H-W-W',
    characteristic: '♭2',
  },
  {
    key: 'lydian',
    noteCount: '7',
    formula: 'W-W-W-H-W-W-H',
    characteristic: '♯4',
  },
  {
    key: 'mixolydian',
    noteCount: '7',
    formula: 'W-W-H-W-W-H-W',
    characteristic: '♭7',
  },
  {
    key: 'pentatonicBlues',
    noteCount: '5 / 6',
    formula: 'm3-W-H-H-m3-W',
    characteristic: '♭3, ♭5, ♭7',
  },
];

const COMPARE_ROWS = ['muscleMemory', 'improvisation', 'examReadiness'] as const;

/**
 * 服务端深度参考模块：
 * 常见大/小调、教会调式与五声/布鲁斯音阶音程公式速查表、
 * 五度圈顺次练习 vs 无放回随机 12 调练习对比、
 * 12 平均律等音拼写与 Web Crypto / Web Audio 本地零上传隐私边界及站内音乐工具互链。
 */
export async function ScaleReferenceGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomScaleGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="scale-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="scale-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 常见大/小调、教会调式与五声音阶音程公式速查表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('formulaTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colScale')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colNoteCount')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFormula')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCharacteristic')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStyle')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SCALE_FORMULA_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`rows.${row.key}.name`)}
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap font-medium text-neutral-800 tabular-nums"
                  >
                    {row.noteCount}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.formula}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-primary-50 px-1.5 py-0.5 text-xs font-mono text-primary-800"
                    >
                      {row.characteristic}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`rows.${row.key}.style`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 五度圈顺次练习 vs 无放回随机抽取 12 调对比 */}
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
                  {t('compareColAspect')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColCircle')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColRandom')}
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
                    {t(`compareRows.${rowKey}.circle`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.random`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 12 平均律算法与浏览器本地隐私边界 */}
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
            f(n) = 440 &times; 2^((n &minus; 69) / 12) Hz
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
            window.crypto.getRandomValues() &rarr; Web Audio API
          </p>
        </div>
      </div>

      {/* 4. 音乐训练工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-note-generator" className={linkClass}>
          {t('linkNoteGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-chord-generator" className={linkClass}>
          {t('linkChordGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-chord-progression-generator" className={linkClass}>
          {t('linkChordProgression')}
        </LocalizedLink>
        <LocalizedLink href="/melody-generator" className={linkClass}>
          {t('linkMelodyGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
