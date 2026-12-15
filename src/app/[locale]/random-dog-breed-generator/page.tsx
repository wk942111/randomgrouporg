import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { DogBreedGenerator } from '@/components/tools/random-dog-breed-generator/DogBreedGenerator';
import { DogBreedGuide } from '@/components/tools/random-dog-breed-generator/DogBreedGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomDogBreedGenerator';
const TOOL_PATH = '/random-dog-breed-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomDogBreedGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<DogBreedGuide locale={locale} />}>
      <DogBreedGenerator />
    </ToolPage>
  );
}
