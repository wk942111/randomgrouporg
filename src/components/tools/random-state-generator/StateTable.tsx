import { getTranslations } from 'next-intl/server';
import { PLACES, STATES, DC_CODE, type StateTexts } from './states';

interface StateTableProps {
  locale: string;
}

/**
 * 50 州 + 华盛顿特区总表（服务端组件）：不依赖 JavaScript，方便搜索引擎收录。
 * 按当前语言的州名排序，华盛顿特区固定在最后。
 */
export async function StateTable({ locale }: StateTableProps) {
  const t = await getTranslations({ locale, namespace: 'tools.stateGenerator.ui' });
  const texts = t.raw('states') as StateTexts;
  const rows = [
    ...[...STATES].sort((a, b) => texts[a.code].name.localeCompare(texts[b.code].name, locale)),
    ...PLACES.filter((place) => place.code === DC_CODE),
  ];
  const headings = [
    t('stateLabel'),
    t('codeLabel'),
    t('capitalLabel'),
    t('regionLabel'),
    t('joinedLabel'),
  ];

  return (
    <section aria-labelledby="all-us-states" className="card p-4 sm:p-6 bg-white mt-8">
      <h2 id="all-us-states" className="text-2xl font-bold text-neutral-900">
        {t('tableTitle', { total: STATES.length })}
      </h2>
      <p className="mt-2 text-neutral-600">{t('tableIntro')}</p>

      {/* 窄屏时只在容器内横向滚动 */}
      <div
        role="region"
        aria-labelledby="all-us-states"
        tabIndex={0}
        className="mt-6 overflow-x-auto rounded-lg border border-neutral-200"
      >
        <table className="w-full min-w-[600px] text-sm text-start">
          <thead className="bg-neutral-50 text-neutral-700">
            <tr>
              {headings.map((heading) => (
                <th key={heading} scope="col" className="px-4 py-3 text-start font-semibold">
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100">
            {rows.map((state) => {
              const text = texts[state.code];
              return (
                <tr key={state.code}>
                  <th scope="row" className="px-4 py-2 text-start font-medium text-neutral-900">
                    {text.name}
                    {text.name !== state.english && (
                      <span lang="en" className="block text-xs font-normal text-neutral-500">
                        {state.english}
                      </span>
                    )}
                  </th>
                  <td className="px-4 py-2 text-neutral-700">{state.code}</td>
                  <td className="px-4 py-2 text-neutral-700">{text.capital ?? '—'}</td>
                  <td className="px-4 py-2 text-neutral-700">{t(`regions.${state.region}`)}</td>
                  <td className="px-4 py-2 text-neutral-700">
                    {state.year !== null && state.order !== null
                      ? t('joinedValue', { year: String(state.year), order: state.order })
                      : '—'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-neutral-500">{t('tableNote')}</p>
    </section>
  );
}
