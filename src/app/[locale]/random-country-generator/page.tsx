import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CountryGenerator } from '@/components/tools/random-country-generator/CountryGenerator';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'countryGenerator';
const TOOL_PATH = '/random-country-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomCountryGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale}>
      <CountryGenerator />
    </ToolPage>
  );
}
