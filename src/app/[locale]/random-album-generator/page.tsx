import type { Metadata } from 'next';
import { unstable_setRequestLocale } from 'next-intl/server';
import { ToolPage } from '@/components/tools/ToolPage';
import { RandomAlbumGenerator } from '@/components/tools/random-album-generator/RandomAlbumGenerator';
import { AlbumGuide } from '@/components/tools/random-album-generator/AlbumGuide';
import { buildPageMetadata } from '@/lib/tool-metadata';

const TOOL_ID = 'randomAlbumGenerator';
const TOOL_PATH = '/random-album-generator';

type Props = { params: { locale: string } };

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  return buildPageMetadata({ locale, path: TOOL_PATH, namespace: `tools.${TOOL_ID}` });
}

export default function RandomAlbumGeneratorPage({ params: { locale } }: Props) {
  unstable_setRequestLocale(locale);

  return (
    <ToolPage toolId={TOOL_ID} locale={locale} reference={<AlbumGuide locale={locale} />}>
      <RandomAlbumGenerator />
    </ToolPage>
  );
}
