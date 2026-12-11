import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PromptShowcase } from '@/components/tools/writing-prompt-generator/PromptShowcase';
import { WritingPromptGenerator } from '@/components/tools/writing-prompt-generator/WritingPromptGenerator';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'writingPromptGenerator';
const TOOL_PATH = '/writing-prompt-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function WritingPromptGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 按题材分类的精选写作提示：服务端渲染，利于搜索引擎收录
      reference={<PromptShowcase locale={locale} />}
    >
      <WritingPromptGenerator />
    </ToolPage>
  );
}
