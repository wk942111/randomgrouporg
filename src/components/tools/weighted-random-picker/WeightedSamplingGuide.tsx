import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface AlgorithmRow {
  key: 'cdfLinear' | 'cdfBinary' | 'voseAlias' | 'withoutRep';
  preprocess: string;
  drawTime: string;
  highlight?: boolean;
}

const ALGORITHM_ROWS: AlgorithmRow[] = [
  { key: 'cdfLinear', preprocess: 'O(n)', drawTime: 'O(n)' },
  { key: 'cdfBinary', preprocess: 'O(n)', drawTime: 'O(log n)', highlight: true },
  { key: 'voseAlias', preprocess: 'O(n)', drawTime: 'O(1)' },
  { key: 'withoutRep', preprocess: 'O(n)', drawTime: 'O(k·n)' },
];

const MODE_ROWS = ['formula', 'repeats', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 加权随机算法复杂度对比表、等概率 vs 有/无放回抽样选型对比、
 * 5:3:2 精确概率与重归一化算例、53-bit Web Crypto 零上传边界说明及站内互链。
 */
export async function WeightedSamplingGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.weightedPicker.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="weighted-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="weighted-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 加权随机算法选型与复杂度对比表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('algoTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colAlgorithm')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colPreprocess')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDrawTime')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colWithoutReplacement')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colScale')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {ALGORITHM_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`algos.${row.key}.name`)}
                  </th>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.preprocess}
                    </code>
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800">
                      {row.drawTime}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`algos.${row.key}.withoutReplacement`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`algos.${row.key}.scale`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 等概率抽签 vs 有放回 / 无放回加权抽样选型对比 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('modeCompareTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('modeCompareIntro')}
        </p>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('modeColFactor')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColUniform')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColWithRep')}
                </th>
                <th scope="col" className={headCell}>
                  {t('modeColWithoutRep')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {MODE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                  >
                    {t(`modeRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.uniform`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.withRep`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`modeRows.${rowKey}.withoutRep`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 数值示例（5:3:2 -> 50%/30%/20%）与 Web Crypto 零上传隐私边界 */}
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
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                w = 5
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-primary-700 tabular-nums">
                50.0%
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                w = 3
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                30.0% → 60.0%
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="ltr" className="text-xs font-medium text-neutral-500 tabular-nums">
                w = 2
              </dt>
              <dd dir="ltr" className="mt-0.5 text-xs sm:text-sm font-bold text-neutral-900 tabular-nums">
                20.0% → 40.0%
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
            u = (Uint21 &times; 2³² + Uint32) / 2⁵³ &isin; [0, 1)
          </p>
        </div>
      </div>

      {/* 4. 相关工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-name-picker" className={linkClass}>
          {t('linkNamePicker')}
        </LocalizedLink>
        <LocalizedLink href="/list-randomizer" className={linkClass}>
          {t('linkListRandomizer')}
        </LocalizedLink>
        <LocalizedLink href="/draft-order-generator" className={linkClass}>
          {t('linkDraftOrder')}
        </LocalizedLink>
      </div>
    </section>
  );
}
