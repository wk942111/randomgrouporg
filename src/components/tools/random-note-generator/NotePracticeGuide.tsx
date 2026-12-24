import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface PracticeRow {
  key: 'piano' | 'guitar' | 'bass' | 'ear';
  rangeCode: string;
  tempoCode: string;
  highlight?: boolean;
}

const PRACTICE_ROWS: readonly PracticeRow[] = [
  { key: 'piano', rangeCode: 'C3–C6', tempoCode: '60–80 BPM / 2–4', highlight: true },
  { key: 'guitar', rangeCode: 'E2–E5 (C3–C5)', tempoCode: '50–70 BPM / 2–4' },
  { key: 'bass', rangeCode: 'E1–G3 (C2–C4)', tempoCode: '60–90 BPM / 4' },
  { key: 'ear', rangeCode: 'C4–C6', tempoCode: '45–65 BPM / 4' },
];

const COMPARE_ROWS = ['focus', 'accidentals', 'progression'] as const;

/**
 * 服务端深度参考模块：
 * 4 种乐器随机单音视奏练习模式与音域配置对照表、
 * 纯自然音指板速认 vs 等音变化音五线谱视奏选型对比、
 * MIDI 十二平均律频率公式与 Web Crypto / Web Audio 本地零上传隐私边界及站内互链。
 */
export async function NotePracticeGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomNoteGenerator.guide' });

  const headCell =
    'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="note-practice-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="note-practice-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 4 种乐器随机单音视奏练习模式与音域配置对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('matrixTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colMode')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colRangeClef')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAccidentals')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTempo')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSkill')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {PRACTICE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`rows.${row.key}.mode`)}
                  </th>
                  <td className={`${cell} text-start`}>
                    <code
                      dir="ltr"
                      className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 whitespace-nowrap"
                    >
                      {row.rangeCode}
                    </code>
                    <span dir="auto" className="block mt-1 text-xs text-neutral-600">
                      {t(`rows.${row.key}.clef`)}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`rows.${row.key}.accidentals`)}
                  </td>
                  <td className={`${cell} text-start whitespace-nowrap`}>
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums"
                    >
                      {row.tempoCode}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`rows.${row.key}.skill`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 纯自然音指板反应训练 vs 等音变化音五线谱视奏训练选型对比 */}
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
                  {t('compareColNatural')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColEnharmonic')}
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
                    {t(`compareRows.${rowKey}.natural`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.enharmonic`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 十二平均律频率公式与 Web Crypto / Web Audio 本地零上传边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('tuningTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('tuningBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-primary-900 break-all tabular-nums"
          >
            f = 440 &times; 2^((n &minus; 69) / 12) Hz &middot; A4 = MIDI 69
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
            window.crypto.getRandomValues() + Web Audio API &middot; 0 uploads
          </p>
        </div>
      </div>

      {/* 4. 音乐训练相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-scale-generator" className={linkClass}>
          {t('linkScaleGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-chord-generator" className={linkClass}>
          {t('linkChordGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/melody-generator" className={linkClass}>
          {t('linkMelodyGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/rhythm-generator" className={linkClass}>
          {t('linkRhythmGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
