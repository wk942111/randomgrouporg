import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { locales, type Locale } from '@/i18n/locales';
import { SCENES, type PromptBank } from './couplesDeck';

/** 列表末尾推荐的相关工具，名称直接用 common.toolNames，与导航一致 */
const MORE_TOOLS = [
  { id: 'truthOrDare', href: '/truth-or-dare-questions' },
  { id: 'wouldYouRatherCouples', href: '/would-you-rather-questions-for-couples' },
] as const;

/**
 * 「全部题目」列表（服务端组件）：按场景分组输出完整题库，
 * 不依赖 JavaScript，方便搜索引擎收录，也方便直接照着念。
 */
export async function CouplesPromptList({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.truthOrDareCouples.ui' });
  const tNames = await getTranslations({ locale, namespace: 'common.toolNames' });
  const banks = [
    { heading: t('truthsHeading'), bank: t.raw('truths') as PromptBank, color: 'text-primary-700' },
    { heading: t('daresHeading'), bank: t.raw('dares') as PromptBank, color: 'text-neutral-900' },
  ];
  const [truths, dares] = banks.map(({ bank }) =>
    SCENES.reduce((sum, scene) => sum + bank[scene].length, 0)
  );

  return (
    <section
      dir={locales[locale as Locale].dir}
      aria-labelledby="couples-truth-or-dare-all"
      className="card p-6 bg-white mt-8"
    >
      <h2 id="couples-truth-or-dare-all" className="text-2xl font-bold text-neutral-900">
        {t('listTitle')}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('listIntro', { truths, dares })}
      </p>

      <div className="mt-6 space-y-10">
        {SCENES.map((scene) => (
          <div key={scene}>
            <h3 className="text-xl font-semibold text-neutral-900">{t(`listHeadings.${scene}`)}</h3>
            <div className="mt-4 grid gap-6 md:grid-cols-2">
              {banks.map(({ heading, bank, color }) => (
                <div key={heading} className="min-w-0">
                  <h4 className={`font-medium ${color}`}>{heading}</h4>
                  <ol className="mt-2 list-decimal space-y-1.5 ps-7 text-neutral-700 marker:text-neutral-400 break-words">
                    {bank[scene].map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 border-t border-neutral-200 pt-4 text-neutral-600">
        <p>{t('moreText')}</p>
        <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
          {MORE_TOOLS.map(({ id, href }) => (
            <li key={id}>
              <LocalizedLink
                href={href}
                className="font-medium text-primary-600 underline underline-offset-2 hover:text-primary-700"
              >
                {tNames(id)}
              </LocalizedLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
