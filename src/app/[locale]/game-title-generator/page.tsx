import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { GameTitleGenerator } from '@/components/tools/game-title-generator/GameTitleGenerator';
import { GameTitleGuide } from '@/components/tools/game-title-generator/GameTitleGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'gameTitleGenerator';
const TOOL_PATH = '/game-title-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function GameTitleGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<GameTitleGuide locale={locale} />}>
      <GameTitleGenerator />
    </ToolPage>
  );
}
