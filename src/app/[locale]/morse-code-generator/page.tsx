import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { MorseCodeGenerator } from '@/components/tools/morse-code-generator/MorseCodeGenerator';
import { MorseCodeGuide } from '@/components/tools/morse-code-generator/MorseCodeGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'morseCodeGenerator';
const TOOL_PATH = '/morse-code-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function MorseCodeGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<MorseCodeGuide locale={locale} />}>
      <MorseCodeGenerator />
    </ToolPage>
  );
}
