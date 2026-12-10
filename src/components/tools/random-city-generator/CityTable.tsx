import { getTranslations } from 'next-intl/server';
import { createCountryNamer, flagEmoji } from '@/utils/countries';
import {
  CITIES,
  DISPLAY_CONTINENTS,
  type CityNameMap,
  type CityTag,
} from './cities';

interface CityTableProps {
  locale: string;
}

/**
 * 全球 200 座城市按大洲分类一览表（服务端组件）：
 * 不依赖客户端脚本，便于搜索引擎收录，同时为访客提供完整参考目录。
 */
export async function CityTable({ locale }: CityTableProps) {
  const t = await getTranslations({ locale, namespace: 'tools.cityGenerator.ui' });
  const cityNames = t.raw('cities') as CityNameMap;
  const countryNameOf = createCountryNamer(locale);

  const headings = [
    t('csvCity'),
    t('csvCountry'),
    t('csvCapital'),
    t('csvTags'),
  ];

  return (
    <section aria-labelledby="all-world-cities" className="card p-4 sm:p-6 bg-white mt-8">
      <h2 id="all-world-cities" className="text-2xl font-bold text-neutral-900">
        {t('tableTitle', { total: CITIES.length })}
      </h2>
      <p className="mt-2 text-neutral-600">{t('tableIntro')}</p>

      <div className="mt-6 space-y-8">
        {DISPLAY_CONTINENTS.map((continent) => {
          const rows = CITIES.filter((city) => city.continent === continent).sort((a, b) =>
            (cityNames[a.id] ?? a.english).localeCompare(cityNames[b.id] ?? b.english, locale)
          );
          const headingId = `cities-${continent}`;

          return (
            <div key={continent}>
              <h3
                id={headingId}
                className="text-lg font-semibold text-neutral-900 flex items-baseline gap-2"
              >
                <span>{t(`continents.${continent}`)}</span>
                <span className="text-sm font-normal text-neutral-500">({rows.length})</span>
              </h3>

              {/* 窄屏时只在表格容器内横向滚动，不撑破整页布局 */}
              <div
                role="region"
                aria-labelledby={headingId}
                tabIndex={0}
                className="mt-3 overflow-x-auto rounded-lg border border-neutral-200"
              >
                <table className="w-full min-w-[540px] text-sm text-start">
                  <thead className="bg-neutral-50 text-neutral-700">
                    <tr>
                      {headings.map((heading) => (
                        <th
                          key={heading}
                          scope="col"
                          className="px-4 py-2.5 text-start font-semibold"
                        >
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {rows.map((city) => {
                      const localizedName = cityNames[city.id] ?? city.english;
                      return (
                        <tr key={city.id}>
                          <th
                            scope="row"
                            className="px-4 py-2 text-start font-medium text-neutral-900"
                          >
                            {localizedName}
                            {localizedName !== city.english && (
                              <span
                                lang="en"
                                className="block text-xs font-normal text-neutral-500"
                              >
                                {city.english}
                              </span>
                            )}
                          </th>
                          <td className="px-4 py-2 text-neutral-700">
                            <span aria-hidden="true" className="me-1.5">
                              {flagEmoji(city.countryCode)}
                            </span>
                            {countryNameOf(city.countryCode)}
                          </td>
                          <td className="px-4 py-2 text-neutral-700">
                            {city.isCapital ? (
                              <span className="inline-block rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-xs font-medium text-amber-800">
                                {t('capitalBadge')}
                              </span>
                            ) : (
                              '—'
                            )}
                          </td>
                          <td className="px-4 py-2 text-neutral-600">
                            {city.tags
                              .map((tag: CityTag) => t(`tags.${tag}`))
                              .join(' · ')}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>

      <p className="mt-4 text-sm text-neutral-500">{t('tableNote')}</p>
    </section>
  );
}
