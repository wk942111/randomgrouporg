import type { Metadata } from 'next';
import { getTranslations, unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { buildCardTexts } from '@/components/tools/random-tarot-card-generator/cardText';
import { AnswerTable } from '@/components/tools/yes-or-no-tarot/AnswerTable';
import { YesNoTarot } from '@/components/tools/yes-or-no-tarot/YesNoTarot';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'yesNoTarot';
const TOOL_PATH = '/yes-or-no-tarot';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default async function YesOrNoTarotPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  // 牌名和逆位含义与随机塔罗牌工具共用一份翻译，在服务端取出后传给客户端组件
  const tTarot = await getTranslations({ locale, namespace: 'tools.tarotCard.ui' });
  const texts = buildCardTexts(tTarot);
  const cards = Object.fromEntries(
    Object.entries(texts).map(([key, { name, reversed }]) => [key, { name, reversed }])
  );

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 78 张牌的是 / 否 / 也许对照表：服务端渲染，便于搜索引擎收录
      reference={<AnswerTable locale={locale} texts={texts} />}
    >
      <YesNoTarot cards={cards} />
    </ToolPage>
  );
}
