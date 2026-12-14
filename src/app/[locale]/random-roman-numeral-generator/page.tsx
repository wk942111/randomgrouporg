import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RomanNumeralGenerator } from '@/components/tools/random-roman-numeral-generator/RomanNumeralGenerator';
import { RandomRomanNumeralGuide } from '@/components/tools/random-roman-numeral-generator/RandomRomanNumeralGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomRomanNumeralGenerator';
const TOOL_PATH = '/random-roman-numeral-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomRomanNumeralGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<RandomRomanNumeralGuide locale={locale} />}
    >
      <RomanNumeralGenerator />
    </ToolPage>
  );
}
