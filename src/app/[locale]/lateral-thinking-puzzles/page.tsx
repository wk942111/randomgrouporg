import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { LateralThinkingPuzzles } from '@/components/tools/lateral-thinking-puzzles/LateralThinkingPuzzles';
import { LateralThinkingGuide } from '@/components/tools/lateral-thinking-puzzles/LateralThinkingGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'lateralThinkingPuzzles';
const TOOL_PATH = '/lateral-thinking-puzzles';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function LateralThinkingPuzzlesPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<LateralThinkingGuide locale={locale} />}
    >
      <LateralThinkingPuzzles />
    </ToolPage>
  );
}
