import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface FusePresetRow {
  key: 'blitz' | 'classic' | 'classroom' | 'marathon';
  range: string;
  expected: string;
  players: string;
  highlight?: boolean;
}

const FUSE_PRESET_ROWS: FusePresetRow[] = [
  { key: 'blitz', range: '5–15 s', expected: '10.0 s', players: '3–6' },
  { key: 'classic', range: '10–30 s', expected: '20.0 s', players: '5–12', highlight: true },
  { key: 'classroom', range: '15–45 s', expected: '30.0 s', players: '8–24' },
  { key: 'marathon', range: '30–90 s', expected: '60.0 s', players: '12–35+' },
];

const COMPARE_ROWS = ['gaming', 'focus', 'tension', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 暗引信区间预设与课堂/派对玩法选型表、未知随机暗引信 vs 固定可见倒计时对比、
 * Web Crypto 均匀分布与单调时钟零上传说明、相关集群工具互链。
 */
export async function BombTimerGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.bombTimer.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="bomb-timer-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="bomb-timer-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 随机暗引信区间预设与课堂/派对玩法选型表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('presetTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colPreset')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExpected')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPace')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPlayers')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGames')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {FUSE_PRESET_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    <span dir="ltr" className="tabular-nums">
                      {row.range}
                    </span>
                    <span dir="auto" className="block text-xs font-normal text-neutral-500">
                      {t(`presets.${row.key}.name`)}
                    </span>
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums"
                    >
                      {row.expected}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`presets.${row.key}.pace`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap text-neutral-700">
                    <span dir="ltr" className="tabular-nums">
                      {row.players}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`presets.${row.key}.games`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 未知随机暗引信 vs 固定可见倒计时选型对比 */}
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
                  {t('compareColHidden')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColFixed')}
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
                    {t(`compareRows.${rowKey}.hidden`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.fixed`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 算法与零上传隐私边界 */}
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
            T &sim; Uniform[T_min, T_max] &middot; E[T] = (T_min + T_max) / 2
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
            crypto.getRandomValues() + performance.now() + Web Audio API
          </p>
        </div>
      </div>

      {/* 4. 集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/classroom-timer" className={linkClass}>
          {t('linkClassroomTimer')}
        </LocalizedLink>
        <LocalizedLink href="/charades-generator" className={linkClass}>
          {t('linkCharades')}
        </LocalizedLink>
        <LocalizedLink href="/random-word-generator" className={linkClass}>
          {t('linkWordGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-name-picker" className={linkClass}>
          {t('linkNamePicker')}
        </LocalizedLink>
        <LocalizedLink href="/random-trivia-generator" className={linkClass}>
          {t('linkTrivia')}
        </LocalizedLink>
      </div>
    </section>
  );
}
