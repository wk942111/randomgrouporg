import { getTranslations } from 'next-intl/server';
import { LIMIT_GROUPS, POWER_TYPES, type PowerBank } from './powers';

interface PowerListProps {
  locale: string;
}

/**
 * 「全部超能力」列表（服务端组件）：按类型输出所有能力，最后列出全部弱点，
 * 不依赖 JavaScript，方便搜索引擎收录。
 */
export async function PowerList({ locale }: PowerListProps) {
  const t = await getTranslations({ locale, namespace: 'tools.powerGenerator.ui' });
  const powers = t.raw('powers') as PowerBank['powers'];
  const limits = t.raw('limits') as PowerBank['limits'];
  const total = POWER_TYPES.reduce((sum, type) => sum + powers[type].length, 0);
  const allLimits = LIMIT_GROUPS.flatMap((group) => limits[group]);

  return (
    <section aria-labelledby="power-list" className="card p-6 bg-white mt-8">
      <h2 id="power-list" className="text-2xl font-bold text-neutral-900">
        {t('listTitle')}
      </h2>
      <p className="mt-2 text-neutral-600" dir="auto">
        {t('listIntro', { total, limits: allLimits.length })}
      </p>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {POWER_TYPES.map((type) => (
          <div key={type} className="min-w-0">
            <h3 className="text-lg font-semibold text-neutral-900">{t(`types.${type}`)}</h3>
            <dl className="mt-3 space-y-2 text-sm">
              {powers[type].map(({ name, text }) => (
                <div key={name} className="break-words">
                  <dt className="font-medium text-neutral-900" dir="auto">
                    {name}
                  </dt>
                  <dd className="text-neutral-600" dir="auto">
                    {text}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
        <div className="min-w-0">
          <h3 className="text-lg font-semibold text-neutral-900">{t('limitsTitle')}</h3>
          <ul className="mt-3 space-y-2 ps-5 list-disc text-sm text-neutral-600">
            {allLimits.map((limit) => (
              <li key={limit} className="break-words" dir="auto">
                {limit}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
