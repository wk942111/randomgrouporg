import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { PairGenerator } from '@/components/tools/pair-generator/PairGenerator';
import { PairGeneratorGuide } from '@/components/tools/pair-generator/PairGeneratorGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'pairGenerator';
const TOOL_PATH = '/random-pair-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomPairGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<PairGeneratorGuide locale={locale} />}>
      <PairGenerator />
    </ToolPage>
  );
}
