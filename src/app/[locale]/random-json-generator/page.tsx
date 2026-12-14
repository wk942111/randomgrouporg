import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomJsonGenerator } from '@/components/tools/random-json-generator/RandomJsonGenerator';
import { RandomJsonGuide } from '@/components/tools/random-json-generator/RandomJsonGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomJsonGenerator';
const TOOL_PATH = '/random-json-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomJsonGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<RandomJsonGuide locale={locale} />}>
      <RandomJsonGenerator />
    </ToolPage>
  );
}
