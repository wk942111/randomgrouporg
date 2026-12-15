import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import type { ArchetypeId } from '@/utils/kingdomName';

interface ArchetypeGuideRow {
  key: ArchetypeId;
  prefixes: string;
  suffixes: string;
}

const ARCHETYPE_ROWS: readonly ArchetypeGuideRow[] = [
  { key: 'highlandNordic', prefixes: 'Skald-, Valk-, Frost-, Krag-', suffixes: '-heim, -gard, -mark, -fjord' },
  { key: 'desertEmpire', prefixes: 'Qar-, Zahr-, Sahr-, Noor-', suffixes: '-abad, -astan, -qir, -kand' },
  { key: 'islandArchipelago', prefixes: 'Pelag-, Maris-, Vela-, Thal-', suffixes: '-is, -os, -haven, -reach' },
  { key: 'forestElven', prefixes: 'Syl-, Ael-, Loth-, Elen-', suffixes: '-wyn, -dor, -riel, -glade' },
  { key: 'steamIndustrial', prefixes: 'Iron-, Brass-, Cog-, Harrow-', suffixes: '-ford, -wick, -spire, -works' },
  { key: 'easternDynasty', prefixes: 'Tian-, Long-, Qing-, Xuan-', suffixes: '-zhou, -jing, -yuan, -cheng' },
];

const METHOD_ROWS = ['mechanism', 'strength', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 1. 奇幻世界观 6 大文化/地形原型词根与政体命名参考表
 * 2. 地貌命名法 vs 王朝姓氏命名法 vs 音素拼缀法选型对比表
 * 3. 多语系音素构词算法与 100% 浏览器本地零上传隐私边界说明
 * 4. 相关奇幻与跑团工具集群互链
 */
export async function KingdomNameGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.kingdomNameGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="kingdom-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="kingdom-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6 大文化/地形原型词根与政体命名参考表 */}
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
                  {t('colPrefixes')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSuffixes')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGovTitles')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGenreFit')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ARCHETYPE_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`archetypeRows.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start align-top">
                    <code
                      dir="ltr"
                      className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 break-words"
                    >
                      {row.prefixes}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start align-top">
                    <code
                      dir="ltr"
                      className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 break-words"
                    >
                      {row.suffixes}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`archetypeRows.${row.key}.govTitles`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`archetypeRows.${row.key}.genreFit`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 地貌命名法 vs 王朝姓氏命名法 vs 音素拼缀法选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('methodCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('methodCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('methodColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('methodColTopographic')}
                </th>
                <th scope="col" className={headCell}>
                  {t('methodColDynastic')}
                </th>
                <th scope="col" className={headCell}>
                  {t('methodColPhonemic')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {METHOD_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`methodRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`methodRows.${rowKey}.topographic`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`methodRows.${rowKey}.dynastic`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`methodRows.${rowKey}.phonemic`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 多语系音素算法与浏览器本地零上传隐私边界 */}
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
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-words"
          >
            6 archetypes &times; 16 prefixes &times; 12 suffixes = 1,152 realm roots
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
            className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-words"
          >
            crypto.getRandomValues() &middot; Fisher&ndash;Yates &middot; #kingdom= local hash
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/fantasy-name-generator" className={linkClass}>
          {t('linkFantasyName')}
        </LocalizedLink>
        <LocalizedLink href="/random-planet-generator" className={linkClass}>
          {t('linkPlanetGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-stat-roller" className={linkClass}>
          {t('linkDndStatRoller')}
        </LocalizedLink>
      </div>
    </section>
  );
}
