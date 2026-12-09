import { getTranslations } from 'next-intl/server';
import { STYLES, type NameBank } from './names';

interface FantasyNameListProps {
  locale: string;
}

/** 按风格输出全部现成队名（服务端组件），不依赖 JavaScript */
export async function FantasyNameList({ locale }: FantasyNameListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.fantasyTeamName.ui' });
  const names = t.raw('names') as NameBank['names'];
  const total = STYLES.reduce((sum, style) => sum + names[style].length, 0);

  return (
    <section aria-labelledby="fantasy-names-all" className="card p-6 bg-white mt-8">
      <h2 id="fantasy-names-all" className="text-2xl font-bold text-neutral-900">
        {t('listTitle')}
      </h2>
      <p className="mt-2 text-neutral-600" dir="auto">
        {t('listIntro', { total })}
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {STYLES.map((style) => (
          <div key={style} className="min-w-0">
            <h3 className="text-lg font-semibold text-neutral-900">{t(`listHeadings.${style}`)}</h3>
            <ul className="mt-3 columns-2 gap-6 text-sm text-neutral-700">
              {names[style].map((name) => (
                <li key={name} className="break-inside-avoid break-words py-0.5">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
