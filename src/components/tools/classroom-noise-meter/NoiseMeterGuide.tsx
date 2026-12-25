import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface VoiceLevelRow {
  key: 'level0' | 'level1' | 'level2' | 'level3';
  decibels: string;
  badgeClass: string;
}

const VOICE_LEVEL_ROWS: VoiceLevelRow[] = [
  { key: 'level0', decibels: '30–45 dB', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200' },
  { key: 'level1', decibels: '46–58 dB', badgeClass: 'bg-sky-100 text-sky-800 border-sky-200' },
  { key: 'level2', decibels: '59–70 dB', badgeClass: 'bg-amber-100 text-amber-800 border-amber-200' },
  { key: 'level3', decibels: '71–82 dB', badgeClass: 'bg-rose-100 text-rose-800 border-rose-200' },
];

const COMPARE_ROWS = ['ageGroup', 'regulation', 'visibility', 'classroomTip'] as const;

/**
 * 服务端深度参考模块：
 * 课堂 4 档声音等级（Voice Levels 0–3）分贝对照与管理策略表、
 * 游戏化视觉反馈 vs 纯数字分贝表选型对比、
 * Web Audio API RMS 算法与零录音零上传本地隐私边界说明，以及课堂工具集群互链。
 */
export async function NoiseMeterGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.classroomNoiseMeter.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="noise-meter-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="noise-meter-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Classroom Voice Levels 0–3 Reference Table */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('levelsTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colLevel')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colActivity')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDecibels')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colColor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCue')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {VOICE_LEVEL_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`levels.${row.key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`levels.${row.key}.activity`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.decibels}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span
                      dir="auto"
                      className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${row.badgeClass}`}
                    >
                      {t(`levels.${row.key}.color`)}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`levels.${row.key}.cue`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Gamified Visual Feedback vs. Numeric Decibel Meter Comparison */}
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
                  {t('compareColVisual')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColNumeric')}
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
                    {t(`compareRows.${rowKey}.visual`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.numeric`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Audio RMS Algorithm & Browser-Local Privacy Architecture */}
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
            className="rounded-lg border border-primary-200/80 bg-white px-3 py-2 text-xs font-mono text-neutral-800 break-all"
          >
            dB_rel = clamp(20 &times; log₁₀(RMS) + 95 + offset, 30, 100)
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-emerald-950 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-emerald-900/90 break-words">
            {t('privacyBody')}
          </p>
        </div>
      </div>

      {/* 4. Classroom Tool Cluster Internal Links */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/classroom-timer" className={linkClass}>
          {t('linkClassroomTimer')}
        </LocalizedLink>
        <LocalizedLink href="/seating-chart-generator" className={linkClass}>
          {t('linkSeatingChart')}
        </LocalizedLink>
        <LocalizedLink href="/random-name-picker" className={linkClass}>
          {t('linkNamePicker')}
        </LocalizedLink>
        <LocalizedLink href="/random-team-generator" className={linkClass}>
          {t('linkTeamGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
