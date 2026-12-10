import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import {
  VERB_CATEGORIES,
  formatVerbForms,
  parseVerbs,
  type VerbBank,
} from './verbs';

interface VerbListProps {
  locale: string;
}

/**
 * 「全部动词」（服务端组件）：按语义类别分组输出，含形态数据的语言附过去式和过去分词。
 * 内容折叠在 <details> 里，但始终在 HTML 中，方便搜索引擎收录。
 */
export async function VerbList({ locale }: VerbListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.verbGenerator.ui' });
  const tNames = await getTranslations({ locale, namespace: 'common.toolNames' });
  const verbs = parseVerbs(t.raw('verbs') as VerbBank);

  // 中文、日语按原顺序，其他语言按字典顺序
  const collator = new Intl.Collator(locale);
  const isSortable = !['zh', 'zh-Hant', 'ja'].includes(locale);

  return (
    <section aria-labelledby="verb-generator-all-verbs" className="card p-6 bg-white mt-8">
      <h2 id="verb-generator-all-verbs" className="text-2xl font-bold text-neutral-900">
        {t('allTitle')}
      </h2>
      <p className="mt-2 text-neutral-600">{t('allIntro', { total: verbs.length })}</p>

      <div className="mt-6 divide-y divide-neutral-200 border-y border-neutral-200">
        {VERB_CATEGORIES.map((category) => {
          const group = verbs.filter((item) => item.category === category);
          if (isSortable) group.sort((a, b) => collator.compare(a.text, b.text));
          return (
            <details key={category}>
              <summary className="cursor-pointer py-4 text-neutral-900 hover:text-primary-700">
                <h3 className="inline text-lg font-semibold">
                  {t(`categories.${category}`)}{' '}
                  <span className="font-normal text-neutral-500">({group.length})</span>
                </h3>
              </summary>
              <ul className="columns-2 sm:columns-3 lg:columns-4 gap-6 pb-6 text-sm text-neutral-900">
                {group.map((item) => {
                  const forms = formatVerbForms(item);
                  return (
                    <li
                      key={item.text}
                      dir="auto"
                      className="break-inside-avoid break-words py-1"
                    >
                      <span className="font-medium">{item.text}</span>
                      {forms && <span className="text-neutral-500"> ({forms})</span>}
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </div>

      <p dir="auto" className="mt-6 text-sm text-neutral-600">
        {t('relatedHint')}{' '}
        <LocalizedLink
          href="/random-noun-generator"
          className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
        >
          {tNames('nounGenerator')}
        </LocalizedLink>
        {' · '}
        <LocalizedLink
          href="/random-word-generator"
          className="text-primary-600 hover:text-primary-700 underline underline-offset-2"
        >
          {tNames('wordGenerator')}
        </LocalizedLink>
      </p>
    </section>
  );
}
