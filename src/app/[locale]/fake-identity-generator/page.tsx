import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FakeIdentityGenerator } from '@/components/tools/fake-identity-generator/FakeIdentityGenerator';
import { FakeIdentityGuide } from '@/components/tools/fake-identity-generator/FakeIdentityGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'fakeIdentityGenerator';
const TOOL_PATH = '/fake-identity-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function FakeIdentityGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<FakeIdentityGuide locale={locale} />}>
      <FakeIdentityGenerator />
    </ToolPage>
  );
}
