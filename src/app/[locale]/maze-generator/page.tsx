import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { MazeGeneratorTool } from '@/components/tools/maze-generator/MazeGeneratorTool';
import { MazeReferenceGuide } from '@/components/tools/maze-generator/MazeReferenceGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'mazeGenerator';
const TOOL_PATH = '/maze-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function MazeGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<MazeReferenceGuide locale={locale} />}>
      <MazeGeneratorTool />
    </ToolPage>
  );
}
