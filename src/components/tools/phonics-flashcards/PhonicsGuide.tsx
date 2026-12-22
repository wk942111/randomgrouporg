import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface StageRow {
  key: 'cvc' | 'blends' | 'digraphs' | 'cvce' | 'vowelTeams';
  patterns: string;
  examples: string;
}

const STAGE_ROWS: StageRow[] = [
  { key: 'cvc', patterns: 'C-V-C (a, e, i, o, u)', examples: 'cat, bed, pig, dog, sun' },
  { key: 'blends', patterns: 'bl, cl, cr, fl, fr, st, tr', examples: 'clap, crab, flag, star, trip' },
  { key: 'digraphs', patterns: 'sh, ch, th, ph, wh', examples: 'ship, chip, thin, phone, whale' },
  { key: 'cvce', patterns: 'a_e, i_e, o_e, u_e', examples: 'cake, bike, bone, cube, flute' },
  { key: 'vowelTeams', patterns: 'ai, ay, ea, ee, oa, oi, ou', examples: 'rain, leaf, boat, coin, cloud' },
];

const COMPARE_ROWS = ['mechanism', 'examples', 'cadence', 'pairing'] as const;

/**
 * 服务端深度参考模块：
 * 英语自然拼读 5 阶音素结构与例词教学进度表、自然拼读抽卡 vs 高频视觉词（Sight Words）分工对比、
 * Web Crypto Fisher-Yates 无放回抽卡与错题重练算法说明、儿童友好本地零上传语音边界及站内互链。
 */
export async function PhonicsGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.phonicsFlashcards.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="phonics-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="phonics-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 英语自然拼读 5 阶音素结构与例词教学进度表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('stageTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colStage')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPattern')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExamples')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGrade')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFocus')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {STAGE_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`stages.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start">
                    <code
                      dir="ltr"
                      className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.patterns}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start">
                    <span dir="ltr" className="inline-block font-medium text-neutral-800">
                      {row.examples}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start whitespace-nowrap`}>
                    {t(`stages.${row.key}.grade`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`stages.${row.key}.focus`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 自然拼读随机抽卡 vs 高频视觉词（Sight Words）启蒙阅读分工对比 */}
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
                  {t('compareColPhonics')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColSightWords')}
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
                    {t(`compareRows.${rowKey}.phonics`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.sightWords`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 底层随机算法（Web Crypto Fisher-Yates + 错题重练）与儿童友好零上传隐私边界 */}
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
            crypto.getRandomValues() &rarr; Fisher-Yates &rarr; Practice-Again Queue (2x weight)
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
            window.speechSynthesis (local) &middot; 0 uploads &middot; Child-directed safe
          </p>
        </div>
      </div>

      {/* 4. 相关课堂与识字工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/spelling-test-generator" className={linkClass}>
          {t('linkSpellingTest')}
        </LocalizedLink>
        <LocalizedLink href="/random-letter-generator" className={linkClass}>
          {t('linkLetterGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-word-generator" className={linkClass}>
          {t('linkWordGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/5-letter-word-generator" className={linkClass}>
          {t('linkFiveLetterWord')}
        </LocalizedLink>
      </div>
    </section>
  );
}
