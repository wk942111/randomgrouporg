import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { WouldYouRatherWorkTool } from '@/components/tools/would-you-rather-questions-for-work/WouldYouRatherWorkTool';
import { WouldYouRatherWorkGuide } from '@/components/tools/would-you-rather-questions-for-work/WouldYouRatherWorkGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'wouldYouRatherWork';
const TOOL_PATH = '/would-you-rather-questions-for-work';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function WouldYouRatherQuestionsForWorkPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<WouldYouRatherWorkGuide locale={locale} />}
    >
      <WouldYouRatherWorkTool />
    </ToolPage>
  );
}
