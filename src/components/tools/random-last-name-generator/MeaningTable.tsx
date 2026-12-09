import { getTranslations } from 'next-intl/server';
import { SOURCE_IDS } from '../random-name-generator/types';
import { SURNAME_MEANINGS } from './meanings';
import { displaySurname } from './surnameLogic';

interface MeaningTableProps {
  locale: string;
}

/**
 * 姓氏含义表（服务端组件）：按来源分组输出全部带含义的姓氏，
 * 不依赖 JavaScript，方便搜索引擎收录。
 */
export async function MeaningTable({ locale }: MeaningTableProps) {
  const t = await getTranslations({ locale, namespace: 'tools.lastNameGenerator.ui' });
  const displayOptions = { traditional: locale === 'zh-Hant', polishForm: 'masculine' } as const;

  return (
    <section aria-labelledby="last-name-meanings" className="card p-6 bg-white mt-8">
      <h2 id="last-name-meanings" className="text-2xl font-bold text-neutral-900">
        {t('tableTitle')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('tableIntro', { total: SURNAME_MEANINGS.length })}
      </p>
      <p dir="auto" className="mt-2 text-sm text-neutral-500">
        {t('tableNote')}
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {SOURCE_IDS.map((source) => (
          <div key={source} className="min-w-0">
            <h3 id={`last-names-${source}`} className="text-lg font-semibold text-neutral-900">
              {t(`groupTitles.${source}`)}
            </h3>
            <table aria-labelledby={`last-names-${source}`} className="mt-3 w-full table-fixed text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-start text-neutral-500">
                  <th scope="col" className="w-2/5 py-2 pe-3 text-start font-medium">
                    {t('csvSurname')}
                  </th>
                  <th scope="col" className="py-2 text-start font-medium">
                    {t('csvMeaning')}
                  </th>
                </tr>
              </thead>
              <tbody>
                {SURNAME_MEANINGS.filter((item) => item.source === source).map((item) => (
                  <tr key={item.text} className="border-b border-neutral-100 align-top">
                    <th scope="row" className="py-2 pe-3 text-start font-medium text-neutral-900 break-words">
                      <bdi lang={source === 'zh' && locale === 'zh-Hant' ? 'zh-Hant' : source}>
                        {displaySurname(item, displayOptions)}
                        {source === 'pl' && item.alt && ` / ${item.alt}`}
                      </bdi>
                      {item.roman && (
                        <bdi className="block font-normal text-neutral-600">{item.roman}</bdi>
                      )}
                    </th>
                    <td className="py-2 text-neutral-700 break-words">
                      <p dir="auto">{t(`meanings.${item.meaning}`)}</p>
                      <p dir="auto" className="text-xs text-neutral-500">
                        {t(`kinds.${item.kind}`)}
                        {item.root && ` · ${t('rootNote', { root: item.root })}`}
                      </p>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </section>
  );
}
