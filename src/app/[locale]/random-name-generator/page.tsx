import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { NameGenerator } from '@/components/tools/random-name-generator/NameGenerator';
import { NameGeneratorGuide } from '@/components/tools/random-name-generator/NameGeneratorGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'nameGenerator';
const TOOL_PATH = '/random-name-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomNameGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<NameGeneratorGuide locale={locale} />}>
      <NameGenerator />
    </ToolPage>
  );
}
