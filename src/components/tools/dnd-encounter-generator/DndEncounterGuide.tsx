import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface ThresholdRow {
  key: 'lv1' | 'lv3' | 'lv5' | 'lv8' | 'lv11' | 'lv15' | 'lv20';
  easy: string;
  medium: string;
  hard: string;
  deadly: string;
  highlight?: boolean;
}

const THRESHOLD_ROWS: ThresholdRow[] = [
  { key: 'lv1', easy: '25 XP', medium: '50 XP', hard: '75 XP', deadly: '100 XP' },
  { key: 'lv3', easy: '75 XP', medium: '150 XP', hard: '225 XP', deadly: '400 XP' },
  { key: 'lv5', easy: '250 XP', medium: '500 XP', hard: '750 XP', deadly: '1,100 XP', highlight: true },
  { key: 'lv8', easy: '450 XP', medium: '900 XP', hard: '1,400 XP', deadly: '2,100 XP' },
  { key: 'lv11', easy: '800 XP', medium: '1,600 XP', hard: '2,400 XP', deadly: '3,600 XP' },
  { key: 'lv15', easy: '1,400 XP', medium: '2,800 XP', hard: '4,300 XP', deadly: '6,400 XP' },
  { key: 'lv20', easy: '2,800 XP', medium: '5,700 XP', hard: '8,500 XP', deadly: '12,700 XP' },
];

interface MultiplierRow {
  key: 'm1' | 'm2' | 'm3to6' | 'm7to10' | 'm11to14' | 'm15plus';
  smallParty: string;
  standardParty: string;
  largeParty: string;
  highlight?: boolean;
}

const MULTIPLIER_ROWS: MultiplierRow[] = [
  { key: 'm1', smallParty: '1.5×', standardParty: '1.0×', largeParty: '0.5×' },
  { key: 'm2', smallParty: '2.0×', standardParty: '1.5×', largeParty: '1.0×' },
  { key: 'm3to6', smallParty: '2.5×', standardParty: '2.0×', largeParty: '1.5×', highlight: true },
  { key: 'm7to10', smallParty: '3.0×', standardParty: '2.5×', largeParty: '2.0×' },
  { key: 'm11to14', smallParty: '4.0×', standardParty: '3.0×', largeParty: '2.5×' },
  { key: 'm15plus', smallParty: '5.0×', standardParty: '4.0×', largeParty: '3.0×' },
];

const COMPARE_ROWS = ['actionEconomy', 'burstRisk', 'resourceDrain', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * D&D 5e 角色等级 XP 难度阈值表与怪物数量乘数表、单只高 CR Boss vs 混合小怪群战 vs 分波增援战对比、
 * 4×Lv5 实战 XP 预算算例、Web Crypto 零上传隐私边界说明与跑团工具集群互链。
 */
export async function DndEncounterGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.dndEncounterGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const numCell =
    'px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap tabular-nums text-neutral-800';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="dnd-encounter-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="dnd-encounter-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. D&D 5e 角色等级 XP 难度阈值与怪物数量乘数速查表 */}
      <div className="space-y-4 min-w-0">
        <div className="space-y-2 min-w-0">
          <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
            {t('thresholdTableTitle')}
          </h3>
          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className={headCell}>
                    {t('colParam')}
                  </th>
                  <th scope="col" className={headCell}>
                    {t('colEasy')}
                  </th>
                  <th scope="col" className={headCell}>
                    {t('colMedium')}
                  </th>
                  <th scope="col" className={headCell}>
                    {t('colHard')}
                  </th>
                  <th scope="col" className={headCell}>
                    {t('colDeadly')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {THRESHOLD_ROWS.map((row) => (
                  <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                    <th
                      scope="row"
                      dir="auto"
                      className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                    >
                      {t(`levels.${row.key}`)}
                    </th>
                    <td dir="ltr" className={numCell}>
                      {row.easy}
                    </td>
                    <td dir="ltr" className={numCell}>
                      {row.medium}
                    </td>
                    <td dir="ltr" className={numCell}>
                      {row.hard}
                    </td>
                    <td dir="ltr" className={`${numCell} font-semibold text-neutral-900`}>
                      {row.deadly}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 1b. 怪物数量与小队人数乘数速查表 */}
        <div className="space-y-2 min-w-0">
          <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
            {t('multiplierTableTitle')}
          </h3>
          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className={headCell}>
                    {t('multColMonsters')}
                  </th>
                  <th scope="col" className={headCell}>
                    {t('multColSmall')}
                  </th>
                  <th scope="col" className={headCell}>
                    {t('multColStandard')}
                  </th>
                  <th scope="col" className={headCell}>
                    {t('multColLarge')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {MULTIPLIER_ROWS.map((row) => (
                  <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                    <th
                      scope="row"
                      dir="auto"
                      className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                    >
                      {t(`multipliers.${row.key}`)}
                    </th>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <code
                        dir="ltr"
                        className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums"
                      >
                        {row.smallParty}
                      </code>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <code
                        dir="ltr"
                        className="rounded bg-primary-100/70 px-1.5 py-0.5 text-xs font-mono font-semibold text-primary-900 tabular-nums"
                      >
                        {row.standardParty}
                      </code>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <code
                        dir="ltr"
                        className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums"
                      >
                        {row.largeParty}
                      </code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* 2. 单只高 CR Boss 战 vs 混合小怪群战 vs 分波增援战选型对比 */}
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
                  {t('compareColSolo')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColMixed')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColWaves')}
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
                    {t(`compareRows.${rowKey}.solo`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.mixed`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.waves`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 实战 XP 算例 & Web Crypto 零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('exampleTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('exampleBody')}
          </p>
          <dl className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500">
                {t('exampleBaseLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                1,500 XP
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500">
                {t('exampleMultLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                3 foes · 2.0×
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500">
                {t('exampleAdjustedLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-primary-700 tabular-nums">
                3,000 XP
              </dd>
            </div>
          </dl>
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
            Adjusted XP = &Sigma;(Monster XP &times; Count) &times; Mult(N, PartySize)
          </p>
        </div>
      </div>

      {/* 4. 相关跑团工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/dnd-dice-roller" className={linkClass}>
          {t('linkDndDiceRoller')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-stat-roller" className={linkClass}>
          {t('linkDndStatRoller')}
        </LocalizedLink>
        <LocalizedLink href="/dice-roller" className={linkClass}>
          {t('linkDiceRoller')}
        </LocalizedLink>
        <LocalizedLink href="/dnd-shop-generator" className={linkClass}>
          {t('linkDndShopGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
