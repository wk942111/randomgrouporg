import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FakeWordGenerator } from '@/components/tools/fake-word-generator/FakeWordGenerator';
import { FakeWordGuide } from '@/components/tools/fake-word-generator/FakeWordGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'fakeWordGenerator';
const TOOL_PATH = '/fake-word-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function FakeWordGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<FakeWordGuide locale={locale} />}>
      <FakeWordGenerator />
    </ToolPage>
  );
}
