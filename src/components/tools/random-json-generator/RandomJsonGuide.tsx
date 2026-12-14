import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface DataTypeRow {
  key: 'string' | 'integer' | 'float' | 'boolean' | 'uuid' | 'date' | 'nestedObject';
  fieldLabel: string;
  jsonPrimitive: string;
  example: string;
  highlight?: boolean;
}

const DATA_TYPE_ROWS: readonly DataTypeRow[] = [
  {
    key: 'string',
    fieldLabel: 'name / email',
    jsonPrimitive: 'string',
    example: '"maya.lin42@example.com"',
  },
  {
    key: 'integer',
    fieldLabel: 'integer',
    jsonPrimitive: 'number',
    example: '428',
  },
  {
    key: 'float',
    fieldLabel: 'float',
    jsonPrimitive: 'number',
    example: '49.95',
  },
  {
    key: 'boolean',
    fieldLabel: 'boolean',
    jsonPrimitive: 'boolean',
    example: 'true',
  },
  {
    key: 'uuid',
    fieldLabel: 'UUID v4',
    jsonPrimitive: 'string',
    example: '"f47ac10b-58cc-4372-a567-0e02b2c3d479"',
    highlight: true,
  },
  {
    key: 'date',
    fieldLabel: 'ISO-8601 date',
    jsonPrimitive: 'string',
    example: '"2026-04-15T10:30:00Z"',
  },
  {
    key: 'nestedObject',
    fieldLabel: 'nested object',
    jsonPrimitive: 'object',
    example: '{"region":"us-east","verified":true}',
    highlight: true,
  },
] as const;

const COMPARE_ROWS = ['structure', 'variation', 'bestFor'] as const;

/**
 * 服务端深度参考模块：
 * 常见 Mock JSON 数据类型对照表、Mock JSON vs 单字段生成器 vs 静态固定测试 Fixture 选型对比、
 * Web Crypto 随机机制与浏览器本地零上传隐私边界、开发者工具集群互链。
 */
export async function RandomJsonGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomJsonGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="random-json-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="random-json-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. Mock JSON 数据类型与示例输出对照表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('typeTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colFieldType')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colJsonType')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colExample')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colTestingUse')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {DATA_TYPE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 whitespace-nowrap"
                  >
                    <code
                      dir="ltr"
                      className="rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-900"
                    >
                      {row.fieldLabel}
                    </code>
                  </th>
                  <td
                    dir="ltr"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-mono text-xs text-primary-700 whitespace-nowrap"
                  >
                    {row.jsonPrimitive}
                  </td>
                  <td className="px-2.5 sm:px-3 py-2.5 text-start whitespace-nowrap">
                    <code dir="ltr" className="font-mono text-xs text-neutral-800">
                      {row.example}
                    </code>
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`typeRows.${row.key}`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Mock JSON vs 单字段生成器 vs 静态测试 Fixture 选型对比 */}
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
                  {t('compareColMockJson')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColSingleField')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColStaticFixture')}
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
                    {t(`compareRows.${rowKey}.mockJson`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.singleField`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.staticFixture`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Web Crypto 随机采样机制与浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-2.5">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algoTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algoBody')}
          </p>
          <p
            dir="ltr"
            className="rounded-lg border border-primary-200/70 bg-white px-3 py-2 text-xs font-mono text-neutral-800 break-all"
          >
            window.crypto.getRandomValues(Uint32Array) &rarr; JSON.stringify(payload, null, indent)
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
            RFC 8259 JSON · RFC 2606 @example.com · 0 network requests
          </p>
        </div>
      </div>

      {/* 4. 相关开发者测试数据工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/random-uuid-generator" className={linkClass}>
          {t('linkUuidGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-string-generator" className={linkClass}>
          {t('linkStringGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-ip-generator" className={linkClass}>
          {t('linkIpGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-mac-address-generator" className={linkClass}>
          {t('linkMacGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
