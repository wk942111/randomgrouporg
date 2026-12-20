import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { SongWordGenerator } from '@/components/tools/random-word-generator-for-songs/SongWordGenerator';
import { SongWordGuide } from '@/components/tools/random-word-generator-for-songs/SongWordGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'songWordGenerator';
const TOOL_PATH = '/random-word-generator-for-songs';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomWordGeneratorForSongsPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<SongWordGuide locale={locale} />}>
      <SongWordGenerator />
    </ToolPage>
  );
}
