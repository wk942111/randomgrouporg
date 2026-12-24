import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface TemplateSpecRow {
  key: 'continent' | 'twinContinents' | 'archipelago' | 'islandChain';
  seaLevel: string;
  settlements: string;
  highlight?: boolean;
}

const TEMPLATE_SPEC_ROWS: TemplateSpecRow[] = [
  { key: 'continent', seaLevel: '42%–50%', settlements: '8–12', highlight: true },
  { key: 'twinContinents', seaLevel: '48%–55%', settlements: '10–15' },
  { key: 'archipelago', seaLevel: '58%–68%', settlements: '8–14', highlight: true },
  { key: 'islandChain', seaLevel: '60%–72%', settlements: '6–10' },
];

const COMPARE_ROWS = ['scale', 'prepPhase', 'layers', 'exportUse'] as const;

/**
 * 服务端深度参考模块：
 * 4 种程序化地形模板参数配置表、大世界地图 vs 5ft 战术战棋图分工对比、
 * Web Crypto 32-bit 种子 + 分形噪声 + Voronoi 政权算法与本地零上传隐私边界说明，及站内集群互链。
 */
export async function FantasyMapGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.fantasyMapMaker.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="fantasy-map-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="fantasy-map-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 4 种程序化地形模板与奇幻世界地图随机参数配置表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('templateTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colTemplate')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSeaLevel')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colClimateSpan')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSettlements')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBestFor')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {TEMPLATE_SPEC_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`templates.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.seaLevel}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`templates.${row.key}.climateSpan`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.settlements}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`templates.${row.key}.bestFor`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 宏观奇幻世界地图 vs 微观 5ft 战术战棋图选型对比 */}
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
                  {t('compareColWorldMap')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColBattlemap')}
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
                    {t(`compareRows.${rowKey}.worldMap`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.battlemap`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 程序化地形引擎与 100% 浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('engineTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('engineBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-700 break-all"
          >
            window.crypto.getRandomValues() &rarr; 32-bit Seed &rarr; 5-Octave fBm + Rivers + Voronoi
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

      {/* 4. 跑团与世界观创作集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/dnd-map-generator" className={linkClass}>
          {t('linkDndMap')}
        </LocalizedLink>
        <LocalizedLink href="/kingdom-name-generator" className={linkClass}>
          {t('linkKingdomName')}
        </LocalizedLink>
        <LocalizedLink href="/maze-generator" className={linkClass}>
          {t('linkMaze')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-encounter-generator" className={linkClass}>
          {t('linkEncounter')}
        </LocalizedLink>
      </div>
    </section>
  );
}
