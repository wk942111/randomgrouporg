import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface DiatonicRow {
  degree: number;
  majorRoman: string;
  majorExample: string;
  minorRoman: string;
  minorExample: string;
  funcKey: 'tonic' | 'subdominant' | 'dominant' | 'tonicSub';
  funcCode: string;
}

const DIATONIC_ROWS: readonly DiatonicRow[] = [
  {
    degree: 1,
    majorRoman: 'I / Imaj7',
    majorExample: 'C / Cmaj7',
    minorRoman: 'i / im7',
    minorExample: 'Am / Am7',
    funcKey: 'tonic',
    funcCode: 'T',
  },
  {
    degree: 2,
    majorRoman: 'ii / ii7',
    majorExample: 'Dm / Dm7',
    minorRoman: 'ii° / iiø7',
    minorExample: 'Bdim / Bm7b5',
    funcKey: 'subdominant',
    funcCode: 'S',
  },
  {
    degree: 3,
    majorRoman: 'iii / iii7',
    majorExample: 'Em / Em7',
    minorRoman: 'III / IIImaj7',
    minorExample: 'C / Cmaj7',
    funcKey: 'tonic',
    funcCode: 'T',
  },
  {
    degree: 4,
    majorRoman: 'IV / IVmaj7',
    majorExample: 'F / Fmaj7',
    minorRoman: 'iv / iv7',
    minorExample: 'Dm / Dm7',
    funcKey: 'subdominant',
    funcCode: 'S',
  },
  {
    degree: 5,
    majorRoman: 'V / V7',
    majorExample: 'G / G7',
    minorRoman: 'v / v7',
    minorExample: 'Em / Em7',
    funcKey: 'dominant',
    funcCode: 'D',
  },
  {
    degree: 6,
    majorRoman: 'vi / vi7',
    majorExample: 'Am / Am7',
    minorRoman: 'VI / VImaj7',
    minorExample: 'F / Fmaj7',
    funcKey: 'tonicSub',
    funcCode: 'T / S',
  },
  {
    degree: 7,
    majorRoman: 'vii° / viiø7',
    majorExample: 'Bdim / Bm7b5',
    minorRoman: 'VII / VII7',
    minorExample: 'G / G7',
    funcKey: 'dominant',
    funcCode: 'D',
  },
];

const COMPARE_ROWS = ['pattern', 'mood', 'tension', 'genres'] as const;

/**
 * 服务端深度参考模块：
 * 自然大调与自然小调 7 级顺阶和弦对照表、三大进行风格选型对比、
 * Web Crypto + 功能转移采样与 Web Audio 零上传边界说明及站内集群互链。
 */
export async function ChordTheoryGuide({ locale }: { locale: string }) {
  const t = await getTranslations({
    locale,
    namespace: 'tools.chordProgressionGenerator.guide',
  });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="chord-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="chord-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 自然大调与自然小调 7 级顺阶和弦完整参考表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('diatonicTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colDegree')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMajorRoman')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMajorExample')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMinorRoman')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMinorExample')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFunction')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {DIATONIC_ROWS.map((row) => (
                <tr
                  key={row.degree}
                  className={row.degree === 1 || row.degree === 5 ? 'bg-primary-50/35' : undefined}
                >
                  <th
                    scope="row"
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 tabular-nums whitespace-nowrap"
                  >
                    {row.degree}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono font-semibold text-primary-800"
                    >
                      {row.majorRoman}
                    </code>
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs sm:text-sm text-neutral-800 whitespace-nowrap"
                  >
                    {row.majorExample}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono font-semibold text-neutral-800"
                    >
                      {row.minorRoman}
                    </code>
                  </td>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs sm:text-sm text-neutral-800 whitespace-nowrap"
                  >
                    {row.minorExample}
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    <span dir="ltr" className="font-mono text-xs font-bold text-neutral-900 me-1.5">
                      {row.funcCode}
                    </span>
                    <span className="text-neutral-600">{t(`functions.${row.funcKey}`)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 三大和声进行选型对比：大调流行顺阶 vs 自然小调进行 vs 爵士 ii–V–I 进行 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('styleCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('styleCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('compareColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColMajorPop')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColNaturalMinor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColJazz')}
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
                  <td
                    dir={rowKey === 'pattern' ? 'ltr' : 'auto'}
                    className={`${cell} text-start ${rowKey === 'pattern' ? 'font-mono text-xs sm:text-sm' : ''}`}
                  >
                    {t(`compareRows.${rowKey}.majorPop`)}
                  </td>
                  <td
                    dir={rowKey === 'pattern' ? 'ltr' : 'auto'}
                    className={`${cell} text-start ${rowKey === 'pattern' ? 'font-mono text-xs sm:text-sm' : ''}`}
                  >
                    {t(`compareRows.${rowKey}.naturalMinor`)}
                  </td>
                  <td
                    dir={rowKey === 'pattern' ? 'ltr' : 'auto'}
                    className={`${cell} text-start ${rowKey === 'pattern' ? 'font-mono text-xs sm:text-sm' : ''}`}
                  >
                    {t(`compareRows.${rowKey}.jazz`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层功能采样算法 & 纯本地 Web Audio 零上传边界 */}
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
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            f(n) = 440 &times; 2^((n &minus; 69) / 12) Hz &middot; T &rarr; S &rarr; D &rarr; T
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
            window.crypto.getRandomValues() + AudioContext (100% local)
          </p>
        </div>
      </div>

      {/* 4. 相关创作与音乐集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-song-generator" className={linkClass}>
          {t('linkSongGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/writing-prompt-generator" className={linkClass}>
          {t('linkWritingPrompt')}
        </LocalizedLink>
        <LocalizedLink href="/classroom-timer" className={linkClass}>
          {t('linkClassroomTimer')}
        </LocalizedLink>
        <LocalizedLink href="/random-color-palette-generator" className={linkClass}>
          {t('linkColorPalette')}
        </LocalizedLink>
      </div>
    </section>
  );
}
