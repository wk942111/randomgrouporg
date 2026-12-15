import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { BandNameGenerator } from '@/components/tools/band-name-generator/BandNameGenerator';
import { BandNameGuide } from '@/components/tools/band-name-generator/BandNameGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'bandNameGenerator';
const TOOL_PATH = '/band-name-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function BandNameGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<BandNameGuide locale={locale} />}>
      <BandNameGenerator />
    </ToolPage>
  );
}
