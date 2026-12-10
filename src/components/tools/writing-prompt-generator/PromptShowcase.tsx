import { getTranslations } from 'next-intl/server';
import { GENRES, type PromptBank } from './prompts';

interface PromptShowcaseProps {
  locale: string;
}

/**
 * 按题材分类输出精选写作提示（服务端组件），
 * 无需客户端 JavaScript 即可完整渲染，利于搜索引擎收录与直接浏览。
 */
export async function PromptShowcase({ locale }: PromptShowcaseProps) {
  const t = await getTranslations({ locale, namespace: 'tools.writingPromptGenerator.ui' });
  const prompts = t.raw('prompts') as PromptBank;
  const total = GENRES.reduce((sum, genre) => sum + prompts[genre].length, 0);

  return (
    <section aria-labelledby="writing-prompt-library" className="card p-6 bg-white mt-8">
      <h2 id="writing-prompt-library" className="text-2xl font-bold text-neutral-900">
        {t('libraryTitle', { total })}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('libraryIntro')}
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {GENRES.map((genre) => (
          <div key={genre} className="min-w-0">
            <h3 className="text-lg font-semibold text-neutral-900">
              {t(`genres.${genre}`)}
            </h3>
            <ul className="mt-3 list-disc ps-5 space-y-2 text-sm text-neutral-700 marker:text-neutral-400">
              {prompts[genre].map((prompt) => (
                <li key={prompt} dir="auto" className="break-words leading-relaxed">
                  {prompt}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
