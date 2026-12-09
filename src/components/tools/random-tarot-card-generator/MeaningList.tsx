import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { buildCardTexts, cardKey } from './cardText';
import { FULL_DECK, GROUPS, cardsOf } from './deck';
import { GroupIcon } from './TarotFace';

/** 78 张牌含义列表（服务端组件）：按大阿卡纳和四种花色分组，便于搜索引擎收录 */
export async function MeaningList({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: 'tools.tarotCard.ui' });
  const tTools = await getTranslations({ locale, namespace: 'tools' });
  const texts = buildCardTexts(t);

  return (
    <section aria-labelledby="tarot-meanings" className="card p-6 bg-white mt-8">
      <h2 id="tarot-meanings" dir="auto" className="text-2xl font-bold text-neutral-900">
        {t('listTitle', { total: FULL_DECK.length })}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('listIntro')}
      </p>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('otherTool')}{' '}
        <LocalizedLink href="/yes-or-no-tarot" className="text-primary-600 hover:underline">
          {tTools('yesNoTarot.name')}
        </LocalizedLink>
      </p>

      {GROUPS.map((group) => (
        <div key={group} className="mt-8">
          <h3 className="flex items-center gap-2 text-xl font-semibold text-neutral-900">
            <GroupIcon group={group} />
            <span dir="auto">{t(`groups.${group}`)}</span>
          </h3>
          <p dir="auto" className="mt-1 text-sm text-neutral-600">
            {t(`groupNotes.${group}`)}
          </p>
          <ul className="mt-4 grid gap-x-8 gap-y-5 md:grid-cols-2">
            {cardsOf(group).map((card) => {
              const text = texts[cardKey(card)];
              return (
                <li key={card.index} className="min-w-0 text-sm text-neutral-700 break-words">
                  <h4 dir="auto" className="text-base font-semibold text-neutral-900">
                    {text.name}
                  </h4>
                  <p dir="auto" className="text-neutral-500">
                    {text.keywords}
                  </p>
                  <p dir="auto" className="mt-1">
                    <span className="font-medium">{t('meaningLabels.upright')}</span> {text.upright}
                  </p>
                  <p dir="auto">
                    <span className="font-medium">{t('meaningLabels.reversed')}</span> {text.reversed}
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}
