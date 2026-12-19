import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { SpellingTestGenerator } from '@/components/tools/spelling-test-generator/SpellingTestGenerator';
import { SpellingTestGuide } from '@/components/tools/spelling-test-generator/SpellingTestGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'spellingTestGenerator';
const TOOL_PATH = '/spelling-test-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function SpellingTestGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<SpellingTestGuide locale={locale} />}>
      <SpellingTestGenerator />
    </ToolPage>
  );
}
