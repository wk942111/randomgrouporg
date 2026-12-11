import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { QuoteGenerator } from '@/components/tools/random-quote-generator/QuoteGenerator';
import { QuoteList } from '@/components/tools/random-quote-generator/QuoteList';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'quoteGenerator';
const TOOL_PATH = '/random-quote-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomQuoteGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      // 全部名言与出处：服务端渲染，便于搜索引擎收录
      reference={<QuoteList locale={locale} />}
    >
      <QuoteGenerator />
    </ToolPage>
  );
}
