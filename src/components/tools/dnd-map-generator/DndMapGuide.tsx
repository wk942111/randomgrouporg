import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ScaleRow {
  key: 'skirmish' | 'outdoorBattle' | 'localSite' | 'hexcrawl' | 'kingdom';
  cellScale: string;
  highlight?: boolean;
}

const SCALE_ROWS: ScaleRow[] = [
  { key: 'skirmish', cellScale: '5 ft' },
  { key: 'outdoorBattle', cellScale: '5 ft', highlight: true },
  { key: 'localSite', cellScale: '10–50 ft' },
  { key: 'hexcrawl', cellScale: '6 mi', highlight: true },
  { key: 'kingdom', cellScale: '24–60 mi' },
];

const COMPARE_ROWS = ['gridScale', 'prepFocus', 'vttRole'] as const;

/**
 * 服务端深度参考模块：
 * 5 种桌面跑团地图尺度与 VTT 适配表、户外战术战棋图 vs 区域六边形 Hexcrawl vs 室内地牢迷宫选型对比、
 * 分形值噪声 fBm + 泊松盘采样 + Web Crypto 初始种子零上传说明，以及站内集群互链。
 */
export async function DndMapGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.dndMapGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="dnd-map-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="dnd-map-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 5 种桌面跑团地图尺度规格与 VTT 适配表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('scaleTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colScaleType')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGridType')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCellScale')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTerrain')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colUseCase')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {SCALE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`scales.${row.key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`scales.${row.key}.grid`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.cellScale}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`scales.${row.key}.terrain`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`scales.${row.key}.useCase`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 户外战术战棋图 vs 区域六边形 Hexcrawl vs 室内地牢迷宫选型对比 */}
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
                  {t('compareColBattlemap')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColHexcrawl')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColDungeon')}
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
                    {t(`compareRows.${rowKey}.battlemap`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.hexcrawl`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.dungeon`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 程序化地形引擎与本地零上传隐私边界 */}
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
            crypto.getRandomValues() &rarr; Seed &rarr; Mulberry32 + 4-Octave fBm + Poisson-Disc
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

      {/* 4. 相关跑团工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/dnd-encounter-generator" className={linkClass}>
          {t('linkEncounter')}
        </LocalizedLink>
        <LocalizedLink href="/maze-generator" className={linkClass}>
          {t('linkMaze')}
        </LocalizedLink>
        <LocalizedLink href="/kingdom-name-generator" className={linkClass}>
          {t('linkKingdom')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-dice-roller" className={linkClass}>
          {t('linkDice')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-shop-generator" className={linkClass}>
          {t('linkShop')}
        </LocalizedLink>
      </div>
    </section>
  );
}
