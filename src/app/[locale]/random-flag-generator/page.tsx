import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FlagReferenceGuide } from '@/components/tools/random-flag-generator/FlagReferenceGuide';
import { RandomFlagGenerator } from '@/components/tools/random-flag-generator/RandomFlagGenerator';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomFlagGenerator';
const TOOL_PATH = '/random-flag-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomFlagGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<FlagReferenceGuide locale={locale} />}
    >
      <RandomFlagGenerator />
    </ToolPage>
  );
}
