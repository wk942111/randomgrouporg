import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { AnimalGenerator } from '@/components/tools/item-generator/AnimalGenerator';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'animalGenerator';
const TOOL_PATH = '/random-animal-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomAnimalGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale}>
      <AnimalGenerator />
    </ToolPage>
  );
}
