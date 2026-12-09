import { getTranslations } from 'next-intl/server';
import { LocalizedLink } from '@/components/common/LocalizedLink';
import { cardKey, type CardTexts } from '../random-tarot-card-generator/cardText';
import { FULL_DECK, GROUPS, cardsOf, type TarotCard } from '../random-tarot-card-generator/deck';
import { GroupIcon } from '../random-tarot-card-generator/TarotFace';
import { ANSWER_CLASS, answerOf, countUprightAnswers } from './answers';

interface AnswerTableProps {
  locale: string;
  texts: CardTexts;
}

/** 78 张牌的“是 / 否 / 也许”对照表（服务端组件）：答案与张数都由 answers.ts 计算 */
export async function AnswerTable({ locale, texts }: AnswerTableProps) {
  const t = await getTranslations({ locale, namespace: 'tools.yesNoTarot.ui' });
  const tTarot = await getTranslations({ locale, namespace: 'tools.tarotCard' });

  const answerBadge = (card: TarotCard, reversed: boolean) => {
    const answer = answerOf(card, reversed);
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-neutral-600">
        {t(reversed ? 'reversed' : 'upright')}
        <span className={`rounded border px-2 py-0.5 text-sm font-semibold ${ANSWER_CLASS[answer]}`}>
          {t(`answers.${answer}`)}
        </span>
      </span>
    );
  };

  return (
    <section aria-labelledby="yes-no-tarot-table" className="card p-6 bg-white mt-8">
      <h2 id="yes-no-tarot-table" dir="auto" className="text-2xl font-bold text-neutral-900">
        {t('tableTitle', { total: FULL_DECK.length })}
      </h2>
      <p dir="auto" className="mt-2 text-neutral-600">
        {t('tableIntro')}
      </p>
      <ul className="mt-3 list-disc ps-5 space-y-1 text-neutral-600">
        <li dir="auto">{t('ruleUpright', countUprightAnswers())}</li>
        <li dir="auto">{t('ruleReversed')}</li>
      </ul>
      <p dir="auto" className="mt-3 text-neutral-600">
        {t('otherTool')}{' '}
        <LocalizedLink href="/random-tarot-card-generator" className="text-primary-600 hover:underline">
          {tTarot('name')}
        </LocalizedLink>
      </p>

      {GROUPS.map((group) => {
        const reasons = t.raw(`reasons.${group}`) as string[];
        return (
          <div key={group} className="mt-8">
            <h3 className="flex items-center gap-2 text-xl font-semibold text-neutral-900">
              <GroupIcon group={group} />
              <span dir="auto">{tTarot(`ui.groups.${group}`)}</span>
            </h3>
            <ul className="mt-4 grid gap-x-8 gap-y-5 md:grid-cols-2">
              {cardsOf(group).map((card) => (
                <li key={card.index} className="min-w-0 space-y-1 break-words">
                  <h4 dir="auto" className="text-base font-semibold text-neutral-900">
                    {texts[cardKey(card)].name}
                  </h4>
                  <p className="flex flex-wrap gap-x-4 gap-y-1">
                    {answerBadge(card, false)}
                    {answerBadge(card, true)}
                  </p>
                  <p dir="auto" className="text-sm text-neutral-700">
                    {reasons[card.index]}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
