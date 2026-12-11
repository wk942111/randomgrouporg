import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface PlanetTypeGuideRow {
  type: string;
  gravity: string;
  atmosphere: string;
  habitability: string;
  scifiUse: string;
}

interface StarClassGuideRow {
  spectralClass: string;
  colorTemp: string;
  luminosityZone: string;
  lightingMood: string;
}

interface PlanetTypesGuideProps {
  locale: string;
}

const STAR_SWATCH: Record<string, string> = {
  M: 'bg-red-400',
  K: 'bg-orange-400',
  G: 'bg-yellow-300',
  F: 'bg-slate-100 border border-neutral-300',
  A: 'bg-sky-200',
};

/**
 * 专属服务端 GEO 信息增益模块：
 * 1. 7 大行星类型物理特征速查表（基于公认行星科学常识，overflow-x-auto 适配 320px）
 * 2. 主序星光谱分类（M / K / G / F / A）与宜居带简明对照 + 站内创作工具互链
 */
export async function PlanetTypesGuide({ locale }: PlanetTypesGuideProps) {
  const t = await getTranslations({ locale, namespace: 'tools.planetGenerator.guide' });
  const planetRows = t.raw('planetRows') as PlanetTypeGuideRow[];
  const starRows = t.raw('starRows') as StarClassGuideRow[];

  const headCell = 'px-3 py-2.5 text-start font-semibold text-neutral-700 whitespace-nowrap';
  const bodyCell = 'px-3 py-2.5 align-top text-neutral-700';
  const linkClass =
    'font-medium text-primary-700 underline underline-offset-2 hover:text-primary-800';

  return (
    <div className="mt-8 space-y-8 min-w-0">
      {/* 区块 1：7 大行星类型物理特征速查表 */}
      <section aria-labelledby="planet-types-guide" className="card p-4 sm:p-6 bg-white min-w-0">
        <h2
          id="planet-types-guide"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('planetTableTitle')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('planetTableIntro')}
        </p>

        <div
          className="mt-5 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-labelledby="planet-types-guide"
        >
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colPlanetType')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colGravity')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colAtmosphere')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colHabitability')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colScifiUse')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {planetRows.map((row) => (
                <tr key={row.type}>
                  <th
                    scope="row"
                    dir="auto"
                    className={`${bodyCell} text-start font-semibold text-neutral-900 whitespace-nowrap`}
                  >
                    {row.type}
                  </th>
                  <td className={`${bodyCell} whitespace-nowrap tabular-nums font-medium text-neutral-900`}>
                    <bdi dir="ltr">{row.gravity}</bdi>
                  </td>
                  <td dir="auto" className={bodyCell}>
                    {row.atmosphere}
                  </td>
                  <td dir="auto" className={bodyCell}>
                    {row.habitability}
                  </td>
                  <td dir="auto" className={bodyCell}>
                    {row.scifiUse}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p dir="auto" className="mt-4 text-xs sm:text-sm text-neutral-500 break-words">
          {t('planetTableNote')}
        </p>
      </section>

      {/* 区块 2：主序星光谱分类（M / K / G / F / A）与宜居带简明对照 */}
      <section aria-labelledby="star-spectral-guide" className="card p-4 sm:p-6 bg-white min-w-0">
        <h2
          id="star-spectral-guide"
          dir="auto"
          className="text-xl sm:text-2xl font-bold text-neutral-900 break-words hyphens-auto"
        >
          {t('starTableTitle')}
        </h2>
        <p dir="auto" className="mt-2 text-sm sm:text-base text-neutral-600 break-words">
          {t('starTableIntro')}
        </p>

        <div
          className="mt-5 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-labelledby="star-spectral-guide"
        >
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-neutral-200 bg-neutral-50">
                <th scope="col" className={headCell}>
                  {t('colStarClass')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStarColorTemp')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStarLuminosity')}
                </th>
                <th scope="col" className={headCell}>
                  {t('colStarMood')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {starRows.map((row) => {
                const keyLetter = row.spectralClass.trim().charAt(0).toUpperCase();
                const swatch = STAR_SWATCH[keyLetter] ?? 'bg-yellow-300';
                return (
                  <tr key={row.spectralClass}>
                    <th
                      scope="row"
                      className={`${bodyCell} text-start font-semibold text-neutral-900 whitespace-nowrap`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={`inline-block w-3 h-3 rounded-full shrink-0 ${swatch}`}
                        />
                        <bdi dir="ltr">{row.spectralClass}</bdi>
                      </span>
                    </th>
                    <td dir="auto" className={`${bodyCell} tabular-nums`}>
                      {row.colorTemp}
                    </td>
                    <td dir="auto" className={bodyCell}>
                      {row.luminosityZone}
                    </td>
                    <td dir="auto" className={bodyCell}>
                      {row.lightingMood}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p
          dir="auto"
          className="mt-5 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-600"
        >
          <span>{t('relatedLinksIntro')}</span>
          <LocalizedLink href="/fantasy-name-generator" className={linkClass}>
            {t('linkFantasyName')}
          </LocalizedLink>
          <LocalizedLink href="/writing-prompt-generator" className={linkClass}>
            {t('linkWritingPrompt')}
          </LocalizedLink>
        </p>
      </section>
    </div>
  );
}
