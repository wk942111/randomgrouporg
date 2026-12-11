import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { MeaningList } from '@/components/tools/random-tarot-card-generator/MeaningList';
import { TarotGenerator } from '@/components/tools/random-tarot-card-generator/TarotGenerator';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'tarotCard';
const TOOL_PATH = '/random-tarot-card-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomTarotCardGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 78 张牌含义：服务端渲染，便于搜索引擎收录
      reference={<MeaningList locale={locale} />}
    >
      <TarotGenerator />
    </ToolPage>
  );
}
