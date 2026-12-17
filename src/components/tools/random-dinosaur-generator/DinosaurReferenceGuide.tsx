import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface EraRow {
  key: 'triassic' | 'jurassic' | 'cretaceous';
  timeRange: string;
  genera: string;
  highlight?: boolean;
}

const ERA_ROWS: EraRow[] = [
  {
    key: 'triassic',
    timeRange: '252–201 Ma',
    genera: 'Coelophysis, Herrerasaurus, Plateosaurus',
  },
  {
    key: 'jurassic',
    timeRange: '201–145 Ma',
    genera: 'Allosaurus, Brachiosaurus, Stegosaurus',
  },
  {
    key: 'cretaceous',
    timeRange: '145–66 Ma',
    genera: 'Tyrannosaurus, Triceratops, Ankylosaurus',
    highlight: true,
  },
];

const ORDER_COMPARE_ROWS = ['pelvis', 'cladesDiet', 'timeline', 'nonDinosaurBoundary'] as const;

/**
 * 服务端深度参考模块：
 * 中生代三大地质纪恐龙演化对照表、蜥臀目 vs 鸟臀目核心差异对比表、
 * 非鸟恐龙数据边界与 Web Crypto 零上传隐私说明，以及站内集群互链。
 */
export async function DinosaurReferenceGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomDinosaurGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="dinosaur-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="dinosaur-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 中生代三大地质纪恐龙演化特征与代表属对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('eraTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colEra')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTimeRange')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colClimate')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGenera')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHighlight')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ERA_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`eras.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <span
                      dir="ltr"
                      className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 tabular-nums"
                    >
                      {row.timeRange}
                    </span>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`eras.${row.key}.climate`)}
                  </td>
                  <td dir="ltr" className="px-2.5 sm:px-3 py-2.5 align-top text-start italic text-neutral-800 break-words">
                    {row.genera}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`eras.${row.key}.highlight`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 蜥臀目（Saurischia）与鸟臀目（Ornithischia）核心差异对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('orderCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('orderCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('orderColDimension')}
                </th>
                <th scope="col" className={headCell}>
                  {t('orderColSaurischia')}
                </th>
                <th scope="col" className={headCell}>
                  {t('orderColOrnithischia')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ORDER_COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`orderRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`orderRows.${rowKey}.saurischia`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`orderRows.${rowKey}.ornithischia`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 古生物非鸟恐龙界定与 Web Crypto 本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('datasetTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('datasetBody')}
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
            window.crypto.getRandomValues(new Uint32Array(1))
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-animal-generator" className={linkClass}>
          {t('linkAnimalGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-fact-generator" className={linkClass}>
          {t('linkFactGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-drawing-generator" className={linkClass}>
          {t('linkDrawingGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-element-generator" className={linkClass}>
          {t('linkElementGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
