import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { HaikuGenerator } from '@/components/tools/haiku-generator/HaikuGenerator';
import { HaikuGuide } from '@/components/tools/haiku-generator/HaikuGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'haikuGenerator';
const TOOL_PATH = '/haiku-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function HaikuGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<HaikuGuide locale={locale} />}>
      <HaikuGenerator />
    </ToolPage>
  );
}
