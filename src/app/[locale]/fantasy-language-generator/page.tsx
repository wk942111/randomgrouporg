import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FantasyLanguageGenerator } from '@/components/tools/fantasy-language-generator/FantasyLanguageGenerator';
import { FantasyLanguageGuide } from '@/components/tools/fantasy-language-generator/FantasyLanguageGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'fantasyLanguageGenerator';
const TOOL_PATH = '/fantasy-language-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function FantasyLanguageGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<FantasyLanguageGuide locale={locale} />}>
      <FantasyLanguageGenerator />
    </ToolPage>
  );
}
