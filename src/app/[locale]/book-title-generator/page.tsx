import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { BookTitleGeneratorTool } from '@/components/tools/book-title-generator/BookTitleGeneratorTool';
import { BookTitleReferenceGuide } from '@/components/tools/book-title-generator/BookTitleReferenceGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'bookTitleGenerator';
const TOOL_PATH = '/book-title-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function BookTitleGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<BookTitleReferenceGuide locale={locale} />}>
      <BookTitleGeneratorTool />
    </ToolPage>
  );
}
