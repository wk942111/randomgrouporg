import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { IncorrectQuoteGenerator } from '@/components/tools/incorrect-quote-generator/IncorrectQuoteGenerator';
import { IncorrectQuoteGuide } from '@/components/tools/incorrect-quote-generator/IncorrectQuoteGuide';
import { quoteShareHash } from '@/components/tools/incorrect-quote-generator/shareUtils';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'incorrectQuoteGenerator';
const TOOL_PATH = '/incorrect-quote-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function IncorrectQuoteGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: quoteShareHash.captureScript }} />
      <ToolPage
        toolId={TOOL_ID}
        locale={locale}
        reference={<IncorrectQuoteGuide locale={locale} />}
      >
        <IncorrectQuoteGenerator />
      </ToolPage>
    </>
  );
}
