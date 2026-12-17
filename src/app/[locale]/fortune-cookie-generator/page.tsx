import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { FortuneCookieTool } from '@/components/tools/fortune-cookie-generator/FortuneCookieTool';
import { FortuneCookieGuide } from '@/components/tools/fortune-cookie-generator/FortuneCookieGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';
import { fortuneCookieHash } from '@/utils/fortuneCookieData';

const TOOL_ID = 'fortuneCookieGenerator';
const TOOL_PATH = '/fortune-cookie-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function FortuneCookieGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<FortuneCookieGuide locale={locale} />}
    >
      <script dangerouslySetInnerHTML={{ __html: fortuneCookieHash.captureScript }} />
      <FortuneCookieTool />
    </ToolPage>
  );
}
