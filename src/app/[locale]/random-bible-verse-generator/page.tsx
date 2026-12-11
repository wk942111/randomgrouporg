import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { BibleVerseGenerator } from '@/components/tools/random-bible-verse-generator/BibleVerseGenerator';
import { VerseList } from '@/components/tools/random-bible-verse-generator/VerseList';
import { ToolPage } from '@/components/tools/ToolPage';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'bibleVerse';
const TOOL_PATH = '/random-bible-verse-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomBibleVerseGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<VerseList locale={locale} />}>
      <BibleVerseGenerator />
    </ToolPage>
  );
}
