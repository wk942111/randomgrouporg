import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomPictureGenerator } from '@/components/tools/random-picture-generator/RandomPictureGenerator';
import { RandomPictureGuide } from '@/components/tools/random-picture-generator/RandomPictureGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomPictureGenerator';
const TOOL_PATH = '/random-picture-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomPictureGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<RandomPictureGuide locale={locale} />}
    >
      <RandomPictureGenerator />
    </ToolPage>
  );
}
