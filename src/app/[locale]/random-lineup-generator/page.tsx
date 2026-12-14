import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomLineupGenerator } from '@/components/tools/random-lineup-generator/RandomLineupGenerator';
import { RandomLineupGuide } from '@/components/tools/random-lineup-generator/RandomLineupGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomLineupGenerator';
const TOOL_PATH = '/random-lineup-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomLineupGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<RandomLineupGuide locale={locale} />}
    >
      <RandomLineupGenerator />
    </ToolPage>
  );
}
