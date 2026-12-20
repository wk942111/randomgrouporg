import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomHairstyleGenerator } from '@/components/tools/random-hairstyle-generator/RandomHairstyleGenerator';
import { RandomHairstyleGuide } from '@/components/tools/random-hairstyle-generator/RandomHairstyleGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomHairstyleGenerator';
const TOOL_PATH = '/random-hairstyle-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomHairstyleGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<RandomHairstyleGuide locale={locale} />}>
      <RandomHairstyleGenerator />
    </ToolPage>
  );
}
