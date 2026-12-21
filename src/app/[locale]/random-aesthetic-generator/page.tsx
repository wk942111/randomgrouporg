import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomAestheticGenerator } from '@/components/tools/random-aesthetic-generator/RandomAestheticGenerator';
import { AestheticGuide } from '@/components/tools/random-aesthetic-generator/AestheticGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomAestheticGenerator';
const TOOL_PATH = '/random-aesthetic-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomAestheticGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<AestheticGuide locale={locale} />}>
      <RandomAestheticGenerator />
    </ToolPage>
  );
}
