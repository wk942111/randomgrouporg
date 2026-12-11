import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CharacterGenerator } from '@/components/tools/random-character-generator/CharacterGenerator';
import { CharacterIdeas } from '@/components/tools/random-character-generator/CharacterIdeas';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'characterGenerator';
const TOOL_PATH = '/random-character-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomCharacterGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 各题材的角色灵感与情节提示列表：服务端渲染，便于搜索引擎收录
      reference={<CharacterIdeas locale={locale} />}
    >
      <CharacterGenerator />
    </ToolPage>
  );
}
