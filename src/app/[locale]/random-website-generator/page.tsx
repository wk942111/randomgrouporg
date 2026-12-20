import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomWebsiteGenerator } from '@/components/tools/random-website-generator/RandomWebsiteGenerator';
import { RandomWebsiteGuide } from '@/components/tools/random-website-generator/RandomWebsiteGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomWebsiteGenerator';
const TOOL_PATH = '/random-website-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomWebsiteGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<RandomWebsiteGuide locale={locale} />}
    >
      <RandomWebsiteGenerator />
    </ToolPage>
  );
}
