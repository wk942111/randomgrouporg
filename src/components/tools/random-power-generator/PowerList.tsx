import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { LIMIT_GROUPS, POWER_TYPES, type PowerBank, type PowerType } from './powers';

interface PowerListProps {
  locale: string;
}

interface TypeSpec {
  type: PowerType;
  count: number;
  passiveCount: number;
  activeLimits: number;
  passiveLimits: number | null;
}

/** 精确对应 powers.ts 中的 7 类 × 20 项能力与 41 条弱点配对规则 */
const TYPE_SPECS: TypeSpec[] = [
  { type: 'elements', count: 20, passiveCount: 0, activeLimits: 23, passiveLimits: null },
  { type: 'body', count: 20, passiveCount: 10, activeLimits: 23, passiveLimits: 13 },
  { type: 'mind', count: 20, passiveCount: 8, activeLimits: 23, passiveLimits: 13 },
  { type: 'spacetime', count: 20, passiveCount: 3, activeLimits: 23, passiveLimits: 13 },
  { type: 'shape', count: 20, passiveCount: 0, activeLimits: 23, passiveLimits: null },
  { type: 'tech', count: 20, passiveCount: 2, activeLimits: 23, passiveLimits: 13 },
  { type: 'silly', count: 20, passiveCount: 9, activeLimits: 23, passiveLimits: 13 },
];

const MODE_ROWS = ['capacity', 'controls', 'bestFor'] as const;

/**
 * 超能力深度参考指南与完整词库列表（服务端组件）：
 * 1. 7 大能力分类与被动/主动弱点配对语义对比表
 * 2. 灵感模式 vs 按名单分配模式选型对比表
 * 3. Web Crypto 无偏洗牌算法与浏览器本地零上传隐私边界说明
 * 4. 相关角色创作工具集群互链
 * 5. 全部 140 项超能力与 41 项弱点服务端索引列表
 */
export async function PowerList({ locale }: PowerListProps) {
  const tUi = await getTranslations({ locale, namespace: 'tools.powerGenerator.ui' });
  const tGuide = await getTranslations({ locale, namespace: 'tools.powerGenerator.guide' });
  const powers = tUi.raw('powers') as PowerBank['powers'];
  const limits = tUi.raw('limits') as PowerBank['limits'];
  const total = POWER_TYPES.reduce((sum, type) => sum + powers[type].length, 0);
  const allLimits = LIMIT_GROUPS.flatMap((group) => limits[group]);

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <div className="space-y-8 min-w-0">
      {/* 深度参考与模式选型指南 */}
      <section
        aria-labelledby="power-guide-heading"
        className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
      >
        <div className="min-w-0">
          <h2
            id="power-guide-heading"
            dir="auto"
            className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
          >
            {tGuide('title')}
          </h2>
          <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
            {tGuide('intro')}
          </p>
        </div>

        {/* 1. 7 大超能力分类与弱点配对表 */}
        <div className="space-y-3 min-w-0">
          <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
            {tGuide('categoryTableTitle')}
          </h3>
          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className={headCell}>
                    {tGuide('colType')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tGuide('colCount')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tGuide('colPassive')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tGuide('colLimitsPool')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tGuide('colTone')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {TYPE_SPECS.map((spec) => (
                  <tr key={spec.type}>
                    <th
                      scope="row"
                      dir="auto"
                      className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words"
                    >
                      {tUi(`types.${spec.type}`)}
                    </th>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <span dir="ltr" className="tabular-nums font-medium text-neutral-800">
                        {spec.count}
                      </span>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <span dir="ltr" className="tabular-nums text-neutral-700">
                        {spec.passiveCount}
                      </span>
                    </td>
                    <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                      <code
                        dir="ltr"
                        className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800"
                      >
                        {spec.passiveLimits !== null
                          ? `${spec.activeLimits} / ${spec.passiveLimits}`
                          : `${spec.activeLimits}`}
                      </code>
                    </td>
                    <td dir="auto" className={`${cell} text-start`}>
                      {tGuide(`tones.${spec.type}`)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 2. 灵感模式 vs 按名单分配选型对比 */}
        <div className="space-y-3 min-w-0">
          <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
            {tGuide('modeCompareTitle')}
          </h3>
          <div className="overflow-x-auto rounded-xl border border-neutral-200">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-neutral-200 bg-neutral-50">
                  <th scope="col" className={headCell}>
                    {tGuide('modeColFactor')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tUi('modes.ideas')}
                  </th>
                  <th scope="col" className={headCell}>
                    {tUi('modes.players')}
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
                      {tGuide(`modeRows.${rowKey}.label`)}
                    </th>
                    <td dir="auto" className={`${cell} text-start`}>
                      {tGuide(`modeRows.${rowKey}.ideas`)}
                    </td>
                    <td dir="auto" className={`${cell} text-start`}>
                      {tGuide(`modeRows.${rowKey}.players`)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* 3. 算法机制与浏览器本地零上传隐私边界 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
          <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2">
            <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
              {tGuide('algoTitle')}
            </h3>
            <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
              {tGuide('algoBody')}
            </p>
          </div>

          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 min-w-0 space-y-2">
            <h3 dir="auto" className="text-base font-semibold text-neutral-900 break-words">
              {tGuide('privacyTitle')}
            </h3>
            <p dir="auto" className="text-sm leading-relaxed text-neutral-700 break-words">
              {tGuide('privacyBody')}
            </p>
          </div>
        </div>

        {/* 4. 集群互链 */}
        <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
          <span dir="auto" className="text-sm text-neutral-600 break-words">
            {tGuide('relatedToolsPrompt')}
          </span>
          <LocalizedLink href="/oc-generator" className={linkClass}>
            {tGuide('linkOcGenerator')}
          </LocalizedLink>
          <LocalizedLink href="/random-character-generator" className={linkClass}>
            {tGuide('linkCharacterGenerator')}
          </LocalizedLink>
          <LocalizedLink href="/fantasy-name-generator" className={linkClass}>
            {tGuide('linkFantasyName')}
          </LocalizedLink>
        </div>
      </section>

      {/* 完整 140 项超能力与 41 项弱点百科列表 */}
      <section aria-labelledby="power-list" className="card p-4 sm:p-6 bg-white min-w-0">
        <h2
          id="power-list"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {tUi('listTitle')}
        </h2>
        <p className="mt-2 text-sm sm:text-base text-neutral-600 break-words" dir="auto">
          {tUi('listIntro', { total, limits: allLimits.length })}
        </p>

        <div className="mt-6 grid gap-8 lg:grid-cols-2">
          {POWER_TYPES.map((type) => (
            <div key={type} className="min-w-0">
              <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
                {tUi(`types.${type}`)}
              </h3>
              <dl className="mt-3 space-y-2 text-sm">
                {powers[type].map(({ name, text }) => (
                  <div key={name} className="break-words">
                    <dt className="font-medium text-neutral-900" dir="auto">
                      {name}
                    </dt>
                    <dd className="text-neutral-600" dir="auto">
                      {text}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
          <div className="min-w-0">
            <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
              {tUi('limitsTitle')}
            </h3>
            <ul className="mt-3 space-y-2 ps-5 list-disc text-sm text-neutral-600">
              {allLimits.map((limit) => (
                <li key={limit} className="break-words" dir="auto">
                  {limit}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
