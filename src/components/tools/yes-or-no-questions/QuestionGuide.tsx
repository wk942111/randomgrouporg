import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';

interface QuestionGuideProps {
  locale: string;
}

/** 一种是非问句的构成方式及例句（各语言按本语言的语法编写） */
interface FormItem {
  pattern: string;
  example: string;
}

const linkClass =
  'font-medium text-primary-600 underline underline-offset-2 hover:text-primary-700';

/** 「怎样问好是非题」（服务端组件）：何时使用、怎样构成、怎样追问，以及站内相关工具链接 */
export async function QuestionGuide({ locale }: QuestionGuideProps) {
  const t = await getTranslations({ locale, namespace: 'tools.yesNoQuestions.ui.guide' });
  const tTools = await getTranslations({ locale, namespace: 'tools' });
  const formItems = t.raw('formItems') as FormItem[];

  const renderList = (key: 'whenItems' | 'followItems' | 'avoidItems') => (
    <ul className="mt-3 list-disc ps-6 space-y-2 text-neutral-700 marker:text-neutral-400">
      {(t.raw(key) as string[]).map((item) => (
        <li key={item} dir="auto" className="break-words ps-1">
          {item}
        </li>
      ))}
    </ul>
  );

  return (
    <section aria-labelledby="yes-no-guide" className="card p-6 bg-white mt-8">
      <h2 id="yes-no-guide" className="text-2xl font-bold text-neutral-900">
        {t('title')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('intro')}
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-neutral-900">{t('whenTitle')}</h3>
          {renderList('whenItems')}
        </div>

        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-neutral-900">{t('formTitle')}</h3>
          <p dir="auto" className="mt-3 text-neutral-700">
            {t('formIntro')}
          </p>
          <dl className="mt-3 space-y-3">
            {formItems.map(({ pattern, example }) => (
              <div key={pattern} className="border-s-4 border-primary-200 ps-3">
                <dt dir="auto" className="font-medium text-neutral-900 break-words">
                  {pattern}
                </dt>
                <dd dir="auto" className="text-neutral-600 break-words">
                  {example}
                </dd>
              </div>
            ))}
          </dl>
          <p dir="auto" className="mt-3 text-neutral-700">
            {t('formNote')}
          </p>
        </div>

        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-neutral-900">{t('followTitle')}</h3>
          <p dir="auto" className="mt-3 text-neutral-700">
            {t('followIntro')}
          </p>
          {renderList('followItems')}
        </div>

        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-neutral-900">{t('avoidTitle')}</h3>
          {renderList('avoidItems')}
        </div>
      </div>

      <div className="mt-8 space-y-2 border-t border-neutral-200 pt-4 text-neutral-600">
        <p dir="auto">
          {t('decideText')}{' '}
          <LocalizedLink href="/yes-or-no-button" className={linkClass}>
            {tTools('yesNoButton.name')}
          </LocalizedLink>
          {' · '}
          <LocalizedLink href="/yes-or-no-wheel" className={linkClass}>
            {tTools('yesNoWheel.name')}
          </LocalizedLink>
        </p>
        <p dir="auto">
          {t('openText')}{' '}
          <LocalizedLink href="/random-question-generator" className={linkClass}>
            {tTools('questionGenerator.name')}
          </LocalizedLink>
        </p>
      </div>
    </section>
  );
}
