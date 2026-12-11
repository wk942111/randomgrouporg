import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RockPaperScissors } from '@/components/tools/rock-paper-scissors/RockPaperScissors';
import { RpsRulesMatrix } from '@/components/tools/rock-paper-scissors/RpsRulesMatrix';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'rockPaperScissors';
const TOOL_PATH = '/rock-paper-scissors';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RockPaperScissorsPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<RpsRulesMatrix locale={locale} />}>
      <RockPaperScissors />
    </ToolPage>
  );
}
