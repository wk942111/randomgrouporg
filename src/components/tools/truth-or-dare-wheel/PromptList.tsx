import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { OCCASIONS, type Occasion } from './wheelGame';

/**
 * 「转盘上的全部题目」（服务端组件）：按场合分组直接输出到 HTML，方便搜索引擎收录，
 * 也方便先过一遍题目再开始玩。题目只读取 tools.truthOrDareWheel.ui 下的文案。
 */
export async function PromptList({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.truthOrDareWheel.ui' });
  const tQuestions = await getTranslations({ locale, namespace: 'tools.truthOrDare' });
  const truths = t.raw('truths') as Record<Occasion, string[]>;
  const dares = t.raw('dares') as Record<Occasion, string[]>;
  const together = t.raw('together') as string[];
  const total = OCCASIONS.reduce(
    (sum, occasion) => sum + truths[occasion].length + dares[occasion].length,
    together.length
  );

  const list = (prompts: string[]) => (
    <ol className="mt-2 list-decimal space-y-1.5 ps-6 text-neutral-700 break-words">
      {prompts.map((prompt) => (
        <li key={prompt}>{prompt}</li>
      ))}
    </ol>
  );

  return (
    <section className="card p-6 bg-white mt-8" aria-labelledby="truth-or-dare-wheel-all">
      <h2 id="truth-or-dare-wheel-all" className="text-2xl font-bold text-neutral-900">
        {t('listTitle')}
      </h2>
      <p className="mt-2 text-neutral-600">{t('listIntro', { total })}</p>

      <div className="mt-6 space-y-10">
        {OCCASIONS.map((occasion) => (
          <div key={occasion}>
            <h3 className="text-xl font-semibold text-neutral-900">{t(`listHeadings.${occasion}`)}</h3>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              <div className="min-w-0">
                <h4 className="font-medium text-primary-700">{t('truthsHeading')}</h4>
                {list(truths[occasion])}
              </div>
              <div className="min-w-0">
                <h4 className="font-medium text-red-700">{t('daresHeading')}</h4>
                {list(dares[occasion])}
              </div>
            </div>
          </div>
        ))}
        <div>
          <h3 className="text-xl font-semibold text-neutral-900">{t('listHeadings.all')}</h3>
          {list(together)}
        </div>
      </div>

      <p className="mt-8 border-t border-neutral-100 pt-4 text-neutral-600">
        {t('questionsLinkText')}{' '}
        <LocalizedLink
          href="/truth-or-dare-questions"
          className="font-medium text-primary-600 underline underline-offset-2 hover:text-primary-700"
        >
          {tQuestions('name')}
        </LocalizedLink>
      </p>
    </section>
  );
}
