import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { WordAssociationGenerator } from '@/components/tools/word-association-generator/WordAssociationGenerator';
import { WordAssociationGuide } from '@/components/tools/word-association-generator/WordAssociationGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'wordAssociationGenerator';
const TOOL_PATH = '/word-association-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function WordAssociationGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<WordAssociationGuide locale={locale} />}>
      <WordAssociationGenerator />
    </ToolPage>
  );
}
