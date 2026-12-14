import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PokerHandGenerator } from '@/components/tools/poker-hand-generator/PokerHandGenerator';
import { PokerHandGuide } from '@/components/tools/poker-hand-generator/PokerHandGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'pokerHandGenerator';
const TOOL_PATH = '/poker-hand-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function PokerHandGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<PokerHandGuide locale={locale} />}>
      <PokerHandGenerator />
    </ToolPage>
  );
}
