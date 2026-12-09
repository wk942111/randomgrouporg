import { GROUPS, cardsOf, type TarotCard } from './deck';

interface CardEntry {
  /** 只有大阿卡纳有单独的牌名，小阿卡纳由“点数 + 花色”拼成 */
  name?: string;
  keywords: string;
  upright: string;
  reversed: string;
}

export interface CardText extends CardEntry {
  name: string;
}

/** 命名空间为 tools.tarotCard.ui 的翻译函数，服务端和客户端的都可以传 */
interface CardTranslator {
  (key: string, values?: Record<string, string>): string;
  raw(key: string): unknown;
}

/** 78 张牌的牌名、关键词与正逆位含义，键为 cardKey */
export type CardTexts = Record<string, CardText>;

export const cardKey = ({ group, index }: TarotCard) => `${group}-${index}`;

export function buildCardTexts(t: CardTranslator): CardTexts {
  const ranks = t.raw('ranks') as string[];
  return Object.fromEntries(
    GROUPS.flatMap((group) => {
      const entries = t.raw(`cards.${group}`) as CardEntry[];
      return cardsOf(group).map((card) => {
        const entry = entries[card.index];
        const name =
          entry.name ?? t('cardName', { rank: ranks[card.index], suit: t(`suitsInName.${group}`) });
        return [cardKey(card), { ...entry, name }];
      });
    })
  );
}
