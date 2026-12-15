import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ImeiGenerator } from '@/components/tools/imei-generator/ImeiGenerator';
import { ImeiGuide } from '@/components/tools/imei-generator/ImeiGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'imeiGenerator';
const TOOL_PATH = '/imei-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ImeiGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<ImeiGuide locale={locale} />}>
      <ImeiGenerator />
    </ToolPage>
  );
}
