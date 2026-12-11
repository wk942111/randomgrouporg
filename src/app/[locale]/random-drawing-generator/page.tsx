import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DrawingGenerator } from '@/components/tools/random-drawing-generator/DrawingGenerator';
import { IdeaList } from '@/components/tools/random-drawing-generator/IdeaList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'drawingGenerator';
const TOOL_PATH = '/random-drawing-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomDrawingGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 全部题目与画法限制：服务端渲染，便于搜索引擎收录
      reference={<IdeaList locale={locale} />}
    >
      <DrawingGenerator />
    </ToolPage>
  );
}
