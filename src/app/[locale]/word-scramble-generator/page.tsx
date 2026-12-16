import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { WordScrambleGenerator } from '@/components/tools/word-scramble-generator/WordScrambleGenerator';
import { WordScrambleGuide } from '@/components/tools/word-scramble-generator/WordScrambleGuide';
import { wordScrambleShareHash } from '@/utils/wordScramble';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'wordScrambleGenerator';
const TOOL_PATH = '/word-scramble-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function WordScrambleGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: wordScrambleShareHash.captureScript }} />
      <ToolPage toolId={TOOL_ID} locale={locale} reference={<WordScrambleGuide locale={locale} />}>
        <WordScrambleGenerator />
      </ToolPage>
    </>
  );
}
