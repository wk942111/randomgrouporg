import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { TOTAL_BIRD_COUNT } from '@/utils/birdData';

interface HabitatRow {
  key: 'forest' | 'wetland' | 'coastal' | 'grassland' | 'alpine' | 'rainforest';
  wingspanRange: string;
}

const HABITAT_ROWS: readonly HabitatRow[] = [
  { key: 'forest', wingspanRange: '17–170 cm' },
  { key: 'wetland', wingspanRange: '20–260 cm' },
  { key: 'coastal', wingspanRange: '30–350 cm' },
  { key: 'grassland', wingspanRange: '15–275 cm' },
  { key: 'alpine', wingspanRange: '27–320 cm' },
  { key: 'rainforest', wingspanRange: '6–224 cm' },
];

const GUILD_ROWS = ['raptors', 'waterbirds', 'passerines', 'seabirds', 'tropicalClimbers'] as const;

/**
 * 服务端深度参考模块：
 * 6 大生态栖息地鸟类目科与翼展形态适应表、5 类鸟群创作/教学对比矩阵、
 * 156 种离线数据集无放回抽样原理与零上传隐私边界、以及自然/创作工具集群互链。
 */
export async function RandomBirdGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomBirdGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="bird-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="bird-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 6 大生态栖息地鸟类目科代表、翼展区间与形态适应特征表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('habitatTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colHabitat')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colOrders')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colWingspan')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colMorphology')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colFocus')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {HABITAT_ROWS.map((row) => (
                <tr key={row.key}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`habitats.${row.key}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`habitats.${row.key}.orders`)}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span
                      dir="ltr"
                      className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums"
                    >
                      {row.wingspanRange}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`habitats.${row.key}.morphology`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`habitats.${row.key}.focus`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 猛禽、水禽涉禽、鸣禽、海鸟与热带攀禽选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('guildCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('guildCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('guildColGroup')}
                </th>
                <th scope="col" className={headCell}>
                  {t('guildColSilhouette')}
                </th>
                <th scope="col" className={headCell}>
                  {t('guildColPlumage')}
                </th>
                <th scope="col" className={headCell}>
                  {t('guildColMigration')}
                </th>
                <th scope="col" className={headCell}>
                  {t('guildColBestUse')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {GUILD_ROWS.map((guildKey) => (
                <tr key={guildKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`guilds.${guildKey}.name`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`guilds.${guildKey}.silhouette`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`guilds.${guildKey}.plumage`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`guilds.${guildKey}.migration`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`guilds.${guildKey}.bestUse`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 无放回随机采样架构与 100% 本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <dl className="grid grid-cols-1 min-[380px]:grid-cols-3 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                {t('statSpeciesLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-bold text-primary-700 tabular-nums">
                {TOTAL_BIRD_COUNT}
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                {t('statHabitatsLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-bold text-neutral-900 tabular-nums">
                6
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                {t('statBatchLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-bold text-neutral-900 tabular-nums">
                1–12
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
            window.crypto.getRandomValues() &rarr; Fisher–Yates slice(0, k)
          </p>
        </div>
      </div>

      {/* 4. 自然生物与创意速写集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-animal-generator" className={linkClass}>
          {t('linkAnimalGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-fish-generator" className={linkClass}>
          {t('linkFishGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-dinosaur-generator" className={linkClass}>
          {t('linkDinosaurGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-drawing-generator" className={linkClass}>
          {t('linkDrawingGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
