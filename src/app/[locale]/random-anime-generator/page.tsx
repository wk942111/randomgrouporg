import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomAnimeGenerator } from '@/components/tools/random-anime-generator/RandomAnimeGenerator';
import { AnimePickerGuide } from '@/components/tools/random-anime-generator/AnimePickerGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomAnimeGenerator';
const TOOL_PATH = '/random-anime-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomAnimeGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage
      toolId={TOOL_ID}
      locale={locale}
      reference={<AnimePickerGuide locale={locale} />}
    >
      <RandomAnimeGenerator />
    </ToolPage>
  );
}
