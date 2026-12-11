import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface RegionTableRow {
  region: string;
  latBounds: string;
  lngBounds: string;
  areaWeight: string;
}

interface BiasTableRow {
  latitude: string;
  cosFactor: string;
  lonDegreeKm: string;
  linearBias: string;
  sphericalDensity: string;
}

interface FormatCard {
  name: string;
  example: string;
  bestFor: string;
  notes: string;
}

interface CoordinateMathGuideProps {
  locale: string;
}

/**
 * 专属服务端 GEO 信息增益模块：
 * 1. 各大洲与全球经纬度边界框及地球表面积权重参数表
 * 2. 球面正弦采样 arcsin(2u-1) 与平面线性纬度抽样误差定量对比表（重点展示 60° 纬圈 cos 60° = 50% 带来的 2 倍密集度偏差）
 * 3. DD / DMS / GeoJSON [lng, lat] 坐标格式选型对照与 Web Crypto 零上传隐私边界声明 + 站内地理工具集群互链
 */
export async function CoordinateMathGuide({ locale }: CoordinateMathGuideProps) {
  const t = await getTranslations({ locale, namespace: 'tools.coordinateGenerator.guide' });

  const regionRows = t.raw('regionRows') as RegionTableRow[];
  const biasRows = t.raw('biasRows') as BiasTableRow[];
  const formatCards = t.raw('formatCards') as FormatCard[];

  const headCell = 'px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const bodyCell = 'px-3 py-2.5 align-top text-neutral-700';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <section
      aria-labelledby="coord-guide-heading"
      className="card p-4 sm:p-6 bg-white min-w-0 space-y-8"
    >
      <div className="min-w-0">
        <h2
          id="coord-guide-heading"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('title')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('intro')}
        </p>
      </div>

      {/* 一、各大洲经纬度边界框与地球表面积权重参数表 */}
      <div className="space-y-3 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('regionTableTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('regionTableIntro')}
        </p>

        <div
          className="overflow-x-auto rounded-xl border border-neutral-200"
          tabIndex={0}
          role="region"
          aria-label={t('regionTableTitle')}
        >
          <table className="w-full min-w-[620px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colRegion')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLatBounds')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLngBounds')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAreaWeight')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {regionRows.map((row) => (
                <tr key={row.region}>
                  <th
                    scope="row"
                    dir="auto"
                    className={`${bodyCell} text-start font-semibold text-neutral-900 whitespace-nowrap`}
                  >
                    {row.region}
                  </th>
                  <td className={`${bodyCell} whitespace-nowrap font-mono text-neutral-900 tabular-nums`}>
                    <bdi dir="ltr">{row.latBounds}</bdi>
                  </td>
                  <td className={`${bodyCell} whitespace-nowrap font-mono text-neutral-900 tabular-nums`}>
                    <bdi dir="ltr">{row.lngBounds}</bdi>
                  </td>
                  <td dir="auto" className={`${bodyCell} tabular-nums`}>
                    {row.areaWeight}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p dir="auto" className="text-xs sm:text-sm text-neutral-500 break-words">
          {t('regionTableNote')}{' '}
          <bdi dir="ltr" className="font-mono text-neutral-700">
            w = ((sin(φ_max) − sin(φ_min)) / 2) × ((λ_max − λ_min) / 360°)
          </bdi>
        </p>
      </div>

      {/* 二、球面正弦采样 arcsin(2u-1) vs 平面线性纬度抽样误差对比 */}
      <div className="pt-6 border-t border-neutral-100 space-y-4 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('biasTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('biasIntro')}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 min-w-0">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-4 min-w-0">
            <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-emerald-800">
              {t('sphericalFormulaLabel')}
            </p>
            <p dir="ltr" className="mt-1.5 font-mono text-xs sm:text-sm font-semibold text-emerald-950 break-words">
              φ = arcsin(u · (sin φ_max − sin φ_min) + sin φ_min)
            </p>
            <p dir="ltr" className="mt-1 font-mono text-xs text-emerald-900/90 break-words">
              Global: φ = arcsin(2u − 1)
            </p>
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50/40 p-4 min-w-0">
            <p dir="auto" className="text-xs font-semibold uppercase tracking-wide text-rose-800">
              {t('linearFormulaLabel')}
            </p>
            <p dir="ltr" className="mt-1.5 font-mono text-xs sm:text-sm font-semibold text-rose-950 break-words">
              φ_linear = φ_min + u · (φ_max − φ_min)
            </p>
            <p dir="auto" className="mt-1 text-xs text-rose-900/90 break-words">
              {t('linearWarningNote')}
            </p>
          </div>
        </div>

        <div
          className="overflow-x-auto rounded-xl border border-neutral-200"
          tabIndex={0}
          role="region"
          aria-label={t('biasTitle')}
        >
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colLatitude')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colCosScale')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLonKm')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colLinearDensity')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colSphericalDensity')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {biasRows.map((row) => (
                <tr key={row.latitude}>
                  <th
                    scope="row"
                    className={`${bodyCell} text-start font-semibold text-neutral-900 whitespace-nowrap font-mono tabular-nums`}
                  >
                    <bdi dir="ltr">{row.latitude}</bdi>
                  </th>
                  <td className={`${bodyCell} whitespace-nowrap font-mono tabular-nums`}>
                    <bdi dir="ltr">{row.cosFactor}</bdi>
                  </td>
                  <td className={`${bodyCell} whitespace-nowrap font-mono tabular-nums`}>
                    <bdi dir="ltr">{row.lonDegreeKm}</bdi>
                  </td>
                  <td className={`${bodyCell} whitespace-nowrap font-mono font-medium text-rose-800 tabular-nums`}>
                    <bdi dir="ltr">{row.linearBias}</bdi>
                  </td>
                  <td className={`${bodyCell} whitespace-nowrap font-mono font-medium text-emerald-800 tabular-nums`}>
                    <bdi dir="ltr">{row.sphericalDensity}</bdi>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p dir="auto" className="text-sm leading-relaxed text-neutral-600 break-words">
          {t('biasSummary')}
        </p>
      </div>

      {/* 三、DD vs DMS vs GeoJSON 格式选型对比与 Web Crypto 零上传边界 */}
      <div className="pt-6 border-t border-neutral-100 space-y-4 min-w-0">
        <h3 dir="auto" className="text-lg font-semibold text-neutral-900 break-words">
          {t('formatTitle')}
        </h3>
        <p dir="auto" className="text-sm text-neutral-600 break-words">
          {t('formatIntro')}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 min-w-0">
          {formatCards.map((card) => (
            <div
              key={card.name}
              className="rounded-xl border border-neutral-200 bg-neutral-50/50 p-4 space-y-2 min-w-0"
            >
              <h4 dir="auto" className="text-sm font-semibold text-neutral-900 break-words">
                {card.name}
              </h4>
              <p className="rounded bg-white border border-neutral-200 px-2.5 py-1.5 font-mono text-xs text-neutral-800 break-all">
                <bdi dir="ltr">{card.example}</bdi>
              </p>
              <p dir="auto" className="text-xs font-medium text-primary-800 break-words">
                {card.bestFor}
              </p>
              <p dir="auto" className="text-xs text-neutral-600 leading-relaxed break-words">
                {card.notes}
              </p>
            </div>
          ))}
        </div>

        <div className="rounded-xl border border-primary-100 bg-primary-50/60 p-4 min-w-0">
          <h4 dir="auto" className="text-sm font-semibold text-primary-950 break-words">
            {t('privacyTitle')}
          </h4>
          <p dir="auto" className="mt-1.5 text-sm leading-relaxed text-primary-900/90 break-words">
            {t('privacyBody')}
          </p>
        </div>
      </div>

      {/* 四、站内地理类相关工具集群互链 */}
      <p
        dir="auto"
        className="pt-5 border-t border-neutral-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-600"
      >
        <span>{t('relatedLinksIntro')}</span>
        <LocalizedLink href="/random-country-generator" className={linkClass}>
          {t('linkCountryGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-city-generator" className={linkClass}>
          {t('linkCityGenerator')}
        </LocalizedLink>
        <LocalizedLink href="/random-state-generator" className={linkClass}>
          {t('linkStateGenerator')}
        </LocalizedLink>
      </p>
    </section>
  );
}
