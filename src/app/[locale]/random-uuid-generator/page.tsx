import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { UuidGenerator } from '@/components/tools/random-uuid-generator/UuidGenerator';
import { UuidStructureGuide } from '@/components/tools/random-uuid-generator/UuidStructureGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'uuidGenerator';
const TOOL_PATH = '/random-uuid-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomUuidGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<UuidStructureGuide locale={locale} />}
    >
      <UuidGenerator />
    </ToolPage>
  );
}
