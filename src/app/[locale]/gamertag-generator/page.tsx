import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { GamertagGenerator } from '@/components/tools/gamertag-generator/GamertagGenerator';
import { GamertagGuide } from '@/components/tools/gamertag-generator/GamertagGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'gamertagGenerator';
const TOOL_PATH = '/gamertag-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function GamertagGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<GamertagGuide locale={locale} />}>
      <GamertagGenerator />
    </ToolPage>
  );
}
