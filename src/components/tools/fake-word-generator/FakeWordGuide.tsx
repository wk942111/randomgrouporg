import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface PhonotacticRow {
  key: 'english' | 'latin' | 'elvish' | 'scifi';
  template: string;
  sample: string;
  highlight?: boolean;
}

const PHONOTACTIC_ROWS: PhonotacticRow[] = [
  { key: 'english', template: '(C)(C)V(C)(C)', sample: 'bra·vok·en', highlight: true },
  { key: 'latin', template: '(C)V · CV · CVC', sample: 've·lu·mis' },
  { key: 'elvish', template: '(C)VV · LV · LVC', sample: 'ae·la·rien' },
  { key: 'scifi', template: 'CV(C) · KV(C)', sample: 'kex·vo·ran' },
];

const COMPARE_ROWS = ['structure', 'phonics', 'branding', 'conlang'] as const;

/**
 * 服务端深度参考模块：
 * 4 套音位规则体系对照表、可读伪词（Pseudowords）vs 纯随机字母串选型对比、
 * Onset-Nucleus-Coda 马尔可夫状态机与 Web Crypto 零上传隐私边界及站内互链。
 */
export async function FakeWordGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.fakeWordGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="fake-word-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="fake-word-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 4 套音位规则体系对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('systemTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colSystem')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTemplate')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colProfile')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDifficulty')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBestFor')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {PHONOTACTIC_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    <div>{t(`systems.${row.key}.name`)}</div>
                    <code
                      dir="ltr"
                      className="mt-1 inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono font-normal text-primary-700"
                    >
                      {row.sample}
                    </code>
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                    >
                      {row.template}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`systems.${row.key}.profile`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`systems.${row.key}.difficulty`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`systems.${row.key}.bestFor`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 可读伪词（Pseudowords）vs 纯随机字母串选型对比 */}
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
                  {t('compareColPseudoword')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColRandomString')}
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
                    {t(`compareRows.${rowKey}.pseudoword`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.randomString`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 马尔可夫音节状态机与 Web Crypto 零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-primary-800 break-all"
          >
            Syllable = Onset + Nucleus + Coda &rarr; bra&middot;vok&middot;en (CCV&middot;CVC&middot;VC)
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
            window.crypto.getRandomValues(Uint32Array) &rarr; Rejection Sampling (100% Local)
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-word-generator" className={linkClass}>
          {t('linkWordGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/5-letter-word-generator" className={linkClass}>
          {t('linkFiveLetterWord')}
        </LocalizedLink>
        <LocalizedLink href="/word-scramble-generator" className={linkClass}>
          {t('linkWordScramble')}
        </LocalizedLink>
        <LocalizedLink href="/fantasy-name-generator" className={linkClass}>
          {t('linkFantasyName')}
        </LocalizedLink>
      </div>
    </section>
  );
}
