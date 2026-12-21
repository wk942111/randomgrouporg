import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { ApiKeyGenerator } from '@/components/tools/api-key-generator/ApiKeyGenerator';
import { ApiKeyGuide } from '@/components/tools/api-key-generator/ApiKeyGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'apiKeyGenerator';
const TOOL_PATH = '/api-key-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function ApiKeyGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<ApiKeyGuide locale={locale} />}>
      <ApiKeyGenerator />
    </ToolPage>
  );
}
