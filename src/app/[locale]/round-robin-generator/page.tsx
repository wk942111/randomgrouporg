import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RoundRobinGenerator } from '@/components/tools/round-robin-generator/RoundRobinGenerator';
import { RoundRobinGuide } from '@/components/tools/round-robin-generator/RoundRobinGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'roundRobinGenerator';
const TOOL_PATH = '/round-robin-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RoundRobinGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<RoundRobinGuide locale={locale} />}>
      <RoundRobinGenerator />
    </ToolPage>
  );
}
