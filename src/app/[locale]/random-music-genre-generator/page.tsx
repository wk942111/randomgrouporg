import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomMusicGenreGenerator } from '@/components/tools/random-music-genre-generator/RandomMusicGenreGenerator';
import { MusicGenreGuide } from '@/components/tools/random-music-genre-generator/MusicGenreGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomMusicGenreGenerator';
const TOOL_PATH = '/random-music-genre-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomMusicGenreGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<MusicGenreGuide locale={locale} />}>
      <RandomMusicGenreGenerator />
    </ToolPage>
  );
}
