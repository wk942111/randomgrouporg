import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

const FORMAT_ROWS = ['classroomReview', 'triviaNight', 'academicBowl', 'quietLibrary'] as const;
const COMPARE_ROWS = ['latency', 'offline', 'setup', 'privacy'] as const;

/**
 * 服务端深度参考模块：
 * 1. 课堂与派对 4 种知识竞赛抢答赛制参数配置参考表
 * 2. 本地同屏键盘/触控抢答器 vs 多端联网同步抢答器选型对比
 * 3. performance.now() 单调时钟互斥锁 + Web Audio 本地合成 + Web Crypto 先手抽签与零上传边界
 * 4. 站内课堂与活动工具集群互链
 */
export async function OnlineBuzzerGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.onlineBuzzer.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="online-buzzer-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="online-buzzer-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 课堂与派对 4 种知识竞赛抢答赛制参数配置参考表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('formatTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colFormat')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTeams')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLockout')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPenalty')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAudioTimer')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {FORMAT_ROWS.map((rowKey, idx) => (
                <tr key={rowKey} className={idx === 0 ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`formats.${rowKey}.name`)}
                  </th>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap font-medium text-neutral-800 tabular-nums">
                    {t(`formats.${rowKey}.teams`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formats.${rowKey}.lockout`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formats.${rowKey}.penalty`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`formats.${rowKey}.audioTimer`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 本地同屏抢答器 vs 多端联网同步抢答器选型对比 */}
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
                  {t('compareColLocal')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColNetwork')}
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
                  <td dir="auto" className={`${cell} text-start bg-primary-50/30`}>
                    {t(`compareRows.${rowKey}.local`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.network`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层算法与 100% 浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algoTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algoBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            Δt = performance.now() − t₀ (ms) · Web Audio API · crypto.getRandomValues()
          </p>
        </div>

        <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('privacyTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
            {t('privacyBody')}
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
        <LocalizedLink href="/random-trivia-generator" className={linkClass}>
          {t('linkTriviaGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-team-generator" className={linkClass}>
          {t('linkTeamGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-name-picker" className={linkClass}>
          {t('linkNamePicker')}
        </LocalizedLink>
      </div>
    </section>
  );
}
