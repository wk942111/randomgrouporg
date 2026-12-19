import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomLanguageGenerator } from '@/components/tools/random-language-generator/RandomLanguageGenerator';
import { RandomLanguageGuide } from '@/components/tools/random-language-generator/RandomLanguageGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomLanguageGenerator';
const TOOL_PATH = '/random-language-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomLanguageGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<RandomLanguageGuide locale={locale} />}>
      <RandomLanguageGenerator />
    </ToolPage>
  );
}
