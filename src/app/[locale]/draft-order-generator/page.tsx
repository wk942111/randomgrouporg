import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DraftOrderGenerator } from '@/components/tools/draft-order-generator/DraftOrderGenerator';
import { DraftOrderGuide } from '@/components/tools/draft-order-generator/DraftOrderGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'draftOrderGenerator';
const TOOL_PATH = '/draft-order-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function DraftOrderGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<DraftOrderGuide locale={locale} />}>
      <DraftOrderGenerator />
    </ToolPage>
  );
}
