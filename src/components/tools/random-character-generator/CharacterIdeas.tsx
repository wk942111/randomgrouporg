import { getTranslations } from 'next-intl/server';
import { THEMES, type CharacterBank } from './characters';

interface CharacterIdeasProps {
  locale: string;
}

/**
 * 「角色灵感」列表（服务端组件）：按题材输出身份，并列出开场情节提示，
 * 不依赖 JavaScript，方便搜索引擎收录。
 */
export async function CharacterIdeas({ locale }: CharacterIdeasProps) {
  const t = await getTranslations({ locale, namespace: 'tools.characterGenerator.ui' });
  const bank = t.raw('bank') as CharacterBank;

  return (
    <section aria-labelledby="character-ideas" className="card p-6 bg-white mt-8">
      <h2 id="character-ideas" className="text-2xl font-bold text-neutral-900">
        {t('ideasTitle')}
      </h2>
      <p className="mt-2 text-neutral-600">{t('ideasIntro')}</p>

      <div className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {THEMES.map((theme) => {
          const { roles, youngRoles } = bank.themes[theme];
          return (
            <div key={theme} className="min-w-0">
              <h3 className="text-lg font-semibold text-neutral-900">{t(`themes.${theme}`)}</h3>
              <ul className="mt-3 list-disc pl-5 space-y-1 text-neutral-700 marker:text-neutral-400">
                {[...roles, ...youngRoles].map((role) => (
                  <li key={role} className="break-words">
                    {role}
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      <h3 className="mt-8 text-lg font-semibold text-neutral-900">{t('ideasPromptsTitle')}</h3>
      <ul className="mt-3 grid gap-x-8 gap-y-2 lg:grid-cols-2 list-disc pl-5 text-neutral-700 marker:text-neutral-400">
        {bank.prompts.map((prompt) => (
          <li key={prompt} className="break-words">
            {prompt}
          </li>
        ))}
      </ul>
    </section>
  );
}
