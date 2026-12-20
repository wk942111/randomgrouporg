import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { CoatOfArmsGenerator } from '@/components/tools/coat-of-arms-generator/CoatOfArmsGenerator';
import { CoatOfArmsGuide } from '@/components/tools/coat-of-arms-generator/CoatOfArmsGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'coatOfArmsGenerator';
const TOOL_PATH = '/coat-of-arms-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function CoatOfArmsGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<CoatOfArmsGuide locale={locale} />}>
      <CoatOfArmsGenerator />
    </ToolPage>
  );
}
