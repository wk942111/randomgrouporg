import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface TextureRow {
  key: 'type1' | 'type2' | 'type3' | 'type4';
  code: string;
  highlight?: boolean;
}

const TEXTURE_ROWS: readonly TextureRow[] = [
  { key: 'type1', code: 'Type 1 (1A–1C)' },
  { key: 'type2', code: 'Type 2 (2A–2C)', highlight: true },
  { key: 'type3', code: 'Type 3 (3A–3C)' },
  { key: 'type4', code: 'Type 4 (4A–4C)' },
];

const COMPARE_ROWS = ['silhouette', 'volume', 'artDesign', 'styling'] as const;

/**
 * 服务端深度参考模块：
 * 4 大发质卷度分型（Type 1–4）与适配发型剪裁参考表、
 * 直发/波浪卷/螺旋卷/紧密卷发结构对比、
 * 多维属性库与 Web Crypto 无偏条件采样及零上传边界说明、站内集群互链。
 */
export async function RandomHairstyleGuide({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.randomHairstyleGenerator.guide' });

  const headCell = 'px-2.5 sm:px-3 py-2 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const cell = 'px-2.5 sm:px-3 py-2.5 align-top text-neutral-700 break-words';
  const linkClass =
    'inline-flex max-w-full items-center gap-1 rounded-lg border border-primary-200 bg-primary-50/70 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-100/70 transition-colors break-words';

  return (
    <section
      aria-labelledby="hairstyle-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="hairstyle-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 1. 4 大发质卷度分型（Type 1–4）与适配发型剪裁参考表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('textureTableTitle')}
        </h3>
        <div className="overflow-x-auto rounded-xl border border-neutral-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colType')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colVisual')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCuts')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colBangs')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colDesignTips')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {TEXTURE_ROWS.map((row) => (
                <tr key={row.key} className={row.highlight ? 'bg-primary-50/40' : undefined}>
                  <th
                    scope="row"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 align-top"
                  >
                    <div className="space-y-1 min-w-0">
                      <span
                        dir="ltr"
                        className="inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-xs font-mono text-neutral-800 whitespace-nowrap"
                      >
                        {row.code}
                      </span>
                      <div dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                        {t(`types.${row.key}.name`)}
                      </div>
                    </div>
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`types.${row.key}.visual`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`types.${row.key}.cuts`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`types.${row.key}.bangs`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`types.${row.key}.tips`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. 直发、波浪卷、螺旋卷与紧密卷发结构与设计选型对比 */}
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
                  {t('compareColDimension')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColStraight')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColWavy')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColCurly')}
                </th>
                <th scope="col" className={headCell}>
                  {t('compareColCoily')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {COMPARE_ROWS.map((rowKey) => (
                <tr key={rowKey}>
                  <th
                    scope="row"
                    dir="auto"
                    className="px-2.5 sm:px-3 py-2.5 text-start font-semibold text-neutral-900 break-words align-top"
                  >
                    {t(`compareRows.${rowKey}.label`)}
                  </th>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.straight`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.wavy`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.curly`)}
                  </td>
                  <td dir="auto" className={`${cell} text-start`}>
                    {t(`compareRows.${rowKey}.coily`)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. 多维条件无偏采样算法与浏览器本地零上传隐私边界 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-w-0">
        <div className="rounded-xl border border-primary-100 bg-primary-50/50 p-4 min-w-0 space-y-3">
          <h3 dir="auto" className="text-base font-semibold text-primary-950 break-words">
            {t('algorithmTitle')}
          </h3>
          <p dir="auto" className="text-sm leading-relaxed text-primary-900/90 break-words">
            {t('algorithmBody')}
          </p>
          <dl className="grid grid-cols-2 gap-2 pt-1">
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                {t('statCutsLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-bold text-primary-700 tabular-nums">
                128
              </dd>
            </div>
            <div className="rounded-lg border border-primary-200/70 bg-white p-2.5 min-w-0">
              <dt dir="auto" className="text-xs font-medium text-neutral-500 break-words">
                {t('statDimensionsLabel')}
              </dt>
              <dd dir="ltr" className="mt-0.5 text-sm font-bold text-neutral-900 tabular-nums">
                5 &times; 12 &times; 18 &times; 28 &times; 24
              </dd>
            </div>
          </dl>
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
            window.crypto.getRandomValues(Uint32Array) &rarr; 100% browser-local
          </p>
        </div>
      </div>

      {/* 4. 相关角色与视觉创意工具集群互链 */}
      <div className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-3 min-w-0">
        <span dir="auto" className="text-sm text-neutral-600 break-words">
          {t('relatedToolsPrompt')}
        </span>
        <LocalizedLink href="/oc-generator" className={linkClass}>
          {t('linkOcGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-character-generator" className={linkClass}>
          {t('linkCharacterGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-color-palette-generator" className={linkClass}>
          {t('linkColorPalette')}
        </LocalizedLink>
        <LocalizedLink href="/random-drawing-generator" className={linkClass}>
          {t('linkDrawingGenerator')}
        </LocalizedLink>
      </div>
    </section>
  );
}
