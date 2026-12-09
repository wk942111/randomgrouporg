import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { NOUN_TYPES, parseNouns, type GrammarRule, type NounBank } from './nouns';

interface NounListProps {
  locale: string;
}

/**
 * 「全部名词」（服务端组件）：按语义类型分组输出，附冠词/性别/量词和复数。
 * 内容折叠在 <details> 里，但始终在 HTML 中，方便搜索引擎收录。
 */
export async function NounList({ locale }: NounListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.nounGenerator.ui' });
  const tNames = await getTranslations({ locale, namespace: 'common.toolNames' });
  const nouns = parseNouns(t.raw('nouns') as NounBank, t.raw('grammar') as GrammarRule[]);

  // 中文、日语按原顺序（同类、同量词的词排在一起），其他语言按字典顺序
  const collator = new Intl.Collator(locale);
  const isSortable = !['zh', 'zh-Hant', 'ja'].includes(locale);

  return (
    <section aria-labelledby="noun-generator-all-nouns" className="card p-6 bg-white mt-8">
      <h2 id="noun-generator-all-nouns" className="text-2xl font-bold text-neutral-900">
        {t('allTitle')}
      </h2>
      <p className="mt-2 text-neutral-600">{t('allIntro', { total: nouns.length })}</p>

      <div className="mt-6 divide-y divide-neutral-200 border-y border-neutral-200">
        {NOUN_TYPES.map((type) => {
          const group = nouns.filter((noun) => noun.type === type);
          if (isSortable) group.sort((a, b) => collator.compare(a.text, b.text));
          return (
            <details key={type}>
              <summary className="cursor-pointer py-4 text-neutral-900 hover:text-primary-700">
                <h3 className="inline text-lg font-semibold">
                  {t(`types.${type}`)}{' '}
                  <span className="font-normal text-neutral-500">({group.length})</span>
                </h3>
              </summary>
              <ul className="columns-2 sm:columns-3 lg:columns-4 gap-6 pb-6 text-sm text-neutral-900">
                {group.map((noun) => (
                  <li key={noun.text} dir="auto" className="break-inside-avoid break-words py-1">
                    {noun.before && <span className="text-primary-700">{noun.before}</span>}
                    {noun.text}
                    {noun.after && <span className="text-primary-700">{noun.after}</span>}
                    {noun.plural && noun.plural !== noun.text && (
                      <span className="text-neutral-500">, {noun.plural}</span>
                    )}
                    {noun.tag && !noun.before && (
                      <span className="text-xs text-neutral-500"> ({noun.tag})</span>
                    )}
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
      </div>

      <p dir="auto" className="mt-6 text-sm text-neutral-600">
        {t('wordToolHint')}{' '}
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
