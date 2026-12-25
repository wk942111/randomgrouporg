import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { ARCHETYPES, ARCHETYPE_ORDER, type ArchetypeId } from './conlangEngine';

const COMPARE_ROWS = ['consistency', 'pronounceability', 'reproducibility', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 1) 6 种奇幻/科幻人造语言音系原型声学质感与音节结构对照表；
 * 2) 系统化音系规则+种子造语引擎 vs 零散无规则乱码拼字选型对比；
 * 3) 音位配列与确定性哈希词典映射算法、Web Crypto 初始种子与浏览器本地零上传隐私边界；
 * 4) 奇幻造词与世界观构建工具集群互链。
 */
export async function FantasyLanguageGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.fantasyLanguageGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="fantasy-language-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="fantasy-language-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6 种奇幻/科幻人造语言音系原型对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('archetypeTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colArchetype')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colConsonants')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colVowels')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSyllables')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colWorldFit')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ARCHETYPE_ORDER.map((id: ArchetypeId, index: number) => {
                const profile = ARCHETYPES[id];
                return (
                  <tr key={id} className={index === 0 ? 'bg-primary-50/40' : undefined}>
                    <th
                      scope="row"
                      dir="auto"
                      className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                    >
                      {t(`archetypeRows.${id}.name`)}
                    </th>
                    <td dir="auto" className={`${cell} text-start`}>
                      {t(`archetypeRows.${id}.consonants`)}
                    </td>
                    <td dir="auto" className={`${cell} text-start`}>
                      <span dir="ltr" className="font-mono text-xs text-primary-700 font-semibold me-1.5">
                        {profile.vowelRatioLabel}
                      </span>
                      <span>{t(`archetypeRows.${id}.vowels`)}</span>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <code
                        dir="ltr"
                        className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                      >
                        {profile.templateDisplay}
                      </code>
                    </td>
                    <td dir="auto" className={`${cell} text-start`}>
                      {t(`archetypeRows.${id}.worldFit`)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 系统化造语引擎 vs 零散乱码拼字对比 */}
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
                  {t('compareColSystematic')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColGibberish')}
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
                    {t(`compareRows.${rowKey}.systematic`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.gibberish`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 音位配列与确定性哈希算法 + Web Crypto 零上传隐私边界 */}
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
            FNV1a(seed + phonology + lemma) &rarr; CV / CVC / CCV / V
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
            seed = window.crypto.getRandomValues() &middot; 0 KB uploaded
          </p>
        </div>
      </div>

      {/* 4. 世界观与命名集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-language-generator" className={linkClass}>
          {t('linkRandomLanguage')}
        </LocalizedLink>
        <LocalizedLink href="/fake-word-generator" className={linkClass}>
          {t('linkFakeWord')}
        </LocalizedLink>
        <LocalizedLink href="/kingdom-name-generator" className={linkClass}>
          {t('linkKingdomName')}
        </LocalizedLink>
        <LocalizedLink href="/fantasy-map-maker" className={linkClass}>
          {t('linkFantasyMap')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-name-generator" className={linkClass}>
          {t('linkDndName')}
        </LocalizedLink>
      </div>
    </section>
  );
}
