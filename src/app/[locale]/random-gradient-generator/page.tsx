import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomGradientGenerator } from '@/components/tools/random-gradient-generator/RandomGradientGenerator';
import { RandomGradientGuide } from '@/components/tools/random-gradient-generator/RandomGradientGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomGradientGenerator';
const TOOL_PATH = '/random-gradient-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomGradientGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<RandomGradientGuide locale={locale} />}
    >
      <RandomGradientGenerator />
    </ToolPage>
  );
}
