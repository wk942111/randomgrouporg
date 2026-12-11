import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { BookGenerator } from '@/components/tools/random-book-generator/BookGenerator';
import { BookReadingGuide } from '@/components/tools/random-book-generator/BookReadingGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'bookGenerator';
const TOOL_PATH = '/random-book-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomBookGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<BookReadingGuide locale={locale} />}
    >
      <BookGenerator />
    </ToolPage>
  );
}
